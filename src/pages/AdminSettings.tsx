import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Settings, 
  Palette, 
  Monitor, 
  Volume2,
  Bell,
  Eye,
  Zap,
  Moon,
  Sun,
  Laptop,
  Layout,
  Grid,
  List,
  Type,
  Save,
  RotateCcw,
  Check,
  X
} from 'lucide-react';

const UserPreferences = () => {
  // Load preferences from localStorage or use defaults
  const loadPreferences = () => {
    const saved = localStorage.getItem('userPreferences');
    return saved ? JSON.parse(saved) : {
      // Appearance
      theme: 'system',
      accentColor: '#3b82f6',
      fontSize: 'medium',
      fontFamily: 'default',
      reduceMotion: false,
      highContrast: false,
      
      // Layout
      sidebarCollapsed: false,
      cardView: 'grid',
      compactView: false,
      showAvatars: true,
      
      // Notifications
      soundEnabled: true,
      notificationVolume: 70,
      desktopNotifications: true,
      emailDigest: 'daily',
      
      // Behavior
      autoSave: true,
      confirmDelete: true,
      keyboardShortcuts: true,
      developerMode: false,
      
      // Data & Privacy
      analytics: true,
      crashReports: true,
      shareData: false,
    };
  };

  const [preferences, setPreferences] = useState(loadPreferences());
  const [activeTab, setActiveTab] = useState('appearance');
  const [showSaved, setShowSaved] = useState(false);

  // Save preferences to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('userPreferences', JSON.stringify(preferences));
    applyPreferences(preferences);
  }, [preferences]);

  const applyPreferences = (prefs) => {
    const root = document.documentElement;

    // Apply theme
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
    } else if (prefs.theme === 'light') {
      root.classList.remove('dark');
    } else {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', isDark);
    }

    // Apply accent color
    root.style.setProperty('--accent-color', prefs.accentColor);

    // Apply font size
    const fontSizes = { small: '14px', medium: '16px', large: '18px' };
    root.style.setProperty('--base-font-size', fontSizes[prefs.fontSize]);

    // Apply font family
    const fonts = {
      default: 'system-ui, -apple-system, sans-serif',
      mono: 'Monaco, Consolas, monospace',
      serif: 'Georgia, serif'
    };
    root.style.setProperty('--font-family', fonts[prefs.fontFamily]);

    // Apply motion preference
    if (prefs.reduceMotion) {
      root.style.setProperty('--transition-speed', '0s');
    } else {
      root.style.setProperty('--transition-speed', '0.2s');
    }

    // Apply high contrast
    root.classList.toggle('high-contrast', prefs.highContrast);
  };

  const handleSave = () => {
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 2000);
  };

  const handleReset = () => {
    if (confirm('Reset all preferences to default?')) {
      localStorage.removeItem('userPreferences');
      setPreferences(loadPreferences());
    }
  };

  const updatePref = (key, value) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
  };

  const accentColors = [
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Purple', value: '#a855f7' },
    { name: 'Pink', value: '#ec4899' },
    { name: 'Green', value: '#10b981' },
    { name: 'Orange', value: '#f97316' },
    { name: 'Red', value: '#ef4444' },
  ];

  const tabs = [
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'layout', label: 'Layout', icon: Layout },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'behavior', label: 'Behavior', icon: Zap },
    { id: 'privacy', label: 'Privacy', icon: Eye },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Settings className="h-8 w-8" />
              User Preferences
            </h1>
            <p className="text-gray-600 mt-1">
              Customize your experience. Changes save automatically.
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={handleReset} 
              variant="outline"
              className="flex items-center gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
            <Button 
              onClick={handleSave}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
            >
              {showSaved ? (
                <>
                  <Check className="h-4 w-4" />
                  Saved!
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-2 border-b border-gray-200 bg-white rounded-t-lg px-4">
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

        {/* Appearance Tab */}
        {activeTab === 'appearance' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Monitor className="h-5 w-5" />
                  Theme
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: 'light', label: 'Light', icon: Sun },
                    { value: 'dark', label: 'Dark', icon: Moon },
                    { value: 'system', label: 'System', icon: Laptop }
                  ].map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      onClick={() => updatePref('theme', value)}
                      className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${
                        preferences.theme === value
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Icon className="h-6 w-6" />
                      <span className="text-sm font-medium">{label}</span>
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Accent Color
                  </label>
                  <div className="grid grid-cols-6 gap-3">
                    {accentColors.map((color) => (
                      <button
                        key={color.value}
                        onClick={() => updatePref('accentColor', color.value)}
                        className={`h-12 rounded-lg border-2 transition-all ${
                          preferences.accentColor === color.value
                            ? 'border-gray-900 scale-110'
                            : 'border-gray-200 hover:scale-105'
                        }`}
                        style={{ backgroundColor: color.value }}
                        title={color.name}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">High Contrast</p>
                    <p className="text-sm text-gray-500">Better visibility</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.highContrast}
                    onChange={(e) => updatePref('highContrast', e.target.checked)}
                    className="w-5 h-5 rounded border-gray-300"
                  />
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">Reduce Motion</p>
                    <p className="text-sm text-gray-500">Minimize animations</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.reduceMotion}
                    onChange={(e) => updatePref('reduceMotion', e.target.checked)}
                    className="w-5 h-5 rounded border-gray-300"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Type className="h-5 w-5" />
                  Typography
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Font Size
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {['small', 'medium', 'large'].map((size) => (
                      <button
                        key={size}
                        onClick={() => updatePref('fontSize', size)}
                        className={`p-3 border-2 rounded-lg capitalize transition-all ${
                          preferences.fontSize === size
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Font Family
                  </label>
                  <select
                    value={preferences.fontFamily}
                    onChange={(e) => updatePref('fontFamily', e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value="default">Default (Sans-serif)</option>
                    <option value="mono">Monospace</option>
                    <option value="serif">Serif</option>
                  </select>
                </div>

                <div className="bg-gray-100 rounded-lg p-6 mt-4">
                  <p className="text-lg font-semibold mb-2">Preview Text</p>
                  <p className="text-base">
                    The quick brown fox jumps over the lazy dog. 0123456789
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Layout Tab */}
        {activeTab === 'layout' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Layout className="h-5 w-5" />
                  View Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Card Layout
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => updatePref('cardView', 'grid')}
                      className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 ${
                        preferences.cardView === 'grid'
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200'
                      }`}
                    >
                      <Grid className="h-6 w-6" />
                      <span className="text-sm">Grid</span>
                    </button>
                    <button
                      onClick={() => updatePref('cardView', 'list')}
                      className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 ${
                        preferences.cardView === 'list'
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200'
                      }`}
                    >
                      <List className="h-6 w-6" />
                      <span className="text-sm">List</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">Compact View</p>
                    <p className="text-sm text-gray-500">Reduce spacing</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.compactView}
                    onChange={(e) => updatePref('compactView', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">Collapsed Sidebar</p>
                    <p className="text-sm text-gray-500">Show icons only</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.sidebarCollapsed}
                    onChange={(e) => updatePref('sidebarCollapsed', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">Show Avatars</p>
                    <p className="text-sm text-gray-500">User profile pictures</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.showAvatars}
                    onChange={(e) => updatePref('showAvatars', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Layout Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border-2 rounded-lg p-4 bg-gray-50">
                  <div className="flex gap-3 mb-4">
                    <div className={`bg-gray-300 rounded ${preferences.sidebarCollapsed ? 'w-12' : 'w-24'} h-32`}>
                      <div className="p-2 space-y-2">
                        <div className="bg-gray-400 h-3 rounded"></div>
                        {!preferences.sidebarCollapsed && (
                          <>
                            <div className="bg-gray-400 h-3 rounded"></div>
                            <div className="bg-gray-400 h-3 rounded"></div>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className={`grid ${preferences.cardView === 'grid' ? 'grid-cols-2' : 'grid-cols-1'} gap-2`}>
                        {[1, 2, 3, 4].map(i => (
                          <div 
                            key={i} 
                            className={`bg-white border rounded ${preferences.compactView ? 'p-2' : 'p-3'}`}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              {preferences.showAvatars && (
                                <div className="w-6 h-6 bg-blue-300 rounded-full"></div>
                              )}
                              <div className="bg-gray-300 h-2 flex-1 rounded"></div>
                            </div>
                            <div className="bg-gray-200 h-2 rounded"></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Notification Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">Sound Effects</p>
                    <p className="text-sm text-gray-500">Play sounds for notifications</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.soundEnabled}
                    onChange={(e) => updatePref('soundEnabled', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </div>

                {preferences.soundEnabled && (
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <Volume2 className="h-4 w-4" />
                      Volume: {preferences.notificationVolume}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={preferences.notificationVolume}
                      onChange={(e) => updatePref('notificationVolume', parseInt(e.target.value))}
                      className="w-full"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">Desktop Notifications</p>
                    <p className="text-sm text-gray-500">Show browser notifications</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.desktopNotifications}
                    onChange={(e) => updatePref('desktopNotifications', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Digest
                  </label>
                  <select
                    value={preferences.emailDigest}
                    onChange={(e) => updatePref('emailDigest', e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value="instant">Instant</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="never">Never</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Test Notification</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={() => {
                    if (preferences.soundEnabled) {
                      new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFA==').play();
                    }
                    if (preferences.desktopNotifications && Notification.permission === 'granted') {
                      new Notification('Test Notification', {
                        body: 'This is how notifications will appear',
                        icon: '/icon.png'
                      });
                    }
                  }}
                  className="w-full"
                >
                  Send Test Notification
                </Button>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    💡 Browser notifications require permission. Click the button above to test.
                  </p>
                </div>

                <div className="bg-gray-100 rounded-lg p-4 space-y-2">
                  <p className="text-sm font-medium">Current Settings:</p>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>• Sound: {preferences.soundEnabled ? 'Enabled' : 'Disabled'}</p>
                    <p>• Volume: {preferences.notificationVolume}%</p>
                    <p>• Desktop: {preferences.desktopNotifications ? 'Enabled' : 'Disabled'}</p>
                    <p>• Email: {preferences.emailDigest}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Behavior Tab */}
        {activeTab === 'behavior' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Application Behavior
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">Auto-save</p>
                    <p className="text-sm text-gray-500">Save changes automatically</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.autoSave}
                    onChange={(e) => updatePref('autoSave', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">Confirm Delete</p>
                    <p className="text-sm text-gray-500">Ask before deleting items</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.confirmDelete}
                    onChange={(e) => updatePref('confirmDelete', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">Keyboard Shortcuts</p>
                    <p className="text-sm text-gray-500">Enable hotkeys</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.keyboardShortcuts}
                    onChange={(e) => updatePref('keyboardShortcuts', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg bg-yellow-50 border-yellow-200">
                  <div>
                    <p className="font-medium">Developer Mode</p>
                    <p className="text-sm text-gray-500">Show debug info</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.developerMode}
                    onChange={(e) => updatePref('developerMode', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Keyboard Shortcuts</CardTitle>
              </CardHeader>
              <CardContent>
                {preferences.keyboardShortcuts ? (
                  <div className="space-y-3">
                    {[
                      { key: 'Ctrl + S', action: 'Save' },
                      { key: 'Ctrl + K', action: 'Search' },
                      { key: 'Ctrl + B', action: 'Toggle Sidebar' },
                      { key: 'Ctrl + /', action: 'Show Shortcuts' },
                      { key: 'Esc', action: 'Close Dialog' },
                    ].map((shortcut, i) => (
                      <div key={i} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm text-gray-600">{shortcut.action}</span>
                        <kbd className="px-2 py-1 bg-white border border-gray-300 rounded text-xs font-mono">
                          {shortcut.key}
                        </kbd>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>Keyboard shortcuts are disabled</p>
                    <p className="text-sm mt-2">Enable them to see available shortcuts</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Privacy Tab */}
        {activeTab === 'privacy' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Data & Privacy
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">Analytics</p>
                    <p className="text-sm text-gray-500">Help improve the app</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.analytics}
                    onChange={(e) => updatePref('analytics', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">Crash Reports</p>
                    <p className="text-sm text-gray-500">Send error reports</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.crashReports}
                    onChange={(e) => updatePref('crashReports', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">Share Usage Data</p>
                    <p className="text-sm text-gray-500">Share with third parties</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.shareData}
                    onChange={(e) => updatePref('shareData', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </div>

                <div className="bg-gray-50 border rounded-lg p-4 mt-4">
                  <p className="text-sm font-medium mb-2">Your Privacy Matters</p>
                  <p className="text-xs text-gray-600">
                    We respect your privacy. All settings are stored locally on your device. 
                    You can change these preferences at any time.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Data Storage</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm font-medium text-blue-900 mb-2">Local Storage Info</p>
                  <div className="text-xs text-blue-800 space-y-1">
                    <p>• Preferences: Stored in browser</p>
                    <p>• Cache: {(JSON.stringify(preferences).length / 1024).toFixed(2)} KB</p>
                    <p>• Last Updated: {new Date().toLocaleString()}</p>
                  </div>
                </div>

                <Button 
                  onClick={() => {
                    if (confirm('Clear all cached data? Your preferences will be reset.')) {
                      localStorage.clear();
                      window.location.reload();
                    }
                  }}
                  variant="outline"
                  className="w-full text-red-600 border-red-300 hover:bg-red-50"
                >
                  <X className="h-4 w-4 mr-2" />
                  Clear All Data
                </Button>

                <Button 
                  onClick={() => {
                    const dataStr = JSON.stringify(preferences, null, 2);
                    const dataBlob = new Blob([dataStr], { type: 'application/json' });
                    const url = URL.createObjectURL(dataBlob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = 'preferences.json';
                    link.click();
                  }}
                  variant="outline"
                  className="w-full"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Export Preferences
                </Button>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-sm font-medium text-green-900 mb-2">✓ Privacy Protected</p>
                  <p className="text-xs text-green-800">
                    All your preferences are stored locally. Nothing is sent to our servers.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Info Card */}
        <Card className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <Settings className="h-8 w-8 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-lg font-semibold mb-2">About These Settings</h3>
                <p className="text-sm text-blue-50 mb-4">
                  These preferences are stored locally in your browser and apply instantly. 
                  They don't require a backend connection and persist across sessions.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="font-semibold">Auto-Save</p>
                    <p className="text-blue-100 text-xs">Changes save instantly</p>
                  </div>
                  <div>
                    <p className="font-semibold">Local Storage</p>
                    <p className="text-blue-100 text-xs">Stored in browser</p>
                  </div>
                  <div>
                    <p className="font-semibold">No Backend</p>
                    <p className="text-blue-100 text-xs">Works offline</p>
                  </div>
                  <div>
                    <p className="font-semibold">Private</p>
                    <p className="text-blue-100 text-xs">Nothing shared</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Developer Info (only shown if developer mode is on) */}
        {preferences.developerMode && (
          <Card className="border-yellow-300 bg-yellow-50">
            <CardHeader>
              <CardTitle className="text-yellow-900 flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Developer Mode Active
              </CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-xs bg-white p-4 rounded border overflow-auto max-h-96">
                {JSON.stringify(preferences, null, 2)}
              </pre>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default UserPreferences;