import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

const CaseStudiesSection: React.FC = () => {
  const caseStudies = [
    {
      title: 'B2B Software Company',
      challenge: 'Low organic visibility and poor search rankings',
      solution: 'Comprehensive SEO strategy with technical optimization and content marketing',
      result: 'First page ranking for key keywords and a 200% increase in organic traffic',
      bgColor: 'bg-primary'
    },
    {
      title: 'Local Restaurant Chain',
      challenge: 'Limited online presence and low customer engagement',
      solution: 'Targeted PPC campaigns with local SEO optimization and social media integration',
      result: '50% increase in website traffic and a 25% increase in sales',
      bgColor: 'bg-accent'
    },
    {
      title: 'National Retail Chain',
      challenge: 'Declining social media engagement and online sales',
      solution: 'Comprehensive social media marketing campaign with influencer partnerships',
      result: '25% increased followers and a 20% increase in online sales',
      bgColor: 'bg-primary'
    }
  ]

  return (
    <section id="cases" className="section-padding bg-background">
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
            Case Studies
          </div>
          <h2 className="text-4xl font-bold text-primary mb-4">
            Explore Real-Life Examples of Our Proven Success
          </h2>
          <p className="text-xl text-textSecondary max-w-3xl mx-auto">
            Discover how our AI-powered fraud detection solutions have helped financial institutions 
            achieve remarkable results through our comprehensive case studies.
          </p>
        </motion.div>

        {/* Case Studies Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {caseStudies.map((study, index) => (
            <motion.div
              key={study.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              viewport={{ once: true }}
              className={`card-dark hover:scale-105 group`}
            >
              {/* Case Study Title */}
              <h3 className="text-xl font-semibold mb-4">
                {study.title}
              </h3>
              
              {/* Challenge */}
              <div className="mb-4">
                <h4 className="text-sm font-medium text-accent mb-2">Challenge</h4>
                <p className="text-sm text-gray-300">
                  {study.challenge}
                </p>
              </div>
              
              {/* Solution */}
              <div className="mb-4">
                <h4 className="text-sm font-medium text-accent mb-2">Solution</h4>
                <p className="text-sm text-gray-300">
                  {study.solution}
                </p>
              </div>
              
              {/* Result */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-accent mb-2">Result</h4>
                <p className="text-sm text-gray-300">
                  {study.result}
                </p>
              </div>
              
              {/* Learn More Button */}
              <button className="flex items-center space-x-2 text-accent font-medium hover:text-white transition-colors duration-200">
                <span>Learn more</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default CaseStudiesSection
