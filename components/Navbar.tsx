import { motion } from 'framer-motion'
import { Shield, Menu, X, User, BarChart3 } from 'lucide-react'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'

const Navbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const router = useRouter()

  const navItems = [
    { label: 'About us', href: '#about' },
    { label: 'Services', href: '#services' },
    { label: 'Use Cases', href: '#cases' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Blog', href: '#blog' }
  ]

  // Determine active button classes
  const getButtonClass = (path: string) => {
    const isActive = router.pathname === path
    return isActive 
      ? "bg-primary text-white border-primary shadow-medium" 
      : "bg-white text-primary border-border hover:bg-muted"
  }

  return (
    <nav className="bg-white border-b border-border sticky top-0 z-50">
      <div className="container-custom">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center space-x-2"
          >
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-primary">EduSecure AI</span>
            </Link>
          </motion.div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-textSecondary hover:text-primary transition-colors duration-200 font-medium"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Portal Access Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            <Link href="/student-portal">
              <motion.button
                className={`px-6 py-3 rounded-lg font-medium border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 shadow-soft hover:shadow-medium flex items-center space-x-2 ${getButtonClass('/student-portal')}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <User className="w-4 h-4" />
                <span>Student Portal</span>
              </motion.button>
            </Link>
            <Link href="/officer-dashboard">
              <motion.button
                className={`px-6 py-3 rounded-lg font-medium border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 shadow-soft hover:shadow-medium flex items-center space-x-2 ${getButtonClass('/officer-dashboard')}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Officer Dashboard</span>
              </motion.button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors duration-200"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6 text-primary" />
            ) : (
              <Menu className="h-6 w-6 text-primary" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ 
            opacity: isMobileMenuOpen ? 1 : 0, 
            height: isMobileMenuOpen ? 'auto' : 0 
          }}
          transition={{ duration: 0.3 }}
          className="md:hidden overflow-hidden border-t border-border"
        >
          <div className="py-4 space-y-2">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="block px-4 py-2 text-textSecondary hover:text-primary hover:bg-muted rounded-lg transition-colors duration-200"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <div className="pt-4 space-y-2">
              <Link href="/student-portal">
                <button
                  className={`w-full px-6 py-3 rounded-lg font-medium border transition-all duration-300 flex items-center justify-center space-x-2 ${getButtonClass('/student-portal')}`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <User className="w-4 h-4" />
                  <span>Student Portal</span>
                </button>
              </Link>
              <Link href="/officer-dashboard">
                <button
                  className={`w-full px-6 py-3 rounded-lg font-medium border transition-all duration-300 flex items-center justify-center space-x-2 ${getButtonClass('/officer-dashboard')}`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>Officer Dashboard</span>
                </button>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </nav>
  )
}

export default Navbar
