import React from 'react';
import { motion } from 'framer-motion';
import Modal from './Modal';

interface PaymentProcessingModalProps {
  isOpen: boolean;
  paymentMethod: 'stripe';
}

const PaymentProcessingModal: React.FC<PaymentProcessingModalProps> = ({ 
  isOpen,
  paymentMethod 
}) => {
  return (
    <Modal isOpen={isOpen} onClose={() => {}} closeOnBackdrop={false} showCloseButton={false}>
      <div className="p-8 text-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="inline-flex items-center justify-center w-20 h-20 mb-6"
        >
          <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full" />
        </motion.div>

        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Processing Payment...
        </h2>
        
        <p className="text-gray-600 mb-6">
          Securely processing your card payment
        </p>

        <div className="bg-gray-50 rounded-lg p-4">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 3, ease: "easeInOut" }}
            className="h-2 bg-yellow-500 rounded-full"
          />
        </div>

        <p className="text-sm text-gray-500 mt-4">
          Please do not close this window
        </p>
      </div>
    </Modal>
  );
};

export default PaymentProcessingModal;