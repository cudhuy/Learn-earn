import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Wallet, Copy, ExternalLink, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { algorand } from '../../lib/integrations/algorand';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';

interface AlgorandWalletProps {
  onWalletConnected?: (address: string) => void;
}

export const AlgorandWallet: React.FC<AlgorandWalletProps> = ({ onWalletConnected }) => {
  const { user } = useAuthStore();
  const [walletAddress, setWalletAddress] = useState<string>('');
  const [mnemonic, setMnemonic] = useState<string>('');
  const [showMnemonic, setShowMnemonic] = useState(false);
  const [loading, setLoading] = useState(false);
  const [networkStatus, setNetworkStatus] = useState<any>(null);

  useEffect(() => {
    loadUserWallet();
    checkNetworkStatus();
  }, [user]);

  const loadUserWallet = async () => {
    if (!user) return;

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('algorand_address, algorand_mnemonic')
        .eq('id', user.id)
        .single();

      if (profile?.algorand_address) {
        setWalletAddress(profile.algorand_address);
      }
    } catch (error) {
      console.error('Error loading wallet:', error);
    }
  };

  const checkNetworkStatus = async () => {
    const status = await algorand.getNetworkStatus();
    setNetworkStatus(status);
  };

  const generateWallet = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const newAccount = algorand.generateUserAccount();
      
      // Save to database (encrypted in production)
      const { error } = await supabase
        .from('profiles')
        .update({
          algorand_address: newAccount.address,
          algorand_mnemonic: newAccount.mnemonic // In production, this should be encrypted
        })
        .eq('id', user.id);

      if (error) throw error;

      setWalletAddress(newAccount.address);
      setMnemonic(newAccount.mnemonic);
      setShowMnemonic(true);

      if (onWalletConnected) {
        onWalletConnected(newAccount.address);
      }

      toast.success('Algorand wallet generated successfully!');
    } catch (error) {
      toast.error('Failed to generate wallet');
      console.error('Wallet generation error:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  const openInExplorer = () => {
    const explorerUrl = networkStatus?.network === 'testnet' 
      ? `https://testnet.algoexplorer.io/address/${walletAddress}`
      : `https://algoexplorer.io/address/${walletAddress}`;
    window.open(explorerUrl, '_blank');
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center space-x-2 mb-6">
        <Wallet className="w-6 h-6 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">Algorand Wallet</h3>
        {networkStatus?.success && (
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            networkStatus.network === 'testnet' 
              ? 'bg-yellow-100 text-yellow-800' 
              : 'bg-green-100 text-green-800'
          }`}>
            {networkStatus.network}
          </span>
        )}
      </div>

      {/* Network Status */}
      {networkStatus && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            {networkStatus.success ? (
              <CheckCircle className="w-4 h-4 text-green-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600" />
            )}
            <span className="text-sm font-medium text-blue-900">
              Network Status: {networkStatus.success ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          {networkStatus.success && (
            <div className="text-xs text-blue-700">
              Last Round: {networkStatus.lastRound?.toLocaleString()}
            </div>
          )}
        </div>
      )}

      {!walletAddress ? (
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Wallet className="w-8 h-8 text-blue-600" />
          </div>
          <h4 className="text-lg font-medium text-gray-900 mb-2">
            No Algorand Wallet Connected
          </h4>
          <p className="text-gray-600 mb-6">
            Generate an Algorand wallet to receive your blockchain certificates as NFTs.
          </p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={generateWallet}
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2 mx-auto"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Wallet className="w-4 h-4" />
                <span>Generate Wallet</span>
              </>
            )}
          </motion.button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Wallet Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Wallet Address
            </label>
            <div className="flex items-center space-x-2">
              <div className="flex-1 bg-gray-50 border border-gray-200 rounded-lg p-3 font-mono text-sm">
                {walletAddress}
              </div>
              <button
                onClick={() => copyToClipboard(walletAddress, 'Address')}
                className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
                title="Copy address"
              >
                <Copy className="w-4 h-4" />
              </button>
              <button
                onClick={openInExplorer}
                className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
                title="View in explorer"
              >
                <ExternalLink className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mnemonic Phrase */}
          {showMnemonic && mnemonic && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="border border-yellow-200 bg-yellow-50 rounded-lg p-4"
            >
              <div className="flex items-center space-x-2 mb-3">
                <AlertCircle className="w-5 h-5 text-yellow-600" />
                <span className="font-medium text-yellow-800">
                  Backup Your Wallet
                </span>
              </div>
              <p className="text-sm text-yellow-700 mb-3">
                Save this 25-word mnemonic phrase securely. You'll need it to recover your wallet.
              </p>
              <div className="bg-white border border-yellow-200 rounded p-3 mb-3">
                <div className="grid grid-cols-5 gap-2 text-sm font-mono">
                  {mnemonic.split(' ').map((word, index) => (
                    <span key={index} className="bg-gray-50 px-2 py-1 rounded text-center">
                      {word}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => copyToClipboard(mnemonic, 'Mnemonic phrase')}
                  className="flex-1 bg-yellow-600 text-white py-2 px-4 rounded hover:bg-yellow-700 transition-colors text-sm"
                >
                  Copy Mnemonic
                </button>
                <button
                  onClick={() => setShowMnemonic(false)}
                  className="bg-gray-200 text-gray-800 py-2 px-4 rounded hover:bg-gray-300 transition-colors text-sm"
                >
                  Hide
                </button>
              </div>
            </motion.div>
          )}

          {/* Wallet Actions */}
          <div className="flex space-x-3">
            <button
              onClick={() => setShowMnemonic(!showMnemonic)}
              className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded hover:bg-gray-200 transition-colors text-sm"
            >
              {showMnemonic ? 'Hide' : 'Show'} Mnemonic
            </button>
            <button
              onClick={checkNetworkStatus}
              className="bg-blue-100 text-blue-700 py-2 px-4 rounded hover:bg-blue-200 transition-colors text-sm"
            >
              Refresh Status
            </button>
          </div>
        </div>
      )}

      {/* Information */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2">About Algorand Certificates</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Certificates are minted as unique NFTs on Algorand blockchain</li>
          <li>• Each certificate is permanently verifiable and tamper-proof</li>
          <li>• Low transaction fees and instant finality</li>
          <li>• Environmentally friendly proof-of-stake consensus</li>
        </ul>
      </div>
    </div>
  );
};