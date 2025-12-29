import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  Sparkles, MapPin, Zap, Clock, Heart, Store, 
  ChevronRight, Globe, User, ShoppingBag,
  Tag, TrendingUp, Users, Star, ChevronDown
} from 'lucide-react';

const LandingPage: React.FC = () => {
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
      {/* Minimalist Navigation */}
      <nav className={`fixed w-full top-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/95 backdrop-blur-sm shadow-sm' : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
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
                Promofy
              </span>
            </div>

            {/* Right Side */}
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
                onClick={() => navigate('/register')}
                className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full font-semibold hover:shadow-lg hover:scale-105 transition-all"
              >
                {t('getStarted')}
              </button>
              <button
    onClick={() => navigate('/for-business')}
    className={`font-medium transition-colors ${
      scrolled ? 'text-gray-700 hover:text-purple-600' : 'text-white hover:text-purple-200'
    }`}
  >
    {t('forBusinesses') || 'For Business'}
  </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full mix-blend-overlay filter blur-3xl animate-blob"></div>
            <div className="absolute top-40 right-20 w-72 h-72 bg-purple-300 rounded-full mix-blend-overlay filter blur-3xl animate-blob animation-delay-2000"></div>
            <div className="absolute bottom-20 left-40 w-72 h-72 bg-pink-300 rounded-full mix-blend-overlay filter blur-3xl animate-blob animation-delay-4000"></div>
          </div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 py-32 md:py-40">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-8 animate-fade-in-up leading-tight">
              {t('heroTitle')}
            </h1>
            
            <p className="text-xl md:text-2xl text-white/95 mb-12 max-w-3xl mx-auto leading-relaxed animate-fade-in-up animation-delay-200">
              {t('heroSubtitle')}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in-up animation-delay-400">
              <button
                onClick={() => navigate('/map')}
                className="group px-10 py-4 bg-white text-purple-600 rounded-full font-bold text-lg hover:shadow-2xl hover:scale-105 transition-all flex items-center gap-2"
              >
                <MapPin className="h-5 w-5" />
                {t('viewMapNow')}
                <ChevronRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => navigate('/register')}
                className="px-10 py-4 bg-transparent border-2 border-white text-white rounded-full font-bold text-lg hover:bg-white hover:text-purple-600 transition-all"
              >
                {t('createFreeAccount')}
              </button>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
            <div className="w-1.5 h-3 bg-white/50 rounded-full mt-2"></div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="pt-24 pb-12 md:pt-32 md:pb-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              {t('whyPromofy')}
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              {t('whyPromofySubtitle')}
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="group bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <MapPin className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{t('nearbyDeals')}</h3>
              <p className="text-gray-600 leading-relaxed">{t('nearbyDealsDesc')}</p>
            </div>

            <div className="group bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Clock className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{t('limitedTime')}</h3>
              <p className="text-gray-600 leading-relaxed">{t('limitedTimeDesc')}</p>
            </div>

            <div className="group bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Heart className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{t('followFavorites')}</h3>
              <p className="text-gray-600 leading-relaxed">{t('followFavoritesDesc')}</p>
            </div>
          </div>
        </div>
      </section>

{/* Categories Section - Interactive Leaflet Map */}
<section className="py-24 md:py-32 bg-gradient-to-br from-gray-50 to-gray-100">
  <div className="max-w-7xl mx-auto px-6 lg:px-8">
    <div className="text-center mb-20">
      <div className="inline-block px-6 py-2 bg-purple-100 text-purple-600 rounded-full text-sm font-semibold mb-6">
        {t('discoverCategories') || 'Découvrez nos catégories'}
      </div>
      <h2 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
        {t('exploreByCategory')}
      </h2>
      <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
        {t('categorySubtitle')}
      </p>
    </div>

    {/* Map Container with Leaflet */}
    <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
      <div className="h-[700px] relative">
        <MapContainer
          center={[35.5, 9.5]}  // Center of Tunisia
          zoom={7}
          style={{ height: "100%", width: "100%" }}
          zoomControl={false}
          scrollWheelZoom={true}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />

          {/* Category Markers with Custom Icons and Popups */}
          {[
            {
    title: t('restaurantsCafes'),
    icon: '🍽️',
    gradient: 'from-red-500 to-orange-500',
    bgColor: '#ef4444',
    description: t('restaurantsCafesDesc'),
    position: [36.8065, 10.1815] as [number, number] // Tunis
  },
  {
    title: t('fashionClothing'),
    icon: '👗',
    gradient: 'from-purple-500 to-pink-500',
    bgColor: '#a855f7',
    description: t('fashionClothingDesc'),
    position: [35.8256, 10.6346] as [number, number] // Sousse
  },
  {
    title: t('supermarkets'),
    icon: '🛒',
    gradient: 'from-green-500 to-emerald-500',
    bgColor: '#10b981',
    description: t('supermarketsDesc'),
    position: [35.4969, 11.0458] as [number, number] // Monastir
  },
  {
    title: t('beautyCare'),
    icon: '💅',
    gradient: 'from-pink-500 to-rose-500',
    bgColor: '#ec4899',
    description: t('beautyCareDesc'),
    position: [33.124529, 8.836276] as [number, number] // Nabeul
  },
  {
    title: t('sportFitness'),
    icon: '⚽',
    gradient: 'from-orange-500 to-red-500',
    bgColor: '#f97316',
    description: t('sportFitnessDesc'),
    position: [35.1667, 8.8333] as [number, number] // Sfax
  },
  {
    title: t('homeDecor'),
    icon: '🏠',
    gradient: 'from-lime-500 to-green-500',
    bgColor: '#84cc16',
    description: t('homeDecorDesc'),
    position: [33.8869, 10.0982] as [number, number] // Gabès
  },
  {
    title: t('entertainment'),
    icon: '🎬',
    gradient: 'from-blue-500 to-indigo-500',
    bgColor: '#3b82f6',
    description: t('entertainmentDesc'),
    position: [35.6781, 10.0963] as [number, number] // Kairouan
  },
  {
    title: t('services'),
    icon: '🔧',
    gradient: 'from-cyan-500 to-blue-500',
    bgColor: '#06b6d4',
    description: t('servicesDesc'),
    position: [36.8333, 8.7833] as [number, number] // Bizerte
  },
          ].map((category, index) => {
            // Create custom icon for each category
            const customIcon = L.divIcon({
              html: `
                <div class="relative flex flex-col items-center cursor-pointer group">
                  <div class="w-16 h-16 rounded-full flex items-center justify-center text-3xl shadow-2xl border-4 border-white transform transition-all duration-300 hover:scale-125 animate-bounce-slow"
                    style="background: linear-gradient(135deg, ${category.bgColor} 0%, ${category.bgColor}dd 100%); animation-delay: ${index * 0.2}s;">
                    ${category.icon}
                  </div>
                  <div class="w-1.5 h-10 shadow-md" style="background: linear-gradient(180deg, ${category.bgColor} 0%, ${category.bgColor}aa 100%);"></div>
                  <div class="w-4 h-4 rounded-full -mt-1 shadow-lg" style="background: linear-gradient(135deg, ${category.bgColor} 0%, ${category.bgColor}dd 100%);"></div>
                </div>
              `,
              className: 'custom-category-marker',
              iconSize: [64, 90],
              iconAnchor: [32, 90],
              popupAnchor: [0, -90]
            });

            return (
              <Marker
                key={index}
                position={category.position}
                icon={customIcon}
              >
                <Popup className="custom-popup" maxWidth={250}>
                  <div className="bg-white rounded-xl p-4 min-w-[220px]">
                    <div className={`w-14 h-14 bg-gradient-to-br ${category.gradient} rounded-xl flex items-center justify-center text-3xl mb-3 mx-auto shadow-lg`}>
                      {category.icon}
                    </div>
                    <h4 className="font-bold text-gray-900 text-base mb-2 text-center">
                      {category.title}
                    </h4>
                    <p className="text-xs text-gray-600 text-center leading-relaxed mb-3">
                      {category.description}
                    </p>
                    <button
                      onClick={() => navigate('/map')}
                      className="w-full flex items-center justify-center gap-1 text-purple-600 text-sm font-semibold hover:text-purple-700 transition-colors"
                    >
                      <span>{t('viewOffers') || 'Voir les offres'}</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        {/* Map Controls Overlay */}
        <div className="absolute top-6 right-6 flex flex-col gap-2 z-[1000] pointer-events-none">
          <div className="w-12 h-12 bg-white rounded-xl shadow-lg flex items-center justify-center text-gray-700 font-bold text-xl">
            +
          </div>
          <div className="w-12 h-12 bg-white rounded-xl shadow-lg flex items-center justify-center text-gray-700 font-bold text-xl">
            −
          </div>
        </div>

        {/* Legend */}
        <div className="absolute bottom-6 left-6 bg-white/95 backdrop-blur-sm rounded-xl shadow-xl p-4 z-[1000] max-w-xs pointer-events-none">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="h-5 w-5 text-purple-600" />
            <span className="text-sm font-bold text-gray-900">{t('legend') || 'Légende'}</span>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">
            {t('clickPins') || 'Cliquez sur les épingles pour découvrir les catégories'}
          </p>
        </div>

        {/* Location Badge */}
        <div className="absolute top-6 left-6 bg-white/95 backdrop-blur-sm rounded-xl shadow-xl px-5 py-3 z-[1000] flex items-center gap-2 pointer-events-none">
          <MapPin className="h-5 w-5 text-purple-600" />
          <span className="text-base font-bold text-gray-900">Tunis, Tunisia</span>
        </div>
      </div>
    </div>

    {/* Bottom CTA */}
    <div className="mt-16 text-center">
      <p className="text-gray-600 mb-6 text-lg">
        {t('readyToDiscover')}
      </p>
      <button
        onClick={() => navigate('/map')}
        className="group inline-flex items-center gap-3 px-10 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full font-bold text-lg hover:shadow-2xl hover:scale-105 transition-all"
      >
        <MapPin className="h-5 w-5" />
        <span>{t('exploreMap')}</span>
        <ChevronRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  </div>
</section>

{/* Add these styles to your existing styles section */}
<style>{`
  @keyframes bounce-slow {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-12px); }
  }
  
  .animate-bounce-slow {
    animation: bounce-slow 2s ease-in-out infinite;
  }
  
  .custom-category-marker {
    background: transparent !important;
    border: none !important;
  }
  
  .leaflet-popup-content-wrapper {
    padding: 0;
    border-radius: 1rem;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  }
  
  .leaflet-popup-content {
    margin: 0;
    width: auto !important;
  }
  
  .leaflet-popup-tip {
    background: white;
  }
`}</style>

{/* Add to existing styles */}


      {/* How It Works Section */}
      <section className="py-24 md:py-32 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              {t('howItWorks')}
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              {t('howItWorksSubtitle')}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Step 1 */}
            <div className="relative">
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-6 relative">
                  <User className="h-10 w-10 text-white" />
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    1
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{t('step1Title')}</h3>
                <p className="text-gray-600 leading-relaxed">{t('step1Desc')}</p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative">
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mb-6 relative">
                  <MapPin className="h-10 w-10 text-white" />
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    2
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{t('step2Title')}</h3>
                <p className="text-gray-600 leading-relaxed">{t('step2Desc')}</p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative">
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center mb-6 relative">
                  <ShoppingBag className="h-10 w-10 text-white" />
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    3
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{t('step3Title')}</h3>
                <p className="text-gray-600 leading-relaxed">{t('step3Desc')}</p>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center mt-16">
            <button
              onClick={() => navigate('/register')}
              className="px-10 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full font-bold text-lg hover:shadow-2xl hover:scale-105 transition-all"
            >
              {t('startSavingNow')}
            </button>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 md:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              {t('whatUsersSay')}
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              {t('testimonialsSubtitle')}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Testimonial 1 - Ahmed */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 border border-purple-200 hover:shadow-xl transition-all">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed italic">
                "{t('testimonial1')}"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  A
                </div>
                <div>
                  <div className="font-bold text-gray-900">Ahmed Ben Salem</div>
                  <div className="text-sm text-gray-600">{t('student')}</div>
                </div>
              </div>
            </div>

            {/* Testimonial 2 - Sarra */}
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-8 border border-blue-200 hover:shadow-xl transition-all">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed italic">
                "{t('testimonial2')}"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  S
                </div>
                <div>
                  <div className="font-bold text-gray-900">Sarra Mansouri</div>
                  <div className="text-sm text-gray-600">{t('entrepreneur')}</div>
                </div>
              </div>
            </div>

            {/* Testimonial 3 - Amin */}
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-8 border border-green-200 hover:shadow-xl transition-all">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed italic">
                "{t('testimonial3')}"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  A
                </div>
                <div>
                  <div className="font-bold text-gray-900">Amin Trabelsi</div>
                  <div className="text-sm text-gray-600">{t('freelancer')}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-24 md:py-32 bg-gray-50">
        <div className="max-w-4xl mx-auto px-6 lg:px-8 text-center">
          <div className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-3xl p-12 md:p-16 shadow-2xl">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
              {t('readyToStart')}
            </h2>
            <p className="text-xl text-white/95 mb-8 max-w-2xl mx-auto leading-relaxed">
              {t('readyToStartDesc')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/register')}
                className="px-10 py-4 bg-white text-purple-600 rounded-full font-bold text-lg hover:shadow-2xl hover:scale-105 transition-all"
              >
                {t('joinFree')}
              </button>
              <button
                onClick={() => navigate('/map')}
                className="px-10 py-4 bg-transparent border-2 border-white text-white rounded-full font-bold text-lg hover:bg-white hover:text-purple-600 transition-all"
              >
                {t('browseDeals')}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            {/* Brand Column */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <img src="/logo.png" alt="Promofy" className="h-10 w-10" />
                <span className="text-2xl font-bold">Promofy</span>
              </div>
              <p className="text-gray-400 mb-6 leading-relaxed max-w-md">
                {t('footerDescription')}
              </p>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-purple-600 transition-colors">
                  <span className="text-xl">📘</span>
                </a>
                <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-purple-600 transition-colors">
                  <span className="text-xl">📸</span>
                </a>
                <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-purple-600 transition-colors">
                  <span className="text-xl">🐦</span>
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-bold text-lg mb-4">{t('quickLinks')}</h4>
              <ul className="space-y-3">
                <li>
                  <button onClick={() => navigate('/map')} className="text-gray-400 hover:text-white transition-colors">
                    {t('exploreDeals')}
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('/about')} className="text-gray-400 hover:text-white transition-colors">
                    {t('aboutUs')}
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('/contact')} className="text-gray-400 hover:text-white transition-colors">
                    {t('contactUs')}
                  </button>
                </li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h4 className="font-bold text-lg mb-4">{t('support')}</h4>
              <ul className="space-y-3">
                <li>
                  <button onClick={() => navigate('/help')} className="text-gray-400 hover:text-white transition-colors">
                    {t('helpCenter')}
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('/faq')} className="text-gray-400 hover:text-white transition-colors">
                    {t('faq')}
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('/privacy')} className="text-gray-400 hover:text-white transition-colors">
                    {t('privacyPolicy')}
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('/terms')} className="text-gray-400 hover:text-white transition-colors">
                    {t('termsOfService')}
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-gray-800 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-gray-400 text-sm">
                © 2025 Promofy. {t('allRightsReserved')}
              </p>
              <div className="flex gap-6 text-sm">
                <button onClick={() => navigate('/privacy')} className="text-gray-400 hover:text-white transition-colors">
                  {t('privacy')}
                </button>
                <button onClick={() => navigate('/terms')} className="text-gray-400 hover:text-white transition-colors">
                  {t('terms')}
                </button>
                <button onClick={() => navigate('/cookies')} className="text-gray-400 hover:text-white transition-colors">
                  {t('cookies')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Custom Styles */}
      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(20px, -50px) scale(1.1); }
          50% { transform: translate(-20px, 20px) scale(0.9); }
          75% { transform:translate(50px, 50px) scale(1.05); }
}
.animate-blob {
animation: blob 7s infinite;
}
.animation-delay-2000 {
animation-delay: 2s;
}
.animation-delay-4000 {
animation-delay: 4s;
}
.animate-fade-in-up {
animation: fadeInUp 0.8s ease-out;
}
.animation-delay-200 {
animation-delay: 0.2s;
animation-fill-mode: both;
}
.animation-delay-400 {
animation-delay: 0.4s;
animation-fill-mode: both;
}

 @keyframes bounce-slow {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-12px); }
  }
@keyframes fadeInUp {
from { opacity: 0; transform: translateY(30px); }
to { opacity: 1; transform: translateY(0); }
}
  @keyframes bounce-slow {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }
`}</style>
</div>

);

};
export default LandingPage;