
import React, { useState } from 'react';
import Layout from '../components/Layout';
import { mockReservations, mockParkingSpots } from '../data/mockData';
import { Reservation } from '../types';
import { Calendar, MapPin, DollarSign, Clock, X } from 'lucide-react';

const Reservations: React.FC = () => {
  const [reservations, setReservations] = useState<Reservation[]>(mockReservations);

  const getParkingSpot = (spotId: string) => {
    return mockParkingSpots.find(spot => spot.id === spotId);
  };

  const handleCancel = (reservationId: string) => {
    if (window.confirm('Are you sure you want to cancel this reservation?')) {
      setReservations(prev => 
        prev.map(res => 
          res.id === reservationId 
            ? { ...res, status: 'CANCELLED' as const }
            : res
        )
      );
    }
  };

  const getStatusColor = (status: Reservation['status']) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-800';
      case 'COMPLETED': return 'bg-blue-100 text-blue-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <Layout>
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">My Reservations</h1>
          <p className="text-gray-600">Manage your parking reservations</p>
        </div>

        {reservations.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="h-24 w-24 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No reservations yet</h3>
            <p className="text-gray-600 mb-4">Start by finding a parking spot on the map</p>
            <button className="bg-gradient-to-r from-blue-500 to-teal-500 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-600 hover:to-teal-600 transition-all">
              Find Parking
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {reservations.map((reservation) => {
              const spot = getParkingSpot(reservation.parkingSpotId);
              if (!spot) return null;

              return (
                <div key={reservation.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{spot.title}</h3>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(reservation.status)}`}>
                          {reservation.status}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2 text-gray-600 mb-1">
                        <MapPin className="h-4 w-4" />
                        <span className="text-sm">{spot.address}</span>
                      </div>
                    </div>
                    
                    {reservation.status === 'ACTIVE' && (
                      <button
                        onClick={() => handleCancel(reservation.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Cancel reservation"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Start Time</p>
                        <p className="text-sm text-gray-600">{formatDate(reservation.startTime)}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">End Time</p>
                        <p className="text-sm text-gray-600">{formatDate(reservation.endTime)}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <DollarSign className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Total Price</p>
                        <p className="text-sm text-green-600 font-semibold">${reservation.totalPrice}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex space-x-2">
                      {spot.features.slice(0, 3).map((feature, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                    
                    <div className="flex space-x-2">
                      {reservation.status === 'ACTIVE' && (
                        <>
                          <button className="px-4 py-2 text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors">
                            Directions
                          </button>
                          <button className="px-4 py-2 text-orange-600 border border-orange-200 rounded-lg hover:bg-orange-50 transition-colors">
                            Report Issue
                          </button>
                        </>
                      )}
                      
                      {reservation.status === 'COMPLETED' && (
                        <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-teal-500 text-white rounded-lg hover:from-blue-600 hover:to-teal-600 transition-all">
                          Book Again
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Reservations;
