// src/components/Navbar.tsx
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import BarberPoleAnimation from './BarberPoleAnimation';

// Simple motion wrapper for Link
const MotionLink = motion(Link);

interface NavLinkData {
  to: string;
  label: string;
  isButton?: boolean;
}

function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const links: NavLinkData[] = [
    { to: '/', label: 'Home' },
    { to: '/#about', label: 'About' },
    { to: '/#services', label: 'Services' },
    { to: '/#featured-work', label: 'Featured' },
    { to: '/#gallery', label: 'Gallery' },
    { to: '/#contact', label: 'Contact' },
    { to: '/#services', label: 'Book Now', isButton: true }
  ];

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check initial scroll position
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [open]);

  const handleNavClick = (e: React.MouseEvent, to: string) => {
    setOpen(false);

    if (to.startsWith('/#')) {
      e.preventDefault();
      const id = to.substring(2);
      if (location.pathname === '/') {
        const el = document.getElementById(id);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        navigate(`/${to.substring(1)}`);
      }
    } else if (to === '/') {
      e.preventDefault();
      if (location.pathname === '/') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        navigate('/');
      }
    }
  };

  return (
    <>
      <nav
        className={`
          fixed top-0 w-full z-50 transition-all duration-300 ease-in-out
          ${scrolled 
            ? 'bg-gray-900/95 backdrop-blur-md shadow-lg py-3' 
            : 'bg-transparent py-5'
          }
        `}
      >
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <BarberPoleAnimation />
            </motion.div>
            <Link 
              to="/" 
              onClick={(e) => handleNavClick(e, '/')}
              className="group"
            >
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
              >
                <span className={`
                  text-2xl font-bold transition-colors duration-300
                  ${scrolled ? 'text-white' : 'text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]'}
                  group-hover:text-yellow-400
                `}>
                  Uzzi Clips
                </span>
                <span className="block text-xs text-yellow-400 tracking-wider">
                  Premium Barbering
                </span>
              </motion.div>
            </Link>
          </div>

          {/* Desktop navigation */}
          <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {links.map((link, index) => {
              const isHash = link.to.startsWith('/#');
              const isHome = link.to === '/';
              
              if (link.isButton) {
                return (
                  <motion.a
                    key={link.label}
                    href={isHome ? '/' : link.to.substring(1)}
                    onClick={(e) => handleNavClick(e, link.to)}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="ml-4 relative group"
                  >
                    <span className="relative z-10 inline-flex items-center px-6 py-2.5 bg-yellow-400 text-black font-bold rounded-full text-sm shadow-lg transition-all duration-300 group-hover:shadow-xl">
                      {link.label}
                      <svg className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1 flex-shrink-0" 
     fill="none" 
     stroke="currentColor" 
     viewBox="0 0 24 24"
     style={{ marginTop: '3px' }}>
  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
</svg>
                    </span>
                    {/* Hover effect background */}
                    <span className="absolute inset-0 bg-yellow-500 rounded-full scale-0 group-hover:scale-100 transition-transform duration-300"></span>
                  </motion.a>
                );
              }

              const baseClass = `
                relative px-4 py-2 text-sm font-medium transition-colors duration-200
                ${scrolled 
                  ? 'text-gray-300 hover:text-white' 
                  : 'text-white/90 hover:text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]'
                }
                group
              `;

              return (
                <motion.a
                  key={link.label}
                  href={isHome ? '/' : link.to.substring(1)}
                  onClick={(e) => handleNavClick(e, link.to)}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className={baseClass}
                >
                  <span className="relative z-10">{link.label}</span>
                  {/* Underline animation */}
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-yellow-400 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                </motion.a>
              );
            })}
          </div>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            className={`
              md:hidden p-2 rounded-lg transition-colors
              ${scrolled 
                ? 'text-gray-300 hover:text-white hover:bg-gray-800' 
                : 'text-white hover:bg-white/10'
              }
            `}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? (
                <path d="M6 18L18 6M6 6l12 12" />
              ) : (
                <>
                  <path d="M3 12h18M3 6h18M3 18h18" />
                </>
              )}
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
              onClick={() => setOpen(false)}
            />
            
            {/* Slide-in menu */}
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed top-0 right-0 h-full w-80 bg-gray-900 z-50 md:hidden shadow-2xl"
            >
              {/* Mobile menu header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-800">
                <div>
                  <h3 className="text-xl font-bold text-white">Menu</h3>
                  <p className="text-sm text-gray-400">Navigate our services</p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-colors"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Mobile menu links */}
              <nav className="px-6 py-8">
                <div className="space-y-1">
                  {links.map((link, index) => {
                    const isHash = link.to.startsWith('/#');
                    const isHome = link.to === '/';
                    
                    if (link.isButton) {
                      return (
                        <motion.div
                          key={link.label}
                          initial={{ opacity: 0, x: 50 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="pt-4"
                        >
                          <a
                            href={isHome ? '/' : link.to.substring(1)}
                            onClick={(e) => handleNavClick(e, link.to)}
                            className="block w-full bg-yellow-400 hover:bg-yellow-500 text-black text-center py-4 rounded-xl font-bold transition-colors shadow-lg"
                          >
                            {link.label}
                          </a>
                        </motion.div>
                      );
                    }

                    return (
                      <motion.a
                        key={link.label}
                        href={isHome ? '/' : link.to.substring(1)}
                        onClick={(e) => handleNavClick(e, link.to)}
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="block px-4 py-3 rounded-lg text-gray-300 hover:text-white hover:bg-gray-800 transition-all duration-200 font-medium"
                      >
                        {link.label}
                      </motion.a>
                    );
                  })}
                </div>
              </nav>

              {/* Mobile menu footer */}
              <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-gray-800">
                <p className="text-center text-gray-500 text-sm">
                  © 2025 Uzzi Clips. All rights reserved.
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export default Navbar;