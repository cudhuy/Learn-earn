import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Shield, ExternalLink, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { algorand } from '../../lib/integrations/algorand';

export const CertificateVerifier: React.FC = () => {
  const [assetId, setAssetId] = useState('');
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const verifyCertificate = async () => {
    if (!assetId.trim()) return;

    setLoading(true);
    try {
      const result = await algorand.verifyCertificate(assetId.trim());
      setVerificationResult(result);
    } catch (error) {
      setVerificationResult({
        verified: false,
        error: 'Verification failed'
      });
    } finally {
      setLoading(false);
    }
  };

  const openInExplorer = () => {
    if (verificationResult?.asset?.id) {
      const network = verificationResult.network || 'testnet';
      const explorerUrl = network === 'testnet' 
        ? `https://testnet.algoexplorer.io/asset/${verificationResult.asset.id}`
        : `https://algoexplorer.io/asset/${verificationResult.asset.id}`;
      window.open(explorerUrl, '_blank');
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center space-x-2 mb-6">
        <Shield className="w-6 h-6 text-green-600" />
        <h3 className="text-lg font-semibold text-gray-900">Certificate Verifier</h3>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Asset ID or NFT ID
          </label>
          <div className="flex space-x-2">
            <input
              type="text"
              value={assetId}
              onChange={(e) => setAssetId(e.target.value)}
              placeholder="Enter Algorand Asset ID (e.g., 123456789)"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
              onKeyPress={(e) => e.key === 'Enter' && verifyCertificate()}
            />
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={verifyCertificate}
              disabled={loading || !assetId.trim()}
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center space-x-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              <span>Verify</span>
            </motion.button>
          </div>
        </div>

        {/* Verification Result */}
        {verificationResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`border rounded-lg p-4 ${
              verificationResult.verified 
                ? 'border-green-200 bg-green-50' 
                : 'border-red-200 bg-red-50'
            }`}
          >
            <div className="flex items-center space-x-2 mb-3">
              {verificationResult.verified ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600" />
              )}
              <span className={`font-medium ${
                verificationResult.verified ? 'text-green-800' : 'text-red-800'
              }`}>
                {verificationResult.verified ? 'Certificate Verified' : 'Verification Failed'}
              </span>
            </div>

            {verificationResult.verified && verificationResult.asset ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-green-700">Asset ID:</span>
                    <div className="text-green-600 font-mono">{verificationResult.asset.id}</div>
                  </div>
                  <div>
                    <span className="font-medium text-green-700">Name:</span>
                    <div className="text-green-600">{verificationResult.asset.name}</div>
                  </div>
                  <div>
                    <span className="font-medium text-green-700">Creator:</span>
                    <div className="text-green-600 font-mono text-xs break-all">
                      {verificationResult.asset.creator}
                    </div>
                  </div>
                  <div>
                    <span className="font-medium text-green-700">Total Supply:</span>
                    <div className="text-green-600">{verificationResult.asset.total}</div>
                  </div>
                </div>

                {verificationResult.asset.url && (
                  <div>
                    <span className="font-medium text-green-700">Certificate URL:</span>
                    <div className="text-green-600 text-sm break-all">
                      {verificationResult.asset.url}
                    </div>
                  </div>
                )}

                {verificationResult.asset.metadata && (
                  <div>
                    <span className="font-medium text-green-700">Metadata:</span>
                    <div className="bg-white border border-green-200 rounded p-3 mt-1">
                      <pre className="text-xs text-green-600 whitespace-pre-wrap">
                        {JSON.stringify(verificationResult.asset.metadata, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}

                <div className="flex space-x-2 pt-2">
                  <button
                    onClick={openInExplorer}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors flex items-center space-x-2 text-sm"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>View on Algorand Explorer</span>
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-red-600 text-sm">
                {verificationResult.error || 'Certificate not found or invalid'}
              </p>
            )}
          </motion.div>
        )}

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-900 mb-2">How to Verify</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>1. Enter the Asset ID from your certificate</li>
            <li>2. Click "Verify" to check the blockchain</li>
            <li>3. View detailed certificate information</li>
            <li>4. Confirm authenticity on Algorand Explorer</li>
          </ul>
        </div>
      </div>
    </div>
  );
};