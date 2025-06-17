
import { ParkingSpot, Reservation, BlockedVehicleReport } from '../types';

export const mockParkingSpots: ParkingSpot[] = [
  {
    id: '1',
    title: 'Downtown Business Center',
    address: '123 Main St, Downtown',
    coordinates: [40.7128, -74.0060],
    price: 15,
    available: true,
    ownerId: 'owner1',
    description: 'Secure covered parking near business district',
    features: ['Covered', 'Security', 'EV Charging'],
    images: ['https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400']
  },
  {
    id: '2',
    title: 'Shopping Mall Garage',
    address: '456 Commerce Ave, Midtown',
    coordinates: [40.7580, -73.9855],
    price: 12,
    available: true,
    ownerId: 'owner2',
    description: 'Multi-level parking with easy mall access',
    features: ['Covered', 'Security'],
    images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400']
  },
  {
    id: '3',
    title: 'Airport Long-term',
    address: '789 Airport Rd, Terminal Area',
    coordinates: [40.6892, -74.1745],
    price: 25,
    available: false,
    ownerId: 'owner1',
    description: 'Extended stay parking with shuttle service',
    features: ['Shuttle', 'Security', 'Valet'],
    images: ['https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400']
  },
  {
    id: '4',
    title: 'University Campus',
    address: '321 College Blvd, Campus',
    coordinates: [40.7411, -74.0023],
    price: 8,
    available: true,
    ownerId: 'owner3',
    description: 'Student-friendly pricing near campus',
    features: ['Student Discount', 'Monthly Rates'],
    images: ['https://images.unsplash.com/photo-1562774053-701939374585?w=400']
  },
  {
    id: '5',
    title: 'Concert Hall Premium',
    address: '555 Music Ave, Arts District',
    coordinates: [40.7589, -73.9851],
    price: 30,
    available: true,
    ownerId: 'owner2',
    description: 'Premium parking for events and concerts',
    features: ['Valet', 'Premium', 'Event Parking'],
    images: ['https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400']
  }
];

export const mockReservations: Reservation[] = [
  {
    id: '1',
    userId: 'user1',
    parkingSpotId: '1',
    startTime: new Date('2024-06-18T09:00:00'),
    endTime: new Date('2024-06-18T17:00:00'),
    totalPrice: 120,
    status: 'ACTIVE',
    createdAt: new Date('2024-06-17T10:00:00')
  },
  {
    id: '2',
    userId: 'user1',
    parkingSpotId: '2',
    startTime: new Date('2024-06-15T14:00:00'),
    endTime: new Date('2024-06-15T18:00:00'),
    totalPrice: 48,
    status: 'COMPLETED',
    createdAt: new Date('2024-06-14T11:00:00')
  }
];

export const mockBlockedReports: BlockedVehicleReport[] = [
  {
    id: '1',
    reporterId: 'user1',
    parkingSpotId: '1',
    licensePlate: 'ABC123',
    photo: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400',
    description: 'Vehicle blocking reserved spot for over 2 hours',
    status: 'PENDING',
    createdAt: new Date('2024-06-17T15:30:00')
  }
];
