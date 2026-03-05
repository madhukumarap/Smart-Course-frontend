import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiMail, FiLock, FiShield } from 'react-icons/fi';
import { FaUserGraduate, FaUserTie } from 'react-icons/fa';
import toast from 'react-hot-toast';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    verifierCode: ''
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validateVerifierCode = (code) => {
    // You can store these codes in environment variables or database
    const validVerifierCodes = ['VERIFIER2024', 'VERIFIER2025', 'ADMINCODE123'];
    return validVerifierCodes.includes(code);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    // Validate verifier code if role is verifier
    if (formData.role === 'verifier') {
      if (!formData.verifierCode) {
        toast.error('Verifier code is required');
        return;
      }
      
      if (!validateVerifierCode(formData.verifierCode)) {
        toast.error('Invalid verifier code');
        return;
      }
    }
    
    setLoading(true);
    
    const userData = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: formData.role
    };

    // Add verifier code to the request if needed for backend validation
    if (formData.role === 'verifier') {
      userData.verifierCode = formData.verifierCode;
    }
    
    const success = await register(userData);
    
    if (success) {
      toast.success('Registration successful!');
      navigate(formData.role === 'verifier' ? '/login' : '/login');
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-lg shadow-xl p-8">
        <div>
          <h2 className="text-center text-3xl font-extrabold text-gray-900">
            Create New Account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Choose your role and fill in your details
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {/* Role Selection */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <button
              type="button"
              onClick={() => setFormData({...formData, role: 'student', verifierCode: ''})}
              className={`p-4 rounded-lg border-2 transition-all ${
                formData.role === 'student' 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <FaUserGraduate className={`mx-auto text-2xl mb-2 ${
                formData.role === 'student' ? 'text-blue-500' : 'text-gray-400'
              }`} />
              <span className={`text-sm font-medium ${
                formData.role === 'student' ? 'text-blue-500' : 'text-gray-500'
              }`}>
                Student
              </span>
            </button>
            
            <button
              type="button"
              onClick={() => setFormData({...formData, role: 'verifier'})}
              className={`p-4 rounded-lg border-2 transition-all ${
                formData.role === 'verifier' 
                  ? 'border-purple-500 bg-purple-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <FiShield className={`mx-auto text-2xl mb-2 ${
                formData.role === 'verifier' ? 'text-purple-500' : 'text-gray-400'
              }`} />
              <span className={`text-sm font-medium ${
                formData.role === 'verifier' ? 'text-purple-500' : 'text-gray-500'
              }`}>
                Verifier
              </span>
            </button>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <FiUser className="absolute top-3 left-3 text-gray-400" />
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="appearance-none rounded-lg relative block w-full pl-10 px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Full Name"
              />
            </div>
            
            <div className="relative">
              <FiMail className="absolute top-3 left-3 text-gray-400" />
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="appearance-none rounded-lg relative block w-full pl-10 px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Email address"
              />
            </div>
            
            <div className="relative">
              <FiLock className="absolute top-3 left-3 text-gray-400" />
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="appearance-none rounded-lg relative block w-full pl-10 px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Password (min. 6 characters)"
              />
            </div>
            
            <div className="relative">
              <FiLock className="absolute top-3 left-3 text-gray-400" />
              <input
                type="password"
                name="confirmPassword"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                className="appearance-none rounded-lg relative block w-full pl-10 px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Confirm Password"
              />
            </div>

            {/* Verifier Code Field - Only shown when verifier role is selected */}
            {formData.role === 'verifier' && (
              <div className="relative">
                <FiShield className="absolute top-3 left-3 text-gray-400" />
                <input
                  type="text"
                  name="verifierCode"
                  required
                  value={formData.verifierCode}
                  onChange={handleChange}
                  className="appearance-none rounded-lg relative block w-full pl-10 px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                  placeholder="Verifier Code (Required)"
                />
              </div>
            )}
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className={`group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white ${
                formData.role === 'verifier' 
                  ? 'bg-purple-600 hover:bg-purple-700' 
                  : 'bg-blue-600 hover:bg-blue-700'
              } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50`}
            >
              {loading ? 'Creating account...' : `Register as ${formData.role === 'verifier' ? 'Verifier' : 'Student'}`}
            </button>
          </div>
          
          <div className="text-center">
            <Link to="/login" className="text-sm text-blue-600 hover:text-blue-500">
              Already have an account? Sign in
            </Link>
          </div>

          {/* Info for verifier registration */}
          {formData.role === 'verifier' && (
            <div className="mt-4 p-3 bg-purple-50 rounded-lg">
              <p className="text-xs text-purple-600">
                <strong>Note:</strong> Verifier accounts require a special code. 
                Please contact the administrator to get your verifier code.
              </p>
              <p className="text-xs text-purple-600 mt-2">
                <strong>Available codes:</strong> VERIFIER2024, VERIFIER2025
              </p>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default Register;