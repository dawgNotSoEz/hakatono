import { motion } from 'framer-motion'
import { CheckCircle, AlertTriangle, XCircle, RotateCcw } from 'lucide-react'

interface BehaviorData {
  typingSpeed: number
  hesitationTime: number
  deviceConsistency: number
  formCompletionTime: number
  errorRate: number
}

interface ResultCardProps {
  fraudRisk: number
  behaviorData: BehaviorData
  onReset: () => void
}

const ResultCard: React.FC<ResultCardProps> = ({ fraudRisk, behaviorData, onReset }) => {
  const getRiskLevel = () => {
    if (fraudRisk < 30) return { level: 'low', color: 'text-green-500', bgColor: 'bg-green-50', borderColor: 'border-green-200' }
    if (fraudRisk < 70) return { level: 'medium', color: 'text-yellow-500', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-200' }
    return { level: 'high', color: 'text-red-500', bgColor: 'bg-red-50', borderColor: 'border-red-200' }
  }

  const getRiskIcon = () => {
    if (fraudRisk < 30) return <CheckCircle className="h-8 w-8 text-green-500" />
    if (fraudRisk < 70) return <AlertTriangle className="h-8 w-8 text-yellow-500" />
    return <XCircle className="h-8 w-8 text-red-500" />
  }

  const getRiskMessage = () => {
    if (fraudRisk < 30) return 'Application Verified — No Fraud Risk Detected'
    if (fraudRisk < 70) return 'Moderate Fraud Risk — Manual Review Needed'
    return 'High Fraud Risk — Application Flagged for Review'
  }

  const riskInfo = getRiskLevel()

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="card"
    >
      <div className="text-center mb-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
        >
          {getRiskIcon()}
        </motion.div>
        
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-2xl font-semibold text-text mt-4 mb-2"
        >
          AI Analysis Complete
        </motion.h2>
        
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className={`text-lg font-medium ${riskInfo.color}`}
        >
          {getRiskMessage()}
        </motion.p>
      </div>

      <div className={`${riskInfo.bgColor} ${riskInfo.borderColor} border rounded-lg p-6 mb-6`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-text">Fraud Risk Score</h3>
          <span className={`text-2xl font-bold ${riskInfo.color}`}>
            {Math.round(fraudRisk)}%
          </span>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
          <motion.div
            className={`h-3 rounded-full ${
              fraudRisk < 30 ? 'bg-green-500' : 
              fraudRisk < 70 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            initial={{ width: 0 }}
            animate={{ width: `${fraudRisk}%` }}
            transition={{ delay: 0.5, duration: 1 }}
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-textSecondary">Risk Level:</span>
            <span className={`ml-2 font-medium capitalize ${riskInfo.color}`}>
              {riskInfo.level}
            </span>
          </div>
          <div>
            <span className="text-textSecondary">Analysis Time:</span>
            <span className="ml-2 font-medium text-text">3.2s</span>
          </div>
        </div>
      </div>

      <div className="space-y-4 mb-6">
        <h3 className="text-lg font-semibold text-text">Behavioral Analysis Summary</h3>
        
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex justify-between">
            <span className="text-textSecondary">Typing Speed:</span>
            <span className="font-medium text-text">{Math.round(behaviorData.typingSpeed)} WPM</span>
          </div>
          <div className="flex justify-between">
            <span className="text-textSecondary">Hesitation Time:</span>
            <span className="font-medium text-text">{Math.round(behaviorData.hesitationTime)}ms</span>
          </div>
          <div className="flex justify-between">
            <span className="text-textSecondary">Device Consistency:</span>
            <span className="font-medium text-text">{Math.round(behaviorData.deviceConsistency)}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-textSecondary">Error Rate:</span>
            <span className="font-medium text-text">{behaviorData.errorRate.toFixed(1)}%</span>
          </div>
        </div>
      </div>

      <div className="flex space-x-4">
        <motion.button
          onClick={onReset}
          className="flex-1 btn-secondary"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <RotateCcw className="h-4 w-4 mr-2" />
          Submit Another Application
        </motion.button>
        
        <motion.button
          className="flex-1 btn-primary"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Download Report
        </motion.button>
      </div>
    </motion.div>
  )
}

export default ResultCard
