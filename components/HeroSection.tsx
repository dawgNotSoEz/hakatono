import { motion } from 'framer-motion'
import { Shield, Brain, Zap, ArrowRight } from 'lucide-react'

const HeroSection: React.FC = () => {
  return (
    <section className="section-padding bg-background">
      <div className="container-custom">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            {/* Main Headline */}
            <h1 className="text-5xl lg:text-6xl font-bold text-primary leading-tight">
              Navigating the digital landscape for success
            </h1>
            
            {/* Subtitle */}
            <p className="text-xl text-textSecondary leading-relaxed">
              Our AI-powered fraud detection system helps financial institutions grow and succeed 
              by protecting against fraudulent education loan applications through advanced behavioral analytics.
            </p>
            
            {/* CTA Button */}
            <motion.button
              className="btn-primary flex items-center space-x-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>Book a consultation</span>
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </motion.div>
          
          {/* Right Content - Illustration */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="relative"
          >
            <div className="relative w-full h-96 lg:h-[500px]">
              {/* Main Shield Icon */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
              >
                <div className="w-32 h-32 bg-accent rounded-full flex items-center justify-center shadow-accent">
                  <Shield className="w-16 h-16 text-primary" />
                </div>
              </motion.div>
              
              {/* Floating Elements */}
              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 2.5, repeat: Infinity }}
                className="absolute top-8 right-8 w-12 h-12 bg-primary rounded-full flex items-center justify-center"
              >
                <Brain className="w-6 h-6 text-white" />
              </motion.div>
              
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute bottom-16 left-8 w-10 h-10 bg-accent rounded-full flex items-center justify-center"
              >
                <Zap className="w-5 h-5 text-primary" />
              </motion.div>
              
              <motion.div
                animate={{ y: [0, 12, 0] }}
                transition={{ duration: 2.8, repeat: Infinity }}
                className="absolute top-20 left-16 w-8 h-8 bg-primary rounded-full"
              />
              
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 2.2, repeat: Infinity }}
                className="absolute bottom-24 right-16 w-6 h-6 bg-accent rounded-full"
              />
              
              {/* Connecting Lines */}
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 400">
                <motion.path
                  d="M200,200 Q300,100 350,200 Q300,300 200,200"
                  stroke="#A7FF00"
                  strokeWidth="2"
                  fill="none"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 1, duration: 2 }}
                />
                <motion.path
                  d="M200,200 Q100,100 50,200 Q100,300 200,200"
                  stroke="#1F2937"
                  strokeWidth="2"
                  fill="none"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 1.2, duration: 2 }}
                />
              </svg>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
