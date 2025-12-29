import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { useTranslation } from 'react-i18next';
import 'leaflet/dist/leaflet.css';
import Layout from '@/components/Layout';
import { Store, MapPin, Phone, Mail, Clock, Image, X } from 'lucide-react';

// Fix Leaflet default markers
import L from 'leaflet';
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface CreateStoreRequest {
  name: string;
  description?: string;
  address: string;
  latitude: number;
  longitude: number;
  category: 'RESTAURANTS_CAFES' | 'FASHION_CLOTHING' | 'SUPERMARKETS'  | 'BEAUTY_CARE'  | 'SPORT_FITNESS'  |  'HOME_DECOR'  | 'ENTERTAINMENT' | 'SERVICES';
  openingTime?: string;
  closingTime?: string;
  is24Hours?: boolean;
  phoneNumber?: string;
  email?: string;
  logoUrl?: string;
  isSupportDelivery?: boolean;
}

// Map click handler component
const MapClickHandler: React.FC<{
  onLocationSelect: (lat: number, lng: number) => void;
}> = ({ onLocationSelect }) => {
  useMapEvents({
    click: (e) => {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

const AddStoreForm: React.FC = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState<CreateStoreRequest>({
    name: '',
    address: '',
    description: '',
    latitude: 36.8065,
    longitude: 10.1815,
    category: 'RESTAURANTS_CAFES',
    openingTime: '08:00',
    closingTime: '20:00',
    is24Hours: false,
    phoneNumber: '',
    email: '',
    logoUrl: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [selectedPosition, setSelectedPosition] = useState<[number, number] | null>(null);
  const [addressLoading, setAddressLoading] = useState(false);

  // Reverse geocoding function
  const reverseGeocode = async (lat: number, lng: number) => {
    setAddressLoading(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      const data = await response.json();
      
      if (data && data.display_name) {
        setFormData(prev => ({
          ...prev,
          address: data.display_name
        }));
      }
    } catch (error) {
      console.error('Error fetching address:', error);
    } finally {
      setAddressLoading(false);
    }
  };

  const handleLocationSelect = (lat: number, lng: number) => {
    setSelectedPosition([lat, lng]);
    setFormData(prev => ({
      ...prev,
      latitude: lat,
      longitude: lng
    }));
    reverseGeocode(lat, lng);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const token = localStorage.getItem("token");
      
      if (!token) {
        setMessage(t('noAuthToken'));
        setLoading(false);
        return;
      }

      if (!formData.name.trim()) {
        setMessage(t('storeNameRequired'));
        setLoading(false);
        return;
      }
      if (!formData.address.trim()) {
        setMessage(t('addressRequired'));
        setLoading(false);
        return;
      }

      const response = await fetch('http://localhost:8080/api/v1/stores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      if (response.ok) {
        setMessage(t('storeAddedSuccess'));
        
        // Reset form
        setFormData({
          name: '',
          address: '',
          description: '',
          latitude: 36.8065,
          longitude: 10.1815,
          category: 'RESTAURANTS_CAFES',
          openingTime: '08:00',
          closingTime: '20:00',
          is24Hours: false,
          phoneNumber: '',
          email: '',
          logoUrl: ''
        });
        setSelectedPosition(null);
      } else {
        const errorData = await response.json();
        if (response.status === 401 || response.status === 403) {
          setMessage(t('authFailed'));
        } else {
          setMessage(errorData.message || t('storeAddFailed'));
        }
      }
    } catch (error: any) {
      console.error('Error:', error);
      setMessage(t('networkError'));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : 
              type === 'number' ? parseFloat(value) || 0 : value
    }));
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-6">
            <div className="flex items-center space-x-3">
              <Store className="h-8 w-8 text-white" />
              <h2 className="text-3xl font-bold text-white">{t('addNewStore')}</h2>
            </div>
            <p className="text-purple-100 mt-2">{t('addStoreDescription')}</p>
          </div>

          {message && (
            <div className={`mx-6 mt-6 p-4 rounded-lg ${
              message.includes(t('storeAddedSuccess')) ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'
            }`}>
              {message}
            </div>
          )}

          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-6">
                {/* Basic Information */}
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-100">
                  <h3 className="text-lg font-bold mb-4 text-purple-700 flex items-center">
                    <Store className="h-5 w-5 mr-2" />
                    {t('basicInformation')}
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('storeName')} *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder={t('storeNamePlaceholder')}
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('category')} *
                      </label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      >
                        <option value="RESTAURANTS_CAFES">{t('restaurantscafes')}</option>
                        <option value="FASHION_CLOTHING">{t('fashionClothing')}</option>
                        <option value="SUPERMARKETS">{t('supermarkets')}</option>
                        <option value="BEAUTY_CARE">{t('beautyCare')}</option>
                        <option value="SPORT_FITNESS">{t('sportFitness')}</option>
                        <option value="HOME_DECOR">{t('homeDecor')}</option>
                        <option value="ENTERTAINMENT">{t('entertainment')}</option>
                        <option value="SERVICES">{t('services')}</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('description')}
                      </label>
                      <textarea
                        name="description"
                        value={formData.description || ""}
                        onChange={handleChange}
                        placeholder={t('descriptionPlaceholder')}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
    <Image className="h-4 w-4 mr-2" />
    {t('logoUrl')}
  </label>
  
  <div className="space-y-2">
    {/* Hidden file input */}
    <input
      type="file"
      accept="image/*"
      id="logoUpload"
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
            setFormData({ ...formData, logoUrl: base64String });
          };
          reader.readAsDataURL(file);
        }
      }}
    />
    
    {/* Upload button */}
    <button
      type="button"
      onClick={() => document.getElementById('logoUpload')?.click()}
      className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 transition-all flex items-center justify-center gap-2 text-gray-600 hover:text-purple-600"
    >
      <Image className="h-5 w-5" />
      <span>{formData.logoUrl ? t('changeImage') : t('uploadImage')}</span>
    </button>
    
    {/* Preview if image exists */}
    {formData.logoUrl && (
      <div className="relative w-full h-32 border border-gray-200 rounded-lg overflow-hidden">
        <img
          src={formData.logoUrl}
          alt="Logo preview"
          className="w-full h-full object-contain"
        />
        <button
          type="button"
          onClick={() => setFormData({ ...formData, logoUrl: '' })}
          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    )}
  </div>
</div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl p-6 border border-pink-100">
                  <h3 className="text-lg font-bold mb-4 text-pink-700 flex items-center">
                    <Phone className="h-5 w-5 mr-2" />
                    {t('contactInformation')}
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                        <Phone className="h-4 w-4 mr-2" />
                        {t('phoneNumber')}
                      </label>
                      <input
                        type="tel"
                        name="phoneNumber"
                        value={formData.phoneNumber || ""}
                        onChange={handleChange}
                        placeholder="+216 XX XXX XXX"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                        <Mail className="h-4 w-4 mr-2" />
                        {t('email')}
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email || ""}
                        onChange={handleChange}
                        placeholder="contact@store.com"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      />
                    </div>
                    <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <input
                      type="checkbox"
                      name="isSupportDelivery"
                      checked={formData.isSupportDelivery || false}
                      onChange={handleChange}
                      className="h-4 w-4 mr-2 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                    />
                    {t('isSupportDelivery')}
                  </label>
                </div>

                  </div>
                </div>

                {/* Operating Hours */}
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-100">
                  <h3 className="text-lg font-bold mb-4 text-purple-700 flex items-center">
                    <Clock className="h-5 w-5 mr-2" />
                    {t('operatingHours')}
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        name="is24Hours"
                        checked={formData.is24Hours || false}
                        onChange={handleChange}
                        className="w-5 h-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                      />
                      <label className="text-sm font-medium text-gray-700">{t('open24Hours')}</label>
                    </div>

                    {!formData.is24Hours && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            {t('openingTime')}
                          </label>
                          <input
                            type="time"
                            name="openingTime"
                            value={formData.openingTime || ""}
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            {t('closingTime')}
                          </label>
                          <input
                            type="time"
                            name="closingTime"
                            value={formData.closingTime || ""}
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Map */}
                <div className="bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl p-6 border border-pink-100">
                  <h3 className="text-lg font-bold mb-4 text-pink-700 flex items-center">
                    <MapPin className="h-5 w-5 mr-2" />
                    {t('selectLocation')}
                  </h3>
                  <div className="h-80 border-2 border-purple-200 rounded-xl overflow-hidden shadow-inner">
                    <MapContainer
                      center={[36.8065, 10.1815]}
                      zoom={13}
                      style={{ height: '100%', width: '100%' }}
                    >
                      <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; OpenStreetMap contributors'
                      />
                      <MapClickHandler onLocationSelect={handleLocationSelect} />
                      {selectedPosition && (
                        <Marker position={selectedPosition} />
                      )}
                    </MapContainer>
                  </div>
                  <p className="text-xs text-gray-600 mt-3 flex items-center">
                    <MapPin className="h-3 w-3 mr-1" />
                    {t('clickMapToSelect')}
                  </p>
                </div>

                {/* Address */}
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-100">
                  <h3 className="text-lg font-bold mb-4 text-purple-700 flex items-center">
                    <MapPin className="h-5 w-5 mr-2" />
                    {t('address')} *
                  </h3>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder={addressLoading ? t('gettingAddress') : t('clickMapAutoFill')}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  />
                  {addressLoading && (
                    <p className="text-xs text-purple-600 mt-2">{t('fetchingAddress')}</p>
                  )}

                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('latitude')}
                      </label>
                      <input
                        type="number"
                        name="latitude"
                        value={formData.latitude}
                        onChange={handleChange}
                        step="0.000001"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('longitude')}
                      </label>
                      <input
                        type="number"
                        name="longitude"
                        value={formData.longitude}
                        onChange={handleChange}
                        step="0.000001"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end mt-8 pt-6 border-t border-gray-200">
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-bold hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                {loading ? t('addingStore') : t('addStore')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AddStoreForm;