import type { NextPage } from 'next'
import Head from 'next/head'
import { AuthProvider, useAuth } from '../contexts/AuthContext'
import OfficerLogin from '../components/OfficerLogin'
import OfficerDashboardMain from '../frontend/officer-dashboard/OfficerDashboardMain'

const OfficerDashboardContent: React.FC = () => {
  const { isAuthenticated, login, logout, username } = useAuth()

  if (!isAuthenticated) {
    return <OfficerLogin onLogin={login} />
  }

  return (
    <div className="min-h-screen bg-background">
      <OfficerDashboardMain onLogout={logout} username={username} />
    </div>
  )
}

const OfficerDashboard: NextPage = () => {
  return (
    <>
      <Head>
        <title>Officer Dashboard - EduSecure AI</title>
        <meta name="description" content="Loan officer dashboard for fraud detection and application management" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      
      <AuthProvider>
        <OfficerDashboardContent />
      </AuthProvider>
    </>
  )
}

export default OfficerDashboard
