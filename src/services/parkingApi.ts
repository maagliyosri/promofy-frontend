// src/services/parkingApi.ts
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/v1';

// Types
export interface Parking {
  id: number;
  name: string;
  description?: string;
  address: string;
  latitude: number;
  longitude: number;
  totalSpots: number;
  availableSpots: number;
  hourlyRate?: number;
  dailyRate?: number;
  status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'FULL';
  type: 'PUBLIC' | 'PRIVATE' | 'STREET' | 'GARAGE' | 'LOT';
  openingTime?: string;
  closingTime?: string;
  is24Hours: boolean;
  hasSecurity: boolean;
  hasEvCharging: boolean;
  hasDisabledAccess: boolean;
  hasRoof: boolean;
  phoneNumber?: string;
  email?: string;
  createdByName?: string;
  createdAt: string;
  updatedAt: string;
  occupancyRate: number;
  imageUrls: string[];
  averageRating?: number;
  totalReviews: number;
}

export interface ParkingMapData {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  availableSpots: number;
  totalSpots: number;
  hourlyRate?: number;
  status: string;
  type: string;
  occupancyRate: number;
  primaryImageUrl?: string;
}

export interface CreateParkingRequest {
  name: string;
  description?: string;
  address: string;
  latitude: number;
  longitude: number;
  totalSpots: number;
  hourlyRate?: number;
  dailyRate?: number;
  type: 'PUBLIC' | 'PRIVATE' | 'STREET' | 'GARAGE' | 'LOT';
  openingTime?: string;
  closingTime?: string;
  is24Hours?: boolean;
  hasSecurity?: boolean;
  hasEvCharging?: boolean;
  hasDisabledAccess?: boolean;
  hasRoof?: boolean;
  phoneNumber?: string;
  email?: string;
}

export interface ParkingSearchRequest {
  latitude?: number;
  longitude?: number;
  radiusInKm?: number;
  type?: string;
  maxHourlyRate?: number;
  maxDailyRate?: number;
  availableOnly?: boolean;
  hasSecurity?: boolean;
  hasEvCharging?: boolean;
  hasDisabledAccess?: boolean;
  hasRoof?: boolean;
  sortBy?: string;
  sortDirection?: string;
  page?: number;
  size?: number;
}

class ParkingApiService {
  private getAuthHeaders() {
    const token = localStorage.getItem('authToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // Create a new parking
  async createParking(parkingData: CreateParkingRequest): Promise<Parking> {
    const response = await axios.post(
      `${API_BASE_URL}/parkings`,
      parkingData,
      {
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeaders(),
        },
      }
    );
    return response.data;
  }

  // Get all parkings
  async getAllParkings(): Promise<Parking[]> {
    const response = await axios.get(`${API_BASE_URL}/parkings`);
    return response.data;
  }

  // Get parking by ID
  async getParkingById(id: number): Promise<Parking> {
    const response = await axios.get(`${API_BASE_URL}/parkings/${id}`);
    return response.data;
  }

  // Search parkings
  async searchParkings(searchRequest: ParkingSearchRequest): Promise<{
    content: Parking[];
    totalElements: number;
    totalPages: number;
    page: number;
    size: number;
  }> {
    const response = await axios.post(
      `${API_BASE_URL}/parkings/search`,
      searchRequest,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return response.data;
  }

  // Get nearby parkings for map
  async getNearbyParkings(
    latitude: number,
    longitude: number,
    radius: number = 10
  ): Promise<ParkingMapData[]> {
    const response = await axios.get(`${API_BASE_URL}/parkings/nearby`, {
      params: { latitude, longitude, radius },
    });
    return response.data;
  }

  // Get parkings for map display
  async getParkingsForMap(
    latitude?: number,
    longitude?: number,
    radius: number = 50
  ): Promise<ParkingMapData[]> {
    const params: any = { radius };
    if (latitude && longitude) {
      params.latitude = latitude;
      params.longitude = longitude;
    }

    const response = await axios.get(`${API_BASE_URL}/parkings/map`, { params });
    return response.data;
  }

  // Update parking
  async updateParking(id: number, updateData: Partial<Parking>): Promise<Parking> {
    const response = await axios.put(
      `${API_BASE_URL}/parkings/${id}`,
      updateData,
      {
          headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`, // ✅
      },
      }
    );
    return response.data;
  }

  // Delete parking
  async deleteParking(id: number): Promise<{ message: string }> {
    const response = await axios.delete(`${API_BASE_URL}/parkings/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return response.data;
  }

  // Update available spots
  async updateAvailableSpots(id: number, availableSpots: number): Promise<{ message: string }> {
    const response = await axios.patch(
      `${API_BASE_URL}/parkings/${id}/spots`,
      { availableSpots },
      {
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeaders(),
        },
      }
    );
    return response.data;
  }

  // Get user's parkings
  async getMyParkings(): Promise<Parking[]> {
    const response = await axios.get(`${API_BASE_URL}/parkings/my-parkings`, {
      headers: this.getAuthHeaders(),
    });
    return response.data;
  }
}

export const parkingApi = new ParkingApiService();
export const parking = new ParkingApiService();