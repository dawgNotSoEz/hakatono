import { motion } from 'framer-motion'
import { TrendingUp, Shield, Users, Clock } from 'lucide-react'

const StatsSection: React.FC = () => {
  const stats = [
    {
      icon: Shield,
      value: '99.8%',
      label: 'Fraud Detection Accuracy',
      description: 'Advanced AI algorithms ensure precise risk assessment'
    },
    {
      icon: Clock,
      value: '< 3s',
      label: 'Analysis Time',
      description: 'Real-time behavioral analysis and risk scoring'
    },
    {
      icon: Users,
      value: '50K+',
      label: 'Applications Processed',
      description: 'Trusted by leading financial institutions'
    },
    {
      icon: TrendingUp,
      value: '95%',
      label: 'Risk Reduction',
      description: 'Significant decrease in fraudulent applications'
    }
  ]

  return (
    <section className="section-padding bg-surface">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="pill-primary w-fit mx-auto mb-4">
            <TrendingUp className="w-4 h-4 mr-2" />
            Trusted by Industry Leaders
          </div>
          <h2 className="text-4xl font-bold text-text mb-4">
            Proven Results in Fraud Prevention
          </h2>
          <p className="text-xl text-textSecondary max-w-3xl mx-auto">
            Our AI-powered system has revolutionized education loan security, 
            delivering unprecedented accuracy and speed in fraud detection.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              viewport={{ once: true }}
              className="card text-center group hover:scale-105"
            >
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-primary/20 transition-colors duration-300">
                <stat.icon className="w-8 h-8 text-primary" />
              </div>
              
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ delay: index * 0.1 + 0.3, duration: 0.5 }}
                viewport={{ once: true }}
                className="text-4xl font-bold text-text mb-2"
              >
                {stat.value}
              </motion.div>
              
              <h3 className="text-lg font-semibold text-text mb-2">
                {stat.label}
              </h3>
              
              <p className="text-textSecondary">
                {stat.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default StatsSection
