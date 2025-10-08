import type { NextPage } from 'next'
import Head from 'next/head'
import { useState } from 'react'
import { motion } from 'framer-motion'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import HeroSection from '../components/HeroSection'
import ServicesSection from '../components/ServicesSection'
import CaseStudiesSection from '../components/CaseStudiesSection'
import TeamSection from '../components/TeamSection'
import TestimonialsSection from '../components/TestimonialsSection'
import ContactSection from '../components/ContactSection'

const Home: NextPage = () => {
  return (
    <>
      <Head>
        <title>EduSecure AI - Fraud Detection for Education Loans</title>
        <meta name="description" content="AI-powered behavioral analytics system for detecting fraudulent education loan applications" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      
      <div className="min-h-screen bg-background">
        <Navbar />
        
        <main>
          <HeroSection />
          <ServicesSection />
          <CaseStudiesSection />
          <TeamSection />
          <TestimonialsSection />
          <ContactSection />
        </main>
        
        <Footer />
      </div>
    </>
  )
}

export default Home
