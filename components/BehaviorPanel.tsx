import { motion } from 'framer-motion'
import { Activity, Clock, Zap, Shield, AlertTriangle } from 'lucide-react'

interface BehaviorData {
  typingSpeed: number
  hesitationTime: number
  deviceConsistency: number
  formCompletionTime: number
  errorRate: number
}

interface BehaviorPanelProps {
  data: BehaviorData
  isActive: boolean
}

const BehaviorPanel: React.FC<BehaviorPanelProps> = ({ data, isActive }) => {
  const getRiskLevel = (value: number, type: 'speed' | 'hesitation' | 'consistency' | 'error') => {
    switch (type) {
      case 'speed':
        return value < 30 ? 'high' : value < 45 ? 'medium' : 'low'
      case 'hesitation':
        return value > 3000 ? 'high' : value > 1500 ? 'medium' : 'low'
      case 'consistency':
        return value < 85 ? 'high' : value < 95 ? 'medium' : 'low'
      case 'error':
        return value > 15 ? 'high' : value > 8 ? 'medium' : 'low'
      default:
        return 'low'
    }
  }

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high': return 'text-red-500'
      case 'medium': return 'text-yellow-500'
      case 'low': return 'text-green-500'
      default: return 'text-gray-500'
    }
  }

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'high': return <AlertTriangle className="h-4 w-4" />
      case 'medium': return <AlertTriangle className="h-4 w-4" />
      case 'low': return <Shield className="h-4 w-4" />
      default: return <Activity className="h-4 w-4" />
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="card"
    >
      <div className="flex items-center space-x-2 mb-6">
        <Activity className="h-6 w-6 text-primary" />
        <h3 className="text-xl font-semibold text-text">Live Behavioral Tracking</h3>
      </div>
      
      {isActive ? (
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Zap className="h-4 w-4 text-blue-500" />
                <span className="text-sm font-medium text-text">Typing Speed</span>
              </div>
              <div className={`flex items-center space-x-1 ${getRiskColor(getRiskLevel(data.typingSpeed, 'speed'))}`}>
                {getRiskIcon(getRiskLevel(data.typingSpeed, 'speed'))}
                <span className="text-sm font-medium">{Math.round(data.typingSpeed)} WPM</span>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <motion.div
                className="bg-blue-500 h-2 rounded-full"
                style={{ width: `${Math.min(100, (data.typingSpeed / 60) * 100)}%` }}
                animate={{ width: `${Math.min(100, (data.typingSpeed / 60) * 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-orange-500" />
                <span className="text-sm font-medium text-text">Hesitation Time</span>
              </div>
              <div className={`flex items-center space-x-1 ${getRiskColor(getRiskLevel(data.hesitationTime, 'hesitation'))}`}>
                {getRiskIcon(getRiskLevel(data.hesitationTime, 'hesitation'))}
                <span className="text-sm font-medium">{Math.round(data.hesitationTime)}ms</span>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <motion.div
                className="bg-orange-500 h-2 rounded-full"
                style={{ width: `${Math.min(100, (data.hesitationTime / 5000) * 100)}%` }}
                animate={{ width: `${Math.min(100, (data.hesitationTime / 5000) * 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Shield className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium text-text">Device Consistency</span>
              </div>
              <div className={`flex items-center space-x-1 ${getRiskColor(getRiskLevel(data.deviceConsistency, 'consistency'))}`}>
                {getRiskIcon(getRiskLevel(data.deviceConsistency, 'consistency'))}
                <span className="text-sm font-medium">{Math.round(data.deviceConsistency)}%</span>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <motion.div
                className="bg-green-500 h-2 rounded-full"
                style={{ width: `${data.deviceConsistency}%` }}
                animate={{ width: `${data.deviceConsistency}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Activity className="h-4 w-4 text-purple-500" />
                <span className="text-sm font-medium text-text">Error Rate</span>
              </div>
              <div className={`flex items-center space-x-1 ${getRiskColor(getRiskLevel(data.errorRate, 'error'))}`}>
                {getRiskIcon(getRiskLevel(data.errorRate, 'error'))}
                <span className="text-sm font-medium">{data.errorRate.toFixed(1)}%</span>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <motion.div
                className="bg-purple-500 h-2 rounded-full"
                style={{ width: `${Math.min(100, data.errorRate * 5)}%` }}
                animate={{ width: `${Math.min(100, data.errorRate * 5)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
          
          <div className="pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-text">Form Time</span>
              <span className="text-sm text-textSecondary">{Math.round(data.formCompletionTime)}s</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-textSecondary">
            Behavioral tracking will start when you begin filling the form
          </p>
        </div>
      )}
    </motion.div>
  )
}

export default BehaviorPanel
