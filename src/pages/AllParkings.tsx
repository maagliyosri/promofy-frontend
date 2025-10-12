import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { toast } from '../components/ui/use-toast';
import { MapPin, Eye, Edit2, Trash2, Clock, DollarSign } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Car, Search } from 'lucide-react';
import { Parking, parkingApi } from '@/services/parkingApi';
import ParkingReservationApi from '@/services/ParkingReservationApi';
import { ReservationResponse } from '@/services/ParkingReservationApi';


const AllParkings: React.FC = () => {
  const [parkings, setParkings] = useState<Parking[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedParking, setSelectedParking] = useState<Parking | null>(null);
  const [formData, setFormData] = useState<Partial<Parking>>({});
  const [isViewOpen, setIsViewOpen] = useState(false);
const [viewParking, setViewParking] = useState<Parking | null>(null);
  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [totalRevenue, setTotalRevenue] = useState(0);


  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  useEffect(() => {
    const fetchMyParkings = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const response = await fetch("http://localhost:8080/api/v1/parkings/my-parkings", {
          method: "GET",
          headers: { "Authorization": `Bearer ${token}` },
        });

        if (!response.ok) throw new Error("Failed to fetch parkings");

        const data = await response.json();
        setParkings(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
     ParkingReservationApi.getMyRevenue().then(setTotalRevenue).catch(err => {
    console.error("Failed to load revenue", err);
    });

    fetchMyParkings();
  }, []);

  
const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-yellow-100 text-yellow-800';
      case 'maintenance': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case 'covered': return 'bg-blue-100 text-blue-800';
      case 'garage': return 'bg-purple-100 text-purple-800';
      case 'underground': return 'bg-gray-100 text-gray-800';
      case 'outdoor': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getOccupancyColor = (available: number, total: number) => {
    const occupancy = ((total - available) / total) * 100;
    if (occupancy >= 90) return 'text-red-600';
    if (occupancy >= 70) return 'text-yellow-600';
    return 'text-green-600';
  };

  const handleEditParking = async (parkingId: number) => {
  try {
    const parking = await parkingApi.getParkingById(parkingId);
    setSelectedParking(parking);
    setFormData(parking); // pre-fill form
    setIsEditOpen(true);
  } catch (error) {
    console.error("Error fetching parking:", error);
    toast({
      title: "Error",
      description: "Could not load parking details",
      variant: "destructive",
    });
  }
};

const handleUpdateParking = async () => {
  if (!selectedParking) return;
  try {
    const updated = await parkingApi.updateParking(selectedParking.id, formData);
    
    // update table without reload
    setParkings(prev =>
      prev.map(p => (p.id === updated.id ? updated : p))
    );

    toast({
      title: "Parking Updated",
      description: "Parking details have been updated successfully",
    });

    setIsEditOpen(false);
  } catch (error) {
    console.error("Error updating parking:", error);
    toast({
      title: "Error",
      description: "Failed to update parking",
      variant: "destructive",
    });
  }
};


  const handleDeleteParking = async (parkingId: number) => {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      toast({
        title: "Unauthorized",
        description: "You must be logged in to delete a parking.",
        variant: "destructive",
      });
      return;
    }

    const response = await fetch(`http://localhost:8080/api/v1/parkings/${parkingId}`, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to delete parking");
    }

    toast({
      title: "Parking Deleted",
      description: "Parking has been removed from the system.",
    });

    // Refresh list by removing the deleted parking
    setParkings((prev) => prev.filter((p) => p.id !== parkingId));

  } catch (error) {
    console.error("Error deleting parking:", error);
    toast({
      title: "Error",
      description: "Failed to delete parking.",
      variant: "destructive",
    });
  }
};

const handleViewParking = async (parkingId: number) => {
  try {
    const parking = await parkingApi.getParkingById(parkingId);
    setViewParking(parking);
    setIsViewOpen(true);
  } catch (error) {
    console.error("Error fetching parking:", error);
    toast({
      title: "Error",
      description: "Could not load parking details",
      variant: "destructive",
    });
  }
};


// Apply filters
const filteredParkings = parkings.filter(p => {
  const matchesSearch =
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.address.toLowerCase().includes(searchTerm.toLowerCase());

  const matchesStatus =
    statusFilter === 'all' || p.status.toLowerCase() === statusFilter;

  const matchesType =
    typeFilter === 'all' || p.type.toLowerCase() === typeFilter;

  return matchesSearch && matchesStatus && matchesType;
});


const totalSpots = filteredParkings.reduce((sum, p) => sum + p.totalSpots, 0);
const totalAvailable = filteredParkings.reduce((sum, p) => sum + p.availableSpots, 0);
// Calculate total revenue (based on occupied spots * hourly rate)

// Avoid division by zero
const occupancyRate =
  totalSpots > 0 ? (((totalSpots - totalAvailable) / totalSpots) * 100).toFixed(1) : 0;


  return (
    <Layout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Parkings</h1>
            <p className="text-gray-600">Manage your parking facilities</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
    <CardHeader className="pb-2">
      <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
        <Car className="h-4 w-4" />
        Total Parkings
      </CardTitle>
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold text-gray-900">{filteredParkings.length}</div>
    </CardContent>
  </Card>

  <Card>
    <CardHeader className="pb-2">
      <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
        <Car className="h-4 w-4" />
        Total Spots
      </CardTitle>
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold text-gray-900">{totalSpots}</div>
    </CardContent>
  </Card>

  <Card>
    <CardHeader className="pb-2">
      <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
        <Clock className="h-4 w-4" />
        Occupancy Rate
      </CardTitle>
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold text-purple-600">{occupancyRate}%</div>
    </CardContent>
  </Card>

  <Card>
    <CardHeader className="pb-2">
      <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
        
        Total Revenue
      </CardTitle>
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold text-green-600">
        {totalRevenue.toFixed(2)} TND
      </div>
    </CardContent>
  </Card>
        </div>

        {/* Filters Card */}
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search parkings..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                  <SelectItem value="restricted">Restricted</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
        {/* Parkings List */}
        {/* Parkings Table */}
<Card>
  <CardHeader>
    <CardTitle>Parkings ({filteredParkings.length})</CardTitle>
  </CardHeader>
  <CardContent>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Parking Details</TableHead>
          <TableHead>Capacity</TableHead>
          <TableHead>Rate</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {filteredParkings .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((parking) => (
          
          <TableRow key={parking.id}>
            <TableCell>
              <div>
                <div className="font-medium text-gray-900">{parking.name}</div>
                <div className="text-sm text-gray-500 flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {parking.address}
                </div>
              </div>
            </TableCell>

            <TableCell>
              <div className="text-sm">
                <div className={`font-medium ${getOccupancyColor(parking.availableSpots, parking.totalSpots)}`}>
                  {parking.availableSpots}/{parking.totalSpots}
                </div>
                <div className="text-gray-500">available</div>
              </div>
            </TableCell>

            <TableCell>{parking.hourlyRate} TND/hr</TableCell>

            <TableCell>
              <Badge className={`${getTypeBadgeColor(parking.type.toLowerCase())} w-fit`}>
                {parking.type}
              </Badge>
            </TableCell>

            <TableCell>
              <Badge className={`${getStatusBadgeColor(parking.status.toLowerCase())} w-fit`}>
                {parking.status}
              </Badge>
            </TableCell>

            <TableCell>
              <div className="flex gap-2">
                <Button 
  variant="outline" 
  size="sm"
  onClick={() => handleViewParking(parking.id)}
>
  <Eye className="h-4 w-4" />
</Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEditParking(parking.id)}
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
                {isEditOpen && selectedParking && (
  <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
    <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Edit Parking</h2>
        <button
          onClick={() => setIsEditOpen(false)}
          className="text-gray-400 hover:text-gray-600 text-2xl"
        >
          ×
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-4 text-blue-600">Basic Information</h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Parking Name *
                </label>
                <input
                  type="text"
                  value={formData.name || ""}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Parking Name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description || ""}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Parking Type *
                </label>
                <select
                  value={formData.type || "PUBLIC"}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="PUBLIC">Public</option>
                  <option value="PRIVATE">Private</option>
                  <option value="STREET">Street</option>
                  <option value="GARAGE">Garage</option>
                  <option value="LOT">Lot</option>
                </select>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-4 text-green-600">Contact Information</h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={formData.phoneNumber || ""}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  placeholder="+216 XX XXX XXX"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email || ""}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="contact@parking.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Capacity & Pricing */}
        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-4 text-purple-600">Capacity & Pricing</h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Total Spots *
                </label>
                <input
                  type="number"
                  value={formData.totalSpots || 0}
                  onChange={(e) => setFormData({ ...formData, totalSpots: Number(e.target.value) })}
                  placeholder="Total Spots"
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Available Spots
                </label>
                <input
                  type="number"
                  value={formData.availableSpots || 0}
                  onChange={(e) => setFormData({ ...formData, availableSpots: Number(e.target.value) })}
                  placeholder="Available Spots"
                  min="0"
                  max={formData.totalSpots || 0}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Hourly Rate ($)
                  </label>
                  <input
                    type="number"
                    value={formData.hourlyRate || 0}
                    onChange={(e) => setFormData({ ...formData, hourlyRate: Number(e.target.value) })}
                    placeholder="Hourly Rate"
                    step="0.01"
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Daily Rate ($)
                  </label>
                  <input
                    type="number"
                    value={formData.dailyRate || 0}
                    onChange={(e) => setFormData({ ...formData, dailyRate: Number(e.target.value) })}
                    placeholder="Daily Rate"
                    step="0.01"
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Operating Hours */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-4 text-orange-600">Operating Hours</h3>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-2 mb-3">
                <input
                  type="checkbox"
                  checked={formData.is24Hours || false}
                  onChange={(e) => setFormData({ ...formData, is24Hours: e.target.checked })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label className="text-sm font-medium text-gray-700">Open 24 Hours</label>
              </div>

              {!formData.is24Hours && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Opening Time
                    </label>
                    <input
                      type="time"
                      value={formData.openingTime || ""}
                      onChange={(e) => setFormData({ ...formData, openingTime: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Closing Time
                    </label>
                    <input
                      type="time"
                      value={formData.closingTime || ""}
                      onChange={(e) => setFormData({ ...formData, closingTime: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Features & Amenities */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-4 text-teal-600">Features & Amenities</h3>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.hasSecurity || false}
                  onChange={(e) => setFormData({ ...formData, hasSecurity: e.target.checked })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label className="text-sm text-gray-700">Security</label>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.hasEvCharging || false}
                  onChange={(e) => setFormData({ ...formData, hasEvCharging: e.target.checked })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label className="text-sm text-gray-700">EV Charging</label>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.hasDisabledAccess || false}
                  onChange={(e) => setFormData({ ...formData, hasDisabledAccess: e.target.checked })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label className="text-sm text-gray-700">Wheelchair Access</label>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.hasRoof || false}
                  onChange={(e) => setFormData({ ...formData, hasRoof: e.target.checked })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label className="text-sm text-gray-700">Covered Parking</label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
        <button
          onClick={() => setIsEditOpen(false)}
          className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleUpdateParking}
          className="px-6 py-2 bg-gradient-to-r from-blue-500 to-teal-500 text-white rounded-md font-medium hover:from-blue-600 hover:to-teal-600 transition-all duration-200"
        >
          Save Changes
        </button>
      </div>
    </div>
  </div>
)}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteParking(parking.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>

    {/* Pagination Controls */}
    <div className="flex justify-between items-center mt-4">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
        disabled={currentPage === 1}
      >
        Previous
      </Button>
      <span>
        Page {currentPage} of {Math.ceil(filteredParkings.length / itemsPerPage)}
      </span>
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          setCurrentPage((prev) =>
            prev < Math.ceil(filteredParkings.length / itemsPerPage)
              ? prev + 1
              : prev
          )
        }
        disabled={currentPage === Math.ceil(filteredParkings.length / itemsPerPage)}
      >
        Next
      </Button>
    </div>
  </CardContent>
</Card>

      </div>
      {/* View Modal */}
{isViewOpen && viewParking && (
  <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
    <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Parking Details</h2>
        <button
          onClick={() => setIsViewOpen(false)}
          className="text-gray-400 hover:text-gray-600 text-2xl"
        >
          ×
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <h3 className="text-lg font-semibold mb-4 text-blue-700 flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Basic Information
            </h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Parking Name
                </label>
                <p className="text-gray-900 font-medium">{viewParking.name}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Address
                </label>
                <p className="text-gray-900">{viewParking.address}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Description
                </label>
                <p className="text-gray-900">{viewParking.description || 'No description provided'}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Type
                  </label>
                  <Badge className={`${getTypeBadgeColor(viewParking.type.toLowerCase())} w-fit`}>
                    {viewParking.type}
                  </Badge>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Status
                  </label>
                  <Badge className={`${getStatusBadgeColor(viewParking.status.toLowerCase())} w-fit`}>
                    {viewParking.status}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-green-50 rounded-lg p-4 border border-green-200">
            <h3 className="text-lg font-semibold mb-4 text-green-700">Contact Information</h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Phone Number
                </label>
                <p className="text-gray-900">{viewParking.phoneNumber || 'Not provided'}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Email
                </label>
                <p className="text-gray-900">{viewParking.email || 'Not provided'}</p>
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
            <h3 className="text-lg font-semibold mb-4 text-purple-700">Location</h3>
            
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Latitude
                  </label>
                  <p className="text-gray-900 font-mono text-sm">{viewParking.latitude}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Longitude
                  </label>
                  <p className="text-gray-900 font-mono text-sm">{viewParking.longitude}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* Capacity & Pricing */}
          <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
            <h3 className="text-lg font-semibold mb-4 text-orange-700 flex items-center gap-2">
              <Car className="h-5 w-5" />
              Capacity & Pricing
            </h3>
            
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Total Spots
                  </label>
                  <p className="text-2xl font-bold text-gray-900">{viewParking.totalSpots}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Available Spots
                  </label>
                  <p className={`text-2xl font-bold ${getOccupancyColor(viewParking.availableSpots, viewParking.totalSpots)}`}>
                    {viewParking.availableSpots}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-orange-200">
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Occupancy Rate
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-gradient-to-r from-green-500 to-orange-500 h-3 rounded-full transition-all"
                      style={{ width: `${((viewParking.totalSpots - viewParking.availableSpots) / viewParking.totalSpots * 100)}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium">
                    {((viewParking.totalSpots - viewParking.availableSpots) / viewParking.totalSpots * 100).toFixed(0)}%
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-orange-200">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Hourly Rate
                    </label>
                    <p className="text-xl font-bold text-green-600 flex items-center gap-1">
                      <DollarSign className="h-5 w-5" />
                      {viewParking.hourlyRate} TND
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Daily Rate
                    </label>
                    <p className="text-xl font-bold text-green-600 flex items-center gap-1">
                      <DollarSign className="h-5 w-5" />
                      {viewParking.dailyRate || 'N/A'} TND
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Operating Hours */}
          <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
            <h3 className="text-lg font-semibold mb-4 text-indigo-700 flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Operating Hours
            </h3>
            
            <div className="space-y-3">
              {viewParking.is24Hours ? (
                <div className="bg-green-100 border border-green-300 rounded-md p-3">
                  <p className="text-green-800 font-semibold text-center">
                    ✓ Open 24 Hours
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Opening Time
                    </label>
                    <p className="text-gray-900 font-mono">{viewParking.openingTime || 'Not set'}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Closing Time
                    </label>
                    <p className="text-gray-900 font-mono">{viewParking.closingTime || 'Not set'}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Features & Amenities */}
          <div className="bg-teal-50 rounded-lg p-4 border border-teal-200">
            <h3 className="text-lg font-semibold mb-4 text-teal-700">Features & Amenities</h3>
            
            <div className="grid grid-cols-2 gap-3">
              <div className={`flex items-center gap-2 p-2 rounded ${viewParking.hasSecurity ? 'bg-green-100' : 'bg-gray-100'}`}>
                <div className={`w-2 h-2 rounded-full ${viewParking.hasSecurity ? 'bg-green-500' : 'bg-gray-400'}`} />
                <span className="text-sm text-gray-700">Security</span>
              </div>

              <div className={`flex items-center gap-2 p-2 rounded ${viewParking.hasEvCharging ? 'bg-green-100' : 'bg-gray-100'}`}>
                <div className={`w-2 h-2 rounded-full ${viewParking.hasEvCharging ? 'bg-green-500' : 'bg-gray-400'}`} />
                <span className="text-sm text-gray-700">EV Charging</span>
              </div>

              <div className={`flex items-center gap-2 p-2 rounded ${viewParking.hasDisabledAccess ? 'bg-green-100' : 'bg-gray-100'}`}>
                <div className={`w-2 h-2 rounded-full ${viewParking.hasDisabledAccess ? 'bg-green-500' : 'bg-gray-400'}`} />
                <span className="text-sm text-gray-700">Wheelchair Access</span>
              </div>

              <div className={`flex items-center gap-2 p-2 rounded ${viewParking.hasRoof ? 'bg-green-100' : 'bg-gray-100'}`}>
                <div className={`w-2 h-2 rounded-full ${viewParking.hasRoof ? 'bg-green-500' : 'bg-gray-400'}`} />
                <span className="text-sm text-gray-700">Covered Parking</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
        <button
          onClick={() => {
            setIsViewOpen(false);
            handleEditParking(viewParking.id);
          }}
          className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
        >
          Edit Parking
        </button>
        <button
          onClick={() => setIsViewOpen(false)}
          className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  </div>
)}
    </Layout>
  );
};

export default AllParkings;
