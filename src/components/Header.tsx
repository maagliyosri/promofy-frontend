import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Menu, User, LogOut, Globe, Check } from 'lucide-react';
import NotificationBell from './NotificationsBell';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

interface HeaderProps {
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [showLangMenu, setShowLangMenu] = useState(false);

  const languages = [
    { code: 'en', name: 'English', flag: '🇬🇧', dir: 'ltr' },
    { code: 'ar', name: 'العربية', flag: '🇹🇳', dir: 'rtl' },
    { code: 'fr', name: 'Français', flag: '🇫🇷', dir: 'ltr' }
  ];

  const handleLogout = async () => {
    try {
      // Clear all auth data
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Call logout from context
      if (logout) {
        await logout();
      }
      
      // Force redirect to login
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout failed:', error);
      // Force redirect even on error
      window.location.href = '/login';
    }
  };

  const changeLanguage = (langCode: string) => {
    const selectedLang = languages.find(l => l.code === langCode);
    
    // Change language
    i18n.changeLanguage(langCode);
    
    // Update document direction for RTL/LTR
    document.documentElement.dir = selectedLang?.dir || 'ltr';
    document.documentElement.lang = langCode;
    
    // Store preference
    localStorage.setItem('language', langCode);
    
    // Close menu
    setShowLangMenu(false);
  };

  // Initialize language on mount
  React.useEffect(() => {
    const savedLang = localStorage.getItem('language') || 'fr';
    const selectedLang = languages.find(l => l.code === savedLang);
    
    i18n.changeLanguage(savedLang);
    document.documentElement.dir = selectedLang?.dir || 'ltr';
    document.documentElement.lang = savedLang;
  }, []);

  const currentLang = i18n.language || 'en';

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200 h-14 md:h-16 flex items-center justify-between px-3 md:px-6">
        <div className="flex items-center space-x-2 md:space-x-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-1.5 md:p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Menu className="h-5 w-5 text-gray-600" />
          </button>
          <h1 className="text-base md:text-xl font-semibold text-gray-900">{t('dashboard')}</h1>
        </div>

        <div className="flex items-center space-x-1 md:space-x-4">
          {/* Language Switcher */}
          <div className="relative">
            <button
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="flex items-center space-x-1 md:space-x-2 p-1.5 md:p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Change Language"
            >
              <Globe className="h-4 w-4 md:h-5 md:w-5 text-gray-600" />
              <span className="hidden sm:inline text-sm md:text-base text-gray-700">
                {languages.find(l => l.code === currentLang)?.flag}
              </span>
            </button>

            {showLangMenu && (
              <div className="absolute right-0 mt-2 w-40 md:w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => changeLanguage(lang.code)}
                    className="w-full px-3 md:px-4 py-2 text-left hover:bg-gray-50 flex items-center justify-between transition-colors"
                  >
                    <div className="flex items-center space-x-2 md:space-x-3">
                      <span className="text-lg md:text-xl">{lang.flag}</span>
                      <span className="text-xs md:text-sm text-gray-700">{lang.name}</span>
                    </div>
                    {currentLang === lang.code && (
                      <Check className="h-3 w-3 md:h-4 md:w-4 text-green-600" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notifications */}
          <button className="relative p-1.5 md:p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <NotificationBell />
          </button>

          {/* User Profile & Logout */}
          <div className="flex items-center space-x-1 md:space-x-3">
            <div className="flex items-center space-x-1 md:space-x-2">
              <div className="w-7 h-7 md:w-8 md:h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <User className="h-3 w-3 md:h-4 md:w-4 text-white" />
              </div>
              <div className="hidden lg:block">
                <p className="text-[10px] md:text-xs text-gray-500 truncate max-w-[120px]">{user?.email}</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-1.5 md:p-2 hover:bg-red-50 rounded-lg transition-colors group"
              title="Logout"
            >
              <LogOut className="h-4 w-4 md:h-5 md:w-5 text-gray-600 group-hover:text-red-600 transition-colors" />
            </button>
          </div>
        </div>
      </header>

      {/* Close language menu when clicking outside */}
      {showLangMenu && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowLangMenu(false)}
        />
      )}
    </>
  );
};

export default Header;