import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { toast } from '../components/ui/use-toast';
import { 
  Tag, Calendar, User, Store, CheckCircle, Clock, 
  X, Search, Filter, Loader, AlertCircle, Mail,
  Package, DollarSign, Eye, QrCode,
  MapPin,
  Phone
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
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
  storeSupportsDelivery?: boolean; // Add this
  userPhoneNumber?: string;
  userAddress?: string;

}

interface StoreOption {
  id: number;
  name: string;
  isSupportDelivery?: boolean; // Add this

}

const AdminPromotionRequests: React.FC = () => {
  const { t } = useTranslation();
  const [requests, setRequests] = useState<PromotionRequestData[]>([]);
  const [stores, setStores] = useState<StoreOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [storeFilter, setStoreFilter] = useState('all');
  const [selectedRequest, setSelectedRequest] = useState<PromotionRequestData | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [redeemingId, setRedeemingId] = useState<number | null>(null);

  useEffect(() => {
    fetchStoresAndRequests();
  }, []);

  const fetchStoresAndRequests = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) return;

      // Fetch user's stores
      const storesResponse = await axios.get('http://localhost:8080/api/v1/stores/my-stores', {
        headers: { Authorization: `Bearer ${token}` }
      });

      const myStores = storesResponse.data;
      setStores(myStores);

      // Fetch requests for all stores
      const allRequests: PromotionRequestData[] = [];
      for (const store of myStores) {
        try {
          const requestsResponse = await axios.get(
            `http://localhost:8080/api/v1/promotions/store/${store.id}/requests`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          allRequests.push(...requestsResponse.data);
        } catch (err) {
          console.error(`Error fetching requests for store ${store.id}:`, err);
        }
      }

      // Sort by creation date (newest first)
      allRequests.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      setRequests(allRequests);
    } catch (err: any) {
      console.error('Failed to fetch data:', err);
      toast({
        title: t('error'),
        description: t('failedToLoadRequests'),
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRedeemRequest = async (requestCode: string, requestId: number) => {
    if (!window.confirm(t('confirmRedeemRequest'))) return;

    try {
      setRedeemingId(requestId);
      const token = localStorage.getItem('token');

      await axios.post(
        `http://localhost:8080/api/v1/promotions/redeem/${requestCode}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Update local state
      setRequests(prev =>
        prev.map(req =>
          req.id === requestId
            ? { ...req, status: 'REDEEMED', redeemedAt: new Date().toISOString() }
            : req
        )
      );

      toast({
        title: t('success'),
        description: t('requestRedeemedSuccessfully')
      });
    } catch (err: any) {
      console.error('Redeem error:', err);
      toast({
        title: t('error'),
        description: err.response?.data?.message || t('failedToRedeemRequest'),
        variant: 'destructive'
      });
    } finally {
      setRedeemingId(null);
    }
  };

  const handleViewDetails = (request: PromotionRequestData) => {
    setSelectedRequest(request);
    setIsViewModalOpen(true);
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

  const filteredRequests = requests.filter(req => {
    const matchesSearch = 
      req.requestCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.promotionTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.userFirstname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.userLastname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.userEmail.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || req.status === statusFilter;
    const matchesStore = storeFilter === 'all' || req.storeId.toString() === storeFilter;
    
    return matchesSearch && matchesStatus && matchesStore;
  });

  const stats = {
    total: requests.length,
    pending: requests.filter(r => r.status === 'PENDING').length,
    redeemed: requests.filter(r => r.status === 'REDEEMED').length,
    cancelled: requests.filter(r => r.status === 'CANCELLED').length
  };

  if (loading) {
    return (
      <Layout>
        <div className="p-6">
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader className="h-12 w-12 text-purple-500 animate-spin mx-auto mb-4" />
              <p className="text-gray-600">{t('loadingRequests')}</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              {t('promotionRequests')}
            </h1>
            <p className="text-gray-600">{t('manageCustomerPromotionRequests')}</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-l-4 border-purple-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Tag className="h-4 w-4" />
                {t('totalRequests')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{stats.total}</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-yellow-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                {t('pending')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-green-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                {t('redeemed')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.redeemed}</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-red-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <X className="h-4 w-4" />
                {t('cancelled')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.cancelled}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              {t('filters')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder={t('searchByCodeCustomerOrPromotion')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder={t('filterByStatus')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('allStatuses')}</SelectItem>
                  <SelectItem value="PENDING">{t('pending')}</SelectItem>
                  <SelectItem value="REDEEMED">{t('redeemed')}</SelectItem>
                  <SelectItem value="CANCELLED">{t('cancelled')}</SelectItem>
                  <SelectItem value="EXPIRED">{t('expired')}</SelectItem>
                </SelectContent>
              </Select>

             
            </div>
          </CardContent>
        </Card>

        {/* Requests Table */}
        <Card>
          <CardHeader>
            <CardTitle>{t('requests')} ({filteredRequests.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredRequests.length === 0 ? (
              <div className="text-center py-12">
                <Tag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('noRequestsFound')}</h3>
                <p className="text-gray-600">{t('noRequestsMatchFilters')}</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('requestCode')}</TableHead>
                    <TableHead>{t('customer')}</TableHead>
                    <TableHead>{t('promotion')}</TableHead>
                    <TableHead>{t('store')}</TableHead>
                    <TableHead>{t('discount')}</TableHead>
                    {/* Only show if any store supports delivery */}
                  {stores.some(s => s.isSupportDelivery) && (
                    <TableHead>{t('delivery')}</TableHead>
                  )}
                    <TableHead>{t('requestDate')}</TableHead>
                    <TableHead>{t('status')}</TableHead>
                    <TableHead>{t('actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((request) => (
                    <TableRow key={request.id} className="hover:bg-gray-50">
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <QrCode className="h-4 w-4 text-purple-500" />
                          <code className="font-mono font-semibold text-purple-600">
                            {request.requestCode}
                          </code>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white font-semibold text-sm">
                            {request.userFirstname[0]}{request.userLastname[0]}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">
                              {request.userFirstname} {request.userLastname}
                            </div>
                            <div className="text-xs text-gray-500 flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {request.userEmail}
                            </div>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="max-w-xs">
                          <div className="font-medium text-gray-900 truncate">
                            {request.promotionTitle}
                          </div>
                          <div className="text-xs text-gray-500 truncate">
                            {request.promotionDescription}
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Store className="h-4 w-4 text-gray-400" />
                          <span className="text-sm font-medium">{request.storeName}</span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <Badge className="bg-red-100 text-red-800 font-bold">
                          -{request.promotionDiscountPercentage}%
                        </Badge>
                      </TableCell>
                                            {/* Add this after discount cell */}
{stores.some(s => s.isSupportDelivery) && (
  <TableCell>
    {request.storeSupportsDelivery ? (
      request.userPhoneNumber && request.userAddress ? (
        <div className="flex items-center gap-1">
          <Package className="h-4 w-4 text-blue-500" />
          <span className="text-xs font-medium text-blue-700">
            {t('delivery')}
          </span>
        </div>
      ) : (
        <span className="text-xs text-gray-500">{t('pickup')}</span>
      )
    ) : (
      <span className="text-xs text-gray-400">-</span>
    )}
  </TableCell>
)}

                      <TableCell>
                        <div className="text-sm text-gray-600">
                          {formatDate(request.createdAt)}
                        </div>
                        {request.redeemedAt && (
                          <div className="text-xs text-green-600 flex items-center gap-1 mt-1">
                            <CheckCircle className="h-3 w-3" />
                            {formatDate(request.redeemedAt)}
                          </div>
                        )}
                      </TableCell>

                      <TableCell>
                        <Badge className={`${getStatusColor(request.status)} border`}>
                          {request.status}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewDetails(request)}
                            className="hover:bg-purple-50"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          
                          {request.status === 'PENDING' && (
                            <Button
                              size="sm"
                              onClick={() => handleRedeemRequest(request.requestCode, request.id)}
                              disabled={redeemingId === request.id}
                              className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
                            >
                              {redeemingId === request.id ? (
                                <Loader className="h-4 w-4 animate-spin" />
                              ) : (
                                <>
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  {t('redeem')}
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* View Details Modal */}
      {isViewModalOpen && selectedRequest && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  {t('requestDetails')}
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
              {/* Request Code */}
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-6 text-center border-2 border-purple-200">
                <p className="text-sm text-gray-600 mb-2">{t('requestCode')}</p>
                <p className="text-4xl font-bold font-mono text-purple-600 tracking-wider">
                  {selectedRequest.requestCode}
                </p>
                <Badge className={`${getStatusColor(selectedRequest.status)} border mt-4`}>
                  {selectedRequest.status}
                </Badge>
              </div>

              {/* Customer Info */}
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                  <User className="h-5 w-5" />
                  {t('customerInformation')}
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('name')}:</span>
                    <span className="font-medium text-gray-900">
                      {selectedRequest.userFirstname} {selectedRequest.userLastname}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('email')}:</span>
                    <span className="font-medium text-gray-900">{selectedRequest.userEmail}</span>
                  </div>
                </div>
              </div>
              {/* Delivery Information - Only show if store supports delivery */}
{selectedRequest.storeSupportsDelivery && 
 selectedRequest.userPhoneNumber && 
 selectedRequest.userAddress && (
  <div className="bg-blue-50 p-4 rounded-lg border-2 border-blue-300">
    <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
      <Package className="h-5 w-5" />
      {t('deliveryInformation')}
    </h3>
    <div className="space-y-3 text-sm">
      <div className="flex items-start gap-2">
        <Phone className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <span className="text-gray-600 block text-xs mb-1">{t('phoneNumber')}:</span>
          <a 
            href={`tel:${selectedRequest.userPhoneNumber}`}
            className="font-medium text-blue-700 hover:text-blue-900 underline"
          >
            {selectedRequest.userPhoneNumber}
          </a>
        </div>
      </div>
      
      <div className="flex items-start gap-2">
        <MapPin className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <span className="text-gray-600 block text-xs mb-1">{t('deliveryAddress')}:</span>
          <p className="font-medium text-gray-900 whitespace-pre-wrap">
            {selectedRequest.userAddress}
          </p>
        </div>
      </div>
    </div>
  </div>
)}

{/* Pickup Notice */}
{selectedRequest.storeSupportsDelivery && 
 (!selectedRequest.userPhoneNumber || !selectedRequest.userAddress) && (
  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
    <div className="flex items-center gap-2 text-gray-600">
      <Store className="h-5 w-5" />
      <span className="text-sm font-medium">{t('customerWillPickup')}</span>
    </div>
  </div>
)}

              {/* Promotion Info */}
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <h3 className="font-semibold text-green-900 mb-3 flex items-center gap-2">
                  <Tag className="h-5 w-5" />
                  {t('promotionInformation')}
                </h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-gray-600">{t('title')}:</span>
                    <p className="font-medium text-gray-900">{selectedRequest.promotionTitle}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">{t('description')}:</span>
                    <p className="text-gray-700">{selectedRequest.promotionDescription}</p>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-gray-600">{t('discount')}:</span>
                    <Badge className="bg-red-100 text-red-800 text-lg font-bold">
                      -{selectedRequest.promotionDiscountPercentage}%
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Store Info */}
              <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                <h3 className="font-semibold text-orange-900 mb-3 flex items-center gap-2">
                  <Store className="h-5 w-5" />
                  {t('storeInformation')}
                </h3>
                <div className="text-sm">
                  <span className="font-medium text-gray-900">{selectedRequest.storeName}</span>
                </div>
              </div>

              {/* Timestamps */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  {t('timeline')}
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('requestCreated')}:</span>
                    <span className="font-medium text-gray-900">
                      {formatDate(selectedRequest.createdAt)}
                    </span>
                  </div>
                  {selectedRequest.redeemedAt && (
                    <div className="flex justify-between text-green-600">
                      <span>{t('redeemed')}:</span>
                      <span className="font-medium">
                        {formatDate(selectedRequest.redeemedAt)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Button */}
              {selectedRequest.status === 'PENDING' && (
                <Button
                  onClick={() => {
                    setIsViewModalOpen(false);
                    handleRedeemRequest(selectedRequest.requestCode, selectedRequest.id);
                  }}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white py-6 text-lg"
                >
                  <CheckCircle className="h-5 w-5 mr-2" />
                  {t('markAsRedeemed')}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default AdminPromotionRequests;