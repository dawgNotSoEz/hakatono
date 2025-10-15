import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, CheckCircle, XCircle, Clock, AlertTriangle, TrendingUp, Users, Shield, LogOut, UserCheck, UserX } from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'

interface Applicant {
  id: string
  name: string
  email: string
  college: string
  course: string
  loanAmount: number
  fraudRisk: number
  status: string
  submittedAt: string
  requiresManualReview?: boolean
}

interface OfficerDashboardMainProps {
  onLogout: () => void
  username: string | null
}

const OfficerDashboardMain: React.FC<OfficerDashboardMainProps> = ({ onLogout, username }) => {
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null)

  // Indian applicant data with manual review flags
  const applicants: Applicant[] = [
    {
      id: 'APP001',
      name: 'Arjun Kumar Singh',
      email: 'arjun.singh@gmail.com',
      college: 'Indian Institute of Technology Bombay',
      course: 'Computer Science Engineering',
      loanAmount: 450000,
      fraudRisk: 12,
      status: 'approved',
      submittedAt: '2024-01-15T10:30:00Z',
      requiresManualReview: false
    },
    {
      id: 'APP002',
      name: 'Priya Sharma',
      email: 'priya.sharma@yahoo.com',
      college: 'All India Institute of Medical Sciences Delhi',
      course: 'Bachelor of Medicine and Bachelor of Surgery',
      loanAmount: 750000,
      fraudRisk: 68,
      status: 'pending',
      submittedAt: '2024-01-15T11:15:00Z',
      requiresManualReview: true
    },
    {
      id: 'APP003',
      name: 'Rahul Gupta',
      email: 'rahul.gupta@outlook.com',
      college: 'Indian Institute of Management Ahmedabad',
      course: 'Master of Business Administration',
      loanAmount: 320000,
      fraudRisk: 8,
      status: 'approved',
      submittedAt: '2024-01-14T14:20:00Z',
      requiresManualReview: false
    },
    {
      id: 'APP004',
      name: 'Kavya Reddy',
      email: 'kavya.reddy@gmail.com',
      college: 'Vellore Institute of Technology',
      course: 'Electronics and Communication Engineering',
      loanAmount: 380000,
      fraudRisk: 42,
      status: 'pending',
      submittedAt: '2024-01-14T16:45:00Z',
      requiresManualReview: true
    },
    {
      id: 'APP005',
      name: 'Vikram Patel',
      email: 'vikram.patel@hotmail.com',
      college: 'Delhi University',
      course: 'Bachelor of Science in Physics',
      loanAmount: 180000,
      fraudRisk: 22,
      status: 'approved',
      submittedAt: '2024-01-13T13:30:00Z',
      requiresManualReview: false
    },
    {
      id: 'APP006',
      name: 'Ananya Joshi',
      email: 'ananya.joshi@gmail.com',
      college: 'National Institute of Technology Karnataka',
      course: 'Mechanical Engineering',
      loanAmount: 280000,
      fraudRisk: 35,
      status: 'pending',
      submittedAt: '2024-01-12T09:15:00Z',
      requiresManualReview: false
    },
    {
      id: 'APP007',
      name: 'Suresh Kumar',
      email: 'suresh.kumar@yahoo.com',
      college: 'Jawaharlal Nehru University',
      course: 'Master of Arts in Economics',
      loanAmount: 120000,
      fraudRisk: 75,
      status: 'rejected',
      submittedAt: '2024-01-11T16:30:00Z',
      requiresManualReview: true
    },
    {
      id: 'APP008',
      name: 'Meera Nair',
      email: 'meera.nair@gmail.com',
      college: 'Anna University Chennai',
      course: 'Civil Engineering',
      loanAmount: 350000,
      fraudRisk: 18,
      status: 'approved',
      submittedAt: '2024-01-10T11:45:00Z',
      requiresManualReview: false
    }
  ]

  const getRiskBadge = (risk: number) => {
    if (risk < 30) {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-success/20 text-success">🟢 Low</span>
    } else if (risk < 70) {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-warning/20 text-warning">🟡 Medium</span>
    } else {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-error/20 text-error">🔴 High</span>
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-5 w-5 text-success" />
      case 'rejected':
        return <XCircle className="h-5 w-5 text-error" />
      default:
        return <Clock className="h-5 w-5 text-warning" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'text-success bg-success/20'
      case 'rejected':
        return 'text-error bg-error/20'
      default:
        return 'text-warning bg-warning/20'
    }
  }

  // Chart data for fraud risk distribution
  const chartData = [
    { name: 'Low Risk', value: applicants.filter(a => a.fraudRisk < 30).length, color: '#10B981' },
    { name: 'Medium Risk', value: applicants.filter(a => a.fraudRisk >= 30 && a.fraudRisk < 70).length, color: '#F59E0B' },
    { name: 'High Risk', value: applicants.filter(a => a.fraudRisk >= 70).length, color: '#EF4444' }
  ]

  const handleApprove = (applicantId: string) => {
    console.log('Approving application:', applicantId)
    setSelectedApplicant(null)
  }

  const handleReject = (applicantId: string) => {
    console.log('Rejecting application:', applicantId)
    setSelectedApplicant(null)
  }

  const handleManualReview = (applicantId: string) => {
    console.log('Flagging for manual review:', applicantId)
    setSelectedApplicant(null)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header with Logout */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Officer Dashboard</h1>
                <p className="text-sm text-gray-600">Welcome, {username}</p>
              </div>
            </div>
            <motion.button
              onClick={onLogout}
              className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-red-600 transition-colors duration-200 rounded-lg hover:bg-gray-50"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <LogOut className="w-4 h-4" />
              <span className="font-medium">Logout</span>
            </motion.button>
          </div>
        </div>
      </div>

      <main className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <div className="pill-primary w-fit mx-auto mb-4">
              <Shield className="w-4 h-4 mr-2" />
              Loan Officer Dashboard
            </div>
            <h1 className="text-4xl font-bold text-primary mb-4">
              Fraud Detection Analytics
            </h1>
            <p className="text-xl text-textSecondary max-w-3xl mx-auto">
              Monitor and review education loan applications with AI-powered fraud detection. 
              Make informed decisions with comprehensive risk analysis.
            </p>
          </motion.div>

          {/* Analytics Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6 mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="card text-center p-8 hover:shadow-lg transition-shadow duration-300"
            >
              <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-6">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <div className="text-4xl font-bold text-primary mb-3">{applicants.length}</div>
              <div className="text-base font-medium text-textSecondary">Total Applications</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="card text-center p-8 hover:shadow-lg transition-shadow duration-300"
            >
              <div className="w-16 h-16 bg-error/10 rounded-lg flex items-center justify-center mx-auto mb-6">
                <AlertTriangle className="w-8 h-8 text-error" />
              </div>
              <div className="text-4xl font-bold text-error mb-3">
                {applicants.filter(a => a.fraudRisk >= 70).length}
              </div>
              <div className="text-base font-medium text-textSecondary">High Risk</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="card text-center p-8 hover:shadow-lg transition-shadow duration-300"
            >
              <div className="w-16 h-16 bg-warning/10 rounded-lg flex items-center justify-center mx-auto mb-6">
                <Clock className="w-8 h-8 text-warning" />
              </div>
              <div className="text-4xl font-bold text-warning mb-3">
                {applicants.filter(a => a.status === 'pending').length}
              </div>
              <div className="text-base font-medium text-textSecondary">Pending Review</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="card text-center p-8 hover:shadow-lg transition-shadow duration-300"
            >
              <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-6">
                <UserCheck className="w-8 h-8 text-blue-600" />
              </div>
              <div className="text-4xl font-bold text-blue-600 mb-3">
                {applicants.filter(a => a.requiresManualReview).length}
              </div>
              <div className="text-base font-medium text-textSecondary">Manual Review</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="card text-center p-8 hover:shadow-lg transition-shadow duration-300"
            >
              <div className="w-16 h-16 bg-success/10 rounded-lg flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-8 h-8 text-success" />
              </div>
              <div className="text-4xl font-bold text-success mb-3">
                {applicants.filter(a => a.status === 'approved').length}
              </div>
              <div className="text-base font-medium text-textSecondary">Approved</div>
            </motion.div>
          </div>

          {/* Fraud Risk Distribution Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="card p-8 mb-12 hover:shadow-lg transition-shadow duration-300"
          >
            <h3 className="text-2xl font-semibold text-primary mb-8">Fraud Risk Distribution</h3>
            <div className="h-80 mb-8">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-8">
              {chartData.map((item, index) => (
                <div key={index} className="flex items-center space-x-3 px-4 py-3 bg-gray-50 rounded-lg">
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-base font-medium text-textSecondary">{item.name}: {item.value}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Applicants Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="card overflow-hidden hover:shadow-lg transition-shadow duration-300"
          >
            <div className="p-8 border-b border-border">
              <h3 className="text-2xl font-semibold text-primary mb-2">Recent Applications</h3>
              <p className="text-base text-textSecondary">Click on any application to view detailed analysis</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-8 py-6 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">
                      Applicant
                    </th>
                    <th className="px-8 py-6 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">
                      College & Course
                    </th>
                    <th className="px-8 py-6 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">
                      Loan Amount
                    </th>
                    <th className="px-8 py-6 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">
                      Fraud Risk
                    </th>
                    <th className="px-8 py-6 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-8 py-6 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {applicants.map((applicant, index) => (
                    <motion.tr
                      key={applicant.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7 + index * 0.1 }}
                      className="hover:bg-gray-50 cursor-pointer transition-colors duration-200"
                      onClick={() => setSelectedApplicant(applicant)}
                    >
                      <td className="px-8 py-6 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-12 w-12">
                            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-base font-medium text-primary">
                                {applicant.name.split(' ').map(n => n[0]).join('')}
                              </span>
                            </div>
                          </div>
                          <div className="ml-5">
                            <div className="text-base font-semibold text-gray-900">{applicant.name}</div>
                            <div className="text-sm text-gray-500">{applicant.email}</div>
                            <div className="text-xs text-gray-400">ID: {applicant.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap">
                        <div>
                          <div className="text-base font-semibold text-gray-900">{applicant.college}</div>
                          <div className="text-sm text-gray-500">{applicant.course}</div>
                        </div>
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap">
                        <div className="text-base font-semibold text-gray-900">
                          ₹{applicant.loanAmount.toLocaleString()}
                        </div>
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap">
                        {getRiskBadge(applicant.fraudRisk)}
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(applicant.status)}`}>
                            {getStatusIcon(applicant.status)}
                            <span className="ml-2 capitalize">{applicant.status}</span>
                          </span>
                          {applicant.requiresManualReview && (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                              <UserCheck className="w-4 h-4 mr-2" />
                              Manual Review
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap text-sm font-medium">
                        <button className="text-primary hover:text-primary-dark transition-colors duration-200 font-semibold text-base">
                          View Details
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Fraud Detail Modal */}
      <AnimatePresence>
        {selectedApplicant && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
            onClick={() => setSelectedApplicant(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-xl shadow-large max-w-3xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-10">
                {/* Header */}
                <div className="flex items-center justify-between mb-10">
                  <div>
                    <h2 className="text-3xl font-bold text-primary mb-2">{selectedApplicant.name}</h2>
                    <p className="text-lg text-textSecondary">Application ID: {selectedApplicant.id}</p>
                  </div>
                  <button
                    onClick={() => setSelectedApplicant(null)}
                    className="p-3 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                  >
                    <XCircle className="h-7 w-7 text-gray-500" />
                  </button>
                </div>

                {/* Fraud Risk Score */}
                <div className="mb-12">
                  <h3 className="text-2xl font-semibold text-primary mb-6">Fraud Risk Analysis</h3>
                  <div className="bg-gray-50 rounded-xl p-8">
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-lg font-medium text-gray-700">Overall Risk Score</span>
                      <span className={`text-4xl font-bold ${
                        selectedApplicant.fraudRisk < 30 ? 'text-green-600' :
                        selectedApplicant.fraudRisk < 70 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {selectedApplicant.fraudRisk}%
                      </span>
                    </div>
                    <div className="w-full bg-white rounded-full h-4 mb-2">
                      <motion.div
                        className={`h-4 rounded-full ${
                          selectedApplicant.fraudRisk < 30 ? 'bg-green-500' :
                          selectedApplicant.fraudRisk < 70 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        initial={{ width: 0 }}
                        animate={{ width: `${selectedApplicant.fraudRisk}%` }}
                        transition={{ delay: 0.5, duration: 1 }}
                      />
                    </div>
                  </div>
                </div>

                {/* Explainability */}
                <div className="mb-12">
                  <h3 className="text-2xl font-semibold text-primary mb-6">🔎 Explainability</h3>
                  <div className="space-y-6">
                    <div className="flex justify-between items-center p-6 bg-gray-50 rounded-xl">
                      <span className="text-lg font-medium text-gray-700">Device mismatch</span>
                      <span className="text-xl font-bold text-orange-600">40%</span>
                    </div>
                    <div className="flex justify-between items-center p-6 bg-gray-50 rounded-xl">
                      <span className="text-lg font-medium text-gray-700">Hesitation anomaly</span>
                      <span className="text-xl font-bold text-yellow-600">30%</span>
                    </div>
                    <div className="flex justify-between items-center p-6 bg-gray-50 rounded-xl">
                      <span className="text-lg font-medium text-gray-700">Document tampering</span>
                      <span className="text-xl font-bold text-red-600">20%</span>
                    </div>
                  </div>
                </div>

                {/* Application Details */}
                <div className="mb-12">
                  <h3 className="text-2xl font-semibold text-primary mb-6">Application Details</h3>
                  <div className="grid grid-cols-2 gap-8 text-base">
                    <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                      <span className="text-gray-600 font-medium">Email:</span>
                      <span className="font-semibold text-gray-900">{selectedApplicant.email}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                      <span className="text-gray-600 font-medium">College:</span>
                      <span className="font-semibold text-gray-900">{selectedApplicant.college}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                      <span className="text-gray-600 font-medium">Course:</span>
                      <span className="font-semibold text-gray-900">{selectedApplicant.course}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                      <span className="text-gray-600 font-medium">Loan Amount:</span>
                      <span className="font-semibold text-gray-900">₹{selectedApplicant.loanAmount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-6">
                  <div className="flex space-x-6">
                    <motion.button
                      onClick={() => handleReject(selectedApplicant.id)}
                      className="flex-1 bg-red-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-red-700 transition-colors duration-200 flex items-center justify-center space-x-3 text-lg"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <XCircle className="h-6 w-6" />
                      <span>Reject Application</span>
                    </motion.button>
                    
                    <motion.button
                      onClick={() => handleApprove(selectedApplicant.id)}
                      className="flex-1 bg-green-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-green-700 transition-colors duration-200 flex items-center justify-center space-x-3 text-lg"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <CheckCircle className="h-6 w-6" />
                      <span>Approve Application</span>
                    </motion.button>
                  </div>
                  
                  {selectedApplicant.status === 'pending' && !selectedApplicant.requiresManualReview && (
                    <motion.button
                      onClick={() => handleManualReview(selectedApplicant.id)}
                      className="w-full bg-blue-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center space-x-3 text-lg"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <UserCheck className="h-6 w-6" />
                      <span>Flag for Manual Review</span>
                    </motion.button>
                  )}
                  
                  {selectedApplicant.requiresManualReview && (
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                      <div className="flex items-center space-x-3">
                        <UserCheck className="h-6 w-6 text-blue-600" />
                        <span className="text-lg font-semibold text-blue-800">This application requires manual review</span>
                      </div>
                      <p className="text-base text-blue-600 mt-2">
                        Additional verification needed due to risk factors or system flags
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default OfficerDashboardMain
