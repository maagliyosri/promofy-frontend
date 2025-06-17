
import React, { useState } from 'react';
import Layout from '../components/Layout';
import { mockParkingSpots } from '../data/mockData';
import { AlertTriangle, Camera, Upload, MapPin } from 'lucide-react';

const Report: React.FC = () => {
  const [formData, setFormData] = useState({
    parkingSpotId: '',
    licensePlate: '',
    description: '',
    photo: null as File | null
  });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, photo: file }));
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));

    alert('Report submitted successfully! We will investigate and take appropriate action.');
    
    // Reset form
    setFormData({
      parkingSpotId: '',
      licensePlate: '',
      description: '',
      photo: null
    });
    setPreviewUrl(null);
    setSubmitting(false);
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

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Parking Spot Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Parking Location *
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <select
                  value={formData.parkingSpotId}
                  onChange={(e) => setFormData(prev => ({ ...prev, parkingSpotId: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Select parking location</option>
                  {mockParkingSpots.map(spot => (
                    <option key={spot.id} value={spot.id}>
                      {spot.title} - {spot.address}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* License Plate */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                License Plate Number *
              </label>
              <input
                type="text"
                value={formData.licensePlate}
                onChange={(e) => setFormData(prev => ({ ...prev, licensePlate: e.target.value.toUpperCase() }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter license plate number"
                required
              />
            </div>

            {/* Photo Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Photo Evidence *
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
                    >
                      Remove Photo
                    </button>
                  </div>
                ) : (
                  <div>
                    <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-2">Upload a photo of the blocked vehicle</p>
                    <label className="inline-flex items-center space-x-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 cursor-pointer transition-colors">
                      <Upload className="h-4 w-4" />
                      <span>Choose Photo</span>
                      <input
                        type="file"
                        onChange={handlePhotoChange}
                        accept="image/*"
                        className="hidden"
                        required
                      />
                    </label>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                placeholder="Provide additional details about the situation..."
              />
            </div>

            {/* Submit Button */}
            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 px-6 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Submitting Report...' : 'Submit Report'}
              </button>
              
              <button
                type="button"
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                onClick={() => {
                  setFormData({
                    parkingSpotId: '',
                    licensePlate: '',
                    description: '',
                    photo: null
                  });
                  setPreviewUrl(null);
                }}
              >
                Clear
              </button>
            </div>
          </form>

          {/* Guidelines */}
          <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-100">
            <h3 className="font-semibold text-blue-900 mb-2">Reporting Guidelines</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Only report vehicles that are clearly blocking reserved spaces</li>
              <li>• Ensure the photo clearly shows the license plate and parking violation</li>
              <li>• Provide accurate information to help our team investigate</li>
              <li>• False reports may result in account restrictions</li>
            </ul>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Report;
