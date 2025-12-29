import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { toast } from '../components/ui/use-toast';
import { 
  User, 
  Mail, 
  Calendar, 
  ChevronLeft,
  ChevronRight,
  Heart, 
  Store, 
  Tag,
  MapPin,
  Phone,
  Clock,
  Package,
  Sparkles,
  Settings,
  Bell,
  X,
  CheckCircle,
  TrendingUp,
  Star,
  Plus,
  Trash2
} from 'lucide-react';
import axios from 'axios';

interface UserData {
  id: number;
  email: string;
  firstname: string;
  lastname: string;
  roles: string[];
  createdDate?: string;
}

interface StoreData {
  id: number;
  name: string;
  address: string;
  category: string;
  logoUrl?: string;
  phoneNumber?: string;
  followerCount: number;
  hasActiveSubscription: boolean;
}

interface PromotionRequestData {
  id: number;
  requestCode: string;
  status: string;
  createdAt: string;
  redeemedAt?: string;
  promotionTitle: string;
  promotionDiscountPercentage: number;
  storeName: string;
}

interface ReviewData {
  id: number;
  rating: number;
  comment: string;
  storeId: number;
  storeName: string;
  storeLogoUrl?: string;
  createdAt: string;
}

const UserProfile: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [user, setUser] = useState<UserData | null>(null);
  const [followedStores, setFollowedStores] = useState<StoreData[]>([]);
  const [recentDeals, setRecentDeals] = useState<PromotionRequestData[]>([]);
  const [myReviews, setMyReviews] = useState<ReviewData[]>([]);
  const [loading, setLoading] = useState(true);
  // Add with other state declarations
const [phoneNumber, setPhoneNumber] = useState('');
const [address, setAddress] = useState('');
const [showDeliveryModal, setShowDeliveryModal] = useState(false);
const [hasDeliveryInfo, setHasDeliveryInfo] = useState(false);
const [touchStart, setTouchStart] = useState(0);
const [touchEnd, setTouchEnd] = useState(0);
const [isTransitioning, setIsTransitioning] = useState(false);
const [currentSlide, setCurrentSlide] = useState(0);
const [slidesPerView, setSlidesPerView] = useState(1);
  
  // Review modal states
  const [showAddReview, setShowAddReview] = useState(false);
  const [availableStores, setAvailableStores] = useState<StoreData[]>([]);
  const [selectedStoreForReview, setSelectedStoreForReview] = useState<number | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  useEffect(() => {
    fetchUserData();
  }, []);

  useEffect(() => {
  const updateSlidesPerView = () => {
    const width = window.innerWidth;
    if (width >= 1024) setSlidesPerView(3);      // Desktop: 3 items
    else if (width >= 640) setSlidesPerView(2);  // Tablet: 2 items
    else setSlidesPerView(1);                     // Mobile: 1 item
  };

  updateSlidesPerView();
  window.addEventListener('resize', updateSlidesPerView);
  return () => window.removeEventListener('resize', updateSlidesPerView);
}, []);

const totalSlides = Math.ceil(followedStores.length / slidesPerView);

const goToSlide = (slideIndex: number) => {
  if (isTransitioning) return;
  setCurrentSlide(Math.max(0, Math.min(slideIndex, totalSlides - 1)));
};

const goToNext = () => {
  if (currentSlide < totalSlides - 1) {
    setIsTransitioning(true);
    goToSlide(currentSlide + 1);
    setTimeout(() => setIsTransitioning(false), 500);
  }
};

const goToPrev = () => {
  if (currentSlide > 0) {
    setIsTransitioning(true);
    goToSlide(currentSlide - 1);
    setTimeout(() => setIsTransitioning(false), 500);
  }
};

const handleTouchStart = (e: React.TouchEvent) => {
  setTouchStart(e.targetTouches[0].clientX);
  setTouchEnd(e.targetTouches[0].clientX);
};

const handleTouchMove = (e: React.TouchEvent) => {
  setTouchEnd(e.targetTouches[0].clientX);
};

const handleTouchEnd = () => {
  const swipeThreshold = 50;
  const swipeDistance = touchStart - touchEnd;

  if (Math.abs(swipeDistance) > swipeThreshold) {
    if (swipeDistance > 0) goToNext();
    else goToPrev();
  }
};
useEffect(() => {
  if (currentSlide >= totalSlides) {
    setCurrentSlide(Math.max(0, totalSlides - 1));
  }
}, [totalSlides, currentSlide]);
  const fetchUserData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      // Get user from localStorage
      const userData = {
        id: parseInt(localStorage.getItem('userId') || '0'),
        email: localStorage.getItem('email') || '',
        firstname: localStorage.getItem('firstname') || '',
        lastname: localStorage.getItem('lastname') || '',
        roles: JSON.parse(localStorage.getItem('roles') || '[]')
      };
      setUser(userData);

      // Fetch followed stores
      const followedResponse = await axios.get(
        'http://localhost:8080/api/v1/stores/following',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setFollowedStores(followedResponse.data);

      // Fetch recent deals
      const dealsResponse = await axios.get(
        'http://localhost:8080/api/v1/promotions/my-requests',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setRecentDeals(dealsResponse.data.slice(0, 5));

      // Fetch user reviews
      const reviewsResponse = await axios.get(
        'http://localhost:8080/api/v1/reviews/my-reviews',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMyReviews(reviewsResponse.data);

      // Add inside fetchUserData function, after fetching reviews
try {
  const deliveryResponse = await axios.get(
    'http://localhost:8080/api/v1/userdeliveryinfo',
    { headers: { Authorization: `Bearer ${token}` } }
  );
  setPhoneNumber(deliveryResponse.data.phoneNumber || '');
  setAddress(deliveryResponse.data.address || '');
  setHasDeliveryInfo(!!(deliveryResponse.data.phoneNumber && deliveryResponse.data.address));
} catch (error) {
  console.error('Error fetching delivery info:', error);
}
      // Fetch stores that user hasn't reviewed yet
      const storesResponse = await axios.get(
        'http://localhost:8080/api/v1/stores',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const allStores = storesResponse.data;
      const reviewedStoreIds = reviewsResponse.data.map((r: ReviewData) => r.storeId);
      const unreviewed = allStores.filter((s: StoreData) => 
        !reviewedStoreIds.includes(s.id) && s.hasActiveSubscription
      );
      setAvailableStores(unreviewed);

    } catch (error) {
      console.error('Error fetching user data:', error);
      toast({
        title: t('error'),
        description: t('failedToLoadData'),
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUnfollow = async (storeId: number) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `http://localhost:8080/api/v1/stores/${storeId}/unfollow`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setFollowedStores(prev => prev.filter(s => s.id !== storeId));
      toast({
        title: t('success'),
        description: t('unfollowedSuccessfully')
      });
    } catch (error) {
      console.error('Error unfollowing store:', error);
      toast({
        title: t('error'),
        description: t('unfollowFailed'),
        variant: 'destructive'
      });
    }
  };


  const handleUpdateDeliveryInfo = async () => {
  try {
    const token = localStorage.getItem('token');
    await axios.put(
      'http://localhost:8080/api/v1/userdeliveryinfo',
      {
        phoneNumber,
        address
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    setHasDeliveryInfo(!!(phoneNumber && address));
    setShowDeliveryModal(false);
    
    toast({
      title: t('success'),
      description: t('deliveryInfoUpdated')
    });
  } catch (error: any) {
    console.error('Error updating delivery info:', error);
    toast({
      title: t('error'),
      description: error.response?.data?.message || t('updateFailed'),
      variant: 'destructive'
    });
  }
};
  const handleSubmitReview = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        'http://localhost:8080/api/v1/reviews',
        {
          storeId: selectedStoreForReview,
          rating,
          comment
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      toast({
        title: t('success'),
        description: t('reviewSubmitted')
      });
      
      setShowAddReview(false);
      setRating(0);
      setComment('');
      setSelectedStoreForReview(null);
      fetchUserData();
    } catch (error: any) {
      console.error('Error submitting review:', error);
      toast({
        title: t('error'),
        description: error.response?.data?.message || t('reviewFailed'),
        variant: 'destructive'
      });
    }

    
  };
  

  const handleDeleteReview = async (reviewId: number) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `http://localhost:8080/api/v1/reviews/${reviewId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      toast({
        title: t('success'),
        description: t('reviewDeleted')
      });
      
      fetchUserData();
    } catch (error) {
      console.error('Error deleting review:', error);
      toast({
        title: t('error'),
        description: t('deleteFailed'),
        variant: 'destructive'
      });
    }
  };

  const renderStars = (rating: number, interactive: boolean = false, onRate?: (r: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => interactive && onRate?.(star)}
            className={`${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition-transform`}
            disabled={!interactive}
          >
            <span className={`text-2xl ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}>
              ★
            </span>
          </button>
        ))}
      </div>
    );
  };

  const getCategoryIcon = (category: string) => {
    const icons: { [key: string]: string } = {
      RESTAURANT: '🍽️',
      CAFE: '☕',
      CLOTHING: '👕',
      SUPERMARKET: '🛒',
      GYM: '💪',
      SERVICES: '🔧',
      FURNITURE: '🛋️',
      BEAUTY: '💄'
    };
    return icons[category] || '🏪';
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      RESTAURANT: 'from-red-500 to-orange-500',
      CAFE: 'from-amber-500 to-yellow-500',
      CLOTHING: 'from-purple-500 to-pink-500',
      SUPERMARKET: 'from-green-500 to-emerald-500',
      GYM: 'from-orange-500 to-red-500',
      SERVICES: 'from-cyan-500 to-blue-500',
      FURNITURE: 'from-lime-500 to-green-500',
      BEAUTY: 'from-pink-500 to-rose-500'
    };
    return colors[category] || 'from-gray-500 to-gray-600';
  };

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'REDEEMED':
        return 'bg-green-100 text-green-800';
      case 'EXPIRED':
        return 'bg-gray-100 text-gray-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
        <div className="max-w-7xl mx-auto px-3 md:px-6 py-4 md:py-8 space-y-4 md:space-y-6">
          
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-1 md:mb-2">
                {t('myProfile') || 'My Profile'}
              </h1>
              <p className="text-sm md:text-base text-gray-600">
                {t('manageYourAccount') || 'Manage your account and preferences'}
              </p>
            </div>
       
          </div>

          {/* User Info Card */}
          <Card className="border-2 border-purple-200 shadow-lg">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6">
                <div className="w-16 h-16 md:w-24 md:h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg">
                  <User className="h-8 w-8 md:h-12 md:w-12 text-white" />
                </div>
                
                <div className="flex-1 w-full">
                  <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">
                    {user?.firstname} {user?.lastname}
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4">
                    <div className="flex items-center gap-2 text-sm md:text-base text-gray-600">
                      <Mail className="h-4 w-4 text-purple-500" />
                      <span className="truncate">{user?.email}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm md:text-base text-gray-600">
                      <Sparkles className="h-4 w-4 text-pink-500" />
                      <span>
                        {user?.roles.map(role => (
                          <Badge key={role} className="bg-gradient-to-r from-purple-500 to-pink-500 text-white mr-1">
                            {role}
                          </Badge>
                        ))}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          {/* Delivery Info Card */}
<Card className="border-2 border-blue-200 shadow-lg">
  <CardHeader>
    <div className="flex items-center justify-between">
      <CardTitle className="text-lg md:text-xl flex items-center gap-2">
        <MapPin className="h-5 w-5 text-blue-500" />
        {t('deliveryInformation') || 'Delivery Information'}
      </CardTitle>
      <Button
        size="sm"
        variant="outline"
        onClick={() => setShowDeliveryModal(true)}
        className="border-2 border-blue-300 hover:bg-blue-50"
      >
        <Settings className="h-4 w-4 mr-2" />
        {hasDeliveryInfo ? t('update') : t('add')}
      </Button>
    </div>
  </CardHeader>
  <CardContent>
    {hasDeliveryInfo ? (
      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <Phone className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-gray-600">{t('phoneNumber')}</p>
            <p className="text-sm font-medium text-gray-900">{phoneNumber}</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <MapPin className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-gray-600">{t('deliveryAddress')}</p>
            <p className="text-sm font-medium text-gray-900">{address}</p>
          </div>
        </div>
      </div>
    ) : (
      <div className="text-center py-6">
        <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
        <p className="text-sm text-gray-600 mb-3">
          {t('noDeliveryInfoYet') || 'Add your delivery information to request delivery'}
        </p>
        <Button
          onClick={() => setShowDeliveryModal(true)}
          className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
        >
          <Plus className="h-4 w-4 mr-2" />
          {t('addDeliveryInfo') || 'Add Delivery Info'}
        </Button>
      </div>
    )}
  </CardContent>
</Card>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            <Card className="border-l-4 border-purple-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs md:text-sm font-medium text-gray-600 flex items-center gap-2">
                  <Heart className="h-3 w-3 md:h-4 md:w-4" />
                  {t('following') || 'Following'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl md:text-2xl font-bold text-purple-600">
                  {followedStores.length}
                </div>
                <p className="text-xs text-gray-500 mt-1">{t('stores') || 'stores'}</p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-green-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs md:text-sm font-medium text-gray-600 flex items-center gap-2">
                  <Tag className="h-3 w-3 md:h-4 md:w-4" />
                  {t('totalDeals') || 'Total Deals'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl md:text-2xl font-bold text-green-600">
                  {recentDeals.length}
                </div>
                <p className="text-xs text-gray-500 mt-1">{t('requested') || 'requested'}</p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-yellow-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs md:text-sm font-medium text-gray-600 flex items-center gap-2">
                  <Star className="h-3 w-3 md:h-4 md:w-4" />
                  {t('customerReviews') || 'Reviews'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl md:text-2xl font-bold text-yellow-600">
                  {myReviews.length}
                </div>
                <p className="text-xs text-gray-500 mt-1">{t('written') || 'written'}</p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-orange-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs md:text-sm font-medium text-gray-600 flex items-center gap-2">
                  <TrendingUp className="h-3 w-3 md:h-4 md:w-4" />
                  {t('savings') || 'Savings'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl md:text-2xl font-bold text-orange-600">
                  {recentDeals.length > 0 
                    ? (recentDeals.reduce((sum, deal) => sum + deal.promotionDiscountPercentage, 0) / recentDeals.length).toFixed(0)
                    : 0}%
                </div>
                <p className="text-xs text-gray-500 mt-1">{t('avgDiscount') || 'average'}</p>
              </CardContent>
            </Card>
          </div>

          {/* Followed Stores */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg md:text-xl flex items-center gap-2">
                  <Heart className="h-5 w-5 text-purple-500" />
                  {t('followedStores') || 'Followed Stores'}
                </CardTitle>
                <Badge variant="outline" className="text-xs md:text-sm">
                  {followedStores.length} {t('stores') || 'stores'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {followedStores.length === 0 ? (
                <div className="text-center py-8 md:py-12">
                  <Heart className="h-12 w-12 md:h-16 md:w-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-sm md:text-base text-gray-600 mb-4">
                    {t('noFollowedStores') || 'You\'re not following any stores yet'}
                  </p>
                  <Button
                    onClick={() => navigate('/map')}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                  >
                    {t('exploreStores') || 'Explore Stores'}
                  </Button>
                </div>
              ) : (
                <div className="relative">
  {/* Previous Button */}
  {currentSlide > 0 && (
    <button
      onClick={goToPrev}
      disabled={isTransitioning}
      className="hidden lg:flex absolute left-0 top-1/2 -translate-y-1/2 -translate-x-5 bg-white hover:bg-purple-50 rounded-full p-3 shadow-xl z-20 transition-all border-2 border-purple-200 hover:border-purple-400 disabled:opacity-50"
    >
      <ChevronLeft className="h-5 w-5 text-purple-600" />
    </button>
  )}

  {/* Next Button */}
  {currentSlide < totalSlides - 1 && (
    <button
      onClick={goToNext}
      disabled={isTransitioning}
      className="hidden lg:flex absolute right-0 top-1/2 -translate-y-1/2 translate-x-5 bg-white hover:bg-purple-50 rounded-full p-3 shadow-xl z-20 transition-all border-2 border-purple-200 hover:border-purple-400 disabled:opacity-50"
    >
      <ChevronRight className="h-5 w-5 text-purple-600" />
    </button>
  )}

  {/* Carousel Container */}
  <div 
    className="overflow-hidden touch-pan-y"
    onTouchStart={handleTouchStart}
    onTouchMove={handleTouchMove}
    onTouchEnd={handleTouchEnd}
  >
    <div 
      className="flex transition-transform duration-500 ease-out"
      style={{ transform: `translateX(-${currentSlide * 100}%)` }}
    >
      {Array.from({ length: totalSlides }).map((_, slideIndex) => (
        <div
          key={slideIndex}
          className="w-full flex-shrink-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4"
        >
          {followedStores
            .slice(slideIndex * slidesPerView, (slideIndex + 1) * slidesPerView)
            .map((store) => (
              <Card key={store.id} className="group hover:shadow-lg transition-all border-2 border-purple-100 hover:border-purple-300">
                <CardContent className="p-3 md:p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3">
                      {store.logoUrl ? (
                        <img
                          src={store.logoUrl}
                          alt={store.name}
                          className="w-10 h-10 md:w-12 md:h-12 rounded-lg object-cover border-2 border-purple-200"
                        />
                      ) : (
                        <div className={`w-10 h-10 md:w-12 md:h-12 rounded-lg bg-gradient-to-br ${getCategoryColor(store.category)} flex items-center justify-center text-lg md:text-xl`}>
                          {getCategoryIcon(store.category)}
                        </div>
                      )}
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm md:text-base text-gray-900 mb-1 line-clamp-1">
                          {store.name}
                        </h4>
                        <div className="flex items-center gap-1 text-xs text-gray-600 mb-1">
                          <MapPin className="h-3 w-3 flex-shrink-0" />
                          <span className="line-clamp-1">{store.address}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            <Heart className="h-2 w-2 md:h-3 md:w-3 mr-1 fill-current text-purple-500" />
                            {store.followerCount}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 text-xs md:text-sm border-purple-200 hover:bg-purple-50"
                      onClick={() => navigate('/map', { state: { focusStoreId: store.id } })}
                    >
                      {t('viewStore') || 'View'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs md:text-sm border-red-200 text-red-600 hover:bg-red-50"
                      onClick={() => handleUnfollow(store.id)}
                    >
                      <X className="h-3 w-3 md:h-4 md:w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>
      ))}
    </div>
  </div>

  {/* Pagination Dots */}
  {totalSlides > 1 && (
    <div className="flex justify-center items-center gap-2 mt-6">
      {Array.from({ length: totalSlides }).map((_, index) => (
        <button
          key={index}
          onClick={() => goToSlide(index)}
          disabled={isTransitioning}
          className={`transition-all rounded-full ${
            index === currentSlide 
              ? 'w-8 h-2 bg-purple-600' 
              : 'w-2 h-2 bg-gray-300 hover:bg-purple-400'
          }`}
        />
      ))}
    </div>
  )}

  {/* Mobile Swipe Hint */}
  {totalSlides > 1 && (
    <div className="lg:hidden text-center mt-3">
      <p className="text-xs text-gray-500">← Swipe to browse →</p>
    </div>
  )}
</div>
              )}
            </CardContent>
          </Card>

          {/* My Reviews */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg md:text-xl flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-500" />
                  {t('myReviews') || 'My Reviews'}
                </CardTitle>
                {availableStores.length > 0 && (
                  <Button
                    size="sm"
                    className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
                    onClick={() => setShowAddReview(true)}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    <span className="hidden md:inline">{t('addReview') || 'Add Review'}</span>
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {myReviews.length === 0 ? (
                <div className="text-center py-8 md:py-12">
                  <Star className="h-12 w-12 md:h-16 md:w-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-sm md:text-base text-gray-600 mb-4">
                    {t('noReviewsYet') || 'You haven\'t written any reviews yet'}
                  </p>
                  {availableStores.length > 0 && (
                    <Button
                      onClick={() => setShowAddReview(true)}
                      className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
                    >
                      <Star className="h-4 w-4 mr-2" />
                      {t('writeFirstReview') || 'Write Your First Review'}
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-3 md:space-y-4">
                  {myReviews.map((review) => (
                    <Card key={review.id} className="border-2 border-yellow-100 hover:border-yellow-200 transition-all">
                      <CardContent className="p-3 md:p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-start gap-3 flex-1">
                            {review.storeLogoUrl ? (
                              <img
                                src={review.storeLogoUrl}
                                alt={review.storeName}
                                className="w-10 h-10 md:w-12 md:h-12 rounded-lg object-cover border-2 border-yellow-200"
                              />
                            ) : (
                              <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center">
                                <Store className="h-5 w-5 md:h-6 md:w-6 text-white" />
                              </div>
                            )}
                            <div className="flex-1">
                              <h4 className="font-bold text-sm md:text-base text-gray-900 mb-1">
                                {review.storeName}
                              </h4>
                              {renderStars(review.rating)}
                              <p className="text-xs text-gray-500 mt-1">
                                {formatDate(review.createdAt)}
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleDeleteReview(review.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        {review.comment && (
                          <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3 italic">
                            "{review.comment}"
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Deals */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg md:text-xl flex items-center gap-2">
                  <Tag className="h-5 w-5 text-green-500" />
                  {t('recentDeals') || 'Recent Deals'}
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/reservations')}
                  className="text-xs md:text-sm"
                >
                  {t('viewAll') || 'View All'}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {recentDeals.length === 0 ? (
                <div className="text-center py-8 md:py-12">
                  <Package className="h-12 w-12 md:h-16 md:w-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-sm md:text-base text-gray-600 mb-4">
                    {t('noDealsYet') || 'You haven\'t requested any deals yet'}
                  </p>
                  <Button
                    onClick={() => navigate('/map')}
                    className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                  >
                    {t('findDeals') || 'Find Deals'}
                  </Button>
                </div>
              ) : (
                <div className="space-y-3 md:space-y-4">
                  {recentDeals.map((deal) => (
                    <Card key={deal.id} className="border-2 border-gray-100 hover:border-green-200 transition-all">
                      <CardContent className="p-3 md:p-4">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h4 className="font-bold text-sm md:text-base text-gray-900 mb-1">
                                  {deal.promotionTitle}
                                </h4>
                                <div className="flex items-center gap-2 text-xs md:text-sm text-gray-600">
                                  <Store className="h-3 w-3 md:h-4 md:w-4" />
                                  <span>{deal.storeName}</span>
                                </div>
                              </div>
                              <Badge className={`${getStatusColor(deal.status)}`}>
                              {t(deal.status.toLowerCase())}
                            </Badge>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 md:gap-4 text-xs text-gray-500">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                <span>{formatDate(deal.createdAt)}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Tag className="h-3 w-3" />
                                <span className="font-mono font-bold text-purple-600">
                                  {deal.requestCode}
                                </span>
                              </div>
                              <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                                -{deal.promotionDiscountPercentage}%
                              </Badge>
                            </div>
                          </div>

                          {deal.status === 'PENDING' && (
                            <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2">
                              <CheckCircle className="h-4 w-4 text-yellow-600" />
                              <span className="text-xs font-medium text-yellow-800">
                                {t('showToMerchant') || 'Show code to merchant'}
                              </span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>{/* Preferences Card */}
      <Card className="border-2 border-dashed border-purple-300">
        <CardHeader>
          <CardTitle className="text-lg md:text-xl flex items-center gap-2">
            <Bell className="h-5 w-5 text-purple-500" />
            {t('preferences') || 'Preferences'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              variant="outline"
              className="flex-1 border-2 border-purple-200 hover:bg-purple-50"
              onClick={() => navigate('/map')}
            >
              <Heart className="h-4 w-4 mr-2" />
              {t('followMoreStores') || 'Follow More Stores'}
            </Button>
           
          </div>
        </CardContent>
      </Card>

    </div>
  </div>

  {/* Add Review Modal */}
  {showAddReview && (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-4">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              {t('addReview') || 'Add Review'}
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setShowAddReview(false);
                setRating(0);
                setComment('');
                setSelectedStoreForReview(null);
              }}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Store Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('selectStore') || 'Select Store'} *
            </label>
            <select
              value={selectedStoreForReview || ''}
              onChange={(e) => setSelectedStoreForReview(Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            >
              <option value="">{t('chooseStore') || 'Choose a store...'}</option>
              {availableStores.map((store) => (
                <option key={store.id} value={store.id}>
                  {getCategoryIcon(store.category)} {store.name}
                </option>
              ))}
            </select>
          </div>

          {/* Rating */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('rating') || 'Rating'} *
            </label>
            {renderStars(rating, true, setRating)}
          </div>

          {/* Comment */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('comment') || 'Comment (Optional)'}
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t('shareExperience') || 'Share your experience...'}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setShowAddReview(false);
                setRating(0);
                setComment('');
                setSelectedStoreForReview(null);
              }}
              className="flex-1"
            >
              {t('cancel') || 'Cancel'}
            </Button>
            <Button
              onClick={handleSubmitReview}
              disabled={!selectedStoreForReview || rating === 0}
              className="flex-1 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t('submit') || 'Submit Review'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )}
  {/* Delivery Info Modal */}
{showDeliveryModal && (
  <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-4">
    <Card className="w-full max-w-lg">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl flex items-center gap-2">
            <MapPin className="h-5 w-5 text-blue-500" />
            {hasDeliveryInfo ? t('updateDeliveryInfo') : t('addDeliveryInfo')}
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowDeliveryModal(false)}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Phone Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Phone className="h-4 w-4 inline mr-1" />
            {t('phoneNumber') || 'Phone Number'} *
          </label>
          <input
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="+216 12 345 678"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Address */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <MapPin className="h-4 w-4 inline mr-1" />
            {t('deliveryAddress') || 'Delivery Address'} *
          </label>
          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={t('enterFullAddress') || 'Enter your full delivery address...'}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Info Banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <Package className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-blue-800">
              {t('deliveryInfoNotice') || 'This information will be used for delivery requests. You can update it anytime.'}
            </p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => setShowDeliveryModal(false)}
            className="flex-1"
          >
            {t('cancel') || 'Cancel'}
          </Button>
          <Button
            onClick={handleUpdateDeliveryInfo}
            disabled={!phoneNumber.trim() || !address.trim()}
            className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            {hasDeliveryInfo ? t('update') : t('save')}
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
)}
</Layout>);
};
export default UserProfile;