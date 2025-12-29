import React, { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { 
  Users, 
  Store, 
  Tag, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Star,
  Package,
  Heart,
  ShoppingBag,
  CheckCircle,
  Clock,
  XCircle
} from 'lucide-react';
import Layout from '../components/Layout';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('User not authenticated');
        return;
      }

      const response = await fetch('http://localhost:8080/api/v1/dashboard/admin', {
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
    } catch (err) {
      setError('Failed to load dashboard');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">{t('loadingDashboard') || 'Loading dashboard...'}</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center">
          <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6 max-w-md">
            <XCircle className="w-8 h-8 text-red-600 mb-2" />
            <p className="text-red-800 font-medium">{error}</p>
            <button 
              onClick={fetchDashboard}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              {t('retry') || 'Retry'}
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return <AdminDashboard data={dashboardData} />;
};

// ==================== ADMIN DASHBOARD ====================
const AdminDashboard = ({ data }) => {
  const stats = data.stats;
  const { t } = useTranslation();
  const navigate = useNavigate();

  const statCards = [
    { 
      title: t('totalPromotions') || 'Total Promotions', 
      value: stats.totalPromotions, 
      icon: Tag, 
      color: 'purple',
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-600'
    },
    { 
      title: t('activePromotions') || 'Active Promotions', 
      value: stats.activePromotions, 
      icon: Activity, 
      color: 'green',
      bgColor: 'bg-green-100',
      textColor: 'text-green-600'
    },
    { 
      title: t('totalFollowers') || 'Total Followers', 
      value: stats.totalFollowers, 
      icon: Heart, 
      color: 'pink',
      bgColor: 'bg-pink-100',
      textColor: 'text-pink-600'
    },
    { 
      title: t('totalReviews') || 'Total Reviews', 
      value: stats.totalReviews, 
      icon: Star, 
      color: 'yellow',
      bgColor: 'bg-yellow-100',
      textColor: 'text-yellow-600'
    },
    { 
      title: t('averageRating') || 'Average Rating', 
      value: stats.averageRating?.toFixed(1), 
      icon: Star, 
      color: 'orange',
      bgColor: 'bg-orange-100',
      textColor: 'text-orange-600'
    },
    { 
      title: t('totalRequests') || 'Total Requests', 
      value: stats.totalPromotionRequests, 
      icon: ShoppingBag, 
      color: 'blue',
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-600'
    },
    { 
      title: t('pendingRequests') || 'Pending Requests', 
      value: stats.pendingRequests, 
      icon: Clock, 
      color: 'amber',
      bgColor: 'bg-amber-100',
      textColor: 'text-amber-600'
    },
    { 
      title: t('redeemedRequests') || 'Redeemed Requests', 
      value: stats.redeemedRequests, 
      icon: CheckCircle, 
      color: 'emerald',
      bgColor: 'bg-emerald-100',
      textColor: 'text-emerald-600'
    }
  ];

  const getActivityIcon = (type) => {
    switch (type) {
      case 'PROMOTION_CREATED':
        return Tag;
      case 'REVIEW_ADDED':
        return Star;
      case 'DEAL_REQUESTED':
        return ShoppingBag;
      default:
        return Activity;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'PROMOTION_CREATED':
        return { bg: 'bg-purple-100', text: 'text-purple-600' };
      case 'REVIEW_ADDED':
        return { bg: 'bg-yellow-100', text: 'text-yellow-600' };
      case 'DEAL_REQUESTED':
        return { bg: 'bg-green-100', text: 'text-green-600' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-600' };
    }
  };

  const ActivityItem = ({ activity }) => {
    const Icon = getActivityIcon(activity.type);
    const colors = getActivityColor(activity.type);

    return (
      <div className="flex items-start p-3 hover:bg-gray-50 rounded-lg transition">
        <div className={`w-10 h-10 rounded-full ${colors.bg} ${colors.text} flex items-center justify-center mr-3 flex-shrink-0`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900">{activity.description}</p>
          <p className="text-xs text-gray-500 mt-1">
            {activity.userName} • {new Date(activity.timestamp).toLocaleString()}
          </p>
        </div>
      </div>
    );
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6 md:mb-8">
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              {t('storeDashboard') || 'Store Dashboard'}
            </h1>
            <p className="text-gray-600 mt-2 text-sm md:text-base">
              {t('welcomeBack') || 'Welcome back! Here\'s what\'s happening with your store.'}
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 mb-6 md:mb-8">
            {statCards.map((stat, index) => (
              <div key={index} className="bg-white rounded-xl shadow-lg p-4 md:p-6 hover:shadow-xl transition border-2 border-purple-100">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-xs md:text-sm text-gray-600 mb-1">{stat.title}</p>
                    <p className="text-xl md:text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <div className={`w-10 h-10 md:w-12 md:h-12 rounded-lg ${stat.bgColor} ${stat.textColor} flex items-center justify-center`}>
                    <stat.icon className="w-5 h-5 md:w-6 md:h-6" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl p-4 md:p-6 shadow-lg border-2 border-purple-100 mb-6 md:mb-8">
            <h2 className="text-lg md:text-xl font-semibold text-gray-900 mb-4">
              {t('quickActions') || 'Quick Actions'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
              <button 
                onClick={() => navigate('/MyPromotions')}
                className="flex items-center space-x-3 p-3 md:p-4 border-2 border-purple-200 rounded-lg hover:border-purple-400 hover:bg-purple-50 transition-all"
              >
                <Tag className="h-5 w-5 text-purple-600 flex-shrink-0" />
                <span className="font-medium text-gray-700 text-sm md:text-base">{t('managePromotions') || 'Manage Promotions'}</span>
              </button>
              <button 
                onClick={() => navigate('/admin/promotions-requests')}
                className="flex items-center space-x-3 p-3 md:p-4 border-2 border-green-200 rounded-lg hover:border-green-400 hover:bg-green-50 transition-all"
              >
                <ShoppingBag className="h-5 w-5 text-green-600 flex-shrink-0" />
                <span className="font-medium text-gray-700 text-sm md:text-base">{t('viewRequests') || 'View Requests'}</span>
              </button>
              <button 
                onClick={() => navigate('/admin/parkings')}
                className="flex items-center space-x-3 p-3 md:p-4 border-2 border-blue-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-all"
              >
                <Store className="h-5 w-5 text-blue-600 flex-shrink-0" />
                <span className="font-medium text-gray-700 text-sm md:text-base">{t('myStore') || 'My Store'}</span>
              </button>
            </div>
          </div>

          {/* Performance Chart */}
          <div className="bg-white rounded-xl shadow-lg p-4 md:p-6 mb-6 md:mb-8 border-2 border-purple-100">
            <h3 className="text-lg md:text-xl font-semibold text-gray-900 mb-4">
              {t('last7DaysPerformance') || 'Last 7 Days Performance'}
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data.storePerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" stroke="#6b7280" style={{ fontSize: '12px' }} />
                <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '2px solid #e5e7eb', borderRadius: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="newPromotions" stroke="#a855f7" strokeWidth={2} name={t('newPromotions') || 'New Promotions'} />
                <Line type="monotone" dataKey="newReviews" stroke="#eab308" strokeWidth={2} name={t('newReviews') || 'New Reviews'} />
                <Line type="monotone" dataKey="newRequests" stroke="#10b981" strokeWidth={2} name={t('newRequests') || 'New Requests'} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl shadow-lg p-4 md:p-6 border-2 border-purple-100">
            <h3 className="text-lg md:text-xl font-semibold text-gray-900 mb-4">
              {t('recentActivity') || 'Recent Activity'}
            </h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {data.recentActivities && data.recentActivities.length > 0 ? (
                data.recentActivities.map((activity, index) => (
                  <ActivityItem key={index} activity={activity} />
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Activity className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                  <p className="text-sm">{t('noRecentActivity') || 'No recent activity'}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;