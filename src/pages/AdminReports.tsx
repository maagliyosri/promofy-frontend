import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { toast } from '../components/ui/use-toast';
import { AlertTriangle, Eye, CheckCircle, XCircle, Clock, Search, MapPin, User, Calendar } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

interface BlockingReport {
  id: number;
  reporterName: string;
  parkingName: string;
  parkingAddress: string;
  detectedPlate: string;
  status: string;
  description: string;
  confidenceScore: number;
  createdAt: string;
  notifiedAt?: string;
  resolvedAt?: string;
  hasMatch: boolean;
  matchedReservation?: {
    reservationId: number;
    vehiclePlate: string;
    ownerName: string;
  };
}

const AdminReports: React.FC = () => {
  const [reports, setReports] = useState<BlockingReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<BlockingReport | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [matchFilter, setMatchFilter] = useState('all');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await fetch('http://localhost:8080/api/v1/reports/admin/all', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Failed to fetch reports');

      const data = await response.json();
      setReports(data);
    } catch (err) {
      console.error(err);
      toast({
        title: 'Error',
        description: 'Failed to load reports',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResolveReport = async (reportId: number) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(
        `http://localhost:8080/api/v1/reports/admin/${reportId}/resolve?adminNotes=${encodeURIComponent(adminNotes)}`,
        {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) throw new Error('Failed to resolve report');

      toast({
        title: 'Report Resolved',
        description: 'Report has been marked as resolved',
      });

      // Update local state
      setReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status: 'RESOLVED', resolvedAt: new Date().toISOString() } : r))
      );

      setIsDetailOpen(false);
      setAdminNotes('');
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to resolve report',
        variant: 'destructive',
      });
    }
  };

  const handleViewDetails = (report: BlockingReport) => {
    setSelectedReport(report);
    setIsDetailOpen(true);
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'NOTIFIED':
      case 'MATCH_FOUND':
        return 'bg-blue-100 text-blue-800';
      case 'RESOLVED':
        return 'bg-green-100 text-green-800';
      case 'NO_MATCH':
        return 'bg-yellow-100 text-yellow-800';
      case 'FAILED':
      case 'DISPUTED':
        return 'bg-red-100 text-red-800';
      case 'PENDING':
      case 'PROCESSING':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Apply filters
  const filteredReports = reports.filter((r) => {
    const matchesSearch =
      r.reporterName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.parkingName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.detectedPlate?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || r.status.toUpperCase() === statusFilter.toUpperCase();

    const matchesMatch =
      matchFilter === 'all' ||
      (matchFilter === 'matched' && r.hasMatch) ||
      (matchFilter === 'unmatched' && !r.hasMatch);

    return matchesSearch && matchesStatus && matchesMatch;
  });

  // Stats
  const totalReports = reports.length;
  const resolvedReports = reports.filter((r) => r.status === 'RESOLVED').length;
  const pendingReports = reports.filter((r) => !['RESOLVED', 'DISPUTED'].includes(r.status)).length;
  const matchedReports = reports.filter((r) => r.hasMatch).length;

  const paginatedReports = filteredReports.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading reports...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Blocking Reports</h1>
            <p className="text-gray-600">Manage vehicle blocking reports</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Total Reports
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{totalReports}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Pending
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{pendingReports}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Resolved
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{resolvedReports}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <User className="h-4 w-4" />
                Matched
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{matchedReports}</div>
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
                  placeholder="Search by reporter, parking, or plate..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="notified">Notified</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="no_match">No Match</SelectItem>
                </SelectContent>
              </Select>
              <Select value={matchFilter} onValueChange={setMatchFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Match Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="matched">Matched</SelectItem>
                  <SelectItem value="unmatched">Unmatched</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Reports Table */}
        <Card>
          <CardHeader>
            <CardTitle>Reports ({filteredReports.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reporter</TableHead>
                  <TableHead>Parking</TableHead>
                  <TableHead>Detected Plate</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedReports.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span className="font-medium">{report.reporterName}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div>
                        <div className="font-medium">{report.parkingName}</div>
                        <div className="text-sm text-gray-500 flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {report.parkingAddress}
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="font-mono font-medium">{report.detectedPlate || 'N/A'}</div>
                      {report.confidenceScore && (
                        <div className="text-xs text-gray-500">
                          {(report.confidenceScore * 100).toFixed(0)}% confidence
                        </div>
                      )}
                    </TableCell>

                    <TableCell>
                      <Badge className={`${getStatusBadgeColor(report.status)} w-fit`}>
                        {report.status}
                      </Badge>
                      {report.hasMatch && (
                        <div className="text-xs text-green-600 mt-1">✓ Match Found</div>
                      )}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Calendar className="h-3 w-3" />
                        {new Date(report.createdAt).toLocaleDateString()}
                      </div>
                    </TableCell>

                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewDetails(report)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination */}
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
                Page {currentPage} of {Math.ceil(filteredReports.length / itemsPerPage)}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setCurrentPage((prev) =>
                    prev < Math.ceil(filteredReports.length / itemsPerPage) ? prev + 1 : prev
                  )
                }
                disabled={currentPage === Math.ceil(filteredReports.length / itemsPerPage)}
              >
                Next
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Detail Modal */}
        {isDetailOpen && selectedReport && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Report Details</h2>
                <button
                  onClick={() => setIsDetailOpen(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold mb-2">Report Information</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-600">Report ID:</span>
                      <div className="font-medium">#{selectedReport.id}</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Status:</span>
                      <div>
                        <Badge className={getStatusBadgeColor(selectedReport.status)}>
                          {selectedReport.status}
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-600">Detected Plate:</span>
                      <div className="font-mono font-medium">{selectedReport.detectedPlate || 'N/A'}</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Confidence:</span>
                      <div>{selectedReport.confidenceScore ? `${(selectedReport.confidenceScore * 100).toFixed(0)}%` : 'N/A'}</div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold mb-2">Reporter & Location</h3>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-gray-600">Reporter:</span>
                      <div className="font-medium">{selectedReport.reporterName}</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Parking:</span>
                      <div className="font-medium">{selectedReport.parkingName}</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Address:</span>
                      <div>{selectedReport.parkingAddress}</div>
                    </div>
                  </div>
                </div>

                {selectedReport.description && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-semibold mb-2">Description</h3>
                    <p className="text-sm text-gray-700">{selectedReport.description}</p>
                  </div>
                )}

                {selectedReport.matchedReservation && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h3 className="font-semibold text-green-900 mb-2">Matched Reservation</h3>
                    <div className="space-y-1 text-sm">
                      <div>
                        <span className="text-gray-600">Owner:</span>
                        <span className="font-medium ml-2">{selectedReport.matchedReservation.ownerName}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Vehicle Plate:</span>
                        <span className="font-mono font-medium ml-2">
                          {selectedReport.matchedReservation.vehiclePlate}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {selectedReport.status !== 'RESOLVED' && (
                  <div className="space-y-3">
                    <label className="block text-sm font-medium text-gray-700">
                      Admin Notes (Optional)
                    </label>
                    <textarea
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Add any notes about this resolution..."
                    />
                    <Button
                      onClick={() => handleResolveReport(selectedReport.id)}
                      className="w-full bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Mark as Resolved
                    </Button>
                  </div>
                )}

                {selectedReport.status === 'RESOLVED' && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-green-800 font-medium">✓ This report has been resolved</p>
                    {selectedReport.resolvedAt && (
                      <p className="text-sm text-gray-600 mt-1">
                        Resolved on: {new Date(selectedReport.resolvedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AdminReports;