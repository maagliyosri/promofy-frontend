
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'OWNER' | 'ADMIN';
  createdAt: Date;
}

export interface ParkingSpot {
  id: string;
  title: string;
  address: string;
  coordinates: [number, number];
  price: number;
  available: boolean;
  ownerId: string;
  description: string;
  features: string[];
  images: string[];
  totalSpots?: number;
  availableSpots?: number;
  averageBookingDuration?: number; // in minutes
}

export interface Reservation {
  id: string;
  userId: string;
  parkingSpotId: string;
  startTime: Date;
  endTime: Date;
  totalPrice: number;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  createdAt: Date;
}

export interface BlockedVehicleReport {
  id: string;
  reporterId: string;
  parkingSpotId: string;
  licensePlate: string;
  photo: string;
  description: string;
  status: 'PENDING' | 'RESOLVED' | 'DISMISSED';
  createdAt: Date;
}

export interface WaitlistEntry {
  id: string;
  userId: string;
  parkingSpotId: string;
  email: string;
  createdAt: Date;
  estimatedWaitTime?: number; // in minutes
  status: 'WAITING' | 'NOTIFIED' | 'CANCELLED';
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, role: User['role']) => Promise<void>;
  register: (email: string, password: string, name: string, role: User['role']) => Promise<void>;
  logout: () => void;
  loading: boolean;
}
