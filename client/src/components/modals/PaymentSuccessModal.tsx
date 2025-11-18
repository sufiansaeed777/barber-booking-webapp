import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircleIcon } from '@heroicons/react/24/outline';
import Modal from './Modal';

interface PaymentSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointmentDetails: {
    serviceName: string;
    date: string;
    time: string;
    customerName: string;
    totalPrice: number;
    depositPaid: number;
  };
}

const PaymentSuccessModal: React.FC<PaymentSuccessModalProps> = ({ 
  isOpen, 
  onClose, 
  appointmentDetails 
}) => {
  const balanceDue = appointmentDetails.totalPrice - appointmentDetails.depositPaid;

  return (
    <Modal isOpen={isOpen} onClose={onClose} closeOnBackdrop={false} showCloseButton={false}>
      <div className="p-8 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6"
        >
          <CheckCircleIcon className="w-12 h-12 text-green-600" />
        </motion.div>

        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Payment Successful!
        </h2>
        
        <p className="text-gray-600 mb-6">
          Your booking has been confirmed. We've sent you a confirmation email with all the details.
        </p>

        <div className="bg-gray-50 rounded-lg p-6 mb-6 text-left">
          <h3 className="font-semibold text-gray-900 mb-3">Appointment Details</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Service:</span>
              <span className="font-medium">{appointmentDetails.serviceName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Date:</span>
              <span className="font-medium">{appointmentDetails.date}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Time:</span>
              <span className="font-medium">{appointmentDetails.time}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Customer:</span>
              <span className="font-medium">{appointmentDetails.customerName}</span>
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Total Price:</span>
              <span className="font-medium">£{appointmentDetails.totalPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-green-600">
              <span>Deposit Paid:</span>
              <span className="font-medium">£{appointmentDetails.depositPaid.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-semibold">
              <span>Balance Due at Shop:</span>
              <span>£{balanceDue.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-yellow-800">
            <strong>Cancellation Policy:</strong> Free cancellation up to 36 hours before your appointment. 
            Late cancellations or no-shows will forfeit the deposit.
          </p>
        </div>

        <button
          onClick={onClose}
          className="w-full bg-yellow-500 text-black font-semibold py-3 px-6 rounded-lg hover:bg-yellow-600 transition-colors"
        >
          Done
        </button>
      </div>
    </Modal>
  );
};

export default PaymentSuccessModal;