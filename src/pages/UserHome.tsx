import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Layout from '../components/Layout';
import { 
  MapPin, 
  Clock, 
  Tag, 
  TrendingUp, 
  Flame, 
  Store,
  ChevronRight,
  Navigation,
  Sparkles,
  Zap,
  Package,
  AlertCircle,
  Heart,
  Star,
  MessageSquare,
  Bell,
  ChevronLeft
} from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import axios from 'axios';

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
  availableQuantity?: number;
  totalQuantity?: number;
  startTime: string;
  endTime: string;
  status: string;
  storeId: number;
  storeName?: string;
}

interface ReviewData {
  id: number;
  rating: number;
  comment: string;
  storeId: number;
  storeName: string;
  storeLogoUrl?: string;
  userName: string;
  createdAt: string;
}
// Modern Carousel Component - Best Practice Approach
const Carousel: React.FC<{ 
  children: React.ReactNode[]; 
}> = ({ children }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  const totalItems = children.length;

  // Responsive items per view
  const [slidesPerView, setSlidesPerView] = useState(1);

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

  // Calculate total slides (groups of items)
  const totalSlides = Math.ceil(totalItems / slidesPerView);
  
  // Navigation handlers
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

  // Touch handlers for swipe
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

  // Auto-reset on resize if current slide is out of bounds
  useEffect(() => {
    if (currentSlide >= totalSlides) {
      setCurrentSlide(Math.max(0, totalSlides - 1));
    }
  }, [totalSlides, currentSlide]);

  if (totalItems === 0) return null;

  return (
    <div className="relative w-full">
      {/* Previous Button */}
      {currentSlide > 0 && (
        <button
          onClick={goToPrev}
          disabled={isTransitioning}
          className="hidden lg:flex absolute left-0 top-1/2 -translate-y-1/2 -translate-x-5 bg-white hover:bg-purple-50 rounded-full p-3 shadow-xl z-20 transition-all border-2 border-purple-200 hover:border-purple-400 disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-5 w-5 text-purple-600" />
        </button>
      )}

      {/* Next Button */}
      {currentSlide < totalSlides - 1 && (
        <button
          onClick={goToNext}
          disabled={isTransitioning}
          className="hidden lg:flex absolute right-0 top-1/2 -translate-y-1/2 translate-x-5 bg-white hover:bg-purple-50 rounded-full p-3 shadow-xl z-20 transition-all border-2 border-purple-200 hover:border-purple-400 disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Next slide"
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
          style={{ 
            transform: `translateX(-${currentSlide * 100}%)`,
          }}
        >
          {/* Group items into slides */}
          {Array.from({ length: totalSlides }).map((_, slideIndex) => (
            <div
              key={slideIndex}
              className="w-full flex-shrink-0 flex gap-3 sm:gap-4 px-0.5"
            >
              {children
                .slice(slideIndex * slidesPerView, (slideIndex + 1) * slidesPerView)
                .map((child, itemIndex) => (
                  <div
                    key={itemIndex}
                    className="flex-1 min-w-0"
                    style={{ maxWidth: `${100 / slidesPerView}%` }}
                  >
                    {child}
                  </div>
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
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === currentSlide ? 'true' : 'false'}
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
  );
};
const UserHome: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [promotions, setPromotions] = useState<PromotionData[]>([]);
  const [followedPromotions, setFollowedPromotions] = useState<PromotionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeLeftMap, setTimeLeftMap] = useState<{[key: number]: string}>({});
  const [allReviews, setAllReviews] = useState<ReviewData[]>([]);
const [displayedReviews, setDisplayedReviews] = useState<ReviewData[]>([]);
const [reviewsLoading, setReviewsLoading] = useState(false);

  useEffect(() => {

    // Fetch all reviews with diversity
const fetchAllReviews = async () => {
  try {
    setReviewsLoading(true);
    const response = await fetch('http://localhost:8080/api/v1/reviews/all');
    
    if (response.ok) {
      const reviewsData = await response.json();
      
      // Sort by rating (5 stars first, then 4, 3, 2, 1)
      const sortedByRating = reviewsData.sort((a: ReviewData, b: ReviewData) => b.rating - a.rating);
      
      // Apply diversity: max 3 reviews per store
      const reviewsByStore: { [key: number]: ReviewData[] } = {};
      
      sortedByRating.forEach((review: ReviewData) => {
        if (!reviewsByStore[review.storeId]) {
          reviewsByStore[review.storeId] = [];
        }
        if (reviewsByStore[review.storeId].length < 3) {
          reviewsByStore[review.storeId].push(review);
        }
      });
      
      // Flatten and take first 12
      const diverseReviews = Object.values(reviewsByStore)
        .flat()
        .slice(0, 12);
      
      setAllReviews(diverseReviews);
      setDisplayedReviews(diverseReviews.slice(0, 6)); // Show 6 initially
    }
  } catch (error) {
    console.error('Error fetching reviews:', error);
  } finally {
    setReviewsLoading(false);
  }
};
    fetchAllReviews();
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(updateTimers, 1000);
    return () => clearInterval(interval);
  }, []);

  const updateTimers = () => {
    const newTimeLeftMap: {[key: number]: string} = {};
    promotions.forEach(promo => {
      newTimeLeftMap[promo.id] = getTimeUntilExpiry(promo.endTime);
    });
    setTimeLeftMap(newTimeLeftMap);
  };

  const fetchData = async () => {
    
    try {
      
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const promotionsResponse = await axios.get('http://localhost:8080/api/v1/promotions/active');
      setPromotions(promotionsResponse.data || []);

      // Fetch followed stores promotions if logged in
      if (token) {
        try {
          const followedResponse = await axios.get(
            'http://localhost:8080/api/v1/stores/following',
            { headers: { Authorization: `Bearer ${token}` } }
          );
          
          const followedStoreIds = followedResponse.data.map((s: any) => s.id);
          const followedPromos = (promotionsResponse.data || []).filter(
            (p: PromotionData) => followedStoreIds.includes(p.storeId)
          );
          setFollowedPromotions(followedPromos);
        } catch (error) {
          console.error('Error fetching followed stores:', error);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };
const renderStars = (rating: number) => {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={`text-lg ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}>
          ★
        </span>
      ))}
    </div>
  );
};

const getInitials = (name: string) => {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};
  const handleGrabNow = (promotion: PromotionData) => {
    navigate('/map', { 
      state: { 
        focusStoreId: promotion.storeId,
        selectedPromotion: promotion
      } 
    });
  };

  const getHappyHourDeals = () => {
    const now = new Date();
    
    return promotions.filter(p => {
      const start = new Date(p.startTime);
      const end = new Date(p.endTime);
      const durationHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      
      return (
        p.isLimited &&
        p.availableQuantity &&
        p.availableQuantity > 0 &&
        now >= start &&
        now <= end &&
        durationHours <= 1
      );
    }).slice(0, 8);
  };

  const getTopDeals = () => {
    return promotions
      .filter(p => p.discountPercent >= 30)
      .sort((a, b) => b.discountPercent - a.discountPercent)
      .slice(0, 8);
  };

  const getExpiringSoon = () => {
    const now = new Date();
    const next24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    return promotions.filter(p => {
      const endTime = new Date(p.endTime);
      return endTime > now && endTime <= next24h;
    }).slice(0, 8);
  };

  const getTimeUntilExpiry = (endTime: string) => {
    const now = new Date();
    const end = new Date(endTime);
    const diff = end.getTime() - now.getTime();
    
    if (diff <= 0) return 'Expired';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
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

  const happyHourDeals = getHappyHourDeals();
  const topDeals = getTopDeals();
  const expiringSoon = getExpiringSoon();

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
        <div className="max-w-7xl mx-auto px-3 md:px-6 py-4 md:py-8 space-y-6 md:space-y-10">
          
          {/* Hero Banner - Mobile Optimized */}
          <div className="relative overflow-hidden rounded-2xl md:rounded-3xl bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 p-6 md:p-12 shadow-2xl">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3 md:mb-4">
                <Sparkles className="h-6 w-6 md:h-8 md:w-8 text-yellow-300" />
                <h1 className="text-2xl md:text-5xl font-bold text-white">
                  {t('discoverBestOffers') || 'Discover Today\'s Best Offers'}
                </h1>
              </div>
              <p className="text-white/90 text-sm md:text-lg mb-4 md:mb-6 max-w-2xl">
                {t('exploreDealsAround') || 'Explore amazing deals around you and save big!'}
              </p>
              <Button
                onClick={() => navigate('/map')}
                className="bg-white text-purple-600 hover:bg-gray-100 w-full md:w-auto px-6 md:px-8 py-4 md:py-6 text-base md:text-lg font-semibold shadow-xl"
              >
                <Navigation className="h-4 w-4 md:h-5 md:w-5 mr-2" />
                {t('viewDealsOnMap') || 'View Deals on Map'}
                <ChevronRight className="h-4 w-4 md:h-5 md:w-5 ml-2" />
              </Button>
            </div>
            
            <div className="absolute top-0 right-0 w-48 h-48 md:w-64 md:h-64 bg-white/10 rounded-full -mr-24 md:-mr-32 -mt-24 md:-mt-32"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 md:w-48 md:h-48 bg-white/10 rounded-full -ml-16 md:-ml-24 -mb-16 md:-mb-24"></div>
          </div>

          {/* Happy Hour Deals - FOMO Effect */}
          {happyHourDeals.length > 0 ? (
            <section>
              <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
                <div className="p-2 bg-gradient-to-r from-red-500 to-orange-500 rounded-xl ">
                  <Flame className="h-5 w-5 md:h-6 md:w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                    🔥 {t('happyHour') || 'Happy Hour'}
                  </h2>
                  <p className="text-xs md:text-sm text-gray-600">
                    {t('limitedTimeOffer') || 'Grab them before they\'re gone!'}
                  </p>
                </div>
              </div>

                <Carousel>
                {happyHourDeals.map((promo) => (
                  <Card key={promo.id} className="group hover:shadow-2xl transition-all duration-300 border-2 border-red-300 hover:border-red-500 overflow-hidden">
                    <div className="relative">
                      {promo.imageUrl ? (
                        <img 
                          src={promo.imageUrl} 
                          alt={promo.title}
                          className="w-full h-32 md:h-40 object-cover"
                        />
                      ) : (
                        <div className="w-full h-32 md:h-40 bg-gradient-to-br from-red-400 to-orange-400"></div>
                      )}
                      <div className="absolute top-2 left-2 bg-gradient-to-r from-red-600 to-orange-600 text-white px-2 md:px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                      <Zap className="h-3 w-3" />
                      HAPPY HOUR
                    </div>
                      <div className="absolute top-2 right-2 bg-white/95 backdrop-blur-sm px-2 md:px-3 py-1 rounded-full text-red-600 font-bold text-xs md:text-sm">
                        -{promo.discountPercent.toFixed(0)}%
                      </div>
                    </div>
                    
                    <CardContent className="p-3 md:p-4">
                      <h3 className="font-bold text-sm md:text-base text-gray-900 mb-1 line-clamp-1">{promo.title}</h3>
                      <p className="text-xs text-gray-600 mb-2 line-clamp-1">{promo.productName}</p>
                      
                      <div className="flex items-center justify-between mb-2 md:mb-3">
                        <span className="text-base md:text-lg font-bold text-green-600">{promo.newPrice} TND</span>
                        <span className="text-xs text-gray-500 line-through">{promo.initialPrice} TND</span>
                      </div>

                     {/* Timer section - remove extra styling, keep simple */}
                    <div className="bg-white border-2 border-red-200 rounded-lg p-2 mb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3 text-red-600" />
                          <span className="text-xs font-bold text-red-700">Time Left</span>
                        </div>
                        <span className="text-base font-bold text-red-600 tabular-nums">
                          {timeLeftMap[promo.id] || getTimeUntilExpiry(promo.endTime)}
                        </span>
                      </div>
                    </div>

                      <div className="flex items-center justify-between text-xs mb-3 text-orange-600">
                        <Package className="h-3 w-3" />
                        <span className="font-medium">{promo.availableQuantity} left</span>
                      </div>

                      <Button
                        onClick={() => handleGrabNow(promo)}
                        className="w-full bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white text-sm"
                        size="sm"
                      >
                        <Zap className="h-3 w-3 md:h-4 md:w-4 mr-1" />
                        ⚡ {t('grabNow') || 'Grab Now!'} ⚡
                      </Button>
                    </CardContent>
                  </Card>
                ))}
                </Carousel>
            </section>
          ) : (
            <section>
              <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
                <div className="p-2 bg-gradient-to-r from-red-500 to-orange-500 rounded-xl ">
                  <Flame className="h-5 w-5 md:h-6 md:w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                     {t('happyHour') || 'Happy Hour'}
                  </h2>
                  <p className="text-xs md:text-sm text-gray-600">
                    {t('limitedTimeOffer') || 'Grab them before they\'re gone!'}
                  </p>
                </div>
              </div>
              <Card className="border-2 border-dashed border-gray-300 bg-gray-50">
              <CardContent className="p-8 md:p-12 text-center">
                <MessageSquare className="h-12 w-12 md:h-16 md:w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg md:text-xl font-bold text-gray-700 mb-2">
                  {t('NoHappyHoursForNow') || 'No Happy Hour Deals Available Right Now'}
                </h3>
              </CardContent>
          </Card>
           </section>
          )}
          {/* Followed Stores Promotions */}
          {followedPromotions.length > 0 ?  (
            <section>
              <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
                <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl">
                  <Bell className="h-5 w-5 md:h-6 md:w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                    🔔 {t('fromStoresYouFollow') || 'From Stores You Follow'}
                  </h2>
                  <p className="text-xs md:text-sm text-gray-600">
                    {t('exclusiveForYou') || 'Exclusive deals just for you'}
                  </p>
                </div>
              </div>
              <Carousel>
                {followedPromotions.map((promo) => (
                  <Card key={promo.id} className="group hover:shadow-xl transition-all duration-300 border-2 border-purple-200 hover:border-purple-400 overflow-hidden">
                    <div className="relative w-full h-32 md:h-40 rounded-xl overflow-hidden">

                      {/* Blurred background */}
                      <div
                        className="absolute inset-0 bg-cover bg-center blur-xl scale-110"
                        style={{
                          backgroundImage: `url(${promo.imageUrl})`,
                          filter: "blur(22px) brightness(0.7)",
                        }}
                      ></div>

                      {/* Purple gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-br from-purple-400 to-pink-400"></div>

                      {/* Real product image */}
                      {promo.imageUrl ? (
                      <img
                        src={promo.imageUrl}
                        alt={promo.title}
                        className="relative z-10 max-h-full max-w-full mx-auto object-contain"
                      />
                      ) : (
                        <div className="relative z-10 w-full h-32 md:h-40 bg-gradient-to-br from-purple-300 to-pink-300"></div>
                      )}

                      {/* Following badge (Purple style) */}
                      <div className="absolute top-2 left-2 z-20 bg-gradient-to-r from-purple-600 to-pink-500 text-white px-2 md:px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 backdrop-blur-md shadow-lg">
                        <Heart className="h-3 w-3 fill-current" />
                        Following
                      </div>

                      {/* Discount badge (Purple) */}
                      <div className="absolute top-2 right-2 z-20 bg-white/90 backdrop-blur-md px-2 md:px-3 py-1 rounded-full text-purple-700 font-bold text-xs md:text-sm shadow-md">
                        -{promo.discountPercent.toFixed(0)}%
                      </div>
                    </div>

                    
                    <CardContent className="p-3 md:p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-semibold text-gray-700">{promo.storeName}</span>
                      </div>
                      <h3 className="font-bold text-sm md:text-base text-gray-900 mb-1 line-clamp-1">{promo.title}</h3>
                      <p className="text-xs text-gray-600 mb-2 line-clamp-1">{promo.productName}</p>
                      
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-base md:text-lg font-bold text-green-600">{promo.newPrice} TND</span>
                        <span className="text-xs text-gray-500 line-through">{promo.initialPrice} TND</span>
                      </div>

                      
                    </CardContent>
                  </Card>
                ))}
              </Carousel>
            </section>
          ) : (
            <section>
                <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
                <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl">
                  <Bell className="h-5 w-5 md:h-6 md:w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                    {t('fromStoresYouFollow') || 'From Stores You Follow'}
                  </h2>
                  <p className="text-xs md:text-sm text-gray-600">
                    {t('exclusiveForYou') || 'Exclusive deals just for you'}
                  </p>
                </div>
              </div>
              <Card className="border-2 border-dashed border-gray-300 bg-gray-50">
              <CardContent className="p-8 md:p-12 text-center">
                <MessageSquare className="h-12 w-12 md:h-16 md:w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg md:text-xl font-bold text-gray-700 mb-2">
                  {t( 'NoPromotionsfromFollowedStoresYet') || 'No Promotions from Followed Stores Yet'}
                </h3>
              </CardContent>
          </Card>
           </section>
          )}

          {/* Top Discounts */}
          {topDeals.length > 0 ? (
            <section>
              <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
                <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl">
                  <Tag className="h-5 w-5 md:h-6 md:w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                    💰 {t('topDiscounts') || 'Top Discounts'}
                  </h2>
                  <p className="text-xs md:text-sm text-gray-600">
                    {t('saveMore') || 'Save 30% or more!'}
                  </p>
                </div>
              </div>

              <Carousel>
                {topDeals.map((promo) => (
                  <Card key={promo.id} className="group hover:shadow-xl transition-all overflow-hidden border-2 border-green-200 hover:border-green-400">
                    <div className="relative w-full h-32 md:h-40 rounded-xl overflow-hidden">

                      {/* Blurred background */}
                      <div
                        className="absolute inset-0 bg-cover bg-center blur-xl scale-110"
                        style={{
                          backgroundImage: `url(${promo.imageUrl})`,
                          filter: "blur(22px) brightness(0.7)",
                        }}
                      ></div>

                      {/* Purple gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-br from-green-300 to-emerald-300"></div>

                      {/* Real product image */}
                      {promo.imageUrl ? (
                      <img
                        src={promo.imageUrl}
                        alt={promo.title}
                        className="relative z-10 max-h-full max-w-full mx-auto object-contain"
                      />
                      ) : (
                        <div className="relative z-10 w-full h-32 md:h-40 bg-gradient-to-br from-green-300 to-emerald-300"></div>
                      )}
                      <div className="absolute top-2 right-2 bg-green-500 text-white px-2 md:px-3 py-1 rounded-full text-sm font-bold">
                        -{promo.discountPercent.toFixed(0)}%
                      </div>
                    </div>
                    
                    <CardContent className="p-3 md:p-4">
                      <h3 className="font-bold text-sm md:text-base text-gray-900 mb-1 line-clamp-1">{promo.title}</h3>
                      <p className="text-xs text-gray-600 mb-2 line-clamp-1">{promo.productName}</p>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-base md:text-lg font-bold text-green-600">{promo.newPrice} TND</span>
                        <span className="text-xs text-gray-500 line-through">{promo.initialPrice} TND</span>
                      </div>
                      
                      <Button
                        onClick={() => handleGrabNow(promo)}
                        variant="outline"
                        size="sm"
                        className="w-full border-2 border-green-300 hover:border-green-500 hover:bg-green-50 text-sm"
                      >
                        {t('viewOnMap') || 'View on Map'}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </Carousel>
            </section>
          ):(
            <section>
               <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
                <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl">
                  <Tag className="h-5 w-5 md:h-6 md:w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                    {t('topDiscounts') || 'Top Discounts'}
                  </h2>
                  <p className="text-xs md:text-sm text-gray-600">
                    {t('saveMore') || 'Save 30% or more!'}
                  </p>
                </div>
              </div>
              <Card className="border-2 border-dashed border-gray-300 bg-gray-50">
              <CardContent className="p-8 md:p-12 text-center">
                <MessageSquare className="h-12 w-12 md:h-16 md:w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg md:text-xl font-bold text-gray-700 mb-2">
                  {t('NoTopDiscountDealsAvailableRightNow') || 'No Top Discount Deals Available Right Now'}
                </h3>
              </CardContent>
          </Card>
           </section>
          )}

          {/* Expiring Soon */}
          {expiringSoon.length > 0 ? (
            <section>
              <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
                <div className="p-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl">
                  <AlertCircle className="h-5 w-5 md:h-6 md:w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                    ⏰ {t('expiringSoon') || 'Expiring Soon'}
                  </h2>
                  <p className="text-xs md:text-sm text-gray-600">
                    {t('lastChance') || 'Last chance in 24h!'}
                  </p>
                </div>
              </div>

              <Carousel>
                {expiringSoon.map((promo) => (
                  <Card key={promo.id} className="group hover:shadow-xl transition-all border-2 border-orange-200 hover:border-orange-400">
                    <CardContent className="p-3 md:p-4">
                      <div className="flex gap-3 mb-3">
  {promo.imageUrl && (
    <div className="w-16 h-16 md:w-20 md:h-20 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
      <img 
        src={promo.imageUrl} 
        alt={promo.title}
        className="max-w-full max-h-full object-contain"
      />
    </div>
  )}

  <div className="flex-1 min-w-0">
    <h3 className="font-bold text-sm text-gray-900 mb-1 line-clamp-2">
      {promo.title}
    </h3>

    <p className="text-xs text-gray-600 line-clamp-1">
      {promo.productName}
    </p>

    <div className="flex items-center gap-2 mt-2">
      <span className="text-sm md:text-base font-bold text-green-600">
        {promo.newPrice} TND
      </span>
      <span className="text-xs text-gray-500 line-through">
        {promo.initialPrice} TND
      </span>
    </div>
  </div>
</div>

                      
                      <div className="flex items-center justify-between text-xs bg-orange-50 border border-orange-200 rounded-lg px-2 md:px-3 py-2 mb-3">
                        <div className="flex items-center gap-1 text-orange-600 font-medium">
                          <Clock className="h-3 w-3" />
                          {timeLeftMap[promo.id] || getTimeUntilExpiry(promo.endTime)}
                        </div>
                        <span className="px-2 py-1 bg-red-500 text-white rounded-full font-bold">
                          -{promo.discountPercent.toFixed(0)}%
                        </span>
                      </div>

                      <Button
                        onClick={() => handleGrabNow(promo)}
                        variant="outline"
                        size="sm"
                        className="w-full border-orange-300 hover:border-orange-500 hover:bg-orange-50 text-sm"
                      >
                        {t('viewOnMap') || 'View on Map'}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </Carousel>
            </section>
          ):(
            <section>
                <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
                <div className="p-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl">
                  <AlertCircle className="h-5 w-5 md:h-6 md:w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                     {t('expiringSoon') || 'Expiring Soon'}
                  </h2>
                  <p className="text-xs md:text-sm text-gray-600">
                    {t('lastChance') || 'Last chance in 24h!'}
                  </p>
                </div>
              </div>
              <Card className="border-2 border-dashed border-gray-300 bg-gray-50">
              <CardContent className="p-8 md:p-12 text-center">
                <MessageSquare className="h-12 w-12 md:h-16 md:w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg md:text-xl font-bold text-gray-700 mb-2">
                  {t('NoSoonExpiringDealsAvailableRightNow') || 'No Soon Expiring Deals Available Right Now'}
                </h3>
              </CardContent>
          </Card>
           </section>
          )}

         {/* Reviews Section */}
<section>
  <div className="flex items-center justify-between mb-4 md:mb-6">
    <div className="flex items-center gap-2 md:gap-3">
      <div className="p-2 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl">
        <Star className="h-5 w-5 md:h-6 md:w-6 text-white" />
      </div>
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-gray-900">
           {t('customerReviews') || 'Customer Reviews'}
        </h2>
        <p className="text-xs md:text-sm text-gray-600">
          {t('seeWhatOthersSay') || 'See what others say'}
        </p>
      </div>
    </div>
    {allReviews.length > 6 && (
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          if (displayedReviews.length === 6) {
            setDisplayedReviews(allReviews);
          } else {
            setDisplayedReviews(allReviews.slice(0, 6));
          }
        }}
      >
        {displayedReviews.length === 6 ? t('viewAll') : t('showLess')}
      </Button>
    )}
  </div>

  {reviewsLoading ? (
    <div className="text-center py-12">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto"></div>
    </div>
  ) : allReviews.length === 0 ? (
    <Card className="border-2 border-dashed border-gray-300 bg-gray-50">
      <CardContent className="p-8 md:p-12 text-center">
        <MessageSquare className="h-12 w-12 md:h-16 md:w-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg md:text-xl font-bold text-gray-700 mb-2">
          {t('noReviewsYet') || 'No Reviews Yet'}
        </h3>
        <p className="text-sm md:text-base text-gray-500 max-w-md mx-auto">
          {t('beFirstToReview') || 'Be the first to share your experience with amazing deals!'}
        </p>
      </CardContent>
    </Card>
  ) : (
    <Carousel>
      {displayedReviews.map((review) => (
        <Card key={review.id} className="group hover:shadow-xl transition-all border-2 border-yellow-100 hover:border-yellow-300 h-full">
          <CardContent className="p-4">
            {/* Store Header */}
            <div className="flex items-center gap-3 mb-3 pb-3 border-b border-gray-100">
              {review.storeLogoUrl ? (
                <img
                  src={review.storeLogoUrl}
                  alt={review.storeName}
                  className="w-10 h-10 rounded-lg object-cover border-2 border-yellow-200"
                />
              ) : (
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center">
                  <Store className="h-5 w-5 text-white" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-sm text-gray-900 line-clamp-1">
                  {review.storeName}
                </h4>
                {renderStars(review.rating)}
              </div>
            </div>

            {/* Review Content */}
            <div className="space-y-3">
              {/* User Info */}
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white text-xs font-bold">
                  {getInitials(review.userName)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 line-clamp-1">
                    {review.userName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(review.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </p>
                </div>
              </div>

              {/* Comment */}
              {review.comment && (
                <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3 italic line-clamp-3">
                  "{review.comment}"
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </Carousel>
  )}
</section>

          {/* CTA Section - Mobile Optimized */}
          <Card className="bg-gradient-to-r from-purple-600 to-pink-600 border-none shadow-2xl">
            <CardContent className="p-6 md:p-12 text-center">
              <Sparkles className="h-10 w-10 md:h-12 md:w-12 text-yellow-300 mx-auto mb-4 animate-pulse" />
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-3 md:mb-4">
                {t('readyToSave') || 'Ready to Start Saving?'}
              </h2>
              <p className="text-sm md:text-base text-white/90 mb-4 md:mb-6 max-w-2xl mx-auto">
                {t('exploreAllDeals') || 'Explore all deals on the map and find the perfect offer near you!'}
              </p>
              <Button
                onClick={() => navigate('/map')}
                className="w-full md:w-auto bg-white text-purple-600 hover:bg-gray-100 px-6 md:px-8 py-4 md:py-6 text-base md:text-lg font-semibold"
              >
                <Navigation className="h-4 w-4 md:h-5 md:w-5 mr-2" />
                {t('exploreMap') || 'Explore Map'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

export default UserHome;