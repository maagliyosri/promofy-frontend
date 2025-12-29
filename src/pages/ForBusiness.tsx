import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Store, TrendingUp, BarChart3, Zap, 
  Globe, ChevronDown, ArrowRight, Clock,
  Target, MessageCircle, Percent, CheckCircle,
  Sparkles, Bell, Calendar, Flame
} from 'lucide-react';

const ForBusiness: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [langDropdown, setLangDropdown] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const changeLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    setLangDropdown(false);
  };

  const getCurrentLanguageLabel = () => {
    switch(i18n.language) {
      case 'ar': return 'العربية';
      case 'fr': return 'Français';
      default: return 'English';
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className={`fixed w-full top-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/95 backdrop-blur-sm shadow-sm' : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div 
              onClick={() => navigate('/')}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <img 
                src="/logo.png" 
                alt="Promofy Logo" 
                className="h-12 w-12 transition-transform group-hover:scale-110"
              />
              <span className={`text-2xl font-bold transition-colors ${
                scrolled ? 'text-gray-900' : 'text-white'
              }`}>
                Promofy Business
              </span>
            </div>

            <div className="flex items-center gap-6">
              {/* Language Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setLangDropdown(!langDropdown)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    scrolled 
                      ? 'text-gray-700 hover:bg-gray-100' 
                      : 'text-white hover:bg-white/10'
                  }`}
                >
                  <Globe className="h-5 w-5" />
                  <span className="text-sm font-medium">{getCurrentLanguageLabel()}</span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${langDropdown ? 'rotate-180' : ''}`} />
                </button>

                {langDropdown && (
                  <div className="absolute top-full mt-2 right-0 bg-white rounded-xl shadow-xl border border-gray-100 py-2 min-w-[150px]">
                    <button
                      onClick={() => changeLanguage('en')}
                      className="w-full px-4 py-2 text-left text-gray-700 hover:bg-purple-50 transition-colors flex items-center gap-2"
                    >
                      <span>🇬🇧</span>
                      <span className="text-sm">English</span>
                    </button>
                    <button
                      onClick={() => changeLanguage('ar')}
                      className="w-full px-4 py-2 text-left text-gray-700 hover:bg-purple-50 transition-colors flex items-center gap-2"
                    >
                      <span>🇹🇳</span>
                      <span className="text-sm">العربية</span>
                    </button>
                    <button
                      onClick={() => changeLanguage('fr')}
                      className="w-full px-4 py-2 text-left text-gray-700 hover:bg-purple-50 transition-colors flex items-center gap-2"
                    >
                      <span>🇫🇷</span>
                      <span className="text-sm">Français</span>
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={() => navigate('/login')}
                className={`font-medium transition-colors ${
                  scrolled ? 'text-gray-700 hover:text-purple-600' : 'text-white hover:text-purple-200'
                }`}
              >
                {t('signIn')}
              </button>
              <button
                onClick={() => navigate('/contact')}
                className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full font-semibold hover:shadow-lg hover:scale-105 transition-all"
              >
                {t('getStarted') || 'Get Started'}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full mix-blend-overlay filter blur-3xl animate-blob"></div>
            <div className="absolute top-40 right-20 w-72 h-72 bg-purple-300 rounded-full mix-blend-overlay filter blur-3xl animate-blob animation-delay-2000"></div>
          </div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 py-32 md:py-40">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-6 py-2 bg-white/20 backdrop-blur-sm text-white rounded-full text-sm font-semibold mb-6">
              <Sparkles className="h-4 w-4" />
              {t('businessBadge') || 'For Local Businesses'}
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-8 leading-tight">
              {t('businessHeroTitle') || 'Turn Promotions Into Customers'}
            </h1>
            
            <p className="text-xl md:text-2xl text-white/95 mb-12 max-w-3xl mx-auto leading-relaxed">
              {t('businessHeroSubtitle') || 'Reach local customers actively searching for deals. Create promotions in minutes and watch your business grow.'}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <button
                onClick={() => navigate('/contact')}
                className="group px-10 py-4 bg-white text-purple-600 rounded-full font-bold text-lg hover:shadow-2xl hover:scale-105 transition-all flex items-center gap-2"
              >
                {t('startFreeTrial') || 'Start Free Trial'}
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap justify-center items-center gap-8 text-white/90">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                <span>{t('trustIndicator1') || '14-Day Free Trial'}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                <span>{t('trustIndicator2') || 'No Credit Card Required'}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                <span>{t('trustIndicator3') || 'Cancel Anytime'}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 md:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              {t('adminhowItWorksTitle') || 'Get Started in 3 Simple Steps'}
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {t('howItWorksSubtitle') || 'From setup to your first customer in minutes'}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Step 1 */}
            <div className="relative">
              <div className="flex flex-col items-center text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-6 relative shadow-2xl">
                  <Store className="h-12 w-12 text-white" />
                  <div className="absolute -top-2 -right-2 w-10 h-10 bg-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                    1
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  {t('adminstep1Title') || 'Create Your Account'}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {t('adminstep1Desc') || 'Sign up and set up your business profile with your logo, location, and details in minutes.'}
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative">
              <div className="flex flex-col items-center text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mb-6 relative shadow-2xl">
                  <Percent className="h-12 w-12 text-white" />
                  <div className="absolute -top-2 -right-2 w-10 h-10 bg-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                    2
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  {t('adminstep2Title') || 'Post Your Promotions'}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {t('adminstep2Desc') || 'Create attractive deals with discounts, time limits, and quantities. Launch instantly to customers nearby.'}
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative">
              <div className="flex flex-col items-center text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center mb-6 relative shadow-2xl">
                  <TrendingUp className="h-12 w-12 text-white" />
                  <div className="absolute -top-2 -right-2 w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                    3
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  {t('adminstep3Title') || 'Get Customers'}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {t('adminstep3Desc') || 'Customers discover your deals on the map, request them, and visit your store. Track everything in real-time.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Benefits Section */}
      <section className="py-24 md:py-32 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              {t('keyBenefitsTitle') || 'Why Business Owners Choose Promofy'}
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Benefit 1 - Location-Based */}
            <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all border border-gray-100">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-6">
                <Target className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {t('benefit1Title') || 'Location-Based Discovery'}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {t('benefit1Desc') || 'Customers find you on an interactive map when searching for deals nearby. Perfect for local foot traffic.'}
              </p>
            </div>

            {/* Benefit 2 - Happy Hour */}
            <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all border border-orange-200">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mb-6">
                <Flame className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
                {t('benefit2Title') || 'Happy Hour Feature'}
                <span className="text-xs bg-gradient-to-r from-orange-500 to-red-500 text-white px-2 py-1 rounded-full">
                  {t('hot') || 'HOT'}
                </span>
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {t('benefit2Desc') || 'Create time-limited flash deals (under 1 hour) that create urgency and drive immediate action from customers.'}
              </p>
            </div>

            {/* Benefit 3 - Easy Management */}
            <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all border border-gray-100">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mb-6">
                <Zap className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {t('benefit3Title') || 'Simple Dashboard'}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {t('benefit3Desc') || 'Create and manage promotions in under 2 minutes. No technical skills needed.'}
              </p>
            </div>

            {/* Benefit 4 - Real-Time Analytics */}
            <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all border border-gray-100">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mb-6">
                <BarChart3 className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {t('benefit4Title') || 'Performance Tracking'}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {t('benefit4Desc') || 'See views, requests, and redemptions in real-time. Know what works and optimize instantly.'}
              </p>
            </div>

            {/* Benefit 5 - Customer Engagement */}
            <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all border border-gray-100">
              <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center mb-6">
                <Bell className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {t('benefit5Title') || 'Automatic Notifications'}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {t('benefit5Desc') || 'Followers get instant alerts when you post new deals. Build a loyal customer base.'}
              </p>
            </div>

            {/* Benefit 6 - Flexible Scheduling */}
            <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all border border-gray-100">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center mb-6">
                <Calendar className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {t('benefit6Title') || 'Full Control'}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {t('benefit6Desc') || 'Set start/end times, quantities, and discount levels. You control when and how promotions run.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-24 md:py-32 bg-white">
        <div className="max-w-4xl mx-auto px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            {t('flexiblePlansTitle') || 'Simple, Flexible Pricing'}
          </h2>
          
          <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed">
            {t('flexiblePlansDesc') || 'Same powerful features for all plans. Choose your duration and save more with longer commitments.'}
          </p>

          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-8 mb-12 border border-gray-200">
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    <div className="text-center p-6 bg-white rounded-xl shadow-sm">
      <Clock className="h-8 w-8 text-gray-600 mx-auto mb-3" />
      <div className="text-2xl font-bold text-gray-900 mb-2">
        {t('monthly') || 'Monthly'}
      </div>
      <p className="text-sm text-gray-600">{t('monthlyDesc') || 'Pay as you go'}</p>
    </div>

    <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border-2 border-purple-300 relative shadow-md">
      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-1 rounded-full text-xs font-bold">
        {t('mostPopular') || 'Most Popular'}
      </div>
      <Clock className="h-8 w-8 text-purple-600 mx-auto mb-3" />
      <div className="text-2xl font-bold text-gray-900 mb-2">
        {t('sixmonths') || '6 Months'}
      </div>
      <p className="text-sm text-purple-600 font-semibold">{t('save10') || 'Save 10%'}</p>
    </div>

    <div className="text-center p-6 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl border-2 border-yellow-400 relative shadow-md">
      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-4 py-1 rounded-full text-xs font-bold">
        {t('bestValue') || 'Best Value'}
      </div>
      <Clock className="h-8 w-8 text-orange-600 mx-auto mb-3" />
      <div className="text-2xl font-bold text-gray-900 mb-2">
        {t('annual') || 'Annual'}
      </div>
      <p className="text-sm text-orange-600 font-semibold">{t('save20') || 'Save 20%'}</p>
    </div>
  </div>
</div>

          <p className="text-gray-600 mb-8">
            {t('contactForPricing') || 'Contact us to discuss pricing tailored to your business needs.'}
          </p>

          <button
            onClick={() => navigate('/contact')}
            className="group inline-flex items-center gap-3 px-10 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full font-bold text-lg hover:shadow-2xl hover:scale-105 transition-all"
          >
            <MessageCircle className="h-5 w-5" />
            {t('requestQuote') || 'Get Pricing'}
            <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-24 md:py-32 bg-gradient-to-br from-purple-600 to-pink-600">
        <div className="max-w-4xl mx-auto px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            {t('ctaTitle') || 'Ready to Grow Your Business?'}
          </h2>
          
          <p className="text-xl text-white/95 mb-8 max-w-2xl mx-auto leading-relaxed">
            {t('ctaDesc') || 'Join local businesses already attracting more customers with Promofy. Start your free trial today.'}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
            <button
              onClick={() => navigate('/contact')}
              className="group px-10 py-4 bg-white text-purple-600 rounded-full font-bold text-lg hover:shadow-2xl hover:scale-105 transition-all flex items-center justify-center gap-2"
            >
              {t('startFreeTrial') || 'Start Free Trial'}
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <p className="text-white/80 text-sm">
            {t('ctaFooter') || '14-Day Free Trial • No Credit Card • Cancel Anytime'}
          </p>
        </div>
      </section>

      {/* Custom Styles */}
      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(20px, -50px) scale(1.1); }
          50% { transform: translate(-20px, 20px) scale(0.9); }
          75% { transform: translate(50px, 50px) scale(1.05); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </div>
  );
};

export default ForBusiness;