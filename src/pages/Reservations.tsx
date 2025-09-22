import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import parkingReservationApi, { ReservationResponse } from '../services/ParkingReservationApi';
import { Calendar, MapPin, DollarSign, Clock, X, AlertCircle, Loader } from 'lucide-react';

const Reservations: React.FC = () => {
  const [reservations, setReservations] = useState<ReservationResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await parkingReservationApi.getMyReservations();
      setReservations(data);
    } catch (err: any) {
      console.error('Failed to fetch reservations:', err);
      setError(err?.response?.data?.message || 'Failed to load reservations');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (reservationId: number) => {
    if (window.confirm('Are you sure you want to cancel this reservation?')) {
      try {
        await parkingReservationApi.deleteReservation(reservationId);
        // Remove from local state
        setReservations(prev => prev.filter(res => res.id !== reservationId));
      } catch (err: any) {
        console.error('Failed to cancel reservation:', err);
        alert(err?.response?.data?.message || 'Failed to cancel reservation');
      }
    }
  };

  const getStatusColor = (status: string) => {
  switch (status.toUpperCase()) {
    case 'PENDING':
      return 'bg-yellow-100 text-yellow-800'; // amber/yellow
    case 'CONFIRMED':
      return 'bg-green-100 text-green-800'; // green
    case 'ACTIVE':
      return 'bg-indigo-100 text-indigo-800'; // indigo/blue
    case 'COMPLETED':
      return 'bg-blue-100 text-blue-800'; // light blue
    case 'CANCELLED':
      return 'bg-red-100 text-red-800'; // red
    default:
      return 'bg-gray-100 text-gray-800'; // neutral gray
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

  const isActiveReservation = (status: string) => {
  return ['ACTIVE', 'CONFIRMED', 'PENDING'].includes(status.toUpperCase());
};

  const isCompletedReservation = (status: string) => {
  return status.toUpperCase() === 'COMPLETED';
};
  if (loading) {
    return (
      <Layout>
        <div className="p-6">
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader className="h-12 w-12 text-blue-500 animate-spin mx-auto mb-4" />
              <p className="text-gray-600">Loading your reservations...</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Reservations</h3>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={fetchReservations}
              className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </Layout>
    );
  }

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
            {reservations.map((reservation) => (
              <div key={reservation.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{reservation.parkingName}</h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(reservation.status)}`}>
                        {reservation.status}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-600 mb-2">
                      <MapPin className="h-4 w-4" />
                      <span className="text-sm">{reservation.parkingAddress}</span>
                    </div>
                    <div className="text-xs text-gray-500">
                      Reservation Code: <span className="font-mono font-medium">{reservation.reservationCode}</span>
                    </div>
                  </div>
                  
                  {isActiveReservation(reservation.status) && (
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
                      <p className="text-sm text-teal-600 font-semibold">{reservation.totalAmount} TND</p>
                    </div>
                  </div>
                </div>

                {reservation.vehiclePlate && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="text-sm font-medium text-gray-700">Vehicle:</span>
                      <span className="text-sm font-mono bg-white px-2 py-1 rounded border">
                        {reservation.vehiclePlate}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="text-xs text-gray-500">
                    Created: {formatDate(reservation.createdAt)}
                  </div>
                  
                  <div className="flex space-x-2">
                    {isActiveReservation(reservation.status) && (
                      <>
                        <button className="px-4 py-2 text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors text-sm">
                          Directions
                        </button>
                        <button className="px-4 py-2 text-orange-600 border border-orange-200 rounded-lg hover:bg-orange-50 transition-colors text-sm">
                          Report Issue
                        </button>
                      </>
                    )}
                    
                    {isCompletedReservation(reservation.status) && (
                      <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-teal-500 text-white rounded-lg hover:from-blue-600 hover:to-teal-600 transition-all text-sm">
                        Book Again
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Reservations;