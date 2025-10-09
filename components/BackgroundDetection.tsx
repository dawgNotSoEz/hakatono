import React, { useState, useRef, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Camera, Eye, User, CheckCircle, XCircle, AlertTriangle, Loader2 } from 'lucide-react'

interface BackgroundDetectionProps {
  onDetectionComplete: (result: any) => void
  isActive: boolean
}

const BackgroundDetection: React.FC<BackgroundDetectionProps> = ({ onDetectionComplete, isActive }) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  
  const [isDetecting, setIsDetecting] = useState(false)
  const [detectionResult, setDetectionResult] = useState<any>(null)
  const [cameraError, setCameraError] = useState<string | null>(null)
  
  // Detection metrics
  const [eyeBlinkCount, setEyeBlinkCount] = useState(0)
  const [bodyMovementCount, setBodyMovementCount] = useState(0)
  const [faceDetected, setFaceDetected] = useState(false)
  const [detectionStartTime, setDetectionStartTime] = useState<number>(0)

  // Initialize camera for background detection
  const initializeCamera = useCallback(async () => {
    if (!isActive) return
    
    try {
      setCameraError(null)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 320 },
          height: { ideal: 240 },
          facingMode: 'user'
        },
        audio: false
      })
      
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      
      // Start detection after camera is ready
      setTimeout(() => {
        startDetection()
      }, 1000)
      
    } catch (error) {
      console.error('Background camera access error:', error)
      setCameraError('Camera access denied')
    }
  }, [isActive])

  // Stop camera
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
  }, [])

  // Simulate eye blinking detection
  const detectEyeBlinking = useCallback(() => {
    if (!isDetecting) return
    
    const blinkInterval = Math.random() * 3000 + 2000 // 2-5 seconds
    setTimeout(() => {
      if (isDetecting) {
        setEyeBlinkCount(prev => prev + 1)
        detectEyeBlinking()
      }
    }, blinkInterval)
  }, [isDetecting])

  // Simulate body movement detection
  const detectBodyMovement = useCallback(() => {
    if (!isDetecting) return
    
    const movementInterval = Math.random() * 2000 + 1000 // 1-3 seconds
    setTimeout(() => {
      if (isDetecting) {
        setBodyMovementCount(prev => prev + 1)
        detectBodyMovement()
      }
    }, movementInterval)
  }, [isDetecting])

  // Simulate facial landmark detection
  const detectFacialLandmarks = useCallback(() => {
    if (!isDetecting) return
    
    setTimeout(() => {
      if (isDetecting) {
        setFaceDetected(true)
      }
    }, 1000)
  }, [isDetecting])

  // Calculate liveness score
  const calculateLivenessScore = useCallback((blinks: number, movements: number, timeElapsed: number) => {
    const blinkRate = blinks / (timeElapsed / 60)
    const movementRate = movements / (timeElapsed / 60)
    
    let score = 0
    
    // Eye blinking analysis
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
    
    // Time-based analysis
    if (timeElapsed >= 10) {
      score += 15
    } else if (timeElapsed >= 5) {
      score += 10
    }
    
    return Math.min(100, score)
  }, [faceDetected])

  // Start detection process
  const startDetection = useCallback(() => {
    setIsDetecting(true)
    setDetectionResult(null)
    setEyeBlinkCount(0)
    setBodyMovementCount(0)
    setFaceDetected(false)
    setDetectionStartTime(Date.now())
    
    // Start detection processes
    detectEyeBlinking()
    detectBodyMovement()
    detectFacialLandmarks()
    
    // Complete detection after 10 seconds (shorter for background)
    setTimeout(() => {
      const timeElapsed = (Date.now() - detectionStartTime) / 1000
      const livenessScore = calculateLivenessScore(eyeBlinkCount, bodyMovementCount, timeElapsed)
      
      const result = {
        isHuman: livenessScore >= 60,
        confidence: livenessScore / 100,
        eyeBlinkRate: eyeBlinkCount / (timeElapsed / 60),
        bodyMovementScore: bodyMovementCount / (timeElapsed / 60),
        facialLandmarks: faceDetected ? 68 : 0,
        livenessScore,
        flags: [] as string[]
      }
      
      // Add flags based on analysis
      if (result.eyeBlinkRate < 5) result.flags.push('Low eye blink rate')
      if (result.eyeBlinkRate > 40) result.flags.push('Abnormally high eye blink rate')
      if (result.bodyMovementScore < 1) result.flags.push('Minimal body movement')
      if (result.bodyMovementScore > 20) result.flags.push('Excessive body movement')
      if (!faceDetected) result.flags.push('No face detected')
      if (livenessScore < 60) result.flags.push('Low liveness score')
      
      setDetectionResult(result)
      setIsDetecting(false)
      onDetectionComplete(result)
    }, 10000)
  }, [detectEyeBlinking, detectBodyMovement, detectFacialLandmarks, calculateLivenessScore, eyeBlinkCount, bodyMovementCount, onDetectionComplete])

  // Initialize camera when active
  useEffect(() => {
    if (isActive) {
      initializeCamera()
    } else {
      stopCamera()
    }
    
    return () => {
      stopCamera()
    }
  }, [isActive, initializeCamera, stopCamera])

  if (!isActive) return null

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed bottom-4 right-4 w-80 bg-white rounded-lg shadow-lg border z-50"
    >
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Camera className="h-4 w-4 text-blue-500" />
            <h3 className="text-sm font-semibold text-gray-900">Background Detection</h3>
          </div>
          <div className="flex items-center space-x-1">
            {isDetecting && <Loader2 className="h-3 w-3 animate-spin text-blue-500" />}
            {detectionResult && (
              detectionResult.isHuman ? 
                <CheckCircle className="h-3 w-3 text-green-500" /> : 
                <XCircle className="h-3 w-3 text-red-500" />
            )}
          </div>
        </div>

        {/* Camera Feed */}
        <div className="relative bg-gray-100 rounded-lg overflow-hidden aspect-video mb-3">
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover"
          />
          
          {/* Detection Overlay */}
          {isDetecting && (
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
              <div className="text-center text-white">
                <Loader2 className="h-4 w-4 animate-spin mx-auto mb-1" />
                <p className="text-xs">Analyzing...</p>
              </div>
            </div>
          )}
          
          {/* Camera Error */}
          {cameraError && (
            <div className="absolute inset-0 bg-red-100 flex items-center justify-center">
              <div className="text-center text-red-600">
                <XCircle className="h-4 w-4 mx-auto mb-1" />
                <p className="text-xs">{cameraError}</p>
              </div>
            </div>
          )}
        </div>

        {/* Status */}
        <div className="text-xs text-gray-600">
          {isDetecting && (
            <div className="flex items-center space-x-2">
              <Eye className="h-3 w-3" />
              <span>Monitoring eye movements and body language...</span>
            </div>
          )}
          
          {detectionResult && (
            <div className={`flex items-center space-x-2 ${detectionResult.isHuman ? 'text-green-600' : 'text-red-600'}`}>
              {detectionResult.isHuman ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
              <span>
                {detectionResult.isHuman ? 'Human verified' : 'Verification failed'} 
                ({detectionResult.livenessScore.toFixed(0)}%)
              </span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

export default BackgroundDetection
