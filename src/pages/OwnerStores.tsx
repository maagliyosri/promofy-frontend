import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { toast } from '../components/ui/use-toast';
import { Store, Calendar, Edit2, Save, X, CheckCircle, AlertCircle, Filter } from 'lucide-react';
import axios from 'axios';

interface StoreData {
  id: number;
  name: string;
  address: string;
  phoneNumber?: string;
  subscriptionExpiresAt?: string;
  hasActiveSubscription: boolean;
  createdByName?: string;
}

const OwnerStores: React.FC = () => {
  const { t } = useTranslation();
  const [stores, setStores] = useState<StoreData[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingStoreId, setEditingStoreId] = useState<number | null>(null);
  const [newExpiryDate, setNewExpiryDate] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMonth, setSelectedMonth] = useState<string>('');

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/v1/owner/stores', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStores(response.data);
    } catch (error) {
      console.error('Error fetching stores:', error);
      toast({
        title: t('error'),
        description: t('failedToLoadStores'),
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (store: StoreData) => {
    setEditingStoreId(store.id);
    setNewExpiryDate(store.subscriptionExpiresAt?.slice(0, 16) || '');
  };

  const handleCancelEdit = () => {
    setEditingStoreId(null);
    setNewExpiryDate('');
  };

  const updateSubscription = async (storeId: number) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `http://localhost:8080/api/v1/owner/stores/${storeId}/subscription`,
        { subscriptionExpiresAt: newExpiryDate },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      toast({
        title: t('success'),
        description: t('subscriptionUpdated')
      });
      
      setEditingStoreId(null);
      setNewExpiryDate('');
      fetchStores();
    } catch (error: any) {
      console.error('Error updating subscription:', error);
      toast({
        title: t('error'),
        description: error.response?.data?.message || t('subscriptionUpdateFailed'),
        variant: 'destructive'
      });
    }
  };

  const getDaysUntilExpiry = (expiryDate: string) => {
    const now = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getExpiryMonth = (expiryDate: string) => {
    const date = new Date(expiryDate);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  };

  const filteredStores = stores.filter(store => {
    const matchesSearch = store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.createdByName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.phoneNumber?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesMonth = !selectedMonth || 
      (store.subscriptionExpiresAt && getExpiryMonth(store.subscriptionExpiresAt) === selectedMonth);

    return matchesSearch && matchesMonth;
  });

  const activeStores = stores.filter(s => s.hasActiveSubscription).length;
  const expiredStores = stores.filter(s => !s.hasActiveSubscription).length;
  const expiringSoon = stores.filter(s => {
    if (!s.subscriptionExpiresAt) return false;
    const days = getDaysUntilExpiry(s.subscriptionExpiresAt);
    return days > 0 && days <= 7;
  }).length;

  // Get unique months from all subscriptions
  const availableMonths = Array.from(new Set(
    stores
      .filter(s => s.subscriptionExpiresAt)
      .map(s => getExpiryMonth(s.subscriptionExpiresAt!))
  )).sort();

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
      <div className="p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            {t('manageSubscriptions')}
          </h1>
          <p className="text-gray-600">{t('controlAllStoreSubscriptions')}</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-l-4 border-purple-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Store className="h-4 w-4" />
                {t('totalStores')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{stores.length}</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-green-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                {t('activeSubscriptions')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{activeStores}</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-orange-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                {t('expiringSoon')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{expiringSoon}</div>
              <p className="text-xs text-gray-500 mt-1">{t('within7Days')}</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-red-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <X className="h-4 w-4" />
                {t('expired')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{expiredStores}</div>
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('search')}
                </label>
                <Input
                  placeholder={t('searchByNameAddressOrOwner')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('filterByExpiryMonth')}
                </label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">{t('allMonths')}</option>
                  {availableMonths.map(month => {
                    const [year, monthNum] = month.split('-');
                    const date = new Date(parseInt(year), parseInt(monthNum) - 1);
                    const monthName = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
                    return (
                      <option key={month} value={month}>
                        {monthName}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
            {(searchTerm || selectedMonth) && (
              <div className="mt-3 flex items-center gap-2">
                <span className="text-sm text-gray-600">
                  {t('showing')} {filteredStores.length} {t('of')} {stores.length} {t('stores')}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedMonth('');
                  }}
                >
                  {t('clearFilters')}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stores Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b-2 border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                      {t('storeName')}
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                      {t('address')}
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                      {t('phoneNumber')}
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                      {t('status')}
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                      {t('subscriptionExpiry')}
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                      {t('actions')}
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredStores.map((store) => {
                    const isEditing = editingStoreId === store.id;
                    const daysUntilExpiry = store.subscriptionExpiresAt ? getDaysUntilExpiry(store.subscriptionExpiresAt) : null;

                    return (
                      <tr key={store.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div>
                            <div className="font-medium text-gray-900">{store.name}</div>
                            {store.createdByName && (
                              <div className="text-sm text-gray-500">
                                {t('owner')}: {store.createdByName}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {store.address}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {store.phoneNumber || '-'}
                        </td>
                        <td className="px-6 py-4">
                          <Badge className={store.hasActiveSubscription ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}>
                            {store.hasActiveSubscription ? t('active') : t('expired')}
                          </Badge>
                        </td>
                        <td className="px-6 py-4">
                          {isEditing ? (
                            <div className="space-y-2">
                              <Input
                                type="datetime-local"
                                value={newExpiryDate}
                                onChange={(e) => setNewExpiryDate(e.target.value)}
                                className="w-full"
                              />
                            </div>
                          ) : (
                            <div>
                              {store.subscriptionExpiresAt ? (
                                <>
                                  <div className="text-sm text-gray-700">
                                    {new Date(store.subscriptionExpiresAt).toLocaleString()}
                                  </div>
                                  {daysUntilExpiry !== null && (
                                    <div className={`text-xs font-medium mt-1 ${
                                      daysUntilExpiry < 0
                                        ? 'text-red-600'
                                        : daysUntilExpiry <= 7
                                          ? 'text-orange-600'
                                          : 'text-green-600'
                                    }`}>
                                      {daysUntilExpiry < 0
                                        ? `${t('expiredDaysAgo')}: ${Math.abs(daysUntilExpiry)}`
                                        : daysUntilExpiry === 0
                                          ? t('expiresToday')
                                          : `${daysUntilExpiry} ${t('daysRemaining')}`
                                      }
                                    </div>
                                  )}
                                </>
                              ) : (
                                <span className="text-sm text-gray-500 italic">
                                  {t('noSubscriptionSet')}
                                </span>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {isEditing ? (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => updateSubscription(store.id)}
                                className="bg-green-500 hover:bg-green-600"
                                disabled={!newExpiryDate}
                              >
                                <Save className="h-3 w-3 mr-1" />
                                {t('save')}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={handleCancelEdit}
                              >
                                <X className="h-3 w-3 mr-1" />
                                {t('cancel')}
                              </Button>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEditClick(store)}
                            >
                              <Edit2 className="h-3 w-3 mr-1" />
                              {t('edit')}
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredStores.length === 0 && (
              <div className="py-12 text-center">
                <Store className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">{t('noStoresFound')}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default OwnerStores;