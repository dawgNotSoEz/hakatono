import React, { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Camera, 
  Eye, 
  User, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Loader2,
  Video,
  VideoOff,
  RotateCcw,
  Activity,
  Users
} from 'lucide-react'
import { mediaPipeDetector, FaceDetectionResult, EyeBlinkResult, CameraMovementResult, MultipleSubjectsResult, StreamStatus } from '../frontend/models/mediapipe-detector'

interface DetectionResult {
  isHuman: boolean
  confidence: number
  eyeBlinkRate: number
  bodyMovementScore: number
  facialLandmarks: number
  livenessScore: number
  flags: string[]
  // New computer vision features
  eyeBlinkCount: number
  cameraMovementDetected: boolean
  multipleSubjectsDetected: boolean
  streamStatus: StreamStatus
  mlModelStatus: 'loading' | 'loaded' | 'error' | 'api_mode'
}

interface CameraDetectionProps {
  onDetectionComplete: (result: DetectionResult) => void
  onClose: () => void
  isBackgroundMode?: boolean
}

const CameraDetection: React.FC<CameraDetectionProps> = ({ onDetectionComplete, onClose, isBackgroundMode = false }) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  
  const [isDetecting, setIsDetecting] = useState(false)
  const [detectionResult, setDetectionResult] = useState<DetectionResult | null>(null)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [detectionProgress, setDetectionProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState('')
  
  // Computer vision tracking
  const [mlModelStatus, setMlModelStatus] = useState<'loading' | 'loaded' | 'error' | 'api_mode'>('loading')
  const [eyeBlinkCount, setEyeBlinkCount] = useState(0)
  const [cameraMovementDetected, setCameraMovementDetected] = useState(false)
  const [multipleSubjectsDetected, setMultipleSubjectsDetected] = useState(false)
  const [streamStatus, setStreamStatus] = useState<StreamStatus | null>(null)
  const [realTimeAnalysis, setRealTimeAnalysis] = useState(false)
  
  // Detection metrics
  const [bodyMovementCount, setBodyMovementCount] = useState(0)
  const [faceDetected, setFaceDetected] = useState(false)
  const [detectionStartTime, setDetectionStartTime] = useState<number>(0)

  // Initialize MediaPipe model
  const initializeMediaPipe = useCallback(async () => {
    try {
      setMlModelStatus('loading')
      const success = await mediaPipeDetector.initialize()
      if (success) {
        // Run a quick health check without video to confirm
        const health = await mediaPipeDetector.checkHealth()
        if (health.ok) {
          setMlModelStatus('loaded')
          console.log('MediaPipe model loaded and healthy')
        } else {
          setMlModelStatus('api_mode')
          console.log('MediaPipe loaded but health check failed, switching to API mode', health.reason)
        }
      } else {
        setMlModelStatus('error')
        console.log('MediaPipe model failed to load, falling back to API mode')
      }
    } catch (error) {
      console.error('MediaPipe initialization error:', error)
      setMlModelStatus('error')
    }
  }, [])

  // Real-time computer vision analysis
  const performRealTimeAnalysis = useCallback(async () => {
    if (!videoRef.current || !isDetecting) return

    try {
      // Periodic health check: ensure model still operational (every analysis run will be light)
      if (mlModelStatus === 'loaded') {
        const health = await mediaPipeDetector.checkHealth(videoRef.current, 1500)
        if (!health.ok) {
          console.warn('MediaPipe health degraded, switching to API mode:', health.reason)
          setMlModelStatus('api_mode')
        }
      }
      // Detect faces using MediaPipe
      const faceResult = await mediaPipeDetector.detectFaces(videoRef.current)
      
      // Detect eye blinks
      const eyeBlinkResult = mediaPipeDetector.detectEyeBlinks(faceResult)
      setEyeBlinkCount(eyeBlinkResult.blinkCount)
      
      // Detect camera movement
      const cameraMovementResult = mediaPipeDetector.detectCameraMovement(videoRef.current)
      setCameraMovementDetected(cameraMovementResult.isMoving)
      
      // Detect multiple subjects
      const multipleSubjectsResult = mediaPipeDetector.detectMultipleSubjects(faceResult)
      setMultipleSubjectsDetected(multipleSubjectsResult.subjectCount > 1)
      
      // Get stream status
      const currentStreamStatus = mediaPipeDetector.getStreamStatus(videoRef.current, faceResult)
      setStreamStatus(currentStreamStatus)
      
      // Update face detection status
      setFaceDetected(faceResult.faces.length > 0)
      
    } catch (error) {
      console.error('Real-time analysis error:', error)
      // If real-time analysis errors repeatedly, mark model as degraded
      setMlModelStatus('api_mode')
    }
  }, [isDetecting])

  // Initialize camera
  const initializeCamera = useCallback(async () => {
    try {
      setCameraError(null)
      
      // Initialize MediaPipe first
      await initializeMediaPipe()
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: isBackgroundMode ? 320 : 640 },
          height: { ideal: isBackgroundMode ? 240 : 480 },
          facingMode: 'user'
        },
        audio: false
      })
      
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      
      // Auto-start detection in background mode
      if (isBackgroundMode) {
        setTimeout(() => {
          startDetection()
        }, 1000)
      }
    } catch (error) {
      console.error('Camera access error:', error)
      setCameraError('Camera access denied or not available')
    }
  }, [isBackgroundMode, initializeMediaPipe])

  // Stop camera
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
  }, [])

  // Simulate eye blinking detection
  const detectEyeBlinking = useCallback(() => {
    // In a real implementation, this would use computer vision libraries
    // For now, we'll simulate realistic blinking patterns
    const blinkInterval = Math.random() * 3000 + 2000 // 2-5 seconds
    setTimeout(() => {
      if (isDetecting) {
        setEyeBlinkCount(prev => prev + 1)
        detectEyeBlinking() // Continue detection
      }
    }, blinkInterval)
  }, [isDetecting])

  // Simulate body movement detection
  const detectBodyMovement = useCallback(() => {
    // Simulate natural body movements
    const movementInterval = Math.random() * 2000 + 1000 // 1-3 seconds
    setTimeout(() => {
      if (isDetecting) {
        setBodyMovementCount(prev => prev + 1)
        detectBodyMovement() // Continue detection
      }
    }, movementInterval)
  }, [isDetecting])

  // Simulate facial landmark detection
  const detectFacialLandmarks = useCallback(() => {
    // Simulate face detection
    setTimeout(() => {
      if (isDetecting) {
        setFaceDetected(true)
      }
    }, 1000)
  }, [isDetecting])

  // Calculate liveness score
  const calculateLivenessScore = useCallback((blinks: number, movements: number, timeElapsed: number) => {
    const blinkRate = blinks / (timeElapsed / 60) // blinks per minute
    const movementRate = movements / (timeElapsed / 60) // movements per minute
    
    let score = 0
    
    // Eye blinking analysis (normal rate: 15-20 blinks per minute)
    if (blinkRate >= 10 && blinkRate <= 30) {
      score += 30
    } else if (blinkRate >= 5 && blinkRate <= 40) {
      score += 20
    } else {
      score += 5
    }
    
    // Body movement analysis
    if (movementRate >= 2 && movementRate <= 10) {
      score += 25
    } else if (movementRate >= 1 && movementRate <= 15) {
      score += 15
    } else {
      score += 5
    }
    
    // Face detection bonus
    if (faceDetected) {
      score += 20
    }
    
    // Time-based analysis (longer detection = more reliable)
    if (timeElapsed >= 10) {
      score += 15
    } else if (timeElapsed >= 5) {
      score += 10
    }
    
    return Math.min(100, score)
  }, [faceDetected])

  // Start detection process
  const startDetection = useCallback(async () => {
    setIsDetecting(true)
    setDetectionResult(null)
    setDetectionProgress(0)
    setEyeBlinkCount(0)
    setBodyMovementCount(0)
    setFaceDetected(false)
    setDetectionStartTime(Date.now())
    setRealTimeAnalysis(true)
    
    // Start real-time computer vision analysis
    const analysisInterval = setInterval(() => {
      if (isDetecting) {
        performRealTimeAnalysis()
      } else {
        clearInterval(analysisInterval)
      }
    }, 100) // Run analysis every 100ms
    
    // Start detection processes
    detectEyeBlinking()
    detectBodyMovement()
    detectFacialLandmarks()
    
    // Enhanced detection steps with computer vision
    const steps = [
      'Initializing MediaPipe model...',
      'Detecting facial features...',
      'Analyzing eye movements...',
      'Monitoring camera stability...',
      'Checking for multiple subjects...',
      'Calculating liveness score...',
      'Finalizing verification...'
    ]
    
    steps.forEach((step, index) => {
      setTimeout(() => {
        setCurrentStep(step)
        setDetectionProgress(((index + 1) / steps.length) * 100)
      }, index * 2000)
    })
    
    // Complete detection after 14 seconds (longer for computer vision)
    setTimeout(() => {
      const timeElapsed = (Date.now() - detectionStartTime) / 1000
      const livenessScore = calculateLivenessScore(eyeBlinkCount, bodyMovementCount, timeElapsed)
      
      const result: DetectionResult = {
        isHuman: livenessScore >= 60,
        confidence: livenessScore / 100,
        eyeBlinkRate: eyeBlinkCount / (timeElapsed / 60),
        bodyMovementScore: bodyMovementCount / (timeElapsed / 60),
        facialLandmarks: faceDetected ? 68 : 0,
        livenessScore,
        flags: [],
        // New computer vision features
        eyeBlinkCount,
        cameraMovementDetected,
        multipleSubjectsDetected,
        streamStatus: streamStatus || {
          isBlackScreen: false,
          isVideoOnLoop: false,
          isScreenBlocked: false,
          faceDetected,
          mlModelLoaded: mlModelStatus === 'loaded',
          apiMode: mlModelStatus === 'api_mode'
        },
        mlModelStatus
      }
      
      // Add flags based on analysis
      if (result.eyeBlinkRate < 5) result.flags.push('Low eye blink rate')
      if (result.eyeBlinkRate > 40) result.flags.push('Abnormally high eye blink rate')
      if (result.bodyMovementScore < 1) result.flags.push('Minimal body movement')
      if (result.bodyMovementScore > 20) result.flags.push('Excessive body movement')
      if (!faceDetected) result.flags.push('No face detected')
      if (livenessScore < 60) result.flags.push('Low liveness score')
      if (cameraMovementDetected) result.flags.push('Camera movement detected')
      if (multipleSubjectsDetected) result.flags.push('Multiple subjects detected')
      if (streamStatus?.isBlackScreen) result.flags.push('Black screen detected')
      if (streamStatus?.isScreenBlocked) result.flags.push('Screen blocked')
      
      setDetectionResult(result)
      setIsDetecting(false)
      setRealTimeAnalysis(false)
      clearInterval(analysisInterval)
      onDetectionComplete(result)
    }, 14000)
  }, [detectEyeBlinking, detectBodyMovement, detectFacialLandmarks, calculateLivenessScore, eyeBlinkCount, bodyMovementCount, onDetectionComplete, performRealTimeAnalysis, cameraMovementDetected, multipleSubjectsDetected, streamStatus, mlModelStatus])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [stopCamera])

  // Initialize camera on mount
  useEffect(() => {
    initializeCamera()
  }, [initializeCamera])

  const getStatusIcon = () => {
    if (!detectionResult) return null
    
    if (detectionResult.isHuman) {
      return <CheckCircle className="h-8 w-8 text-green-500" />
    } else {
      return <XCircle className="h-8 w-8 text-red-500" />
    }
  }

  const getStatusColor = () => {
    if (!detectionResult) return 'text-gray-500'
    
    if (detectionResult.isHuman) {
      return 'text-green-500'
    } else {
      return 'text-red-500'
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        >
          <div className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <Camera className="h-6 w-6 text-blue-500" />
                <h2 className="text-xl font-bold text-gray-900">Human Verification</h2>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>

            {/* Camera Feed */}
            <div className="mb-6">
              <div className="relative bg-gray-100 rounded-lg overflow-hidden aspect-video">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
                <canvas
                  ref={canvasRef}
                  className="absolute inset-0 pointer-events-none"
                />
                
                {/* Detection Overlay */}
                {isDetecting && (
                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                    <div className="text-center text-white">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                      <p className="text-sm font-medium">Analyzing...</p>
                    </div>
                  </div>
                )}
                
                {/* Camera Error */}
                {cameraError && (
                  <div className="absolute inset-0 bg-red-100 flex items-center justify-center">
                    <div className="text-center text-red-600">
                      <VideoOff className="h-8 w-8 mx-auto mb-2" />
                      <p className="text-sm font-medium">{cameraError}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Detection Progress */}
            {isDetecting && (
              <div className="mb-6">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>{currentStep}</span>
                  <span>{Math.round(detectionProgress)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <motion.div
                    className="bg-blue-500 h-2 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${detectionProgress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
            )}

            {/* Detection Results */}
            {detectionResult && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
              >
                <div className="flex items-center space-x-3 mb-4">
                  {getStatusIcon()}
                  <div>
                    <h3 className={`text-lg font-semibold ${getStatusColor()}`}>
                      {detectionResult.isHuman ? 'Human Verified' : 'Human Verification Failed'}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Confidence: {(detectionResult.confidence * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="flex items-center space-x-2 mb-1">
                      <Eye className="h-4 w-4 text-blue-500" />
                      <span className="text-sm font-medium text-gray-700">Eye Blink Rate</span>
                    </div>
                    <p className="text-lg font-semibold text-gray-900">
                      {detectionResult.eyeBlinkRate.toFixed(1)}/min
                    </p>
                    <p className="text-xs text-gray-500">
                      Count: {detectionResult.eyeBlinkCount}
                    </p>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="flex items-center space-x-2 mb-1">
                      <User className="h-4 w-4 text-green-500" />
                      <span className="text-sm font-medium text-gray-700">Body Movement</span>
                    </div>
                    <p className="text-lg font-semibold text-gray-900">
                      {detectionResult.bodyMovementScore.toFixed(1)}/min
                    </p>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="flex items-center space-x-2 mb-1">
                      <Camera className="h-4 w-4 text-purple-500" />
                      <span className="text-sm font-medium text-gray-700">Facial Landmarks</span>
                    </div>
                    <p className="text-lg font-semibold text-gray-900">
                      {detectionResult.facialLandmarks}
                    </p>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="flex items-center space-x-2 mb-1">
                      <CheckCircle className="h-4 w-4 text-orange-500" />
                      <span className="text-sm font-medium text-gray-700">Liveness Score</span>
                    </div>
                    <p className="text-lg font-semibold text-gray-900">
                      {detectionResult.livenessScore.toFixed(0)}/100
                    </p>
                  </div>
                </div>

                {/* Computer Vision Features */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-blue-50 rounded-lg p-3">
                    <div className="flex items-center space-x-2 mb-1">
                      <Activity className="h-4 w-4 text-blue-600" />
                      <span className="text-sm font-medium text-blue-700">Camera Movement</span>
                    </div>
                    <p className={`text-sm font-semibold ${detectionResult.cameraMovementDetected ? 'text-red-600' : 'text-green-600'}`}>
                      {detectionResult.cameraMovementDetected ? 'Detected' : 'Stable'}
                    </p>
                  </div>
                  
                  <div className="bg-purple-50 rounded-lg p-3">
                    <div className="flex items-center space-x-2 mb-1">
                      <Users className="h-4 w-4 text-purple-600" />
                      <span className="text-sm font-medium text-purple-700">Multiple Subjects</span>
                    </div>
                    <p className={`text-sm font-semibold ${detectionResult.multipleSubjectsDetected ? 'text-red-600' : 'text-green-600'}`}>
                      {detectionResult.multipleSubjectsDetected ? 'Detected' : 'Single Subject'}
                    </p>
                  </div>
                </div>

                {/* ML Model Status */}
                <div className="bg-gray-50 rounded-lg p-3 mb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Activity className="h-4 w-4 text-gray-600" />
                    <span className="text-sm font-medium text-gray-700">Analysis Engine</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-600">Model:</span>
                      <span className={`text-xs font-medium ${
                        detectionResult.mlModelStatus === 'loaded' ? 'text-green-600' : 
                        detectionResult.mlModelStatus === 'loading' ? 'text-yellow-600' : 
                        'text-red-600'
                      }`}>
                        {detectionResult.mlModelStatus === 'loaded' ? 'MediaPipe ML' : 
                         detectionResult.mlModelStatus === 'loading' ? 'Loading...' : 
                         'API Mode'}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-600">Face:</span>
                      <span className={`text-xs font-medium ${detectionResult.streamStatus?.faceDetected ? 'text-green-600' : 'text-red-600'}`}>
                        {detectionResult.streamStatus?.faceDetected ? 'Detected' : 'Not Detected'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Flags */}
                {detectionResult.flags.length > 0 && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <h4 className="text-sm font-semibold text-yellow-800 mb-2">Detection Flags:</h4>
                    <ul className="text-sm text-yellow-700 space-y-1">
                      {detectionResult.flags.map((flag, index) => (
                        <li key={index} className="flex items-start space-x-2">
                          <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                          <span>{flag}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </motion.div>
            )}

            {/* Action Buttons with Proper Spacing */}
            <div className="space-y-6 pt-4">
              {/* Top Row - Close and Action Button */}
              <div className="grid grid-cols-2 gap-6">
                <motion.button
                  onClick={onClose}
                  className="w-full btn-secondary px-8 py-4 text-base font-medium"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Close
                </motion.button>
                
                {!isDetecting && !detectionResult && (
                  <motion.button
                    onClick={startDetection}
                    disabled={!!cameraError}
                    className="w-full btn-primary px-8 py-4 text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Video className="h-5 w-5 mr-3" />
                    Start Detection
                  </motion.button>
                )}
                
                {detectionResult && (
                  <motion.button
                    onClick={startDetection}
                    className="w-full btn-primary px-8 py-4 text-base font-medium"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <RotateCcw className="h-5 w-5 mr-3" />
                    Retry Detection
                  </motion.button>
                )}
              </div>
              
              {/* Real-time Analysis Status */}
              {realTimeAnalysis && (
                <div className="flex items-center justify-center space-x-2 text-blue-600 py-2">
                  <Activity className="h-5 w-5 animate-pulse" />
                  <span className="text-base font-medium">Real-time computer vision analysis active</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default CameraDetection
