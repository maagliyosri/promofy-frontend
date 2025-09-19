
import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { MapPin, Calendar, DollarSign, Car, Users, AlertTriangle } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const getStatsForRole = () => {
    if (user?.role?.includes('ADMIN')) {
      return [
        { label: 'Total Users', value: '1,234', icon: Users, color: 'from-blue-500 to-blue-600' },
        { label: 'Active Parkings', value: '567', icon: Car, color: 'from-teal-500 to-teal-600' },
        { label: 'Today\'s Revenue', value: '$3,450', icon: DollarSign, color: 'from-green-500 to-green-600' },
        { label: 'Pending Reports', value: '12', icon: AlertTriangle, color: 'from-red-500 to-red-600' },
      ];
    }

    if (user?.role === 'OWNER') {
      return [
        { label: 'My Parkings', value: '8', icon: Car, color: 'from-blue-500 to-blue-600' },
        { label: 'Active Reservations', value: '23', icon: Calendar, color: 'from-teal-500 to-teal-600' },
        { label: 'Monthly Revenue', value: '$2,340', icon: DollarSign, color: 'from-green-500 to-green-600' },
        { label: 'Occupancy Rate', value: '87%', icon: MapPin, color: 'from-purple-500 to-purple-600' },
      ];
    }

    return [
      { label: 'Active Reservations', value: '2', icon: Calendar, color: 'from-blue-500 to-blue-600' },
      { label: 'Total Spent', value: '$156', icon: DollarSign, color: 'from-teal-500 to-teal-600' },
      { label: 'Favorite Spots', value: '5', icon: MapPin, color: 'from-green-500 to-green-600' },
      { label: 'Reports Made', value: '1', icon: AlertTriangle, color: 'from-orange-500 to-orange-600' },
    ];
  };

  const stats = getStatsForRole();

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-blue-500 to-teal-500 rounded-2xl p-6 text-white">
          <h1 className="text-2xl font-bold mb-2">
            Welcome back, {user?.lastname}!
          </h1>
          <p className="text-blue-100">
            {user?.role === 'ADMIN' && 'Manage your parking platform and monitor activity.'}
            {user?.role === 'OWNER' && 'Track your parking spots and reservations.'}
            {user?.role === 'USER' && 'Find and book parking spots in your area.'}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-xl bg-gradient-to-r ${stat.color}`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {user?.role === 'USER' && (
              <>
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
              </>
            )}

            {user?.role === 'ADMIN' && (
              <>
                <button 
                  onClick={() => navigate('/owner/add-parking')}
                  className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all"
                >
                  <Car className="h-5 w-5 text-blue-600" />
                  <span className="font-medium text-gray-700">Add Parking Spot</span>
                </button>
                <button 
                  onClick={() => navigate('/owner/parkings')}
                  className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:border-teal-300 hover:bg-teal-50 transition-all"
                >
                  <Calendar className="h-5 w-5 text-teal-600" />
                  <span className="font-medium text-gray-700">View Bookings</span>
                </button>
                <button 
                  onClick={() => navigate('/owner/stats')}
                  className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-all"
                >
                  <DollarSign className="h-5 w-5 text-green-600" />
                  <span className="font-medium text-gray-700">Revenue Report</span>
                </button>
              </>
            )}

            {user?.role === 'ADMIN' && (
              <>
                <button 
                  onClick={() => navigate('/admin/users')}
                  className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all"
                >
                  <Users className="h-5 w-5 text-blue-600" />
                  <span className="font-medium text-gray-700">Manage Users</span>
                </button>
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
              </>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
          <div className="space-y-4">
            <div className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <p className="text-gray-700">New reservation at Downtown Business Center</p>
              <span className="text-xs text-gray-500 ml-auto">2 hours ago</span>
            </div>
            <div className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <p className="text-gray-700">Payment of $25 completed</p>
              <span className="text-xs text-gray-500 ml-auto">1 day ago</span>
            </div>
            <div className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              <p className="text-gray-700">New blocked vehicle report submitted</p>
              <span className="text-xs text-gray-500 ml-auto">2 days ago</span>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
