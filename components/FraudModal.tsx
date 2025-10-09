import { motion, AnimatePresence } from 'framer-motion'
import { X, CheckCircle, XCircle, AlertTriangle, TrendingUp, Clock, Zap, Shield, MousePointer, Scroll, Activity } from 'lucide-react'
import { RadialBarChart, RadialBar, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { BehavioralData, FraudAnalysis } from '../hooks/useBehavioralAnalytics'

interface Applicant {
  id: string
  name: string
  email: string
  course: string
  loanAmount: number
  college: string
  fraudRisk: number
  status: 'pending' | 'approved' | 'rejected'
  submittedAt: string
  behaviorScore: number
  behavioralData?: BehavioralData
  fraudAnalysis?: FraudAnalysis
}

interface FraudModalProps {
  applicant: Applicant
  onClose: () => void
}

const FraudModal: React.FC<FraudModalProps> = ({ applicant, onClose }) => {
  const fraudScoreData = [
    { name: 'Fraud Risk', value: applicant.fraudRisk, fill: '#ef4444' },
    { name: 'Legitimate', value: 100 - applicant.fraudRisk, fill: '#10b981' }
  ]

  // Enhanced behavioral data with real metrics if available
  const behaviorData = applicant.behavioralData ? [
    { name: 'Typing Speed', value: Math.min(100, (applicant.behavioralData.typingSpeed / 60) * 100), fill: '#3b82f6' },
    { name: 'Device Consistency', value: applicant.behavioralData.deviceConsistency, fill: '#10b981' },
    { name: 'Mouse Activity', value: Math.min(100, (applicant.behavioralData.mouseMovements / 50) * 100), fill: '#f59e0b' },
    { name: 'Scroll Behavior', value: Math.min(100, (applicant.behavioralData.scrollDirectionChanges / 20) * 100), fill: '#8b5cf6' },
    { name: 'Error Rate', value: Math.min(100, applicant.behavioralData.errorRate * 5), fill: '#ef4444' },
    { name: 'Form Completion', value: Math.min(100, (applicant.behavioralData.formCompletionTime / 300) * 100), fill: '#06b6d4' }
  ] : [
    { name: 'Typing Speed', value: 75, fill: '#3b82f6' },
    { name: 'Device Consistency', value: applicant.behaviorScore, fill: '#10b981' },
    { name: 'Form Completion', value: 68, fill: '#f59e0b' },
    { name: 'Error Rate', value: 15, fill: '#ef4444' }
  ]

  // Enhanced risk factors with real data if available
  const riskFactors = applicant.fraudAnalysis ? [
    { factor: 'Typing Anomaly', score: applicant.fraudAnalysis.factors.typingAnomaly, description: 'Unusual typing patterns detected' },
    { factor: 'Device Inconsistency', score: applicant.fraudAnalysis.factors.deviceInconsistency, description: 'Device signature mismatch' },
    { factor: 'Interaction Patterns', score: applicant.fraudAnalysis.factors.interactionPatterns, description: 'Suspicious interaction behavior' },
    { factor: 'Timing Anomaly', score: applicant.fraudAnalysis.factors.timingAnomaly, description: 'Unusual timing patterns' },
    { factor: 'Behavioral Inconsistency', score: applicant.fraudAnalysis.factors.behavioralInconsistency, description: 'Inconsistent behavioral patterns' }
  ] : [
    { factor: 'Device Mismatch', score: 40, description: 'Multiple device signatures detected' },
    { factor: 'Typing Anomaly', score: 30, description: 'Unusual typing patterns observed' },
    { factor: 'Form Completion Speed', score: 20, description: 'Completed too quickly for normal behavior' },
    { factor: 'Document Quality', score: 10, description: 'Low OCR confidence on uploaded documents' }
  ]

  const getRiskColor = (risk: number) => {
    if (risk < 30) return 'text-green-500'
    if (risk < 70) return 'text-yellow-500'
    return 'text-red-500'
  }

  const getRiskIcon = (risk: number) => {
    if (risk < 30) return <CheckCircle className="h-6 w-6 text-green-500" />
    if (risk < 70) return <AlertTriangle className="h-6 w-6 text-yellow-500" />
    return <XCircle className="h-6 w-6 text-red-500" />
  }

  const handleApprove = () => {
    // Mock approval logic
    console.log('Approving application:', applicant.id)
    onClose()
  }

  const handleReject = () => {
    // Mock rejection logic
    console.log('Rejecting application:', applicant.id)
    onClose()
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              {getRiskIcon(applicant.fraudRisk)}
              <div>
                <h2 className="text-2xl font-bold text-text">{applicant.name}</h2>
                <p className="text-textSecondary">Application ID: {applicant.id}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <X className="h-6 w-6 text-gray-500" />
            </button>
          </div>

          <div className="p-6 space-y-8">
            {/* Application Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-text">Application Details</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-textSecondary">Email:</span>
                    <span className="font-medium text-text">{applicant.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-textSecondary">Course:</span>
                    <span className="font-medium text-text">{applicant.course}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-textSecondary">College:</span>
                    <span className="font-medium text-text">{applicant.college}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-textSecondary">Loan Amount:</span>
                    <span className="font-medium text-text">₹{applicant.loanAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-textSecondary">Submitted:</span>
                    <span className="font-medium text-text">
                      {new Date(applicant.submittedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Fraud Score Gauge */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-text">Fraud Risk Analysis</h3>
                <div className="flex items-center justify-center">
                  <ResponsiveContainer width="100%" height={200}>
                    <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%" data={fraudScoreData}>
                      <RadialBar dataKey="value" cornerRadius={10} fill="#8884d8" />
                    </RadialBarChart>
                  </ResponsiveContainer>
                </div>
                <div className="text-center">
                  <div className={`text-3xl font-bold ${getRiskColor(applicant.fraudRisk)}`}>
                    {applicant.fraudRisk}%
                  </div>
                  <p className="text-textSecondary">
                    {applicant.fraudRisk < 30 ? 'Low Risk' : 
                     applicant.fraudRisk < 70 ? 'Medium Risk' : 'High Risk'}
                  </p>
                </div>
              </div>
            </div>

            {/* Risk Factors */}
            <div>
              <h3 className="text-lg font-semibold text-text mb-4">Risk Factor Breakdown</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {riskFactors.map((factor, index) => (
                  <motion.div
                    key={factor.factor}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-gray-50 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-text">{factor.factor}</span>
                      <span className={`font-bold ${getRiskColor(factor.score)}`}>
                        {factor.score}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                      <motion.div
                        className={`h-2 rounded-full ${
                          factor.score < 30 ? 'bg-green-500' : 
                          factor.score < 70 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        initial={{ width: 0 }}
                        animate={{ width: `${factor.score}%` }}
                        transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                      />
                    </div>
                    <p className="text-sm text-textSecondary">{factor.description}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Enhanced Behavioral Analysis */}
            <div>
              <h3 className="text-lg font-semibold text-text mb-4">Detailed Behavioral Analysis</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {behaviorData.map((item, index) => (
                  <motion.div
                    key={item.name}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className="text-center p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="text-2xl font-bold text-text mb-1">{Math.round(item.value)}%</div>
                    <div className="text-sm text-textSecondary">{item.name}</div>
                  </motion.div>
                ))}
              </div>
              
              {/* Detailed Metrics Table */}
              {applicant.behavioralData && (
                <div className="mt-6">
                  <h4 className="text-md font-semibold text-text mb-3">Detailed Metrics</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Zap className="w-4 h-4 text-blue-500" />
                        <span className="text-textSecondary">Typing Speed</span>
                      </div>
                      <span className="font-medium text-text">{Math.round(applicant.behavioralData.typingSpeed)} WPM</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Activity className="w-4 h-4 text-purple-500" />
                        <span className="text-textSecondary">Error Rate</span>
                      </div>
                      <span className="font-medium text-text">{applicant.behavioralData.errorRate.toFixed(1)}%</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <MousePointer className="w-4 h-4 text-green-500" />
                        <span className="text-textSecondary">Mouse Moves</span>
                      </div>
                      <span className="font-medium text-text">{applicant.behavioralData.mouseMovements}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Scroll className="w-4 h-4 text-orange-500" />
                        <span className="text-textSecondary">Scroll Changes</span>
                      </div>
                      <span className="font-medium text-text">{applicant.behavioralData.scrollDirectionChanges}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Shield className="w-4 h-4 text-blue-500" />
                        <span className="text-textSecondary">Device Score</span>
                      </div>
                      <span className="font-medium text-text">{Math.round(applicant.behavioralData.deviceConsistency)}%</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-gray-500" />
                        <span className="text-textSecondary">Form Time</span>
                      </div>
                      <span className="font-medium text-text">{Math.round(applicant.behavioralData.formCompletionTime)}s</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Activity className="w-4 h-4 text-indigo-500" />
                        <span className="text-textSecondary">Field Visits</span>
                      </div>
                      <span className="font-medium text-text">{applicant.behavioralData.fieldVisits}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-pink-50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Activity className="w-4 h-4 text-pink-500" />
                        <span className="text-textSecondary">Copy/Paste</span>
                      </div>
                      <span className="font-medium text-text">{applicant.behavioralData.copyPasteEvents}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4 pt-6 border-t border-gray-200">
              <motion.button
                onClick={handleReject}
                className="flex-1 bg-red-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-red-600 transition-colors duration-200 flex items-center justify-center space-x-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <XCircle className="h-5 w-5" />
                <span>Reject Application</span>
              </motion.button>
              
              <motion.button
                onClick={handleApprove}
                className="flex-1 bg-green-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-600 transition-colors duration-200 flex items-center justify-center space-x-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <CheckCircle className="h-5 w-5" />
                <span>Approve Application</span>
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default FraudModal
