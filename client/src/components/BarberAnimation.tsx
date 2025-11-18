import React, { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { Flip } from 'gsap/Flip';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger, MotionPathPlugin, Flip);

const BarberAnimation = () => {
  const logoRef = useRef(null);
  const scissorsRef = useRef(null);
  const poleRef = useRef(null);
  const servicesRef = useRef(null);

  useLayoutEffect(() => {
    // Logo animation
    gsap.from(logoRef.current, {
      duration: 1.5,
      opacity: 0,
      y: -50,
      ease: "power4.out",
      delay: 0.5
    });

    // Scissors animation
    gsap.from(scissorsRef.current, {
      duration: 1.2,
      rotation: -30,
      scale: 0,
      transformOrigin: "center center",
      ease: "elastic.out(1, 0.5)",
      delay: 1
    });

    // Barber pole animation
    gsap.from(poleRef.current, {
      duration: 4,
      scaleY: 0,
      transformOrigin: "bottom center",
      ease: "power4.out",
      scrollTrigger: {
        trigger: poleRef.current,
        start: "top center"
      }
    });

    // Animated stripe effect for barber pole
    const stripes = gsap.utils.toArray('.stripe');
    stripes.forEach((stripe: any) => {
      gsap.to(stripe, {
        duration: 4,
        motionPath: {
          path: "#polePath",
          align: "#polePath",
          alignOrigin: [0.5, 0.5]
        },
        repeat: -1,
        ease: "none"
      });
    });

    // Service cards animation
    gsap.from(servicesRef.current.children, {
      duration: 1,
      opacity: 0,
      y: 50,
      stagger: 0.2,
      ease: "power4.out",
      scrollTrigger: {
        trigger: servicesRef.current,
        start: "top 80%"
      }
    });

    // Hover effect for services
    servicesRef.current?.childNodes.forEach((service: any) => {
      service.addEventListener('mouseenter', () => {
        gsap.to(service, {
          duration: 0.3,
          scale: 1.05,
          boxShadow: "0 10px 20px rgba(0,0,0,0.15)",
          ease: "power2.out"
        });
      });

      service.addEventListener('mouseleave', () => {
        gsap.to(service, {
          duration: 0.3,
          scale: 1,
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
          ease: "power2.out"
        });
      });
    });
  }, []);

  return (
    <div className="barber-container">
      {/* Logo Section */}
      <div className="logo-section" ref={logoRef}>
        <h1 className="barber-logo">✂️ Classic Cuts</h1>
        <p className="tagline">Precision in Every Strand</p>
      </div>

      {/* Animated Scissors */}
      <div className="scissors" ref={scissorsRef}>
        <svg viewBox="0 0 24 24" width="80" height="80">
          <path fill="currentColor" d="M11.94 4.44L9.72 2.22L8.28 3.66L10.5 5.88L8.28 8.1L6.85 6.66L4.64 8.88L3.22 7.44L5.44 5.22L3.22 3L4.64 1.58L6.85 3.8L9.07 1.58L10.5 3L8.28 5.22L10.5 7.44L11.94 6L13.36 7.44L11.94 8.85L14.16 11.07L16.38 8.85L17.8 10.27L15.58 12.5L17.8 14.72L16.38 16.14L14.16 13.92L11.94 16.14L10.5 14.72L12.72 12.5L10.5 10.27L11.94 8.85L9.72 6.63L11.94 4.44M19.78 7.44L16.38 10.84L17.8 12.26L21.2 8.85L19.78 7.44M15.58 18.92L13.36 16.7L11.94 18.12L14.16 20.34L12.72 21.76L10.5 19.54L8.28 21.76L6.85 20.34L9.07 18.12L7.65 16.7L5.44 18.92L4 17.5L6.22 15.28L4 13.06L5.44 11.64L7.65 13.86L9.87 11.64L11.29 13.06L9.07 15.28L11.29 17.5L12.72 16.07L14.94 18.29L16.36 16.87L14.16 14.66L15.58 13.24L17.8 15.46L20 13.24L21.42 14.66L19.2 16.87L21.42 19.09L20 20.5L17.8 18.29L15.58 20.5L14.16 19.09L16.38 16.87L14.16 14.66L12.72 16.07L14.94 18.29L16.36 16.87L14.16 14.66L15.58 13.24L17.8 15.46L20 13.24L21.42 14.66L19.2 16.87L21.42 19.09L20 20.5L17.8 18.29L15.58 20.5L14.16 19.09L16.38 16.87L14.16 14.66L12.72 16.07L14.94 18.29L16.36 16.87L14.16 14.66L15.58 13.24L17.8 15.46L20 13.24L21.42 14.66L19.2 16.87L21.42 19.09L20 20.5L17.8 18.29L15.58 20.5L14.16 19.09L16.38 16.87L14.16 14.66L12.72 16.07L14.94 18.29L16.36 16.87L14.16 14.66L15.58 13.24L17.8 15.46L20 13.24L21.42 14.66L19.2 16.87L21.42 19.09L20 20.5L17.8 18.29L15.58 20.5L14.16 19.09L16.38 16.87L14.16 14.66L12.72 16.07L14.94 18.29L16.36 16.87L14.16 14.66L15.58 13.24L17.8 15.46L20 13.24L21.42 14.66L19.2 16.87L21.42 19.09L20 20.5L17.8 18.29L15.58 20.5L14.16 19.09L16.38 16.87L14.16 14.66L12.72 16.07L14.94 18.29L16.36 16.87L14.16 14.66L15.58 13.24L17.8 15.46L20 13.24L21.42 14.66L19.2 16.87L21.42 19.09L20 20.5L17.8 18.29L15.58 20.5Z"/>
        </svg>
      </div>

      {/* Animated Barber Pole */}
      <div className="barber-pole" ref={poleRef}>
        <svg viewBox="0 0 100 400" width="60" height="400">
          <path id="polePath" fill="none" stroke="transparent" 
                d="M50 5 C50 5, 50 395, 50 395"/>
          <rect id="pole" x="40" y="0" width="20" height="400" fill="#ffffff"/>
          <rect className="stripe" x="40" y="0" width="20" height="40" fill="#ff0000"/>
          <rect className="stripe" x="40" y="80" width="20" height="40" fill="#ffffff"/>
          <rect className="stripe" x="40" y="160" width="20" height="40" fill="#0000ff"/>
        </svg>
      </div>

      {/* Services Section */}
      <div className="services" ref={servicesRef}>
        <div className="service-card">
          <h3>Haircut & Style</h3>
          <p>Expert precision cutting</p>
        </div>
        <div className="service-card">
          <h3>Beard Grooming</h3>
          <p>Professional shaping</p>
        </div>
        <div className="service-card">
          <h3>Hot Towel Shave</h3>
          <p>Traditional luxury</p>
        </div>
      </div>

      <style jsx>{`
        .barber-container {
          min-height: 100vh;
          background: #1a1a1a;
          color: white;
          padding: 2rem;
          overflow-x: hidden;
        }

        .logo-section {
          text-align: center;
          margin-bottom: 4rem;
        }

        .barber-logo {
          font-size: 3rem;
          margin-bottom: 1rem;
          text-shadow: 0 4px 6px rgba(0,0,0,0.2);
        }

        .tagline {
          font-size: 1.2rem;
          color: #cccccc;
        }

        .scissors {
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
          color: #ffffff;
          filter: drop-shadow(0 4px 6px rgba(0,0,0,0.3));
        }

        .barber-pole {
          position: fixed;
          right: 5%;
          top: 50%;
          transform: translateY(-50%);
          z-index: 10;
        }

        .services {
          max-width: 1200px;
          margin: 4rem auto;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
          padding: 2rem;
        }

        .service-card {
          background: rgba(255,255,255,0.1);
          padding: 2rem;
          border-radius: 12px;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255,255,255,0.2);
          transition: all 0.3s ease;
          cursor: pointer;
        }

        .service-card h3 {
          color: #ffd700;
          margin-bottom: 1rem;
        }

        @media (max-width: 768px) {
          .barber-pole {
            display: none;
          }
          
          .services {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default BarberAnimation;