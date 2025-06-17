
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { WaitlistEntry } from '../types';
import { useAuth } from './AuthContext';

interface WaitlistContextType {
  waitlistEntries: WaitlistEntry[];
  joinWaitlist: (spotId: string) => void;
  leaveWaitlist: (spotId: string) => void;
  isOnWaitlist: (spotId: string) => boolean;
  getWaitlistEntry: (spotId: string) => WaitlistEntry | undefined;
}

const WaitlistContext = createContext<WaitlistContextType | undefined>(undefined);

export const useWaitlist = () => {
  const context = useContext(WaitlistContext);
  if (!context) {
    throw new Error('useWaitlist must be used within a WaitlistProvider');
  }
  return context;
};

interface WaitlistProviderProps {
  children: ReactNode;
}

export const WaitlistProvider: React.FC<WaitlistProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [waitlistEntries, setWaitlistEntries] = useState<WaitlistEntry[]>([]);

  const joinWaitlist = (spotId: string) => {
    if (!user) return;

    const newEntry: WaitlistEntry = {
      id: `waitlist_${Date.now()}`,
      userId: user.id,
      parkingSpotId: spotId,
      email: user.email,
      createdAt: new Date(),
      estimatedWaitTime: Math.floor(Math.random() * 60) + 15, // Random 15-75 minutes
      status: 'WAITING'
    };

    setWaitlistEntries(prev => [...prev, newEntry]);
  };

  const leaveWaitlist = (spotId: string) => {
    if (!user) return;

    setWaitlistEntries(prev => 
      prev.filter(entry => !(entry.parkingSpotId === spotId && entry.userId === user.id))
    );
  };

  const isOnWaitlist = (spotId: string): boolean => {
    if (!user) return false;
    return waitlistEntries.some(entry => 
      entry.parkingSpotId === spotId && 
      entry.userId === user.id && 
      entry.status === 'WAITING'
    );
  };

  const getWaitlistEntry = (spotId: string): WaitlistEntry | undefined => {
    if (!user) return undefined;
    return waitlistEntries.find(entry => 
      entry.parkingSpotId === spotId && 
      entry.userId === user.id && 
      entry.status === 'WAITING'
    );
  };

  return (
    <WaitlistContext.Provider value={{
      waitlistEntries,
      joinWaitlist,
      leaveWaitlist,
      isOnWaitlist,
      getWaitlistEntry
    }}>
      {children}
    </WaitlistContext.Provider>
  );
};
