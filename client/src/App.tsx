// src/App.tsx
import { useState, useCallback, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './components/HomePage';
import AboutSection from './components/AboutSection';
import ServiceList from './components/ServiceList';
import BookingForm from './components/BookingForm';
import FeaturedWorkSection from './components/FeaturedWorkSection';
import GallerySection from './components/GallerySection';
import ContactSection from './components/ContactSection';
import TermsAndConditionsSection from './components/TermsAndConditionsSection';
import PrivacyPolicySection from './components/PrivacyPolicySection';
import { PaymentSuccessModal, PaymentCancelledModal } from './components/modals';
import './index.css';

// Define Service type
interface Service {
  _id: string;
  name: string;
  duration: number;
  price: number;
}

// --- Component for the Main Page Layout (Home, About, Services, Featured, Gallery) ---
function MainPageLayout() {
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const location = useLocation();
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);
  const [showPaymentCancelled, setShowPaymentCancelled] = useState(false);

  useEffect(() => {
    // Check for payment status in URL
    const params = new URLSearchParams(window.location.search);
    const paymentStatus = params.get('payment');
    const sessionId = params.get('session_id');
    
    if (paymentStatus === 'success' && sessionId) {
      // Verify payment and trigger email
      fetch('/api/payments/verify-session/' + sessionId)
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            console.log('Payment verified and email notification sent');
          }
        })
        .catch(err => console.error('Error verifying payment:', err));
      
      setShowPaymentSuccess(true);
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (paymentStatus === 'cancelled') {
      setShowPaymentCancelled(true);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    
    if (location.hash) {
      const id = location.hash.substring(1);
      const element = document.getElementById(id);
      if (element) {
        const timer = setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
        return () => clearTimeout(timer);
      }
    }
  }, [location]);

  const handleServiceSelect = useCallback((service: Service) => {
    setSelectedService(service);
    // Scroll to the services section after a short delay to ensure the booking form is rendered
    setTimeout(() => {
      const servicesSection = document.getElementById('services');
      if (servicesSection) {
        servicesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  }, []);

  const handleGoBackToServices = useCallback(() => {
    setSelectedService(null);
    // Remove automatic scrolling - let the user control their view
  }, []);

  return (
    <>
      <HomePage />
      <AboutSection />
      
      {/* Services Section with improved styling */}
      <section id="services" className="services-section py-20 md:py-28 scroll-mt-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-white"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-black">
              Our Services
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Professional grooming services tailored to your style. Book your appointment today.
            </p>
            <div className="mt-6 flex justify-center">
              <div className="w-24 h-1 bg-yellow-500"></div>
            </div>
          </div>
          
          {!selectedService ? (
            <ServiceList onServiceSelect={handleServiceSelect} />
          ) : (
            <div id="book" className="animate-fadeIn" style={{ scrollMarginTop: '4rem' }}>
              <BookingForm service={selectedService} onBack={handleGoBackToServices} />
            </div>
          )}
        </div>
      </section>
      
      <FeaturedWorkSection />
      <GallerySection />
      <ContactSection />
      
      {/* Payment Success Modal */}
      <PaymentSuccessModal
        isOpen={showPaymentSuccess}
        onClose={() => setShowPaymentSuccess(false)}
        appointmentDetails={{
          serviceName: 'Barber Service',
          date: new Date().toLocaleDateString(),
          time: 'Confirmed',
          customerName: 'Customer',
          totalPrice: 27,
          depositPaid: 10
        }}
      />
      
      {/* Payment Cancelled Modal */}
      <PaymentCancelledModal
        isOpen={showPaymentCancelled}
        onClose={() => setShowPaymentCancelled(false)}
        onRetry={() => {
          setShowPaymentCancelled(false);
          setSelectedService(null);
          const servicesSection = document.getElementById('services');
          if (servicesSection) {
            servicesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }}
      />
    </>
  );
}

// --- Main App Component (Handles Routing and Global Layout) ---
function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900 font-sans">
      <Navbar />
      
      <div className="flex-grow">
        <Routes>
          <Route path="/" element={<MainPageLayout />} />
          <Route path="/terms" element={<TermsAndConditionsSection />} />
          <Route path="/privacy" element={<PrivacyPolicySection />} />
        </Routes>
      </div>
      
      <Footer />
    </div>
  );
}

export default App;