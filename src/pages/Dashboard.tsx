import React, { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Users, DollarSign, Car, AlertTriangle, TrendingUp, TrendingDown, Calendar, Activity, Award, MapPin } from 'lucide-react';
import Layout from '../components/Layout';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState('USER');
  const [error, setError] = useState(null);
  const { t } = useTranslation();


  useEffect(() => {
    fetchDashboard();
  }, []);

const fetchDashboard = async () => {
  try {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (!token) {
      setError('User not authenticated');
      return;
    }

    console.log('User from localStorage:', user); // Debug
    console.log('User role:', user.role); // Debug

    // Decode JWT to get role if not in localStorage
    let userRole = user.role;
    if (!userRole && token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        console.log('JWT Payload:', payload); // Debug
        // Check authorities array in JWT
        userRole = payload.authorities?.[0] || payload.role;
      } catch (e) {
        console.error('Failed to decode token:', e);
      }
    }

    console.log('Determined role:', userRole); // Debug

    // Determine which endpoint to call based on user role
    const isAdmin = userRole === 'ADMIN' || userRole === 'OWNER';
    
    console.log('Is Admin:', isAdmin); // Debug
    
    // Backend will get userId from JWT token automatically
    const endpoint = isAdmin 
      ? 'http://localhost:8080/api/v1/dashboard/admin'
      : 'http://localhost:8080/api/v1/dashboard/user';

    console.log('Calling endpoint:', endpoint); // Debug

    const response = await fetch(endpoint, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch dashboard data');
    }

    const data = await response.json();
    setDashboardData(data);
    setUserRole(isAdmin ? 'ADMIN' : 'USER');
  } catch (err) {
    setError('Failed to load dashboard');
    console.error(err);
  } finally {
    setLoading(false);
  }
};

  // ==================== SHARED COMPONENTS ====================

  const StatCard = ({ title, value, icon: Icon, color, growth }) => {
    const colorClasses = {
      blue: 'bg-blue-100 text-blue-600',
      green: 'bg-green-100 text-green-600',
      purple: 'bg-purple-100 text-purple-600',
      red: 'bg-red-100 text-red-600',
      emerald: 'bg-emerald-100 text-emerald-600',
      indigo: 'bg-indigo-100 text-indigo-600',
      orange: 'bg-orange-100 text-orange-600',
      pink: 'bg-pink-100 text-pink-600',
      yellow: 'bg-yellow-100 text-yellow-600'
    };

    return (
      <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm text-gray-600 mb-1">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {growth !== undefined && (
              <div className="flex items-center mt-2">
                {growth >= 0 ? (
                  <>
                    <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
                    <span className="text-sm text-green-600">+{growth.toFixed(1)}%</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="w-4 h-4 text-red-600 mr-1" />
                    <span className="text-sm text-red-600">{growth.toFixed(1)}%</span>
                  </>
                )}
                <span className="text-xs text-gray-500 ml-2">vs last month</span>
              </div>
            )}
          </div>
          <div className={`w-12 h-12 rounded-lg ${colorClasses[color]} flex items-center justify-center`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </div>
    );
  };

  const ActivityItem = ({ activity }) => {
    const getActivityIcon = (type) => {
      switch (type) {
        case 'reservation': return Calendar;
        case 'payment': return DollarSign;
        case 'report': return AlertTriangle;
        case 'user': return Users;
        default: return Activity;
      }
    };

    const getActivityColor = (type) => {
      switch (type) {
        case 'reservation': return 'bg-blue-100 text-blue-600';
        case 'payment': return 'bg-green-100 text-green-600';
        case 'report': return 'bg-red-100 text-red-600';
        case 'user': return 'bg-purple-100 text-purple-600';
        default: return 'bg-gray-100 text-gray-600';
      }
    };

    const Icon = getActivityIcon(activity.type);
    const colorClass = getActivityColor(activity.type);

    return (
      <div className="flex items-start p-3 hover:bg-gray-50 rounded-lg transition">
        <div className={`w-10 h-10 rounded-full ${colorClass} flex items-center justify-center mr-3 flex-shrink-0`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900">{activity.message}</p>
          <p className="text-xs text-gray-500 mt-1">
            {activity.userName || activity.userEmail} • {new Date(activity.timestamp).toLocaleString()}
          </p>
          {activity.amount && (
            <p className="text-sm font-semibold text-green-600 mt-1">${activity.amount.toFixed(2)}</p>
          )}
        </div>
        {activity.status && (
          <StatusBadge status={activity.status} />
        )}
      </div>
    );
  };

  const ReservationCard = ({ reservation }) => {
    const startDate = new Date(reservation.startTime);
    const endDate = new Date(reservation.endTime);

    return (
      <div className="border-2 border-blue-200 rounded-lg p-4 bg-blue-50 hover:shadow-md transition">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900">{reservation.parkingName}</h4>
            <p className="text-sm text-gray-600 mt-1">{reservation.parkingAddress}</p>
          </div>
          <Car className="w-6 h-6 text-blue-600" />
        </div>
        
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Start:</span>
            <span className="font-medium">{startDate.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">End:</span>
            <span className="font-medium">{endDate.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Vehicle:</span>
            <span className="font-medium">{reservation.vehiclePlate}</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t">
            <span className="font-semibold text-lg text-gray-900">${reservation.totalPrice?.toFixed(2)}</span>
            {reservation.canCancel && (
              <button className="text-xs text-red-600 hover:text-red-700 font-medium">
                Cancel
              </button>
            )}
          </div>
        </div>
        
        {reservation.hoursUntilStart < 24 && reservation.hoursUntilStart > 0 && (
          <div className="mt-3 bg-yellow-100 text-yellow-800 text-xs px-3 py-2 rounded-lg flex items-center">
            <AlertTriangle className="w-4 h-4 mr-2" />
            <span>Starts in {reservation.hoursUntilStart} hours</span>
          </div>
        )}
      </div>
    );
  };

  const StatusBadge = ({ status }) => {
    const statusConfig = {
      CONFIRMED: { color: 'bg-green-100 text-green-700', label: 'Confirmed' },
      COMPLETED: { color: 'bg-blue-100 text-blue-700', label: 'Completed' },
      CANCELLED: { color: 'bg-red-100 text-red-700', label: 'Cancelled' },
      PENDING: { color: 'bg-yellow-100 text-yellow-700', label: 'Pending' },
      ACTIVE: { color: 'bg-purple-100 text-purple-700', label: 'Active' }
    };

    const config = statusConfig[status] || { color: 'bg-gray-100 text-gray-700', label: status };

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.color}`}>
        {config.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <AlertTriangle className="w-8 h-8 text-red-600 mb-2" />
          <p className="text-red-800 font-medium">{error}</p>
          <button 
            onClick={fetchDashboard}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return userRole === 'ADMIN' ? (
    <AdminDashboard data={dashboardData} />
  ) : (
    <UserDashboard data={dashboardData} />
  );
};

// ==================== ADMIN DASHBOARD ====================
const AdminDashboard = ({ data }) => {
  const stats = data.stats;
  const { t } = useTranslation();
  const navigate = useNavigate(); 
  const [canCreateStore, setCanCreateStore] = useState(false);
  const [checkingStore, setCheckingStore] = useState(true);

// ✅ ADD THIS useEffect (place it after the state declarations)
  useEffect(() => {
    const checkCanCreateStore = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:8080/api/v1/stores/can-create', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          setCanCreateStore(data.canCreate);
        }
      } catch (error) {
        console.error('Failed to check store creation permission:', error);
      } finally {
        setCheckingStore(false);
      }
    };
    
    checkCanCreateStore();
  }, []);

  const statCards = [
    { title: 'Total Users', value: stats.totalUsers, icon: Users, color: 'blue', growth: stats.userGrowth },
    { title: 'Total Parkings', value: stats.totalParkings, icon: MapPin, color: 'green' },
    { title: 'Active Reservations', value: stats.activeReservations, icon: Car, color: 'purple' },
    { title: 'Pending Reports', value: stats.pendingReports, icon: AlertTriangle, color: 'red' },
    { title: 'Today Revenue', value: `$${stats.todayRevenue?.toFixed(2)}`, icon: DollarSign, color: 'emerald' },
    { title: 'Monthly Revenue', value: `$${stats.monthlyRevenue?.toFixed(2)}`, icon: DollarSign, color: 'indigo', growth: stats.revenueGrowth },
    { title: 'Occupancy Rate', value: `${stats.occupancyRate?.toFixed(1)}%`, icon: Activity, color: 'orange' },
    { title: 'Total Reservations', value: stats.totalReservations, icon: Calendar, color: 'pink' }
  ];

  const ActivityItem = ({ activity }) => {
    const getActivityIcon = (type) => {
      switch (type) {
        case 'reservation': return Calendar;
        case 'report': return AlertTriangle;
        default: return Activity;
      }
    };

    const getActivityColor = (type) => {
      switch (type) {
        case 'reservation': return 'bg-blue-100 text-blue-600';
        case 'report': return 'bg-red-100 text-red-600';
        default: return 'bg-gray-100 text-gray-600';
      }
    };

    const Icon = getActivityIcon(activity.type);
    const colorClass = getActivityColor(activity.type);

    return (
      <div className="flex items-start p-3 hover:bg-gray-50 rounded-lg transition">
        <div className={`w-10 h-10 rounded-full ${colorClass} flex items-center justify-center mr-3 flex-shrink-0`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900">{activity.message}</p>
          <p className="text-xs text-gray-500 mt-1">
            {activity.userName || activity.userEmail} • {new Date(activity.timestamp).toLocaleString()}
          </p>
          {activity.amount && activity.amount > 0 && (
            <p className="text-sm font-semibold text-green-600 mt-1">${activity.amount.toFixed(2)}</p>
          )}
        </div>
        {activity.status && (
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
            activity.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
          }`}>
            {activity.status}
          </span>
        )}
      </div>
    );
  };

  return (
    <Layout>
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">{t('adminDashboard')}</h1>
          <p className="text-gray-600 mt-2">Welcome back! Here's what's happening with your parking system.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <div key={index} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  {stat.growth !== undefined && (
                    <div className="flex items-center mt-2">
                      {stat.growth >= 0 ? (
                        <>
                          <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
                          <span className="text-sm text-green-600">+{stat.growth.toFixed(1)}%</span>
                        </>
                      ) : (
                        <>
                          <TrendingDown className="w-4 h-4 text-red-600 mr-1" />
                          <span className="text-sm text-red-600">{stat.growth.toFixed(1)}%</span>
                        </>
                      )}
                      <span className="text-xs text-gray-500 ml-2">vs last month</span>
                    </div>
                  )}
                </div>
                <div className={`w-12 h-12 rounded-lg bg-${stat.color}-100 text-${stat.color}-600 flex items-center justify-center`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
           {canCreateStore ? (
            <button 
              onClick={() => navigate('/owner/add-parking')}
              className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all"
            >
              <Car className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-gray-700">Add Store</span>
            </button>
          ) : (
            <div className="flex items-center space-x-3 p-4 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed opacity-60">
              <Car className="h-5 w-5 text-gray-400" />
              <div>
                <span className="font-medium text-gray-500">Add Store</span>
                <p className="text-xs text-gray-400 mt-1">You already have a store</p>
              </div>
            </div>
          )}
            <button 
              onClick={() => navigate('/admin/parkings')}
              className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:border-teal-300 hover:bg-teal-50 transition-all"
            >
              <Car className="h-5 w-5 text-teal-600" />
              <span className="font-medium text-gray-700">All Parkings</span>
            </button>
            <button 
              onClick={() => navigate('/admin/reports')}
              className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:border-red-300 hover:bg-red-50 transition-all"
            >
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <span className="font-medium text-gray-700">View Reports</span>
            </button>
          
               
          
          </div>
        </div>
        

        

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Revenue Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Trend (30 Days)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data.revenueChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} name="Revenue ($)" />
                <Line type="monotone" dataKey="reservations" stroke="#10b981" strokeWidth={2} name="Reservations" />
                <Line type="monotone" dataKey="newUsers" stroke="#f59e0b" strokeWidth={2} name="New Users" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Top Parkings */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performing Parkings</h3>
            <div className="space-y-4">
              {data.topParkings && data.topParkings.length > 0 ? (
                data.topParkings.map((parking, index) => (
                  <div key={parking.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold mr-3">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{parking.name}</p>
                        <p className="text-sm text-gray-500">{parking.totalReservations} reservations</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600">${parking.totalRevenue?.toFixed(2)}</p>
                      {parking.averageRating > 0 && (
                        <p className="text-sm text-gray-500">⭐ {parking.averageRating?.toFixed(1)}</p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 py-4">No parking data available</p>
              )}
            </div>
          </div>
        </div>

        {/* Recent Activity and Pending Reports */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activity */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {data.recentActivities && data.recentActivities.length > 0 ? (
                data.recentActivities.map((activity) => (
                  <ActivityItem key={activity.id} activity={activity} />
                ))
              ) : (
                <p className="text-center text-gray-500 py-8">No recent activities</p>
              )}
            </div>
          </div>

          {/* Pending Reports */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Pending Reports</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {data.pendingReports && data.pendingReports.length > 0 ? (
                data.pendingReports.map((report) => (
                  <div key={report.id} className="border border-red-200 rounded-lg p-3 bg-red-50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{report.parkingName}</p>
                        <p className="text-sm text-gray-600 mt-1">{report.description}</p>
                        <p className="text-xs text-gray-500 mt-2">
                          By: {report.reporterEmail} • {new Date(report.reportDate).toLocaleDateString()}
                        </p>
                      </div>
                      <AlertTriangle className="w-5 h-5 text-red-600 ml-2" />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 py-8">No pending reports</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
    </Layout>
  );
};

// ==================== USER DASHBOARD ====================
const UserDashboard = ({ data }) => {
  const stats = data.stats;
  const navigate = useNavigate(); // ✅ Add this import at top


  const userStats = [
    { title: 'Total Reservations', value: stats.totalReservations, icon: Calendar, color: 'blue' },
    { title: 'Active Bookings', value: stats.activeReservations, icon: Activity, color: 'green' },
    { title: 'Completed', value: stats.completedReservations, icon: Car, color: 'purple' },
    { title: 'Total Spent', value: `$${stats.totalSpent?.toFixed(2)}`, icon: DollarSign, color: 'emerald' },
    { title: 'This Month', value: `$${stats.monthlySpent?.toFixed(2)}`, icon: DollarSign, color: 'indigo' },
    { title: 'Loyalty Points', value: stats.loyaltyPoints, icon: Award, color: 'yellow' }
  ];

  const ReservationCard = ({ reservation }) => {
    const startDate = new Date(reservation.startTime);
    const endDate = new Date(reservation.endTime);

    return (
      <div className="border-2 border-blue-200 rounded-lg p-4 bg-blue-50 hover:shadow-md transition">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900">{reservation.parkingName}</h4>
            <p className="text-sm text-gray-600 mt-1">{reservation.parkingAddress}</p>
          </div>
          <Car className="w-6 h-6 text-blue-600" />
        </div>
        
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Start:</span>
            <span className="font-medium">{startDate.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">End:</span>
            <span className="font-medium">{endDate.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Vehicle:</span>
            <span className="font-medium">{reservation.vehiclePlate}</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t">
            <span className="font-semibold text-lg text-gray-900">${reservation.totalPrice?.toFixed(2)}</span>
            {reservation.canCancel && (
              <button className="text-xs text-red-600 hover:text-red-700 font-medium">
                Cancel
              </button>
            )}
          </div>
        </div>
        
        {reservation.hoursUntilStart < 24 && reservation.hoursUntilStart > 0 && (
          <div className="mt-3 bg-yellow-100 text-yellow-800 text-xs px-3 py-2 rounded-lg flex items-center">
            <AlertTriangle className="w-4 h-4 mr-2" />
            <span>Starts in {reservation.hoursUntilStart} hours</span>
          </div>
        )}
      </div>
    
    );
  };

  const StatusBadge = ({ status }) => {
    const statusConfig = {
      CONFIRMED: { color: 'bg-green-100 text-green-700', label: 'Confirmed' },
      COMPLETED: { color: 'bg-blue-100 text-blue-700', label: 'Completed' },
      CANCELLED: { color: 'bg-red-100 text-red-700', label: 'Cancelled' },
      PENDING: { color: 'bg-yellow-100 text-yellow-700', label: 'Pending' },
      ACTIVE: { color: 'bg-purple-100 text-purple-700', label: 'Active' }
    };

    const config = statusConfig[status] || { color: 'bg-gray-100 text-gray-700', label: status };

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.color}`}>
        {config.label}
      </span>
    );
  };

  return (
    <Layout>
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage your parking reservations and view your activity.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {userStats.map((stat, index) => (
            <div key={index} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-lg bg-${stat.color}-100 text-${stat.color}-600 flex items-center justify-center`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button 
              onClick={() => navigate('/map')}
              className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all"
            >
              <MapPin className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-gray-700">Find Parking</span>
            </button>
            <button 
              onClick={() => navigate('/reservations')}
              className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:border-teal-300 hover:bg-teal-50 transition-all"
            >
              <Calendar className="h-5 w-5 text-teal-600" />
              <span className="font-medium text-gray-700">View Reservations</span>
            </button>
            <button 
              onClick={() => navigate('/report')}
              className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:border-orange-300 hover:bg-orange-50 transition-all"
            >
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              <span className="font-medium text-gray-700">Report Issue</span>
            </button>
          </div>
        </div>


        {/* Upcoming Reservations */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Reservations</h3>
          {data.upcomingReservations && data.upcomingReservations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.upcomingReservations.map((reservation) => (
                <ReservationCard key={reservation.id} reservation={reservation} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-400" />
              <p>No upcoming reservations</p>
            </div>
          )}
        </div>

        {/* Recent Activity and Favorite Parkings */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Reservations */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Reservations</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {data.recentReservations && data.recentReservations.length > 0 ? (
                data.recentReservations.map((reservation) => (
                  <div key={reservation.id} className="border rounded-lg p-3 hover:bg-gray-50 transition">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900">{reservation.parkingName}</p>
                        <p className="text-sm text-gray-600">{reservation.parkingAddress}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(reservation.startTime).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">${reservation.totalPrice?.toFixed(2)}</p>
                        <StatusBadge status={reservation.status} />
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 py-8">No recent reservations</p>
              )}
            </div>
          </div>

          {/* Favorite Parkings */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Favorite Parkings</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {data.favoriteParkings && data.favoriteParkings.length > 0 ? (
                data.favoriteParkings.map((parking) => (
                  <div key={parking.id} className="border rounded-lg p-3 hover:bg-gray-50 transition">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{parking.name}</p>
                        <p className="text-sm text-gray-600">{parking.address}</p>
                        <div className="flex items-center mt-2 text-xs text-gray-500">
                          <MapPin className="w-3 h-3 mr-1" />
                          <span>{parking.totalVisits} visits</span>
                          {parking.rating > 0 && (
                            <>
                              <span className="mx-2">•</span>
                              <span>⭐ {parking.rating?.toFixed(1)}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-green-600">${parking.pricePerHour?.toFixed(2)}/hr</p>
                        {parking.isAvailable ? (
                          <span className="text-xs text-green-600">Available</span>
                        ) : (
                          <span className="text-xs text-red-600">Full</span>
                        )}
                      </div>
                    </div>
                  </div>
                  ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <MapPin className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                  <p>No favorite parkings yet</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Spending Chart */}
        <div className="bg-white rounded-lg shadow p-6 mt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Spending History (Last 6 Months)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.spendingChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
              <Legend />
              <Bar dataKey="spent" fill="#3b82f6" name="Amount Spent ($)" />
              <Bar dataKey="reservations" fill="#10b981" name="Reservations" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
    </Layout>
  );
};

export default Dashboard;