import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, CheckCircle, XCircle, Clock, AlertTriangle, TrendingUp, Users, Shield } from 'lucide-react'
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
}

const OfficerDashboardMain: React.FC = () => {
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null)

  // Mock data for applicants
  const applicants: Applicant[] = [
    {
      id: 'APP001',
      name: 'Riya Sharma',
      email: 'riya.sharma@email.com',
      college: 'IIT Bombay',
      course: 'Engineering',
      loanAmount: 250000,
      fraudRisk: 15,
      status: 'pending',
      submittedAt: '2024-01-15T10:30:00Z'
    },
    {
      id: 'APP002',
      name: 'Amit Kumar',
      email: 'amit.kumar@email.com',
      college: 'AIIMS Delhi',
      course: 'Medicine',
      loanAmount: 500000,
      fraudRisk: 72,
      status: 'pending',
      submittedAt: '2024-01-15T11:15:00Z'
    },
    {
      id: 'APP003',
      name: 'Priya Patel',
      email: 'priya.patel@email.com',
      college: 'IIM Ahmedabad',
      course: 'Business',
      loanAmount: 180000,
      fraudRisk: 8,
      status: 'approved',
      submittedAt: '2024-01-14T14:20:00Z'
    },
    {
      id: 'APP004',
      name: 'Rajesh Singh',
      email: 'rajesh.singh@email.com',
      college: 'VIT Vellore',
      course: 'Engineering',
      loanAmount: 320000,
      fraudRisk: 45,
      status: 'pending',
      submittedAt: '2024-01-14T16:45:00Z'
    },
    {
      id: 'APP005',
      name: 'Sneha Reddy',
      email: 'sneha.reddy@email.com',
      college: 'Delhi University',
      course: 'Science',
      loanAmount: 150000,
      fraudRisk: 25,
      status: 'approved',
      submittedAt: '2024-01-13T13:30:00Z'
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

  return (
    <div className="min-h-screen bg-background">
      <main className="section-padding">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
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
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="card text-center"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div className="text-2xl font-bold text-primary mb-1">{applicants.length}</div>
              <div className="text-sm text-textSecondary">Total Applications</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="card text-center"
            >
              <div className="w-12 h-12 bg-error/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-6 h-6 text-error" />
              </div>
              <div className="text-2xl font-bold text-error mb-1">
                {applicants.filter(a => a.fraudRisk >= 70).length}
              </div>
              <div className="text-sm text-textSecondary">High Risk</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="card text-center"
            >
              <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Clock className="w-6 h-6 text-warning" />
              </div>
              <div className="text-2xl font-bold text-warning mb-1">
                {applicants.filter(a => a.status === 'pending').length}
              </div>
              <div className="text-sm text-textSecondary">Pending Review</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="card text-center"
            >
              <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-6 h-6 text-success" />
              </div>
              <div className="text-2xl font-bold text-success mb-1">
                {applicants.filter(a => a.status === 'approved').length}
              </div>
              <div className="text-sm text-textSecondary">Approved</div>
            </motion.div>
          </div>

          {/* Fraud Risk Distribution Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="card mb-8"
          >
            <h3 className="text-xl font-semibold text-primary mb-6">Fraud Risk Distribution</h3>
            <div className="h-64">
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
            <div className="flex justify-center space-x-6 mt-4">
              {chartData.map((item, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-sm text-textSecondary">{item.name}: {item.value}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Applicants Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="card overflow-hidden"
          >
            <h3 className="text-xl font-semibold text-primary mb-6">Recent Applications</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-textSecondary uppercase tracking-wider">
                      Applicant
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-textSecondary uppercase tracking-wider">
                      College & Course
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-textSecondary uppercase tracking-wider">
                      Loan Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-textSecondary uppercase tracking-wider">
                      Fraud Risk
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-textSecondary uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-textSecondary uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-border">
                  {applicants.map((applicant, index) => (
                    <motion.tr
                      key={applicant.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7 + index * 0.1 }}
                      className="hover:bg-muted/50 cursor-pointer"
                      onClick={() => setSelectedApplicant(applicant)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-primary">{applicant.name}</div>
                          <div className="text-sm text-textSecondary">{applicant.email}</div>
                          <div className="text-xs text-textSecondary">ID: {applicant.id}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-primary">{applicant.college}</div>
                          <div className="text-sm text-textSecondary">{applicant.course}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-primary">
                          ₹{applicant.loanAmount.toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getRiskBadge(applicant.fraudRisk)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(applicant.status)}`}>
                          {getStatusIcon(applicant.status)}
                          <span className="ml-1 capitalize">{applicant.status}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button className="text-primary hover:text-accent transition-colors duration-200">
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
              className="bg-white rounded-xl shadow-large max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-primary">{selectedApplicant.name}</h2>
                    <p className="text-textSecondary">Application ID: {selectedApplicant.id}</p>
                  </div>
                  <button
                    onClick={() => setSelectedApplicant(null)}
                    className="p-2 hover:bg-muted rounded-lg transition-colors duration-200"
                  >
                    <XCircle className="h-6 w-6 text-textSecondary" />
                  </button>
                </div>

                {/* Fraud Risk Score */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-primary mb-4">Fraud Risk Analysis</h3>
                  <div className="bg-muted rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-medium text-text">Overall Risk Score</span>
                      <span className={`text-2xl font-bold ${
                        selectedApplicant.fraudRisk < 30 ? 'text-success' :
                        selectedApplicant.fraudRisk < 70 ? 'text-warning' : 'text-error'
                      }`}>
                        {selectedApplicant.fraudRisk}%
                      </span>
                    </div>
                    <div className="w-full bg-white rounded-full h-3 mb-4">
                      <motion.div
                        className={`h-3 rounded-full ${
                          selectedApplicant.fraudRisk < 30 ? 'bg-success' :
                          selectedApplicant.fraudRisk < 70 ? 'bg-warning' : 'bg-error'
                        }`}
                        initial={{ width: 0 }}
                        animate={{ width: `${selectedApplicant.fraudRisk}%` }}
                        transition={{ delay: 0.5, duration: 1 }}
                      />
                    </div>
                  </div>
                </div>

                {/* Explainability */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-primary mb-4">🔎 Explainability</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-4 bg-muted rounded-lg">
                      <span className="text-sm font-medium text-text">Device mismatch</span>
                      <span className="text-sm font-bold text-warning">40%</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-muted rounded-lg">
                      <span className="text-sm font-medium text-text">Hesitation anomaly</span>
                      <span className="text-sm font-bold text-warning">30%</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-muted rounded-lg">
                      <span className="text-sm font-medium text-text">Document tampering</span>
                      <span className="text-sm font-bold text-error">20%</span>
                    </div>
                  </div>
                </div>

                {/* Application Details */}
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-primary mb-4">Application Details</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-textSecondary">Email:</span>
                      <span className="font-medium text-text">{selectedApplicant.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-textSecondary">College:</span>
                      <span className="font-medium text-text">{selectedApplicant.college}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-textSecondary">Course:</span>
                      <span className="font-medium text-text">{selectedApplicant.course}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-textSecondary">Loan Amount:</span>
                      <span className="font-medium text-text">₹{selectedApplicant.loanAmount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-4">
                  <motion.button
                    onClick={() => handleReject(selectedApplicant.id)}
                    className="flex-1 bg-error text-white px-6 py-3 rounded-lg font-medium hover:bg-error/90 transition-colors duration-200 flex items-center justify-center space-x-2"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <XCircle className="h-5 w-5" />
                    <span>Reject Application</span>
                  </motion.button>
                  
                  <motion.button
                    onClick={() => handleApprove(selectedApplicant.id)}
                    className="flex-1 bg-success text-white px-6 py-3 rounded-lg font-medium hover:bg-success/90 transition-colors duration-200 flex items-center justify-center space-x-2"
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
        )}
      </AnimatePresence>
    </div>
  )
}

export default OfficerDashboardMain
