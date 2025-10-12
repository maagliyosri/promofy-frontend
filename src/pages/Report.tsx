import React, { useState, useEffect } from 'react';
import { AlertTriangle, Camera, Upload, MapPin, Loader2, CheckCircle, XCircle } from 'lucide-react';
import axios from 'axios';
import Layout from '@/components/Layout';

interface Parking {
  id: number;
  name: string;
  address: string;
}

interface ReportResponse {
  id: number;
  reportStatus: string;
  detectedPlate: string;
  confidenceScore: number;
  message: string;
  matchedReservation?: {
  reservationId: number;
  vehiclePlate: string;
  ownerName: string;
  };
}

const Report: React.FC = () => {
  const [parkings, setParkings] = useState<Parking[]>([]);
  const [formData, setFormData] = useState({
    parkingId: '',
    description: '',
    photo: null as File | null
  });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ReportResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch parkings list
    fetchParkings();
  }, []);

  const fetchParkings = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/v1/parkings');
      setParkings(response.data);
    } catch (err) {
      console.error('Error fetching parkings:', err);
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }
      
      setFormData(prev => ({ ...prev, photo: file }));
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setResult(null);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('image', formData.photo!);
      formDataToSend.append('parkingId', formData.parkingId);
      if (formData.description) {
        formDataToSend.append('description', formData.description);
      }

      const token = localStorage.getItem('token'); // Adjust based on your auth
      
      const response = await axios.post<ReportResponse>(
        'http://localhost:8080/api/v1/reports/blocking',
        formDataToSend,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
          }
        }
      );

      setResult(response.data);
      
      // Reset form on success
      setFormData({
        parkingId: '',
        description: '',
        photo: null
      });
      setPreviewUrl(null);
      
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'NOTIFIED':
      case 'MATCH_FOUND':
        return <CheckCircle className="h-6 w-6 text-green-600" />;
      case 'NO_MATCH':
      case 'FAILED':
        return <XCircle className="h-6 w-6 text-orange-600" />;
      default:
        return <Loader2 className="h-6 w-6 text-blue-600 animate-spin" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'NOTIFIED':
      case 'MATCH_FOUND':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'NO_MATCH':
        return 'bg-orange-50 border-orange-200 text-orange-800';
      case 'FAILED':
        return 'bg-red-50 border-red-200 text-red-800';
      default:
        return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  return (
    <Layout>
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-3 bg-orange-100 rounded-xl">
            <AlertTriangle className="h-6 w-6 text-orange-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Report Blocked Vehicle</h1>
            <p className="text-gray-600">Help us maintain parking availability</p>
          </div>
        </div>
      </div>

      {/* Result Display */}
      {result && (
        <div className={`mb-6 p-4 rounded-lg border ${getStatusColor(result.reportStatus)}`}>
          <div className="flex items-start space-x-3">
            {getStatusIcon(result.reportStatus)}
            <div className="flex-1">
              <h3 className="font-semibold mb-1">{result.message}</h3>
              {result.detectedPlate && (
                <p className="text-sm mb-2">
                  Detected Plate: <span className="font-mono font-bold">{result.detectedPlate}</span>
                  {result.confidenceScore && (
                    <span className="ml-2 text-xs">
                      (Confidence: {(result.confidenceScore * 100).toFixed(0)}%)
                    </span>
                  )}
                </p>
              )}
              {result.matchedReservation && (
                <div className="mt-2 p-2 bg-white rounded border">
                  <p className="text-sm">
                    <strong>Owner:</strong> {result.matchedReservation.ownerName}
                  </p>
                  <p className="text-sm">
                    <strong>Vehicle:</strong> {result.matchedReservation.vehiclePlate}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Parking Location Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Parking Location *
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <select
                value={formData.parkingId}
                onChange={(e) => setFormData(prev => ({ ...prev, parkingId: e.target.value }))}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                disabled={submitting}
              >
                <option value="">Select parking location</option>
                {parkings.map(parking => (
                  <option key={parking.id} value={parking.id}>
                    {parking.name} - {parking.address}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Photo Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Photo of Blocking Vehicle *
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
              {previewUrl ? (
                <div className="space-y-4">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="max-w-full h-48 object-cover mx-auto rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewUrl(null);
                      setFormData(prev => ({ ...prev, photo: null }));
                    }}
                    className="text-red-600 hover:text-red-700 font-medium"
                    disabled={submitting}
                  >
                    Remove Photo
                  </button>
                </div>
              ) : (
                <div>
                  <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">Upload a clear photo showing the license plate</p>
                  <label className="inline-flex items-center space-x-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 cursor-pointer transition-colors">
                    <Upload className="h-4 w-4" />
                    <span>Choose Photo</span>
                    <input
                      type="file"
                      onChange={handlePhotoChange}
                      accept="image/*"
                      className="hidden"
                      required
                      disabled={submitting}
                    />
                  </label>
                  <p className="text-xs text-gray-500 mt-2">Max size: 5MB</p>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Details (Optional)
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Provide additional details about the situation..."
              disabled={submitting}
            />
          </div>

          {/* Submit Button */}
          <div className="flex space-x-4">
            <button
              type="submit"
              disabled={submitting || !formData.photo || !formData.parkingId}
              className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 px-6 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  Processing Report...
                </>
              ) : (
                'Submit Report'
              )}
            </button>
            
            <button
              type="button"
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              onClick={() => {
                setFormData({
                  parkingId: '',
                  description: '',
                  photo: null
                });
                setPreviewUrl(null);
                setResult(null);
                setError(null);
              }}
              disabled={submitting}
            >
              Clear
            </button>
          </div>
        </form>

        {/* Guidelines */}
        <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-100">
          <h3 className="font-semibold text-blue-900 mb-2">Reporting Guidelines</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Take a clear photo showing the vehicle's license plate</li>
            <li>• Ensure good lighting for accurate plate recognition</li>
            <li>• Only report vehicles clearly blocking reserved spaces</li>
            <li>• The system will automatically detect and match the plate</li>
            <li>• Vehicle owner will be notified if a match is found</li>
            <li>• False reports may result in account restrictions</li>
          </ul>
        </div>
      </div>
    </div>
    </Layout>
  );
};

export default Report;