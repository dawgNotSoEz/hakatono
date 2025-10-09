import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GraduationCap } from 'lucide-react'
import StudentForm from './StudentForm'
import BehaviorPanel from './BehaviorPanel'
import ResultCard from './ResultCard'
import { BehaviorProvider, useBehaviorContext } from '../contexts/BehaviorContext'

interface ApplicationData {
  name: string
  email: string
  course: string
  loanAmount: string
  college: string
  pan: string
  documents: File[]
}

const StudentPortalContent: React.FC = () => {
  const { state: behaviorState, startTracking, stopTracking, resetMetrics } = useBehaviorContext()
  const [applicationData, setApplicationData] = useState<ApplicationData>({
    name: '',
    email: '',
    course: '',
    loanAmount: '',
    college: '',
    pan: '',
    documents: []
  })
  
  const [currentStep, setCurrentStep] = useState<'form' | 'analyzing' | 'result'>('form')
  const [fraudRisk, setFraudRisk] = useState<number>(0)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const handleSubmit = async () => {
    setIsAnalyzing(true)
    setCurrentStep('analyzing')
    
    // Stop tracking during analysis
    stopTracking()
    
    // Simulate AI analysis with real behavioral data
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    // Calculate fraud risk based on behavioral data
    const risk = calculateFraudRisk(behaviorState.metrics)
    setFraudRisk(risk)
    setCurrentStep('result')
    setIsAnalyzing(false)
  }

  // Calculate fraud risk from behavioral metrics
  const calculateFraudRisk = (metrics: any) => {
    let riskScore = 0

    // Typing speed analysis
    if (metrics.typingSpeed < 10 || metrics.typingSpeed > 120) {
      riskScore += 30
    } else if (metrics.typingSpeed < 15 || metrics.typingSpeed > 100) {
      riskScore += 15
    }

    // Error rate analysis
    const errorRate = metrics.totalKeystrokes > 0 ? (metrics.backspaceCount / metrics.totalKeystrokes) * 100 : 0
    if (errorRate > 30) {
      riskScore += 25
    } else if (errorRate > 20) {
      riskScore += 10
    }

    // Mouse activity analysis
    if (metrics.mouseMoves < 5) {
      riskScore += 20
    }

    // Scroll behavior analysis
    if (metrics.scrollDirectionChanges < 2 && metrics.timeOnPage > 30) {
      riskScore += 15
    }

    // Timing analysis
    if (metrics.timeOnPage < 15) {
      riskScore += 25
    } else if (metrics.timeOnPage < 30) {
      riskScore += 10
    }

    return Math.min(100, Math.max(0, riskScore))
  }

  // Start tracking when form is active
  useEffect(() => {
    if (currentStep === 'form') {
      resetMetrics()
      startTracking()
    }
    
    return () => {
      if (currentStep !== 'form') {
        stopTracking()
      }
    }
  }, [currentStep, startTracking, stopTracking, resetMetrics])

  return (
    <div className="max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16"
      >
        <div className="pill-primary w-fit mx-auto mb-6">
          <GraduationCap className="w-4 h-4 mr-2" />
          Student Application Portal
        </div>
        <h1 className="text-5xl font-bold text-text mb-6">
          Apply for Your Education Loan
        </h1>
        <p className="text-textSecondary text-xl max-w-3xl mx-auto">
          Secure your future with our AI-powered fraud protection system. 
          Get instant approval with advanced behavioral analytics.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {currentStep === 'form' && (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <StudentForm
                  data={applicationData}
                  setData={setApplicationData}
                  onSubmit={handleSubmit}
                />
              </motion.div>
            )}
            
            {currentStep === 'analyzing' && (
              <motion.div
                key="analyzing"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="card text-center py-16"
              >
                <div className="space-y-6">
                  <div className="flex justify-center">
                    <div className="relative">
                      <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-8 h-8 bg-primary rounded-full animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                  
                  <h2 className="text-2xl font-semibold text-text">
                    Analyzing behavioral signals with AI...
                  </h2>
                  
                  <div className="flex justify-center space-x-2">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="w-2 h-2 bg-primary rounded-full"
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
                  
                  <p className="text-textSecondary">
                    Our AI is analyzing your typing patterns, device consistency, and behavioral signals
                  </p>
                </div>
              </motion.div>
            )}
            
            {currentStep === 'result' && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <ResultCard
                  fraudRisk={fraudRisk}
                  behaviorData={behaviorState.metrics}
                  onReset={() => {
                    setCurrentStep('form')
                    setFraudRisk(0)
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        <div className="lg:col-span-1">
          <BehaviorPanel 
            data={behaviorState.metrics} 
            isActive={currentStep === 'form'} 
          />
        </div>
      </div>
    </div>
  )
}

const StudentPortal: React.FC = () => {
  return (
    <BehaviorProvider>
      <StudentPortalContent />
    </BehaviorProvider>
  )
}

export default StudentPortal
