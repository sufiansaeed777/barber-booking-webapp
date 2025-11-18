// src/components/Footer.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { FaFacebookF, FaInstagram, FaTwitter, FaMapMarkerAlt, FaPhone, FaEnvelope, FaClock } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { fadeUp } from '@/utils/motionVariants';

interface FooterLinkItem {
  href?: string;
  to?: string;
  label: string;
}

interface SocialLink {
  href: string;
  label: string;
  icon: React.ElementType;
}

interface ContactInfo {
  icon: React.ElementType;
  text: string;
  href?: string;
}

function Footer() {
  const currentYear = new Date().getFullYear();

  const quickLinks: FooterLinkItem[] = [
    { href: '#home', label: 'Home' },
    { href: '#about', label: 'About Us' },
    { href: '#services', label: 'Services' },
    { href: '#featured-work', label: 'Featured Work'},
    { href: '#gallery', label: 'Gallery' },
    { href: '#services', label: 'Book Now' },
  ];

  const legalLinks: FooterLinkItem[] = [
    { to: '/terms', label: 'Terms of Service' },
    { to: '/privacy', label: 'Privacy Policy' },
  ];

  const socialLinks: SocialLink[] = [
    { href: 'https://facebook.com', label: 'Facebook', icon: FaFacebookF },
    { href: 'https://instagram.com', label: 'Instagram', icon: FaInstagram },
    { href: 'https://twitter.com', label: 'Twitter', icon: FaTwitter },
  ];

  // Get contact information from environment variables
  const businessPhone = import.meta.env.VITE_BUSINESS_PHONE || '+44 7521 666672';
  const businessEmail = import.meta.env.VITE_BUSINESS_EMAIL || 'robel@uzziclips.vip';
  const businessAddress = import.meta.env.VITE_BUSINESS_ADDRESS || 'Unit 5, 24 Queen Street, Gravesend, DA12 2EE';
  
  const contactDetails: ContactInfo[] = [
    { icon: FaMapMarkerAlt, text: businessAddress, href: `https://maps.google.com/?q=${encodeURIComponent(businessAddress)}` },
    { icon: FaPhone, text: businessPhone, href: `tel:${businessPhone.replace(/\s/g, '')}` },
    { icon: FaEnvelope, text: businessEmail, href: `mailto:${businessEmail}` },
  ];

  const openingHours = [
    { day: 'Mon - Fri', time: '9:00 AM - 7:00 PM', isOpen: true },
    { day: 'Saturday', time: '9:00 AM - 5:00 PM', isOpen: true },
    { day: 'Sunday', time: 'Closed', isOpen: false },
  ];

  return (
    <footer className="bg-gray-900 text-gray-400 mt-auto relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-400 rounded-full filter blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-yellow-400 rounded-full filter blur-3xl"></div>
      </div>

      <div className="relative z-10">
        {/* Main footer content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
            {/* Brand column */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center md:text-left"
            >
              <Link to="/" className="inline-block mb-6 group">
                <h3 className="text-3xl font-bold text-white group-hover:text-yellow-400 transition-colors">
                  Uzzi Clips
                </h3>
                <p className="text-sm text-yellow-400 mt-1">Premium Barbering Since 2014</p>
              </Link>
              <p className="text-sm mb-6 leading-relaxed">
                Expert barbers specializing in Afro hair cutting while welcoming all hair types. 
                Where every cut tells a story.
              </p>
              <div className="flex space-x-3 justify-center md:justify-start">
                {socialLinks.map((social) => (
                  <motion.a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-yellow-400 hover:text-black transition-all duration-200"
                  >
                    <social.icon className="h-5 w-5" />
                  </motion.a>
                ))}
              </div>
            </motion.div>

            {/* Quick links */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-center md:text-left"
            >
              <h3 className="text-lg font-semibold text-white mb-6 uppercase tracking-wider">
                Quick Links
              </h3>
              <ul className="space-y-3">
                {quickLinks.map((link) => (
                  <li key={link.label}>
                    <a 
                      href={link.href} 
                      className="text-sm hover:text-yellow-400 transition-colors duration-200 inline-flex items-center group"
                    >
                      <span className="w-0 group-hover:w-4 h-0.5 bg-yellow-400 mr-0 group-hover:mr-2 transition-all duration-200"></span>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Contact info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-center md:text-left"
            >
              <h3 className="text-lg font-semibold text-white mb-6 uppercase tracking-wider">
                Get in Touch
              </h3>
              <ul className="space-y-4">
                {contactDetails.map((detail, index) => (
                  <li key={index} className="flex items-start justify-center md:justify-start">
                    <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0 mr-3">
                      <detail.icon className="h-4 w-4 text-yellow-400" />
                    </div>
                    <div className="text-left">
                      {detail.href ? (
                        <a 
                          href={detail.href} 
                          className="text-sm hover:text-yellow-400 transition-colors duration-200 break-words"
                        >
                          {detail.text}
                        </a>
                      ) : (
                        <span className="text-sm break-words">{detail.text}</span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Opening hours */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-center md:text-left"
            >
              <h3 className="text-lg font-semibold text-white mb-6 uppercase tracking-wider">
                Opening Hours
              </h3>
              <ul className="space-y-3">
                {openingHours.map((schedule, index) => (
                  <li key={index} className="flex items-center justify-center md:justify-start">
                    <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0 mr-3">
                      <FaClock className={`h-4 w-4 ${schedule.isOpen ? 'text-green-400' : 'text-red-400'}`} />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-white">{schedule.day}</p>
                      <p className="text-xs text-gray-500">{schedule.time}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-6 p-4 bg-yellow-400/10 border border-yellow-400/30 rounded-lg">
                <p className="text-sm text-yellow-400 font-medium">
                  Walk-ins Welcome!
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Subject to availability
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-800 bg-black/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div className="text-sm text-center md:text-left">
                <p>© {currentYear} Uzzi Clips. All Rights Reserved.</p>
                <p className="text-gray-500 mt-2">
                  Created by{' '}
                  <a 
                    href="https://softeefi.co.uk" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-yellow-400 hover:text-yellow-300 transition-colors duration-200"
                  >
                    Softeefi
                  </a>
                  {' '}(softeefi.co.uk)
                </p>
              </div>
              <div className="flex flex-wrap justify-center md:justify-start space-x-6 text-sm">
                {legalLinks.map((link) => (
                  <Link 
                    key={link.label} 
                    to={link.to!} 
                    className="hover:text-yellow-400 transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;