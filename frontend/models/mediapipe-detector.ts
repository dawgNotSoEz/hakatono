// MediaPipe Face Detection Models
// This file contains the MediaPipe initialization and face detection logic

export interface FaceDetectionResult {
  faces: Array<{
    boundingBox: {
      xCenter: number
      yCenter: number
      width: number
      height: number
    }
    landmarks: Array<{
      x: number
      y: number
    }>
    score: number
  }>
  timestamp: number
}

export interface EyeBlinkResult {
  leftEyeOpen: boolean
  rightEyeOpen: boolean
  blinkCount: number
  timestamp: number
}

export interface CameraMovementResult {
  isMoving: boolean
  movementIntensity: number
  timestamp: number
}

export interface MultipleSubjectsResult {
  subjectCount: number
  subjectsLookingAtCamera: number
  timestamp: number
}

export interface StreamStatus {
  isBlackScreen: boolean
  isVideoOnLoop: boolean
  isScreenBlocked: boolean
  faceDetected: boolean
  mlModelLoaded: boolean
  apiMode: boolean
}

class MediaPipeFaceDetector {
  private vision: any = null
  private faceDetector: any = null
  private isInitialized = false
  private blinkCount = 0
  private lastLeftEyeState = true
  private lastRightEyeState = true
  private previousFrame: ImageData | null = null
  private cameraMovementThreshold = 0.1
  private movementHistory: number[] = []

  private lastModelAssetPath: string | null = null

  async initialize(modelAssetPath?: string) {
    try {
      // Initialize MediaPipe Vision Tasks
      const { FilesetResolver, FaceDetector } = await import('@mediapipe/tasks-vision')
      this.vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
      )

      const resolvedModelPath = modelAssetPath || this.lastModelAssetPath || "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite"

      // If the model path changed and we already have a faceDetector, re-create it
      if (this.faceDetector && resolvedModelPath !== this.lastModelAssetPath) {
        try {
          // no-op - we will create a new detector below
        } catch (e) {
          // ignore
        }
      }

      this.faceDetector = await FaceDetector.createFromOptions(this.vision, {
        baseOptions: {
          modelAssetPath: resolvedModelPath
        },
        runningMode: "VIDEO"
      })

      this.lastModelAssetPath = resolvedModelPath
      
      this.isInitialized = true
      console.log('MediaPipe Face Detector initialized successfully')
      return true
    } catch (error) {
      console.error('Failed to initialize MediaPipe:', error)
      this.isInitialized = false
      return false
    }
  }

  async detectFaces(videoElement: HTMLVideoElement): Promise<FaceDetectionResult> {
    if (!this.isInitialized || !this.faceDetector) {
      throw new Error('MediaPipe not initialized')
    }

    try {
      const results = this.faceDetector.detectForVideo(videoElement, performance.now())
      
      return {
        faces: results.detections.map((detection: any) => ({
          boundingBox: {
            xCenter: detection.boundingBox.originX + detection.boundingBox.width / 2,
            yCenter: detection.boundingBox.originY + detection.boundingBox.height / 2,
            width: detection.boundingBox.width,
            height: detection.boundingBox.height
          },
          landmarks: detection.landmarks?.map((landmark: any) => ({
            x: landmark.x,
            y: landmark.y
          })) || [],
          score: detection.categories[0]?.score || 0
        })),
        timestamp: performance.now()
      }
    } catch (error) {
      console.error('Face detection error:', error)
      return {
        faces: [],
        timestamp: performance.now()
      }
    }
  }

  /**
   * Run a lightweight health check to confirm the model is operational.
   * If a video element is provided it will call detectForVideo once to ensure runtime calls succeed.
   */
  async checkHealth(videoElement?: HTMLVideoElement, timeoutMs = 3000): Promise<{ ok: boolean, reason?: string }> {
    // Ensure initialization attempted
    if (!this.isInitialized) {
      const initOk = await this.initialize()
      if (!initOk) return { ok: false, reason: 'init_failed' }
    }

    if (!this.faceDetector) return { ok: false, reason: 'no_detector' }

    if (videoElement) {
      try {
        // Try to run a quick detection and ensure it doesn't throw
        const maybeResults = await Promise.race([
          // call detectForVideo indirectly via our detectFaces wrapper
          this.detectFaces(videoElement),
          new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), timeoutMs))
        ])

        // If we got a result object, consider it healthy (even if no faces)
        if (maybeResults && typeof maybeResults === 'object') {
          return { ok: true }
        }
      } catch (err: any) {
        console.error('MediaPipe health check failed:', err)
        return { ok: false, reason: err?.message || String(err) }
      }
    }

    // No video provided but initialization succeeded
    return { ok: true }
  }

  detectEyeBlinks(faceResult: FaceDetectionResult): EyeBlinkResult {
    if (faceResult.faces.length === 0) {
      return {
        leftEyeOpen: false,
        rightEyeOpen: false,
        blinkCount: this.blinkCount,
        timestamp: faceResult.timestamp
      }
    }

    const face = faceResult.faces[0]
    if (face.landmarks.length < 68) {
      return {
        leftEyeOpen: this.lastLeftEyeState,
        rightEyeOpen: this.lastRightEyeState,
        blinkCount: this.blinkCount,
        timestamp: faceResult.timestamp
      }
    }

    // Eye landmark indices (approximate)
    const leftEyeIndices = [36, 37, 38, 39, 40, 41]
    const rightEyeIndices = [42, 43, 44, 45, 46, 47]

    // Calculate eye aspect ratio (EAR) for blink detection
    const leftEAR = this.calculateEAR(face.landmarks, leftEyeIndices)
    const rightEAR = this.calculateEAR(face.landmarks, rightEyeIndices)

    const earThreshold = 0.25
    const leftEyeOpen = leftEAR > earThreshold
    const rightEyeOpen = rightEAR > earThreshold

    // Detect blink (both eyes closed)
    if (!leftEyeOpen && !rightEyeOpen && (this.lastLeftEyeState || this.lastRightEyeState)) {
      this.blinkCount++
    }

    this.lastLeftEyeState = leftEyeOpen
    this.lastRightEyeState = rightEyeOpen

    return {
      leftEyeOpen,
      rightEyeOpen,
      blinkCount: this.blinkCount,
      timestamp: faceResult.timestamp
    }
  }

  private calculateEAR(landmarks: Array<{x: number, y: number}>, eyeIndices: number[]): number {
    if (eyeIndices.length < 6) return 0

    const eye = eyeIndices.map(i => landmarks[i])
    
    // Calculate vertical distances
    const vertical1 = Math.sqrt(Math.pow(eye[1].x - eye[5].x, 2) + Math.pow(eye[1].y - eye[5].y, 2))
    const vertical2 = Math.sqrt(Math.pow(eye[2].x - eye[4].x, 2) + Math.pow(eye[2].y - eye[4].y, 2))
    
    // Calculate horizontal distance
    const horizontal = Math.sqrt(Math.pow(eye[0].x - eye[3].x, 2) + Math.pow(eye[0].y - eye[3].y, 2))
    
    return (vertical1 + vertical2) / (2 * horizontal)
  }

  detectCameraMovement(videoElement: HTMLVideoElement): CameraMovementResult {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    
    if (!ctx) {
      return {
        isMoving: false,
        movementIntensity: 0,
        timestamp: performance.now()
      }
    }

    canvas.width = videoElement.videoWidth
    canvas.height = videoElement.videoHeight
    ctx.drawImage(videoElement, 0, 0)
    
    const currentFrame = ctx.getImageData(0, 0, canvas.width, canvas.height)
    
    if (this.previousFrame) {
      const movement = this.calculateFrameDifference(this.previousFrame, currentFrame)
      this.movementHistory.push(movement)
      
      // Keep only last 10 frames
      if (this.movementHistory.length > 10) {
        this.movementHistory.shift()
      }
      
      const avgMovement = this.movementHistory.reduce((a, b) => a + b, 0) / this.movementHistory.length
      const isMoving = avgMovement > this.cameraMovementThreshold
      
      this.previousFrame = currentFrame
      
      return {
        isMoving,
        movementIntensity: avgMovement,
        timestamp: performance.now()
      }
    }
    
    this.previousFrame = currentFrame
    return {
      isMoving: false,
      movementIntensity: 0,
      timestamp: performance.now()
    }
  }

  private calculateFrameDifference(frame1: ImageData, frame2: ImageData): number {
    let diff = 0
    const data1 = frame1.data
    const data2 = frame2.data
    
    for (let i = 0; i < data1.length; i += 4) {
      const r = Math.abs(data1[i] - data2[i])
      const g = Math.abs(data1[i + 1] - data2[i + 1])
      const b = Math.abs(data1[i + 2] - data2[i + 2])
      diff += (r + g + b) / 3
    }
    
    return diff / (data1.length / 4)
  }

  detectMultipleSubjects(faceResult: FaceDetectionResult): MultipleSubjectsResult {
    const subjectCount = faceResult.faces.length
    let subjectsLookingAtCamera = 0
    
    faceResult.faces.forEach(face => {
      // Simple heuristic: if face score is high and landmarks are well-defined
      if (face.score > 0.7 && face.landmarks.length >= 68) {
        subjectsLookingAtCamera++
      }
    })
    
    return {
      subjectCount,
      subjectsLookingAtCamera,
      timestamp: faceResult.timestamp
    }
  }

  getStreamStatus(videoElement: HTMLVideoElement, faceResult: FaceDetectionResult): StreamStatus {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    
    if (!ctx) {
      return {
        isBlackScreen: true,
        isVideoOnLoop: false,
        isScreenBlocked: true,
        faceDetected: false,
        mlModelLoaded: this.isInitialized,
        apiMode: !this.isInitialized
      }
    }

    canvas.width = videoElement.videoWidth
    canvas.height = videoElement.videoHeight
    ctx.drawImage(videoElement, 0, 0)
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const data = imageData.data
    
    // Check for black screen
    let totalBrightness = 0
    for (let i = 0; i < data.length; i += 4) {
      const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3
      totalBrightness += brightness
    }
    
    const avgBrightness = totalBrightness / (data.length / 4)
    const isBlackScreen = avgBrightness < 30
    
    // Check for screen blocked (very low variation in pixel values)
    let variation = 0
    for (let i = 0; i < data.length; i += 4) {
      const pixelBrightness = (data[i] + data[i + 1] + data[i + 2]) / 3
      variation += Math.abs(pixelBrightness - avgBrightness)
    }
    
    const avgVariation = variation / (data.length / 4)
    const isScreenBlocked = avgVariation < 10
    
    return {
      isBlackScreen,
      isVideoOnLoop: false, // Would need more complex logic for video file detection
      isScreenBlocked,
      faceDetected: faceResult.faces.length > 0,
      mlModelLoaded: this.isInitialized,
      apiMode: !this.isInitialized
    }
  }

  resetBlinkCount() {
    this.blinkCount = 0
  }

  isReady(): boolean {
    return this.isInitialized
  }
}

export const mediaPipeDetector = new MediaPipeFaceDetector()
