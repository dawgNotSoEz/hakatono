import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'

const TestimonialsSection: React.FC = () => {
  const [currentTestimonial, setCurrentTestimonial] = useState(0)

  const testimonials = [
    {
      quote: "EduSecure AI has revolutionized our fraud detection process. Their behavioral analytics system has reduced fraudulent applications by 95% while maintaining a seamless user experience.",
      author: "Sarah Johnson",
      title: "VP of Risk Management at First National Bank",
      rating: 5
    },
    {
      quote: "The AI-powered fraud detection system is incredibly accurate and fast. We've seen a 200% improvement in our detection rates and significantly reduced manual review time.",
      author: "Michael Chen",
      title: "Head of Security at TechFinance Corp",
      rating: 5
    },
    {
      quote: "Implementing EduSecure AI was the best decision we made. The system integrates seamlessly with our existing infrastructure and provides real-time insights.",
      author: "Emily Davis",
      title: "CTO at EduLoan Solutions",
      rating: 5
    },
    {
      quote: "The behavioral analytics are incredibly sophisticated. We can now detect fraud patterns that were previously impossible to identify manually.",
      author: "David Wilson",
      title: "Director of Operations at SecureBank",
      rating: 5
    },
    {
      quote: "EduSecure AI has transformed our loan approval process. The system is reliable, accurate, and has significantly improved our operational efficiency.",
      author: "Lisa Rodriguez",
      title: "Head of Lending at FutureFinance",
      rating: 5
    }
  ]

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)
  }

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  return (
    <section className="section-padding bg-background">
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
            Testimonials
          </div>
          <h2 className="text-4xl font-bold text-primary mb-4">
            Hear from Our Satisfied Clients
          </h2>
          <p className="text-xl text-textSecondary max-w-3xl mx-auto">
            Read our testimonials to learn more about our AI-powered fraud detection services 
            and how they've helped financial institutions achieve remarkable results.
          </p>
        </motion.div>

        {/* Testimonials Carousel */}
        <div className="relative max-w-4xl mx-auto">
          {/* Navigation Arrows */}
          <button
            onClick={prevTestimonial}
            className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-4 w-12 h-12 bg-white rounded-full shadow-medium flex items-center justify-center hover:shadow-large transition-all duration-300 z-10"
          >
            <ChevronLeft className="w-6 h-6 text-primary" />
          </button>
          
          <button
            onClick={nextTestimonial}
            className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-4 w-12 h-12 bg-white rounded-full shadow-medium flex items-center justify-center hover:shadow-large transition-all duration-300 z-10"
          >
            <ChevronRight className="w-6 h-6 text-primary" />
          </button>

          {/* Testimonial Cards */}
          <div className="overflow-hidden">
            <motion.div
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentTestimonial * 100}%)` }}
            >
              {testimonials.map((testimonial, index) => (
                <div key={index} className="w-full flex-shrink-0 px-4">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="card-dark text-center"
                  >
                    {/* Quote */}
                    <blockquote className="text-xl italic text-white mb-8 leading-relaxed">
                      "{testimonial.quote}"
                    </blockquote>
                    
                    {/* Author */}
                    <div className="mb-4">
                      <h4 className="text-lg font-semibold text-accent mb-1">
                        {testimonial.author}
                      </h4>
                      <p className="text-gray-300">
                        {testimonial.title}
                      </p>
                    </div>
                    
                    {/* Rating */}
                    <div className="flex justify-center space-x-1">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <span key={i} className="text-accent text-xl">★</span>
                      ))}
                    </div>
                  </motion.div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Pagination Dots */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          viewport={{ once: true }}
          className="flex justify-center space-x-2 mt-8"
        >
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentTestimonial(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentTestimonial 
                  ? 'bg-accent' 
                  : 'bg-textSecondary hover:bg-primary'
              }`}
            />
          ))}
        </motion.div>
      </div>
    </section>
  )
}

export default TestimonialsSection
