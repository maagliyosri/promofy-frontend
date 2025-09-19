import React, { useState, useMemo } from "react";
import parkingReservationApi, { CreateReservationRequest, Reservation } from "@/services/ParkingReservationApi";
import { parkingApi } from "@/services/parkingApi"; // your existing parkingApi
import { Parking } from "@/services/parkingApi";

function formatLocalDateTime(date: Date) {
  const pad = (n: number) => `${n}`.padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:00`;
}

interface Props {
  isOpen: boolean;
  parking: Parking | null;
  onClose: () => void;
  onSuccess: (reservation: Reservation, updatedParking?: Parking) => void;
}

export const ReservationCard: React.FC<Props> = ({ isOpen, parking, onClose, onSuccess }) => {
  const [time, setTime] = useState<string>(() => {
    const d = new Date();
    const hh = `${d.getHours()}`.padStart(2,"0");
    const mm = `${d.getMinutes()}`.padStart(2,"0");
    return `${hh}:${mm}`;
  });
  const [durationHours, setDurationHours] = useState<number>(1);
  const [vehiclePlate, setVehiclePlate] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalAmount = useMemo(() => {
    return parking ? (parking.hourlyRate ?? 0) * durationHours : 0;
  }, [parking, durationHours]);

  if (!isOpen || !parking) return null;

  const handleConfirm = async () => {
    setError(null);

    // Build start/end LocalDateTime strings for today
    const today = new Date();
    const [hh, mm] = time.split(":").map(Number);
    const start = new Date(today);
    start.setHours(hh, mm, 0, 0);

    const end = new Date(start);
    end.setHours(start.getHours() + durationHours);

    // validation
    if (start <= new Date()) {
      setError("Start time must be in the future.");
      return;
    }
    if (durationHours <= 0) {
      setError("Duration must be at least 1 hour.");
      return;
    }

    const payload: CreateReservationRequest = {
      parkingId: parking.id,
      startTime: formatLocalDateTime(start),
      endTime: formatLocalDateTime(end),
      totalAmount: totalAmount,
      vehiclePlate: vehiclePlate || undefined,
      // do not include reservationCode: backend should generate it
    };

    try {
      setLoading(true);

      // 1) create reservation
      const reservation = await parkingReservationApi.createReservation(payload);

      // 2) update parking availability (if backend doesn't already)
      // Prefer to have backend handle this - but if not:
      let updatedParking: Parking | undefined;
      if (parking.availableSpots > 0) {
        updatedParking = await parkingApi.updateParking(parking.id, {
          availableSpots: parking.availableSpots - 1,
        } as any); // if types need change, cast to any or Partial<Parking>
      }

      onSuccess(reservation, updatedParking);
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.message || "Failed to create reservation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[2000]">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-[450px] relative max-h-[90vh] overflow-y-auto">
        
        {/* Header Section */}
        <div className="bg-gradient-to-r from-blue-50 to-teal-50 rounded-lg p-4 mb-6">
          <h3 className="text-xl font-bold text-gray-800 mb-2">Reserve Parking Spot</h3>
          <div className="bg-white rounded-md p-3 shadow-sm">
            <h4 className="text-lg font-semibold text-teal-600 mb-1">{parking.name}</h4>
            <p className="text-sm text-gray-600">{parking.address}</p>
          </div>
        </div>

        {/* Form Section */}
        <div className="space-y-6">
          
          {/* Start Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Time (Today)
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
            />
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Duration (Hours)
            </label>
            <input
              type="number"
              min={1}
              value={durationHours}
              onChange={(e) => setDurationHours(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
            />
          </div>

          {/* Vehicle Plate */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Vehicle Plate <span className="text-gray-400 text-xs">(Optional)</span>
            </label>
            <input
              type="text"
              value={vehiclePlate}
              onChange={(e) => setVehiclePlate(e.target.value)}
              placeholder="Enter vehicle plate number"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 placeholder-gray-400"
            />
          </div>

          {/* Pricing Summary */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-gray-700 mb-3">Reservation Summary</h4>
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">Hourly Rate</span>
                <span className="font-medium">{parking.hourlyRate ?? 0} TND</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">Duration</span>
                <span className="font-medium">{durationHours} hour{durationHours !== 1 ? 's' : ''}</span>
              </div>
              <div className="border-t border-gray-200 pt-2">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-800">Total Amount</span>
                  <span className="text-xl font-bold text-teal-600">{totalAmount} TND</span>
                </div>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3">
              <div className="text-red-800 text-sm font-medium">{error}</div>
            </div>
          )}

        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-200">
          <button 
            className="px-6 py-3 bg-gray-100 text-gray-700 rounded-md font-medium hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200" 
            onClick={onClose} 
            disabled={loading}
          >
            Cancel
          </button>
          <button 
            className="px-8 py-3 bg-gradient-to-r from-blue-500 to-teal-500 text-white rounded-md font-medium hover:from-blue-600 hover:to-teal-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg" 
            onClick={handleConfirm} 
            disabled={loading}
          >
            {loading ? 'Creating Reservation...' : 'Confirm Reservation'}
          </button>
        </div>
      </div>
    </div>
  );
};