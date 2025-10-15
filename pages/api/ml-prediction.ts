import { NextApiRequest, NextApiResponse } from 'next'

interface MLPredictionRequest {
  formData: {
    fullName: string
    email: string
    collegeName: string
    course: string
    loanAmount: string
    panNumber: string
    documents: File[]
  }
  behaviorData: {
    typingSpeed: number
    typingSpeedQuartile: number
    keystrokeDensity: number
    copyPasteCount: number
    copyPasteRatio: number
    scrollBehavior: number
    mouseMovements: number
    keystrokeIntervals: number[]
    formCompletionTime: number
    speedCategory: 'ultra-fast' | 'average' | 'ultra-slow'
    botLikelihood: number
  }
  humanVerificationResult?: {
    isHuman: boolean
    confidence: number
    riskScore: number
  }
  documentVerificationResult?: {
    is_valid: boolean
    confidence: number
  }
}

interface MLPredictionResponse {
  prediction: string
  confidence: number
  risk_score: number
  status: 'approved' | 'rejected' | 'manual_review'
  message: string
  details?: any
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const {
      formData,
      behaviorData,
      humanVerificationResult,
      documentVerificationResult
    }: MLPredictionRequest = req.body

    console.log('[ML Prediction API] Processing request:', {
      formData: {
        fullName: formData.fullName,
        email: formData.email,
        collegeName: formData.collegeName,
        course: formData.course,
        loanAmount: formData.loanAmount,
        panNumber: formData.panNumber,
        documentsCount: formData.documents.length
      },
      behaviorData: {
        typingSpeed: behaviorData.typingSpeed,
        botLikelihood: behaviorData.botLikelihood,
        formCompletionTime: behaviorData.formCompletionTime
      },
      humanVerification: humanVerificationResult,
      documentVerification: documentVerificationResult
    })

    // Simple ML-like prediction logic based on multiple factors
    let riskScore = 0
    let prediction = 'manual_review'
    let confidence = 0.5
    let message = 'Application requires manual review'

    // Factor 1: Human Verification
    if (humanVerificationResult) {
      if (!humanVerificationResult.isHuman) {
        riskScore += 40
        message = 'Human verification failed'
      } else if (humanVerificationResult.confidence < 0.7) {
        riskScore += 20
        message = 'Low confidence in human verification'
      }
    }

    // Factor 2: Document Verification
    if (documentVerificationResult) {
      if (!documentVerificationResult.is_valid) {
        riskScore += 30
        message = 'Document verification failed'
      } else if (documentVerificationResult.confidence < 0.7) {
        riskScore += 15
        message = 'Low confidence in document verification'
      }
    }

    // Factor 3: Behavior Analysis
    if (behaviorData.botLikelihood > 70) {
      riskScore += 25
      message = 'Suspicious behavior detected'
    } else if (behaviorData.botLikelihood > 50) {
      riskScore += 15
      message = 'Moderate behavior risk detected'
    }

    // Factor 4: Form Completion Time
    if (behaviorData.formCompletionTime < 10) {
      riskScore += 20
      message = 'Form completed too quickly'
    } else if (behaviorData.formCompletionTime > 1800) {
      riskScore += 10
      message = 'Form completion time unusually long'
    }

    // Factor 5: Typing Speed
    if (behaviorData.typingSpeed > 150) {
      riskScore += 15
      message = 'Typing speed unusually fast'
    } else if (behaviorData.typingSpeed < 10) {
      riskScore += 10
      message = 'Typing speed unusually slow'
    }

    // Factor 6: Loan Amount
    const loanAmount = parseFloat(formData.loanAmount)
    if (loanAmount > 500000) {
      riskScore += 10
      message = 'High loan amount requires additional review'
    }

    // Determine final prediction based on risk score
    if (riskScore >= 70) {
      prediction = 'rejected'
      confidence = 0.8
      message = 'Application rejected due to high risk factors'
    } else if (riskScore <= 20) {
      prediction = 'approved'
      confidence = 0.9
      message = 'Application approved - low risk profile'
    } else {
      prediction = 'manual_review'
      confidence = 0.6
      message = 'Application requires manual review'
    }

    const response: MLPredictionResponse = {
      prediction,
      confidence,
      risk_score: Math.min(100, riskScore),
      status: prediction as 'approved' | 'rejected' | 'manual_review',
      message,
      details: {
        riskFactors: {
          humanVerification: humanVerificationResult?.isHuman ? 'Passed' : 'Failed',
          documentVerification: documentVerificationResult?.is_valid ? 'Passed' : 'Failed',
          behaviorAnalysis: behaviorData.botLikelihood > 50 ? 'Suspicious' : 'Normal',
          formCompletionTime: behaviorData.formCompletionTime < 10 ? 'Too Fast' : 'Normal',
          typingSpeed: behaviorData.typingSpeed > 150 ? 'Too Fast' : 'Normal'
        },
        scores: {
          humanVerificationScore: humanVerificationResult?.confidence || 0,
          documentVerificationScore: documentVerificationResult?.confidence || 0,
          behaviorScore: behaviorData.botLikelihood,
          overallRiskScore: Math.min(100, riskScore)
        }
      }
    }

    console.log('[ML Prediction API] Response:', {
      prediction,
      confidence,
      risk_score: response.risk_score,
      status: response.status,
      message
    })

    return res.status(200).json(response)

  } catch (error) {
    console.error('[ML Prediction API] Error:', error)
    return res.status(500).json({ 
      error: 'ML prediction failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}


