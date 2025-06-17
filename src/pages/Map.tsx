
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import SmartWaitMode from '../components/SmartWaitMode';
import { mockParkingSpots } from '../data/mockData';
import { ParkingSpot } from '../types';
import { MapPin, Filter, DollarSign, Clock, Shield, Zap } from 'lucide-react';
import { useWaitlist } from '../contexts/WaitlistContext';

const Map: React.FC = () => {
  const [spots, setSpots] = useState<ParkingSpot[]>(mockParkingSpots);
  const [selectedSpot, setSelectedSpot] = useState<ParkingSpot | null>(null);
  const [filters, setFilters] = useState({
    available: true,
    maxPrice: 50,
    features: [] as string[]
  });

  const { joinWaitlist, leaveWaitlist, isOnWaitlist, getWaitlistEntry } = useWaitlist();

  const filteredSpots = spots.filter(spot => {
    if (filters.available && !spot.available) return false;
    if (spot.price > filters.maxPrice) return false;
    if (filters.features.length > 0) {
      return filters.features.some(feature => spot.features.includes(feature));
    }
    return true;
  });

  const handleReserve = (spot: ParkingSpot) => {
    console.log('Reserving spot:', spot);
    // This would typically open a reservation modal
    alert(`Reserving ${spot.title} for $${spot.price}/hour`);
  };

  const getFeatureIcon = (feature: string) => {
    switch (feature) {
      case 'Security': return <Shield className="h-4 w-4" />;
      case 'EV Charging': return <Zap className="h-4 w-4" />;
      case 'Covered': return <MapPin className="h-4 w-4" />;
      default: return <MapPin className="h-4 w-4" />;
    }
  };

  return (
    <Layout>
      <div className="h-full flex">
        {/* Map Sidebar */}
        <div className="w-1/3 bg-white border-r border-gray-200 overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Find Parking</h2>
            
            {/* Filters */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Available Only</span>
                <button
                  onClick={() => setFilters(prev => ({ ...prev, available: !prev.available }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    filters.available ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    filters.available ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Price: ${filters.maxPrice}/hour
                </label>
                <input
                  type="range"
                  min="5"
                  max="50"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: parseInt(e.target.value) }))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />
              </div>
            </div>
          </div>

          {/* Parking Spots List */}
          <div className="p-4 space-y-4">
            {filteredSpots.map((spot) => (
              <div
                key={spot.id}
                className={`border rounded-lg p-4 cursor-pointer transition-all ${
                  selectedSpot?.id === spot.id 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedSpot(spot)}
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">{spot.title}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    spot.available 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {spot.available ? 'Available' : 'Full'}
                  </span>
                </div>
                
                <p className="text-sm text-gray-600 mb-3">{spot.address}</p>
                
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-1 text-green-600">
                    <DollarSign className="h-4 w-4" />
                    <span className="font-semibold">${spot.price}/hour</span>
                  </div>
                  <div className="flex space-x-1">
                    {spot.features.slice(0, 3).map((feature, index) => (
                      <div
                        key={index}
                        className="flex items-center space-x-1 bg-gray-100 px-2 py-1 rounded-full"
                        title={feature}
                      >
                        {getFeatureIcon(feature)}
                        <span className="text-xs text-gray-600">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <SmartWaitMode
                  parkingSpot={spot}
                  onJoinWaitlist={joinWaitlist}
                  onLeaveWaitlist={leaveWaitlist}
                  isOnWaitlist={isOnWaitlist(spot.id)}
                  waitlistEntry={getWaitlistEntry(spot.id)}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Map Area */}
        <div className="flex-1 relative">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-teal-100 flex items-center justify-center">
            {/* Placeholder for actual map implementation */}
            <div className="text-center">
              <MapPin className="h-24 w-24 text-blue-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">Interactive Map</h3>
              <p className="text-gray-600 max-w-md">
                This is where the interactive map would be displayed using Leaflet.js or Mapbox.
                Parking spots would be shown as markers with real-time availability.
              </p>
              
              {selectedSpot && (
                <div className="mt-6 bg-white rounded-lg p-4 shadow-lg max-w-sm mx-auto">
                  <h4 className="font-semibold text-gray-900 mb-2">{selectedSpot.title}</h4>
                  <p className="text-sm text-gray-600 mb-2">{selectedSpot.address}</p>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-green-600 font-semibold">${selectedSpot.price}/hour</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      selectedSpot.available 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {selectedSpot.available ? 'Available' : 'Full'}
                    </span>
                  </div>
                  <SmartWaitMode
                    parkingSpot={selectedSpot}
                    onJoinWaitlist={joinWaitlist}
                    onLeaveWaitlist={leaveWaitlist}
                    isOnWaitlist={isOnWaitlist(selectedSpot.id)}
                    waitlistEntry={getWaitlistEntry(selectedSpot.id)}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Map Controls */}
          <div className="absolute top-4 right-4 space-y-2">
            <button className="bg-white p-3 rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <Filter className="h-5 w-5 text-gray-600" />
            </button>
            <button className="bg-white p-3 rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <MapPin className="h-5 w-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Map;
