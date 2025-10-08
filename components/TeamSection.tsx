import { motion } from 'framer-motion'
import { Linkedin } from 'lucide-react'

const TeamSection: React.FC = () => {
  const teamMembers = [
    {
      name: 'John Smith',
      title: 'CEO and Founder',
      description: '10+ years of experience in AI and machine learning, leading our vision for fraud detection innovation.',
      avatar: 'JS'
    },
    {
      name: 'Sarah Johnson',
      title: 'CTO',
      description: 'Expert in behavioral analytics and cybersecurity, driving our technical architecture and development.',
      avatar: 'SJ'
    },
    {
      name: 'Michael Chen',
      title: 'Head of Data Science',
      description: 'PhD in Machine Learning, specializing in fraud detection algorithms and risk assessment models.',
      avatar: 'MC'
    },
    {
      name: 'Emily Davis',
      title: 'VP of Product',
      description: 'Product strategy expert with deep understanding of financial services and user experience design.',
      avatar: 'ED'
    },
    {
      name: 'David Wilson',
      title: 'Head of Engineering',
      description: 'Full-stack engineer with expertise in scalable systems and real-time data processing.',
      avatar: 'DW'
    },
    {
      name: 'Lisa Rodriguez',
      title: 'Head of Security',
      description: 'Cybersecurity specialist ensuring bank-grade security and compliance across all our solutions.',
      avatar: 'LR'
    }
  ]

  return (
    <section id="about" className="section-padding bg-background">
      <div className="container-custom">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <div className="pill-accent w-fit mb-4">
            Team
          </div>
          <h2 className="text-4xl font-bold text-primary mb-4">
            Meet the skilled and experienced team behind our successful fraud detection strategies
          </h2>
        </motion.div>

        {/* Team Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {teamMembers.map((member, index) => (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              viewport={{ once: true }}
              className="card hover:scale-105 group relative"
            >
              {/* LinkedIn Icon */}
              <div className="absolute top-4 right-4">
                <Linkedin className="w-5 h-5 text-textSecondary hover:text-primary transition-colors duration-200" />
              </div>
              
              {/* Avatar */}
              <div className="mb-6">
                <div className="w-20 h-20 bg-accent rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-2xl font-bold text-primary">{member.avatar}</span>
                </div>
              </div>
              
              {/* Name and Title */}
              <h3 className="text-xl font-semibold text-primary mb-2">
                {member.name}
              </h3>
              <p className="text-textSecondary font-medium mb-4">
                {member.title}
              </p>
              
              {/* Description */}
              <p className="text-textSecondary text-sm leading-relaxed">
                {member.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <motion.button
            className="btn-primary"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            See all team
          </motion.button>
        </motion.div>
      </div>
    </section>
  )
}

export default TeamSection
