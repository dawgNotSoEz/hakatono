import { useState } from 'react'
import { motion } from 'framer-motion'
import { Upload, CheckCircle, AlertTriangle, XCircle, Loader2, FileText, Shield, Camera } from 'lucide-react'

interface VerificationData {
  is_valid: boolean
  confidence: number
  flags: string[]
  fraud_score: number
  extracted_data: {
    name: string
    pan_number: string
    document_type: string
  }
}

const DocumentVerification: React.FC = () => {
  const [files, setFiles] = useState<File[]>([])
  const [isVerifying, setIsVerifying] = useState(false)
  const [verificationData, setVerificationData] = useState<VerificationData | null>(null)
  const [progress, setProgress] = useState(0)

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || [])
    setFiles(selectedFiles)
    
    // Start verification
    setIsVerifying(true)
    
    // Simulate API call
    setTimeout(() => {
      setIsVerifying(false)
      setVerificationData({
        is_valid: true,
        confidence: 0.97,
        flags: [],
        fraud_score: 10,
        extracted_data: {
          name: "Aryan Sharma",
          pan_number: "ABCDE1234F",
          document_type: "PAN"
        }
      })
    }, 2000)
  }

  const handleVerify = async () => {
    setIsVerifying(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      setVerificationData({
        is_valid: true,
        confidence: 0.97,
        flags: [],
        fraud_score: 10,
        extracted_data: {
          name: "Aryan Sharma",
          pan_number: "ABCDE1234F",
          document_type: "PAN"
        }
      })
    } catch (error) {
      console.error('Verification failed:', error)
    }
  }

  const getStatusColor = (isValid: boolean) => {
    return isValid ? 'text-green-500' : 'text-red-500'
  }

  const getStatusIcon = (isValid: boolean) => {
    return isValid ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-lg border border-gray-200"
      >
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Document Verification
          </h2>
          
          {/* Upload Section */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Upload Documents</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Document Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Document Type
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                  <option value="">Select document type</option>
                  <option value="PAN">PAN Card</option>
                  <option value="AADHAAR">Aadhaar Card</option>
                  <option value="PASSPORT">Passport</option>
                  <option value="DRIVING_LICENSE">Driving License</option>
                </select>
              </div>
              
              {/* Document Front */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Document Front
                </label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileUpload}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isVerifying}
                  />
                  <FileText className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
                </div>
              </div>
              
              {/* Document Back */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Document Back (Optional)
                </label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileUpload}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isVerifying}
                  />
                  <FileText className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
                </div>
              </div>
            </div>
            
            {/* Selfie Upload */}
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Selfie (Optional)
              </label>
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={isVerifying}
                />
                <Camera className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
            </div>
            
            {/* Verify Button */}
            <div className="mt-8">
              <motion.button
                onClick={handleVerify}
                disabled={isVerifying || files.length === 0}
                className={`w-full px-6 py-3 rounded-lg font-medium transition-colors ${
                  isVerifying || files.length === 0
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin mr-2" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <Shield className="h-5 w-5 mr-2" />
                    Verify Document
                  </>
                )}
              </motion.button>
            </div>
          </div>
          
          {/* Results Panel */}
          {verificationData && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-gray-50 rounded-lg p-6 border"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Verification Results</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Status */}
                <div className="flex items-center space-x-3">
                  {getStatusIcon(verificationData.is_valid)}
                  <div>
                    <p className={`font-medium ${getStatusColor(verificationData.is_valid)}`}>
                      {verificationData.is_valid ? 'Verified' : 'Fraud Detected'}
                    </p>
                    <p className="text-sm text-gray-600">
                      Confidence: {(verificationData.confidence * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
                
                {/* Confidence Bar */}
                <div>
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Confidence</span>
                    <span>{(verificationData.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <motion.div
                      className={`h-2 rounded-full ${
                        verificationData.is_valid ? 'bg-green-500' : 'bg-red-500'
                      }`}
                      initial={{ width: 0 }}
                      animate={{ width: `${verificationData.confidence * 100}%` }}
                      transition={{ duration: 1 }}
                    />
                  </div>
                </div>
              </div>
              
              {/* Fraud Score */}
              {verificationData.fraud_score > 0 && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                    <span className="font-medium text-red-800">Fraud Risk Detected</span>
                  </div>
                  <p className="text-sm text-red-700 mt-1">
                    Risk Score: {verificationData.fraud_score}/100
                  </p>
                </div>
              )}
              
              {/* Extracted Data */}
              {verificationData.extracted_data && (
                <div className="mt-6">
                  <h4 className="font-medium text-gray-900 mb-3">Extracted Information</h4>
                  <div className="bg-white rounded-lg p-4 border">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Name:</span>
                        <span className="ml-2 font-medium">{verificationData.extracted_data.name}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">PAN:</span>
                        <span className="ml-2 font-medium">{verificationData.extracted_data.pan_number}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Flags */}
              {verificationData.flags && verificationData.flags.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-medium text-gray-900 mb-2">Issues Found</h4>
                  <div className="space-y-2">
                    {verificationData.flags.map((flag, index) => (
                      <div key={index} className="flex items-center space-x-2 text-sm text-orange-600">
                        <AlertTriangle className="h-4 w-4" />
                        <span>{flag}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

export default DocumentVerification
