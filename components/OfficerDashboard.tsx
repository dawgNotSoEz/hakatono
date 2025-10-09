import { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Filter, Eye, CheckCircle, XCircle, Clock, Shield } from 'lucide-react'
import FraudModal from './FraudModal'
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

const OfficerDashboard: React.FC = () => {
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all')

  // Mock data for applicants with behavioral data
  const mockApplicants: Applicant[] = [
    {
      id: 'APP001',
      name: 'Rajesh Kumar',
      email: 'rajesh.kumar@email.com',
      course: 'Engineering',
      loanAmount: 250000,
      college: 'IIT Bombay',
      fraudRisk: 15,
      status: 'pending',
      submittedAt: '2024-01-15T10:30:00Z',
      behaviorScore: 85,
      behavioralData: {
        typingSpeed: 45,
        keystrokeIntervals: [120, 150, 180, 200, 160, 140, 170, 190, 130, 180],
        errorRate: 5.2,
        hesitationTime: 450,
        deviceConsistency: 92,
        mouseMovements: 35,
        mouseClicks: 12,
        scrollEvents: 8,
        scrollDirectionChanges: 4,
        formCompletionTime: 180,
        focusChanges: 15,
        fieldVisits: 6,
        copyPasteEvents: 2,
        timeOnPage: 180,
        idleTime: 30,
        sessionDuration: 180
      },
      fraudAnalysis: {
        riskScore: 15,
        riskLevel: 'low',
        factors: {
          typingAnomaly: 5,
          deviceInconsistency: 8,
          interactionPatterns: 2,
          timingAnomaly: 0,
          behavioralInconsistency: 0
        },
        recommendations: [],
        isLegitimate: true
      }
    },
    {
      id: 'APP002',
      name: 'Priya Sharma',
      email: 'priya.sharma@email.com',
      course: 'Medicine',
      loanAmount: 500000,
      college: 'AIIMS Delhi',
      fraudRisk: 45,
      status: 'pending',
      submittedAt: '2024-01-15T11:15:00Z',
      behaviorScore: 62
    },
    {
      id: 'APP003',
      name: 'Amit Singh',
      email: 'amit.singh@email.com',
      course: 'Business',
      loanAmount: 180000,
      college: 'IIM Ahmedabad',
      fraudRisk: 8,
      status: 'approved',
      submittedAt: '2024-01-14T14:20:00Z',
      behaviorScore: 92
    },
    {
      id: 'APP004',
      name: 'Sneha Patel',
      email: 'sneha.patel@email.com',
      course: 'Engineering',
      loanAmount: 320000,
      college: 'VIT Vellore',
      fraudRisk: 78,
      status: 'rejected',
      submittedAt: '2024-01-14T16:45:00Z',
      behaviorScore: 28,
      behavioralData: {
        typingSpeed: 8,
        keystrokeIntervals: [50, 45, 52, 48, 51, 49, 47, 50, 46, 49],
        errorRate: 35.8,
        hesitationTime: 25,
        deviceConsistency: 45,
        mouseMovements: 2,
        mouseClicks: 1,
        scrollEvents: 1,
        scrollDirectionChanges: 0,
        formCompletionTime: 25,
        focusChanges: 3,
        fieldVisits: 2,
        copyPasteEvents: 15,
        timeOnPage: 25,
        idleTime: 5,
        sessionDuration: 25
      },
      fraudAnalysis: {
        riskScore: 78,
        riskLevel: 'high',
        factors: {
          typingAnomaly: 35,
          deviceInconsistency: 30,
          interactionPatterns: 25,
          timingAnomaly: 25,
          behavioralInconsistency: 20
        },
        recommendations: [
          'Extremely unusual typing speed detected',
          'Very high error rate suggests automated input',
          'Very low mouse activity',
          'Extremely fast form completion',
          'Excessive copy-paste activity'
        ],
        isLegitimate: false
      }
    },
    {
      id: 'APP005',
      name: 'Vikram Reddy',
      email: 'vikram.reddy@email.com',
      course: 'Science',
      loanAmount: 150000,
      college: 'Delhi University',
      fraudRisk: 25,
      status: 'pending',
      submittedAt: '2024-01-15T09:10:00Z',
      behaviorScore: 75
    },
    {
      id: 'APP006',
      name: 'Anita Desai',
      email: 'anita.desai@email.com',
      course: 'Law',
      loanAmount: 200000,
      college: 'NLSIU Bangalore',
      fraudRisk: 12,
      status: 'approved',
      submittedAt: '2024-01-13T13:30:00Z',
      behaviorScore: 88
    }
  ]

  const filteredApplicants = mockApplicants.filter(applicant => {
    const matchesSearch = applicant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         applicant.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         applicant.id.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesFilter = filterStatus === 'all' || applicant.status === filterStatus
    
    return matchesSearch && matchesFilter
  })

  const getRiskBadge = (risk: number) => {
    if (risk < 30) {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">🟢 Low</span>
    } else if (risk < 70) {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">🟡 Medium</span>
    } else {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">🔴 High</span>
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-500" />
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'text-green-600 bg-green-50'
      case 'rejected':
        return 'text-red-600 bg-red-50'
      default:
        return 'text-yellow-600 bg-yellow-50'
    }
  }

  return (
    <div className="max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16"
      >
        <div className="pill-accent w-fit mx-auto mb-6">
          <Shield className="w-4 h-4 mr-2" />
          Officer Dashboard
        </div>
        <h1 className="text-5xl font-bold text-text mb-6">
          Loan Officer Dashboard
        </h1>
        <p className="text-textSecondary text-xl max-w-3xl mx-auto">
          Monitor and review education loan applications with AI-powered fraud detection. 
          Make informed decisions with comprehensive risk analysis.
        </p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-textSecondary">Total Applications</p>
              <p className="text-2xl font-bold text-text">{mockApplicants.length}</p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Eye className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-textSecondary">Pending Review</p>
              <p className="text-2xl font-bold text-yellow-600">
                {mockApplicants.filter(a => a.status === 'pending').length}
              </p>
            </div>
            <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-textSecondary">Approved</p>
              <p className="text-2xl font-bold text-green-600">
                {mockApplicants.filter(a => a.status === 'approved').length}
              </p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-textSecondary">High Risk</p>
              <p className="text-2xl font-bold text-red-600">
                {mockApplicants.filter(a => a.fraudRisk > 70).length}
              </p>
            </div>
            <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
              <XCircle className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search applications..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          
          <div className="flex items-center space-x-4">
            <Filter className="h-4 w-4 text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="input-field"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Applications Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Applicant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Course & College
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Loan Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fraud Risk
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Submitted
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredApplicants.map((applicant, index) => (
                <motion.tr
                  key={applicant.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => setSelectedApplicant(applicant)}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-text">{applicant.name}</div>
                      <div className="text-sm text-textSecondary">{applicant.email}</div>
                      <div className="text-xs text-gray-500">ID: {applicant.id}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-text">{applicant.course}</div>
                      <div className="text-sm text-textSecondary">{applicant.college}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-text">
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
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-textSecondary">
                    {new Date(applicant.submittedAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-primary hover:text-blue-700">
                      View Details
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Fraud Modal */}
      {selectedApplicant && (
        <FraudModal
          applicant={selectedApplicant}
          onClose={() => setSelectedApplicant(null)}
        />
      )}
    </div>
  )
}

export default OfficerDashboard
