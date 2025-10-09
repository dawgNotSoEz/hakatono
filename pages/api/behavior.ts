import { NextApiRequest, NextApiResponse } from 'next'

interface BehaviorData {
  typingSpeed: number
  totalKeystrokes: number
  backspaceCount: number
  keystrokeIntervals: number[]
  mouseMoves: number
  mouseClicks: number
  scrollPercentage: number
  scrollDirectionChanges: number
  scrollEvents: number
  timeOnPage: number
  tabSwitchFrequency: number
  focusChanges: number
  deviceFingerprint: string
  sessionStartTime: number
  lastActivityTime: number
  idleTime: number
  timestamp: string
}

// In-memory storage for demo purposes
// In production, you'd want to use a database
let behaviorDataStore: BehaviorData[] = []

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const behaviorData: BehaviorData = req.body

    // Validate required fields
    if (!behaviorData.deviceFingerprint || !behaviorData.timestamp) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    // Store the data
    behaviorDataStore.push(behaviorData)

    // Keep only last 1000 entries to prevent memory issues
    if (behaviorDataStore.length > 1000) {
      behaviorDataStore = behaviorDataStore.slice(-1000)
    }

    // Log the received data for debugging
    console.log('Received behavior data:', {
      deviceFingerprint: behaviorData.deviceFingerprint,
      typingSpeed: behaviorData.typingSpeed,
      totalKeystrokes: behaviorData.totalKeystrokes,
      backspaceCount: behaviorData.backspaceCount,
      mouseMoves: behaviorData.mouseMoves,
      mouseClicks: behaviorData.mouseClicks,
      scrollPercentage: behaviorData.scrollPercentage,
      timeOnPage: behaviorData.timeOnPage,
      timestamp: behaviorData.timestamp
    })

    // Calculate fraud risk score
    const fraudRisk = calculateFraudRisk(behaviorData)

    res.status(200).json({
      success: true,
      fraudRisk,
      message: 'Behavior data received successfully'
    })

  } catch (error) {
    console.error('Error processing behavior data:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}

function calculateFraudRisk(data: BehaviorData): number {
  let riskScore = 0

  // Typing speed analysis
  if (data.typingSpeed < 10 || data.typingSpeed > 120) {
    riskScore += 30
  } else if (data.typingSpeed < 15 || data.typingSpeed > 100) {
    riskScore += 15
  }

  // Error rate analysis (backspace count / total keystrokes)
  const errorRate = data.totalKeystrokes > 0 ? (data.backspaceCount / data.totalKeystrokes) * 100 : 0
  if (errorRate > 30) {
    riskScore += 25
  } else if (errorRate > 20) {
    riskScore += 10
  }

  // Mouse activity analysis
  if (data.mouseMoves < 5) {
    riskScore += 20
  }

  // Scroll behavior analysis
  if (data.scrollDirectionChanges < 2 && data.timeOnPage > 30) {
    riskScore += 15
  }

  // Timing analysis
  if (data.timeOnPage < 15) {
    riskScore += 25
  } else if (data.timeOnPage < 30) {
    riskScore += 10
  }

  // Focus changes analysis
  if (data.focusChanges > 100) {
    riskScore += 10
  }

  // Idle time analysis
  if (data.idleTime > 300) { // 5 minutes
    riskScore += 5
  }

  return Math.min(100, Math.max(0, riskScore))
}

// GET endpoint to retrieve stored data (for debugging)
export async function getBehaviorData(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  res.status(200).json({
    data: behaviorDataStore,
    count: behaviorDataStore.length
  })
}
