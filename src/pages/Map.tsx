import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Loader2, AlertCircle, Coffee, ShoppingBag, ShoppingCart, Clock,  Package, Filter, X, Store, Tag, Heart, Truck  } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { useGeolocation } from '../hooks/useGeolocation';
import { Crosshair, MapPinned, Coins } from 'lucide-react';
import "leaflet/dist/leaflet.css";
import L from 'leaflet';
import Layout from '../components/Layout';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { t } from 'i18next';
import { useLocation, useNavigate } from 'react-router-dom';

// Store interface
interface StoreData {
  id: number;
  name: string;
  description?: string;
  address: string;
  latitude: number;
  longitude: number;
  category: 'RESTAURANTS_CAFES' | 'FASHION_CLOTHING' | 'SUPERMARKETS'  | 'BEAUTY_CARE'  | 'SPORT_FITNESS'  |  'HOME_DECOR'  | 'ENTERTAINMENT' | 'SERVICES';
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  openingTime?: string;
  closingTime?: string;
  is24Hours: boolean;
  phoneNumber?: string;
  email?: string;
  logoUrl?: string;
  createdByName?: string;
  subscriptionExpiresAt?: string;
  hasActiveSubscription: boolean;
  isSupportDelivery?: boolean;
}

interface PromotionData {
  id: number;
  title: string;
  productName: string;
  description?: string;
  imageUrl?: string;
  initialPrice: number;
  discountPercent: number;
  newPrice: number;
  isLimited: boolean;
  totalQuantity?: number;
  availableQuantity?: number;
  startTime: string;
  endTime: string;
  isDefault: boolean;
  status: string;
  storeId: number;
  storeName: string;
}
interface StoreInfo {
  id: number;
  name: string;
  followerCount: number;
}


const mockPromotions: PromotionData[] = [
  {
    id: 1,
    title: "Coffee Special",
    productName: "Cappuccino + Croissant",
    description: "Morning combo deal",
    initialPrice: 12,
    discountPercent: 25,
    newPrice: 9,
    isLimited: true,
    totalQuantity: 50,
    availableQuantity: 35,
    startTime: "2025-01-01T00:00:00",
    endTime: "2025-12-31T23:59:59",
    isDefault: true,
    status: "ACTIVE",
    storeId: 1,
    storeName: "Café Parisien"
  }
];

// Create custom icons for each category
const createCustomIcon = (category: string) => {
  const iconColors = {
    RESTAURANTS_CAFES: '#ef4444',
    FASHION_CLOTHING: '#8b5cf6',
    SUPERMARKETS: '#10b981',
    SPORT_FITNESS: '#f97316',
    SERVICES: '#06b6d4',
    HOME_DECOR: '#84cc16',
    BEAUTY_CARE: '#ec4899',
    ENTERTAINMENT: '#4406d4ff'
  };

  const color = iconColors[category as keyof typeof iconColors] || '#6b7280';
  
  const iconEmojis = {
    RESTAURANTS_CAFES: '🍽️',
    FASHION_CLOTHING: '👕',
    SUPERMARKETS: '🛒',
    SPORT_FITNESS: '💪',
    SERVICES: '🔧',
    HOME_DECOR: '🛋️',
    BEAUTY_CARE: '💄',
    ENTERTAINMENT: '🎮'
  };
  
  const emoji = iconEmojis[category as keyof typeof iconEmojis] || '🏪';
  
  return L.divIcon({
    html: `
      <div style="
        background-color: ${color};
        width: 32px;
        height: 32px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 2px 5px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="transform: rotate(45deg); color: white; font-size: 16px;">
          ${emoji}
        </div>
      </div>
    `,
    className: 'custom-marker',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  });
};

// New component for Store Info Card (shows in popup)
const StoreInfoCard: React.FC<{ 
  store: StoreData;
  onFollowToggle: (storeId: number) => void;
  isFollowing: boolean;
  followerCount: number;
  loadingFollow: boolean;
}> = ({ store, onFollowToggle, isFollowing, followerCount, loadingFollow }) => {
  return (
    <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-4 mb-3">
      {/* Store Header with Logo */}
      <div className="flex items-start justify-between mb-3 pb-3 border-b border-gray-200">
        <div className="flex items-center gap-3 flex-1">
          {store.logoUrl && (
            <img 
              src={store.logoUrl} 
              alt={store.name}
              className="w-12 h-12 rounded-lg object-cover border-2 border-purple-100 flex-shrink-0"
            />
          )}
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-base text-gray-900 mb-1">{store.name}</h3>
            <p className="text-xs text-gray-600 flex items-start gap-1">
            <MapPin className="h-3 w-3 flex-shrink-0 mt-0.5" />
            <span className="break-words leading-tight">{store.address}</span>
          </p>
          </div>
        </div>
      </div>

      {/* Follower Count and Follow Button */}
      <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <Heart className="h-4 w-4 text-purple-500" />
          <span className="text-sm font-medium text-gray-700">
            {followerCount} {followerCount === 1 ? t('follower') : t('followers')}
          </span>
        </div>
        <button
          onClick={() => onFollowToggle(store.id)}
          disabled={loadingFollow}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
            isFollowing
              ? 'bg-purple-100 text-purple-700 hover:bg-purple-200'
              : 'bg-white border-2 border-purple-300 text-purple-600 hover:bg-purple-50'
          } ${loadingFollow ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <Heart className={`h-3 w-3 ${isFollowing ? 'fill-current' : ''}`} />
          <span>{isFollowing ? t('following') : t('follow')}</span>
        </button>
      </div>

      {/* Delivery Status */}
      <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
        store.isSupportDelivery 
          ? 'bg-green-100 border-2 border-green-300' 
          : 'bg-gray-100 border-2 border-gray-300'
      }`}>
        <Truck className={`h-4 w-4 ${store.isSupportDelivery ? 'text-green-600' : 'text-gray-500'}`} />
        <span className={`text-sm font-medium ${
          store.isSupportDelivery ? 'text-green-700' : 'text-gray-600'
        }`}>
          {store.isSupportDelivery ? `✓ ${t('deliveryAvailable')}` : `✗ ${t('noDelivery')}`}
        </span>
      </div>
    </div>
  );
};

const PromotionCard: React.FC<{ 
  promotion: PromotionData; 
  onRequestNow: (promo: PromotionData) => void;
}> = ({ promotion, onRequestNow }) => {
  const [timeLeft, setTimeLeft] = useState('');
  const [isRushHour, setIsRushHour] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [loadingFollow, setLoadingFollow] = useState(false);
  
  const { latitude, longitude } = useGeolocation();
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  

  useEffect(() => {
    if (latitude && longitude) {
      setUserLocation([latitude, longitude]);
    }
  }, [latitude, longitude]);

  useEffect(() => {
    fetchStoreData();
  }, [promotion.storeId]);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const start = new Date(promotion.startTime);
      const end = new Date(promotion.endTime);
      
      const durationMs = end.getTime() - start.getTime();
      const durationHours = durationMs / (1000 * 60 * 60);
      
      const isActive = now >= start && now <= end;
      const isLimitedQuantity = promotion.isLimited && promotion.availableQuantity && promotion.availableQuantity > 0;
      setIsRushHour(isActive && isLimitedQuantity && durationHours <= 1);
      
      if (isActive) {
        const remaining = end.getTime() - now.getTime();
        
        if (remaining <= 0) {
          setTimeLeft('Expired');
          return;
        }
        
        const minutes = Math.floor(remaining / (1000 * 60));
        const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
        
        if (minutes > 0) {
          setTimeLeft(`${minutes}m ${seconds}s`);
        } else {
          setTimeLeft(`${seconds}s`);
        }
      }
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [promotion]);

  const fetchStoreData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Fetch store details to get follower count
      const storeResponse = await axios.get(
        `http://localhost:8080/api/v1/stores/${promotion.storeId}`,
        token ? { headers: { Authorization: `Bearer ${token}` } } : {}
      );
      
      setFollowerCount(storeResponse.data.followerCount || 0);
      
      // Check if following (only if logged in)
      if (token) {
        try {
          const followResponse = await axios.get(
            `http://localhost:8080/api/v1/stores/${promotion.storeId}/is-following`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          setIsFollowing(followResponse.data.isFollowing);
        } catch (error) {
          // Not logged in or error checking follow status
          setIsFollowing(false);
        }
      }
    } catch (error) {
      console.error('Error fetching store data:', error);
    }
  };

  const handleFollowToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    try {
      setLoadingFollow(true);
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please login to follow stores');
        return;
      }

      if (isFollowing) {
        const response = await axios.delete(
          `http://localhost:8080/api/v1/stores/${promotion.storeId}/unfollow`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setIsFollowing(false);
        setFollowerCount(response.data.followerCount);
      } else {
        const response = await axios.post(
          `http://localhost:8080/api/v1/stores/${promotion.storeId}/follow`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setIsFollowing(true);
        setFollowerCount(response.data.followerCount);
      }
    } catch (error: any) {
      console.error('Error toggling follow:', error);
      alert(error.response?.data?.message || 'Failed to update follow status');
    } finally {
      setLoadingFollow(false);
    }
  };

  return (
    <div className={`${isRushHour ? 'bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-300' : 'bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200'} rounded-xl p-4 mb-3 relative`}>
      
      {/* Rush Hour Badge */}
      {isRushHour && (
        <div className="absolute top-0 right-0 bg-gradient-to-r from-red-500 to-orange-500 text-white px-3 py-1 rounded-bl-xl font-bold text-xs flex items-center gap-1 animate-pulse">
          🔥 RUSH HOUR
        </div>
      )}
      <div className="flex items-start justify-between mb-2 gap-3">
        {promotion.imageUrl && (
          <img 
            src={promotion.imageUrl} 
            alt={promotion.title}
            className="w-16 h-16 rounded-lg object-cover flex-shrink-0 border-2 border-purple-100"
          />
        )}
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-gray-900 mb-1">{promotion.title}</h4>
          <p className="text-xs text-gray-600">{promotion.productName}</p>
        </div>
        <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-bold rounded-full flex-shrink-0">
          -{promotion.discountPercent.toFixed(0)}%
        </span>
      </div>

      {promotion.description && (
        <p className="text-xs text-gray-600 mb-3">{promotion.description}</p>
      )}

      <div className="flex items-center justify-between mb-3">
        <div>
          <span className="text-xl font-bold text-green-600 block">
            {promotion.newPrice} TND
          </span>
          <span className="text-xs text-gray-500 line-through">
            {promotion.initialPrice} TND
          </span>
        </div>
      </div>

      {/* FOMO Timer for Rush Hour */}
      {isRushHour && (
        <div className="bg-white border-2 border-red-200 rounded-lg p-2 mb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-red-600" />
              <span className="text-xs font-bold text-red-700">{t('timeLeft')}</span>
            </div>
            <span className="text-lg font-bold text-red-600 tabular-nums">
              {timeLeft}
            </span>
          </div>
        </div>
      )}

      {promotion.isLimited && (
        <div className="flex items-center gap-2 mb-3 text-xs text-gray-600">
          <Package className="h-3 w-3" />
          <span>
            {t('remaining')}: {promotion.availableQuantity}/{promotion.totalQuantity}
          </span>
        </div>
      )}

      {promotion.isLimited && (
        <button
          onClick={() => onRequestNow(promotion)}
          className={`w-full ${isRushHour ? 'bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 animate-pulse' : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600'} text-white px-3 py-2 rounded-lg text-sm font-medium transition-all`}
        >
          {isRushHour && '⚡ '}{t('requestNow')}{isRushHour && ' ⚡'}
        </button>
      )}
    </div>
  );
};

const StoresMapFullScreen: React.FC = () => {
  const [stores, setStores] = useState<StoreData[]>([]);
  const [storeFollowData, setStoreFollowData] = useState<{[key: number]: {isFollowing: boolean, followerCount: number, loading: boolean}}>({});
  const [promotions, setPromotions] = useState<PromotionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showPromotionsModal, setShowPromotionsModal] = useState(false);
  const [selectedStorePromotions, setSelectedStorePromotions] = useState<PromotionData[]>([]);
  const [selectedStoreName, setSelectedStoreName] = useState('');
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
const [showOnlyWithPromotions, setShowOnlyWithPromotions] = useState(false);
const [maxPrice, setMaxPrice] = useState<number | null>(null);
const [priceFilterEnabled, setPriceFilterEnabled] = useState(false);
  const { latitude, longitude, error: locationError, loading: locationLoading, refreshLocation } = useGeolocation();

  const { t } = useTranslation();
    const location = useLocation();
  const navigate = useNavigate();
  const mapRef = useRef<any>(null);

  // Add these new state variables after existing useState declarations
const [showListView, setShowListView] = useState(false);
const [addressFilter, setAddressFilter] = useState('');
const [visiblePromotionsCount, setVisiblePromotionsCount] = useState(10);
const [showCodePopup, setShowCodePopup] = useState(false);
const [generatedCode, setGeneratedCode] = useState('');
const [selectedPromotion, setSelectedPromotion] = useState<PromotionData | null>(null);

  useEffect(() => {
  if (latitude && longitude) {
    setUserLocation([latitude, longitude]);
  }
}, [latitude, longitude]);
  // Fetch stores and promotions
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Try to fetch from API, fallback to mock data
        try {
          const [storesResponse, promotionsResponse] = await Promise.all([
            fetch("http://localhost:8080/api/v1/stores"),
            fetch("http://localhost:8080/api/v1/promotions/active")
          ]);
          
          if (storesResponse.ok && promotionsResponse.ok) {
            const storesData = await storesResponse.json();
            const promotionsData = await promotionsResponse.json();
            setStores(storesData || []);
            setPromotions(promotionsData || []);
          } else {
            throw new Error('API not available');
          }
        } catch (apiError) {
          console.log('Using mock data...');
          setPromotions(mockPromotions);
        }
      } catch (err: any) {
        console.error('Error fetching data:', err);
        setError(err.message || 'Failed to load stores');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);
  const getDefaultPromotion = (storeId: number) => {
    return promotions.find(p => p.storeId === storeId && p.isDefault && p.status === 'ACTIVE');
  };

  const getStorePromotions = (storeId: number) => {
    return promotions.filter(p => p.storeId === storeId && p.status === 'ACTIVE');
  };

  const handleShowPromotions = (store: StoreData) => {
    const storePromos = getStorePromotions(store.id);
    setSelectedStorePromotions(storePromos);
    setSelectedStoreName(store.name);
    setShowPromotionsModal(true);
  };

  // Handle navigation from home page
useEffect(() => {
  const state = location.state as any;
  
  if (state?.focusStoreId && stores.length > 0 && mapRef.current) {
    const store = stores.find(s => s.id === state.focusStoreId);
    
    if (store) {
      // Center map on store with smooth animation
      mapRef.current.flyTo([store.latitude, store.longitude], 16, {
        duration: 1.5
      });
      
      // Open promotions modal if requested
      if (state.openPromotionModal || state.selectedPromotion) {
        const storePromos = getStorePromotions(store.id);
        setSelectedStorePromotions(storePromos);
        setSelectedStoreName(store.name);
        setShowPromotionsModal(true);
      }
    }
    
    // Clear navigation state
    navigate(location.pathname, { replace: true, state: {} });
  }
}, [location.state, stores, navigate]);

// Initialize store follow data
useEffect(() => {
  const fetchAllStoreFollowData = async () => {
    const followData: {[key: number]: {isFollowing: boolean, followerCount: number, loading: boolean}} = {};
    
    for (const store of stores) {
      try {
        const token = localStorage.getItem('token');
        const storeResponse = await axios.get(
          `http://localhost:8080/api/v1/stores/${store.id}`,
          token ? { headers: { Authorization: `Bearer ${token}` } } : {}
        );
        
        let isFollowing = false;
        if (token) {
          try {
            const followResponse = await axios.get(
              `http://localhost:8080/api/v1/stores/${store.id}/is-following`,
              { headers: { Authorization: `Bearer ${token}` } }
            );
            isFollowing = followResponse.data.isFollowing;
          } catch (error) {
            isFollowing = false;
          }
        }
        
        followData[store.id] = {
          isFollowing,
          followerCount: storeResponse.data.followerCount || 0,
          loading: false
        };
      } catch (error) {
        console.error(`Error fetching data for store ${store.id}:`, error);
        followData[store.id] = {
          isFollowing: false,
          followerCount: 0,
          loading: false
        };
      }
    }
    
    setStoreFollowData(followData);
  };
  
  if (stores.length > 0) {
    fetchAllStoreFollowData();
  }
}, [stores]);
// Reset visible count when filters change or list view is opened
useEffect(() => {
  setVisiblePromotionsCount(10);
}, [selectedCategory, showOnlyWithPromotions, priceFilterEnabled, maxPrice, addressFilter, showListView]);
// Add this function to get all promotions with their store info
const getAllPromotionsWithStores = () => {
  let promoList: (PromotionData & { store: StoreData })[] = [];
  
  filteredStores.forEach(store => {
    const storePromos = getStorePromotions(store.id);
    storePromos.forEach(promo => {
      promoList.push({ ...promo, store });
    });
  });

  // Apply address filter
  if (addressFilter.trim()) {
    promoList = promoList.filter(p => 
      p.store.address.toLowerCase().includes(addressFilter.toLowerCase())
    );
  }

  return promoList;
};

  // Filter stores by category and status
 const filteredStores = stores.filter(store => {
  if (!store.hasActiveSubscription) return false;
  if (store.status !== 'ACTIVE') return false;
  if (selectedCategory && store.category !== selectedCategory) return false;
  
  // Filter by promotions
  if (showOnlyWithPromotions) {
    const storePromos = promotions.filter(p => p.storeId === store.id && p.status === 'ACTIVE');
    if (storePromos.length === 0) return false;
  }
  
  // Filter by max price
  if (priceFilterEnabled && maxPrice !== null) {
    const storePromos = promotions.filter(p => p.storeId === store.id && p.status === 'ACTIVE');
    const hasAffordablePromo = storePromos.some(p => p.newPrice <= maxPrice);
    if (!hasAffordablePromo) return false;
  }
  
  return true;
});

  
// Add this function to load more promotions
const loadMorePromotions = () => {
  setVisiblePromotionsCount(prev => prev +10);
};


const handleFollowToggle = async (storeId: number) => {
  setStoreFollowData(prev => ({
    ...prev,
    [storeId]: { ...prev[storeId], loading: true }
  }));

  try {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please login to follow stores');
      setStoreFollowData(prev => ({
        ...prev,
        [storeId]: { ...prev[storeId], loading: false }
      }));
      return;
    }

    const currentFollowData = storeFollowData[storeId];
    
    if (currentFollowData.isFollowing) {
      const response = await axios.delete(
        `http://localhost:8080/api/v1/stores/${storeId}/unfollow`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStoreFollowData(prev => ({
        ...prev,
        [storeId]: {
          isFollowing: false,
          followerCount: response.data.followerCount,
          loading: false
        }
      }));
    } else {
      const response = await axios.post(
        `http://localhost:8080/api/v1/stores/${storeId}/follow`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStoreFollowData(prev => ({
        ...prev,
        [storeId]: {
          isFollowing: true,
          followerCount: response.data.followerCount,
          loading: false
        }
      }));
    }
  } catch (error: any) {
    console.error('Error toggling follow:', error);
    alert(error.response?.data?.message || 'Failed to update follow status');
    setStoreFollowData(prev => ({
      ...prev,
      [storeId]: { ...prev[storeId], loading: false }
    }));
  }
};
const handleRequestNow = async (promotion: PromotionData) => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      alert(t('pleaseLoginToRequestPromotions'));
      return;
    }

    const code = Math.floor(100000 + Math.random() * 900000);
    
    // Save the promotion request
    const response = await axios.post(
      'http://localhost:8080/api/v1/promotions/requests',
      {
        promotionId: promotion.id,
        requestCode: code.toString()
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    // Update quantity locally
    setPromotions(prev => prev.map(p => 
      p.id === promotion.id && p.availableQuantity
        ? { ...p, availableQuantity: p.availableQuantity - 1 }
        : p
    ));

    // Show popup instead of alert
    setGeneratedCode(code.toString());
    setSelectedPromotion(promotion);
    setShowCodePopup(true);
  } catch (error: any) {
    console.error('Error creating promotion request:', error);
    alert(error.response?.data?.message || t('failedToRequestPromotion'));
  }
};

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading stores...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-50">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-600 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
        <Layout>

            <div className={`min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 ${showListView ? 'overflow-hidden h-screen' : ''}`}>
                  <div className={`max-w-7xl mx-auto px-3 md:px-6 py-4 md:py-8 space-y-6 md:space-y-10 ${showListView ? 'overflow-hidden' : ''}`}>

                  {/* Map Area - Full Screen */}
<div className="relative w-full h-[calc(100vh-5rem)] lg:h-screen rounded-none lg:rounded-2xl overflow-hidden shadow-2xl border-2 border-purple-200 z-0">
                    {stores.length > 0 ? (
                    <MapContainer
                    center={userLocation || [36.8065, 10.1815]}  // Use user location if available
                    zoom={12}
                    style={{ height: "100%", width: "100%" }}
                    zoomControl={false}
                    ref={mapRef}
                      >
                      <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
                      />

                    {filteredStores.map(store => {
                      const defaultPromo = getDefaultPromotion(store.id);
                      const allPromos = getStorePromotions(store.id);
                      
                      return (
                        <Marker
                          key={store.id}
                          position={[store.latitude, store.longitude] as [number, number]}
                          icon={createCustomIcon(store.category)}
                        ><Popup>
  <div className="min-w-[320px] p-3">
    {/* Store Info Card - Always visible */}
    <StoreInfoCard
      store={store}
      onFollowToggle={handleFollowToggle}
      isFollowing={storeFollowData[store.id]?.isFollowing || false}
      followerCount={storeFollowData[store.id]?.followerCount || 0}
      loadingFollow={storeFollowData[store.id]?.loading || false}
    />

                              {/* Default Promotion Card */}
                              {defaultPromo && (
                                <PromotionCard promotion={defaultPromo} onRequestNow={handleRequestNow} />
                              )}

                              {/* View All Promotions Button */}
                              {allPromos.length > 0 && (
                                <button
                                  onClick={() => handleShowPromotions(store)}
                                  className="w-full bg-white border-2 border-purple-500 text-purple-600 hover:bg-purple-50 px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2"
                                >
                                  <Tag className="h-4 w-4" />
                                  {t('viewAllPromotions')} ({allPromos.length})
                                </button>
                              )}
                              
                            </div>
                          </Popup>
                        </Marker>
                        
                      );
                      
                      
                    })
            }
            {/* Add this inside MapContainer, after the stores mapping */}
{userLocation && (
  <Marker
    position={userLocation}
    icon={L.divIcon({
      html: `
        <div style="
          background-color: #3b82f6;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 4px solid white;
          box-shadow: 0 2px 10px rgba(59, 130, 246, 0.5);
          animation: pulse 2s infinite;
        "></div>
      `,
      className: 'user-location-marker',
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    })}
  >
    <Popup>
      <div className="text-center">
        <p className="font-bold text-blue-600">{t('yourLocation')}</p>
      </div>
    </Popup>
  </Marker>
)}
          </MapContainer>
          
        ) : (
          <div className="flex items-center justify-center h-full bg-gradient-to-br from-purple-50 to-pink-50">
            <div className="text-center">
              <Store className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-medium text-gray-900 mb-2">No Stores Available</h3>
              <p className="text-gray-600">Unable to load stores</p>
            </div>
          </div>
        )}
      </div>
      <div>
      

     {/* Single Filter Button with Active Count Badge */}
{/* Filter Button */}
<button
  onClick={() => setShowFilters(!showFilters)}
  className={`fixed top-12 right-6 z-[1000] p-4 rounded-full shadow-lg hover:shadow-xl transition-all border-2 ${
    showFilters ? 'bg-purple-500 text-white border-purple-600' : 'bg-white text-gray-600 border-gray-200'
  }`}
>
<button
  onClick={(e) => {
    e.stopPropagation();   // ⛔ prevents opening the filters
    setShowListView(!showListView);
  }}
  className={`fixed top-28 right-6 z-[1000] p-4 rounded-full shadow-lg hover:shadow-xl transition-all border-2 ${
    showListView ? 'bg-purple-500 text-white border-purple-600' : 'bg-white text-gray-600 border-gray-200'
  }`}
  title={showListView ? t('mapView') : t('listView')}
>
  {showListView ? <MapPinned className="h-6 w-6" /> : <Store className="h-6 w-6" />}
</button>

  <Filter className="h-6 w-6" />
  {(selectedCategory || showOnlyWithPromotions || priceFilterEnabled || userLocation) && (
    <span className="absolute -top-1 -right-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center shadow-lg animate-pulse">
      {[selectedCategory, showOnlyWithPromotions, priceFilterEnabled, userLocation].filter(Boolean).length}
    </span>
  )}
</button>

{/* Filters Panel - Compact & Scrollable */}
{showFilters && (
  <div className="fixed top-6 right-24 z-[1000] bg-white rounded-2xl shadow-2xl border-2 border-purple-200 w-80 max-h-[calc(100vh-3rem)] overflow-hidden flex flex-col">
    {/* Header - Fixed */}
    <div className="flex justify-between items-center p-4 border-b border-gray-200">
      <h3 className="text-lg font-bold text-gray-900">{t('filters')}</h3>
      <button onClick={() => setShowFilters(false)}>
        <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
      </button>
    </div>

    {/* Scrollable Content */}
    <div className="overflow-y-auto flex-1 p-4 space-y-4">
      {/* Category Filter */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-900 flex items-center gap-1">
          <Store className="h-3 w-3 text-purple-500" />
          {t('filterByCategory')}
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`flex items-center justify-center space-x-1 px-2 py-1.5 rounded-lg border-2 transition-all text-xs ${
              selectedCategory === null
                ? 'bg-purple-100 border-purple-500 text-purple-800 font-medium'
                : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'
            }`}
          >
            <Store className="h-3 w-3" />
            <span>{t('all')}</span>
          </button>
          
          <button onClick={() => setSelectedCategory('RESTAURANTS_CAFES')} className={`flex items-center justify-center space-x-1 px-2 py-1.5 rounded-lg border-2 transition-all text-xs ${selectedCategory === 'RESTAURANT' ? 'bg-red-100 border-red-500 text-red-800 font-medium' : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'}`}>
            <span>🍽️</span><span>{t('restaurantscafes')}</span>
          </button>

          <button onClick={() => setSelectedCategory('FASHION_CLOTHING')} className={`flex items-center justify-center space-x-1 px-2 py-1.5 rounded-lg border-2 transition-all text-xs ${selectedCategory === 'FASHION_CLOTHING' ? 'bg-purple-100 border-purple-500 text-purple-800 font-medium' : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'}`}>
            <span>👕</span><span>{t('fashionClothing')}</span>
          </button>

          <button onClick={() => setSelectedCategory('SUPERMARKETS')} className={`flex items-center justify-center space-x-1 px-2 py-1.5 rounded-lg border-2 transition-all text-xs ${selectedCategory === 'SUPERMARKET' ? 'bg-green-100 border-green-500 text-green-800 font-medium' : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'}`}>
            <span>🛒</span><span>{t('supermarket')}</span>
          </button>

          <button onClick={() => setSelectedCategory('SPORT_FITNESS')} className={`flex items-center justify-center space-x-1 px-2 py-1.5 rounded-lg border-2 transition-all text-xs ${selectedCategory === 'GYM' ? 'bg-orange-100 border-orange-500 text-orange-800 font-medium' : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'}`}>
            <span>💪</span><span>{t('sportFitness')}</span>
          </button>

          <button onClick={() => setSelectedCategory('SERVICES')} className={`flex items-center justify-center space-x-1 px-2 py-1.5 rounded-lg border-2 transition-all text-xs ${selectedCategory === 'SERVICES' ? 'bg-cyan-100 border-cyan-500 text-cyan-800 font-medium' : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'}`}>
            <span>🔧</span><span>{t('services')}</span>
          </button>

          <button onClick={() => setSelectedCategory('HOME_DECOR')} className={`flex items-center justify-center space-x-1 px-2 py-1.5 rounded-lg border-2 transition-all text-xs ${selectedCategory === 'FURNITURE' ? 'bg-lime-100 border-lime-500 text-lime-800 font-medium' : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'}`}>
            <span>🛋️</span><span>{t('homeDecor')}</span>
          </button>

          <button onClick={() => setSelectedCategory('BEAUTY_CARE')} className={`flex items-center justify-center space-x-1 px-2 py-1.5 rounded-lg border-2 transition-all text-xs ${selectedCategory === 'BEAUTY_CARE' ? 'bg-pink-100 border-pink-500 text-pink-800 font-medium' : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'}`}>
            <span>💄</span><span>{t('beautyCare')}</span>
          </button>
           <button onClick={() => setSelectedCategory('ENTERTAINMENT')} className={`flex items-center justify-center space-x-1 px-2 py-1.5 rounded-lg border-2 transition-all text-xs ${selectedCategory === 'ENTERTAINMENT' ? 'bg-pink-100 border-pink-500 text-pink-800 font-medium' : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'}`}>
            <span>🎮</span><span>{t('entertainment')}</span>
          </button>
        </div>
      </div>

      <div className="border-t border-gray-200"></div>

      {/* Promotions Filter - One Line */}
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-gray-900 flex items-center gap-1">
          <Tag className="h-3 w-3 text-purple-500" />
          {t('showOnlyWithPromotions')}
        </label>
        <button
          onClick={() => setShowOnlyWithPromotions(!showOnlyWithPromotions)}
          className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
            showOnlyWithPromotions
              ? 'bg-purple-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {showOnlyWithPromotions ? t('active') : t('inactive')}
        </button>
      </div>

      <div className="border-t border-gray-200"></div>

      {/* Price Filter - One Line */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-gray-900 flex items-center gap-1">
            <Coins className="h-3 w-3 text-green-500" />
            {t('filterByPrice')}
          </label>
          <button
            onClick={() => setPriceFilterEnabled(!priceFilterEnabled)}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
              priceFilterEnabled
                ? 'bg-green-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {priceFilterEnabled ? t('active') : t('inactive')}
          </button>
        </div>
        
        {priceFilterEnabled && (
          <div className="bg-green-50 p-2 rounded-lg border border-green-200">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-700">{t('maxPrice')}</span>
              <span className="text-sm font-bold text-green-600">
                {maxPrice ? `${maxPrice} TND` : t('any')}
              </span>
            </div>
            <input
              type="range"
              min="5"
              max="100"
              step="5"
              value={maxPrice || 100}
              onChange={(e) => setMaxPrice(parseInt(e.target.value))}
              className="w-full h-2 bg-green-200 rounded-lg appearance-none cursor-pointer accent-green-500"
            />
          </div>
        )}
        {/* Address Filter */}
<div className="space-y-2">
  <label className="text-xs font-bold text-gray-900 flex items-center gap-1">
    <MapPin className="h-3 w-3 text-blue-500" />
    {t('filterByAddress')}
  </label>
  <input
    type="text"
    value={addressFilter}
    onChange={(e) => setAddressFilter(e.target.value)}
    placeholder={t('enterAddress') || "Enter city or address..."}
    className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none"
  />
  {addressFilter && (
    <button
      onClick={() => setAddressFilter('')}
      className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
    >
      <X className="h-3 w-3" />
      {t('clear')}
    </button>
  )}
</div>
      </div>
    </div>

    {/* Action Buttons - Fixed at Bottom */}
    {(selectedCategory || showOnlyWithPromotions || priceFilterEnabled || userLocation) && (
      <div className="p-4 border-t border-gray-200 flex gap-2">
        <button
          onClick={() => setShowFilters(false)}
          className="flex-1 px-3 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-medium hover:from-purple-600 hover:to-pink-600 transition-all flex items-center justify-center gap-1 text-sm"
        >
          {t('apply')}
        </button>
        <button
        // Update the clearAll button to include addressFilter
        onClick={() => {
          setSelectedCategory(null);
          setShowOnlyWithPromotions(false);
          setPriceFilterEnabled(false);
          setMaxPrice(null);
          setUserLocation(null);
          setAddressFilter(''); // Add this line
        }}
          className="flex-1 px-3 py-2 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-lg font-medium hover:from-red-600 hover:to-pink-600 transition-all flex items-center justify-center gap-1 text-sm"
        >
          <X className="h-3 w-3" />
          {t('clearAll')}
        </button>
      </div>
    )}
  </div>
)}
{/* List View */}
{showListView && (
   <div className="fixed top-0 left-0 right-0 bottom-0 lg:left-64 z-[999] bg-white overflow-hidden flex flex-col">

    {/* Header */}
    <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4 md:p-6 shadow-lg">
      <div className="max-w-7xl mx-auto px-3 md:px-6">
        <h2 className="text-xl md:text-2xl font-bold mb-1">
          {t('availablePromotions') || 'Available Promotions'}
        </h2>
        <p className="text-sm text-white/90">
          {getAllPromotionsWithStores().length} {t('promotionsFound') || 'promotions found'}
        </p>
      </div>
    </div>

    {/* Scrollable List */}
    <div className="flex-1 overflow-y-auto p-3 md:p-6 bg-gradient-to-br from-purple-50 to-pink-50">
      <div className="max-w-7xl mx-auto px-3 md:px-6 space-y-3 md:space-y-4">
        {getAllPromotionsWithStores().length === 0 ? (
          <div className="text-center py-12">
            <Store className="h-12 w-12 md:h-16 md:w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg md:text-xl font-bold text-gray-700 mb-2">
              {t('noPromotionsFound') || 'No Promotions Found'}
            </h3>
            <p className="text-sm md:text-base text-gray-600">
              {t('tryAdjustingFilters') || 'Try adjusting your filters'}
            </p>
          </div>
        ) : (
            getAllPromotionsWithStores()
            .slice(0, visiblePromotionsCount)
            .map((promo) => (
            <div key={`${promo.id}-${promo.store.id}`} className="bg-white rounded-xl border-2 border-purple-200 overflow-hidden hover:shadow-xl transition-all">
              <div className="p-3 md:p-4">
                {/* Store Header */}
                {/* Store Header */}
<div className="space-y-2 mb-3 md:mb-4 pb-2 md:pb-3 border-b border-gray-200">
  <div className="flex items-center gap-2 md:gap-3">
    {promo.store.logoUrl && (
      <img 
        src={promo.store.logoUrl} 
        alt={promo.store.name}
        className="w-10 h-10 md:w-12 md:h-12 rounded-lg object-cover border-2 border-purple-100 flex-shrink-0"
      />
    )}
    <div className="flex-1 min-w-0">
      <h3 className="font-bold text-sm md:text-base text-gray-900 truncate">{promo.store.name}</h3>
      <p className="text-xs text-gray-600 flex items-center gap-1 truncate">
        <MapPin className="h-3 w-3 flex-shrink-0" />
        <span className="truncate">{promo.store.address}</span>
      </p>
    </div>
  </div>

  {/* Follower Count and Follow Button */}
  <div className="flex items-center justify-between gap-2">
    <div className="flex items-center gap-2">
      <Heart className="h-3 w-3 md:h-4 md:w-4 text-purple-500" />
      <span className="text-xs md:text-sm font-medium text-gray-700">
        {storeFollowData[promo.store.id]?.followerCount || 0} {(storeFollowData[promo.store.id]?.followerCount || 0) === 1 ? t('follower') : t('followers')}
      </span>
    </div>
    <button
      onClick={(e) => {
        e.stopPropagation();
        handleFollowToggle(promo.store.id);
      }}
      disabled={storeFollowData[promo.store.id]?.loading || false}
      className={`flex items-center gap-1 px-2 md:px-3 py-1 md:py-1.5 rounded-full text-xs font-medium transition-all ${
        storeFollowData[promo.store.id]?.isFollowing
          ? 'bg-purple-100 text-purple-700 hover:bg-purple-200'
          : 'bg-white border-2 border-purple-300 text-purple-600 hover:bg-purple-50'
      } ${storeFollowData[promo.store.id]?.loading ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <Heart className={`h-3 w-3 ${storeFollowData[promo.store.id]?.isFollowing ? 'fill-current' : ''}`} />
      <span>{storeFollowData[promo.store.id]?.isFollowing ? t('following') : t('follow')}</span>
    </button>
  </div>

  {/* Delivery Status */}
  <div className={`flex items-center gap-2 px-2 md:px-3 py-1.5 md:py-2 rounded-lg ${
    promo.store.isSupportDelivery 
      ? 'bg-green-100 border-2 border-green-300' 
      : 'bg-gray-100 border-2 border-gray-300'
  }`}>
    <Truck className={`h-3 w-3 md:h-4 md:w-4 ${promo.store.isSupportDelivery ? 'text-green-600' : 'text-gray-500'}`} />
    <span className={`text-xs md:text-sm font-medium ${
      promo.store.isSupportDelivery ? 'text-green-700' : 'text-gray-600'
    }`}>
      {promo.store.isSupportDelivery ? `✓ ${t('deliveryAvailable')}` : `✗ ${t('noDelivery')}`}
    </span>
  </div>
</div>

                {/* Promotion Content */}
                <div className="flex gap-3 md:gap-4">

                      {promo.imageUrl && (
                        <div className="w-32 h-32 md:w-20 md:h-20 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                          <img 
                            src={promo.imageUrl} 
                            alt={promo.title}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      )}
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2 gap-2">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-base md:text-lg text-gray-900 mb-1 line-clamp-1">{promo.title}</h4>
                        <p className="text-xs md:text-sm text-gray-600 line-clamp-1">{promo.productName}</p>
                      </div>
                      <span className="px-2 md:px-3 py-1 bg-red-100 text-red-800 text-xs md:text-sm font-bold rounded-full flex-shrink-0">
                        -{promo.discountPercent.toFixed(0)}%
                      </span>
                    </div>

                    {promo.description && (
                      <p className="text-xs md:text-sm text-gray-600 mb-2 md:mb-3 line-clamp-2">{promo.description}</p>
                    )}

                    <div className="flex items-center gap-3 md:gap-4 mb-2 md:mb-3">
                      <div>
                        <span className="text-lg md:text-2xl font-bold text-green-600 block">
                          {promo.newPrice} TND
                        </span>
                        <span className="text-xs md:text-sm text-gray-500 line-through">
                          {promo.initialPrice} TND
                        </span>
                      </div>
                    </div>

                    {promo.isLimited && (
                      <div className="flex items-center gap-2 mb-2 md:mb-3 text-xs md:text-sm text-gray-600">
                        <Package className="h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
                        <span>
                          {t('remaining')}: {promo.availableQuantity}/{promo.totalQuantity}
                        </span>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleRequestNow(promo)}
                        className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-3 md:px-4 py-2 rounded-lg font-medium transition-all text-xs md:text-sm"
                      >
                        {t('requestNow') || 'Request Now'}
                      </button>
                      <button
                        onClick={() => {
                          setShowListView(false);
                          if (mapRef.current) {
                            mapRef.current.flyTo([promo.store.latitude, promo.store.longitude], 13, {
                              duration: 1.5
                            });
                          }
                        }}
                        className="p-2 bg-white border-2 border-purple-300 text-purple-600 rounded-lg hover:bg-purple-50 transition-all flex items-center justify-center flex-shrink-0"
                        title="View on Map"
                      >
                        <MapPin className="h-4 w-4 md:h-5 md:w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
          
        )}
         {/* See More Button */}
            {visiblePromotionsCount < getAllPromotionsWithStores().length && (
              <div className="flex justify-center py-6">
                <button
                  onClick={loadMorePromotions}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-6 md:px-8 py-3 md:py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
                >
                  <span>{t('seeMore') || 'See More'}</span>
                  <span className="bg-white/20 px-2 py-1 rounded-full text-sm">
                    +{Math.min(10, getAllPromotionsWithStores().length - visiblePromotionsCount)}
                  </span>
                </button>
              </div>
            )}
              {/* Showing indicator */}
            <div className="text-center py-4 text-sm text-gray-600">
              {t('showing') || 'Showing'} {Math.min(visiblePromotionsCount, getAllPromotionsWithStores().length)} {t('of') || 'of'} {getAllPromotionsWithStores().length} {t('promotions') || 'promotions'}
            </div>
      </div>
    </div>
  </div>
)}
      {/* Promotions Modal */}
{showPromotionsModal && (
  <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-[2000] p-4">
    <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
      <div className="sticky top-0 bg-white border-b border-gray-200 p-4 md:p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Promotions for {selectedStoreName}
            </h2>
            <p className="text-gray-600 text-xs md:text-sm mt-1">
              {selectedStorePromotions.length} Active Promotions
            </p>
          </div>
          <button
            onClick={() => setShowPromotionsModal(false)}
            className="text-gray-400 hover:text-gray-600 text-2xl md:text-3xl"
          >
            ×
          </button>
        </div>
      </div>

      <div className="p-4 md:p-6 space-y-4">
        {selectedStorePromotions.map((promo) => (
          <div key={promo.id} className="border-2 border-gray-200 rounded-xl p-4 hover:border-purple-300 transition-all">
           
            {promo.imageUrl && (
  <div className="w-full h-40 rounded-lg mb-4 bg-gradient-to-br from-purple-200 to-pink-200 flex items-center justify-center">
    <img
      src={promo.imageUrl}
      alt={promo.title}
      className="max-h-full max-w-full object-contain"
    />
  </div>
)}

            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="font-bold text-base md:text-lg text-gray-900 mb-1">{promo.title}</h3>
                <p className="text-sm text-gray-600">{promo.productName}</p>
              </div>
              {promo.isDefault && (
                <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded-full ml-2">
                  Default
                </span>
              )}
            </div>

            {promo.description && (
              <p className="text-sm text-gray-600 mb-3">{promo.description}</p>
            )}

            <div className="flex items-center gap-3 mb-3 flex-wrap">
              <div className="flex-1 min-w-[120px]">
                <span className="text-xl md:text-2xl font-bold text-green-600">
                  {promo.newPrice} TND
                </span>
                <span className="text-sm text-gray-500 line-through ml-2">
                  {promo.initialPrice} TND
                </span>
              </div>
              <span className="px-3 py-1 bg-red-100 text-red-800 text-sm font-bold rounded-full">
                -{promo.discountPercent.toFixed(0)}%
              </span>
            </div>

            {promo.isLimited && (
              <div className="flex items-center gap-2 mb-3 text-sm text-gray-600">
                <Package className="h-4 w-4 flex-shrink-0" />
                <span>
                  Remaining: {promo.availableQuantity}/{promo.totalQuantity}
                </span>
              </div>
            )}

            <div className="flex items-center gap-2 mb-4 text-xs text-gray-500">
              <Clock className="h-4 w-4 flex-shrink-0" />
              <span className="break-words">
                Valid until: {new Date(promo.endTime).toLocaleString()}
              </span>
            </div>
              <button
                onClick={() => handleRequestNow(promo)}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-4 py-3 rounded-lg font-medium transition-all text-sm md:text-base"
              >
                Request Now
              </button>
            
          </div>
        ))}

      </div>
    </div>
  </div>
)}

    </div>
        </div>
        </div>
        {showCodePopup && (
  <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black bg-opacity-50">
    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 md:p-8">
      <div className="text-center">
        <div className="mb-4">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <span className="text-3xl">✓</span>
          </div>
        </div>
        
        <h2 className="text-2xl font-bold mb-2 text-gray-900">
          {t('success')}!
        </h2>
        
        <p className="text-gray-600 mb-6">
          {t('promotionCodeGenerated')}
        </p>

        <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-6 mb-6">
          <p className="text-xs text-gray-600 mb-2">{t('yourCode')}</p>
          <p className="text-4xl font-bold font-mono text-purple-600 mb-4">
            {generatedCode}
          </p>
          <button
            onClick={() => navigator.clipboard.writeText(generatedCode)}
            className="text-sm text-purple-600 hover:text-purple-700 font-medium"
          >
          </button>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-left">
          <p className="text-sm text-blue-900">
            <strong>{t('howToRedeem')}:</strong> {t('showCodeToMerchant')}
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setShowCodePopup(false)}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-lg hover:from-purple-600 hover:to-pink-600"
          >
            {t('gotIt')}
          </button>
        </div>
      </div>
    </div>
  </div>
)}
    </Layout>
  );
};

export default StoresMapFullScreen;