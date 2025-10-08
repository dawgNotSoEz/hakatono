import { motion } from 'framer-motion'
import { Brain, Shield, Zap, Eye, BarChart3, Lock } from 'lucide-react'

const FeaturesSection: React.FC = () => {
  const features = [
    {
      icon: Brain,
      title: 'AI Behavioral Analysis',
      description: 'Advanced machine learning algorithms analyze typing patterns, device consistency, and user behavior in real-time.',
      color: 'text-primary',
      bgColor: 'bg-primary/10'
    },
    {
      icon: Shield,
      title: 'Fraud Risk Scoring',
      description: 'Comprehensive risk assessment with detailed scoring based on multiple behavioral and technical indicators.',
      color: 'text-success',
      bgColor: 'bg-success/10'
    },
    {
      icon: Zap,
      title: 'Real-Time Processing',
      description: 'Instant analysis and decision-making with sub-3-second processing times for immediate results.',
      color: 'text-accent',
      bgColor: 'bg-accent/10'
    },
    {
      icon: Eye,
      title: 'Live Monitoring',
      description: 'Continuous behavioral tracking during form completion with real-time risk indicator updates.',
      color: 'text-warning',
      bgColor: 'bg-warning/10'
    },
    {
      icon: BarChart3,
      title: 'Analytics Dashboard',
      description: 'Comprehensive officer dashboard with detailed fraud analysis, charts, and decision-making tools.',
      color: 'text-primary',
      bgColor: 'bg-primary/10'
    },
    {
      icon: Lock,
      title: 'Bank-Grade Security',
      description: 'Enterprise-level security with encrypted data transmission and secure behavioral data handling.',
      color: 'text-error',
      bgColor: 'bg-error/10'
    }
  ]

  return (
    <section className="section-padding bg-background">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="pill-accent w-fit mx-auto mb-4">
            <Brain className="w-4 h-4 mr-2" />
            Advanced Features
          </div>
          <h2 className="text-4xl font-bold text-text mb-4">
            Cutting-Edge Fraud Detection Technology
          </h2>
          <p className="text-xl text-textSecondary max-w-3xl mx-auto">
            Our comprehensive suite of AI-powered tools provides unmatched protection 
            against fraudulent education loan applications.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              viewport={{ once: true }}
              className="card group hover:scale-105"
            >
              <div className={`w-16 h-16 ${feature.bgColor} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                <feature.icon className={`w-8 h-8 ${feature.color}`} />
              </div>
              
              <h3 className="text-xl font-semibold text-text mb-4">
                {feature.title}
              </h3>
              
              <p className="text-textSecondary leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mt-16"
        >
          <div className="card-elevated max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-text mb-4">
              Ready to Secure Your Education Loan Process?
            </h3>
            <p className="text-textSecondary mb-8 max-w-2xl mx-auto">
              Experience the future of fraud detection with our AI-powered behavioral analytics system. 
              Get started today and protect your institution from fraudulent applications.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.button
                className="btn-primary"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Start Free Trial
              </motion.button>
              <motion.button
                className="btn-secondary"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Schedule Demo
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default FeaturesSection
