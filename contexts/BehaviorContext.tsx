import React, { createContext, useContext, useReducer, useEffect, useRef, useCallback } from 'react'
import FingerprintJS from '@fingerprintjs/fingerprintjs'

// Types
export interface BehaviorMetrics {
  // Typing metrics
  typingSpeed: number // WPM
  totalKeystrokes: number
  backspaceCount: number
  keystrokeIntervals: number[] // milliseconds between keystrokes
  
  // Mouse metrics
  mouseMoves: number
  mouseClicks: number
  
  // Scroll metrics
  scrollPercentage: number // 0-100
  scrollDirectionChanges: number
  scrollEvents: number
  
  // Time and focus metrics
  timeOnPage: number // seconds
  tabSwitchFrequency: number // focus/blur events
  focusChanges: number
  
  // Device fingerprint
  deviceFingerprint: string
  
  // Session metrics
  sessionStartTime: number
  lastActivityTime: number
  idleTime: number
}

export interface BehaviorState {
  metrics: BehaviorMetrics
  isTracking: boolean
  lastSentTime: number
}

// Actions
type BehaviorAction =
  | { type: 'START_TRACKING' }
  | { type: 'STOP_TRACKING' }
  | { type: 'UPDATE_METRICS'; payload: Partial<BehaviorMetrics> }
  | { type: 'RESET_METRICS' }
  | { type: 'SET_DEVICE_FINGERPRINT'; payload: string }
  | { type: 'MARK_SENT' }

// Initial state
const initialState: BehaviorState = {
  metrics: {
    typingSpeed: 0,
    totalKeystrokes: 0,
    backspaceCount: 0,
    keystrokeIntervals: [],
    mouseMoves: 0,
    mouseClicks: 0,
    scrollPercentage: 0,
    scrollDirectionChanges: 0,
    scrollEvents: 0,
    timeOnPage: 0,
    tabSwitchFrequency: 0,
    focusChanges: 0,
    deviceFingerprint: '',
    sessionStartTime: Date.now(),
    lastActivityTime: Date.now(),
    idleTime: 0
  },
  isTracking: false,
  lastSentTime: 0
}

// Reducer
function behaviorReducer(state: BehaviorState, action: BehaviorAction): BehaviorState {
  switch (action.type) {
    case 'START_TRACKING':
      return {
        ...state,
        isTracking: true,
        metrics: {
          ...state.metrics,
          sessionStartTime: Date.now(),
          lastActivityTime: Date.now()
        }
      }
    
    case 'STOP_TRACKING':
      return {
        ...state,
        isTracking: false
      }
    
    case 'UPDATE_METRICS':
      return {
        ...state,
        metrics: {
          ...state.metrics,
          ...action.payload,
          lastActivityTime: Date.now()
        }
      }
    
    case 'RESET_METRICS':
      return {
        ...state,
        metrics: {
          ...initialState.metrics,
          deviceFingerprint: state.metrics.deviceFingerprint,
          sessionStartTime: Date.now(),
          lastActivityTime: Date.now()
        }
      }
    
    case 'SET_DEVICE_FINGERPRINT':
      return {
        ...state,
        metrics: {
          ...state.metrics,
          deviceFingerprint: action.payload
        }
      }
    
    case 'MARK_SENT':
      return {
        ...state,
        lastSentTime: Date.now()
      }
    
    default:
      return state
  }
}

// Context
const BehaviorContext = createContext<{
  state: BehaviorState
  dispatch: React.Dispatch<BehaviorAction>
  startTracking: () => void
  stopTracking: () => void
  resetMetrics: () => void
} | null>(null)

// Provider component
export const BehaviorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(behaviorReducer, initialState)
  
  // Refs for tracking
  const keystrokeTimesRef = useRef<number[]>([])
  const lastScrollPositionRef = useRef<number>(0)
  const lastScrollDirectionRef = useRef<number>(0)
  const fpRef = useRef<any>(null)
  const sendIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Initialize FingerprintJS
  useEffect(() => {
    const initFingerprint = async () => {
      try {
        const fp = await FingerprintJS.load()
        const result = await fp.get()
        dispatch({ type: 'SET_DEVICE_FINGERPRINT', payload: result.visitorId })
        fpRef.current = fp
      } catch (error) {
        console.error('Failed to initialize fingerprinting:', error)
      }
    }
    
    initFingerprint()
  }, [])

  // Calculate WPM from keystroke intervals
  const calculateWPM = useCallback((intervals: number[]): number => {
    if (intervals.length < 2) return 0
    
    // Calculate average interval between keystrokes
    const avgInterval = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length
    
    // WPM calculation: 60 seconds / (average interval in seconds * 5 characters per word)
    const wpm = avgInterval > 0 ? (60000 / (avgInterval * 5)) : 0
    
    return Math.round(wpm)
  }, [])

  // Update typing metrics
  const updateTypingMetrics = useCallback(() => {
    const now = Date.now()
    const intervals = keystrokeTimesRef.current.slice(-20) // Last 20 keystrokes
    
    if (intervals.length >= 2) {
      const calculatedIntervals = []
      for (let i = 1; i < intervals.length; i++) {
        calculatedIntervals.push(intervals[i] - intervals[i-1])
      }
      
      const wpm = calculateWPM(calculatedIntervals)
      
      dispatch({
        type: 'UPDATE_METRICS',
        payload: {
          typingSpeed: wpm,
          keystrokeIntervals: calculatedIntervals
        }
      })
    }
  }, [calculateWPM])

  // Event handlers
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const now = Date.now()
    keystrokeTimesRef.current.push(now)
    
    // Keep only last 50 keystrokes
    if (keystrokeTimesRef.current.length > 50) {
      keystrokeTimesRef.current.shift()
    }
    
    // Track backspace
    if (e.key === 'Backspace' || e.key === 'Delete') {
      dispatch({
        type: 'UPDATE_METRICS',
        payload: {
          backspaceCount: state.metrics.backspaceCount + 1,
          totalKeystrokes: state.metrics.totalKeystrokes + 1
        }
      })
    } else {
      dispatch({
        type: 'UPDATE_METRICS',
        payload: {
          totalKeystrokes: state.metrics.totalKeystrokes + 1
        }
      })
    }
    
    updateTypingMetrics()
  }, [state.metrics.backspaceCount, state.metrics.totalKeystrokes, updateTypingMetrics])

  const handleMouseMove = useCallback(() => {
    dispatch({
      type: 'UPDATE_METRICS',
      payload: {
        mouseMoves: state.metrics.mouseMoves + 1
      }
    })
  }, [state.metrics.mouseMoves])

  const handleMouseClick = useCallback(() => {
    dispatch({
      type: 'UPDATE_METRICS',
      payload: {
        mouseClicks: state.metrics.mouseClicks + 1
      }
    })
  }, [state.metrics.mouseClicks])

  const handleScroll = useCallback(() => {
    const currentScroll = window.scrollY
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight
    const scrollPercentage = maxScroll > 0 ? Math.round((currentScroll / maxScroll) * 100) : 0
    
    // Track scroll direction changes
    if (lastScrollPositionRef.current !== 0) {
      const direction = currentScroll > lastScrollPositionRef.current ? 1 : -1
      if (lastScrollDirectionRef.current !== 0 && direction !== lastScrollDirectionRef.current) {
        dispatch({
          type: 'UPDATE_METRICS',
          payload: {
            scrollDirectionChanges: state.metrics.scrollDirectionChanges + 1
          }
        })
      }
      lastScrollDirectionRef.current = direction
    }
    
    lastScrollPositionRef.current = currentScroll
    
    dispatch({
      type: 'UPDATE_METRICS',
      payload: {
        scrollPercentage,
        scrollEvents: state.metrics.scrollEvents + 1
      }
    })
  }, [state.metrics.scrollDirectionChanges, state.metrics.scrollEvents])

  const handleFocusChange = useCallback(() => {
    dispatch({
      type: 'UPDATE_METRICS',
      payload: {
        focusChanges: state.metrics.focusChanges + 1,
        tabSwitchFrequency: state.metrics.tabSwitchFrequency + 1
      }
    })
  }, [state.metrics.focusChanges, state.metrics.tabSwitchFrequency])

  // Update time metrics
  const updateTimeMetrics = useCallback(() => {
    const now = Date.now()
    const timeOnPage = Math.round((now - state.metrics.sessionStartTime) / 1000)
    const idleTime = Math.round((now - state.metrics.lastActivityTime) / 1000)
    
    dispatch({
      type: 'UPDATE_METRICS',
      payload: {
        timeOnPage,
        idleTime
      }
    })
  }, [state.metrics.sessionStartTime, state.metrics.lastActivityTime])

  // Send data to API
  const sendBehaviorData = useCallback(async () => {
    try {
      const response = await fetch('/api/behavior', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...state.metrics,
          timestamp: new Date().toISOString()
        })
      })
      
      if (response.ok) {
        dispatch({ type: 'MARK_SENT' })
        console.log('Behavior data sent successfully')
      } else {
        console.error('Failed to send behavior data:', response.statusText)
      }
    } catch (error) {
      console.error('Error sending behavior data:', error)
    }
  }, [state.metrics])

  // Start tracking
  const startTracking = useCallback(() => {
    dispatch({ type: 'START_TRACKING' })
    
    // Add event listeners
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('click', handleMouseClick)
    window.addEventListener('scroll', handleScroll)
    document.addEventListener('focusin', handleFocusChange)
    document.addEventListener('focusout', handleFocusChange)
    
    // Update time metrics every second
    const timeInterval = setInterval(updateTimeMetrics, 1000)
    
    // Send data every 10 seconds
    sendIntervalRef.current = setInterval(sendBehaviorData, 10000)
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('click', handleMouseClick)
      window.removeEventListener('scroll', handleScroll)
      document.removeEventListener('focusin', handleFocusChange)
      document.removeEventListener('focusout', handleFocusChange)
      clearInterval(timeInterval)
      if (sendIntervalRef.current) {
        clearInterval(sendIntervalRef.current)
      }
    }
  }, [handleKeyDown, handleMouseMove, handleMouseClick, handleScroll, handleFocusChange, updateTimeMetrics, sendBehaviorData])

  // Stop tracking
  const stopTracking = useCallback(() => {
    dispatch({ type: 'STOP_TRACKING' })
    
    // Remove event listeners
    document.removeEventListener('keydown', handleKeyDown)
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('click', handleMouseClick)
    window.removeEventListener('scroll', handleScroll)
    document.removeEventListener('focusin', handleFocusChange)
    document.removeEventListener('focusout', handleFocusChange)
    
    // Clear intervals
    if (sendIntervalRef.current) {
      clearInterval(sendIntervalRef.current)
      sendIntervalRef.current = null
    }
  }, [handleKeyDown, handleMouseMove, handleMouseClick, handleScroll, handleFocusChange])

  // Reset metrics
  const resetMetrics = useCallback(() => {
    dispatch({ type: 'RESET_METRICS' })
    keystrokeTimesRef.current = []
    lastScrollPositionRef.current = 0
    lastScrollDirectionRef.current = 0
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (sendIntervalRef.current) {
        clearInterval(sendIntervalRef.current)
      }
    }
  }, [])

  return (
    <BehaviorContext.Provider value={{
      state,
      dispatch,
      startTracking,
      stopTracking,
      resetMetrics
    }}>
      {children}
    </BehaviorContext.Provider>
  )
}

// Hook to use the context
export const useBehaviorContext = () => {
  const context = useContext(BehaviorContext)
  if (!context) {
    throw new Error('useBehaviorContext must be used within a BehaviorProvider')
  }
  return context
}
