import React from 'react';
import { X, Navigation, MapPin, Clock, Route } from 'lucide-react';
import { directionServices, calculateDistance, formatDistance, getEstimatedTravelTime } from '../utils/directions';

interface DirectionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  parking: {
    id: number;
    name: string;
    address: string;
    latitude: number;
    longitude: number;
  };
  currentLocation: {
    latitude: number;
    longitude: number;
  } | null;
}

const DirectionsModal: React.FC<DirectionsModalProps> = ({
  isOpen,
  onClose,
  parking,
  currentLocation
}) => {
  if (!isOpen) return null;

  const distance = currentLocation 
    ? calculateDistance(
        currentLocation.latitude, 
        currentLocation.longitude, 
        parking.latitude, 
        parking.longitude
      )
    : null;

  const handleDirectionClick = (service: any) => {
    if (currentLocation) {
      const url = service.getUrl(
        currentLocation.latitude,
        currentLocation.longitude,
        parking.latitude,
        parking.longitude
      );
      window.open(url, '_blank');
    }
  };

  const handleCoordinatesClick = () => {
    const coordinates = `${parking.latitude},${parking.longitude}`;
    navigator.clipboard.writeText(coordinates);
    // You could show a toast notification here
  };

  return (
     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[2000]">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-[450px] relative max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 flex items-center">
              <Navigation className="h-5 w-5 mr-2 text-blue-600" />
              Directions
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Destination Info */}
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <div className="flex items-start space-x-3">
              <MapPin className="h-5 w-5 text-red-500 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{parking.name}</h3>
                <p className="text-sm text-gray-600">{parking.address}</p>
                
                {/* Distance and Travel Time */}
                {distance && (
                  <div className="flex items-center space-x-4 mt-2">
                    <div className="flex items-center space-x-1 text-sm text-gray-500">
                      <Route className="h-4 w-4" />
                      <span>{formatDistance(distance)}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-sm text-gray-500">
                      <Clock className="h-4 w-4" />
                      <span>~{getEstimatedTravelTime(distance, 'driving')}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Current Location Status */}
          {!currentLocation ? (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
              <p className="text-yellow-800 text-sm">
                📍 Location access needed for personalized directions. 
                Enable location services or manually enter your starting point.
              </p>
            </div>
          ) : (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <p className="text-green-800 text-sm flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                Using your current location
              </p>
            </div>
          )}

          {/* Direction Services */}
          <div className="space-y-2 mb-4">
            <h4 className="font-medium text-gray-900 mb-3">Choose Navigation App:</h4>
            
            <button
              onClick={() => handleDirectionClick(directionServices[0])} // Google Maps
              disabled={!currentLocation}
              className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
            >
              <div className="flex items-center space-x-3">
                <span className="text-lg">🗺️</span>
                <span className="font-medium text-gray-900">Google Maps</span>
              </div>
              <div className="text-gray-400">→</div>
            </button>

            <button
              onClick={() => handleDirectionClick(directionServices[3])} // OpenStreetMap
              disabled={!currentLocation}
              className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
            >
              <div className="flex items-center space-x-3">
                <span className="text-lg">🗺️</span>
                <span className="font-medium text-gray-900">OpenStreetMap</span>
              </div>
              <div className="text-gray-400">→</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DirectionsModal;