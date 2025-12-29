import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Layout from '../components/Layout';
import { Calendar, MapPin, Tag, Clock, X, AlertCircle, Loader, Package, DollarSign, Store, Info, Trash2, XCircle } from 'lucide-react';
import axios from 'axios';

interface PromotionRequestData {
  id: number;
  requestCode: string;
  status: string;
  createdAt: string;
  redeemedAt?: string;
  promotionId: number;
  promotionTitle: string;
  promotionDescription: string;
  promotionDiscountPercentage: number;
  storeId: number;
  storeName: string;
  storeLogoUrl?: string;
  userId: number;
  userFirstname: string;
  userLastname: string;
  userEmail: string;
}

const PromotionDeals: React.FC = () => {
  const { t } = useTranslation();
  const [deals, setDeals] = useState<PromotionRequestData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showInfoBanner, setShowInfoBanner] = useState(true);
  const [deletingCode, setDeletingCode] = useState<string | null>(null);

  useEffect(() => {
    fetchMyDeals();
  }, []);

  const fetchMyDeals = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('token');
      
      const response = await axios.get('http://localhost:8080/api/v1/promotions/my-requests', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setDeals(response.data);
    } catch (err: any) {
      console.error('Failed to fetch deals:', err);
      setError(err?.response?.data?.message || t('failedToLoadDeals'));
    } finally {
      setLoading(false);
    }
  };

const [showCancelConfirm, setShowCancelConfirm] = useState(false);
const [codeToCancel, setCodeToCancel] = useState<string | null>(null);
const [showCancelSuccess, setShowCancelSuccess] = useState(false);

const handleCancelRequest = async (requestCode: string) => {
  setCodeToCancel(requestCode);
  setShowCancelConfirm(true);
};

const confirmCancel = async () => {
  if (!codeToCancel) return;

  try {
    setDeletingCode(codeToCancel);
    setShowCancelConfirm(false);
    const token = localStorage.getItem('token');

    await axios.delete(
      `http://localhost:8080/api/v1/promotions/requests/${codeToCancel}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    // Remove from local state
    setDeals(prev => prev.filter(deal => deal.requestCode !== codeToCancel));

    // Show success popup
    setShowCancelSuccess(true);
  } catch (err: any) {
    console.error('Failed to cancel request:', err);
    alert(err?.response?.data?.message || t('failedToCancelRequest'));
  } finally {
    setDeletingCode(null);
    setCodeToCancel(null);
  }
};

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'REDEEMED':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'EXPIRED':
        return 'bg-gray-100 text-gray-800 border-gray-300';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(date);
  };

  const isActiveRequest = (status: string) => {
    return status.toUpperCase() === 'PENDING';
  };

  const isRedeemedRequest = (status: string) => {
    return status.toUpperCase() === 'REDEEMED';
  };

  const isExpiredRequest = (status: string) => {
    return status.toUpperCase() === 'EXPIRED';
  };

  // Separate deals by status
  const activeDeals = deals.filter(d => d.status === 'PENDING');
  const redeemedDeals = deals.filter(d => d.status === 'REDEEMED');
  const expiredDeals = deals.filter(d => d.status === 'EXPIRED');
  const otherDeals = deals.filter(d => !['PENDING', 'REDEEMED', 'EXPIRED'].includes(d.status));

  if (loading) {
    return (
      <Layout>
        <div className="p-6">
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader className="h-12 w-12 text-purple-500 animate-spin mx-auto mb-4" />
              <p className="text-gray-600">{t('loadingDeals')}</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-red-800 mb-2">{t('errorLoadingDeals')}</h3>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={fetchMyDeals}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all"
            >
              {t('tryAgain')}
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            {t('myPromotionDeals')}
          </h1>
          <p className="text-gray-600">{t('manageYourPromotionDeals')}</p>
        </div>

        {/* Info Banner */}
        {showInfoBanner && (
          <div className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <Info className="h-6 w-6 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-bold text-blue-900 mb-3 text-lg">{t('importantInformation')}</h3>
                <div className="space-y-3 text-sm text-blue-800">
                  <div className="flex items-start gap-2">
                    <div className="h-5 w-5 rounded-full bg-blue-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-blue-700 font-bold text-xs">1</span>
                    </div>
                    <p><strong>{t('cancelPendingRequests')}:</strong> {t('cancelPendingRequestsInfo')}</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="h-5 w-5 rounded-full bg-blue-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-blue-700 font-bold text-xs">2</span>
                    </div>
                    <p><strong>{t('autoExpiration')}:</strong> {t('autoExpirationInfo')}</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="h-5 w-5 rounded-full bg-amber-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <AlertCircle className="h-3 w-3 text-amber-700" />
                    </div>
                    <p className="text-amber-800"><strong>{t('expiredRequestsCleanup')}:</strong> {t('expiredRequestsCleanupInfo')}</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="h-5 w-5 rounded-full bg-green-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-green-700 font-bold text-xs">✓</span>
                    </div>
                    <p className="text-green-800"><strong>{t('redeemedRequests')}:</strong> {t('redeemedRequestsInfo')}</p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowInfoBanner(false)}
                className="text-blue-400 hover:text-blue-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        {deals.length === 0 ? (
          <div className="text-center py-12">
            <Tag className="h-24 w-24 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('noDealsYet')}</h3>
            <p className="text-gray-600 mb-4">{t('startByFindingPromotions')}</p>
            <a
              href="/map"
              className="inline-block bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-lg font-medium hover:from-purple-600 hover:to-pink-600 transition-all"
            >
              {t('findPromotions')}
            </a>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Active Deals Section */}
            {activeDeals.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Clock className="h-5 w-5 text-yellow-600" />
                  {t('activeDeals')} ({activeDeals.length})
                </h2>
                <div className="space-y-4">
                  {activeDeals.map((deal) => (
                    <DealCard 
                      key={deal.id} 
                      deal={deal} 
                      getStatusColor={getStatusColor}
                      formatDate={formatDate}
                      isActiveRequest={isActiveRequest}
                      isRedeemedRequest={isRedeemedRequest}
                      isExpiredRequest={isExpiredRequest}
                      onCancel={handleCancelRequest}
                      deletingCode={deletingCode}
                      t={t}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Redeemed Deals Section */}
            {redeemedDeals.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Tag className="h-5 w-5 text-green-600" />
                  {t('redeemedDeals')} ({redeemedDeals.length})
                </h2>
                <div className="space-y-4">
                  {redeemedDeals.map((deal) => (
                    <DealCard 
                      key={deal.id} 
                      deal={deal} 
                      getStatusColor={getStatusColor}
                      formatDate={formatDate}
                      isActiveRequest={isActiveRequest}
                      isRedeemedRequest={isRedeemedRequest}
                      isExpiredRequest={isExpiredRequest}
                      onCancel={handleCancelRequest}
                      deletingCode={deletingCode}
                      t={t}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Expired Deals Section */}
            {expiredDeals.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-gray-600" />
                    {t('expiredDeals')} ({expiredDeals.length})
                  </h2>
                  <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                    <p className="text-xs text-amber-800 font-medium">{t('willBeDeletedByAdmin')}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  {expiredDeals.map((deal) => (
                    <DealCard 
                      key={deal.id} 
                      deal={deal} 
                      getStatusColor={getStatusColor}
                      formatDate={formatDate}
                      isActiveRequest={isActiveRequest}
                      isRedeemedRequest={isRedeemedRequest}
                      isExpiredRequest={isExpiredRequest}
                      onCancel={handleCancelRequest}
                      deletingCode={deletingCode}
                      t={t}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Other Deals Section */}
            {otherDeals.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <XCircle className="h-5 w-5 text-red-600" />
                  {t('otherDeals')} ({otherDeals.length})
                </h2>
                <div className="space-y-4">
                  {otherDeals.map((deal) => (
                    <DealCard 
                      key={deal.id} 
                      deal={deal} 
                      getStatusColor={getStatusColor}
                      formatDate={formatDate}
                      isActiveRequest={isActiveRequest}
                      isRedeemedRequest={isRedeemedRequest}
                      isExpiredRequest={isExpiredRequest}
                      onCancel={handleCancelRequest}
                      deletingCode={deletingCode}
                      t={t}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      {/* Cancel Confirmation Popup */}
{showCancelConfirm && (
  <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black bg-opacity-50">
    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 md:p-8">
      <div className="text-center">
        <div className="mb-4">
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
            <span className="text-3xl">⚠️</span>
          </div>
        </div>
        
        <h2 className="text-2xl font-bold mb-2 text-gray-900">
          {t('confirmCancellation')}
        </h2>
        
        <p className="text-gray-600 mb-6">
          {t('confirmCancelRequest')}
        </p>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 text-left">
          <p className="text-sm text-amber-900">
            {t('cancelWarning') || 'This action cannot be undone. The promotion quantity will be restored.'}
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {
              setShowCancelConfirm(false);
              setCodeToCancel(null);
            }}
            className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50"
          >
            {t('no')}
          </button>
          <button
            onClick={confirmCancel}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white font-semibold rounded-lg hover:from-red-600 hover:to-pink-600"
          >
            {t('yesCancel')}
          </button>
        </div>
      </div>
    </div>
  </div>
)}

{/* Cancel Success Popup */}
{showCancelSuccess && (
  <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black bg-opacity-50">
    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 md:p-8">
      <div className="text-center">
        <div className="mb-4">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <span className="text-3xl">✓</span>
          </div>
        </div>
        
        <h2 className="text-2xl font-bold mb-2 text-gray-900">
          {t('requestCancelled')}
        </h2>
        
        <p className="text-gray-600 mb-6">
          {t('requestCancelledSuccessfully')}
        </p>
        <button
          onClick={() => setShowCancelSuccess(false)}
          className="w-full px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-lg hover:from-purple-600 hover:to-pink-600"
        >
          {t('gotIt')}
        </button>
      </div>
    </div>
  </div>
)}
    </Layout>
  );
};

// Separate component for deal card
const DealCard: React.FC<{
  deal: PromotionRequestData;
  getStatusColor: (status: string) => string;
  formatDate: (date: string) => string;
  isActiveRequest: (status: string) => boolean;
  isRedeemedRequest: (status: string) => boolean;
  isExpiredRequest: (status: string) => boolean;
  onCancel: (code: string) => void;
  deletingCode: string | null;
  t: any;
}> = ({ deal, getStatusColor, formatDate, isActiveRequest, isRedeemedRequest, isExpiredRequest, onCancel, deletingCode, t }) => {
  const canCancel = isActiveRequest(deal.status);
  const isDeleting = deletingCode === deal.requestCode;

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border-2 border-purple-100 hover:border-purple-300 transition-all">
      {/* Expired Warning Banner */}
      {isExpiredRequest(deal.status) && (
        <div className="mb-4 bg-amber-50 border-2 border-amber-300 rounded-lg p-3 flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm text-amber-900 font-semibold">{t('promotionExpired')}</p>
            <p className="text-xs text-amber-700">{t('expiredDealNotice')}</p>
          </div>
        </div>
      )}

      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <h3 className="text-lg font-semibold text-gray-900">{deal.promotionTitle}</h3>
            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(deal.status)}`}>
              {t(deal.status.toLowerCase())}
            </span>
          </div>
          
          <p className="text-sm text-gray-600 mb-2">{deal.promotionDescription}</p>
          
          <div className="flex items-center space-x-2 text-gray-600 mb-2">
            <Store className="h-4 w-4" />
            <span className="text-sm font-medium">{deal.storeName}</span>
          </div>
          
         
        </div>
      </div>

      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-gray-600 mb-1">{t('promotionCode')}</p>
            <p className="text-2xl font-bold font-mono text-purple-600">{deal.requestCode}</p>
          </div>
          <div className="text-right">
            <span className="inline-block px-3 py-2 bg-red-100 text-red-800 text-lg font-bold rounded-full">
              -{deal.promotionDiscountPercentage}%
            </span>
          </div>
        </div>
        
        {isActiveRequest(deal.status) && (
          <div className="bg-white border-2 border-purple-200 rounded-lg p-3 text-center">
            <p className="text-sm font-medium text-purple-700">
              ⭐ {t('showCodeToMerchant')}
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="text-xs text-gray-500">
          {t('createdAt')}: {formatDate(deal.createdAt)}
          {deal.redeemedAt && (
            <span className="ml-4 text-green-600 font-medium">
              ✓ {t('redeemedOn')} {formatDate(deal.redeemedAt)}
            </span>
          )}
        </div>
        
        <div className="flex space-x-2">
          {canCancel && (
            <button
              onClick={() => onCancel(deal.requestCode)}
              disabled={isDeleting}
              className="px-4 py-2 text-red-600 border-2 border-red-200 rounded-lg hover:bg-red-50 transition-colors text-sm font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isDeleting ? (
                <>
                  <Loader className="h-4 w-4 animate-spin" />
                  {t('cancelling')}
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  {t('cancelRequest')}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PromotionDeals;