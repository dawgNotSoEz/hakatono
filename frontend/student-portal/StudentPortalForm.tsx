import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, CheckCircle, AlertTriangle, XCircle, Brain, Zap, Shield, Eye } from 'lucide-react'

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

  // Calculate typing speed and error rate
  const calculateTypingMetrics = useCallback(() => {
    const now = Date.now()
    const intervals = keystrokeTimesRef.current.slice(-10) // Last 10 keystrokes
    const avgInterval = intervals.length > 1 
      ? intervals.reduce((acc, time, i) => acc + (time - intervals[i-1]), 0) / (intervals.length - 1)
      : 0
    
    const wpm = avgInterval > 0 ? Math.round(60000 / (avgInterval * 5)) : 0 // 5 chars per word average
    const errorRate = totalKeystrokesRef.current > 0 
      ? Math.round((errorCountRef.current / totalKeystrokesRef.current) * 100)
      : 0

    return { wpm, errorRate }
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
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
                        className="input-field"
                        placeholder="Enter your full name"
                        required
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
                        className="input-field"
                        placeholder="Enter your email"
                        required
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
                        className="input-field"
                        placeholder="Enter college name"
                        required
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
                        className="input-field"
                        required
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
                        className="input-field"
                        placeholder="Enter loan amount"
                        min="10000"
                        max="2000000"
                        required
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
                        className="input-field"
                        placeholder="ABCDE1234F"
                        maxLength={10}
                        required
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
                    className="w-full btn-primary"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Submit Application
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
              className="bg-white rounded-xl shadow-large max-w-md w-full p-8 text-center"
            >
              {isAnalyzing ? (
                <>
                  <div className="mb-6">
                    <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <h3 className="text-xl font-semibold text-primary mb-2">
                      Analyzing behavioral signals...
                    </h3>
                    <div className="flex justify-center space-x-2">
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
                  </div>
                  <p className="text-textSecondary">
                    Analyzing typing patterns, mouse movements, scroll behavior, and timing consistency...
                  </p>
                </>
              ) : analysisResult && (
                <>
                  <div className="mb-6">
                    {getResultIcon()}
                    <h3 className="text-xl font-semibold text-primary mt-4 mb-2">
                      Analysis Complete
                    </h3>
                    <p className={`text-lg font-medium ${
                      analysisResult.status === 'verified' ? 'text-success' :
                      analysisResult.status === 'moderate' ? 'text-warning' : 'text-error'
                    }`}>
                      {analysisResult.message}
                    </p>
                  </div>
                  
                  {analysisResult.riskFactors.length > 0 && (
                    <div className="mb-6 text-left">
                      <h4 className="text-sm font-semibold text-primary mb-2">Risk Factors Detected:</h4>
                      <ul className="text-sm text-textSecondary space-y-1">
                        {analysisResult.riskFactors.map((factor, index) => (
                          <li key={index} className="flex items-start space-x-2">
                            <span className="text-warning">•</span>
                            <span>{factor}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  <div className="flex space-x-4">
                    <motion.button
                      onClick={() => setAnalysisResult(null)}
                      className="flex-1 btn-secondary"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Close
                    </motion.button>
                    <motion.button
                      className="flex-1 btn-primary"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Download Report
                    </motion.button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default StudentPortalForm
