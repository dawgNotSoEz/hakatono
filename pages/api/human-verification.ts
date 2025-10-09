import { NextApiRequest, NextApiResponse } from 'next'

interface HumanVerificationRequest {
  eyeBlinkRate: number
  bodyMovementScore: number
  facialLandmarks: number
  livenessScore: number
  detectionDuration: number
  flags: string[]
}

interface HumanVerificationResponse {
  isHuman: boolean
  confidence: number
  riskScore: number
  analysis: {
    eyeBlinkAnalysis: string
    bodyMovementAnalysis: string
    facialAnalysis: string
    overallAssessment: string
  }
  recommendations: string[]
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const {
      eyeBlinkRate,
      bodyMovementScore,
      facialLandmarks,
      livenessScore,
      detectionDuration,
      flags
    }: HumanVerificationRequest = req.body

    // Validate input data
    if (typeof eyeBlinkRate !== 'number' || typeof bodyMovementScore !== 'number') {
      return res.status(400).json({ error: 'Invalid detection data' })
    }

    // Calculate risk score based on various factors
    let riskScore = 0
    const analysis = {
      eyeBlinkAnalysis: '',
      bodyMovementAnalysis: '',
      facialAnalysis: '',
      overallAssessment: ''
    }
    const recommendations: string[] = []

    // Eye blinking analysis
    if (eyeBlinkRate < 5) {
      riskScore += 30
      analysis.eyeBlinkAnalysis = 'Abnormally low eye blink rate - possible bot behavior'
      recommendations.push('Request manual verification due to low eye activity')
    } else if (eyeBlinkRate > 40) {
      riskScore += 20
      analysis.eyeBlinkAnalysis = 'Abnormally high eye blink rate - possible stress or artificial behavior'
      recommendations.push('Monitor for signs of automated behavior')
    } else if (eyeBlinkRate >= 10 && eyeBlinkRate <= 30) {
      riskScore -= 10 // Bonus for normal blinking
      analysis.eyeBlinkAnalysis = 'Normal eye blink rate detected'
    } else {
      riskScore += 10
      analysis.eyeBlinkAnalysis = 'Slightly abnormal eye blink rate'
    }

    // Body movement analysis
    if (bodyMovementScore < 1) {
      riskScore += 25
      analysis.bodyMovementAnalysis = 'Minimal body movement - possible static image or bot'
      recommendations.push('Request additional verification methods')
    } else if (bodyMovementScore > 20) {
      riskScore += 15
      analysis.bodyMovementAnalysis = 'Excessive body movement - possible artificial or stressed behavior'
      recommendations.push('Monitor for signs of manipulation')
    } else if (bodyMovementScore >= 2 && bodyMovementScore <= 10) {
      riskScore -= 5 // Bonus for normal movement
      analysis.bodyMovementAnalysis = 'Normal body movement patterns detected'
    } else {
      analysis.bodyMovementAnalysis = 'Moderate body movement detected'
    }

    // Facial landmark analysis
    if (facialLandmarks < 20) {
      riskScore += 35
      analysis.facialAnalysis = 'Insufficient facial landmarks detected - possible image or low quality'
      recommendations.push('Request better camera positioning or lighting')
    } else if (facialLandmarks >= 60) {
      riskScore -= 15 // Bonus for good face detection
      analysis.facialAnalysis = 'Excellent facial landmark detection'
    } else {
      riskScore += 5
      analysis.facialAnalysis = 'Adequate facial landmark detection'
    }

    // Liveness score analysis
    if (livenessScore < 40) {
      riskScore += 40
      analysis.overallAssessment = 'Very low liveness score - high probability of non-human behavior'
      recommendations.push('Flag for manual review')
    } else if (livenessScore < 60) {
      riskScore += 20
      analysis.overallAssessment = 'Low liveness score - suspicious behavior detected'
      recommendations.push('Request additional verification')
    } else if (livenessScore >= 80) {
      riskScore -= 20 // Bonus for high liveness
      analysis.overallAssessment = 'High liveness score - strong indication of human presence'
    } else {
      analysis.overallAssessment = 'Moderate liveness score - likely human behavior'
    }

    // Detection duration analysis
    if (detectionDuration < 5) {
      riskScore += 15
      recommendations.push('Increase detection duration for better accuracy')
    } else if (detectionDuration >= 10) {
      riskScore -= 5 // Bonus for longer detection
    }

    // Flag analysis
    flags.forEach(flag => {
      if (flag.includes('Low eye blink') || flag.includes('Minimal body movement')) {
        riskScore += 10
      }
      if (flag.includes('No face detected')) {
        riskScore += 25
      }
    })

    // Clamp risk score
    riskScore = Math.max(0, Math.min(100, riskScore))

    // Determine if human
    const isHuman = riskScore < 50 && livenessScore >= 60

    // Calculate confidence
    const confidence = Math.max(0, Math.min(1, (100 - riskScore) / 100))

    // Add general recommendations based on risk level
    if (riskScore > 70) {
      recommendations.push('High risk detected - consider blocking access')
    } else if (riskScore > 40) {
      recommendations.push('Moderate risk - implement additional security measures')
    } else {
      recommendations.push('Low risk - proceed with normal verification')
    }

    const response: HumanVerificationResponse = {
      isHuman,
      confidence,
      riskScore,
      analysis,
      recommendations
    }

    return res.status(200).json(response)

  } catch (error) {
    console.error('Human verification error:', error)
    return res.status(500).json({ 
      error: 'Human verification failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}
