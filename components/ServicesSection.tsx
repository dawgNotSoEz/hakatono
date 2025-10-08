import { motion } from 'framer-motion'
import { Search, Target, Users, Mail, FileText, BarChart3, ArrowRight } from 'lucide-react'

const ServicesSection: React.FC = () => {
  const services = [
    {
      icon: Search,
      title: 'Search engine optimization',
      description: 'Improve your online visibility and attract more qualified leads through our comprehensive SEO strategies.',
      bgColor: 'bg-muted',
      iconColor: 'text-primary'
    },
    {
      icon: Target,
      title: 'Pay-per-click advertising',
      description: 'Drive targeted traffic and increase conversions with our data-driven PPC campaigns.',
      bgColor: 'bg-accent',
      iconColor: 'text-primary'
    },
    {
      icon: Users,
      title: 'Social Media Marketing',
      description: 'Build your brand presence and engage with your audience across all social platforms.',
      bgColor: 'bg-primary',
      iconColor: 'text-white'
    },
    {
      icon: Mail,
      title: 'Email Marketing',
      description: 'Nurture leads and retain customers with personalized email marketing campaigns.',
      bgColor: 'bg-muted',
      iconColor: 'text-primary'
    },
    {
      icon: FileText,
      title: 'Content Creation',
      description: 'Create compelling content that resonates with your audience and drives engagement.',
      bgColor: 'bg-accent',
      iconColor: 'text-primary'
    },
    {
      icon: BarChart3,
      title: 'Analytics and Tracking',
      description: 'Measure performance and optimize your marketing efforts with detailed analytics.',
      bgColor: 'bg-primary',
      iconColor: 'text-white'
    }
  ]

  return (
    <section id="services" className="section-padding bg-background">
      <div className="container-custom">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="pill-accent w-fit mx-auto mb-4">
            Services
          </div>
          <h2 className="text-4xl font-bold text-primary mb-4">
            Comprehensive Fraud Detection Solutions
          </h2>
          <p className="text-xl text-textSecondary max-w-3xl mx-auto">
            At our AI-powered fraud detection agency, we offer a range of services to help financial institutions 
            grow and succeed online. These services include:
          </p>
        </motion.div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              viewport={{ once: true }}
              className={`card ${service.bgColor} hover:scale-105 group`}
            >
              {/* Service Icon */}
              <div className="mb-6">
                <div className={`w-16 h-16 ${service.bgColor === 'bg-primary' ? 'bg-white' : 'bg-primary'} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <service.icon className={`w-8 h-8 ${service.bgColor === 'bg-primary' ? 'text-primary' : 'text-white'}`} />
                </div>
              </div>
              
              {/* Service Title */}
              <h3 className="text-xl font-semibold mb-4">
                {service.title}
              </h3>
              
              {/* Service Description */}
              <p className="text-textSecondary mb-6 leading-relaxed">
                {service.description}
              </p>
              
              {/* Learn More Button */}
              <button className="flex items-center space-x-2 text-primary font-medium hover:text-accent transition-colors duration-200">
                <span>Learn more</span>
                <ArrowRight className="w-4 h-4" />
              </button>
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
          <div className="card max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-primary mb-4">
              Let's make things happen
            </h3>
            <p className="text-textSecondary mb-8 max-w-2xl mx-auto">
              Contact us today to learn more about how our AI-powered fraud detection services 
              can help your financial institution grow and succeed online.
            </p>
            <motion.button
              className="btn-primary"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Get your free proposal
            </motion.button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default ServicesSection
