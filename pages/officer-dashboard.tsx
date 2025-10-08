import type { NextPage } from 'next'
import Head from 'next/head'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import OfficerDashboardMain from '../frontend/officer-dashboard/OfficerDashboardMain'

const OfficerDashboard: NextPage = () => {
  return (
    <>
      <Head>
        <title>Officer Dashboard - EduSecure AI</title>
        <meta name="description" content="Loan officer dashboard for fraud detection and application management" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      
      <div className="min-h-screen bg-background">
        <Navbar />
        <OfficerDashboardMain />
        <Footer />
      </div>
    </>
  )
}

export default OfficerDashboard
