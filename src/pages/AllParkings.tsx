import React, { useState } from 'react';
import Layout from '../components/Layout';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { useToast } from '../hooks/use-toast';
import { Search, MapPin, Car, Clock, DollarSign, Eye, Edit2, Trash2 } from 'lucide-react';

interface Parking {
  id: string;
  name: string;
  address: string;
  owner: string;
  totalSpots: number;
  availableSpots: number;
  hourlyRate: number;
  type: string;
  status: 'active' | 'inactive' | 'maintenance';
  revenue: number;
}

const AllParkings: React.FC = () => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // Mock data
  const [parkings] = useState<Parking[]>([
    {
      id: '1',
      name: 'Downtown Business Center',
      address: '123 Business Ave, Downtown',
      owner: 'Jane Smith',
      totalSpots: 100,
      availableSpots: 23,
      hourlyRate: 5.00,
      type: 'covered',
      status: 'active',
      revenue: 15420
    },
    {
      id: '2',
      name: 'Mall Parking Garage',
      address: '456 Shopping Blvd, Mall District',
      owner: 'Mike Johnson',
      totalSpots: 250,
      availableSpots: 67,
      hourlyRate: 3.50,
      type: 'garage',
      status: 'active',
      revenue: 28950
    },
    {
      id: '3',
      name: 'Airport Long Term',
      address: '789 Airport Rd, Terminal Area',
      owner: 'Sarah Wilson',
      totalSpots: 500,
      availableSpots: 156,
      hourlyRate: 2.00,
      type: 'outdoor',
      status: 'active',
      revenue: 45600
    },
    {
      id: '4',
      name: 'City Center Parking',
      address: '321 Main St, City Center',
      owner: 'Bob Davis',
      totalSpots: 75,
      availableSpots: 0,
      hourlyRate: 6.00,
      type: 'underground',
      status: 'maintenance',
      revenue: 12340
    }
  ]);

  const filteredParkings = parkings.filter(parking => {
    const matchesSearch = parking.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         parking.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         parking.owner.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || parking.status === statusFilter;
    const matchesType = typeFilter === 'all' || parking.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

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

  const handleDeleteParking = (parkingId: string) => {
    toast({
      title: "Parking Deleted",
      description: "Parking has been removed from the system.",
      variant: "destructive",
    });
  };

  const totalRevenue = parkings.reduce((sum, parking) => sum + parking.revenue, 0);
  const totalSpots = parkings.reduce((sum, parking) => sum + parking.totalSpots, 0);
  const totalAvailable = parkings.reduce((sum, parking) => sum + parking.availableSpots, 0);
  const occupancyRate = ((totalSpots - totalAvailable) / totalSpots * 100).toFixed(1);

  return (
    <Layout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">All Parkings</h1>
            <p className="text-gray-600">Monitor and manage all parking facilities</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Car className="h-4 w-4" />
                Total Parkings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{parkings.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Total Spots
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{totalSpots}</div>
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
                <DollarSign className="h-4 w-4" />
                Total Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">${totalRevenue.toLocaleString()}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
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
                  <SelectItem value="outdoor">Outdoor</SelectItem>
                  <SelectItem value="covered">Covered</SelectItem>
                  <SelectItem value="garage">Garage</SelectItem>
                  <SelectItem value="underground">Underground</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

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
                  <TableHead>Owner</TableHead>
                  <TableHead>Capacity</TableHead>
                  <TableHead>Rate</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Revenue</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredParkings.map((parking) => (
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
                    <TableCell>{parking.owner}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className={`font-medium ${getOccupancyColor(parking.availableSpots, parking.totalSpots)}`}>
                          {parking.availableSpots}/{parking.totalSpots}
                        </div>
                        <div className="text-gray-500">available</div>
                      </div>
                    </TableCell>
                    <TableCell>${parking.hourlyRate}/hr</TableCell>
                    <TableCell>
                      <Badge className={`${getTypeBadgeColor(parking.type)} w-fit`}>
                        {parking.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getStatusBadgeColor(parking.status)} w-fit`}>
                        {parking.status}
                      </Badge>
                    </TableCell>
                    <TableCell>${parking.revenue.toLocaleString()}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit2 className="h-4 w-4" />
                        </Button>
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
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default AllParkings;