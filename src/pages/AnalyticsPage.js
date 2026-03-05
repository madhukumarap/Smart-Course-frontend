import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  FiTrendingUp, FiDownload, FiRefreshCw,
  FiBarChart2, FiActivity, FiUsers, FiAward,
  FiClock, FiCheckCircle, FiXCircle, FiUserCheck
} from 'react-icons/fi';
import { 
  FaCertificate, FaUserGraduate, FaChartLine
} from 'react-icons/fa';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer
} from 'recharts';
import toast from 'react-hot-toast';

const AnalyticsPage = () => {
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('month');
  const [chartType, setChartType] = useState('line');
  
  // Initialize with default values
  const [realTimeStats, setRealTimeStats] = useState({
    summary: {
      today: {
        newCertificates: 0,
        verifications: 0,
        newStudents: 0,
        activeSessions: 0
      },
      quickStats: {
        averageGrade: 0,
        completionRate: 0,
        retentionRate: 0,
        satisfaction: 4.8
      },
      topPerformer: {
        initials: 'NA',
        name: 'No Data',
        department: 'Not Specified',
        certificates: 0,
        averageGrade: 'N/A',
        achievements: 0
      },
      recentActivities: []
    }
  });
  
  const [analyticsData, setAnalyticsData] = useState({
    statusDistribution: [],
    monthlyTrend: [],
    topCourses: []
  });

  useEffect(() => {
    fetchRealTimeStats();
    fetchAnalyticsData();
    
    // Refresh data every 30 seconds
    const interval = setInterval(() => {
      fetchRealTimeStats();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange]);

  const fetchRealTimeStats = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/admin/realtime-stats', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      
      if (response.data) {
        setRealTimeStats(response.data);
      }
    } catch (error) {
      console.error('Error fetching real-time stats:', error);
    }
  };

  const fetchAnalyticsData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/admin/certificate-analytics?range=${timeRange}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      
      if (response.data) {
        setAnalyticsData(response.data);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast.error('Error fetching analytics data');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchRealTimeStats();
    fetchAnalyticsData();
    toast.success('Data refreshed successfully');
  };

  // Format monthly trend data for charts
  const formatMonthlyTrend = () => {
    if (!analyticsData.monthlyTrend || analyticsData.monthlyTrend.length === 0) {
      return [];
    }
    
    return analyticsData.monthlyTrend.map(item => {
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthName = monthNames[item._id.month - 1] || 'Unknown';
      return {
        month: `${monthName} ${item._id.year}`,
        certificates: item.count || 0
      };
    });
  };

  // Format status distribution data
  const formatStatusData = () => {
    if (!analyticsData.statusDistribution || analyticsData.statusDistribution.length === 0) {
      return [];
    }
    
    return analyticsData.statusDistribution.map(item => ({
      name: item._id || 'Unknown',
      value: item.count || 0
    }));
  };

  const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  const StatCard = ({ icon: Icon, title, value, bgColor }) => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${bgColor || 'bg-indigo-600'}`}>
          <Icon size={24} className="text-white" />
        </div>
      </div>
      <h3 className="text-sm text-gray-500 mb-1">{title}</h3>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  );

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200">
          <p className="text-sm font-semibold text-gray-800 mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value.toLocaleString()}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Loading analytics data...</p>
        </div>
      </div>
    );
  }

  // Safely access data with optional chaining
  const todayStats = realTimeStats?.summary?.today || {};
  const quickStats = realTimeStats?.summary?.quickStats || {};
  const topPerformer = realTimeStats?.summary?.topPerformer || {};
  const recentActivities = realTimeStats?.summary?.recentActivities || [];

  // Calculate total certificates
  const totalCertificates = analyticsData.statusDistribution?.reduce((acc, curr) => acc + (curr.count || 0), 0) || 0;

  // Format average grade to handle NaN
  const avgGrade = quickStats.averageGrade === 'NaN' ? '0.0' : quickStats.averageGrade;

  // Get status data for pie chart
  const statusData = formatStatusData();

  return (
    <div className="space-y-8">
      {/* Header with Refresh */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Analytics Dashboard</h2>
        <button
          onClick={handleRefresh}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <FiRefreshCw size={18} />
          Refresh Data
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <StatCard
          icon={FaCertificate}
          title="Total Certificates"
          value={totalCertificates.toLocaleString()}
          bgColor="bg-indigo-600"
        />
        <StatCard
          icon={FiUserCheck}
          title="Active Students"
          value="1,250" // You might want to get this from another API
          bgColor="bg-emerald-600"
        />
        <StatCard
          icon={FiActivity}
          title="Today's Verifications"
          value={todayStats.verifications?.toLocaleString() || '0'}
          bgColor="bg-blue-600"
        />
        <StatCard
          icon={FiAward}
          title="Avg. Grade"
          value={`${avgGrade}%`}
          bgColor="bg-purple-600"
        />
        <StatCard
          icon={FiClock}
          title="Response Time"
          value="2.4s"
          bgColor="bg-amber-600"
        />
      </div>

      {/* Time Range Selector */}
      <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm">
        <h2 className="text-lg font-semibold text-gray-800">Certificate Analytics</h2>
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            {['week', 'month', 'quarter', 'year'].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all duration-300 ${
                  timeRange === range
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setChartType('line')}
              className={`p-2 rounded-lg ${chartType === 'line' ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-600'}`}
              title="Line Chart"
            >
              <FiTrendingUp size={18} />
            </button>
            <button
              onClick={() => setChartType('bar')}
              className={`p-2 rounded-lg ${chartType === 'bar' ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-600'}`}
              title="Bar Chart"
            >
              <FiBarChart2 size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Certificate Issuance Trend */}
        <div className="bg-white rounded-xl p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">Certificate Issuance Trend</h2>
          <p className="text-sm text-gray-500 mb-6">Monthly certificate issuance</p>
          <div className="h-80">
            {formatMonthlyTrend().length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'line' ? (
                  <LineChart data={formatMonthlyTrend()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="month" stroke="#6B7280" />
                    <YAxis stroke="#6B7280" />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="certificates" 
                      stroke="#4F46E5" 
                      strokeWidth={2}
                      dot={{ fill: '#4F46E5', strokeWidth: 2 }}
                      activeDot={{ r: 6 }}
                      name="Certificates"
                    />
                  </LineChart>
                ) : (
                  <BarChart data={formatMonthlyTrend()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="month" stroke="#6B7280" />
                    <YAxis stroke="#6B7280" />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar dataKey="certificates" fill="#4F46E5" radius={[4, 4, 0, 0]} name="Certificates" />
                  </BarChart>
                )}
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">
                No data available for the selected period
              </div>
            )}
          </div>
        </div>

        {/* Certificate Status Distribution */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">Certificate Status</h2>
          <p className="text-sm text-gray-500 mb-6">Current distribution by status</p>
          <div className="h-64">
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">
                No status data available
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3 mt-4">
            {statusData.length > 0 ? (
              statusData.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                  <span className="text-sm text-gray-600">{item.name}</span>
                  <span className="text-sm font-semibold text-gray-800 ml-auto">{item.value}</span>
                </div>
              ))
            ) : (
              <div className="col-span-2 text-center text-gray-400 text-sm">
                No status data
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top Courses */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Top Courses</h2>
        <p className="text-sm text-gray-500 mb-6">Most popular courses by certificate count</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {analyticsData.topCourses && analyticsData.topCourses.length > 0 ? (
            analyticsData.topCourses.map((course, index) => {
              const maxCount = analyticsData.topCourses[0]?.count || 1;
              return (
                <div key={index} className="flex items-center">
                  <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center font-semibold text-sm mr-3">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-800">{course._id || 'Unknown Course'}</span>
                      <span className="text-sm font-semibold text-indigo-600">{course.count || 0}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-indigo-600 rounded-full h-2 transition-all duration-500"
                        style={{ width: `${((course.count || 0) / maxCount) * 100}%` }}
                      ></div>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-gray-500">Avg Grade</span>
                      <span className="text-xs font-medium text-emerald-600">
                        {course.avgGrade ? `${parseFloat(course.avgGrade).toFixed(1)}%` : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-2 text-center text-gray-400 py-8">
              No course data available
            </div>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Today's Summary */}
        <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl p-6 text-white">
          <h3 className="text-lg font-semibold mb-4">Today's Summary</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-indigo-100">New Certificates</span>
              <span className="font-bold text-xl">{todayStats.newCertificates || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-indigo-100">Verifications</span>
              <span className="font-bold text-xl">{todayStats.verifications || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-indigo-100">New Students</span>
              <span className="font-bold text-xl">{todayStats.newStudents || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-indigo-100">Active Sessions</span>
              <span className="font-bold text-xl">{todayStats.activeSessions || 0}</span>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Stats</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Average Grade</span>
              <span className="text-lg font-semibold text-gray-800">{avgGrade}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Completion Rate</span>
              <span className="text-lg font-semibold text-gray-800">{quickStats.completionRate || 0}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Retention Rate</span>
              <span className="text-lg font-semibold text-gray-800">{quickStats.retentionRate || 0}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Satisfaction</span>
              <span className="text-lg font-semibold text-gray-800">{quickStats.satisfaction || 0}/5</span>
            </div>
          </div>
        </div>

        {/* Top Performer */}
        <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-xl p-6 text-white">
          <h3 className="text-lg font-semibold mb-4">Top Performer</h3>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-emerald-600 text-2xl font-bold">
              {topPerformer.initials || 'NA'}
            </div>
            <div>
              <h4 className="font-bold text-lg">{topPerformer.name || 'No Data'}</h4>
              <p className="text-emerald-100 text-sm">{topPerformer.department || 'Not Specified'}</p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-emerald-100">Certificates</span>
              <span className="font-bold">{topPerformer.certificates || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-emerald-100">Average Grade</span>
              <span className="font-bold">{topPerformer.averageGrade === 'N/A' ? 'N/A' : `${topPerformer.averageGrade}%`}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-emerald-100">Achievements</span>
              <span className="font-bold">{topPerformer.achievements || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Feed */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {recentActivities.length > 0 ? (
            recentActivities.map((activity, index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  activity.type === 'verification' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'
                }`}>
                  {activity.type === 'verification' ? <FiCheckCircle size={16} /> : <FiXCircle size={16} />}
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-800">{activity.message}</p>
                  <div className="flex items-center gap-4 mt-1">
                    <span className="text-xs text-gray-500">By: {activity.verifier || 'Unknown'}</span>
                    <span className="text-xs text-gray-400">
                      {activity.time ? new Date(activity.time).toLocaleString() : ''}
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-gray-400 py-4">
              No recent activity
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;