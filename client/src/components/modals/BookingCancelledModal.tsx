import React from 'react';
import { motion } from 'framer-motion';
import { XCircleIcon } from '@heroicons/react/24/outline';
import Modal from './Modal';

interface BookingCancelledModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason?: string;
}

const BookingCancelledModal: React.FC<BookingCancelledModalProps> = ({ 
  isOpen, 
  onClose,
  reason = "Your booking has been cancelled." 
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-8 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="inline-flex items-center justify-center w-20 h-20 bg-orange-100 rounded-full mb-6"
        >
          <XCircleIcon className="w-12 h-12 text-orange-600" />
        </motion.div>

        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Booking Cancelled
        </h2>
        
        <p className="text-gray-600 mb-6">
          {reason}
        </p>

        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-700">
            No charges have been made to your payment method. 
            You can make a new booking at any time.
          </p>
        </div>

        <button
          onClick={onClose}
          className="w-full bg-yellow-500 text-black font-semibold py-3 px-6 rounded-lg hover:bg-yellow-600 transition-colors"
        >
          Back to Home
        </button>
      </div>
    </Modal>
  );
};

export default BookingCancelledModal;