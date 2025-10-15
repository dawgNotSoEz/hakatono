import { NextApiRequest, NextApiResponse } from 'next'

interface LoginRequest {
  username: string
  password: string
}

interface LoginResponse {
  success: boolean
  message: string
  token?: string
  user?: {
    username: string
    role: string
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { username, password }: LoginRequest = req.body

    console.log('[Officer Login API] Attempting login:', { username })

    // Simple authentication - in production, this would validate against a database
    if (username === 'officer' && password === 'officer123') {
      const response: LoginResponse = {
        success: true,
        message: 'Login successful',
        token: 'demo-token-' + Date.now(), // In production, this would be a JWT
        user: {
          username: 'officer',
          role: 'loan_officer'
        }
      }

      console.log('[Officer Login API] Login successful for:', username)
      return res.status(200).json(response)
    } else {
      const response: LoginResponse = {
        success: false,
        message: 'Invalid username or password'
      }

      console.log('[Officer Login API] Login failed for:', username)
      return res.status(401).json(response)
    }

  } catch (error) {
    console.error('[Officer Login API] Error:', error)
    return res.status(500).json({ 
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}


