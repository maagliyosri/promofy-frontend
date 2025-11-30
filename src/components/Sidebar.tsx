import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Logo from './Logo';
import { useTranslation } from 'react-i18next';
import { 
  LayoutDashboard, 
  MapPin, 
  Calendar, 
  AlertTriangle, 
  Users, 
  Building,
  Car,
  BarChart3,
  PlusCircle,
  Sparkles,
  Tag
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
  const { user } = useAuth();
  const location = useLocation();
    const [canCreateStore, setCanCreateStore] = useState(false);
    const [checkingStore, setCheckingStore] = useState(true);
   const { t } = useTranslation();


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


 const getUserMenuItems = (): MenuItem[] => {
    const baseItems: MenuItem[] = [
      { icon: Users, label: t('Home'), path: '/Userhome' },
      { icon: MapPin, label: t('findDeals'), path: '/map' },
      { icon: Calendar, label: t('myDeals'), path: '/reservations' },
      { icon: Users, label: t('profile'), path: '/userprofile' },
    ];
   
    if (user?.role === 'OWNER') {
      return [
        ...baseItems,
        { icon: PlusCircle, label: 'Add shop', path: '/owner/add-parking' },
        { icon: LayoutDashboard, label: t('Dashboard'), path: '/dashboard' },
        { icon: Building, label: t('myStore'), path: '/admin/parkings' },
        { icon: Building, label: 'My shops', path: '/owner/parkings' },
        { icon: AlertTriangle, label: 'myPromotions', path: '/MyPromotions' },
        { icon: BarChart3, label: 'All Stores', path: '/owner/allstores' },
        { icon: Users, label: 'Manage Users', path: '/admin/users' },
      ];
    }

    if (user?.role === 'ADMIN') {
      return [
        ...baseItems,
        // Always show Add Store 
    canCreateStore
      ? { icon: PlusCircle, label: t('addStore'), path: '/owner/add-parking' }
      : { icon: PlusCircle, label: t('addStore'), path: '#', disabled: true },
        { icon: Building, label: t('myStore'), path: '/admin/parkings' },
        
        { icon: Tag, label: t('myPromotions'), path: '/MyPromotions' },
        { icon: Tag, label: t('promotionRequests'), path: '/admin/promotions-requests' },
        { icon: LayoutDashboard, label: t('Dashboard'), path: '/dashboard' },
      ];
    }

    return baseItems;
  };
interface MenuItem {
  icon: any;
  label: string;
  path: string;
  disabled?: boolean;
}
  const menuItems = getUserMenuItems();

  const getRoleBadge = () => {
    switch(user?.role) {
      case 'OWNER':
        return 'bg-gradient-to-r from-red-500 to-orange-500';
      default:
        return 'bg-gradient-to-r from-purple-500 to-pink-500';
    }
  };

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
        fixed left-0 top-0 h-full bg-gradient-to-b from-gray-50 to-white shadow-2xl z-50 transition-transform duration-300 ease-in-out flex flex-col
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static
        w-64 md:w-72 lg:w-64 border-r border-gray-200
      `}>
        {/* Header Section */}
        <div className="p-4 md:p-6 border-b border-gray-200 bg-white flex-shrink-0">
          <div className="flex items-center space-x-2 md:space-x-3 mb-3 md:mb-4">
            <div className="bg-white border-2 border-purple-200 rounded-lg md:rounded-xl p-2 md:p-3 shadow-md">
              <Logo textClassName="text-xl md:text-2xl font-bold" />
            </div>
            <div>
              <h2 className="font-bold text-lg md:text-xl bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Promofy
              </h2>
              <p className="text-[10px] md:text-xs text-gray-500">Smart Deals</p>
            </div>
          </div>
          
          {/* User Badge */}
          <div className={`${getRoleBadge()} rounded-lg md:rounded-xl p-2.5 md:p-3 shadow-md`}>
           <div className="flex items-center justify-between">
            <div>
              <p className="text-white text-[10px] md:text-xs font-medium opacity-90 text-center mb-0.5">
                {t('welcome')}
              </p>
              <p className="text-white text-sm md:text-base font-bold capitalize">
                {user?.firstname.toLowerCase()} {user?.lastname.toLowerCase()}
              </p>
            </div>
            <div className="bg-white bg-opacity-20 rounded-md md:rounded-lg p-1.5 md:p-2 animate-pulse">
              <Sparkles className="h-3 w-3 md:h-4 md:w-4 text-white" />
            </div>
          </div>
          </div>
        </div>

        {/* Navigation Section - Scrollable */}
        <nav className="flex-1 overflow-y-auto px-3 md:px-4 py-4 md:py-6">
          <div className="mb-2 md:mb-3 px-3 md:px-4">
            <p className="text-[10px] md:text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('Menu')}</p>
          </div>
          <ul className="space-y-1.5 md:space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <li key={item.path}>
  {item.disabled ? (
    <div
      className={`
        flex items-center space-x-2 md:space-x-3 px-3 md:px-4 py-2.5 md:py-3 rounded-lg md:rounded-xl transition-all duration-200 group relative overflow-hidden
        text-gray-400 bg-gray-100 cursor-not-allowed opacity-60
      `}
    >
      <div className="relative z-10 p-1 md:p-1.5 rounded-md md:rounded-lg bg-gray-200">
        <item.icon className="h-3.5 w-3.5 md:h-4 md:w-4 text-gray-400" />
      </div>
      <span className="font-medium text-xs md:text-sm relative z-10">
        {item.label}
      </span>
      <span className="ml-auto text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-semibold">
        {t('locked')}
      </span>
    </div>
  ) : (
    <Link
      to={item.path}
      onClick={() => setIsOpen(false)}
      className={`
                      flex items-center space-x-2 md:space-x-3 px-3 md:px-4 py-2.5 md:py-3 rounded-lg md:rounded-xl transition-all duration-200 group relative overflow-hidden
                      ${isActive 
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-200' 
                        : 'text-gray-600 hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 hover:text-purple-700'
                      }
                    `}
                  >
                    <div className={`
                      relative z-10 p-1 md:p-1.5 rounded-md md:rounded-lg transition-all
                      ${isActive 
                        ? 'bg-white bg-opacity-20' 
                        : 'bg-gray-100 group-hover:bg-purple-100'
                      }
                    `}>
                      <Icon className={`h-3.5 w-3.5 md:h-4 md:w-4 ${isActive ? 'text-white' : 'text-gray-600 group-hover:text-purple-600'}`} />
                    </div>
                    <span className={`font-medium text-xs md:text-sm relative z-10 ${isActive ? 'text-white' : ''}`}>
                      {item.label}
                    </span>
                    
                    {/* Active indicator dot */}
                    {isActive && (
                      <div className="absolute right-3 md:right-4 w-1.5 h-1.5 md:w-2 md:h-2 bg-white rounded-full"></div>
                    )}
                 </Link>
                )}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom Card - Fixed at bottom */}
        <div className="p-3 md:p-4 flex-shrink-0">
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl md:rounded-2xl p-3 md:p-4 shadow-xl relative overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-16 h-16 md:w-20 md:h-20 bg-white opacity-10 rounded-full -mr-8 md:-mr-10 -mt-8 md:-mt-10"></div>
            <div className="absolute bottom-0 left-0 w-10 h-10 md:w-12 md:h-12 bg-white opacity-10 rounded-full -ml-5 md:-ml-6 -mb-5 md:-mb-6"></div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-1.5 md:gap-2 mb-1.5 md:mb-2">
                <Sparkles className="h-3 w-3 md:h-4 md:w-4 text-white" />
                <p className="text-[10px] md:text-xs text-white font-semibold opacity-90">{t('ProTip')}</p>
              </div>
              <p className="text-[10px] md:text-xs text-white font-medium leading-relaxed">
                {t('ProTipText')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;