import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GraduationCap } from 'lucide-react'
import StudentForm from './StudentForm'
import BehaviorPanel from './BehaviorPanel'
import ResultCard from './ResultCard'

interface ApplicationData {
  name: string
  email: string
  course: string
  loanAmount: string
  college: string
  pan: string
  documents: File[]
}

interface BehaviorData {
  typingSpeed: number
  hesitationTime: number
  deviceConsistency: number
  formCompletionTime: number
  errorRate: number
}

const StudentPortal: React.FC = () => {
  const [applicationData, setApplicationData] = useState<ApplicationData>({
    name: '',
    email: '',
    course: '',
    loanAmount: '',
    college: '',
    pan: '',
    documents: []
  })
  
  const [behaviorData, setBehaviorData] = useState<BehaviorData>({
    typingSpeed: 0,
    hesitationTime: 0,
    deviceConsistency: 100,
    formCompletionTime: 0,
    errorRate: 0
  })
  
  const [currentStep, setCurrentStep] = useState<'form' | 'analyzing' | 'result'>('form')
  const [fraudRisk, setFraudRisk] = useState<number>(0)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const startBehaviorTracking = () => {
    // Simulate behavioral tracking
    const interval = setInterval(() => {
      setBehaviorData(prev => ({
        typingSpeed: Math.max(20, prev.typingSpeed + (Math.random() - 0.5) * 10),
        hesitationTime: Math.max(0, prev.hesitationTime + (Math.random() - 0.5) * 200),
        deviceConsistency: Math.max(80, prev.deviceConsistency + (Math.random() - 0.5) * 5),
        formCompletionTime: prev.formCompletionTime + 1,
        errorRate: Math.max(0, prev.errorRate + (Math.random() - 0.5) * 2)
      }))
    }, 1000)

    return () => clearInterval(interval)
  }

  const handleSubmit = async () => {
    setIsAnalyzing(true)
    setCurrentStep('analyzing')
    
    // Simulate AI analysis
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    // Calculate mock fraud risk based on behavioral data
    const risk = Math.min(100, Math.max(0, 
      (behaviorData.hesitationTime / 100) + 
      (100 - behaviorData.deviceConsistency) + 
      (behaviorData.errorRate * 5) +
      (behaviorData.formCompletionTime < 60 ? 20 : 0)
    ))
    
    setFraudRisk(risk)
    setCurrentStep('result')
    setIsAnalyzing(false)
  }

  useEffect(() => {
    if (currentStep === 'form') {
      const cleanup = startBehaviorTracking()
      return cleanup
    }
  }, [currentStep])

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
                  behaviorData={behaviorData}
                  onReset={() => setCurrentStep('form')}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        <div className="lg:col-span-1">
          <BehaviorPanel 
            data={behaviorData} 
            isActive={currentStep === 'form'} 
          />
        </div>
      </div>
    </div>
  )
}

export default StudentPortal
