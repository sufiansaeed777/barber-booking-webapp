// src/components/ServiceList.tsx
import React, { useState, useEffect } from 'react';
import { ClockIcon, CurrencyPoundIcon } from '@heroicons/react/24/outline';
import { ScissorsIcon, SparklesIcon, StarIcon } from '@heroicons/react/24/solid';
import { motion } from 'framer-motion';
import { fadeUp } from '@/utils/motionVariants';

interface Service {
  _id: string;
  name: string;
  duration: number;
  price: number;
  popular?: boolean;
  description?: string;
}

interface ServiceListProps {
  onServiceSelect: (service: Service) => void;
}

// Removed MOCK_SERVICES - all services must come from database in production

function ServiceList({ onServiceSelect }: ServiceListProps) {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/services');
      if (!response.ok) {
        throw new Error('Failed to fetch services');
      }
      const data = await response.json();
      // Filter out add-on services (£3.50 services)
      const mainServices = data.filter((service: Service) => service.price !== 3.5 && service.price !== 3.50);
      setServices(mainServices);
    } catch (error) {
      console.error('Error fetching services:', error);
      setError('Unable to load services. Please ensure the server is running.');
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl p-6 animate-pulse">
            <div className="h-6 bg-gray-200 rounded mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="max-w-md mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <p className="text-red-800 mb-4">{error}</p>
            <button
              onClick={() => fetchServices()}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">No services available at the moment.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {services.map((service, index) => (
        <motion.div
          key={service._id}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          onMouseEnter={() => setHoveredCard(service._id)}
          onMouseLeave={() => setHoveredCard(null)}
          className="relative group"
        >
          <div className={`
            bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden
            ${hoveredCard === service._id ? 'transform -translate-y-2' : ''}
            ${service.popular ? 'ring-2 ring-yellow-400' : ''}
          `}>
            {/* Popular badge */}
            {service.popular && (
              <div className="absolute top-4 right-4 z-10">
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-400 text-black text-xs font-bold rounded-full">
                  <StarIcon className="w-3 h-3" />
                  POPULAR
                </span>
              </div>
            )}

            {/* Card content */}
            <div className="p-8">
              {/* Icon */}
              <div className="mb-6">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center group-hover:bg-yellow-50 transition-colors duration-300">
                  {service.name.includes('Ladies') ? (
                    <SparklesIcon className="w-8 h-8 text-gray-700 group-hover:text-yellow-600 transition-colors" />
                  ) : (
                    <ScissorsIcon className="w-8 h-8 text-gray-700 group-hover:text-yellow-600 transition-colors" />
                  )}
                </div>
              </div>

              {/* Service details */}
              <h3 className="text-xl font-bold mb-3 text-gray-900 group-hover:text-black transition-colors">
                {service.name}
              </h3>
              
              {service.description && (
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                  {service.description}
                </p>
              )}

              {/* Price and duration */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <ClockIcon className="w-4 h-4 text-gray-400" />
                    <span>{service.duration} min</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-black">£{service.price}</p>
                </div>
              </div>

              {/* Book button */}
              <button
                onClick={() => onServiceSelect(service)}
                className="w-full bg-gray-900 hover:bg-black text-white font-semibold py-4 rounded-xl transition-all duration-200 transform hover:scale-[1.02] group-hover:bg-yellow-500 group-hover:text-black"
              >
                <span className="flex items-center justify-center gap-2">
                  Book Now
                  <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </button>
            </div>

            {/* Hover effect background */}
            <div className={`
              absolute inset-0 bg-gradient-to-br from-yellow-400/10 to-transparent opacity-0 
              ${hoveredCard === service._id ? 'opacity-100' : ''}
              transition-opacity duration-300 pointer-events-none
            `}></div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export default ServiceList;