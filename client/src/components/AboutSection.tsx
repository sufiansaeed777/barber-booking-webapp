// src/components/AboutSection.jsx
import { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';

// Register plugin outside component to avoid re-registration
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

function AboutSection() {
  const sectionRef = useRef(null);
  const imageRef = useRef(null);
  const textContentRef = useRef(null);
  const statsRef = useRef(null);
  
  // Use useEffect instead of useLayoutEffect for better compatibility
  useEffect(() => {
    // Make sure DOM is ready
    const timer = setTimeout(() => {
      const section = sectionRef.current;
      const image = imageRef.current;
      const textContent = textContentRef.current;
      const stats = statsRef.current;

      if (!section || !image || !textContent || !stats) {
        console.log('AboutSection refs not ready');
        return;
      }

      // Create context for better cleanup
      const ctx = gsap.context(() => {
        // Image animation
        gsap.from(image, {
          x: -100,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            toggleActions: 'play none none none',
          }
        });

        // Text animation
        gsap.from(textContent, {
          x: 100,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 75%',
            toggleActions: 'play none none none',
          }
        });

        // Stats animation
        gsap.from(stats.children, {
          y: 50,
          opacity: 0,
          duration: 0.8,
          stagger: 0.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: stats,
            start: 'top 85%',
            toggleActions: 'play none none none',
          }
        });
      }, section); // Scope to section

      // Cleanup
      return () => {
        ctx.revert();
      };
    }, 100); // Small delay to ensure DOM is ready

    return () => {
      clearTimeout(timer);
    };
  }, []); // Empty deps, run once

  const stats = [
    { number: '10+', label: 'Years Experience' },
    { number: '5000+', label: 'Happy Clients' },
    { number: '100%', label: 'Satisfaction' },
    { number: '5★', label: 'Google Rating' }
  ];

  return (
    <section 
      ref={sectionRef} 
      id="about" 
      className="py-20 md:py-28 scroll-mt-20 bg-white relative overflow-hidden"
      style={{ minHeight: '600px' }} // Ensure section has height
    >
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-400/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-gray-100 rounded-full translate-y-1/2 -translate-x-1/2"></div>
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Section header */}
        <div className="text-center mb-16">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="inline-block px-4 py-2 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium mb-4"
          >
            About Us
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold mb-4 text-black"
          >
            The Uzzi Clips Experience
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-gray-600 max-w-2xl mx-auto"
          >
            Where tradition meets innovation in the heart of Gravesend
          </motion.p>
        </div>

        {/* Content grid */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center mb-20">
          {/* Image side */}
          <div ref={imageRef} className="relative opacity-100"> {/* Add opacity-100 */}
            <div className="relative z-10">
              <div className="bg-gray-200 rounded-2xl shadow-2xl w-full h-96 flex items-center justify-center relative">
                <img
                  src="/images/Uzzilogo.jpeg"
                  alt="Uzzi Clips"
                  className="rounded-2xl shadow-2xl w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <p className="text-gray-500">Uzzi Clips Logo</p>
                </div>
              </div>
              {/* Floating accent */}
              <div className="absolute -bottom-6 -right-6 bg-yellow-400 rounded-2xl p-6 shadow-xl">
                <p className="text-black font-bold text-lg">Est. 2014</p>
                <p className="text-black/80">Trusted by thousands</p>
              </div>
            </div>
            {/* Background shape */}
            <div className="absolute inset-0 bg-gray-100 rounded-2xl transform rotate-3 -z-10"></div>
          </div>

          {/* Text side */}
          <div ref={textContentRef} className="space-y-6 opacity-100"> {/* Add opacity-100 */}
            <h3 className="text-3xl font-bold text-gray-900">
              Precision Meets Passion
            </h3>
            
            <div className="space-y-4 text-lg text-gray-700">
              <p className="leading-relaxed">
                Welcome to Uzzi Clips, Gravesend's premier destination for exceptional barbering. 
                Our story began over a decade ago with a simple vision: to create a space where 
                every client leaves feeling confident and looking their absolute best.
              </p>
              
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded-r-lg">
                <p className="font-semibold text-gray-900 mb-2">Our Speciality</p>
                <p className="text-gray-700">
                  Masters in <span className="font-bold text-black">Afro hair styling</span> – from precise fades 
                  to intricate patterns – while expertly serving <span className="font-bold text-black">all hair types</span> with 
                  equal skill and dedication.
                </p>
              </div>
              
              <p className="leading-relaxed">
                Whether you're after a timeless classic cut, a bold contemporary style, or 
                meticulous beard grooming, our experienced team delivers excellence in a 
                welcoming, professional atmosphere.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 pt-4">
              <a
                href="#services"
                className="inline-flex items-center px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-black font-semibold rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
              >
                Book Appointment
                <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </a>
              <a
                href="#gallery"
                className="inline-flex items-center px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-lg transition-colors duration-200"
              >
                View Our Work
              </a>
            </div>
          </div>
        </div>

        {/* Stats section */}
        <div ref={statsRef} className="grid grid-cols-2 md:grid-cols-4 gap-8 opacity-100"> {/* Add opacity-100 */}
          {stats.map((stat, index) => (
            <div key={index} className="text-center group">
              <div className="bg-gray-50 rounded-2xl p-8 transition-all duration-300 group-hover:bg-yellow-50 group-hover:shadow-lg">
                <p className="text-4xl md:text-5xl font-bold text-black mb-2 group-hover:text-yellow-600 transition-colors">
                  {stat.number}
                </p>
                <p className="text-gray-600 font-medium">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default AboutSection;