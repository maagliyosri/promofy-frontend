
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  LayoutDashboard, 
  MapPin, 
  Calendar, 
  AlertTriangle, 
  Users, 
  Settings,
  Car,
  BarChart3,
  Shield,
  PlusCircle
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
  const { user } = useAuth();
  const location = useLocation();

  const getUserMenuItems = () => {
    const baseItems = [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
      { icon: MapPin, label: 'Find Parking', path: '/map' },
      { icon: Calendar, label: 'My Reservations', path: '/reservations' },
      { icon: AlertTriangle, label: 'Report Issues', path: '/report' },
    ];

    if (user?.role === 'OWNER') {
      return [
        ...baseItems,
        { icon: PlusCircle, label: 'Add Parking', path: '/owner/add-parking' },
        { icon: Car, label: 'My Parkings', path: '/owner/parkings' },
        { icon: BarChart3, label: 'Statistics', path: '/owner/stats' },
      ];
    }

    if (user?.role === 'ADMIN') {
      return [
        ...baseItems,
        { icon: Users, label: 'Manage Users', path: '/admin/users' },
        { icon: Car, label: 'All Parkings', path: '/admin/parkings' },
        { icon: Shield, label: 'Reports', path: '/admin/reports' },
        { icon: Settings, label: 'Settings', path: '/admin/settings' },
      ];
    }

    return baseItems;
  };

  const menuItems = getUserMenuItems();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed left-0 top-0 h-full bg-white shadow-xl z-50 transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:shadow-none
        w-64 border-r border-gray-200
      `}>
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-blue-500 to-teal-500 rounded-lg p-2">
              <Car className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-lg bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent">
                PARK_IT
              </h2>
              <p className="text-sm text-gray-500 capitalize">{user?.role.toLowerCase()}</p>
            </div>
          </div>
        </div>

        <nav className="mt-6 px-4">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={() => setIsOpen(false)}
                    className={`
                      flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200
                      ${isActive 
                        ? 'bg-gradient-to-r from-blue-500 to-teal-500 text-white shadow-lg' 
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }
                    `}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/*
        <div className="absolute bottom-6 left-4 right-4">
          <div className="bg-gradient-to-r from-blue-50 to-teal-50 rounded-xl p-4 border border-blue-100">
            <p className="text-sm text-gray-600 mb-2">Welcome back!</p>
            <p className="font-semibold text-gray-900">{user?.name}</p>
            <p className="text-xs text-gray-500">{user?.email}</p>
          </div>
        </div>
        */}
      </div>
      
    </>
  );
};

export default Sidebar;
