import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { toast } from '../components/ui/use-toast';
import { MapPin, Eye, Edit2, Trash2, Plus, Store as StoreIcon, Tag, Calendar, Percent, DollarSign, Phone, Mail, Clock } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import axios from 'axios';

interface StoreData {
  id: number;
  name: string;
  description?: string;
  address: string;
  latitude: number;
  longitude: number;
  category: 'RESTAURANT' | 'CAFE' | 'CLOTHING' | 'SUPERMARKET' | 'GYM' | 'SERVICES' | 'FURNITURE' | 'BEAUTY';
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  openingTime?: string;
  closingTime?: string;
  is24Hours: boolean;
  phoneNumber?: string;
  email?: string;
  logoUrl?: string;
  subscriptionExpiresAt?: string;
  hasActiveSubscription: boolean;
  isSupportDelivery: boolean;
}

interface CreatePromotionRequest {
  title: string;
  productName: string;
  description?: string;
  imageUrl?: string;
  initialPrice: number;
  discountPercent?: number;
  newPrice?: number;
  storeId: number;
  isLimited: boolean;
  quantity?: number;
  startTime: string;
  endTime: string;
  isDefault?: boolean;
}

const OwnerCreatedShops: React.FC = () => {
  const { t } = useTranslation();
  const [stores, setStores] = useState<StoreData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPromotionFormOpen, setIsPromotionFormOpen] = useState(false);
  const [selectedStore, setSelectedStore] = useState<StoreData | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [storeToDelete, setStoreToDelete] = useState<StoreData | null>(null);
  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  const [editStoreData, setEditStoreData] = useState<Partial<StoreData>>({});
  const [storeToEdit, setStoreToEdit] = useState<StoreData | null>(null);
  
  // Promotion form state
  const [promotionData, setPromotionData] = useState<Partial<CreatePromotionRequest>>({
    isLimited: false,
    isDefault: false
  });
  const [discountType, setDiscountType] = useState<'percent' | 'newPrice'>('percent');

  useEffect(() => {
    fetchMyStores();
  }, []);

  const fetchMyStores = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await axios.get('http://localhost:8080/api/v1/stores/my-stores', {
        headers: { Authorization: `Bearer ${token}` }
      });

      setStores(response.data);
    } catch (err) {
      console.error(err);
      toast({
        title: t('error'),
        description: t('failedToLoadStores'),
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStore = async (store: StoreData) => {
    setStoreToDelete(store);
    setShowDeleteConfirm(true);
  };

  const handleEditStore = (store: StoreData) => {
    setStoreToEdit(store);
    setEditStoreData({
      name: store.name,
      description: store.description,
      address: store.address,
      latitude: store.latitude,
      longitude: store.longitude,
      category: store.category,
      openingTime: store.openingTime,
      closingTime: store.closingTime,
      is24Hours: store.is24Hours,
      phoneNumber: store.phoneNumber,
      email: store.email,
      logoUrl: store.logoUrl,
      isSupportDelivery: store.isSupportDelivery
    });
    setIsEditFormOpen(true);
  };

  const handleUpdateStore = async () => {
    if (!storeToEdit) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast({
          title: t('error'),
          description: t('noAuthToken'),
          variant: 'destructive'
        });
        return;
      }

      if (!editStoreData.name || !editStoreData.address) {
        toast({
          title: t('error'),
          description: t('fillRequiredFields'),
          variant: 'destructive'
        });
        return;
      }

      await axios.put(
        `http://localhost:8080/api/v1/stores/${storeToEdit.id}`,
        editStoreData,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          }
        }
      );

      toast({
        title: t('success'),
        description: t('storeUpdatedSuccessfully')
      });

      fetchMyStores();
      setIsEditFormOpen(false);
      setStoreToEdit(null);
    } catch (error: any) {
      console.error('Error updating store:', error);
      toast({
        title: t('error'),
        description: error.response?.data?.message || t('storeUpdateFailed'),
        variant: 'destructive'
      });
    }
  };

  const confirmDeleteStore = async () => {
    if (!storeToDelete) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:8080/api/v1/stores/${storeToDelete.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast({
        title: t('success'),
        description: t('storeDeletedSuccessfully')
      });

      setStores(stores.filter(s => s.id !== storeToDelete.id));
      setShowDeleteConfirm(false);
      setStoreToDelete(null);
    } catch (error: any) {
      console.error('Error deleting store:', error);
      toast({
        title: t('error'),
        description: error.response?.data?.message || t('storeDeleteFailed'),
        variant: 'destructive'
      });
    }
  };

  const handleAddPromotion = (store: StoreData) => {
    setSelectedStore(store);
    setPromotionData({
      storeId: store.id,
      isLimited: false,
      isDefault: false,
      startTime: new Date().toISOString().slice(0, 16),
      endTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16)
    });
    setIsPromotionFormOpen(true);
  };

  const handleCreatePromotion = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast({
          title: t('error'),
          description: t('noAuthToken'),
          variant: 'destructive'
        });
        return;
      }

      if (!promotionData.title || !promotionData.productName || !promotionData.initialPrice) {
        toast({
          title: t('error'),
          description: t('fillRequiredFields'),
          variant: 'destructive'
        });
        return;
      }

      if (promotionData.isLimited && (!promotionData.quantity || promotionData.quantity <= 0)) {
        toast({
          title: t('error'),
          description: t('quantityRequired'),
          variant: 'destructive'
        });
        return;
      }

      const payload: CreatePromotionRequest = {
        ...promotionData as CreatePromotionRequest,
        storeId: selectedStore!.id
      };

      await axios.post(
        'http://localhost:8080/api/v1/promotions',
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          }
        }
      );

      toast({
        title: t('success'),
        description: t('promotionCreated')
      });

      setIsPromotionFormOpen(false);
      setPromotionData({ isLimited: false, isDefault: false });
      setSelectedStore(null);
    } catch (error: any) {
      console.error('Error creating promotion:', error);
      toast({
        title: t('error'),
        description: error.response?.data?.message || t('promotionCreateFailed'),
        variant: 'destructive'
      });
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'RESTAURANT': return 'bg-red-100 text-red-800 border-red-200';
      case 'CAFE': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'CLOTHING': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'SUPERMARKET': return 'bg-green-100 text-green-800 border-green-200';
      case 'GYM': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'SERVICES': return 'bg-cyan-100 text-cyan-800 border-cyan-200';
      case 'FURNITURE': return 'bg-lime-100 text-lime-800 border-lime-200';
      case 'BEAUTY': return 'bg-pink-100 text-pink-800 border-pink-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'RESTAURANT': return '🍽️';
      case 'CAFE': return '☕';
      case 'CLOTHING': return '👕';
      case 'SUPERMARKET': return '🛒';
      case 'GYM': return '💪';
      case 'SERVICES': return '🔧';
      case 'FURNITURE': return '🛋️';
      case 'BEAUTY': return '💄';
      default: return '🏪';
    }
  };

  const handleDiscountChange = (value: number) => {
    if (discountType === 'percent') {
      setPromotionData({
        ...promotionData,
        discountPercent: value,
        newPrice: undefined
      });
    } else {
      setPromotionData({
        ...promotionData,
        newPrice: value,
        discountPercent: undefined
      });
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-4 md:p-8">
        {/* Header */}
        <div className="max-w-7xl mx-auto mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                {t('myStores')}
              </h1>
              <p className="text-gray-600">{t('manageAllYourStores')}</p>
            </div>
            <Button
              onClick={() => window.location.href = '/owner/add-parking'}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              <Plus className="h-5 w-5 mr-2" />
              {t('addNewStore')}
            </Button>
          </div>
        </div>

        {/* Stores Grid */}
        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        ) : stores.length === 0 ? (
          <div className="max-w-md mx-auto mt-20">
            <Card className="text-center p-8">
              <StoreIcon className="h-20 w-20 text-gray-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('noStoresYet')}</h2>
              <p className="text-gray-600 mb-6">{t('createYourFirstStore')}</p>
              <Button
                onClick={() => window.location.href = '/owner/add-parking'}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              >
                <Plus className="h-5 w-5 mr-2" />
                {t('createStore')}
              </Button>
            </Card>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stores.map((store) => (
              <Card key={store.id} className="overflow-hidden shadow-xl border-2 hover:shadow-2xl transition-all">
                {/* Store Card Header */}
                <div className="relative">
                  {store.logoUrl ? (
                    <div className="h-48 bg-gradient-to-r from-purple-400 to-pink-400 overflow-hidden">
                      <img
                        src={store.logoUrl}
                        alt={store.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-48 bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center">
                      <StoreIcon className="h-20 w-20 text-white opacity-50" />
                    </div>
                  )}

                  {/* Category Badge */}
                  <div className="absolute top-4 left-4">
                    <Badge className={`${getCategoryColor(store.category)} border text-sm px-3 py-1`}>
                      {getCategoryIcon(store.category)} {t(store.category.toLowerCase())}
                    </Badge>
                  </div>

                  {/* Status Badge */}
                  <div className="absolute top-4 right-4">
                    <Badge className={`${
                      store.status === 'ACTIVE'
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-500 text-white'
                    } px-3 py-1 text-sm`}>
                      {store.status}
                    </Badge>
                  </div>
                </div>

                <CardContent className="p-6">
                  {/* Store Name */}
                  <h3 className="text-xl font-bold text-gray-900 mb-2 truncate">{store.name}</h3>

                  {/* Description */}
                  {store.description && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{store.description}</p>
                  )}

                  {/* Quick Info */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin className="h-4 w-4 flex-shrink-0" />
                      <span className="truncate">{store.address}</span>
                    </div>
                    {store.phoneNumber && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Phone className="h-4 w-4 flex-shrink-0" />
                        <span>{store.phoneNumber}</span>
                      </div>
                    )}
                  </div>

                  {/* Subscription Status */}
                  {store.subscriptionExpiresAt && (
                    <div className={`mb-4 p-3 rounded-lg border-2 ${
                      store.hasActiveSubscription
                        ? 'bg-green-50 border-green-200'
                        : 'bg-red-50 border-red-200'
                    }`}>
                      <div className="flex items-center gap-2 mb-1">
                        <Calendar className="h-4 w-4" />
                        <span className="text-xs font-bold">
                          {store.hasActiveSubscription ? t('subscriptionActive') : t('subscriptionExpired')}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600">
                        {t('expiresOn')}: {new Date(store.subscriptionExpiresAt).toLocaleDateString()}
                      </p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      onClick={() => handleAddPromotion(store)}
                      className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                      size="sm"
                    >
                      <Tag className="h-4 w-4 mr-1" />
                      {t('addPromotion')}
                    </Button>
                    <Button
                      onClick={() => handleEditStore(store)}
                      variant="outline"
                      size="sm"
                    >
                      <Edit2 className="h-4 w-4 mr-1" />
                      {t('edit')}
                    </Button>
                  </div>

                  <Button
                    onClick={() => handleDeleteStore(store)}
                    variant="outline"
                    className="w-full mt-2 border-red-300 text-red-600 hover:bg-red-50"
                    size="sm"
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    {t('delete')}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal - Same as before */}
      {showDeleteConfirm && storeToDelete && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-center mb-4">
              <div className="bg-red-100 p-3 rounded-full">
                <Trash2 className="h-8 w-8 text-red-600" />
              </div>
            </div>

            <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">
              {t('deleteStore')}
            </h2>

            <p className="text-center text-gray-600 mb-6">
              {t('deleteStoreConfirm')} <strong>{storeToDelete.name}</strong>?
            </p>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6">
              <p className="text-sm text-yellow-800">
                ⚠️ {t('deleteStoreWarning')}
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setStoreToDelete(null);
                }}
                className="flex-1"
              >
                {t('cancel')}
              </Button>
              <Button
                onClick={confirmDeleteStore}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white"
              >
                {t('delete')}
              </Button>
            </div>
          </div>
        </div>
      )}
      {/* Add Promotion Modal - Keep existing code */}
            {isPromotionFormOpen && selectedStore && (
              <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                <div className="bg-white rounded-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl">
                  {/* Keep all existing promotion form code here */}
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                        {t('addPromotion')}
                      </h2>
                      <p className="text-gray-600 text-sm mt-1">
                        {t('for')} {selectedStore.name}
                      </p>
                    </div>
                    <button
                      onClick={() => setIsPromotionFormOpen(false)}
                      className="text-gray-400 hover:text-gray-600 text-3xl"
                    >
                      ×
                    </button>
                  </div>
      
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left Column */}
                    <div className="space-y-4">
                      {/* Basic Info */}
                      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-200">
                        <h3 className="text-lg font-bold mb-4 text-purple-700 flex items-center gap-2">
                          <Tag className="h-5 w-5" />
                          {t('promotionBasicInfo')}
                        </h3>
                        
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              {t('promotionTitle')} *
                            </label>
                            <Input
                              value={promotionData.title || ''}
                              onChange={(e) => setPromotionData({ ...promotionData, title: e.target.value })}
                              placeholder={t('promotionTitlePlaceholder')}
                            />
                          </div>
      
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              {t('productName')} *
                            </label>
                            <Input
                              value={promotionData.productName || ''}
                              onChange={(e) => setPromotionData({ ...promotionData, productName: e.target.value })}
                              placeholder={t('productNamePlaceholder')}
                            />
                          </div>
      
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              {t('description')}
                            </label>
                            <textarea
                              value={promotionData.description || ''}
                              onChange={(e) => setPromotionData({ ...promotionData, description: e.target.value })}
                              placeholder={t('promotionDescPlaceholder')}
                              rows={3}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            />
                          </div>
      
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              {t('imageUrl')}
                            </label>
                            
                            <div className="space-y-3">
                              <div className="flex items-center gap-3">
                                <label className="cursor-pointer">
                                  <div className="flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors border border-purple-300">
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    <span className="text-sm font-medium">{t('uploadImage') || 'Upload Image'}</span>
                                  </div>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        if (file.size > 2 * 1024 * 1024) {
                                          alert('Image size must be less than 2MB');
                                          return;
                                        }
                                        
                                        const reader = new FileReader();
                                        reader.onloadend = () => {
                                          const base64String = reader.result as string;
                                          setPromotionData({ ...promotionData, imageUrl: base64String });
                                        };
                                        reader.readAsDataURL(file);
                                      }
                                    }}
                                  />
                                </label>
                                
                                {promotionData.imageUrl && (
                                  <button
                                    type="button"
                                    onClick={() => setPromotionData({ ...promotionData, imageUrl: '' })}
                                    className="text-red-600 hover:text-red-800 text-sm font-medium"
                                  >
                                    {t('remove') || 'Remove'}
                                  </button>
                                )}
                              </div>
      
                              {promotionData.imageUrl && (
                                <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden border-2 border-purple-200">
                                  <img
                                    src={promotionData.imageUrl}
                                    alt="Preview"
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
      
                      {/* Timing */}
                      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-5 border border-blue-200">
                        <h3 className="text-lg font-bold mb-4 text-blue-700 flex items-center gap-2">
                          <Calendar className="h-5 w-5" />
                          {t('promotionTiming')}
                        </h3>
                        
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              {t('startTime')} *
                            </label>
                            <Input
                              type="datetime-local"
                              value={promotionData.startTime || ''}
                              onChange={(e) => setPromotionData({ ...promotionData, startTime: e.target.value })}
                            />
                          </div>
      
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              {t('endTime')} *
                            </label>
                            <Input
                              type="datetime-local"
                              value={promotionData.endTime || ''}
                              onChange={(e) => setPromotionData({ ...promotionData, endTime: e.target.value })}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
      
                    {/* Right Column */}
                    <div className="space-y-4">
                      {/* Pricing */}
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-200">
                        <h3 className="text-lg font-bold mb-4 text-green-700 flex items-center gap-2">
                          <DollarSign className="h-5 w-5" />
                          {t('pricing')}
                        </h3>
                        
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              {t('initialPrice')} * (TND)
                            </label>
                            <Input
                              type="number"
                              step="0.01"
                              value={promotionData.initialPrice || ''}
                              onChange={(e) => setPromotionData({ ...promotionData, initialPrice: parseFloat(e.target.value) })}
                              placeholder="0.00"
                            />
                          </div>
      
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              {t('discountType')}
                            </label>
                            <div className="flex gap-2 mb-3">
                              <Button
                                type="button"
                                variant={discountType === 'percent' ? 'default' : 'outline'}
                                onClick={() => setDiscountType('percent')}
                                className="flex-1"
                              >
                                <Percent className="h-4 w-4 mr-1" />
                                {t('percentage')}
                              </Button>
                              <Button
                                type="button"
                                variant={discountType === 'newPrice' ? 'default' : 'outline'}
                                onClick={() => setDiscountType('newPrice')}
                                className="flex-1"
                              >
                                <DollarSign className="h-4 w-4 mr-1" />
                                {t('newPrice')}
                              </Button>
                            </div>
      
                            {discountType === 'percent' ? (
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  {t('discountPercent')} *
                                </label>
                                <Input
                                  type="number"
                                  step="0.01"
                                  value={promotionData.discountPercent || ''}
                                  onChange={(e) => handleDiscountChange(parseFloat(e.target.value))}
                                  placeholder="20"
                                />
                              </div>
                            ) : (
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  {t('newPrice')} * (TND)
                                </label>
                                <Input
                                  type="number"
                                  step="0.01"
                                  value={promotionData.newPrice || ''}
                                  onChange={(e) => handleDiscountChange(parseFloat(e.target.value))}
                                  placeholder="0.00"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
      
                      {/* Quantity Settings */}
                      <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-5 border border-orange-200">
                        <h3 className="text-lg font-bold mb-4 text-orange-700">
                          {t('quantitySettings')}
                        </h3>
                        
                        <div className="space-y-4">
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={promotionData.isLimited || false}
                              onChange={(e) => setPromotionData({ ...promotionData, isLimited: e.target.checked })}
                              className="w-5 h-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                            />
                            <label className="text-sm font-medium text-gray-700">
                              {t('limitedQuantity')}
                            </label>
                          </div>
      
                          {promotionData.isLimited && (
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                {t('availableQuantity')} *
                              </label>
                              <Input
                                type="number"
                                value={promotionData.quantity || ''}
                                onChange={(e) => setPromotionData({ ...promotionData, quantity: parseInt(e.target.value) })}
                                placeholder="10"
                                min="1"
                              />
                            </div>
                          )}
                        </div>
                      </div>
      
                      {/* Map Settings */}
                      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-200">
                        <h3 className="text-lg font-bold mb-4 text-purple-700">
                          {t('mapSettings')}
                        </h3>
                        
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={promotionData.isDefault || false}
                            onChange={(e) => setPromotionData({ ...promotionData, isDefault: e.target.checked })}
                            className="w-5 h-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                          />
                          <label className="text-sm font-medium text-gray-700">
                            {t('showAsDefaultOnMap')}
                          </label>
                        </div>
                        <p className="text-xs text-gray-500 mt-2 ml-8">
                          {t('defaultPromotionDesc')}
                        </p>
                      </div>
                    </div>
                  </div>
      
                  {/* Action Buttons */}
                  <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
                    <Button
                      variant="outline"
                      onClick={() => setIsPromotionFormOpen(false)}
                    >
                      {t('cancel')}
                    </Button>
                    <Button
                      onClick={handleCreatePromotion}
                      className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                    >
                      {t('createPromotion')}
                    </Button>
                  </div>
                </div>
              </div>
            )}
            {/* Edit Store Modal */}
      {isEditFormOpen && storeToEdit && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  {t('editStore')}
                </h2>
                <p className="text-gray-600 text-sm mt-1">{storeToEdit.name}</p>
              </div>
              <button
                onClick={() => setIsEditFormOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-3xl"
              >
                ×
              </button>
            </div>
      
            {/* Form Content */}
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-200">
                <h3 className="text-lg font-bold mb-4 text-purple-700 flex items-center gap-2">
                  <StoreIcon className="h-5 w-5" />
                  {t('basicInformation')}
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('storeName')} *
                    </label>
                    <Input
                      value={editStoreData.name || ''}
                      onChange={(e) => setEditStoreData({ ...editStoreData, name: e.target.value })}
                      placeholder={t('storeNamePlaceholder')}
                    />
                  </div>
      
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('description')}
                    </label>
                    <textarea
                      value={editStoreData.description || ''}
                      onChange={(e) => setEditStoreData({ ...editStoreData, description: e.target.value })}
                      placeholder={t('storeDescPlaceholder')}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
      
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('category')} *
                    </label>
                    <Select 
                      value={editStoreData.category} 
                      onValueChange={(value) => setEditStoreData({ ...editStoreData, category: value as any })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="RESTAURANT">{t('restaurant')}</SelectItem>
                        <SelectItem value="CAFE">{t('cafe')}</SelectItem>
                        <SelectItem value="CLOTHING">{t('clothing')}</SelectItem>
                        <SelectItem value="SUPERMARKET">{t('supermarket')}</SelectItem>
                        <SelectItem value="GYM">{t('gym')}</SelectItem>
                        <SelectItem value="SERVICES">{t('services')}</SelectItem>
                        <SelectItem value="FURNITURE">{t('furniture')}</SelectItem>
                        <SelectItem value="BEAUTY">{t('beauty')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
      
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('logoUrl')}
                    </label>
                    
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <label className="cursor-pointer">
                          <div className="flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors border border-purple-300">
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span className="text-sm font-medium">{t('uploadLogo')}</span>
                          </div>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                if (file.size > 2 * 1024 * 1024) {
                                  alert('Image size must be less than 2MB');
                                  return;
                                }
                                
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  const base64String = reader.result as string;
                                  setEditStoreData({ ...editStoreData, logoUrl: base64String });
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                        
                        {editStoreData.logoUrl && (
                          <button
                            type="button"
                            onClick={() => setEditStoreData({ ...editStoreData, logoUrl: '' })}
                            className="text-red-600 hover:text-red-800 text-sm font-medium"
                          >
                            {t('remove')}
                          </button>
                        )}
                      </div>
      
                      {editStoreData.logoUrl && (
                        <div className="relative w-full h-32 bg-gray-100 rounded-lg overflow-hidden border-2 border-purple-200">
                          <img
                            src={editStoreData.logoUrl}
                            alt="Logo Preview"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
      
              {/* Location */}
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-5 border border-blue-200">
                <h3 className="text-lg font-bold mb-4 text-blue-700 flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  {t('location')}
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('address')} *
                    </label>
                    <Input
                      value={editStoreData.address || ''}
                      onChange={(e) => setEditStoreData({ ...editStoreData, address: e.target.value })}
                      placeholder={t('addressPlaceholder')}
                    />
                  </div>
      
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('latitude')} *
                      </label>
                      <Input
                        type="number"
                        step="0.000001"
                        value={editStoreData.latitude || ''}
                        onChange={(e) => setEditStoreData({ ...editStoreData, latitude: parseFloat(e.target.value) })}
                        placeholder="36.8065"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('longitude')} *
                      </label>
                      <Input
                        type="number"
                        step="0.000001"
                        value={editStoreData.longitude || ''}
                        onChange={(e) => setEditStoreData({ ...editStoreData, longitude: parseFloat(e.target.value) })}
                        placeholder="10.1815"
                      />
                    </div>
                  </div>
                </div>
              </div>
      
              {/* Contact Information */}
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-200">
                <h3 className="text-lg font-bold mb-4 text-green-700 flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  {t('contactInformation')}
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('phoneNumber')}
                    </label>
                    <Input
                      type="tel"
                      value={editStoreData.phoneNumber || ''}
                      onChange={(e) => setEditStoreData({ ...editStoreData, phoneNumber: e.target.value })}
                      placeholder="+216 XX XXX XXX"
                    />
                  </div>
      
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('email')}
                    </label>
                    <Input
                      type="email"
                      value={editStoreData.email || ''}
                      onChange={(e) => setEditStoreData({ ...editStoreData, email: e.target.value })}
                      placeholder="store@example.com"
                    />
                  </div>
                </div>
              </div>
      
              {/* Operating Hours */}
              <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-5 border border-orange-200">
                <h3 className="text-lg font-bold mb-4 text-orange-700 flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  {t('operatingHours')}
                </h3>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={editStoreData.is24Hours || false}
                      onChange={(e) => setEditStoreData({ ...editStoreData, is24Hours: e.target.checked })}
                      className="w-5 h-5 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                    />
                    <label className="text-sm font-medium text-gray-700">
                      {t('open24Hours')}
                    </label>
                  </div>
                  <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {t('supportDelivery')}
                        </label>
                        <input
                          type="checkbox"
                          checked={editStoreData.isSupportDelivery || false}
                          onChange={(e) => setEditStoreData({ ...editStoreData, isSupportDelivery: e.target.checked })}
                          className="w-5 h-5 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                        />
                      </div>
                  
      
                  {!editStoreData.is24Hours && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {t('openingTime')}
                        </label>
                        <Input
                          type="time"
                          value={editStoreData.openingTime || ''}
                          onChange={(e) => setEditStoreData({ ...editStoreData, openingTime: e.target.value })}
                        />
                      </div>
                       
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {t('closingTime')}
                        </label>
                        <Input
                          type="time"
                          value={editStoreData.closingTime || ''}
                          onChange={(e) => setEditStoreData({ ...editStoreData, closingTime: e.target.value })}
                        />
                      </div>
                      
                    </div>
                  )}
                </div>
              </div>
            </div>
      
            {/* Action Buttons */}
            <div className="flex gap-3 mt-6 pt-4 border-t border-gray-200">
              <Button
                variant="outline"
                onClick={() => setIsEditFormOpen(false)}
                className="flex-1"
              >
                {t('cancel')}
              </Button>
              <Button
                onClick={handleUpdateStore}
                className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              >
                {t('saveChanges')}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Add Promotion Modal - Reuse exact same code from AllStores */}
      {/* Edit Store Modal - Reuse exact same code from AllStores */}
      {/* Copy the entire promotion and edit modals from the AllStores component */}
    </Layout>
  );
};

export default OwnerCreatedShops;