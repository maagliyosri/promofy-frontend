import axios from "axios";

const API_BASE_URL = "http://localhost:8080/api/v1";

export interface CreateReservationRequest {
  parkingId: number;
  startTime: string; // "YYYY-MM-DDTHH:mm:ss"
  endTime: string;   // "YYYY-MM-DDTHH:mm:ss"
  totalAmount: number;
  vehiclePlate?: string;
  // reservationCode?: string; // prefer backend generate
}
export interface ReservationResponse {
  id: number;
  reservationCode: string;
  parkingId: number;
  parkingName: string;
  parkingAddress: string;
  startTime: string;   // LocalDateTime → string (ISO format)
  endTime: string;
  totalAmount: number; // BigDecimal → number
  status: string;
  vehiclePlate?: string; // nullable in backend, so optional
  createdAt: string;
}

export interface Reservation {
  id: number;
  reservationCode: string;
  parkingId: number;
  userId: number;
  startTime: string;
  endTime: string;
  totalAmount: number;
  status: string;
  vehiclePlate?: string;
}

function authHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const parkingReservationApi = {
  async createReservation(payload: CreateReservationRequest): Promise<Reservation> {
    const res = await axios.post(`${API_BASE_URL}/reservations`, payload, {
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },
    });
    return res.data;
  },


  
  async getReservationById(id: number): Promise<ReservationResponse> {
  const response = await axios.get(`${API_BASE_URL}/reservations/${id}`, {
headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },  });
  return response.data;
},

// Get all reservations for current user
async getMyReservations(): Promise<ReservationResponse[]> {
  const response = await axios.get(`${API_BASE_URL}/reservations`, {
headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },  });
  return response.data;
},

// Get reservations for a specific parking
async getParkingReservations(parkingId: number): Promise<ReservationResponse[]> {
  const response = await axios.get(`${API_BASE_URL}/reservations/parking/${parkingId}`, {
headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },  });
  return response.data;
},

// Update reservation
async updateReservation(id: number, data: CreateReservationRequest): Promise<ReservationResponse> {
  const response = await axios.put(`${API_BASE_URL}/reservations/${id}`, data, {
    headers: {
      'Content-Type': 'application/json',
      ...this.getAuthHeaders(),
    },
  });
  return response.data;
},

// Delete reservation
async deleteReservation(id: number): Promise<{ message: string }> {
  const response = await axios.delete(`${API_BASE_URL}/reservations/${id}`, {
headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },  });
  return response.data;
},
async getMyRevenue(): Promise<number> {
  const res = await axios.get(`${API_BASE_URL}/reservations/my-revenue`, {
    headers: { ...authHeaders() },
  });
  return res.data;
}
};

export default parkingReservationApi;
