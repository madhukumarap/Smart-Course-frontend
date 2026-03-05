import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiCheckCircle, FiXCircle, FiSearch } from 'react-icons/fi';
import QRCode from 'react-qr-code';
import toast from 'react-hot-toast';

const VerifyCertificate = () => {
  const { hash } = useParams();
  const navigate = useNavigate();
  const [certificateHash, setCertificateHash] = useState(hash || '');
  const [verificationResult, setVerificationResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (hash) {
      handleVerifyWithHash(hash);
    }
  }, [hash]);

  const handleVerifyWithHash = async (hashToVerify) => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/verifier/verify/${hashToVerify}`);
      setVerificationResult(response.data);
    } catch (error) {
      toast.error('Error verifying certificate');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!certificateHash) return;
    
    navigate(`/verify/${certificateHash}`, { replace: true });
    await handleVerifyWithHash(certificateHash);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Certificate Verification</h1>
            <p className="mt-2 text-sm text-gray-600">
              Enter the certificate hash to verify its authenticity
            </p>
          </div>

          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label htmlFor="hash" className="block text-sm font-medium text-gray-700">
                Certificate Hash
              </label>
              <div className="mt-1 flex rounded-md shadow-sm">
                <input
                  type="text"
                  id="hash"
                  value={certificateHash}
                  onChange={(e) => setCertificateHash(e.target.value)}
                  required
                  className="flex-1 min-w-0 block w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Enter certificate hash"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="ml-3 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  <FiSearch className="mr-2" />
                  Verify
                </button>
              </div>
            </div>
          </form>

          {loading && (
            <div className="mt-6 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          )}

          {verificationResult && !loading && (
            <div className={`mt-6 p-4 rounded-md ${
              verificationResult.isValid ? 'bg-green-50' : 'bg-red-50'
            }`}>
              <div className="flex">
                <div className="flex-shrink-0">
                  {verificationResult.isValid ? (
                    <FiCheckCircle className="h-5 w-5 text-green-400" />
                  ) : (
                    <FiXCircle className="h-5 w-5 text-red-400" />
                  )}
                </div>
                <div className="ml-3">
                  <h3 className={`text-sm font-medium ${
                    verificationResult.isValid ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {verificationResult.isValid ? 'Certificate is valid' : 'Certificate is invalid'}
                  </h3>
                  {verificationResult.certificate && (
                    <div className="mt-2 text-sm text-gray-700">
                      <p><span className="font-medium">Student:</span> {verificationResult.certificate.studentName}</p>
                      <p><span className="font-medium">Course:</span> {verificationResult.certificate.courseName}</p>
                      <p><span className="font-medium">Issue Date:</span> {new Date(verificationResult.certificate.issueDate).toLocaleDateString()}</p>
                      {verificationResult.certificate.grade && (
                        <p><span className="font-medium">Grade:</span> {verificationResult.certificate.grade}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 text-center">
            <button
              onClick={() => navigate('/')}
              className="text-sm text-blue-600 hover:text-blue-500"
            >
              ← Back to Home
            </button>
          </div>
        </div>

        {/* QR Code Scanner Info */}
        <div className="mt-6 text-center text-white">
          <p className="text-sm">
            Scan QR code on certificate for quick verification
          </p>
          <div className="mt-2 flex justify-center">
            <div className="bg-white p-2 rounded-lg inline-block">
              <QRCode value={window.location.href} size={80} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyCertificate;