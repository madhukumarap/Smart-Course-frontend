import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  FiLogOut, FiDownload, FiEye, FiShare2, FiMail, FiClock,
  FiCheckCircle, FiXCircle, FiAward, FiBookOpen, FiCalendar,
  FiUser, FiSettings, FiBell, FiSearch, FiFilter, FiGrid,
  FiList, FiStar, FiTrendingUp, FiHome, FiFileText, FiEdit2,
  FiSave, FiLock, FiUnlock, FiKey, FiRefreshCw, FiCamera,
  FiGlobe, FiMoon, FiSun, FiSmartphone, FiMonitor, FiBell as FiBellIcon,
  FiShield, FiMail as FiMailIcon, FiPhone, FiMapPin, FiBriefcase,
  FiGithub, FiLinkedin, FiTwitter, FiDollarSign, FiHeart
} from 'react-icons/fi';
import { 
  FaGraduationCap, FaCertificate, FaQrcode, FaShareAlt, 
  FaChartLine, FaBook, FaTasks, FaUserGraduate,
  FaRegBell, FaRegEnvelope, FaRegUser, FaRegStar
} from 'react-icons/fa';
import QRCode from 'react-qr-code';
import toast from 'react-hot-toast';

const StudentDashboard = () => {
  const [certificates, setCertificates] = useState([]);
  const [selectedCert, setSelectedCert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [activeSidebar, setActiveSidebar] = useState('dashboard');
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    expired: 0,
    recent: 0
  });
  
  // Profile state
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    department: '',
    enrollmentDate: '',
    bio: '',
    github: '',
    linkedin: '',
    twitter: '',
    profilePicture: null
  });
  
  // Password change state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  // Settings state
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    darkMode: false,
    language: 'en',
    timezone: 'UTC',
    twoFactorAuth: false,
    sessionTimeout: '30',
    downloadFormat: 'pdf'
  });
  
  // Progress state
  const [progress, setProgress] = useState({
    completedCourses: 0,
    inProgressCourses: 0,
    totalHours: 0,
    averageGrade: 0,
    achievements: [],
    recentActivities: []
  });
  
  // Applications state
  const [applications, setApplications] = useState([]);

  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCertificates();
    fetchNotifications();
    fetchProfile();
    fetchProgress();
    fetchApplications();
  }, []);

  useEffect(() => {
    calculateStats();
  }, [certificates]);

  const fetchCertificates = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/student/my-certificates', {
        headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
      });
      setCertificates(response.data);
    } catch (error) {
      toast.error('Error fetching certificates');
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/student/notifications', {
        headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
      });
      setNotifications(response.data);
    } catch (error) {
      console.error('Error fetching notifications');
    }
  };

  const fetchProfile = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/student/profile', {
        headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
      });
      setProfileData(response.data);
    } catch (error) {
      console.error('Error fetching profile');
    }
  };

  const fetchProgress = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/student/progress', {
        headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
      });
      setProgress(response.data);
    } catch (error) {
      console.error('Error fetching progress');
    }
  };

  const fetchApplications = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/student/applications', {
        headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
      });
      setApplications(response.data);
    } catch (error) {
      console.error('Error fetching applications');
    }
  };

  const calculateStats = () => {
    const now = new Date();
    const active = certificates.filter(c => !c.isRevoked && (!c.expiryDate || new Date(c.expiryDate) > now));
    const expired = certificates.filter(c => c.expiryDate && new Date(c.expiryDate) <= now);
    const recent = certificates.filter(c => {
      const issueDate = new Date(c.issueDate);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return issueDate >= thirtyDaysAgo;
    });

    setStats({
      total: certificates.length,
      active: active.length,
      expired: expired.length,
      recent: recent.length
    });
  };

    // Update profile
const handleUpdateProfile = async () => {
    try {
        await axios.put('http://localhost:5000/api/student/profile', profileData, {
            headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
        });
        toast.success('Profile updated successfully');
    } catch (error) {
        toast.error(error.response?.data?.message || 'Error updating profile');
    }
};

// Change password
const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
        toast.error('New passwords do not match');
        return;
    }

    try {
        await axios.put('http://localhost:5000/api/student/change-password', {
            currentPassword: passwordData.currentPassword,
            newPassword: passwordData.newPassword,
            confirmPassword: passwordData.confirmPassword
        }, {
            headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
        });
        toast.success('Password changed successfully');
        setPasswordData({
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
        });
    } catch (error) {
        toast.error(error.response?.data?.message || 'Error changing password');
    }
};


  const handleDownload = async (certificateId) => {
    try {
      const response = await axios.get(`http://localhost:5000/api/student/download-certificate/${certificateId}`, {
        headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` },
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `certificate-${certificateId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Certificate downloaded successfully');
    } catch (error) {
      toast.error('Error downloading certificate');
    }
  };

  const handleShare = async (cert) => {
    const shareData = {
      title: `Certificate - ${cert.courseName}`,
      text: `Check out my certificate for ${cert.courseName}`,
      url: `${window.location.origin}/verify/${cert.certificateHash}`
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast.success('Shared successfully');
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      navigator.clipboard.writeText(shareData.url);
      toast.success('Verification link copied to clipboard');
    }
  };

  const handleViewCertificate = (cert) => {
    setSelectedCert(cert);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const filteredCertificates = certificates
    .filter(cert => {
      const matchesSearch = cert.courseName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           cert.certificateId?.toLowerCase().includes(searchTerm.toLowerCase());
      
      if (filterStatus === 'all') return matchesSearch;
      if (filterStatus === 'active') return matchesSearch && !cert.isRevoked;
      if (filterStatus === 'revoked') return matchesSearch && cert.isRevoked;
      if (filterStatus === 'expired') {
        return matchesSearch && cert.expiryDate && new Date(cert.expiryDate) <= new Date();
      }
      return matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'date') return new Date(b.issueDate) - new Date(a.issueDate);
      if (sortBy === 'name') return a.courseName?.localeCompare(b.courseName);
      if (sortBy === 'status') return (a.isRevoked === b.isRevoked) ? 0 : a.isRevoked ? 1 : -1;
      return 0;
    });

  const verificationUrl = (hash) => `${window.location.origin}/verify/${hash}`;

  const StatCard = ({ icon: Icon, title, value, color }) => (
    <div className="bg-white rounded-lg shadow-md p-6 border-l-4 transition-transform hover:scale-105" style={{ borderLeftColor: color }}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm">{title}</p>
          <p className="text-2xl font-bold text-gray-800">{value}</p>
        </div>
        <div className="p-3 rounded-full" style={{ backgroundColor: `${color}20`, color: color }}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch(activeSidebar) {
      case 'dashboard':
        return (
          <>
            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-8 text-white mb-8">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-3xl font-bold mb-2">Welcome back, {user?.name?.split(' ')[0]}!</h2>
                  <p className="text-indigo-100">You have {stats.active} active certificates</p>
                </div>
                <button className="px-6 py-3 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-indigo-50 transition-colors flex items-center space-x-2">
                  <span>Explore Opportunities</span>
                  <FiTrendingUp />
                </button>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                icon={FaCertificate}
                title="Total Certificates"
                value={stats.total}
                color="#4f46e5"
              />
              <StatCard
                icon={FiCheckCircle}
                title="Active"
                value={stats.active}
                color="#059669"
              />
              <StatCard
                icon={FiClock}
                title="Recent (30 days)"
                value={stats.recent}
                color="#2563eb"
              />
              <StatCard
                icon={FiAward}
                title="Achievements"
                value={progress.achievements?.length || 0}
                color="#d97706"
              />
            </div>

            {/* Certificates Section */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-800">My Certificates</h2>
                
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <select 
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="all">All Certificates</option>
                      <option value="active">Active</option>
                      <option value="expired">Expired</option>
                      <option value="revoked">Revoked</option>
                    </select>
                    
                    <select 
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="date">Latest First</option>
                      <option value="name">By Name</option>
                      <option value="status">By Status</option>
                    </select>
                  </div>
                  
                  <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                    <button 
                      className={`p-2 ${viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                      onClick={() => setViewMode('grid')}
                    >
                      <FiGrid />
                    </button>
                    <button 
                      className={`p-2 ${viewMode === 'list' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                      onClick={() => setViewMode('list')}
                    >
                      <FiList />
                    </button>
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className="text-gray-500">Loading your certificates...</p>
                </div>
              ) : filteredCertificates.length === 0 ? (
                <div className="text-center py-12">
                  <FaCertificate className="text-6xl text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">No Certificates Found</h3>
                  <p className="text-gray-500">You haven't received any certificates yet.</p>
                </div>
              ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredCertificates.map((cert) => (
                    <div 
                      key={cert._id} 
                      className={`bg-white border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow ${
                        cert.isRevoked ? 'border-red-200' : 'border-gray-200'
                      }`}
                    >
                      <div className={`p-4 ${cert.isRevoked ? 'bg-red-50' : 'bg-gradient-to-r from-indigo-50 to-purple-50'}`}>
                        <div className="flex justify-between items-start">
                          <div className={`p-2 rounded-lg ${
                            cert.isRevoked ? 'bg-red-100 text-red-600' : 'bg-indigo-100 text-indigo-600'
                          }`}>
                            <FaCertificate className="text-xl" />
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            cert.isRevoked 
                              ? 'bg-red-100 text-red-600' 
                              : 'bg-green-100 text-green-600'
                          }`}>
                            {cert.isRevoked ? 'Revoked' : 'Active'}
                          </span>
                        </div>
                      </div>
                      
                      <div className="p-4">
                        <h3 className="font-semibold text-gray-800 mb-2">{cert.courseName}</h3>
                        <p className="text-xs text-gray-500 mb-3">ID: {cert.certificateId}</p>
                        
                        <div className="flex items-center space-x-3 text-xs text-gray-600 mb-4">
                          <span className="flex items-center">
                            <FiCalendar className="mr-1" />
                            {new Date(cert.issueDate).toLocaleDateString()}
                          </span>
                          {cert.grade && (
                            <span className="flex items-center">
                              <FiStar className="mr-1" />
                              Grade: {cert.grade}
                            </span>
                          )}
                        </div>
                        
                        <div className="flex justify-center mb-4">
                          <QRCode value={verificationUrl(cert.certificateHash)} size={60} />
                        </div>
                      </div>
                      
                      <div className="flex border-t border-gray-200">
                        <button 
                          className="flex-1 py-3 flex items-center justify-center space-x-1 text-sm text-indigo-600 hover:bg-indigo-50 transition-colors"
                          onClick={() => handleViewCertificate(cert)}
                        >
                          <FiEye />
                          <span>View</span>
                        </button>
                        <button 
                          className="flex-1 py-3 flex items-center justify-center space-x-1 text-sm text-green-600 hover:bg-green-50 transition-colors border-l border-gray-200"
                          onClick={() => handleDownload(cert._id)}
                        >
                          <FiDownload />
                          <span>Download</span>
                        </button>
                        <button 
                          className="flex-1 py-3 flex items-center justify-center space-x-1 text-sm text-purple-600 hover:bg-purple-50 transition-colors border-l border-gray-200"
                          onClick={() => handleShare(cert)}
                        >
                          <FiShare2 />
                          <span>Share</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredCertificates.map((cert) => (
                    <div 
                      key={cert._id} 
                      className={`bg-white border rounded-lg p-4 hover:shadow-md transition-shadow ${
                        cert.isRevoked ? 'border-red-200' : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-center">
                        <div className={`p-3 rounded-lg mr-4 ${
                          cert.isRevoked ? 'bg-red-100 text-red-600' : 'bg-indigo-100 text-indigo-600'
                        }`}>
                          <FaCertificate className="text-2xl" />
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold text-gray-800">{cert.courseName}</h4>
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              cert.isRevoked 
                                ? 'bg-red-100 text-red-600' 
                                : 'bg-green-100 text-green-600'
                            }`}>
                              {cert.isRevoked ? 'Revoked' : 'Active'}
                            </span>
                          </div>
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span>ID: {cert.certificateId}</span>
                            <span>Issued: {new Date(cert.issueDate).toLocaleDateString()}</span>
                            {cert.grade && <span>Grade: {cert.grade}</span>}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2 ml-4">
                          <button 
                            onClick={() => handleViewCertificate(cert)}
                            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                            title="View"
                          >
                            <FiEye />
                          </button>
                          <button 
                            onClick={() => handleDownload(cert._id)}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Download"
                          >
                            <FiDownload />
                          </button>
                          <button 
                            onClick={() => handleShare(cert)}
                            className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                            title="Share"
                          >
                            <FiShare2 />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        );

      case 'certificates':
        return (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">All My Certificates</h2>
            <div className="space-y-4">
              {certificates.map((cert) => (
                <div key={cert._id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className={`p-3 rounded-lg ${
                        cert.isRevoked ? 'bg-red-100 text-red-600' : 'bg-indigo-100 text-indigo-600'
                      }`}>
                        <FaCertificate className="text-2xl" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">{cert.courseName}</h3>
                        <p className="text-sm text-gray-600">ID: {cert.certificateId}</p>
                        <p className="text-sm text-gray-600">Issued: {new Date(cert.issueDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        cert.isRevoked ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                      }`}>
                        {cert.isRevoked ? 'Revoked' : 'Active'}
                      </span>
                      <button 
                        onClick={() => handleViewCertificate(cert)}
                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                      >
                        <FiEye />
                      </button>
                      <button 
                        onClick={() => handleDownload(cert._id)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                      >
                        <FiDownload />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'progress':
        return (
          <div className="space-y-6">
            {/* Progress Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
                <FaBook className="text-3xl mb-3 opacity-80" />
                <p className="text-3xl font-bold">{progress.completedCourses}</p>
                <p className="text-sm opacity-90">Completed Courses</p>
              </div>
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
                <FiClock className="text-3xl mb-3 opacity-80" />
                <p className="text-3xl font-bold">{progress.inProgressCourses}</p>
                <p className="text-sm opacity-90">In Progress</p>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
                <FiStar className="text-3xl mb-3 opacity-80" />
                <p className="text-3xl font-bold">{progress.averageGrade}%</p>
                <p className="text-sm opacity-90">Average Grade</p>
              </div>
              <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white">
                <FiAward className="text-3xl mb-3 opacity-80" />
                <p className="text-3xl font-bold">{progress.achievements?.length}</p>
                <p className="text-sm opacity-90">Achievements</p>
              </div>
            </div>

            {/* Achievements */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Achievements & Badges</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {progress.achievements?.map((achievement, index) => (
                  <div key={index} className="text-center p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg">
                    <div className="w-16 h-16 mx-auto bg-gradient-to-br from-yellow-400 to-orange-400 rounded-full flex items-center justify-center mb-2">
                      <FiAward className="text-2xl text-white" />
                    </div>
                    <h4 className="font-semibold text-gray-800">{achievement.title}</h4>
                    <p className="text-xs text-gray-600">{achievement.date}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Recent Activity</h3>
              <div className="space-y-4">
                {progress.recentActivities?.map((activity, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                        <FaCertificate />
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{activity.description}</p>
                        <p className="text-sm text-gray-600">{activity.course}</p>
                      </div>
                    </div>
                    <span className="text-sm text-gray-500">{activity.date}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'applications':
        return (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">My Applications</h2>
            {applications.length === 0 ? (
              <div className="text-center py-12">
                <FaTasks className="text-6xl text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No Applications Yet</h3>
                <p className="text-gray-500">You haven't submitted any applications.</p>
                <button className="mt-4 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
                  Browse Opportunities
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {applications.map((app, index) => (
                  <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`p-3 rounded-lg ${
                          app.status === 'approved' ? 'bg-green-100 text-green-600' :
                          app.status === 'pending' ? 'bg-yellow-100 text-yellow-600' :
                          'bg-red-100 text-red-600'
                        }`}>
                          <FiFileText className="text-2xl" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800">{app.title}</h3>
                          <p className="text-sm text-gray-600">{app.organization}</p>
                          <p className="text-xs text-gray-500">Applied: {new Date(app.appliedDate).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          app.status === 'approved' ? 'bg-green-100 text-green-600' :
                          app.status === 'pending' ? 'bg-yellow-100 text-yellow-600' :
                          'bg-red-100 text-red-600'
                        }`}>
                          {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                        </span>
                        <p className="text-sm text-gray-600 mt-1">Status: {app.status}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'settings':
        return (
          <div className="space-y-6">
            {/* Profile Settings */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                <FiUser className="mr-2 text-indigo-600" />
                Profile Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                  <input
                    type="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                  <input
                    type="tel"
                    value={profileData.phone}
                    onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                  <input
                    type="text"
                    value={profileData.department}
                    onChange={(e) => setProfileData({...profileData, department: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                  <textarea
                    value={profileData.address}
                    onChange={(e) => setProfileData({...profileData, address: e.target.value})}
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                  <textarea
                    value={profileData.bio}
                    onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                    rows="4"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Tell us about yourself..."
                  />
                </div>
              </div>
              
              <div className="mt-6">
                <button 
                  onClick={handleUpdateProfile}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2"
                >
                  <FiSave />
                  <span>Save Changes</span>
                </button>
              </div>
            </div>

            {/* Change Password */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                <FiLock className="mr-2 text-indigo-600" />
                Change Password
              </h3>
              
              <div className="space-y-4 max-w-md">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
                  <input
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                
                <button 
                  onClick={handleChangePassword}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2"
                >
                  <FiKey />
                  <span>Update Password</span>
                </button>
              </div>
            </div>



            {/* Social Links */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                <FiGlobe className="mr-2 text-indigo-600" />
                Social Links
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">GitHub</label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 bg-gray-100 border border-r-0 border-gray-300 rounded-l-lg">
                      <FiGithub />
                    </span>
                    <input
                      type="url"
                      value={profileData.github}
                      onChange={(e) => setProfileData({...profileData, github: e.target.value})}
                      placeholder="https://github.com/username"
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-r-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">LinkedIn</label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 bg-gray-100 border border-r-0 border-gray-300 rounded-l-lg">
                      <FiLinkedin />
                    </span>
                    <input
                      type="url"
                      value={profileData.linkedin}
                      onChange={(e) => setProfileData({...profileData, linkedin: e.target.value})}
                      placeholder="https://linkedin.com/in/username"
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-r-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Twitter</label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 bg-gray-100 border border-r-0 border-gray-300 rounded-l-lg">
                      <FiTwitter />
                    </span>
                    <input
                      type="url"
                      value={profileData.twitter}
                      onChange={(e) => setProfileData({...profileData, twitter: e.target.value})}
                      placeholder="https://twitter.com/username"
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-r-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-white shadow-lg fixed top-0 left-0 right-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <FaGraduationCap className="text-3xl text-indigo-600" />
              <h1 className="text-xl font-bold text-gray-800">Student Portal</h1>
            </div>

            <div className="flex-1 max-w-md mx-8">
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search certificates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="relative">
                <button 
                  className="p-2 rounded-full hover:bg-gray-100 relative"
                  onClick={() => setShowNotifications(!showNotifications)}
                >
                  <FiBell className="text-gray-600 text-xl" />
                  {notifications.length > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                    <div className="p-4 border-b border-gray-200">
                      <h3 className="font-semibold text-gray-800">Notifications</h3>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="text-center text-gray-500 py-4">No new notifications</p>
                      ) : (
                        notifications.map((notif, index) => (
                          <div key={index} className="p-4 hover:bg-gray-50 border-b last:border-b-0">
                            <div className="flex items-start space-x-3">
                              <div className={`p-2 rounded-full ${
                                notif.type === 'certificate' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'
                              }`}>
                                {notif.type === 'certificate' ? <FaCertificate /> : <FiBell />}
                              </div>
                              <div className="flex-1">
                                <p className="text-sm text-gray-800">{notif.message}</p>
                                <span className="text-xs text-gray-500">{notif.time}</span>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="relative">
                <button 
                  className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100"
                  onClick={() => setShowProfile(!showProfile)}
                >
                  <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white font-semibold">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-gray-700">{user?.name?.split(' ')[0]}</span>
                </button>

                {/* Profile Dropdown */}
                {showProfile && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                    <div className="p-4 border-b border-gray-200">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                          {user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-800">{user?.name}</h4>
                          <p className="text-sm text-gray-500">{user?.email}</p>
                        </div>
                      </div>
                    </div>
                    <div className="p-2">
                      <button 
                        onClick={() => {
                          setShowProfile(false);
                          setActiveSidebar('settings');
                        }}
                        className="w-full text-left px-4 py-2 rounded-lg hover:bg-gray-100 flex items-center space-x-2"
                      >
                        <FiUser className="text-gray-500" />
                        <span>My Profile</span>
                      </button>
                      <button 
                        onClick={() => {
                          setShowProfile(false);
                          setActiveSidebar('settings');
                        }}
                        className="w-full text-left px-4 py-2 rounded-lg hover:bg-gray-100 flex items-center space-x-2"
                      >
                        <FiSettings className="text-gray-500" />
                        <span>Settings</span>
                      </button>
                      <button 
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 rounded-lg hover:bg-red-50 text-red-600 flex items-center space-x-2"
                      >
                        <FiLogOut />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-16 flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white shadow-lg fixed left-0 top-16 bottom-0 overflow-y-auto">
          <div className="p-4">
            <nav className="space-y-1">
              <button 
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeSidebar === 'dashboard' 
                    ? 'bg-indigo-50 text-indigo-600' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
                onClick={() => setActiveSidebar('dashboard')}
              >
                <FiHome className="text-xl" />
                <span className="font-medium">Dashboard</span>
              </button>
              
              <button 
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeSidebar === 'certificates' 
                    ? 'bg-indigo-50 text-indigo-600' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
                onClick={() => setActiveSidebar('certificates')}
              >
                <FaCertificate className="text-xl" />
                <span>My Certificates</span>
              </button>
              
              <button 
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeSidebar === 'progress' 
                    ? 'bg-indigo-50 text-indigo-600' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
                onClick={() => setActiveSidebar('progress')}
              >
                <FiTrendingUp className="text-xl" />
                <span>Progress</span>
              </button>
              
              <button 
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeSidebar === 'applications' 
                    ? 'bg-indigo-50 text-indigo-600' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
                onClick={() => setActiveSidebar('applications')}
              >
                <FiFileText className="text-xl" />
                <span>Applications</span>
              </button>
              
              <button 
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeSidebar === 'settings' 
                    ? 'bg-indigo-50 text-indigo-600' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
                onClick={() => setActiveSidebar('settings')}
              >
                <FiSettings className="text-xl" />
                <span>Settings</span>
              </button>
            </nav>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
            <div className="flex items-center space-x-2 text-gray-600">
              <FiUser className="text-gray-400" />
              <span className="text-sm truncate">{user?.name}</span>
            </div>
          </div>
        </aside>

        {/* Main Area */}
        <main className="flex-1 ml-64 p-8">
          {renderContent()}
        </main>
      </div>

      {/* Certificate Details Modal */}
      {selectedCert && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800 flex items-center">
                <FaCertificate className="text-indigo-600 mr-2" />
                Certificate Details
              </h2>
              <button 
                onClick={() => setSelectedCert(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm text-gray-500 mb-1">Certificate ID</label>
                  <p className="font-medium text-gray-800">{selectedCert.certificateId}</p>
                </div>
                
                <div>
                  <label className="block text-sm text-gray-500 mb-1">Student Name</label>
                  <p className="font-medium text-gray-800">{selectedCert.studentName}</p>
                </div>
                
                <div>
                  <label className="block text-sm text-gray-500 mb-1">Course</label>
                  <p className="font-medium text-gray-800">{selectedCert.courseName}</p>
                </div>
                
                <div>
                  <label className="block text-sm text-gray-500 mb-1">Issue Date</label>
                  <p className="font-medium text-gray-800">{new Date(selectedCert.issueDate).toLocaleDateString()}</p>
                </div>
                
                {selectedCert.grade && (
                  <div>
                    <label className="block text-sm text-gray-500 mb-1">Grade</label>
                    <p className="font-medium text-gray-800">{selectedCert.grade}</p>
                  </div>
                )}
                
                {selectedCert.expiryDate && (
                  <div>
                    <label className="block text-sm text-gray-500 mb-1">Expiry Date</label>
                    <p className="font-medium text-gray-800">{new Date(selectedCert.expiryDate).toLocaleDateString()}</p>
                  </div>
                )}
                
                <div className="col-span-2">
                  <label className="block text-sm text-gray-500 mb-1">Status</label>
                  <p>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                      selectedCert.isRevoked 
                        ? 'bg-red-100 text-red-600' 
                        : 'bg-green-100 text-green-600'
                    }`}>
                      {selectedCert.isRevoked ? 'Revoked' : 'Active'}
                    </span>
                  </p>
                </div>
                
                <div className="col-span-2">
                  <label className="block text-sm text-gray-500 mb-1">Certificate Hash</label>
                  <p className="font-mono text-xs bg-gray-100 p-2 rounded break-all">{selectedCert.certificateHash}</p>
                </div>
                
                {selectedCert.blockchainTxHash && (
                  <div className="col-span-2">
                    <label className="block text-sm text-gray-500 mb-1">Blockchain Transaction</label>
                    <p className="font-mono text-xs bg-gray-100 p-2 rounded break-all">{selectedCert.blockchainTxHash}</p>
                  </div>
                )}
              </div>
              
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">Verification QR Code</h3>
                <div className="flex justify-center mb-4">
                  <div className="p-4 bg-white border-2 border-gray-200 rounded-lg">
                    <QRCode value={verificationUrl(selectedCert.certificateHash)} size={200} />
                  </div>
                </div>
                <p className="text-sm text-gray-500 text-center">Scan this QR code to verify certificate authenticity</p>
              </div>
            </div>
            
            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end space-x-3">
              <button 
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2"
                onClick={() => handleDownload(selectedCert._id)}
              >
                <FiDownload />
                <span>Download PDF</span>
              </button>
              <button 
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2"
                onClick={() => handleShare(selectedCert)}
              >
                <FiShare2 />
                <span>Share Certificate</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;