import type { NextPage } from 'next'
import Head from 'next/head'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import StudentPortalForm from '../frontend/student-portal/StudentPortalForm'

const StudentPortal: NextPage = () => {
  return (
    <>
      <Head>
        <title>Student Portal - EduSecure AI</title>
        <meta name="description" content="Apply for education loans with AI-powered fraud protection" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      
      <div className="min-h-screen bg-background">
        <Navbar />
        <StudentPortalForm />
        <Footer />
      </div>
    </>
  )
}

export default StudentPortal
