import { motion } from 'framer-motion'
import { Shield, Mail, Phone, MapPin, Linkedin, Facebook, Twitter } from 'lucide-react'

const Footer: React.FC = () => {
  return (
    <footer className="bg-primary text-white">
      <div className="container-custom">
        <div className="py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Brand Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="lg:col-span-2"
            >
              <div className="flex items-center space-x-2 mb-6">
                <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
                  <Shield className="h-5 w-5 text-primary" />
                </div>
                <span className="text-2xl font-bold">EduSecure AI</span>
              </div>
              
              <p className="text-gray-300 mb-6 max-w-md">
                Revolutionizing fraud detection in education loans with advanced AI-powered 
                behavioral analytics. Protecting financial institutions and students worldwide.
              </p>
              
              <div className="flex items-center space-x-4">
                <Linkedin className="w-5 h-5 text-gray-300 hover:text-accent transition-colors duration-200 cursor-pointer" />
                <Facebook className="w-5 h-5 text-gray-300 hover:text-accent transition-colors duration-200 cursor-pointer" />
                <Twitter className="w-5 h-5 text-gray-300 hover:text-accent transition-colors duration-200 cursor-pointer" />
              </div>
            </motion.div>

            {/* Quick Links */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-3">
                <li><a href="#about" className="text-gray-300 hover:text-accent transition-colors duration-200">About us</a></li>
                <li><a href="#services" className="text-gray-300 hover:text-accent transition-colors duration-200">Services</a></li>
                <li><a href="#cases" className="text-gray-300 hover:text-accent transition-colors duration-200">Use Cases</a></li>
                <li><a href="#pricing" className="text-gray-300 hover:text-accent transition-colors duration-200">Pricing</a></li>
                <li><a href="#blog" className="text-gray-300 hover:text-accent transition-colors duration-200">Blog</a></li>
              </ul>
            </motion.div>

            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h4 className="text-lg font-semibold mb-4">Contact us:</h4>
              <ul className="space-y-3">
                <li className="flex items-center space-x-3 text-gray-300">
                  <Mail className="w-4 h-4" />
                  <span>info@edusecure.ai</span>
                </li>
                <li className="flex items-center space-x-3 text-gray-300">
                  <Phone className="w-4 h-4" />
                  <span>555-567-8901</span>
                </li>
                <li className="flex items-center space-x-3 text-gray-300">
                  <MapPin className="w-4 h-4" />
                  <span>1234 Main St<br />Moonstone City, Stardust State 12345</span>
                </li>
              </ul>
            </motion.div>
          </div>
        </div>

        {/* Newsletter Subscription */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          viewport={{ once: true }}
          className="border-t border-gray-700 py-8"
        >
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-4 md:mb-0">
              <h4 className="text-lg font-semibold mb-2">Stay Updated</h4>
              <p className="text-gray-300">Subscribe to our newsletter for the latest fraud detection insights.</p>
            </div>
            <div className="flex space-x-2">
              <input
                type="email"
                placeholder="Email"
                className="px-4 py-2 bg-primary border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-accent focus:border-accent"
              />
              <button className="btn-accent">
                Subscribe to news
              </button>
            </div>
          </div>
        </motion.div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <p className="text-gray-400 text-sm mb-4 md:mb-0">
              © 2024 EduSecure AI. All Rights Reserved.
            </p>
            <div className="flex items-center space-x-6 text-sm text-gray-400">
              <a href="#" className="hover:text-accent transition-colors duration-200">Privacy Policy</a>
              <a href="#" className="hover:text-accent transition-colors duration-200">Terms of Service</a>
              <a href="#" className="hover:text-accent transition-colors duration-200">Security</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
