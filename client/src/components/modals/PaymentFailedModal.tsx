import React from 'react';
import { motion } from 'framer-motion';
import { XCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import Modal from './Modal';

interface PaymentFailedModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRetry: () => void;
  errorMessage?: string;
}

const PaymentFailedModal: React.FC<PaymentFailedModalProps> = ({ 
  isOpen, 
  onClose, 
  onRetry,
  errorMessage = "Your payment could not be processed. Please try again." 
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-8 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-6"
        >
          <XCircleIcon className="w-12 h-12 text-red-600" />
        </motion.div>

        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Payment Failed
        </h2>
        
        <p className="text-gray-600 mb-6">
          {errorMessage}
        </p>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-start">
            <ExclamationTriangleIcon className="w-5 h-5 text-red-600 mt-0.5 mr-2 flex-shrink-0" />
            <div className="text-sm text-red-800 text-left">
              <p className="font-semibold mb-1">Common issues:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Insufficient funds</li>
                <li>Card details entered incorrectly</li>
                <li>Card expired or blocked</li>
                <li>Connection timeout</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={onClose}
            className="flex-1 bg-gray-200 text-gray-800 font-semibold py-3 px-6 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Cancel Booking
          </button>
          <button
            onClick={onRetry}
            className="flex-1 bg-yellow-500 text-black font-semibold py-3 px-6 rounded-lg hover:bg-yellow-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default PaymentFailedModal;