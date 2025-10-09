import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, CheckCircle, AlertTriangle, XCircle, Brain, Zap, Shield, Eye, Camera, Download } from 'lucide-react'
import CameraDetection from '../../components/CameraDetection'
import BackgroundDetection from '../../components/BackgroundDetection'

interface FormData {
  fullName: string
  email: string
  collegeName: string
  course: string
  loanAmount: string
  panNumber: string
  documents: File[]
}

interface BehaviorData {
  typingSpeed: number // WPM
  errorRate: number // percentage
  hesitationTime: number // milliseconds
  deviceConsistency: number // percentage
  scrollBehavior: number // percentage
  mouseMovements: number
  keystrokeIntervals: number[]
  formCompletionTime: number // seconds
  focusChanges: number
}

interface AnalysisResult {
  status: 'verified' | 'moderate' | 'high'
  message: string
  riskFactors: string[]
}

interface HumanVerificationResult {
  isHuman: boolean
  confidence: number
  riskScore: number
  analysis: {
    eyeBlinkAnalysis: string
    bodyMovementAnalysis: string
    facialAnalysis: string
    overallAssessment: string
  }
  recommendations: string[]
}

const StudentPortalForm: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    email: '',
    collegeName: '',
    course: '',
    loanAmount: '',
    panNumber: '',
    documents: []
  })
  
  const [behaviorData, setBehaviorData] = useState<BehaviorData>({
    typingSpeed: 0,
    errorRate: 0,
    hesitationTime: 0,
    deviceConsistency: 100,
    scrollBehavior: 100,
    mouseMovements: 0,
    keystrokeIntervals: [],
    formCompletionTime: 0,
    focusChanges: 0
  })
  
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [isMonitoring, setIsMonitoring] = useState(false)
  const [showCameraDetection, setShowCameraDetection] = useState(false)
  const [humanVerificationResult, setHumanVerificationResult] = useState<HumanVerificationResult | null>(null)
  const [cameraPermissionRequested, setCameraPermissionRequested] = useState(false)
  const [cameraPermissionGranted, setCameraPermissionGranted] = useState(false)
  const [isBackgroundDetection, setIsBackgroundDetection] = useState(false)
  const [cameraPermissionDenied, setCameraPermissionDenied] = useState(false)

  // Refs for tracking
  const startTimeRef = useRef<number>(Date.now())
  const keystrokeTimesRef = useRef<number[]>([])
  const errorCountRef = useRef<number>(0)
  const totalKeystrokesRef = useRef<number>(0)
  const mouseMoveCountRef = useRef<number>(0)
  const focusChangeCountRef = useRef<number>(0)
  const lastScrollPositionRef = useRef<number>(0)
  const scrollDirectionChangesRef = useRef<number>(0)

  // Start monitoring when component mounts
  useEffect(() => {
    setIsMonitoring(true)
    startTimeRef.current = Date.now()
    
    // Mouse movement tracking
    const handleMouseMove = () => {
      mouseMoveCountRef.current++
    }

    // Scroll behavior tracking
    const handleScroll = () => {
      const currentScroll = window.scrollY
      if (lastScrollPositionRef.current !== 0) {
        const direction = currentScroll > lastScrollPositionRef.current ? 1 : -1
        const lastDirection = lastScrollPositionRef.current > 0 ? 1 : -1
        if (direction !== lastDirection) {
          scrollDirectionChangesRef.current++
        }
      }
      lastScrollPositionRef.current = currentScroll
    }

    // Focus change tracking
    const handleFocusChange = () => {
      focusChangeCountRef.current++
    }

    // Add event listeners
    document.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('scroll', handleScroll)
    document.addEventListener('focusin', handleFocusChange)
    document.addEventListener('focusout', handleFocusChange)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('scroll', handleScroll)
      document.removeEventListener('focusin', handleFocusChange)
      document.removeEventListener('focusout', handleFocusChange)
    }
  }, [])

  // Calculate typing speed and error rate - Safe version with proper edge case handling
  const calculateTypingMetrics = useCallback(() => {
    const now = Date.now()
    const keystrokeTimes = keystrokeTimesRef.current
    
    // Safety check: ensure we have valid data
    if (!keystrokeTimes || keystrokeTimes.length < 2) {
      return { wpm: 0, errorRate: 0 }
    }
    
    // Get recent keystrokes (last 15 for better accuracy)
    const recentKeystrokes = keystrokeTimes.slice(-15)
    
    // Calculate intervals between consecutive keystrokes
    const intervals: number[] = []
    for (let i = 1; i < recentKeystrokes.length; i++) {
      const interval = recentKeystrokes[i] - recentKeystrokes[i - 1]
      
      // Ignore idle gaps > 5 seconds (5000ms) - user was away from keyboard
      if (interval <= 5000) {
        intervals.push(interval)
      }
    }
    
    // Safety check: ensure we have valid intervals
    if (intervals.length === 0) {
      return { wpm: 0, errorRate: 0 }
    }
    
    // Calculate average interval, excluding outliers
    const sortedIntervals = intervals.sort((a, b) => a - b)
    const middleIndex = Math.floor(sortedIntervals.length / 2)
    const medianInterval = sortedIntervals[middleIndex]
    
    // Remove outliers (intervals > 3x median or < 0.1x median)
    const filteredIntervals = intervals.filter(interval => 
      interval >= medianInterval * 0.1 && interval <= medianInterval * 3
    )
    
    // Calculate average from filtered intervals
    const avgInterval = filteredIntervals.length > 0 
      ? filteredIntervals.reduce((sum, interval) => sum + interval, 0) / filteredIntervals.length
      : medianInterval
    
    // Safety check: ensure avgInterval is valid
    if (!avgInterval || avgInterval <= 0 || !isFinite(avgInterval)) {
      return { wpm: 0, errorRate: 0 }
    }
    
    // Calculate WPM: 60 seconds / (average interval in seconds * 5 characters per word)
    const wpm = Math.round(60000 / (avgInterval * 5))
    
    // Clamp WPM to realistic range (5-120 WPM)
    const clampedWpm = Math.max(5, Math.min(120, wpm))
    
    // Calculate error rate safely
    const totalKeystrokes = totalKeystrokesRef.current || 0
    const errorCount = errorCountRef.current || 0
    
    const errorRate = totalKeystrokes > 0 
      ? Math.round((errorCount / totalKeystrokes) * 100)
      : 0
    
    // Clamp error rate to reasonable range (0-100%)
    const clampedErrorRate = Math.max(0, Math.min(100, errorRate))

    return { 
      wpm: clampedWpm, 
      errorRate: clampedErrorRate 
    }
  }, [])

  // Update behavior data periodically
  useEffect(() => {
    const interval = setInterval(() => {
      const { wpm, errorRate } = calculateTypingMetrics()
      const elapsedTime = (Date.now() - startTimeRef.current) / 1000
      
      // Calculate hesitation time (average pause between keystrokes)
      const intervals = keystrokeTimesRef.current.slice(-5)
      const avgHesitation = intervals.length > 1 
        ? intervals.reduce((acc, time, i) => acc + (time - intervals[i-1]), 0) / (intervals.length - 1)
        : 0

      // Calculate scroll behavior score (more direction changes = more human-like)
      const scrollScore = Math.min(100, scrollDirectionChangesRef.current * 10)

      // Calculate device consistency (simplified - in real app would check IP, user agent, etc.)
      const deviceScore = 100 - (focusChangeCountRef.current * 2)

      setBehaviorData(prev => ({
        ...prev,
        typingSpeed: wpm,
        errorRate: errorRate,
        hesitationTime: Math.round(avgHesitation),
        deviceConsistency: Math.max(0, deviceScore),
        scrollBehavior: scrollScore,
        mouseMovements: mouseMoveCountRef.current,
        formCompletionTime: Math.round(elapsedTime),
        focusChanges: focusChangeCountRef.current
      }))
    }, 1000)

    return () => clearInterval(interval)
  }, [calculateTypingMetrics])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const now = Date.now()
    keystrokeTimesRef.current.push(now)
    totalKeystrokesRef.current++
    
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Track backspace and delete as potential errors
    if (e.key === 'Backspace' || e.key === 'Delete') {
      errorCountRef.current++
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setFormData({
      ...formData,
      documents: files
    })
  }

  const analyzeBehavior = (): AnalysisResult => {
    const riskFactors: string[] = []
    let riskScore = 0

    // Typing speed analysis
    if (behaviorData.typingSpeed < 20 || behaviorData.typingSpeed > 80) {
      riskFactors.push('Unusual typing speed detected')
      riskScore += 30
    }

    // Error rate analysis
    if (behaviorData.errorRate > 15) {
      riskFactors.push('High error rate suggests automated input')
      riskScore += 25
    }

    // Hesitation analysis
    if (behaviorData.hesitationTime < 50 || behaviorData.hesitationTime > 2000) {
      riskFactors.push('Unnatural hesitation patterns')
      riskScore += 20
    }

    // Device consistency
    if (behaviorData.deviceConsistency < 70) {
      riskFactors.push('Device inconsistency detected')
      riskScore += 25
    }

    // Scroll behavior
    if (behaviorData.scrollBehavior < 30) {
      riskFactors.push('Minimal scroll behavior suggests automation')
      riskScore += 15
    }

    // Mouse movements
    if (behaviorData.mouseMovements < 10) {
      riskFactors.push('Insufficient mouse activity')
      riskScore += 10
    }

    // Form completion time
    if (behaviorData.formCompletionTime < 30) {
      riskFactors.push('Suspiciously fast form completion')
      riskScore += 20
    }

    // Determine result
    if (riskScore < 30) {
      return {
        status: 'verified',
        message: 'Application Verified — No Fraud Detected',
        riskFactors: []
      }
    } else if (riskScore < 70) {
      return {
        status: 'moderate',
        message: 'Moderate Fraud Risk — Manual Review Required',
        riskFactors: riskFactors.slice(0, 3)
      }
    } else {
      return {
        status: 'high',
        message: 'High Fraud Risk — Application Flagged',
        riskFactors: riskFactors
      }
    }
  }

  // Check if form should be disabled
  const isFormDisabled = cameraPermissionDenied

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Prevent submission if camera permission is denied
    if (cameraPermissionDenied) {
      alert('Camera access is required for form submission. Please allow camera access to continue.')
      return
    }
    
    setIsAnalyzing(true)
    
    // Simulate AI analysis with real behavioral data
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    const result = analyzeBehavior()
    setAnalysisResult(result)
    setIsAnalyzing(false)
  }

  const getBehaviorStatus = (value: number, threshold: number, higherIsBetter: boolean = true) => {
    const isGood = higherIsBetter ? value >= threshold : value <= threshold
    return {
      status: isGood ? 'Good' : 'Suspicious',
      color: isGood ? 'text-success' : 'text-warning',
      icon: isGood ? <CheckCircle className="w-4 h-4 text-success" /> : <AlertTriangle className="w-4 h-4 text-warning" />
    }
  }

  // Request camera permission when user starts typing
  const requestCameraPermission = useCallback(async () => {
    if (cameraPermissionRequested) return
    
    try {
      setCameraPermissionRequested(true)
      setCameraPermissionDenied(false)
      
      // Request camera permission
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 320 },
          height: { ideal: 240 },
          facingMode: 'user'
        },
        audio: false
      })
      
      // Permission granted - start background detection
      setCameraPermissionGranted(true)
      setIsBackgroundDetection(true)
      
      // Stop the stream immediately - we just needed permission
      stream.getTracks().forEach(track => track.stop())
      
      console.log('Camera permission granted - background detection ready')
      
    } catch (error) {
      console.log('Camera permission denied or not available:', error)
      setCameraPermissionGranted(false)
      setCameraPermissionDenied(true)
      setIsBackgroundDetection(false)
    }
  }, [cameraPermissionRequested])

  // Monitor for typing activity to trigger camera permission request
  useEffect(() => {
    const handleKeyPress = () => {
      if (!cameraPermissionRequested) {
        requestCameraPermission()
      }
    }

    // Add event listeners to all form inputs
    const inputs = document.querySelectorAll('input, textarea, select')
    inputs.forEach(input => {
      input.addEventListener('keydown', handleKeyPress)
      input.addEventListener('input', handleKeyPress)
    })

    return () => {
      inputs.forEach(input => {
        input.removeEventListener('keydown', handleKeyPress)
        input.removeEventListener('input', handleKeyPress)
      })
    }
  }, [cameraPermissionRequested, requestCameraPermission])

  const handleBackgroundDetectionComplete = useCallback(async (detectionResult: any) => {
    try {
      // Send detection data to API
      const response = await fetch('/api/human-verification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          eyeBlinkRate: detectionResult.eyeBlinkRate,
          bodyMovementScore: detectionResult.bodyMovementScore,
          facialLandmarks: detectionResult.facialLandmarks,
          livenessScore: detectionResult.livenessScore,
          detectionDuration: 10, // 10 seconds background detection
          flags: detectionResult.flags
        })
      })

      if (response.ok) {
        const result = await response.json()
        setHumanVerificationResult(result)
        
        console.log('Background human verification completed:', result)
        
        // Update analysis result based on background human verification
        if (!result.isHuman) {
          console.warn('Background detection: Human verification failed')
        } else {
          console.log('Background detection: Human verified successfully')
        }
      }
    } catch (error) {
      console.error('Background human verification API error:', error)
    }
  }, [])

  const handleCameraDetectionComplete = useCallback(async (detectionResult: any) => {
    try {
      // Send detection data to API
      const response = await fetch('/api/human-verification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          eyeBlinkRate: detectionResult.eyeBlinkRate,
          bodyMovementScore: detectionResult.bodyMovementScore,
          facialLandmarks: detectionResult.facialLandmarks,
          livenessScore: detectionResult.livenessScore,
          detectionDuration: 12, // 12 seconds detection
          flags: detectionResult.flags
        })
      })

      if (response.ok) {
        const result = await response.json()
        setHumanVerificationResult(result)
        
        // Update analysis result based on human verification
        if (!result.isHuman) {
          setAnalysisResult({
            status: 'high',
            message: 'Human verification failed - High fraud risk detected',
            riskFactors: [
              'Failed human verification',
              ...result.recommendations.slice(0, 3)
            ]
          })
        } else if (result.riskScore > 30) {
          setAnalysisResult({
            status: 'moderate',
            message: 'Human verified but with moderate risk factors',
            riskFactors: result.recommendations.slice(0, 2)
          })
        } else {
          setAnalysisResult({
            status: 'verified',
            message: 'Human verified - Low fraud risk',
            riskFactors: []
          })
        }
      }
    } catch (error) {
      console.error('Human verification API error:', error)
      setAnalysisResult({
        status: 'high',
        message: 'Human verification failed - Unable to process',
        riskFactors: ['Verification system error']
      })
    }
    
    setShowCameraDetection(false)
  }, [])

  const downloadReport = async () => {
    if (!analysisResult) return

    try {
      // Dynamic import to avoid SSR issues
      const { default: jsPDF } = await import('jspdf')
      await import('jspdf-autotable')

      // Create new PDF document
      const doc = new jsPDF('p', 'mm', 'a4')
      
      // Set up colors
      const primaryColor = [59, 130, 246] // Blue
      const successColor = [34, 197, 94] // Green
      const warningColor = [245, 158, 11] // Orange
      const errorColor = [239, 68, 68] // Red
      const grayColor = [107, 114, 128] // Gray

      let yPosition = 20

      // Header
      doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2])
      doc.rect(0, 0, 210, 30, 'F')
      
      doc.setFontSize(24)
      doc.setTextColor(255, 255, 255)
      doc.text('EduSecure AI', 15, 20)
      
      doc.setFontSize(14)
      doc.text('Behavioral Analysis Report', 15, 28)
      
      yPosition = 45

      // Report Info
      doc.setFontSize(12)
      doc.setTextColor(grayColor[0], grayColor[1], grayColor[2])
      doc.text('Report Generated:', 15, yPosition)
      doc.setTextColor(0, 0, 0)
      doc.text(new Date().toLocaleString(), 50, yPosition)
      yPosition += 8
      
      doc.setTextColor(grayColor[0], grayColor[1], grayColor[2])
      doc.text('Student:', 15, yPosition)
      doc.setTextColor(0, 0, 0)
      doc.text(formData.fullName || 'N/A', 50, yPosition)
      yPosition += 8
      
      doc.setTextColor(grayColor[0], grayColor[1], grayColor[2])
      doc.text('Email:', 15, yPosition)
      doc.setTextColor(0, 0, 0)
      doc.text(formData.email || 'N/A', 50, yPosition)
      yPosition += 15

      // Status Section
      doc.setFontSize(16)
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2])
      doc.text('ANALYSIS RESULT', 15, yPosition)
      yPosition += 10
      
      const statusColor = analysisResult.status === 'verified' ? successColor : 
                         analysisResult.status === 'moderate' ? warningColor : errorColor
      const statusText = analysisResult.status.toUpperCase()
      
      doc.setFontSize(14)
      doc.setTextColor(statusColor[0], statusColor[1], statusColor[2])
      doc.text(`Status: ${statusText}`, 15, yPosition)
      yPosition += 8
      
      doc.setFontSize(12)
      doc.setTextColor(grayColor[0], grayColor[1], grayColor[2])
      doc.text('Message:', 15, yPosition)
      yPosition += 6
      
      doc.setTextColor(0, 0, 0)
      const messageLines = doc.splitTextToSize(analysisResult.message, 180)
      messageLines.forEach((line: string) => {
        doc.text(line, 15, yPosition)
        yPosition += 6
      })
      
      yPosition += 10

      // Risk Factors Table
      if (analysisResult.riskFactors.length > 0) {
        doc.setFontSize(16)
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2])
        doc.text('RISK FACTORS DETECTED', 15, yPosition)
        yPosition += 10
        
        // Create risk factors data
        const riskFactorsData: (string | number)[][] = []
        for (let i = 0; i < analysisResult.riskFactors.length; i++) {
          riskFactorsData[i] = [i + 1, analysisResult.riskFactors[i]]
        }
        
        (doc as any).autoTable({
          startY: yPosition,
          head: [['#', 'Risk Factor']],
          body: riskFactorsData,
          theme: 'grid',
          headStyles: { fillColor: warningColor, textColor: [255, 255, 255] },
          alternateRowStyles: { fillColor: [248, 250, 252] },
          margin: { left: 15, right: 15 },
          styles: { fontSize: 10 }
        })
        
        yPosition = (doc as any).lastAutoTable.finalY + 15
      }

      // Behavioral Metrics Table
      doc.setFontSize(16)
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2])
      doc.text('BEHAVIORAL METRICS', 15, yPosition)
      yPosition += 10
      
      // Create metrics data
      const metricsData = [
        ['Typing Speed', `${behaviorData.typingSpeed} WPM`],
        ['Error Rate', `${behaviorData.errorRate}%`],
        ['Hesitation Time', `${behaviorData.hesitationTime}ms`],
        ['Device Consistency', `${behaviorData.deviceConsistency}%`],
        ['Scroll Behavior', `${behaviorData.scrollBehavior}%`],
        ['Mouse Movements', `${behaviorData.mouseMovements}`],
        ['Form Completion Time', `${Math.round(behaviorData.formCompletionTime)}s`],
        ['Focus Changes', `${behaviorData.focusChanges}`],
        ['Keystroke Intervals', `${behaviorData.keystrokeIntervals.length} recorded`]
      ] as string[][]
      
      (doc as any).autoTable({
        startY: yPosition,
        head: [['Metric', 'Value']],
        body: metricsData,
        theme: 'grid',
        headStyles: { fillColor: primaryColor, textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        margin: { left: 15, right: 15 },
        styles: { fontSize: 10 },
        columnStyles: {
          0: { cellWidth: 60 },
          1: { cellWidth: 80 }
        }
      })
      
      yPosition = (doc as any).lastAutoTable.finalY + 15

      // Human Verification Section
      if (humanVerificationResult) {
        doc.setFontSize(16)
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2])
        doc.text('HUMAN VERIFICATION', 15, yPosition)
        yPosition += 10
        
        // Create verification data
        const verificationData = [
          ['Human Verified', humanVerificationResult.isHuman ? 'Yes' : 'No'],
          ['Confidence', `${(humanVerificationResult.confidence * 100).toFixed(1)}%`],
          ['Risk Score', `${humanVerificationResult.riskScore}/100`],
          ['Eye Blink Analysis', humanVerificationResult.analysis.eyeBlinkAnalysis],
          ['Body Movement Analysis', humanVerificationResult.analysis.bodyMovementAnalysis],
          ['Facial Analysis', humanVerificationResult.analysis.facialAnalysis],
          ['Overall Assessment', humanVerificationResult.analysis.overallAssessment]
        ] as string[][]
        
        (doc as any).autoTable({
          startY: yPosition,
          head: [['Verification Metric', 'Result']],
          body: verificationData,
          theme: 'grid',
          headStyles: { fillColor: successColor, textColor: [255, 255, 255] },
          alternateRowStyles: { fillColor: [248, 250, 252] },
          margin: { left: 15, right: 15 },
          styles: { fontSize: 10 },
          columnStyles: {
            0: { cellWidth: 60 },
            1: { cellWidth: 80 }
          }
        })
        
        yPosition = (doc as any).lastAutoTable.finalY + 15
      }

      // Analysis Summary
      doc.setFontSize(16)
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2])
      doc.text('ANALYSIS SUMMARY', 15, yPosition)
      yPosition += 10
      
      const summaryText = analysisResult.status === 'verified' ? 
        '✅ This application shows legitimate user behavior patterns with low fraud risk.' :
        analysisResult.status === 'moderate' ?
        '⚠️ This application shows some suspicious patterns that require manual review.' :
        '🚨 This application shows high fraud risk indicators and should be flagged for investigation.'
      
      doc.setTextColor(0, 0, 0)
      const summaryLines = doc.splitTextToSize(summaryText, 180)
      summaryLines.forEach((line: string) => {
        doc.text(line, 15, yPosition)
        yPosition += 6
      })
      
      yPosition += 15

      // Footer
      doc.setDrawColor(grayColor[0], grayColor[1], grayColor[2])
      doc.setLineWidth(0.5)
      doc.line(15, yPosition, 195, yPosition)
      yPosition += 10
      
      doc.setFontSize(10)
      doc.setTextColor(grayColor[0], grayColor[1], grayColor[2])
      doc.text('Report generated by EduSecure AI Behavioral Analysis System', 15, yPosition)
      doc.text('Page 1 of 1', 150, yPosition)

      // Save the PDF
      const fileName = `behavioral-analysis-report-${formData.fullName?.replace(/\s+/g, '-') || 'student'}-${new Date().toISOString().split('T')[0]}.pdf`
      doc.save(fileName)
      
    } catch (error) {
      console.error('Error generating PDF:', error)
      // Fallback to text download
      const reportContent = `
# Behavioral Analysis Report
Generated: ${new Date().toLocaleString()}

## Summary
- **Status**: ${analysisResult.status.toUpperCase()}
- **Message**: ${analysisResult.message}
- **Student**: ${formData.fullName || 'N/A'}
- **Email**: ${formData.email || 'N/A'}

## Risk Factors
${analysisResult.riskFactors.length > 0 ? 
  analysisResult.riskFactors.map(factor => `- ${factor}`).join('\n') : 
  'No risk factors detected'
}

## Behavioral Metrics
- **Typing Speed**: ${behaviorData.typingSpeed} WPM
- **Error Rate**: ${behaviorData.errorRate}%
- **Hesitation Time**: ${behaviorData.hesitationTime}ms
- **Device Consistency**: ${behaviorData.deviceConsistency}%
- **Scroll Behavior**: ${behaviorData.scrollBehavior}%
- **Mouse Movements**: ${behaviorData.mouseMovements}
- **Form Completion Time**: ${Math.round(behaviorData.formCompletionTime)}s
- **Focus Changes**: ${behaviorData.focusChanges}
- **Keystroke Intervals**: ${behaviorData.keystrokeIntervals.length} recorded

## Human Verification
${humanVerificationResult ? `
- **Human Verified**: ${humanVerificationResult.isHuman ? 'Yes' : 'No'}
- **Confidence**: ${(humanVerificationResult.confidence * 100).toFixed(1)}%
- **Risk Score**: ${humanVerificationResult.riskScore}/100
- **Eye Blink Analysis**: ${humanVerificationResult.analysis.eyeBlinkAnalysis}
- **Body Movement Analysis**: ${humanVerificationResult.analysis.bodyMovementAnalysis}
- **Facial Analysis**: ${humanVerificationResult.analysis.facialAnalysis}
- **Overall Assessment**: ${humanVerificationResult.analysis.overallAssessment}
` : 'Human verification not performed'}

## Analysis
${analysisResult.status === 'verified' ? 
  '✅ This application shows legitimate user behavior patterns with low fraud risk.' :
  analysisResult.status === 'moderate' ?
  '⚠️ This application shows some suspicious patterns that require manual review.' :
  '🚨 This application shows high fraud risk indicators and should be flagged for investigation.'
}

---
Report generated by EduSecure AI Behavioral Analysis System
      `.trim()

      const blob = new Blob([reportContent], { type: 'text/markdown' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `behavioral-analysis-report-${new Date().toISOString().split('T')[0]}.md`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }
  }

  const getResultIcon = () => {
    if (!analysisResult) return null
    
    switch (analysisResult.status) {
      case 'verified':
        return <CheckCircle className="w-8 h-8 text-success" />
      case 'moderate':
        return <AlertTriangle className="w-8 h-8 text-warning" />
      case 'high':
        return <XCircle className="w-8 h-8 text-error" />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="section-padding">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="pill-accent w-fit mx-auto mb-4">
              <Brain className="w-4 h-4 mr-2" />
              Student Loan Application Portal
            </div>
            <h1 className="text-4xl font-bold text-primary mb-4">
              Secure Your Education Loan
            </h1>
            <p className="text-xl text-textSecondary max-w-3xl mx-auto">
              Apply for your education loan with confidence. Our AI-powered system protects 
              both you and the lender from fraudulent applications by monitoring your behavior patterns.
            </p>
            
            {/* Camera Permission Status */}
            {cameraPermissionRequested && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 p-4 rounded-lg border max-w-md mx-auto"
              >
                {cameraPermissionGranted ? (
                  <div className="flex items-center justify-center space-x-2 text-green-600">
                    <Camera className="h-5 w-5" />
                    <span className="text-sm font-medium">Camera permission granted - Background monitoring active</span>
                  </div>
                ) : cameraPermissionDenied ? (
                  <div className="flex flex-col items-center space-y-3 text-red-600">
                    <div className="flex items-center space-x-2">
                      <XCircle className="h-5 w-5" />
                      <span className="text-sm font-medium">Camera access required for form submission</span>
                    </div>
                    <motion.button
                      onClick={() => {
                        setCameraPermissionRequested(false)
                        setCameraPermissionDenied(false)
                        requestCameraPermission()
                      }}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Camera className="h-4 w-4 mr-2 inline" />
                      Retry Camera Access
                    </motion.button>
                    <p className="text-xs text-red-500 text-center max-w-sm">
                      For security reasons, camera access is mandatory to prevent fraudulent applications. 
                      Please allow camera access to continue with your loan application.
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2 text-yellow-600">
                    <Camera className="h-5 w-5" />
                    <span className="text-sm font-medium">Camera permission requested - Please allow access for enhanced security</span>
                  </div>
                )}
              </motion.div>
            )}
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Application Form */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="card"
              >
                <h2 className="text-2xl font-semibold text-primary mb-6">Application Form</h2>
                
                {/* Camera Permission Warning */}
                {cameraPermissionDenied && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg"
                  >
                    <div className="flex items-start space-x-3">
                      <XCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <h3 className="text-sm font-semibold text-red-800 mb-1">
                          Form Submission Blocked
                        </h3>
                        <p className="text-sm text-red-700">
                          Camera access is required for security verification. Please allow camera access to continue with your application.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
                
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-text mb-2">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        onKeyDown={handleKeyDown}
                        className={`input-field ${isFormDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                        placeholder="Enter your full name"
                        required
                        disabled={isFormDisabled}
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-text mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        onKeyDown={handleKeyDown}
                        className={`input-field ${isFormDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                        placeholder="Enter your email"
                        required
                        disabled={isFormDisabled}
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-text mb-2">
                        College Name *
                      </label>
                      <input
                        type="text"
                        name="collegeName"
                        value={formData.collegeName}
                        onChange={handleInputChange}
                        onKeyDown={handleKeyDown}
                        className={`input-field ${isFormDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                        placeholder="Enter college name"
                        required
                        disabled={isFormDisabled}
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-text mb-2">
                        Course *
                      </label>
                      <select
                        name="course"
                        value={formData.course}
                        onChange={handleInputChange}
                        className={`input-field ${isFormDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                        required
                        disabled={isFormDisabled}
                      >
                        <option value="">Select your course</option>
                        <option value="Engineering">Engineering</option>
                        <option value="Medicine">Medicine</option>
                        <option value="Business">Business Administration</option>
                        <option value="Arts">Arts & Humanities</option>
                        <option value="Science">Science</option>
                        <option value="Law">Law</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-text mb-2">
                        Loan Amount (₹) *
                      </label>
                      <input
                        type="number"
                        name="loanAmount"
                        value={formData.loanAmount}
                        onChange={handleInputChange}
                        onKeyDown={handleKeyDown}
                        className={`input-field ${isFormDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                        placeholder="Enter loan amount"
                        min="10000"
                        max="2000000"
                        required
                        disabled={isFormDisabled}
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-text mb-2">
                        PAN Number *
                      </label>
                      <input
                        type="text"
                        name="panNumber"
                        value={formData.panNumber}
                        onChange={handleInputChange}
                        onKeyDown={handleKeyDown}
                        className={`input-field ${isFormDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                        placeholder="ABCDE1234F"
                        maxLength={10}
                        required
                        disabled={isFormDisabled}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-text mb-2">
                      Upload Documents
                    </label>
                    <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-accent transition-colors duration-200">
                      <input
                        type="file"
                        multiple
                        onChange={handleFileUpload}
                        className="hidden"
                        id="file-upload"
                        accept=".pdf,.jpg,.jpeg,.png"
                      />
                      <label htmlFor="file-upload" className="cursor-pointer">
                        <Upload className="h-12 w-12 text-textSecondary mx-auto mb-4" />
                        <p className="text-textSecondary mb-2">
                          Click to upload documents or drag and drop
                        </p>
                        <p className="text-sm text-textSecondary">
                          PDF, JPG, PNG files (Max 10MB each)
                        </p>
                      </label>
                    </div>
                    
                    {formData.documents.length > 0 && (
                      <div className="mt-4 space-y-2">
                        {formData.documents.map((file, index) => (
                          <div key={index} className="flex items-center space-x-2 text-sm text-textSecondary">
                            <CheckCircle className="h-4 w-4 text-success" />
                            <span>{file.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <motion.button
                    type="submit"
                    className={`w-full btn-primary px-8 py-4 text-base font-medium ${isFormDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                    whileHover={isFormDisabled ? {} : { scale: 1.02 }}
                    whileTap={isFormDisabled ? {} : { scale: 0.98 }}
                    disabled={isFormDisabled}
                  >
                    {isFormDisabled ? 'Camera Access Required' : 'Submit Application'}
                  </motion.button>
                </form>
              </motion.div>
            </div>
            
            {/* Behavioral Analytics Panel */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="card"
              >
                <div className="flex items-center space-x-2 mb-6">
                  <Brain className="h-6 w-6 text-accent" />
                  <h3 className="text-xl font-semibold text-primary">Live Behavioral Monitoring</h3>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Zap className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium text-text">Typing Speed</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getBehaviorStatus(behaviorData.typingSpeed, 20).icon}
                      <span className={`text-sm font-medium ${getBehaviorStatus(behaviorData.typingSpeed, 20).color}`}>
                        {behaviorData.typingSpeed} WPM
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Shield className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium text-text">Error Rate</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getBehaviorStatus(behaviorData.errorRate, 15, false).icon}
                      <span className={`text-sm font-medium ${getBehaviorStatus(behaviorData.errorRate, 15, false).color}`}>
                        {behaviorData.errorRate}%
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Eye className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium text-text">Device Consistency</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getBehaviorStatus(behaviorData.deviceConsistency, 70).icon}
                      <span className={`text-sm font-medium ${getBehaviorStatus(behaviorData.deviceConsistency, 70).color}`}>
                        {behaviorData.deviceConsistency}%
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Brain className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium text-text">Scroll Behavior</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getBehaviorStatus(behaviorData.scrollBehavior, 30).icon}
                      <span className={`text-sm font-medium ${getBehaviorStatus(behaviorData.scrollBehavior, 30).color}`}>
                        {behaviorData.scrollBehavior}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Zap className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium text-text">Mouse Activity</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getBehaviorStatus(behaviorData.mouseMovements, 10).icon}
                      <span className={`text-sm font-medium ${getBehaviorStatus(behaviorData.mouseMovements, 10).color}`}>
                        {behaviorData.mouseMovements} moves
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Shield className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium text-text">Form Time</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getBehaviorStatus(behaviorData.formCompletionTime, 30).icon}
                      <span className={`text-sm font-medium ${getBehaviorStatus(behaviorData.formCompletionTime, 30).color}`}>
                        {behaviorData.formCompletionTime}s
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 p-4 bg-accent/10 rounded-lg">
                  <p className="text-sm text-textSecondary text-center">
                    🔍 Monitoring: Keystrokes, mouse movements, scroll patterns, and timing to ensure authentic human behavior
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </main>
      
      {/* Analysis Modal */}
      <AnimatePresence>
        {(isAnalyzing || analysisResult) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-xl shadow-large max-w-md w-full p-6 text-center"
            >
              {isAnalyzing ? (
                <>
                  <div className="mb-6">
                    <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                    <h3 className="text-lg font-semibold text-primary mb-3">
                      Analyzing behavioral signals...
                    </h3>
                    <div className="flex justify-center space-x-2 mb-4">
                      {[0, 1, 2].map((i) => (
                        <motion.div
                          key={i}
                          className="w-2 h-2 bg-accent rounded-full"
                          animate={{
                            scale: [1, 1.5, 1],
                            opacity: [0.5, 1, 0.5]
                          }}
                          transition={{
                            duration: 1.5,
                            repeat: Infinity,
                            delay: i * 0.2
                          }}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-textSecondary leading-relaxed">
                      Analyzing typing patterns, mouse movements, scroll behavior, and timing consistency...
                    </p>
                  </div>
                </>
              ) : analysisResult && (
                <>
                  <div className="mb-6">
                    <div className="flex items-center justify-center space-x-3 mb-4">
                      {getResultIcon()}
                      <h3 className="text-xl font-bold text-primary">
                        Analysis Complete
                      </h3>
                    </div>
                    <p className={`text-base font-semibold ${
                      analysisResult.status === 'verified' ? 'text-success' :
                      analysisResult.status === 'moderate' ? 'text-warning' : 'text-error'
                    }`}>
                      {analysisResult.message}
                    </p>
                  </div>
                  
                  {analysisResult.riskFactors.length > 0 && (
                    <div className="mb-6 text-left">
                      <h4 className="text-sm font-semibold text-primary mb-3">Risk Factors Detected:</h4>
                      <ul className="text-sm text-textSecondary space-y-2">
                        {analysisResult.riskFactors.map((factor, index) => (
                          <li key={index} className="flex items-start space-x-2">
                            <span className="text-warning text-sm mt-0.5">•</span>
                            <span className="leading-relaxed">{factor}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {/* Action Buttons - Bottom Right */}
                  <div className="flex justify-end space-x-4 pt-4">
                    <motion.button
                      onClick={() => setAnalysisResult(null)}
                      className="btn-secondary px-6 py-2 text-sm font-medium"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Close
                    </motion.button>
                    
                    <motion.button
                      onClick={downloadReport}
                      className="btn-secondary px-6 py-2 text-sm font-medium"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download Report
                    </motion.button>
                    
                    <motion.button
                      onClick={() => setShowCameraDetection(true)}
                      className="btn-primary px-6 py-2 text-sm font-medium"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Camera className="h-4 w-4 mr-2" />
                      Human Verification
                    </motion.button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
        
        {/* Camera Detection Modal */}
        {showCameraDetection && (
          <CameraDetection
            onDetectionComplete={handleCameraDetectionComplete}
            onClose={() => setShowCameraDetection(false)}
          />
        )}
        
        {/* Background Detection */}
        <BackgroundDetection
          onDetectionComplete={handleBackgroundDetectionComplete}
          isActive={cameraPermissionGranted && isBackgroundDetection}
        />
      </AnimatePresence>
    </div>
  )
}

export default StudentPortalForm
