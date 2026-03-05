import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  FiLogOut, FiUsers, FiShield, FiKey, FiSettings,
  FiUserPlus, FiEdit2, FiTrash2, FiEye, FiCheck,
  FiX, FiPlus, FiSave, FiRefreshCw, FiActivity,
  FiBarChart2, FiAward, FiLock, FiUnlock,FiSearch  
} from 'react-icons/fi';
import { 
  FaUserShield, FaUserCog, FaUserTie, FaUserGraduate,
  FaChartBar, FaCog, FaShieldAlt, FaKey
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const SuperAdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [roles, setRoles] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [systemStats, setSystemStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Form states
  const [roleForm, setRoleForm] = useState({
    name: '',
    description: '',
    permissions: [],
    level: 50
  });

  const [adminForm, setAdminForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    department: ''
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchRoles(),
        fetchAdmins(),
        fetchPermissions(),
        fetchSystemStats()
      ]);
    } catch (error) {
      toast.error('Error fetching dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/super-admin/roles', {
        headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
      });
      setRoles(response.data);
    } catch (error) {
      toast.error('Error fetching roles');
    }
  };

  const fetchAdmins = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/super-admin/admins', {
        headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
      });
      setAdmins(response.data);
    } catch (error) {
      toast.error('Error fetching admins');
    }
  };

  const fetchPermissions = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/super-admin/permissions', {
        headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
      });
      setPermissions(response.data);
    } catch (error) {
      toast.error('Error fetching permissions');
    }
  };

  const fetchSystemStats = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/super-admin/stats', {
        headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
      });
      setSystemStats(response.data);
    } catch (error) {
      console.error('Error fetching stats');
    }
  };

  const handleInitializeSystem = async () => {
    if (!window.confirm('This will initialize the system with default roles and permissions. Continue?')) return;
    
    try {
      const response = await axios.post('http://localhost:5000/api/super-admin/initialize', {}, {
        headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
      });
      toast.success(response.data.message);
      fetchDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error initializing system');
    }
  };

  const handleCreateRole = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5000/api/super-admin/roles', roleForm, {
        headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
      });
      toast.success('Role created successfully');
      setShowRoleModal(false);
      setRoleForm({ name: '', description: '', permissions: [], level: 50 });
      fetchRoles();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error creating role');
    }
  };

  const handleUpdateRole = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(`http://localhost:5000/api/super-admin/roles/${editingRole._id}`, roleForm, {
        headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
      });
      toast.success('Role updated successfully');
      setShowRoleModal(false);
      setEditingRole(null);
      setRoleForm({ name: '', description: '', permissions: [], level: 50 });
      fetchRoles();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating role');
    }
  };

  const handleDeleteRole = async (roleId) => {
    if (!window.confirm('Are you sure you want to delete this role?')) return;
    
    try {
      await axios.delete(`http://localhost:5000/api/super-admin/roles/${roleId}`, {
        headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
      });
      toast.success('Role deleted successfully');
      fetchRoles();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error deleting role');
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5000/api/super-admin/admins', adminForm, {
        headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
      });
      toast.success('Admin created successfully');
      setShowAdminModal(false);
      setAdminForm({ name: '', email: '', password: '', phone: '', department: '' });
      fetchAdmins();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error creating admin');
    }
  };

  const handleUpdateAdmin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(`http://localhost:5000/api/super-admin/admins/${editingAdmin._id}`, adminForm, {
        headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
      });
      toast.success('Admin updated successfully');
      setShowAdminModal(false);
      setEditingAdmin(null);
      setAdminForm({ name: '', email: '', password: '', phone: '', department: '' });
      fetchAdmins();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating admin');
    }
  };

  const handleDeleteAdmin = async (adminId) => {
    if (!window.confirm('Are you sure you want to delete this admin?')) return;
    
    try {
      await axios.delete(`http://localhost:5000/api/super-admin/admins/${adminId}`, {
        headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
      });
      toast.success('Admin deleted successfully');
      fetchAdmins();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error deleting admin');
    }
  };

  const handleToggleAdminStatus = async (adminId, currentStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/super-admin/admins/${adminId}`, {
        isActive: !currentStatus
      }, {
        headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
      });
      toast.success(`Admin ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
      fetchAdmins();
    } catch (error) {
      toast.error('Error updating admin status');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const filteredRoles = roles.filter(role =>
    role.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    role.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredAdmins = admins.filter(admin =>
    admin.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const StatCard = ({ icon: Icon, title, value, color, bgColor }) => (
    <div className={`${bgColor} p-6 rounded-xl flex items-center gap-4 transition-transform hover:scale-105 duration-300`}>
      <div className={`${color} bg-white p-3 rounded-lg`}>
        <Icon size={24} />
      </div>
      <div>
        <h3 className="text-sm text-gray-600 mb-1">{title}</h3>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );

  const PermissionCheckbox = ({ permission, selected, onChange }) => (
    <label className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100">
      <input
        type="checkbox"
        checked={selected}
        onChange={(e) => onChange(permission.slug, e.target.checked)}
        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
      />
      <span className="text-sm text-gray-700">{permission.name}</span>
      <span className="text-xs text-gray-400 ml-auto">{permission.module}</span>
    </label>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <nav className="bg-white shadow-lg fixed top-0 left-0 right-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <FaShieldAlt className="text-3xl text-indigo-600" />
              <h1 className="text-xl font-bold text-gray-800">Super Admin Portal</h1>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={handleInitializeSystem}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
              >
                <FiRefreshCw size={16} />
                <span>Initialize System</span>
              </button>

              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <span className="text-gray-700">{user?.name}</span>
              </div>

              <button
                onClick={handleLogout}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <FiLogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="flex border-b border-gray-200">
            {[
              { id: 'dashboard', icon: FiActivity, label: 'Dashboard' },
              { id: 'roles', icon: FiShield, label: 'Roles' },
              { id: 'admins', icon: FaUserTie, label: 'Admins' },
              { id: 'permissions', icon: FiKey, label: 'Permissions' },
              { id: 'settings', icon: FiSettings, label: 'Settings' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-6 py-4 flex items-center justify-center space-x-2 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <tab.icon size={18} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Search Bar */}
        {(activeTab === 'roles' || activeTab === 'admins') && (
          <div className="mb-6">
            <div className="relative">
              <input
                type="text"
                placeholder={`Search ${activeTab}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <FiSearch className="absolute left-3 top-3.5 text-gray-400" />
            </div>
          </div>
        )}

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                icon={FaUserShield}
                title="Total Users"
                value={systemStats.totalUsers || 0}
                color="text-indigo-600"
                bgColor="bg-indigo-50"
              />
              <StatCard
                icon={FiShield}
                title="Total Roles"
                value={systemStats.totalRoles || 0}
                color="text-purple-600"
                bgColor="bg-purple-50"
              />
              <StatCard
                icon={FiKey}
                title="Permissions"
                value={systemStats.totalPermissions || 0}
                color="text-green-600"
                bgColor="bg-green-50"
              />
              <StatCard
                icon={FaUserTie}
                title="Active Admins"
                value={systemStats.activeAdmins || 0}
                color="text-blue-600"
                bgColor="bg-blue-50"
              />
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Users by Role</h2>
              <div className="space-y-4">
                {systemStats.usersByRole?.map((item, index) => (
                  <div key={index} className="flex items-center">
                    <span className="w-32 text-sm text-gray-600">{item.roleName}</span>
                    <div className="flex-1">
                      <div className="flex items-center">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-indigo-600 rounded-full h-2"
                            style={{ width: `${(item.count / systemStats.totalUsers) * 100}%` }}
                          ></div>
                        </div>
                        <span className="ml-4 text-sm font-semibold text-gray-800">{item.count}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Roles Tab */}
        {activeTab === 'roles' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Role Management</h2>
              <button
                onClick={() => {
                  setEditingRole(null);
                  setRoleForm({ name: '', description: '', permissions: [], level: 50 });
                  setShowRoleModal(true);
                }}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2"
              >
                <FiPlus size={18} />
                <span>Create Role</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRoles.map((role) => (
                <div key={role._id} className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                        <FiShield size={20} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">{role.name}</h3>
                        <p className="text-xs text-gray-500">Level {role.level}</p>
                      </div>
                    </div>
                    {role.isSystem && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                        System
                      </span>
                    )}
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-4">{role.description}</p>
                  
                  <div className="mb-4">
                    <h4 className="text-xs font-semibold text-gray-500 mb-2">Permissions</h4>
                    <div className="flex flex-wrap gap-1">
                      {role.permissions?.slice(0, 3).map((perm, idx) => (
                        <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                          {perm.replace(/_/g, ' ')}
                        </span>
                      ))}
                      {role.permissions?.length > 3 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                          +{role.permissions.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => {
                        setEditingRole(role);
                        setRoleForm({
                          name: role.name,
                          description: role.description,
                          permissions: role.permissions,
                          level: role.level
                        });
                        setShowRoleModal(true);
                      }}
                      className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      disabled={role.isSystem}
                    >
                      <FiEdit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDeleteRole(role._id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      disabled={role.isSystem}
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Admins Tab */}
        {activeTab === 'admins' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Admin Management</h2>
              <button
                onClick={() => {
                  setEditingAdmin(null);
                  setAdminForm({ name: '', email: '', password: '', phone: '', department: '' });
                  setShowAdminModal(true);
                }}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2"
              >
                <FiUserPlus size={18} />
                <span>Create Admin</span>
              </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Admin</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Contact</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Department</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Created</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredAdmins.map((admin) => (
                    <tr key={admin._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-semibold">
                            {admin.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{admin.name}</p>
                            <p className="text-xs text-gray-500">{admin.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-600">{admin.phone || 'N/A'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-600">{admin.department || 'N/A'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          admin.isActive
                            ? 'bg-green-100 text-green-600'
                            : 'bg-red-100 text-red-600'
                        }`}>
                          {admin.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-600">
                          {new Date(admin.createdAt).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => {
                              setEditingAdmin(admin);
                              setAdminForm({
                                name: admin.name,
                                email: admin.email,
                                phone: admin.phone || '',
                                department: admin.department || '',
                                password: ''
                              });
                              setShowAdminModal(true);
                            }}
                            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <FiEdit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleToggleAdminStatus(admin._id, admin.isActive)}
                            className={`p-2 rounded-lg transition-colors ${
                              admin.isActive
                                ? 'text-orange-600 hover:bg-orange-50'
                                : 'text-green-600 hover:bg-green-50'
                            }`}
                            title={admin.isActive ? 'Deactivate' : 'Activate'}
                          >
                            {admin.isActive ? <FiLock size={16} /> : <FiUnlock size={16} />}
                          </button>
                          <button
                            onClick={() => handleDeleteAdmin(admin._id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <FiTrash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Permissions Tab */}
        {activeTab === 'permissions' && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Permission Management</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Object.entries(
                permissions.reduce((acc, perm) => {
                  if (!acc[perm.module]) acc[perm.module] = [];
                  acc[perm.module].push(perm);
                  return acc;
                }, {})
              ).map(([module, modulePerms]) => (
                <div key={module} className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-3 capitalize">{module}</h3>
                  <div className="space-y-2">
                    {modulePerms.map((perm) => (
                      <div key={perm._id} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">{perm.name}</span>
                        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">
                          {perm.slug}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">System Settings</h2>
            
            <div className="space-y-6">
              <div className="border-b border-gray-200 pb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Security Settings</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-800">Two-Factor Authentication</p>
                      <p className="text-sm text-gray-500">Require 2FA for all admin accounts</p>
                    </div>
                    <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-indigo-600">
                      <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-6" />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-800">Session Timeout</p>
                      <p className="text-sm text-gray-500">Automatically log out after inactivity</p>
                    </div>
                    <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                      <option>30 minutes</option>
                      <option>1 hour</option>
                      <option>2 hours</option>
                      <option>4 hours</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="border-b border-gray-200 pb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Notification Settings</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-800">Email Notifications</p>
                      <p className="text-sm text-gray-500">Send email alerts for system events</p>
                    </div>
                    <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-indigo-600">
                      <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-6" />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Data Management</h3>
                <div className="space-y-4">
                  <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
                    Backup Database
                  </button>
                  <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors ml-4">
                    Clear Logs
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Role Modal */}
      {showRoleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800">
                {editingRole ? 'Edit Role' : 'Create New Role'}
              </h2>
              <button
                onClick={() => {
                  setShowRoleModal(false);
                  setEditingRole(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <FiX size={24} />
              </button>
            </div>

            <form onSubmit={editingRole ? handleUpdateRole : handleCreateRole} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Role Name</label>
                  <input
                    type="text"
                    value={roleForm.name}
                    onChange={(e) => setRoleForm({...roleForm, name: e.target.value})}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={roleForm.description}
                    onChange={(e) => setRoleForm({...roleForm, description: e.target.value})}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Level (1-100)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={roleForm.level}
                    onChange={(e) => setRoleForm({...roleForm, level: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Permissions</label>
                  <div className="grid grid-cols-2 gap-3 max-h-60 overflow-y-auto p-2 border border-gray-200 rounded-lg">
                    {permissions.map((permission) => (
                      <PermissionCheckbox
                        key={permission._id}
                        permission={permission}
                        selected={roleForm.permissions.includes(permission.slug)}
                        onChange={(slug, checked) => {
                          if (checked) {
                            setRoleForm({
                              ...roleForm,
                              permissions: [...roleForm.permissions, slug]
                            });
                          } else {
                            setRoleForm({
                              ...roleForm,
                              permissions: roleForm.permissions.filter(p => p !== slug)
                            });
                          }
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowRoleModal(false);
                    setEditingRole(null);
                  }}
                  className="px-4 py-2 bg-gray-200 text-gray-600 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2"
                >
                  <FiSave size={16} />
                  <span>{editingRole ? 'Update' : 'Create'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800">
                {editingAdmin ? 'Edit Admin' : 'Create New Admin'}
              </h2>
              <button
                onClick={() => {
                  setShowAdminModal(false);
                  setEditingAdmin(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <FiX size={24} />
              </button>
            </div>

            <form onSubmit={editingAdmin ? handleUpdateAdmin : handleCreateAdmin} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={adminForm.name}
                    onChange={(e) => setAdminForm({...adminForm, name: e.target.value})}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                  <input
                    type="email"
                    value={adminForm.email}
                    onChange={(e) => setAdminForm({...adminForm, email: e.target.value})}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {!editingAdmin && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                    <input
                      type="password"
                      value={adminForm.password}
                      onChange={(e) => setAdminForm({...adminForm, password: e.target.value})}
                      required={!editingAdmin}
                      minLength="6"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                  <input
                    type="tel"
                    value={adminForm.phone}
                    onChange={(e) => setAdminForm({...adminForm, phone: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                  <input
                    type="text"
                    value={adminForm.department}
                    onChange={(e) => setAdminForm({...adminForm, department: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowAdminModal(false);
                    setEditingAdmin(null);
                  }}
                  className="px-4 py-2 bg-gray-200 text-gray-600 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2"
                >
                  <FiSave size={16} />
                  <span>{editingAdmin ? 'Update' : 'Create'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdminDashboard;