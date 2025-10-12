import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { toast } from '../components/ui/use-toast';
import { 
  Settings, 
  DollarSign, 
  Clock, 
  Bell, 
  Shield, 
  Database,
  Mail,
  MapPin,
  AlertTriangle,
  Save,
  RefreshCw,
  Key,
  Server
} from 'lucide-react';

interface SystemSettings {
  // Pricing Settings
  defaultHourlyRate: number;
  defaultDailyRate: number;
  minimumReservationHours: number;
  cancellationFeePercentage: number;
  
  // Notification Settings
  emailNotificationsEnabled: boolean;
  smsNotificationsEnabled: boolean;
  notificationEmail: string;
  
  // System Settings
  maintenanceMode: boolean;
  allowNewRegistrations: boolean;
  maxReservationsPerUser: number;
  autoConfirmReservations: boolean;
  
  // OCR Settings
  ocrServiceUrl: string;
  ocrApiKey: string;
  ocrEnabled: boolean;
  minConfidenceScore: number;
  
  // Business Settings
  companyName: string;
  companyEmail: string;
  companyPhone: string;
  companyAddress: string;
  supportEmail: string;
  
    // Visual Settings
  theme: 'light' | 'dark' | 'auto';
  primaryColor: string;
  accentColor: string;
  enableAnimations: boolean;
  compactMode: boolean;
  showWelcomeBanner: boolean;
  language: string;

  // Operating Hours
  defaultOpeningTime: string;
  defaultClosingTime: string;
  operatesOnWeekends: boolean;

  
}

const AdminSettings: React.FC = () => {
  const [settings, setSettings] = useState<SystemSettings>({
    // Pricing
    defaultHourlyRate: 5.0,
    defaultDailyRate: 40.0,
    minimumReservationHours: 1,
    cancellationFeePercentage: 10,
    
    // Notifications
    emailNotificationsEnabled: true,
    smsNotificationsEnabled: false,
    notificationEmail: 'admin@parkit.com',
    
    // System
    maintenanceMode: false,
    allowNewRegistrations: true,
    maxReservationsPerUser: 5,
    autoConfirmReservations: true,
    
    // OCR
    ocrServiceUrl: 'http://localhost:5000',
    ocrApiKey: '',
    ocrEnabled: true,
    minConfidenceScore: 0.7,
    
    // Business
    companyName: 'ParkIT',
    companyEmail: 'contact@parkit.com',
    companyPhone: '+216 XX XXX XXX',
    companyAddress: 'Tunis, Tunisia',
    supportEmail: 'support@parkit.com',
    
    // Operating Hours
    defaultOpeningTime: '06:00',
    defaultClosingTime: '22:00',
    operatesOnWeekends: true,

    // Visual
    theme: 'light',
    primaryColor: '#2563eb',
    accentColor: '#14b8a6',
    enableAnimations: true,
    compactMode: false,
    showWelcomeBanner: true,
    language: 'en',
  });

  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('pricing');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch('http://localhost:8080/api/v1/admin/settings', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setSettings(data);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleSaveSettings = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch('http://localhost:8080/api/v1/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        toast({
          title: 'Settings Saved',
          description: 'System settings have been updated successfully',
        });
      } else {
        throw new Error('Failed to save settings');
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save settings',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTestOCRConnection = async () => {
    try {
      const response = await fetch(`${settings.ocrServiceUrl}/health`);
      if (response.ok) {
        toast({
          title: 'Connection Successful',
          description: 'OCR service is reachable',
        });
      } else {
        throw new Error('OCR service unreachable');
      }
    } catch (error) {
      toast({
        title: 'Connection Failed',
        description: 'Cannot reach OCR service',
        variant: 'destructive',
      });
    }
  };

  const tabs = [
    { id: 'pricing', label: 'Pricing', icon: DollarSign },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'system', label: 'System', icon: Settings },
    { id: 'ocr', label: 'OCR Service', icon: Server },
    { id: 'business', label: 'Business Info', icon: MapPin },
    { id: 'visual', label: 'Visual & Theme', icon: Settings },
  ];

  return (
    <Layout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">System Settings</h1>
            <p className="text-gray-600">Configure application-wide settings</p>
          </div>
          <Button onClick={handleSaveSettings} disabled={loading} className="bg-blue-600 hover:bg-blue-700">
            <Save className="h-4 w-4 mr-2" />
            {loading ? 'Saving...' : 'Save All Changes'}
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex space-x-2 border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Pricing Settings */}
        {activeTab === 'pricing' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Default Rates
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Default Hourly Rate (TND)
                  </label>
                  <Input
                    type="number"
                    step="0.1"
                    value={settings.defaultHourlyRate}
                    onChange={(e) =>
                      setSettings({ ...settings, defaultHourlyRate: parseFloat(e.target.value) })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Default Daily Rate (TND)
                  </label>
                  <Input
                    type="number"
                    step="0.1"
                    value={settings.defaultDailyRate}
                    onChange={(e) =>
                      setSettings({ ...settings, defaultDailyRate: parseFloat(e.target.value) })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Reservation Hours
                  </label>
                  <Input
                    type="number"
                    value={settings.minimumReservationHours}
                    onChange={(e) =>
                      setSettings({ ...settings, minimumReservationHours: parseInt(e.target.value) })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cancellation Fee (%)
                  </label>
                  <Input
                    type="number"
                    value={settings.cancellationFeePercentage}
                    onChange={(e) =>
                      setSettings({ ...settings, cancellationFeePercentage: parseInt(e.target.value) })
                    }
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Percentage of total amount charged when user cancels
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Operating Hours
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Default Opening Time
                  </label>
                  <Input
                    type="time"
                    value={settings.defaultOpeningTime}
                    onChange={(e) => setSettings({ ...settings, defaultOpeningTime: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Default Closing Time
                  </label>
                  <Input
                    type="time"
                    value={settings.defaultClosingTime}
                    onChange={(e) => setSettings({ ...settings, defaultClosingTime: e.target.value })}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={settings.operatesOnWeekends}
                    onChange={(e) => setSettings({ ...settings, operatesOnWeekends: e.target.checked })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <label className="text-sm font-medium text-gray-700">
                    Operates on Weekends
                  </label>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Notification Settings */}
        {activeTab === 'notifications' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Notification Channels
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-gray-600" />
                    <div>
                      <p className="font-medium">Email Notifications</p>
                      <p className="text-sm text-gray-500">Send notifications via email</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.emailNotificationsEnabled}
                    onChange={(e) =>
                      setSettings({ ...settings, emailNotificationsEnabled: e.target.checked })
                    }
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg opacity-50">
                  <div className="flex items-center gap-3">
                    <Bell className="h-5 w-5 text-gray-600" />
                    <div>
                      <p className="font-medium">SMS Notifications</p>
                      <p className="text-sm text-gray-500">Coming soon</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.smsNotificationsEnabled}
                    disabled
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Email Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Admin Notification Email
                  </label>
                  <Input
                    type="email"
                    value={settings.notificationEmail}
                    onChange={(e) => setSettings({ ...settings, notificationEmail: e.target.value })}
                    placeholder="admin@parkit.com"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Email address to receive system notifications
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Support Email
                  </label>
                  <Input
                    type="email"
                    value={settings.supportEmail}
                    onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                    placeholder="support@parkit.com"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* System Settings */}
        {activeTab === 'system' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Access Control
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div>
                    <p className="font-medium">Allow New Registrations</p>
                    <p className="text-sm text-gray-500">Users can create new accounts</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.allowNewRegistrations}
                    onChange={(e) =>
                      setSettings({ ...settings, allowNewRegistrations: e.target.checked })
                    }
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Max Reservations Per User
                  </label>
                  <Input
                    type="number"
                    value={settings.maxReservationsPerUser}
                    onChange={(e) =>
                      setSettings({ ...settings, maxReservationsPerUser: parseInt(e.target.value) })
                    }
                  />
                </div>

                <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div>
                    <p className="font-medium">Auto-Confirm Reservations</p>
                    <p className="text-sm text-gray-500">Skip manual confirmation</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.autoConfirmReservations}
                    onChange={(e) =>
                      setSettings({ ...settings, autoConfirmReservations: e.target.checked })
                    }
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-orange-600" />
                  Maintenance Mode
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
                  <p className="text-sm text-orange-800">
                    ⚠️ Enabling maintenance mode will prevent users from making new reservations
                  </p>
                </div>

                <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div>
                    <p className="font-medium">Maintenance Mode</p>
                    <p className="text-sm text-gray-500">System under maintenance</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.maintenanceMode}
                    onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* OCR Settings */}
        {activeTab === 'ocr' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Server className="h-5 w-5" />
                  OCR Service Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div>
                    <p className="font-medium">Enable OCR Service</p>
                    <p className="text-sm text-gray-500">Use AI for plate detection</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.ocrEnabled}
                    onChange={(e) => setSettings({ ...settings, ocrEnabled: e.target.checked })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    OCR Service URL
                  </label>
                  <Input
                    type="text"
                    value={settings.ocrServiceUrl}
                    onChange={(e) => setSettings({ ...settings, ocrServiceUrl: e.target.value })}
                    placeholder="http://localhost:5000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    API Key
                  </label>
                  <Input
                    type="password"
                    value={settings.ocrApiKey}
                    onChange={(e) => setSettings({ ...settings, ocrApiKey: e.target.value })}
                    placeholder="Enter OCR API key"
                  />
                </div>

                <Button onClick={handleTestOCRConnection} variant="outline" className="w-full">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Test Connection
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Detection Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Confidence Score
                  </label>
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    max="1"
                    value={settings.minConfidenceScore}
                    onChange={(e) =>
                      setSettings({ ...settings, minConfidenceScore: parseFloat(e.target.value) })
                    }
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Minimum confidence (0.0 - 1.0) to accept plate detection
                  </p>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    💡 Lower confidence = more detections but less accurate. Higher = fewer but more
                    reliable.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Business Info */}
        {activeTab === 'business' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Company Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Name
                  </label>
                  <Input
                    value={settings.companyName}
                    onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Email
                  </label>
                  <Input
                    type="email"
                    value={settings.companyEmail}
                    onChange={(e) => setSettings({ ...settings, companyEmail: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <Input
                    type="tel"
                    value={settings.companyPhone}
                    onChange={(e) => setSettings({ ...settings, companyPhone: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Address
                  </label>
                  <textarea
                    value={settings.companyAddress}
                    onChange={(e) => setSettings({ ...settings, companyAddress: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </CardContent>
            </Card>

            
            <Card>
              <CardHeader>
                <CardTitle>Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-gradient-to-br from-blue-500 to-teal-500 rounded-lg p-6 text-white">
                  <h3 className="text-2xl font-bold mb-4">{settings.companyName}</h3>
                  <div className="space-y-2 text-sm">
                    <p className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      {settings.companyEmail}
                    </p>
                    <p className="flex items-center gap-2">
                      <Bell className="h-4 w-4" />
                      {settings.companyPhone}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      {settings.companyAddress}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
        {/* Visual Settings */}
        {activeTab === 'visual' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Theme Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Theme Mode
                  </label>
                  <select
                    value={settings.theme}
                    onChange={(e) => setSettings({ ...settings, theme: e.target.value as 'light' | 'dark' | 'auto' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                    <option value="auto">Auto (System)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Primary Color
                  </label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={settings.primaryColor}
                      onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                      className="w-20 h-10"
                    />
                    <Input
                      type="text"
                      value={settings.primaryColor}
                      onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                      placeholder="#2563eb"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Accent Color
                  </label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={settings.accentColor}
                      onChange={(e) => setSettings({ ...settings, accentColor: e.target.value })}
                      className="w-20 h-10"
                    />
                    <Input
                      type="text"
                      value={settings.accentColor}
                      onChange={(e) => setSettings({ ...settings, accentColor: e.target.value })}
                      placeholder="#14b8a6"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Language
                  </label>
                  <select
                    value={settings.language}
                    onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="en">English</option>
                    <option value="fr">Français</option>
                    <option value="ar">العربية</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Interface Options
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div>
                    <p className="font-medium">Enable Animations</p>
                    <p className="text-sm text-gray-500">Smooth transitions and effects</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.enableAnimations}
                    onChange={(e) => setSettings({ ...settings, enableAnimations: e.target.checked })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div>
                    <p className="font-medium">Compact Mode</p>
                    <p className="text-sm text-gray-500">Reduce spacing for more content</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.compactMode}
                    onChange={(e) => setSettings({ ...settings, compactMode: e.target.checked })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div>
                    <p className="font-medium">Show Welcome Banner</p>
                    <p className="text-sm text-gray-500">Display banner on dashboard</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.showWelcomeBanner}
                    onChange={(e) => setSettings({ ...settings, showWelcomeBanner: e.target.checked })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div className="bg-gradient-to-br from-gray-900 to-gray-700 rounded-lg p-6 text-white">
                  <h3 className="text-lg font-bold mb-2">Theme Preview</h3>
                  <div className="flex gap-2 mt-4">
                    <div 
                      className="w-12 h-12 rounded-lg border-2 border-white shadow-lg"
                      style={{ backgroundColor: settings.primaryColor }}
                    />
                    <div 
                      className="w-12 h-12 rounded-lg border-2 border-white shadow-lg"
                      style={{ backgroundColor: settings.accentColor }}
                    />
                  </div>
                  <p className="text-xs mt-3 text-gray-300">
                    Colors will be applied system-wide
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AdminSettings;