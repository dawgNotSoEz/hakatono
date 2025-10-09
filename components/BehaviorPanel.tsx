import { motion } from 'framer-motion'
import { Activity, Clock, Zap, Shield, AlertTriangle, MousePointer, Scroll } from 'lucide-react'
import { BehaviorMetrics } from '../contexts/BehaviorContext'

interface BehaviorPanelProps {
  data: BehaviorMetrics
  isActive: boolean
}

const BehaviorPanel: React.FC<BehaviorPanelProps> = ({ data, isActive }) => {
  const getRiskLevel = (value: number, type: 'speed' | 'hesitation' | 'consistency' | 'error' | 'mouse' | 'scroll') => {
    switch (type) {
      case 'speed':
        return value < 20 ? 'high' : value < 35 ? 'medium' : 'low'
      case 'hesitation':
        return value > 2000 ? 'high' : value > 1000 ? 'medium' : 'low'
      case 'consistency':
        return value < 70 ? 'high' : value < 85 ? 'medium' : 'low'
      case 'error':
        return value > 15 ? 'high' : value > 8 ? 'medium' : 'low'
      case 'mouse':
        return value < 10 ? 'high' : value < 20 ? 'medium' : 'low'
      case 'scroll':
        return value < 5 ? 'high' : value < 10 ? 'medium' : 'low'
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
        <div className="space-y-4">
          {/* Typing Speed */}
          <div className="space-y-2">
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
          
          {/* Error Rate */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Activity className="h-4 w-4 text-purple-500" />
                <span className="text-sm font-medium text-text">Error Rate</span>
              </div>
              <div className={`flex items-center space-x-1 ${getRiskColor(getRiskLevel(data.totalKeystrokes > 0 ? (data.backspaceCount / data.totalKeystrokes) * 100 : 0, 'error'))}`}>
                {getRiskIcon(getRiskLevel(data.totalKeystrokes > 0 ? (data.backspaceCount / data.totalKeystrokes) * 100 : 0, 'error'))}
                <span className="text-sm font-medium">{data.totalKeystrokes > 0 ? ((data.backspaceCount / data.totalKeystrokes) * 100).toFixed(1) : 0}%</span>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <motion.div
                className="bg-purple-500 h-2 rounded-full"
                style={{ width: `${Math.min(100, data.totalKeystrokes > 0 ? (data.backspaceCount / data.totalKeystrokes) * 100 * 5 : 0)}%` }}
                animate={{ width: `${Math.min(100, data.totalKeystrokes > 0 ? (data.backspaceCount / data.totalKeystrokes) * 100 * 5 : 0)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>

          {/* Mouse Activity */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <MousePointer className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium text-text">Mouse Activity</span>
              </div>
              <div className={`flex items-center space-x-1 ${getRiskColor(getRiskLevel(data.mouseMoves, 'mouse'))}`}>
                {getRiskIcon(getRiskLevel(data.mouseMoves, 'mouse'))}
                <span className="text-sm font-medium">{data.mouseMoves} moves</span>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <motion.div
                className="bg-green-500 h-2 rounded-full"
                style={{ width: `${Math.min(100, (data.mouseMoves / 50) * 100)}%` }}
                animate={{ width: `${Math.min(100, (data.mouseMoves / 50) * 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>

          {/* Scroll Behavior */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Scroll className="h-4 w-4 text-orange-500" />
                <span className="text-sm font-medium text-text">Scroll Behavior</span>
              </div>
              <div className={`flex items-center space-x-1 ${getRiskColor(getRiskLevel(data.scrollDirectionChanges, 'scroll'))}`}>
                {getRiskIcon(getRiskLevel(data.scrollDirectionChanges, 'scroll'))}
                <span className="text-sm font-medium">{data.scrollDirectionChanges} changes</span>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <motion.div
                className="bg-orange-500 h-2 rounded-full"
                style={{ width: `${Math.min(100, (data.scrollDirectionChanges / 20) * 100)}%` }}
                animate={{ width: `${Math.min(100, (data.scrollDirectionChanges / 20) * 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>

          {/* Device Fingerprint */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Shield className="h-4 w-4 text-blue-500" />
                <span className="text-sm font-medium text-text">Device ID</span>
              </div>
              <div className="flex items-center space-x-1">
                <Shield className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium text-green-500">
                  {data.deviceFingerprint ? data.deviceFingerprint.slice(0, 8) + '...' : 'Loading...'}
                </span>
              </div>
            </div>
          </div>
          
          {/* Summary Stats */}
          <div className="pt-4 border-t border-gray-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-text">Time on Page</span>
              <span className="text-sm text-textSecondary">{Math.round(data.timeOnPage)}s</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-text">Total Keystrokes</span>
              <span className="text-sm text-textSecondary">{data.totalKeystrokes}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-text">Backspace Count</span>
              <span className="text-sm text-textSecondary">{data.backspaceCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-text">Focus Changes</span>
              <span className="text-sm text-textSecondary">{data.focusChanges}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-text">Scroll %</span>
              <span className="text-sm text-textSecondary">{data.scrollPercentage}%</span>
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
