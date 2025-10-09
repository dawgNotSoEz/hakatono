import { useState, useEffect, useRef, useCallback } from 'react'

export interface BehavioralData {
  // Typing metrics
  typingSpeed: number // WPM
  keystrokeIntervals: number[] // milliseconds between keystrokes
  errorRate: number // percentage of backspace/delete actions
  hesitationTime: number // average pause between keystrokes
  
  // Device and interaction metrics
  deviceConsistency: number // percentage (based on user agent, screen size, etc.)
  mouseMovements: number // total mouse movements
  mouseClicks: number // total mouse clicks
  scrollEvents: number // total scroll events
  scrollDirectionChanges: number // changes in scroll direction
  
  // Form interaction metrics
  formCompletionTime: number // seconds spent on form
  focusChanges: number // number of focus/blur events
  fieldVisits: number // number of unique fields visited
  copyPasteEvents: number // number of copy/paste operations
  
  // Timing metrics
  timeOnPage: number // total time on page
  idleTime: number // time without any activity
  sessionDuration: number // total session time
}

export interface FraudRiskFactors {
  typingAnomaly: number
  deviceInconsistency: number
  interactionPatterns: number
  timingAnomaly: number
  behavioralInconsistency: number
}

export interface FraudAnalysis {
  riskScore: number // 0-100
  riskLevel: 'low' | 'medium' | 'high'
  factors: FraudRiskFactors
  recommendations: string[]
  isLegitimate: boolean
}

const useBehavioralAnalytics = () => {
  const [data, setData] = useState<BehavioralData>({
    typingSpeed: 0,
    keystrokeIntervals: [],
    errorRate: 0,
    hesitationTime: 0,
    deviceConsistency: 100,
    mouseMovements: 0,
    mouseClicks: 0,
    scrollEvents: 0,
    scrollDirectionChanges: 0,
    formCompletionTime: 0,
    focusChanges: 0,
    fieldVisits: 0,
    copyPasteEvents: 0,
    timeOnPage: 0,
    idleTime: 0,
    sessionDuration: 0
  })

  // Refs for tracking
  const startTimeRef = useRef<number>(Date.now())
  const lastActivityRef = useRef<number>(Date.now())
  const keystrokeTimesRef = useRef<number[]>([])
  const errorCountRef = useRef<number>(0)
  const totalKeystrokesRef = useRef<number>(0)
  const mouseMoveCountRef = useRef<number>(0)
  const mouseClickCountRef = useRef<number>(0)
  const scrollEventCountRef = useRef<number>(0)
  const scrollDirectionChangesRef = useRef<number>(0)
  const focusChangeCountRef = useRef<number>(0)
  const fieldVisitsRef = useRef<Set<string>>(new Set())
  const copyPasteCountRef = useRef<number>(0)
  const lastScrollPositionRef = useRef<number>(0)
  const lastScrollDirectionRef = useRef<number>(0)

  // Device fingerprinting
  const getDeviceFingerprint = useCallback(() => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    ctx?.fillText('Device fingerprint', 2, 2)
    
    return {
      userAgent: navigator.userAgent,
      screenResolution: `${screen.width}x${screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      language: navigator.language,
      platform: navigator.platform,
      canvasFingerprint: canvas.toDataURL(),
      hardwareConcurrency: navigator.hardwareConcurrency || 0,
      deviceMemory: (navigator as any).deviceMemory || 0
    }
  }, [])

  // Calculate typing metrics
  const calculateTypingMetrics = useCallback(() => {
    const intervals = keystrokeTimesRef.current.slice(-20) // Last 20 keystrokes
    if (intervals.length < 2) return { wpm: 0, errorRate: 0, hesitationTime: 0 }

    // Calculate average interval between keystrokes
    const avgInterval = intervals.reduce((acc, time, i) => {
      if (i === 0) return 0
      return acc + (time - intervals[i-1])
    }, 0) / (intervals.length - 1)

    // Calculate WPM (assuming 5 characters per word)
    const wpm = avgInterval > 0 ? Math.round(60000 / (avgInterval * 5)) : 0
    
    // Calculate error rate
    const errorRate = totalKeystrokesRef.current > 0 
      ? Math.round((errorCountRef.current / totalKeystrokesRef.current) * 100)
      : 0

    // Calculate hesitation time (standard deviation of intervals)
    const variance = intervals.reduce((acc, time, i) => {
      if (i === 0) return 0
      const interval = time - intervals[i-1]
      return acc + Math.pow(interval - avgInterval, 2)
    }, 0) / (intervals.length - 1)
    
    const hesitationTime = Math.round(Math.sqrt(variance))

    return { wpm, errorRate, hesitationTime }
  }, [])

  // Calculate device consistency
  const calculateDeviceConsistency = useCallback(() => {
    const fingerprint = getDeviceFingerprint()
    let consistency = 100

    // Check for suspicious patterns
    if (fingerprint.userAgent.includes('bot') || fingerprint.userAgent.includes('crawler')) {
      consistency -= 50
    }

    // Check for headless browser indicators
    if (!fingerprint.hardwareConcurrency || fingerprint.hardwareConcurrency < 2) {
      consistency -= 20
    }

    // Check for unusual screen resolution
    if (fingerprint.screenResolution === '1920x1080' && fingerprint.platform === 'Win32') {
      // Common resolution, no penalty
    } else if (fingerprint.screenResolution.includes('x') && parseInt(fingerprint.screenResolution.split('x')[1]) < 600) {
      consistency -= 15 // Very small height might indicate automation
    }

    return Math.max(0, consistency)
  }, [getDeviceFingerprint])

  // Event handlers
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const now = Date.now()
    lastActivityRef.current = now
    
    // Track keystroke timing
    keystrokeTimesRef.current.push(now)
    if (keystrokeTimesRef.current.length > 50) {
      keystrokeTimesRef.current.shift() // Keep only last 50 keystrokes
    }
    
    totalKeystrokesRef.current++

    // Track errors (backspace, delete)
    if (e.key === 'Backspace' || e.key === 'Delete') {
      errorCountRef.current++
    }

    // Track copy/paste
    if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'v' || e.key === 'x')) {
      copyPasteCountRef.current++
    }
  }, [])

  const handleMouseMove = useCallback(() => {
    mouseMoveCountRef.current++
    lastActivityRef.current = Date.now()
  }, [])

  const handleMouseClick = useCallback(() => {
    mouseClickCountRef.current++
    lastActivityRef.current = Date.now()
  }, [])

  const handleScroll = useCallback(() => {
    const currentScroll = window.scrollY
    scrollEventCountRef.current++
    lastActivityRef.current = Date.now()

    // Track scroll direction changes
    if (lastScrollPositionRef.current !== 0) {
      const direction = currentScroll > lastScrollPositionRef.current ? 1 : -1
      if (lastScrollDirectionRef.current !== 0 && direction !== lastScrollDirectionRef.current) {
        scrollDirectionChangesRef.current++
      }
      lastScrollDirectionRef.current = direction
    }
    lastScrollPositionRef.current = currentScroll
  }, [])

  const handleFocusChange = useCallback((e: FocusEvent) => {
    focusChangeCountRef.current++
    lastActivityRef.current = Date.now()

    // Track field visits
    if (e.target && (e.target as HTMLElement).tagName === 'INPUT') {
      fieldVisitsRef.current.add((e.target as HTMLInputElement).name || 'unknown')
    }
  }, [])

  // Initialize tracking
  useEffect(() => {
    startTimeRef.current = Date.now()
    lastActivityRef.current = Date.now()

    // Add event listeners
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('click', handleMouseClick)
    window.addEventListener('scroll', handleScroll)
    document.addEventListener('focusin', handleFocusChange)
    document.addEventListener('focusout', handleFocusChange)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('click', handleMouseClick)
      window.removeEventListener('scroll', handleScroll)
      document.removeEventListener('focusin', handleFocusChange)
      document.removeEventListener('focusout', handleFocusChange)
    }
  }, [handleKeyDown, handleMouseMove, handleMouseClick, handleScroll, handleFocusChange])

  // Update data periodically
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now()
      const elapsedTime = (now - startTimeRef.current) / 1000
      const idleTime = (now - lastActivityRef.current) / 1000
      
      const { wpm, errorRate, hesitationTime } = calculateTypingMetrics()
      const deviceConsistency = calculateDeviceConsistency()

      setData(prev => ({
        ...prev,
        typingSpeed: wpm,
        errorRate,
        hesitationTime,
        deviceConsistency,
        mouseMovements: mouseMoveCountRef.current,
        mouseClicks: mouseClickCountRef.current,
        scrollEvents: scrollEventCountRef.current,
        scrollDirectionChanges: scrollDirectionChangesRef.current,
        formCompletionTime: elapsedTime,
        focusChanges: focusChangeCountRef.current,
        fieldVisits: fieldVisitsRef.current.size,
        copyPasteEvents: copyPasteCountRef.current,
        timeOnPage: elapsedTime,
        idleTime,
        sessionDuration: elapsedTime
      }))
    }, 1000)

    return () => clearInterval(interval)
  }, [calculateTypingMetrics, calculateDeviceConsistency])

  // Fraud analysis function - More sophisticated and less prone to false positives
  const analyzeFraudRisk = useCallback((): FraudAnalysis => {
    const factors: FraudRiskFactors = {
      typingAnomaly: 0,
      deviceInconsistency: 0,
      interactionPatterns: 0,
      timingAnomaly: 0,
      behavioralInconsistency: 0
    }

    let riskScore = 0
    const recommendations: string[] = []

    // Only flag if we have sufficient data (at least 10 keystrokes)
    const hasSufficientData = data.keystrokeIntervals.length >= 10

    // Typing anomaly analysis - More lenient thresholds
    if (hasSufficientData) {
      if (data.typingSpeed < 10 || data.typingSpeed > 120) {
        factors.typingAnomaly = 25
        riskScore += 25
        recommendations.push('Extremely unusual typing speed detected')
      } else if (data.typingSpeed < 15 || data.typingSpeed > 100) {
        factors.typingAnomaly = 10
        riskScore += 10
      }

      // Error rate analysis - More lenient
      if (data.errorRate > 30) {
        factors.typingAnomaly += 20
        riskScore += 20
        recommendations.push('Very high error rate suggests automated input')
      } else if (data.errorRate > 20) {
        factors.typingAnomaly += 10
        riskScore += 10
      }

      // Hesitation analysis - More lenient
      if (data.hesitationTime < 20 || data.hesitationTime > 5000) {
        factors.typingAnomaly += 15
        riskScore += 15
        recommendations.push('Extreme hesitation patterns detected')
      }
    }

    // Device inconsistency analysis - More lenient
    if (data.deviceConsistency < 50) {
      factors.deviceInconsistency = 30
      riskScore += 30
      recommendations.push('Significant device inconsistency detected')
    } else if (data.deviceConsistency < 70) {
      factors.deviceInconsistency = 15
      riskScore += 15
    }

    // Interaction pattern analysis - More lenient
    if (data.mouseMovements < 3) {
      factors.interactionPatterns += 20
      riskScore += 20
      recommendations.push('Very low mouse activity')
    }

    if (data.scrollDirectionChanges < 1 && data.formCompletionTime > 30) {
      factors.interactionPatterns += 10
      riskScore += 10
      recommendations.push('Minimal scroll behavior detected')
    }

    if (data.copyPasteEvents > 10) {
      factors.interactionPatterns += 15
      riskScore += 15
      recommendations.push('Excessive copy-paste activity')
    }

    // Timing analysis - More lenient
    if (data.formCompletionTime < 10) {
      factors.timingAnomaly = 25
      riskScore += 25
      recommendations.push('Extremely fast form completion')
    } else if (data.formCompletionTime < 15) {
      factors.timingAnomaly = 10
      riskScore += 10
    }

    if (data.idleTime > 600) { // 10 minutes idle - more lenient
      factors.timingAnomaly += 5
      riskScore += 5
      recommendations.push('Extended idle time detected')
    }

    // Behavioral inconsistency analysis - More lenient
    if (data.focusChanges > 100) {
      factors.behavioralInconsistency += 10
      riskScore += 10
      recommendations.push('Excessive focus changes')
    }

    if (data.fieldVisits < 2 && data.formCompletionTime > 120) {
      factors.behavioralInconsistency += 15
      riskScore += 15
      recommendations.push('Very limited field interaction')
    }

    // Additional checks for legitimate behavior patterns
    let legitimacyBonus = 0
    
    // Reward natural behavior patterns
    if (data.mouseMovements > 20) legitimacyBonus -= 5
    if (data.scrollDirectionChanges > 3) legitimacyBonus -= 5
    if (data.focusChanges > 5 && data.focusChanges < 50) legitimacyBonus -= 5
    if (data.formCompletionTime > 30 && data.formCompletionTime < 300) legitimacyBonus -= 5
    if (data.typingSpeed > 20 && data.typingSpeed < 80) legitimacyBonus -= 5

    riskScore = Math.max(0, riskScore + legitimacyBonus)

    // Determine risk level - More lenient thresholds
    let riskLevel: 'low' | 'medium' | 'high'
    if (riskScore < 15) {
      riskLevel = 'low'
    } else if (riskScore < 40) {
      riskLevel = 'medium'
    } else {
      riskLevel = 'high'
    }

    return {
      riskScore: Math.min(100, riskScore),
      riskLevel,
      factors,
      recommendations,
      isLegitimate: riskScore < 15
    }
  }, [data])

  return {
    data,
    analyzeFraudRisk,
    reset: () => {
      startTimeRef.current = Date.now()
      lastActivityRef.current = Date.now()
      keystrokeTimesRef.current = []
      errorCountRef.current = 0
      totalKeystrokesRef.current = 0
      mouseMoveCountRef.current = 0
      mouseClickCountRef.current = 0
      scrollEventCountRef.current = 0
      scrollDirectionChangesRef.current = 0
      focusChangeCountRef.current = 0
      fieldVisitsRef.current.clear()
      copyPasteCountRef.current = 0
      lastScrollPositionRef.current = 0
      lastScrollDirectionRef.current = 0
    }
  }
}

export default useBehavioralAnalytics
