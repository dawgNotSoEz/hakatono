import { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    // Mock response for testing
    const mockResponse = {
      is_valid: true,
      confidence: 0.97,
      flags: [],
      fraud_score: 10,
      extracted_data: {
        name: "Aryan Sharma",
        pan_number: "ABCDE1234F",
        document_type: "PAN"
      }
    }

    return res.status(200).json(mockResponse)

  } catch (error) {
    console.error('Verification error:', error)
    return res.status(500).json({ 
      error: 'Verification failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}
