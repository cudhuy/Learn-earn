import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Award, 
  Download, 
  Share2, 
  ExternalLink, 
  Shield, 
  Calendar,
  CheckCircle,
  Eye,
  Copy,
  Wallet
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { supabase } from '../lib/supabase';
import { algorand } from '../lib/integrations/algorand';
import { Certificate, Course } from '../types';
import { AlgorandWallet } from '../components/blockchain/AlgorandWallet';
import { CertificateVerifier } from '../components/blockchain/CertificateVerifier';
import toast from 'react-hot-toast';

interface CertificateWithCourse extends Certificate {
  course: Course;
}

export const CertificatesPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const [certificates, setCertificates] = useState<CertificateWithCourse[]>([]);
  const [selectedCertificate, setSelectedCertificate] = useState<CertificateWithCourse | null>(null);
  const [loading, setLoading] = useState(true);
  const [verificationMode, setVerificationMode] = useState(false);
  const [activeTab, setActiveTab] = useState<'certificates' | 'wallet' | 'verify'>('certificates');

  useEffect(() => {
    if (id) {
      // Verification mode - show specific certificate
      setVerificationMode(true);
      verifyCertificate(id);
    } else if (user) {
      // User's certificates
      loadUserCertificates();
    }
  }, [id, user]);

  const loadUserCertificates = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data: userCertificates, error } = await supabase
        .from('certificates')
        .select(`
          *,
          course:courses(
            *,
            creator:profiles!creator_id(*)
          )
        `)
        .eq('user_id', user.id)
        .order('issued_at', { ascending: false });

      if (error) throw error;
      setCertificates(userCertificates || []);
    } catch (error) {
      console.error('Error loading certificates:', error);
      toast.error('Failed to load certificates');
    } finally {
      setLoading(false);
    }
  };

  const verifyCertificate = async (certificateId: string) => {
    setLoading(true);
    try {
      const { data: certificate, error } = await supabase
        .from('certificates')
        .select(`
          *,
          course:courses(
            *,
            creator:profiles!creator_id(*)
          ),
          user:profiles!user_id(*)
        `)
        .eq('id', certificateId)
        .single();

      if (error) throw error;
      setSelectedCertificate(certificate);
    } catch (error) {
      console.error('Error verifying certificate:', error);
      toast.error('Certificate not found or invalid');
    } finally {
      setLoading(false);
    }
  };

  const copyVerificationUrl = (certificate: CertificateWithCourse) => {
    const url = `${window.location.origin}/certificates/verify/${certificate.id}`;
    navigator.clipboard.writeText(url);
    toast.success('Verification URL copied to clipboard!');
  };

  const copyAssetId = (certificate: CertificateWithCourse) => {
    navigator.clipboard.writeText(certificate.nft_id);
    toast.success('Asset ID copied to clipboard!');
  };

  const downloadCertificate = (certificate: CertificateWithCourse) => {
    // In a real app, this would generate and download a PDF certificate
    toast.success('Certificate download started!');
  };

  const shareCertificate = (certificate: CertificateWithCourse) => {
    const shareData = {
      title: `${certificate.course.title} - Certificate of Completion`,
      text: `I've completed the course "${certificate.course.title}" on LearnEarn Hub and earned a blockchain certificate!`,
      url: `${window.location.origin}/certificates/verify/${certificate.id}`
    };

    if (navigator.share) {
      navigator.share(shareData);
    } else {
      // Fallback to copying URL
      copyVerificationUrl(certificate);
    }
  };

  const openInAlgorandExplorer = (certificate: CertificateWithCourse) => {
    window.open(certificate.verification_url, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading certificates...</p>
        </div>
      </div>
    );
  }

  // Verification mode - show single certificate
  if (verificationMode && selectedCertificate) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Certificate Header */}
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-8 text-center">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-10 h-10" />
              </div>
              <h1 className="text-3xl font-bold mb-2">Certificate of Completion</h1>
              <div className="flex items-center justify-center space-x-2 text-green-300">
                <Shield className="w-5 h-5" />
                <span className="font-medium">Algorand Blockchain Verified</span>
              </div>
            </div>

            {/* Certificate Content */}
            <div className="p-8 text-center">
              <div className="max-w-2xl mx-auto">
                <p className="text-lg text-gray-600 mb-4">This certifies that</p>
                
                <h2 className="text-4xl font-bold text-gray-900 mb-4">
                  {selectedCertificate.user?.full_name || 'Certificate Holder'}
                </h2>
                
                <p className="text-lg text-gray-600 mb-4">has successfully completed</p>
                
                <h3 className="text-2xl font-bold text-purple-600 mb-6">
                  {selectedCertificate.course.title}
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="text-sm text-gray-600 mb-1">Instructor</div>
                    <div className="font-semibold">{selectedCertificate.course.creator?.full_name}</div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="text-sm text-gray-600 mb-1">Completed On</div>
                    <div className="font-semibold">
                      {new Date(selectedCertificate.issued_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                {/* Blockchain Verification */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
                  <div className="flex items-center justify-center space-x-2 mb-3">
                    <Shield className="w-5 h-5 text-blue-600" />
                    <h4 className="font-semibold text-blue-900">Algorand Blockchain Verification</h4>
                  </div>
                  <div className="text-sm text-blue-700 space-y-2">
                    <div>
                      <span className="font-medium">Asset ID:</span> {selectedCertificate.nft_id}
                    </div>
                    <div>
                      <span className="font-medium">Transaction:</span> 
                      <span className="font-mono text-xs ml-1 break-all">
                        {selectedCertificate.transaction_id}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium">Blockchain:</span> Algorand
                    </div>
                  </div>
                  <div className="flex justify-center space-x-2 mt-4">
                    <button
                      onClick={() => copyAssetId(selectedCertificate)}
                      className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center space-x-2 text-sm"
                    >
                      <Copy className="w-4 h-4" />
                      <span>Copy Asset ID</span>
                    </button>
                    <a
                      href={selectedCertificate.verification_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 flex items-center space-x-2 text-sm"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>View on Explorer</span>
                    </a>
                  </div>
                </div>

                <div className="text-center">
                  <div className="text-6xl mb-4">🎓</div>
                  <p className="text-sm text-gray-500">
                    This certificate is permanently stored on the Algorand blockchain 
                    and cannot be forged or tampered with.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // User's certificates page
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Blockchain Certificates</h1>
          <p className="text-gray-600 mt-2">
            Your Algorand blockchain-verified certificates and wallet management
          </p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg border border-gray-200 mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'certificates', label: 'My Certificates', icon: Award },
                { id: 'wallet', label: 'Algorand Wallet', icon: Wallet },
                { id: 'verify', label: 'Verify Certificate', icon: Shield }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {/* Certificates Tab */}
            {activeTab === 'certificates' && (
              <div>
                {certificates.length === 0 ? (
                  <div className="text-center py-16">
                    <Award className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No certificates yet</h3>
                    <p className="text-gray-600 mb-6">
                      Complete a course to earn your first blockchain certificate
                    </p>
                    <a
                      href="/courses"
                      className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors"
                    >
                      Browse Courses
                    </a>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {certificates.map((certificate, index) => (
                      <motion.div
                        key={certificate.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300"
                      >
                        {/* Certificate Preview */}
                        <div className="bg-gradient-to-br from-purple-500 to-blue-500 p-6 text-white text-center">
                          <Award className="w-12 h-12 mx-auto mb-3 opacity-80" />
                          <h3 className="font-bold text-lg mb-2">{certificate.course.title}</h3>
                          <div className="flex items-center justify-center space-x-2 text-sm opacity-80">
                            <Shield className="w-4 h-4" />
                            <span>Algorand Verified</span>
                          </div>
                        </div>

                        {/* Certificate Info */}
                        <div className="p-6">
                          <div className="space-y-3 mb-4">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-gray-600">Instructor</span>
                              <span className="font-medium">{certificate.course.creator?.full_name}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-gray-600">Completed</span>
                              <span className="font-medium">
                                {new Date(certificate.issued_at).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-gray-600">Asset ID</span>
                              <span className="font-mono text-xs">{certificate.nft_id.slice(0, 8)}...</span>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => copyVerificationUrl(certificate)}
                              className="bg-purple-600 text-white py-2 px-3 rounded hover:bg-purple-700 transition-colors flex items-center justify-center space-x-1 text-sm"
                            >
                              <Eye className="w-4 h-4" />
                              <span>View</span>
                            </button>
                            
                            <button
                              onClick={() => openInAlgorandExplorer(certificate)}
                              className="bg-blue-600 text-white py-2 px-3 rounded hover:bg-blue-700 transition-colors flex items-center justify-center space-x-1 text-sm"
                            >
                              <ExternalLink className="w-4 h-4" />
                              <span>Explorer</span>
                            </button>
                            
                            <button
                              onClick={() => copyAssetId(certificate)}
                              className="bg-green-600 text-white py-2 px-3 rounded hover:bg-green-700 transition-colors flex items-center justify-center space-x-1 text-sm"
                            >
                              <Copy className="w-4 h-4" />
                              <span>Copy ID</span>
                            </button>
                            
                            <button
                              onClick={() => shareCertificate(certificate)}
                              className="bg-gray-600 text-white py-2 px-3 rounded hover:bg-gray-700 transition-colors flex items-center justify-center space-x-1 text-sm"
                            >
                              <Share2 className="w-4 h-4" />
                              <span>Share</span>
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Wallet Tab */}
            {activeTab === 'wallet' && (
              <AlgorandWallet />
            )}

            {/* Verify Tab */}
            {activeTab === 'verify' && (
              <CertificateVerifier />
            )}
          </div>
        </div>

        {/* Info Section */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start space-x-3">
            <Shield className="w-6 h-6 text-blue-600 mt-1" />
            <div>
              <h3 className="font-semibold text-blue-900 mb-2">Algorand Blockchain Verification</h3>
              <p className="text-blue-700 text-sm">
                All certificates are stored as NFTs on the Algorand blockchain, making them 
                permanently verifiable and tamper-proof. Each certificate has a unique Asset ID 
                that can be verified on the Algorand network. The blockchain provides instant 
                finality and low transaction costs while being environmentally sustainable.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};