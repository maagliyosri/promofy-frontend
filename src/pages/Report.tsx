import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { toast } from '../components/ui/use-toast';
import { Tag, Calendar, Percent, DollarSign, Package, Star, Edit2, Trash2, Clock, Store, Eye, X, AlertCircle, Copy } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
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
  totalQuantity?: number;
  availableQuantity?: number;
  startTime: string;
  endTime: string;
  isDefault: boolean;
  status: string;
  storeId: number;
  storeName: string;
  createdAt: string;
  updatedAt: string;
}

interface UpdatePromotionRequest {
  title?: string;
  productName?: string;
  description?: string;
  imageUrl?: string;
  initialPrice?: number;
  discountPercent?: number;
  newPrice?: number;
  isLimited?: boolean;
  totalQuantity?: number;        // Changed from 'quantity' to match backend
  availableQuantity?: number;    // Added for manual adjustments
  startTime?: string;
  endTime?: string;
  isDefault?: boolean;
  status?: string;
}

const AllPromotions: React.FC = () => {
  const { t } = useTranslation();
  const [promotions, setPromotions] = useState<PromotionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [storeFilter, setStoreFilter] = useState('all');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedPromotion, setSelectedPromotion] = useState<PromotionData | null>(null);
  const [editData, setEditData] = useState<Partial<UpdatePromotionRequest>>({});
  const [discountType, setDiscountType] = useState<'percent' | 'newPrice'>('percent');

  useEffect(() => {
    fetchMyPromotions();
  }, []);

  const fetchMyPromotions = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      // First get stores
      const storesResponse = await axios.get('http://localhost:8080/api/v1/stores/my-stores', {
        headers: { Authorization: `Bearer ${token}` }
      });

      const stores = storesResponse.data;
      const storeIds = stores.map((s: any) => s.id);

      // Then get all promotions for these stores
      const allPromotions: PromotionData[] = [];
      for (const storeId of storeIds) {
        try {
          const promoResponse = await axios.get(
            `http://localhost:8080/api/v1/promotions/store/${storeId}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          allPromotions.push(...promoResponse.data);
        } catch (err) {
          console.error(`Error fetching promotions for store ${storeId}:`, err);
        }
      }

      setPromotions(allPromotions);
    } catch (err) {
      console.error(err);
      toast({
        title: t('error'),
        description: t('failedToLoadPromotions'),
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };
const handleDuplicatePromotion = async (promotion: PromotionData) => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      alert(t('pleaseLogin'));
      return;
    }

    // Create a copy of the promotion with modified fields
    const duplicatedPromotion = {
      title: `${promotion.title} (Copy)`,
      productName: promotion.productName,
      description: promotion.description,
      imageUrl: promotion.imageUrl,
      initialPrice: promotion.initialPrice,
      discountPercent: promotion.discountPercent,
      newPrice: promotion.newPrice,
      isLimited: promotion.isLimited,
      totalQuantity: promotion.totalQuantity,
      availableQuantity: promotion.totalQuantity, // Reset to full quantity
      startTime: new Date(Date.now() + 3_700_000).toISOString().slice(0, 16), // Start in 1 hour
      endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16), // End in 7 days
      isDefault: false, // Don't duplicate as default
      status: 'ACTIVE',
      storeId: promotion.storeId
    };

    const response = await axios.post(
      'http://localhost:8080/api/v1/promotions',
      duplicatedPromotion,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    alert(t('promotionDuplicatedSuccessfully') || 'Promotion duplicated successfully!');
    fetchMyPromotions(); // Refresh the list
  } catch (error: any) {
    console.error('Error duplicating promotion:', error);
    alert(error.response?.data?.message || t('failedToDuplicatePromotion') || 'Failed to duplicate promotion');
  }
};
  const handleEdit = (promotion: PromotionData) => {
  setSelectedPromotion(promotion);
  
  // Determine discount type based on what's provided
  const hasDiscountPercent = promotion.discountPercent !== null && promotion.discountPercent !== undefined;
  const hasNewPrice = promotion.newPrice !== null && promotion.newPrice !== undefined;
  
  setEditData({
    title: promotion.title,
    productName: promotion.productName,
    description: promotion.description || '',
    imageUrl: promotion.imageUrl || '',
    initialPrice: promotion.initialPrice,
    discountPercent: promotion.discountPercent,
    newPrice: promotion.newPrice,
    isLimited: promotion.isLimited,
    totalQuantity: promotion.totalQuantity,           // Changed from 'quantity'
    availableQuantity: promotion.availableQuantity,   // Added
    startTime: promotion.startTime.slice(0, 16),
    endTime: promotion.endTime.slice(0, 16),
    isDefault: promotion.isDefault,
    status: promotion.status
  });
  
  // Set discount type intelligently
  if (hasDiscountPercent && promotion.discountPercent > 0) {
    setDiscountType('percent');
  } else if (hasNewPrice) {
    setDiscountType('newPrice');
  } else {
    setDiscountType('percent'); // Default
  }
  
  setIsEditModalOpen(true);
};

const handleUpdatePromotion = async () => {
  if (!selectedPromotion) return;

  try {
    const token = localStorage.getItem('token');
    if (!token) return;

    // Prepare update payload - only send changed fields
    const updatePayload: UpdatePromotionRequest = {};

    // Basic fields
    if (editData.title !== selectedPromotion.title) updatePayload.title = editData.title;
    if (editData.productName !== selectedPromotion.productName) updatePayload.productName = editData.productName;
    if (editData.description !== selectedPromotion.description) updatePayload.description = editData.description;
    if (editData.imageUrl !== selectedPromotion.imageUrl) updatePayload.imageUrl = editData.imageUrl;
    if (editData.status !== selectedPromotion.status) updatePayload.status = editData.status;
    if (editData.isDefault !== selectedPromotion.isDefault) updatePayload.isDefault = editData.isDefault;
    if (editData.isLimited !== selectedPromotion.isLimited) updatePayload.isLimited = editData.isLimited;

    // Price fields - based on discount type
    if (editData.initialPrice !== selectedPromotion.initialPrice) {
      updatePayload.initialPrice = editData.initialPrice;
    }

    if (discountType === 'percent') {
      if (editData.discountPercent !== selectedPromotion.discountPercent) {
        updatePayload.discountPercent = editData.discountPercent;
      }
    } else {
      if (editData.newPrice !== selectedPromotion.newPrice) {
        updatePayload.newPrice = editData.newPrice;
      }
    }

    // Quantity fields - Changed from 'quantity' to 'totalQuantity'
    if (editData.totalQuantity !== selectedPromotion.totalQuantity) {
      updatePayload.totalQuantity = editData.totalQuantity;
    }
    
    // Allow manual available quantity adjustment if changed
    if (editData.availableQuantity !== selectedPromotion.availableQuantity) {
      updatePayload.availableQuantity = editData.availableQuantity;
    }

    // Date fields
    const newStartTime = editData.startTime ? `${editData.startTime}:00` : undefined;
    const newEndTime = editData.endTime ? `${editData.endTime}:00` : undefined;
    
    if (newStartTime !== selectedPromotion.startTime) {
      updatePayload.startTime = newStartTime;
    }
    if (newEndTime !== selectedPromotion.endTime) {
      updatePayload.endTime = newEndTime;
    }

    // Only send request if there are changes
    if (Object.keys(updatePayload).length === 0) {
      toast({
        title: t('info'),
        description: t('noChangesDetected'),
        variant: 'default'
      });
      setIsEditModalOpen(false);
      return;
    }

    await axios.put(
      `http://localhost:8080/api/v1/promotions/${selectedPromotion.id}`,
      updatePayload,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    toast({
      title: t('success'),
      description: t('promotionUpdatedSuccessfully')
    });

    setIsEditModalOpen(false);
    fetchMyPromotions();
  } catch (err: any) {
    console.error('Update error:', err);
    toast({
      title: t('error'),
      description: err.response?.data?.message || t('failedToUpdatePromotion'),
      variant: 'destructive'
    });
  }
};

  const handleView = (promotion: PromotionData) => {
    setSelectedPromotion(promotion);
    setIsViewModalOpen(true);
  };

  const handleUpdate = async () => {
    if (!selectedPromotion) return;

    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `http://localhost:8080/api/v1/promotions/${selectedPromotion.id}`,
        editData,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          }
        }
      );

      setPromotions(prev =>
        prev.map(p => (p.id === selectedPromotion.id ? response.data : p))
      );

      toast({
        title: t('success'),
        description: t('promotionUpdated')
      });

      setIsEditModalOpen(false);
      setSelectedPromotion(null);
    } catch (error: any) {
      console.error('Error updating promotion:', error);
      toast({
        title: t('error'),
        description: error.response?.data?.message || t('promotionUpdateFailed'),
        variant: 'destructive'
      });
    }
  };

  const handleDelete = async (promotionId: number) => {
    if (!window.confirm(t('confirmDeletePromotion'))) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:8080/api/v1/promotions/${promotionId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setPromotions(prev => prev.filter(p => p.id !== promotionId));

      toast({
        title: t('success'),
        description: t('promotionDeleted')
      });
    } catch (error: any) {
      console.error('Error deleting promotion:', error);
      toast({
        title: t('error'),
        description: error.response?.data?.message || t('promotionDeleteFailed'),
        variant: 'destructive'
      });
    }
  };

  const handleSetDefault = async (promotion: PromotionData) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:8080/api/v1/promotions/${promotion.id}`,
        { isDefault: true },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          }
        }
      );

      // Update local state
      setPromotions(prev =>
        prev.map(p => ({
          ...p,
          isDefault: p.storeId === promotion.storeId ? p.id === promotion.id : false
        }))
      );

      toast({
        title: t('success'),
        description: t('defaultPromotionSet')
      });
    } catch (error: any) {
      console.error('Error setting default:', error);
      toast({
        title: t('error'),
        description: error.response?.data?.message || t('failedToSetDefault'),
        variant: 'destructive'
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-800';
      case 'INACTIVE': return 'bg-gray-100 text-gray-800';
      case 'EXPIRED': return 'bg-red-100 text-red-800';
      case 'SOLD_OUT': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredPromotions = promotions.filter(promo => {
    const matchesSearch = promo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         promo.productName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || promo.status === statusFilter;
    const matchesStore = storeFilter === 'all' || promo.storeId.toString() === storeFilter;
    return matchesSearch && matchesStatus && matchesStore;
  });

const uniqueStores = Array.from(
  new Map(
    promotions.map(p => [p.storeId, { id: p.storeId, name: p.storeName }])
  ).values()
);

  const handleDiscountChange = (value: number) => {
    if (discountType === 'percent') {
      setEditData({ ...editData, discountPercent: value, newPrice: undefined });
    } else {
      setEditData({ ...editData, newPrice: value, discountPercent: undefined });
    }
  };

  

  return (
    <Layout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              {t('myPromotions')}
            </h1>
            <p className="text-gray-600">{t('manageYourPromotions')}</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-l-4 border-purple-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Tag className="h-4 w-4" />
                {t('totalPromotions')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{promotions.length}</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-green-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {t('activePromotions')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {promotions.filter(p => p.status === 'ACTIVE').length}
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-orange-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {t('limitedQuantity')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {promotions.filter(p => p.isLimited).length}
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-pink-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {t('default')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-pink-600">
                {promotions.filter(p => p.isDefault).length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle>{t('filter')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <Input
                placeholder={t('searchPromotions')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
              />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder={t('filterByStatus')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('allStatuses')}</SelectItem>
                  <SelectItem value="ACTIVE">{t('active')}</SelectItem>
                  <SelectItem value="INACTIVE">{t('inactive')}</SelectItem>
                  <SelectItem value="EXPIRED">{t('expired')}</SelectItem>
                  <SelectItem value="SOLD_OUT">{t('soldOut')}</SelectItem>
                </SelectContent>
              </Select>

              
              <Select value={storeFilter} onValueChange={setStoreFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder={t('filterByStore')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('allStores')}</SelectItem>
                  {uniqueStores.map(store => (
                    <SelectItem key={store.id} value={store.id.toString()}>
                      {store.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Promotions Table */}
        <Card>
          <CardHeader>
            <CardTitle>{t('promotions')} ({filteredPromotions.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('Promotion')}</TableHead>
                  <TableHead>{t('store')}</TableHead>
                  <TableHead>{t('pricing')}</TableHead>
                  <TableHead>{t('Quantity')}</TableHead>
                  <TableHead>{t('Status')}</TableHead>
                  <TableHead>{t('Actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPromotions.map((promo) => (
                  <TableRow key={promo.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {promo.imageUrl && (
                          <img src={promo.imageUrl} alt={promo.title} className="h-12 w-12 rounded-lg object-cover" />
                        )}
                        <div>
                          <div className="font-medium text-gray-900 flex items-center gap-2">
                            {promo.title}
                            {promo.isDefault && (
                              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                            )}
                          </div>
                          <div className="text-sm text-gray-500">{promo.productName}</div>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Store className="h-4 w-4 text-gray-400" />
                        <span className="text-sm">{promo.storeName}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-green-600">{promo.newPrice} TND</span>
                          <span className="text-xs text-gray-500 line-through">{promo.initialPrice} TND</span>
                        </div>
                        <Badge className="bg-red-100 text-red-800 text-xs">
                          -{promo.discountPercent.toFixed(0)}%
                        </Badge>
                      </div>
                    </TableCell>

                    <TableCell>
                      {promo.isLimited ? (
                        <div className="flex items-center gap-2 text-sm">
                          <Package className="h-4 w-4 text-orange-500" />
                          <span>{promo.availableQuantity}/{promo.totalQuantity}</span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500">{t('unlimited')}</span>
                      )}
                    </TableCell>

                    <TableCell>
                      <Badge className={getStatusColor(promo.status)}>
                        {t(promo.status.toLowerCase())}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleView(promo)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(promo)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
  onClick={() => {
    if (confirm(t('confirmDuplicate') || 'Are you sure you want to duplicate this promotion?')) {
      handleDuplicatePromotion(promo);
    }
  }}
  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
  title={t('duplicate') || 'Duplicate'}
>
  <Copy className="h-4 w-4" />
</Button>
                        {!promo.isDefault && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleSetDefault(promo)}
                            className="text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50"
                          >
                            <Star className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(promo.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* View Modal */}
      {isViewModalOpen && selectedPromotion && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  {t('promotionDetails')}
                </h2>
                <button
                  onClick={() => setIsViewModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {selectedPromotion.imageUrl && (
                <img 
                  src={selectedPromotion.imageUrl} 
                  alt={selectedPromotion.title}
                  className="w-full h-64 object-cover rounded-xl"
                />
              )}

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-2xl font-bold text-gray-900">{selectedPromotion.title}</h3>
                  {selectedPromotion.isDefault && (
                    <Badge className="bg-yellow-100 text-yellow-800">
                      <Star className="h-3 w-3 mr-1 fill-yellow-600" />
                      {t('default')}
                    </Badge>
                  )}
                </div>
                <p className="text-lg text-gray-600 mb-2">{selectedPromotion.productName}</p>
                {selectedPromotion.description && (
                  <p className="text-gray-600">{selectedPromotion.description}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <p className="text-sm text-gray-600 mb-1">{t('newPrice')}</p>
                  <p className="text-2xl font-bold text-green-600">{selectedPromotion.newPrice} TND</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <p className="text-sm text-gray-600 mb-1">{t('initialPrice')}</p>
                  <p className="text-2xl font-bold text-gray-600 line-through">{selectedPromotion.initialPrice} TND</p>
                </div>
              </div>

              <div className="flex items-center justify-center py-4">
                <Badge className="bg-red-100 text-red-800 text-lg px-4 py-2">
                  -{selectedPromotion.discountPercent.toFixed(0)}% {t('off')}
                </Badge>
              </div>

              {selectedPromotion.isLimited && (
                <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Package className="h-5 w-5 text-orange-600" />
                    <p className="font-medium text-orange-900">{t('limitedQuantity')}</p>
                  </div>
                  <p className="text-lg">
                    <span className="font-bold text-orange-600">{selectedPromotion.availableQuantity}</span>
                    <span className="text-gray-600"> / {selectedPromotion.totalQuantity} {t('remaining')}</span>
                  </p>
                </div>
              )}

              <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-5 w-5 text-purple-600" />
                  <p className="font-medium text-purple-900">{t('validity')}</p>
                </div>
                <div className="space-y-1 text-sm text-gray-600">
                  <p>{t('from')}: {new Date(selectedPromotion.startTime).toLocaleString()}</p>
                  <p>{t('to')}: {new Date(selectedPromotion.endTime).toLocaleString()}</p>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div className="flex items-center gap-2 mb-2">
                  <Store className="h-5 w-5 text-gray-600" />
                  <p className="font-medium text-gray-900">{t('store')}</p>
                </div>
                <p className="text-gray-600">{selectedPromotion.storeName}</p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-200 text-sm text-gray-500">
                <span>{t('createdAt')}: {new Date(selectedPromotion.createdAt).toLocaleDateString()}</span>
                <Badge className={getStatusColor(selectedPromotion.status)}>
                  {t(selectedPromotion.status.toLowerCase())}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal - Similar structure to Add Promotion modal in AllStores.tsx */}
      {isEditModalOpen && selectedPromotion && (
  <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-4">
    <div className="bg-white rounded-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
          {t('editPromotion')}
        </h2>
        <button
          onClick={() => setIsEditModalOpen(false)}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Basic Info & Timing */}
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-200">
            <h3 className="text-lg font-bold mb-4 text-purple-700">{t('promotionBasicInfo')}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('promotionTitle')} *</label>
                <Input
                  value={editData.title || ''}
                  onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('productName')} *</label>
                <Input
                  value={editData.productName || ''}
                  onChange={(e) => setEditData({ ...editData, productName: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('description')}</label>
                <textarea
                  value={editData.description || ''}
                  onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div className="flex items-center gap-3">
                  <label className="cursor-pointer">
                    <div className="flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors border border-purple-300">
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="text-sm font-medium">{t('uploadPhoto')}</span>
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
                            setEditData({ ...editData, imageUrl: base64String });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                  
                  {editData.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setEditData({ ...editData, imageUrl: '' })}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                      {t('remove')}
                    </button>
                  )}
                  
                </div>
                {editData.imageUrl && (
                  <div className="relative w-full h-32 bg-gray-100 rounded-lg overflow-hidden border-2 border-purple-200">
                    <img
                      src={editData.imageUrl}
                      alt="Logo Preview"
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-5 border border-blue-200">
            <h3 className="text-lg font-bold mb-4 text-blue-700">{t('promotionTiming')}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('startTime')}</label>
                <Input
                  type="datetime-local"
                  value={editData.startTime || ''}
                  onChange={(e) => setEditData({ ...editData, startTime: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('endTime')}</label>
                <Input
                  type="datetime-local"
                  value={editData.endTime || ''}
                  onChange={(e) => setEditData({ ...editData, endTime: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Pricing & Settings */}
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-200">
            <h3 className="text-lg font-bold mb-4 text-green-700">{t('pricing')}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('initialPrice')} (TND)</label>
                <Input
                  type="number"
                  step="0.01"
                  value={editData.initialPrice || ''}
                  onChange={(e) => setEditData({ ...editData, initialPrice: parseFloat(e.target.value) })}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={discountType === 'percent' ? 'default' : 'outline'}
                  onClick={() => setDiscountType('percent')}
                  className="flex-1"
                >
                  {t('percentage')}
                </Button>
                <Button
                  type="button"
                  variant={discountType === 'newPrice' ? 'default' : 'outline'}
                  onClick={() => setDiscountType('newPrice')}
                  className="flex-1"
                >
                  {t('newPrice')}
                </Button>
              </div>
              {discountType === 'percent' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('discountPercentage')} (%)</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={editData.discountPercent || ''}
                    onChange={(e) => setEditData({ ...editData, discountPercent: parseFloat(e.target.value) })}
                    placeholder="20"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('newPrice')} (TND)</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={editData.newPrice || ''}
                    onChange={(e) => setEditData({ ...editData, newPrice: parseFloat(e.target.value) })}
                    placeholder="0.00"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-5 border border-orange-200">
            <h3 className="text-lg font-bold mb-4 text-orange-700 flex items-center gap-2">
              <Package className="h-5 w-5" />
              {t('quantitySettings')}
            </h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={editData.isLimited || false}
                  onChange={(e) => setEditData({ ...editData, isLimited: e.target.checked })}
                  className="w-5 h-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                <label className="text-sm font-medium text-gray-700">{t('limitedQuantity')}</label>
              </div>
              
              {editData.isLimited && (
                <div className="space-y-4 pt-2">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('totalQuantity')} *
                      </label>
                      <Input
                        type="number"
                        value={editData.totalQuantity || ''}
                        onChange={(e) => setEditData({ 
                          ...editData, 
                          totalQuantity: parseInt(e.target.value) || 0 
                        })}
                        min="0"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        {t('original')}: {selectedPromotion.totalQuantity || 0}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('availableQuantity')}
                      </label>
                      <Input
                        type="number"
                        value={editData.availableQuantity || ''}
                        onChange={(e) => {
                          const newAvailable = parseInt(e.target.value) || 0;
                          const total = editData.totalQuantity || 0;
                          if (newAvailable <= total) {
                            setEditData({ 
                              ...editData, 
                              availableQuantity: newAvailable 
                            });
                          }
                        }}
                        min="0"
                        max={editData.totalQuantity || 0}
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        {t('current')}: {selectedPromotion.availableQuantity || 0}
                      </p>
                    </div>
                  </div>

                  {/* Quantity Management Info */}
                  <div className="bg-blue-100 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="text-xs text-blue-800 space-y-1">
                        <p className="font-medium">{t('quantityManagementInfo')}:</p>
                        <ul className="list-disc list-inside space-y-0.5 ml-2">
                          <li>{t('activePromoAddToAvailable')}</li>
                          <li>{t('expiredPromoResetToTotal')}</li>
                          <li>{t('cannotReduceBelowRedeemed')}</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Redeemed Count Display */}
                  {selectedPromotion.status === 'ACTIVE' && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-green-800">{t('itemsRedeemed')}:</span>
                        <span className="text-lg font-bold text-green-600">
                          {(selectedPromotion.totalQuantity || 0) - (selectedPromotion.availableQuantity || 0)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-200">
            <h3 className="text-lg font-bold mb-4 text-purple-700">{t('settings')}</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={editData.isDefault || false}
                  onChange={(e) => setEditData({ ...editData, isDefault: e.target.checked })}
                  className="w-5 h-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                <label className="text-sm font-medium text-gray-700">{t('showAsDefaultOnMap')}</label>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('status')}</label>
                <Select 
                  value={editData.status || ''} 
                  onValueChange={(value) => setEditData({ ...editData, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACTIVE">{t('active')}</SelectItem>
                    <SelectItem value="INACTIVE">{t('inactive')}</SelectItem>
                    <SelectItem value="EXPIRED">{t('expired')}</SelectItem>
                    <SelectItem value="SOLD_OUT">{t('soldOut')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
        <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
          {t('cancel')}
        </Button>
        <Button
          onClick={handleUpdatePromotion}
          className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
        >
          {t('updatePromotion')}
        </Button>
      </div>
    </div>
  </div>
)}

    </Layout>
  );
};

export default AllPromotions;