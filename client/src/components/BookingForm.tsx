import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CalendarIcon, ClockIcon, PhoneIcon, UserIcon, EnvelopeIcon } from '@heroicons/react/24/outline';
import { loadStripe } from '@stripe/stripe-js';
// @ts-ignore - dayjs is already installed
import dayjs from 'dayjs';
import { 
  PaymentSuccessModal, 
  PaymentFailedModal, 
  BookingCancelledModal, 
  PaymentProcessingModal 
} from './modals';

// Initialize Stripe (use your test publishable key)
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_placeholder');

interface Service {
  _id: string;
  name: string;
  duration: number;
  price: number;
  description?: string;
}

interface BookingFormProps {
  service: Service;
  onBack: () => void;
}

const BookingForm: React.FC<BookingFormProps> = ({ service, onBack }) => {
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    email: '',
    date: '',
    startTime: '',
    notes: '',
    fadeStyle: ''
  });
  
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [addOnServices, setAddOnServices] = useState<Service[]>([]);
  
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [errors, setErrors] = useState<any>({});
  const [paymentMethod, setPaymentMethod] = useState<'stripe'>('stripe');
  const [appointmentId, setAppointmentId] = useState<string | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  
  // Modal states
  const [showProcessingModal, setShowProcessingModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showFailedModal, setShowFailedModal] = useState(false);
  const [showCancelledModal, setShowCancelledModal] = useState(false);
  const [paymentError, setPaymentError] = useState<string>('');
  const [successDetails, setSuccessDetails] = useState<any>(null);
  
  // No scroll preservation needed with new approach
  
  // Get available dates (next 30 days, excluding Sundays)
  const getAvailableDates = () => {
    const dates = [];
    for (let i = 1; i <= 30; i++) {
      const date = dayjs().add(i, 'day');
      if (date.day() !== 0) { // Exclude Sundays
        dates.push(date.format('YYYY-MM-DD'));
      }
    }
    return dates;
  };
  
  // Fetch add-on services on mount
  useEffect(() => {
    fetchAddOnServices();
  }, []);
  
  // Fetch available time slots when date changes
  useEffect(() => {
    if (formData.date && service._id) {
      fetchAvailableSlots();
    }
  }, [formData.date, service._id]);
  
  const fetchAddOnServices = async () => {
    try {
      const response = await fetch('/api/services');
      const data = await response.json();
      // Filter for add-on services (£3.50 services)
      const addOns = data.filter((s: Service) => s.price === 3.5 || s.price === 3.50);
      setAddOnServices(addOns);
    } catch (error) {
      console.error('Error fetching add-on services:', error);
    }
  };
  
  const fetchAvailableSlots = async () => {
    setLoadingSlots(true);
    try {
      const response = await fetch(`/api/appointments/available-slots/${formData.date}/${service._id}`);
      const data = await response.json();
      setAvailableSlots(data.availableSlots || []);
    } catch (error) {
      console.error('Error fetching slots:', error);
      setAvailableSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field
    setErrors((prev: any) => ({ ...prev, [name]: '' }));
  };
  
  const handleAddOnToggle = (addOnId: string) => {
    setSelectedAddOns(prev => 
      prev.includes(addOnId) 
        ? prev.filter(id => id !== addOnId)
        : [...prev, addOnId]
    );
  };
  
  // Calculate total price including add-ons
  const calculateTotalPrice = () => {
    const addOnsTotal = selectedAddOns.reduce((total, addOnId) => {
      const addOn = addOnServices.find(a => a._id === addOnId);
      return total + (addOn ? addOn.price : 0);
    }, 0);
    return service.price + addOnsTotal;
  };
  
  const validateForm = () => {
    const newErrors: any = {};
    
    if (!formData.customerName.trim()) {
      newErrors.customerName = 'Name is required';
    }
    
    if (!formData.customerPhone.trim()) {
      newErrors.customerPhone = 'Phone number is required';
    } else if (!/^[\d\s\+\-\(\)]+$/.test(formData.customerPhone)) {
      newErrors.customerPhone = 'Invalid phone number format';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    
    if (!formData.date) {
      newErrors.date = 'Please select a date';
    }
    
    if (!formData.startTime) {
      newErrors.startTime = 'Please select a time';
    }
    
    // Validate fade style for Adult Full Package and Kids services
    if ((service.name.toLowerCase().includes('adult full package') || service.name.toLowerCase().includes('kids')) && !formData.fadeStyle) {
      newErrors.fadeStyle = 'Please select a fade style';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    try {
      // Create appointment
      const appointmentResponse = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          serviceId: service._id,
          addOns: selectedAddOns
        })
      });
      
      if (!appointmentResponse.ok) {
        const error = await appointmentResponse.json();
        throw new Error(error.message || 'Failed to create appointment');
      }
      
      const appointment = await appointmentResponse.json();
      
      // Store appointment ID and show payment options
      setAppointmentId(appointment._id);
      setShowPayment(true);
      setLoading(false);
      
      // Scroll to services section
      const servicesSection = document.getElementById('services');
      if (servicesSection) {
        servicesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      
    } catch (error: any) {
      alert(error.message || 'An error occurred. Please try again.');
      setLoading(false);
    }
  };
  
  const processStripePayment = async (appointmentId: string) => {
    console.log('processStripePayment called with:', appointmentId);
    setShowProcessingModal(true);
    try {
      // Create Stripe Checkout session
      console.log('Creating Stripe Checkout session...');
      const response = await fetch('/api/payments/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appointmentId })
      });
      
      console.log('Response status:', response.status);
      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        console.error('Payment error:', errorData);
        if (response.status === 0 || !errorData) {
          throw new Error('Backend server not running. Please ensure the server is started on port 5002.');
        }
        throw new Error(errorData.message || 'Failed to create checkout session');
      }
      
      const data = await response.json();
      console.log('Got checkout URL:', data.url);
      
      // Redirect to Stripe Checkout
      window.location.href = data.url;
      
    } catch (error: any) {
      setShowProcessingModal(false);
      setPaymentError(error.message || 'Payment failed. Please try again.');
      setShowFailedModal(true);
      setLoading(false);
    }
  };
  
  
  const handlePaymentSuccess = () => {
    // Reset form
    setFormData({
      customerName: '',
      customerPhone: '',
      email: '',
      date: '',
      startTime: '',
      notes: '',
      fadeStyle: ''
    });
    setShowPayment(false);
    setAppointmentId(null);
    setShowSuccessModal(false);
    onBack();
  };
  
  const handleRetryPayment = () => {
    setShowFailedModal(false);
    if (appointmentId) {
      processStripePayment(appointmentId);
    }
  };
  
  const handleCancelBooking = () => {
    setShowFailedModal(false);
    setShowCancelledModal(true);
  };
  
  const handleCancelModalClose = () => {
    setShowCancelledModal(false);
    setFormData({
      customerName: '',
      customerPhone: '',
      email: '',
      date: '',
      startTime: '',
      notes: '',
      fadeStyle: ''
    });
    setShowPayment(false);
    setAppointmentId(null);
    onBack();
  };
  
  
  // Remove the early return and wrap everything in one container
  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl mx-auto">
      {/* Payment UI - Always rendered but hidden when not needed */}
      <div style={{ display: showPayment && appointmentId ? 'block' : 'none' }}>
        <div className="mb-8">
          <h3 className="text-3xl font-bold mb-2">Secure Your Appointment</h3>
          <p className="text-gray-600">Pay a £10 deposit now, remaining balance at the shop</p>
          
          <div className="mt-4 space-y-3">
            <div className="p-4 bg-gray-100 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-700 font-medium">{service.name}</span>
                <span className="text-xl font-bold">£{service.price.toFixed(2)}</span>
              </div>
              {selectedAddOns.length > 0 && (
                <div className="mb-2 space-y-1">
                  {selectedAddOns.map(addOnId => {
                    const addOn = addOnServices.find(a => a._id === addOnId);
                    return addOn ? (
                      <div key={addOnId} className="flex justify-between items-center text-sm">
                        <span className="text-gray-600 pl-4">+ {addOn.name}</span>
                        <span className="text-gray-700">£{addOn.price.toFixed(2)}</span>
                      </div>
                    ) : null;
                  })}
                </div>
              )}
              <div className="border-t pt-2 space-y-1">
                <div className="flex justify-between items-center text-sm font-semibold">
                  <span className="text-gray-700">Total:</span>
                  <span className="text-xl">£{calculateTotalPrice().toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">Deposit (pay now):</span>
                  <span className="font-semibold">£10.00</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">Remaining (pay at shop):</span>
                  <span className="font-semibold">£{(calculateTotalPrice() - 10).toFixed(2)}</span>
                </div>
              </div>
            </div>
            
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-1">Cancellation Policy</h4>
              <p className="text-sm text-blue-800">
                ✓ Free cancellation up to 36 hours before appointment<br/>
                ✓ Full deposit refund if cancelled in time<br/>
                ✗ Deposit non-refundable for late cancellations or no-shows
              </p>
            </div>
          </div>
        </div>
        
        <div className="space-y-6">
          <div className="p-8 bg-gray-50 rounded-lg text-center">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                console.log('Pay button clicked, appointmentId:', appointmentId);
                if (appointmentId) {
                  processStripePayment(appointmentId);
                } else {
                  console.error('No appointment ID available');
                  alert('Error: No appointment ID. Please try booking again.');
                }
              }}
              disabled={!appointmentId}
              className="w-full px-6 py-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue to Payment
            </button>
            <p className="mt-4 text-sm text-gray-600">
              You'll be redirected to Stripe's secure checkout
            </p>
            <div className="mt-3 flex items-center justify-center gap-4 text-xs text-gray-500">
              <span>Accepted:</span>
              <div className="flex items-center gap-2">
                <span>💳 Cards</span>
                <span>🍎 Apple Pay</span>
                <span>🌐 Google Pay</span>
              </div>
            </div>
            <p className="mt-2 text-xs text-gray-400">
              Available payment methods will appear based on your device
            </p>
          </div>
          
          <div className="flex gap-4">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setShowPayment(false);
              }}
              className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg font-medium hover:bg-gray-300 transition-colors"
            >
              ← Back to Form
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onBack();
              }}
              className="flex-1 px-6 py-3 bg-red-100 text-red-700 rounded-lg font-medium hover:bg-red-200 transition-colors"
            >
              Cancel Booking
            </button>
          </div>
        </div>
      </div>
      
      {/* Booking Form UI - Always rendered but hidden when payment is shown */}
      <div style={{ display: !showPayment ? 'block' : 'none' }}>
      <div className="mb-8">
        <h3 className="text-3xl font-bold mb-2">Book Your Appointment</h3>
        <p className="text-gray-600">Fill in your details to book {service.name}</p>
        <div className="mt-4 p-4 bg-gray-100 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="text-gray-700">Service Duration: {service.duration} minutes</span>
            <div className="text-right">
              <div className="text-2xl font-bold">£{calculateTotalPrice().toFixed(2)}</div>
              {selectedAddOns.length > 0 && (
                <div className="text-sm text-gray-600">
                  Base: £{service.price.toFixed(2)} + Add-ons
                </div>
              )}
            </div>
          </div>
        </div>
        {service.description && (
          <div className="mt-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              <strong>ℹ️ Important:</strong> {service.description}
            </p>
          </div>
        )}
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* Name Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <UserIcon className="inline w-4 h-4 mr-1" />
            Your Name *
          </label>
          <input
            type="text"
            name="customerName"
            value={formData.customerName}
            onChange={handleInputChange}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent ${
              errors.customerName ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="John Doe"
          />
          {errors.customerName && (
            <p className="mt-1 text-sm text-red-600">{errors.customerName}</p>
          )}
        </div>
        
        {/* Phone Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <PhoneIcon className="inline w-4 h-4 mr-1" />
            Phone Number *
          </label>
          <input
            type="tel"
            name="customerPhone"
            value={formData.customerPhone}
            onChange={handleInputChange}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent ${
              errors.customerPhone ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="+44 7123 456789"
          />
          {errors.customerPhone && (
            <p className="mt-1 text-sm text-red-600">{errors.customerPhone}</p>
          )}
        </div>
        
        {/* Email Input (Required) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <EnvelopeIcon className="inline w-4 h-4 mr-1" />
            Email <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent ${
              errors.email ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="john@example.com"
            required
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-600">{errors.email}</p>
          )}
        </div>
        
        {/* Date Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <CalendarIcon className="inline w-4 h-4 mr-1" />
            Select Date *
          </label>
          <select
            name="date"
            value={formData.date}
            onChange={handleInputChange}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent ${
              errors.date ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Choose a date</option>
            {getAvailableDates().map(date => (
              <option key={date} value={date}>
                {dayjs(date).format('dddd, MMMM D, YYYY')}
              </option>
            ))}
          </select>
          {errors.date && (
            <p className="mt-1 text-sm text-red-600">{errors.date}</p>
          )}
        </div>
        
        {/* Time Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <ClockIcon className="inline w-4 h-4 mr-1" />
            Select Time *
          </label>
          {loadingSlots ? (
            <div className="text-center py-4">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500"></div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {availableSlots.length > 0 ? (
                availableSlots.map(slot => (
                  <label key={slot} className="cursor-pointer">
                    <input
                      type="radio"
                      name="startTime"
                      value={slot}
                      checked={formData.startTime === slot}
                      onChange={handleInputChange}
                      className="sr-only peer"
                    />
                    <div className="text-center py-2 px-3 border rounded-lg peer-checked:bg-yellow-500 peer-checked:text-white peer-checked:border-yellow-500 hover:border-gray-400 transition-colors">
                      {slot}
                    </div>
                  </label>
                ))
              ) : formData.date ? (
                <p className="col-span-3 text-gray-500 text-center py-4">
                  No available slots for this date
                </p>
              ) : (
                <p className="col-span-3 text-gray-500 text-center py-4">
                  Please select a date first
                </p>
              )}
            </div>
          )}
          {errors.startTime && (
            <p className="mt-1 text-sm text-red-600">{errors.startTime}</p>
          )}
        </div>
        
        {/* Fade Style Selection (Only for Adult Full Package and Kids) */}
        {(service.name.toLowerCase().includes('adult full package') || service.name.toLowerCase().includes('kids')) && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Fade Style *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="cursor-pointer">
                <input
                  type="radio"
                  name="fadeStyle"
                  value="taper-fade"
                  checked={formData.fadeStyle === 'taper-fade'}
                  onChange={handleInputChange}
                  className="sr-only peer"
                />
                <div className="text-center py-3 px-4 border-2 rounded-lg peer-checked:border-yellow-500 peer-checked:bg-yellow-50 hover:border-gray-400 transition-all">
                  <div className="font-medium">Taper Fade</div>
                  <div className="text-xs text-gray-500 mt-1">Classic gradual fade</div>
                </div>
              </label>
              <label className="cursor-pointer">
                <input
                  type="radio"
                  name="fadeStyle"
                  value="burst-fade-mohawk"
                  checked={formData.fadeStyle === 'burst-fade-mohawk'}
                  onChange={handleInputChange}
                  className="sr-only peer"
                />
                <div className="text-center py-3 px-4 border-2 rounded-lg peer-checked:border-yellow-500 peer-checked:bg-yellow-50 hover:border-gray-400 transition-all">
                  <div className="font-medium">Burst Fade/Mohawk</div>
                  <div className="text-xs text-gray-500 mt-1">Modern burst style</div>
                </div>
              </label>
              <label className="cursor-pointer">
                <input
                  type="radio"
                  name="fadeStyle"
                  value="skin-fade"
                  checked={formData.fadeStyle === 'skin-fade'}
                  onChange={handleInputChange}
                  className="sr-only peer"
                />
                <div className="text-center py-3 px-4 border-2 rounded-lg peer-checked:border-yellow-500 peer-checked:bg-yellow-50 hover:border-gray-400 transition-all">
                  <div className="font-medium">Skin Fade</div>
                  <div className="text-xs text-gray-500 mt-1">Clean skin fade</div>
                </div>
              </label>
            </div>
            {errors.fadeStyle && (
              <p className="mt-1 text-sm text-red-600">{errors.fadeStyle}</p>
            )}
          </div>
        )}

        {/* Add-on Services */}
        {addOnServices.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Add-on Services (Optional)
            </label>
            <div className="space-y-3">
              {addOnServices.map(addon => (
                <label key={addon._id} className="flex items-start cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={selectedAddOns.includes(addon._id)}
                    onChange={() => handleAddOnToggle(addon._id)}
                    className="mt-1 h-4 w-4 text-yellow-500 rounded border-gray-300 focus:ring-yellow-500"
                  />
                  <div className="ml-3 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900 group-hover:text-yellow-600">
                        {addon.name}
                      </span>
                      <span className="text-yellow-600 font-semibold">+£{addon.price.toFixed(2)}</span>
                    </div>
                    {addon.description && (
                      <p className="text-sm text-gray-500 mt-0.5">{addon.description}</p>
                    )}
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Notes (Optional) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Special Requests (Optional)
          </label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleInputChange}
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            placeholder="Any special requests or notes..."
          />
        </div>
        
        {/* Payment Information */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Information
          </label>
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-gray-900">Card Payment</div>
                <div className="text-sm text-gray-600 mt-1">Secure payment via Stripe</div>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
              <span>Accepted:</span>
              <span>💳 Cards</span>
              <span>🍎 Apple Pay</span>
              <span>🌐 Google Pay</span>
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="flex gap-4 pt-6">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg font-medium hover:bg-gray-300 transition-colors"
          >
            ← Back to Services
          </button>
          <button
            type="submit"
            disabled={loading || loadingSlots}
            className="flex-1 px-6 py-3 bg-yellow-500 text-black rounded-lg font-semibold hover:bg-yellow-600 transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-black mr-2"></div>
                Processing...
              </span>
            ) : (
              'Proceed to Payment'
            )}
          </button>
        </div>
      </form>
      </div>
      
      {/* Modals */}
      <PaymentProcessingModal 
        isOpen={showProcessingModal}
        paymentMethod={paymentMethod}
      />
      
      <PaymentSuccessModal
        isOpen={showSuccessModal}
        onClose={handlePaymentSuccess}
        appointmentDetails={successDetails || {
          serviceName: service.name,
          date: dayjs(formData.date).format('DD MMMM YYYY'),
          time: formData.startTime,
          customerName: formData.customerName,
          totalPrice: service.price,
          depositPaid: 10
        }}
      />
      
      <PaymentFailedModal
        isOpen={showFailedModal}
        onClose={handleCancelBooking}
        onRetry={handleRetryPayment}
        errorMessage={paymentError}
      />
      
      <BookingCancelledModal
        isOpen={showCancelledModal}
        onClose={handleCancelModalClose}
      />
    </div>
  );
};

export default BookingForm;