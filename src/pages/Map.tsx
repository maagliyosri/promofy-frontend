import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import SmartWaitMode from '../components/SmartWaitMode';
import { MapPin, Filter, DollarSign, Clock, Shield, Zap, Loader2, AlertCircle } from 'lucide-react';
import { useWaitlist } from '../contexts/WaitlistContext';
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import axios from "axios";
import { Parking, parkingApi } from '@/services/parkingApi';
import { ReservationCard } from '../components/ReservationCard';
import { useGeolocation } from '../hooks/useGeolocation';
import DirectionsModal from '../components/DirectionsModal';
import { Navigation /* your other existing icons */ } from 'lucide-react';

// ParkingSpot interface for compatibility
interface ParkingSpot {
  id: number;
  title: string;
  address: string;
  price: number;
  available: boolean;
  availableSpots: number;
  totalSpots: number;
  coordinates: [number, number];
  features: string[];
  rating: number;
  distance: number;
  description?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';
  type: 'PUBLIC' | 'PRIVATE' | 'RESTRICTED';
  openingTime?: string;
  closingTime?: string;
  is24Hours: boolean;
  dailyRate?: number;
  phoneNumber?: string;
  email?: string;
  
}



// Convert API parking data to ParkingSpot format
const convertToParkingSpot = (parking: Parking): ParkingSpot => {
  const features: string[] = [];
  if (parking.hasSecurity) features.push('Security');
  if (parking.hasEvCharging) features.push('EV Charging');
  if (parking.hasRoof) features.push('Covered');
  if (parking.hasDisabledAccess) features.push('Disabled Access');
  if (parking.is24Hours) features.push('24/7 Access');
  
  if (features.length === 0) features.push('Standard Parking');

  return {
    id: parking.id,
    title: parking.name,
    address: parking.address,
    price: parking.hourlyRate,
    available: parking.availableSpots > 0 && parking.status === 'ACTIVE',
    availableSpots: parking.availableSpots,
    totalSpots: parking.totalSpots,
    coordinates: [parking.latitude, parking.longitude],
    features: features,
    rating: 4.5,
    distance: 0.5,
    description: parking.description,
    status: parking.status,
    type: parking.type,
    openingTime: parking.openingTime,
    closingTime: parking.closingTime,
    is24Hours: parking.is24Hours,
    dailyRate: parking.dailyRate,
    phoneNumber: parking.phoneNumber,
    email: parking.email
  };
};

const Map: React.FC = () => {
  const [parkings, setParkings] = useState<Parking[]>([]);
  const [spots, setSpots] = useState<ParkingSpot[]>([]);
  const [selectedSpot, setSelectedSpot] = useState<ParkingSpot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reservationOpenFor, setReservationOpenFor] = useState<Parking | null>(null);


  // Add state for directions modal
const [directionsModal, setDirectionsModal] = useState<{
  isOpen: boolean;
  parking: any;
}>({
  isOpen: false,
  parking: null
});

// Add geolocation hook
const { latitude, longitude, error: locationError, loading: locationLoading } = useGeolocation();

// Add function to handle directions
const handleGetDirections = (parking: any) => {
  setDirectionsModal({
    isOpen: true,
    parking: parking
  });
};

// previously: const [reserving, setReserving] = useState<number | null>(null);

  const [reserving, setReserving] = useState<number | null>(null);
  const [filters, setFilters] = useState({
    available: true,
    maxPrice: 50,
    features: [] as string[]
  });

  const { joinWaitlist, leaveWaitlist, isOnWaitlist, getWaitlistEntry } = useWaitlist();

  // Fetch parkings from API
  useEffect(() => {
    const fetchParkings = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await axios.get("http://localhost:8080/api/v1/parkings");
        const parkingData = response.data || [];
        
        setParkings(parkingData);
        
        // Convert to ParkingSpot format for compatibility
        const convertedSpots = parkingData.map(convertToParkingSpot);
        setSpots(convertedSpots);
        
      } catch (err: any) {
        console.error('Error fetching parkings:', err);
        setError(err.response?.data?.message || 'Failed to load parking data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchParkings();
  }, []);

  const filteredSpots = spots.filter(spot => {
    // Only show active parking spots
    if (spot.status !== 'ACTIVE') return false;
    if (filters.available && !spot.available) return false;
    if (spot.price > filters.maxPrice) return false;
    if (filters.features.length > 0) {
      return filters.features.some(feature => spot.features.includes(feature));
    }
    return true;
  });

  const handleReserve = async (spot: ParkingSpot) => {
  if (spot.availableSpots <= 0) {
    alert("This parking spot is currently full.");
    return;
  }

  try {
    setReserving(spot.id);

    //  Call backend update
    const updated = await parkingApi.updateParking(spot.id, {
      availableSpots: spot.availableSpots - 1,
    });

    alert(`Successfully reserved ${spot.title} for ${spot.price} TND/hour`);

    //  Update frontend state
    setParkings(prev =>
      prev.map(p => (p.id === spot.id ? updated : p))
    );
  } catch (err) {
    console.error("Error making reservation:", err);
    alert("Failed to reserve. Please try again.");
  } finally {
    setReserving(null);
  }
};

  const getFeatureIcon = (feature: string) => {
    switch (feature) {
      case 'Security': return <Shield className="h-4 w-4" />;
      case 'EV Charging': return <Zap className="h-4 w-4" />;
      case 'Covered': return <MapPin className="h-4 w-4" />;
      case 'Disabled Access': return <Shield className="h-4 w-4" />;
      case '24/7 Access': return <Clock className="h-4 w-4" />;
      default: return <MapPin className="h-4 w-4" />;
    }
  };

  const isOperatingHours = (parking: Parking) => {
    if (parking.is24Hours) return true;
    if (!parking.openingTime || !parking.closingTime) return true;
    
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const [openHour, openMin] = parking.openingTime.split(':').map(Number);
    const [closeHour, closeMin] = parking.closingTime.split(':').map(Number);
    
    const openTime = openHour * 60 + openMin;
    const closeTime = closeHour * 60 + closeMin;
    
    return currentTime >= openTime && currentTime <= closeTime;
  };

  if (loading) {
    return (
      <Layout>
        <div className="h-full flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Loading parking data...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="h-full flex items-center justify-center">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-red-600 mx-auto mb-4" />
            <p className="text-red-600 mb-4">{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="h-full flex">
        {/* Map Sidebar - Keeping original design */}
        <div className="w-1/3 bg-white border-r border-gray-200 overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Find Parking</h2>
            
            {/* Filters - Original design */}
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

          {/* Parking Spots List - Original design with real data */}
          <div className="p-4">
            {filteredSpots.length === 0 ? (
              <div className="text-center py-8">
                <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Parking Available</h3>
                <p className="text-gray-600">
                  {spots.length === 0 
                    ? "There are currently no parking spots in this area." 
                    : "No parking spots match your current filters. Try adjusting your search criteria."
                  }
                </p>
                {spots.length > 0 && (
                  <button
                    onClick={() => setFilters({ available: true, maxPrice: 50, features: [] })}
                    className="mt-4 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredSpots.map((spot) => (
                  <div
                    key={spot.id}
                    className={`border rounded-lg p-4 cursor-pointer transition-all ${
                      selectedSpot?.id === spot.id 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-gray-900">{spot.title}</h3>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          spot.available 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {spot.available ? `${spot.availableSpots} Available` : 'Full'}
                        </span>
                        {spot.type === 'PRIVATE' && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            Private
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-3">{spot.address}</p>
                    
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-1 text-green-600">
                        <DollarSign className="h-4 w-4" />
                        <span className="font-semibold">${spot.price}/hour</span>
                        {spot.dailyRate && (
                          <span className="text-sm text-gray-500">• ${spot.dailyRate}/day</span>
                        )}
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
            )}
          </div>
        </div>

        {/* Map Area - Original design with enhanced popups */}
        <div className="flex-1 relative">
          <div className="absolute inset-0">
            {parkings.length > 0 ? (
              <MapContainer
                center={[36.8065, 10.1815] as [number, number]}
                zoom={13}
                style={{ height: "100%", width: "100%" }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
                />

                {parkings.map(parking => (
                  <Marker
                    key={parking.id}
                    position={[parking.latitude, parking.longitude] as [number, number]}
                  >
                    
                    <Popup>
                      <div className="min-w-[250px]">
                        <div className="mb-2">
                          <strong className="text-lg">{parking.name}</strong>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              parking.availableSpots > 0 && parking.status === 'ACTIVE'
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {parking.status === 'ACTIVE' 
                                ? (parking.availableSpots > 0 ? `${parking.availableSpots} Available` : 'Full')
                                : parking.status
                              }
                            </span>
                            {parking.type === 'PRIVATE' && (
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                Private
                              </span>
                            )}
                          </div>
                        </div>
                        
                        <p className="text-sm text-gray-600 mb-2">{parking.address}</p>
                        
                        {parking.description && (
                          <p className="text-xs text-gray-500 mb-2">{parking.description}</p>
                        )}
                        
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-2">
                            <span className="text-green-600 font-semibold">
                              ${parking.hourlyRate}/hour
                            </span>
                            {parking.dailyRate && (
                              <span className="text-sm text-gray-600">
                                ${parking.dailyRate}/day
                              </span>
                            )}
                          </div>
                          <span className="text-sm text-gray-500">
                            {parking.availableSpots}/{parking.totalSpots} spots
                          </span>
                        </div>

                        {/* Operating Hours */}
                        <div className="text-xs text-gray-500 mb-2">
                          {parking.is24Hours ? (
                            'Open 24/7'
                          ) : parking.openingTime && parking.closingTime ? (
                            `Hours: ${parking.openingTime} - ${parking.closingTime}`
                          ) : (
                            'Hours not specified'
                          )}
                          {!isOperatingHours(parking) && (
                            <span className="text-red-600 ml-2">(Currently Closed)</span>
                          )}
                        </div>

                        {/* Features */}
                        <div className="flex flex-wrap gap-1 mb-3">
                          {parking.hasSecurity && (
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">Security</span>
                          )}
                          {parking.hasEvCharging && (
                            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">EV Charging</span>
                          )}
                          {parking.hasRoof && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">Covered</span>
                          )}
                          {parking.hasDisabledAccess && (
                            <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">Accessible</span>
                          )}
                        </div>

                        {/* Reserve Now Button */}
                        <div className="flex space-x-2">
                          {parking.availableSpots > 0 && parking.status === 'ACTIVE' && isOperatingHours(parking) ? (
                          <><button
        onClick={() => setReservationOpenFor(parking)}
        disabled={reserving === parking.id}
        className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center"
      >
        {reserving === parking.id ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
            Reserving...
          </>
        ) : (
          'Reserve Now'
        )}
      </button>
      
      <button
        onClick={() => handleGetDirections(parking)}
        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center"
      >
        <Navigation className="h-4 w-4 mr-1" />
        Directions
      </button>
    </>
  ) : (
    <>
      <button
        onClick={() => {
          const spot = convertToParkingSpot(parking);
          if (!isOnWaitlist(spot.id) && parking.status === 'ACTIVE') {
            joinWaitlist(spot);
          }
        }}
        disabled={parking.status !== 'ACTIVE'}
        className="flex-1 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
      >
        {parking.status !== 'ACTIVE' 
          ? 'Unavailable'
          : isOnWaitlist(parking.id) 
            ? 'On Waitlist' 
            : 'Join Waitlist'
        }
      </button>
      
      <button
        onClick={() => handleGetDirections(parking)}
        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center"
      >
        <Navigation className="h-4 w-4 mr-1" />
        Directions
      </button>
    </>
                          )}
                        </div>
                      </div>
                    </Popup>
                   
                  </Marker>
                ))}
              </MapContainer>
              
            ) : (
              <div className="flex items-center justify-center h-full bg-gray-100">
                <div className="text-center">
                  <MapPin className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-medium text-gray-900 mb-2">No Parking Data Available</h3>
                  <p className="text-gray-600">Unable to load parking locations on the map.</p>
                </div>
              </div>
            )}
            
              

            {/* Selected spot overlay - Original design */}
            {selectedSpot && (
              <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-white rounded-lg p-4 shadow-lg max-w-sm z-[1000]">
                <h4 className="font-semibold text-gray-900 mb-2">{selectedSpot.title}</h4>
                <p className="text-sm text-gray-600 mb-2">{selectedSpot.address}</p>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-green-600 font-semibold">${selectedSpot.price}/hour</span>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      selectedSpot.available
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {selectedSpot.available ? `${selectedSpot.availableSpots} Available` : "Full"}
                  </span>
                </div>
               

                <SmartWaitMode
                  parkingSpot={selectedSpot}
                  onJoinWaitlist={joinWaitlist}
                  onLeaveWaitlist={leaveWaitlist}
                  isOnWaitlist={isOnWaitlist(selectedSpot.id)}
                  waitlistEntry={getWaitlistEntry(selectedSpot.id)}
                />
                {/* Add this at the end of your component */}
            
              </div>
            )}
          </div>

          {/* Map Controls - Original design */}
          <div className="absolute top-4 right-4 space-y-2 z-[1000]">
            <button className="bg-white p-3 rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <Filter className="h-5 w-5 text-gray-600" />
            </button>
            <button className="bg-white p-3 rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <MapPin className="h-5 w-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>
     <ReservationCard
  isOpen={!!reservationOpenFor}
  parking={reservationOpenFor}
  onClose={() => setReservationOpenFor(null)}
  onSuccess={(reservation, updatedParking) => {
    setParkings(prev =>
      prev.map(p =>
        p.id === (updatedParking?.id ?? reservation.parkingId)
          ? (updatedParking ?? { ...p, availableSpots: p.availableSpots - 1 })
          : p
      )
    );
  }}
/>
<DirectionsModal
              isOpen={directionsModal.isOpen}
              onClose={() => setDirectionsModal({ isOpen: false, parking: null })}
              parking={directionsModal.parking}
              currentLocation={latitude && longitude ? { latitude, longitude } : null}
            />

    </Layout>
  );
};


















// Simplified MapPage component for standalone use
export function MapPage() {
  const [parkings, setParkings] = useState<Parking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reserving, setReserving] = useState<number | null>(null);

  useEffect(() => {
    const fetchParkings = async () => {
      try {
        setLoading(true);
        const response = await axios.get("http://localhost:8080/api/v1/parkings");
        setParkings(response.data || []);
      } catch (err: any) {
        console.error('Error fetching parkings:', err);
        setError(err.response?.data?.message || 'Failed to load parking data');
      } finally {
        setLoading(false);
      }
    };

    fetchParkings();
  }, []);

  

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || parkings.length === 0) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">No Parking Data Available</h3>
          <p className="text-gray-600">Unable to load parking locations.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen">
      <MapContainer
        center={[36.8065, 10.1815]}
        zoom={13}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
        />
        
        {parkings.map(parking => (
          <Marker
            key={parking.id}
            position={[parking.latitude, parking.longitude]}
          >
            <Popup>
              <div className="min-w-[200px]">
                <strong>{parking.name}</strong><br />
                {parking.address}<br />
                {parking.availableSpots}/{parking.totalSpots} spots<br />
                ${parking.hourlyRate}/hour<br />
                <span className={`font-medium ${parking.status === 'ACTIVE' ? 'text-green-600' : 'text-red-600'}`}>
                  {parking.status}
                </span>
                <br />
                <button
                  onClick={() => handleReserve(parking.id, parking.name, parking.hourlyRate)}
                  disabled={parking.availableSpots === 0 || parking.status !== 'ACTIVE' || reserving === parking.id}
                  className="mt-2 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-3 py-1 rounded text-sm transition-colors flex items-center justify-center"
                >
                  {reserving === parking.id ? (
                    <>
                      <Loader2 className="h-3 w-3 animate-spin mr-1" />
                      Reserving...
                    </>
                  ) : parking.availableSpots === 0 ? (
                    'Full'
                  ) : parking.status !== 'ACTIVE' ? (
                    'Unavailable'
                  ) : (
                    'Reserve Now'
                  )}
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default Map;