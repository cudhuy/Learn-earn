import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Crown, Check, Loader2, CreditCard } from 'lucide-react';
import { revenueCat } from '../../lib/integrations/revenuecat';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface PricingPlan {
  id: string;
  name: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  popular?: boolean;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const { user, setUser } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const plans: PricingPlan[] = [
    {
      id: 'monthly',
      name: 'Premium Monthly',
      price: 9.99,
      interval: 'month',
      features: [
        'Access to all courses',
        'AI tutors & voice assistants',
        'Blockchain certificates',
        'Priority support',
        'Custom domains',
        'Advanced analytics'
      ]
    },
    {
      id: 'yearly',
      name: 'Premium Yearly',
      price: 99.99,
      interval: 'year',
      popular: true,
      features: [
        'Everything in Monthly',
        '2 months free',
        'Exclusive content',
        'Early access to features',
        'Personal success manager',
        'API access'
      ]
    }
  ];

  const handleSubscribe = async (planId: string) => {
    if (!user) {
      toast.error('Please sign in to subscribe');
      return;
    }

    setLoading(true);
    try {
      // Simulate subscription upgrade with RevenueCat
      const result = await revenueCat.upgradeSubscription(user.id, 'premium');

      if (result.success) {
        // Update user subscription in database
        await supabase
          .from('profiles')
          .update({ subscription_tier: 'premium' })
          .eq('id', user.id);

        // Record subscription in database
        await supabase.from('subscriptions').insert({
					user_id: user.id,
					tier: 'premium',
					status: 'active',
					revenue_cat_id: `rc_${Date.now()}`,
					expires_at:
						result.subscription?.expiresAt ??
						new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
				});

        // Update auth store
        setUser({
          ...user,
          subscription_tier: 'premium'
        });

        toast.success('Successfully upgraded to Premium!');
        onSuccess();
      } else {
        throw new Error('Subscription failed');
      }
    } catch (error) {
      console.error('Subscription error:', error);
      toast.error('Subscription failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <Crown className="w-6 h-6 text-purple-600" />
            <h2 className="text-2xl font-bold text-gray-900">Upgrade to Premium</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {plans.map((plan) => (
            <motion.div
              key={plan.id}
              whileHover={{ scale: 1.02 }}
              className={`relative border-2 rounded-lg p-6 ${
                plan.popular
                  ? 'border-purple-500 bg-purple-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-purple-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <div className="text-3xl font-bold text-gray-900">
                  ${plan.price}
                  <span className="text-lg font-normal text-gray-600">
                    /{plan.interval}
                  </span>
                </div>
                {plan.interval === 'year' && (
                  <div className="text-sm text-green-600 font-medium mt-1">
                    Save $20 per year
                  </div>
                )}
              </div>

              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center space-x-2">
                    <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span className="text-sm text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleSubscribe(plan.id)}
                disabled={loading}
                className={`w-full py-3 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2 ${
                  plan.popular
                    ? 'bg-purple-600 text-white hover:bg-purple-700'
                    : 'bg-gray-900 text-white hover:bg-gray-800'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    <span>Subscribe Now</span>
                  </>
                )}
              </motion.button>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm text-gray-600 mb-4">
            All plans include a 7-day free trial. Cancel anytime.
          </p>
          <div className="flex items-center justify-center space-x-4 text-xs text-gray-500">
            <span>Secure payment with RevenueCat</span>
            <span>•</span>
            <span>No hidden fees</span>
            <span>•</span>
            <span>Cancel anytime</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};