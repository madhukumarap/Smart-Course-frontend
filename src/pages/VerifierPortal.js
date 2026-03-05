import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  FiLogOut, FiSearch, FiCheckCircle, FiXCircle, FiClock,
  FiUser, FiMail, FiCalendar, FiAward, FiBookOpen,
  FiShield, FiTrendingUp, FiDownload, FiEye, FiFilter,
  FiRefreshCw, FiCopy, FiExternalLink, FiCheck, FiAlertCircle,
  FiInfo
} from 'react-icons/fi';
import { FaCertificate, FaShieldAlt, FaQrcode, FaHistory } from 'react-icons/fa';
import QRCode from 'react-qr-code';
import toast from 'react-hot-toast';

const VerifierPortal = () => {
  const [certificateHash, setCertificateHash] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [logsLoading, setLogsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('verify');
  const [recentVerifications, setRecentVerifications] = useState([]);
  const [stats, setStats] = useState({
    totalVerifications: 0,
    validToday: 0,
    invalidToday: 0,
    successRate: 0
  });
  const [copySuccess, setCopySuccess] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [scanData, setScanData] = useState('');
  const [selectedLog, setSelectedLog] = useState(null);
  const [showLogDetails, setShowLogDetails] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchLogs();
    fetchStats();
  }, []);

  const fetchLogs = async () => {
    setLogsLoading(true);
    try {
      const response = await axios.get('http://localhost:5000/api/verifier/logs', {
        headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
      });
      console.log('Fetched logs:', response.data); // Debug log
      setLogs(response.data);
      setRecentVerifications(response.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching logs:', error);
      toast.error(error.response?.data?.message || 'Error fetching logs');
    } finally {
      setLogsLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      // Calculate stats from logs
      const today = new Date().toDateString();
      const todayLogs = logs.filter(log => 
        new Date(log.verifiedAt).toDateString() === today
      );
      
      const validToday = todayLogs.filter(log => log.isValid).length;
      const invalidToday = todayLogs.filter(log => !log.isValid).length;
      const totalToday = validToday + invalidToday;
      
      setStats({
        totalVerifications: logs.length,
        validToday,
        invalidToday,
        successRate: totalToday > 0 ? Math.round((validToday / totalToday) * 100) : 0
      });
    } catch (error) {
      console.error('Error calculating stats:', error);
    }
  };

  useEffect(() => {
    if (logs.length > 0) {
      fetchStats();
    }
  }, [logs]);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!certificateHash.trim()) {
      toast.error('Please enter a certificate hash');
      return;
    }

    setLoading(true);
    setVerificationResult(null);

    try {
      const response = await axios.post('http://localhost:5000/api/verifier/verify', 
        { certificateHash: certificateHash.trim() },
        { headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` } }
      );
      
      setVerificationResult(response.data);
      
      if (response.data.isValid) {
        toast.success('Certificate is valid!');
      } else {
        toast.error(response.data.message || 'Certificate is invalid or not found');
      }
      
      // Refresh logs after verification
      await fetchLogs();
    } catch (error) {
      console.error('Verification error:', error);
      toast.error(error.response?.data?.message || 'Error verifying certificate');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickVerify = async (hash) => {
    setCertificateHash(hash);
    const fakeEvent = { preventDefault: () => {} };
    await handleVerify(fakeEvent);
  };

  const handleCopyHash = (hash) => {
    navigator.clipboard.writeText(hash);
    setCopySuccess(true);
    toast.success('Hash copied to clipboard');
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleScanQR = (data) => {
    if (data) {
      setScanData(data);
      setCertificateHash(data);
      handleQuickVerify(data);
      setShowQRScanner(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const viewLogDetails = (log) => {
    setSelectedLog(log);
    setShowLogDetails(true);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const StatCard = ({ icon: Icon, title, value, color, bgColor }) => (
    <div className="rounded-lg p-6 transition-transform hover:scale-105" style={{ backgroundColor: bgColor }}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-800">{value}</p>
        </div>
        <div className="p-3 rounded-full" style={{ backgroundColor: `${color}20`, color: color }}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-lg fixed top-0 left-0 right-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <FaShieldAlt className="text-3xl text-indigo-600" />
              <h1 className="text-xl font-bold text-gray-800">Certificate Verifier Portal</h1>
            </div>
            
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white font-semibold">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-700">{user?.name}</span>
                    <span className="text-xs text-gray-500">Verifier</span>
                  </div>
                </div>
              </div>
              
              <button 
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
              >
                <FiLogOut />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="pt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        {/* Stats Bar */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={FiTrendingUp}
            title="Total Verifications"
            value={stats.totalVerifications}
            color="#4f46e5"
            bgColor="#eef2ff"
          />
          <StatCard
            icon={FiCheckCircle}
            title="Valid Today"
            value={stats.validToday}
            color="#059669"
            bgColor="#d1fae5"
          />
          <StatCard
            icon={FiXCircle}
            title="Invalid Today"
            value={stats.invalidToday}
            color="#dc2626"
            bgColor="#fee2e2"
          />
          <StatCard
            icon={FiAward}
            title="Success Rate"
            value={`${stats.successRate}%`}
            color="#7c3aed"
            bgColor="#ede9fe"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Verification Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800 flex items-center">
                  <FiSearch className="mr-2 text-indigo-600" />
                  Verify Certificate
                </h2>
                <button 
                  className="px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors flex items-center space-x-2"
                  onClick={() => {
                    setCertificateHash('');
                    setVerificationResult(null);
                  }}
                >
                  <FiRefreshCw />
                  <span>Reset</span>
                </button>
              </div>

              <form onSubmit={handleVerify} className="space-y-6">
                <div>
                  <label htmlFor="hash" className="block text-sm font-medium text-gray-700 mb-2">
                    Certificate Hash
                  </label>
                  <div className="flex items-center space-x-2">
                    <div className="flex-1 relative">
                      <input
                        type="text"
                        id="hash"
                        value={certificateHash}
                        onChange={(e) => setCertificateHash(e.target.value)}
                        placeholder="Enter or paste certificate hash"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent pr-12"
                      />
                      <button
                        type="button"
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                        onClick={async () => {
                          try {
                            const text = await navigator.clipboard.readText();
                            setCertificateHash(text);
                            toast.success('Pasted from clipboard');
                          } catch (err) {
                            toast.error('Unable to read clipboard');
                          }
                        }}
                        title="Paste from clipboard"
                      >
                        <FiCopy />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">
                    Enter the unique hash found on the certificate or scan the QR code
                  </p>
                </div>

                <div className="flex items-center space-x-4">
                  <button 
                    type="submit" 
                    className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Verifying...</span>
                      </>
                    ) : (
                      <>
                        <FiSearch />
                        <span>Verify Certificate</span>
                      </>
                    )}
                  </button>
                  
                  <button 
                    type="button" 
                    className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2"
                    onClick={() => setShowQRScanner(!showQRScanner)}
                  >
                    <FaQrcode />
                    <span>Scan QR</span>
                  </button>
                </div>
              </form>

              {/* QR Scanner Panel */}
              {showQRScanner && (
                <div className="mt-6 p-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Scan QR Code</h3>
                  <div className="relative">
                    <div className="bg-white p-8 rounded-lg flex flex-col items-center">
                      <FaQrcode className="text-6xl text-gray-400 mb-4" />
                      <p className="text-gray-600 mb-4">Position QR code within frame</p>
                      <div className="w-48 h-48 border-4 border-indigo-600 rounded-lg relative">
                        <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-indigo-600"></div>
                        <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-indigo-600"></div>
                        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-indigo-600"></div>
                        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-indigo-600"></div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center space-x-2">
                    <input
                      type="text"
                      placeholder="Or enter scanned code"
                      value={scanData}
                      onChange={(e) => setScanData(e.target.value)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button 
                      onClick={() => handleScanQR(scanData)}
                      className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      Verify
                    </button>
                  </div>
                </div>
              )}

              {/* Verification Result */}
              {verificationResult && (
                <div className={`mt-6 p-6 rounded-lg ${
                  verificationResult.isValid ? 'bg-green-50 border-2 border-green-200' : 'bg-red-50 border-2 border-red-200'
                }`}>
                  <div className="flex items-center mb-4">
                    {verificationResult.isValid ? (
                      <>
                        <FiCheckCircle className="text-3xl text-green-600 mr-3" />
                        <h3 className="text-xl font-semibold text-green-800">Certificate Verified</h3>
                      </>
                    ) : (
                      <>
                        <FiXCircle className="text-3xl text-red-600 mr-3" />
                        <h3 className="text-xl font-semibold text-red-800">Certificate Invalid</h3>
                      </>
                    )}
                  </div>

                  {verificationResult.certificate ? (
                    <div className="space-y-3">
                      <div className="flex items-center text-gray-700">
                        <FiUser className="mr-3 text-gray-500" />
                        <span>Student: {verificationResult.certificate.studentName}</span>
                      </div>
                      <div className="flex items-center text-gray-700">
                        <FiBookOpen className="mr-3 text-gray-500" />
                        <span>Course: {verificationResult.certificate.courseName}</span>
                      </div>
                      <div className="flex items-center text-gray-700">
                        <FiCalendar className="mr-3 text-gray-500" />
                        <span>Issued: {new Date(verificationResult.certificate.issueDate).toLocaleDateString()}</span>
                      </div>
                      {verificationResult.certificate.grade && (
                        <div className="flex items-center text-gray-700">
                          <FiAward className="mr-3 text-gray-500" />
                          <span>Grade: {verificationResult.certificate.grade}</span>
                        </div>
                      )}
                      <div className="flex items-center text-gray-700">
                        <FiShield className="mr-3 text-gray-500" />
                        <span className="font-mono text-sm break-all flex-1">{certificateHash}</span>
                        <button 
                          className="ml-2 p-2 text-gray-500 hover:text-indigo-600 transition-colors"
                          onClick={() => handleCopyHash(certificateHash)}
                        >
                          <FiCopy />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center text-gray-700">
                      <FiAlertCircle className="mr-3 text-gray-500" />
                      <p>{verificationResult.message || 'No certificate found with this hash'}</p>
                    </div>
                  )}

                  {verificationResult.blockchainVerification && (
                    <div className="mt-4 p-4 bg-white rounded-lg">
                      <h4 className="font-semibold text-gray-700 mb-2">Blockchain Verification</h4>
                      <p className={`text-sm ${verificationResult.blockchainVerification.isValid ? 'text-green-600' : 'text-red-600'}`}>
                        Status: {verificationResult.blockchainVerification.isValid ? 'Valid' : 'Invalid'}
                      </p>
                      {verificationResult.blockchainVerification.mock && (
                        <p className="text-xs text-gray-500 mt-1">
                          (Using database verification only)
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column - History & Info */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              {/* Tabs */}
              <div className="flex border-b border-gray-200">
                <button 
                  className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                    activeTab === 'recent' 
                      ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                  onClick={() => setActiveTab('recent')}
                >
                  <FiClock className="inline mr-2" />
                  Recent
                </button>
                <button 
                  className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                    activeTab === 'history' 
                      ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                  onClick={() => setActiveTab('history')}
                >
                  <FaHistory className="inline mr-2" />
                  History
                </button>
                <button 
                  className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                    activeTab === 'guide' 
                      ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                  onClick={() => setActiveTab('guide')}
                >
                  <FiBookOpen className="inline mr-2" />
                  Guide
                </button>
              </div>

              {/* Panel Content */}
              <div className="p-4 max-h-[600px] overflow-y-auto">
                {activeTab === 'recent' && (
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-4">Recent Verifications</h3>
                    {logsLoading ? (
                      <div className="text-center py-8">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                      </div>
                    ) : recentVerifications.length === 0 ? (
                      <p className="text-center text-gray-500 py-8">No recent verifications</p>
                    ) : (
                      <div className="space-y-3">
                        {recentVerifications.map((log, index) => (
                          <div key={log._id || index} className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                               onClick={() => viewLogDetails(log)}>
                            <div className={`p-2 rounded-full mr-3 ${
                              log.isValid ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                            }`}>
                              {log.isValid ? <FiCheckCircle /> : <FiXCircle />}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-gray-800">
                                  {log.certificateId?.studentName || 'Unknown Student'}
                                </p>
                                <span className="text-xs text-gray-500">
                                  {new Date(log.verifiedAt).toLocaleTimeString()}
                                </span>
                              </div>
                              <p className="text-xs text-gray-600 mt-1">
                                Course: {log.certificateId?.courseName || 'N/A'}
                              </p>
                              <p className="text-xs font-mono text-gray-400 truncate">
                                {log.certificateHash}
                              </p>
                            </div>
                            <button 
                              className="ml-2 p-2 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleQuickVerify(log.certificateHash);
                              }}
                              title="Verify Again"
                            >
                              <FiExternalLink />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'history' && (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-gray-800">Verification History</h3>
                      <button 
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        onClick={fetchLogs}
                        title="Refresh"
                      >
                        <FiRefreshCw />
                      </button>
                    </div>
                    
                    {logsLoading ? (
                      <div className="text-center py-8">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                      </div>
                    ) : logs.length === 0 ? (
                      <p className="text-center text-gray-500 py-8">No verification history</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="text-left text-xs text-gray-500 border-b border-gray-200">
                              <th className="pb-2">Time</th>
                              <th className="pb-2">Student</th>
                              <th className="pb-2">Course</th>
                              <th className="pb-2">Status</th>
                              <th className="pb-2">Action</th>
                            </tr>
                          </thead>
                          <tbody className="text-sm">
                            {logs.map((log, index) => (
                              <tr key={log._id || index} className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                                  onClick={() => viewLogDetails(log)}>
                                <td className="py-2 text-gray-600">
                                  {new Date(log.verifiedAt).toLocaleTimeString()}
                                </td>
                                <td className="py-2 text-gray-800">
                                  {log.certificateId?.studentName || 'N/A'}
                                </td>
                                <td className="py-2 text-gray-600">
                                  {log.certificateId?.courseName?.substring(0, 15) || 'N/A'}
                                  {log.certificateId?.courseName?.length > 15 ? '...' : ''}
                                </td>
                                <td className="py-2">
                                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                                    log.isValid ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                                  }`}>
                                    {log.isValid ? 'Valid' : 'Invalid'}
                                  </span>
                                </td>
                                <td className="py-2">
                                  <button 
                                    className="text-indigo-600 hover:text-indigo-800 text-xs font-medium"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleQuickVerify(log.certificateHash);
                                    }}
                                  >
                                    Verify Again
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'guide' && (
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-4">How to Verify Certificates</h3>
                    
                    <div className="space-y-4">
                      <div className="flex items-start space-x-3">
                        <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-0.5">1</div>
                        <div>
                          <h4 className="font-medium text-gray-800">Get the Certificate Hash</h4>
                          <p className="text-sm text-gray-600">Find the unique hash on the certificate or scan the QR code</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-3">
                        <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-0.5">2</div>
                        <div>
                          <h4 className="font-medium text-gray-800">Enter or Paste the Hash</h4>
                          <p className="text-sm text-gray-600">Type the hash manually or paste it using the paste button</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-3">
                        <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-0.5">3</div>
                        <div>
                          <h4 className="font-medium text-gray-800">Click Verify</h4>
                          <p className="text-sm text-gray-600">The system will check both database and blockchain records</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-3">
                        <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-0.5">4</div>
                        <div>
                          <h4 className="font-medium text-gray-800">Review Results</h4>
                          <p className="text-sm text-gray-600">Green means valid, red means invalid or not found</p>
                        </div>
                      </div>

                      <div className="mt-6 p-4 bg-blue-50 rounded-lg flex items-start space-x-3">
                        <FiShield className="text-blue-600 flex-shrink-0 mt-1" />
                        <div>
                          <h4 className="font-medium text-blue-800">Security Note</h4>
                          <p className="text-sm text-blue-600">All verification attempts are logged for audit purposes</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Log Details Modal */}
      {showLogDetails && selectedLog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800 flex items-center">
                <FaHistory className="text-indigo-600 mr-2" />
                Verification Details
              </h2>
              <button 
                onClick={() => setShowLogDetails(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="p-6">
              <div className={`p-4 rounded-lg mb-6 ${
                selectedLog.isValid ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
              }`}>
                <div className="flex items-center">
                  {selectedLog.isValid ? (
                    <FiCheckCircle className="text-2xl text-green-600 mr-3" />
                  ) : (
                    <FiXCircle className="text-2xl text-red-600 mr-3" />
                  )}
                  <div>
                    <h3 className={`font-semibold ${
                      selectedLog.isValid ? 'text-green-800' : 'text-red-800'
                    }`}>
                      {selectedLog.isValid ? 'Valid Certificate' : 'Invalid Certificate'}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {selectedLog.failureReason || (selectedLog.isValid ? 'Certificate verified successfully' : 'Verification failed')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Verification Time</label>
                  <p className="text-sm font-medium text-gray-800">{formatDate(selectedLog.verifiedAt)}</p>
                </div>
                
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Verifier</label>
                  <p className="text-sm font-medium text-gray-800">{user?.name}</p>
                </div>
                
                {selectedLog.certificateId && (
                  <>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Student Name</label>
                      <p className="text-sm font-medium text-gray-800">{selectedLog.certificateId.studentName}</p>
                    </div>
                    
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Course</label>
                      <p className="text-sm font-medium text-gray-800">{selectedLog.certificateId.courseName}</p>
                    </div>
                    
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Certificate ID</label>
                      <p className="text-sm font-medium text-gray-800">{selectedLog.certificateId.certificateId}</p>
                    </div>
                    
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Issue Date</label>
                      <p className="text-sm font-medium text-gray-800">
                        {new Date(selectedLog.certificateId.issueDate).toLocaleDateString()}
                      </p>
                    </div>
                  </>
                )}
              </div>

              <div className="border-t border-gray-200 pt-4">
                <label className="block text-xs text-gray-500 mb-2">Certificate Hash</label>
                <div className="bg-gray-50 p-3 rounded-lg font-mono text-xs break-all">
                  {selectedLog.certificateHash}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4 mt-4">
                <label className="block text-xs text-gray-500 mb-2">Verification Metadata</label>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">IP Address:</span>
                    <span className="text-gray-800 font-medium">{selectedLog.ipAddress || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Blockchain Verified:</span>
                    <span className={`font-medium ${selectedLog.blockchainVerified ? 'text-green-600' : 'text-gray-500'}`}>
                      {selectedLog.blockchainVerified ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Mock Verification:</span>
                    <span className={`font-medium ${selectedLog.mockVerification ? 'text-yellow-600' : 'text-gray-500'}`}>
                      {selectedLog.mockVerification ? 'Yes' : 'No'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end space-x-3">
              <button 
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                onClick={() => {
                  handleQuickVerify(selectedLog.certificateHash);
                  setShowLogDetails(false);
                }}
              >
                Verify Again
              </button>
              <button 
                className="px-4 py-2 bg-gray-200 text-gray-600 rounded-lg hover:bg-gray-300 transition-colors"
                onClick={() => setShowLogDetails(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VerifierPortal;