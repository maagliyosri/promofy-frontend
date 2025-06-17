
import React, { useState, useEffect } from 'react';
import { Bell, Clock, Car, CheckCircle, X } from 'lucide-react';
import { ParkingSpot, WaitlistEntry } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { useToast } from '@/hooks/use-toast';

interface SmartWaitModeProps {
  parkingSpot: ParkingSpot;
  onJoinWaitlist: (spotId: string) => void;
  onLeaveWaitlist: (spotId: string) => void;
  isOnWaitlist: boolean;
  waitlistEntry?: WaitlistEntry;
}

const SmartWaitMode: React.FC<SmartWaitModeProps> = ({
  parkingSpot,
  onJoinWaitlist,
  onLeaveWaitlist,
  isOnWaitlist,
  waitlistEntry
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isAnimating, setIsAnimating] = useState(false);
  const [showWaitPanel, setShowWaitPanel] = useState(false);

  const estimatedWaitTime = waitlistEntry?.estimatedWaitTime || parkingSpot.averageBookingDuration || 45;

  const handleJoinWaitlist = () => {
    setIsAnimating(true);
    setTimeout(() => {
      onJoinWaitlist(parkingSpot.id);
      setShowWaitPanel(true);
      setIsAnimating(false);
      toast({
        title: "You're on the waitlist!",
        description: `We'll notify you when a spot opens up at ${parkingSpot.title}`,
      });
    }, 1000);
  };

  const handleLeaveWaitlist = () => {
    onLeaveWaitlist(parkingSpot.id);
    setShowWaitPanel(false);
    toast({
      title: "Removed from waitlist",
      description: "You've been removed from the waitlist for this parking spot",
    });
  };

  // Simulate spot becoming available (for demo purposes)
  useEffect(() => {
    if (isOnWaitlist) {
      const timer = setTimeout(() => {
        toast({
          title: "🎉 Spot Available!",
          description: `A spot is now available at ${parkingSpot.title}! Book now`,
          action: (
            <Button size="sm" onClick={() => window.location.href = '/reservations'}>
              Book Now
            </Button>
          ),
        });
      }, 10000); // Simulate availability after 10 seconds

      return () => clearTimeout(timer);
    }
  }, [isOnWaitlist, parkingSpot.title, toast]);

  if (parkingSpot.available) {
    return (
      <Button 
        className="w-full bg-gradient-to-r from-blue-500 to-teal-500 text-white py-2 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-teal-600 transition-all"
      >
        Reserve Now
      </Button>
    );
  }

  return (
    <div className="space-y-3">
      {!isOnWaitlist ? (
        <Button
          onClick={handleJoinWaitlist}
          disabled={isAnimating}
          className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-2 px-4 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition-all disabled:opacity-50"
        >
          {isAnimating ? (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              <span>Joining waitlist...</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Bell className="h-4 w-4" />
              <span>Notify Me When Available</span>
            </div>
          )}
        </Button>
      ) : (
        <Button
          onClick={handleLeaveWaitlist}
          variant="outline"
          className="w-full border-orange-300 text-orange-600 hover:bg-orange-50"
        >
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4" />
            <span>On Waitlist - Click to Leave</span>
          </div>
        </Button>
      )}

      {/* Wait Panel */}
      {showWaitPanel && isOnWaitlist && (
        <Alert className="bg-orange-50 border-orange-200">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3">
              <div className="bg-orange-100 p-2 rounded-full">
                <Clock className="h-4 w-4 text-orange-600" />
              </div>
              <div className="flex-1">
                <AlertDescription className="text-orange-800">
                  <strong>You're in line!</strong><br />
                  Estimated wait time: <span className="font-semibold">{estimatedWaitTime} minutes</span><br />
                  <span className="text-sm text-orange-600">We'll notify you as soon as a spot opens up</span>
                </AlertDescription>
              </div>
            </div>
            <button
              onClick={() => setShowWaitPanel(false)}
              className="text-orange-400 hover:text-orange-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </Alert>
      )}

      {/* Cute Empty Parking Animation */}
      {!parkingSpot.available && (
        <div className="flex items-center justify-center py-4">
          <div className="text-center">
            <div className="relative">
              <Car className="h-12 w-12 text-gray-300 mx-auto animate-pulse" />
              <div className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                0
              </div>
            </div>
            <p className="text-sm text-gray-500 mt-2">All spots occupied</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SmartWaitMode;
