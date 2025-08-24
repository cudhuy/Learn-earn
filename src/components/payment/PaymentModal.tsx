import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, CreditCard, Lock, CheckCircle, Loader2 } from 'lucide-react';
import { revenueCat } from '../../lib/integrations/revenuecat';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  courseId: string;
  courseTitle: string;
  amount: number;
  onSuccess: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  courseId,
  courseTitle,
  amount,
  onSuccess
}) => {
  const { user } = useAuthStore();
  const [processing, setProcessing] = useState(false);
  const [succeeded, setSucceeded] = useState(false);

  const handlePurchase = async () => {
    if (!user) return;

    setProcessing(true);
    try {
      // Simulate payment processing with RevenueCat
      const result = await revenueCat.purchaseCourse(user.id, courseId, amount);

      if (result.success) {
        // Record payment in database
        await supabase
          .from('payments')
          .insert({
            user_id: user.id,
            course_id: courseId,
            amount,
            currency: 'USD',
            status: 'completed',
            revenue_cat_transaction_id: result.transactionId
          });

        // Enroll user in course
        await supabase
          .from('enrollments')
          .insert({
            user_id: user.id,
            course_id: courseId,
            progress: 0
          });

        setSucceeded(true);
        toast.success('Payment successful! You are now enrolled in the course.');
        
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 2000);
      } else {
        throw new Error('Payment failed');
      }
    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (!isOpen) return null;

  if (succeeded) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-lg p-8 max-w-md w-full text-center"
        >
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Payment Successful!</h3>
          <p className="text-gray-600">You are now enrolled in {courseTitle}</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-lg p-6 max-w-md w-full"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Complete Purchase</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">Course</span>
              <span className="font-medium">{courseTitle}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Total</span>
              <span className="text-xl font-bold text-gray-900">${amount.toFixed(2)}</span>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">What you'll get:</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Lifetime access to the course</li>
              <li>• AI-powered tutors and voice assistants</li>
              <li>• Blockchain certificate upon completion</li>
              <li>• Mobile and desktop access</li>
              <li>• Community support</li>
            </ul>
          </div>

          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Lock className="w-4 h-4" />
            <span>Secure payment processing with RevenueCat</span>
          </div>

          <button
            onClick={handlePurchase}
            disabled={processing}
            className="w-full bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {processing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <CreditCard className="w-4 h-4" />
                <span>Purchase for ${amount.toFixed(2)}</span>
              </>
            )}
          </button>

          <p className="text-xs text-gray-500 text-center">
            By purchasing, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </motion.div>
    </div>
  );
};