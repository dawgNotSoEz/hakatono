import { useState } from 'react'
import { motion } from 'framer-motion'
import { Upload, FileText } from 'lucide-react'

interface ApplicationData {
  name: string
  email: string
  course: string
  loanAmount: string
  college: string
  pan: string
  documents: File[]
}

interface StudentFormProps {
  data: ApplicationData
  setData: (data: ApplicationData) => void
  onSubmit: () => void
}

const StudentForm: React.FC<StudentFormProps> = ({ data, setData, onSubmit }) => {
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleInputChange = (field: keyof ApplicationData, value: string | File[]) => {
    setData({ ...data, [field]: value })
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' })
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!data.name.trim()) newErrors.name = 'Name is required'
    if (!data.email.trim()) newErrors.email = 'Email is required'
    if (!data.course.trim()) newErrors.course = 'Course is required'
    if (!data.loanAmount.trim()) newErrors.loanAmount = 'Loan amount is required'
    if (!data.college.trim()) newErrors.college = 'College is required'
    if (!data.pan.trim()) newErrors.pan = 'PAN is required'
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateForm()) {
      onSubmit()
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    handleInputChange('documents', files)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card"
    >
      <h2 className="text-2xl font-semibold text-text mb-6">Application Details</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-text mb-2">
              Full Name *
            </label>
            <input
              type="text"
              value={data.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className={`input-field ${errors.name ? 'border-red-500' : ''}`}
              placeholder="Enter your full name"
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-text mb-2">
              Email Address *
            </label>
            <input
              type="email"
              value={data.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              className={`input-field ${errors.email ? 'border-red-500' : ''}`}
              placeholder="Enter your email"
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-text mb-2">
              Course *
            </label>
            <select
              value={data.course}
              onChange={(e) => handleInputChange('course', e.target.value)}
              className={`input-field ${errors.course ? 'border-red-500' : ''}`}
            >
              <option value="">Select your course</option>
              <option value="Engineering">Engineering</option>
              <option value="Medicine">Medicine</option>
              <option value="Business">Business Administration</option>
              <option value="Arts">Arts & Humanities</option>
              <option value="Science">Science</option>
              <option value="Law">Law</option>
            </select>
            {errors.course && (
              <p className="text-red-500 text-sm mt-1">{errors.course}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-text mb-2">
              Loan Amount (₹) *
            </label>
            <input
              type="number"
              value={data.loanAmount}
              onChange={(e) => handleInputChange('loanAmount', e.target.value)}
              className={`input-field ${errors.loanAmount ? 'border-red-500' : ''}`}
              placeholder="Enter loan amount"
              min="10000"
              max="2000000"
            />
            {errors.loanAmount && (
              <p className="text-red-500 text-sm mt-1">{errors.loanAmount}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-text mb-2">
              College/University *
            </label>
            <input
              type="text"
              value={data.college}
              onChange={(e) => handleInputChange('college', e.target.value)}
              className={`input-field ${errors.college ? 'border-red-500' : ''}`}
              placeholder="Enter college name"
            />
            {errors.college && (
              <p className="text-red-500 text-sm mt-1">{errors.college}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-text mb-2">
              PAN Number *
            </label>
            <input
              type="text"
              value={data.pan}
              onChange={(e) => handleInputChange('pan', e.target.value.toUpperCase())}
              className={`input-field ${errors.pan ? 'border-red-500' : ''}`}
              placeholder="ABCDE1234F"
              maxLength={10}
            />
            {errors.pan && (
              <p className="text-red-500 text-sm mt-1">{errors.pan}</p>
            )}
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-text mb-2">
            Supporting Documents
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary transition-colors duration-200">
            <input
              type="file"
              multiple
              onChange={handleFileUpload}
              className="hidden"
              id="file-upload"
              accept=".pdf,.jpg,.jpeg,.png"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-textSecondary mb-2">
                Click to upload documents or drag and drop
              </p>
              <p className="text-sm text-gray-500">
                PDF, JPG, PNG files (Max 10MB each)
              </p>
            </label>
          </div>
          
          {data.documents.length > 0 && (
            <div className="mt-4 space-y-2">
              {data.documents.map((file, index) => (
                <div key={index} className="flex items-center space-x-2 text-sm text-textSecondary">
                  <FileText className="h-4 w-4" />
                  <span>{file.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <motion.button
          type="submit"
          className="w-full btn-primary"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Submit Application
        </motion.button>
      </form>
    </motion.div>
  )
}

export default StudentForm
