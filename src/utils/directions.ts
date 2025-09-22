// utils/directions.ts

export interface DirectionService {
  name: string;
  getUrl: (fromLat: number, fromLng: number, toLat: number, toLng: number) => string;
  icon?: string;
}

export const directionServices: DirectionService[] = [
  {
    name: 'Google Maps',
    getUrl: (fromLat, fromLng, toLat, toLng) => 
      `https://www.google.com/maps/dir/${fromLat},${fromLng}/${toLat},${toLng}`,
    icon: '🗺️'
  },
  {
    name: 'Apple Maps',
    getUrl: (fromLat, fromLng, toLat, toLng) => 
      `http://maps.apple.com/?saddr=${fromLat},${fromLng}&daddr=${toLat},${toLng}&dirflg=d`,
    icon: '🍎'
  },
  {
    name: 'Waze',
    getUrl: (fromLat, fromLng, toLat, toLng) => 
      `https://waze.com/ul?ll=${toLat}%2C${toLng}&navigate=yes`,
    icon: '🚗'
  },
  {
    name: 'OpenStreetMap',
    getUrl: (fromLat, fromLng, toLat, toLng) => 
      `https://www.openstreetmap.org/directions?from=${fromLat}%2C${fromLng}&to=${toLat}%2C${toLng}&route=foot`,
    icon: '🗺️'
  }
];

export const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export const formatDistance = (distance: number): string => {
  if (distance < 1) {
    return `${Math.round(distance * 1000)}m`;
  }
  return `${distance.toFixed(1)}km`;
};

export const getEstimatedTravelTime = (distance: number, mode: 'walking' | 'driving' = 'driving'): string => {
  const avgSpeed = mode === 'walking' ? 5 : 40; // km/h
  const timeInHours = distance / avgSpeed;
  const minutes = Math.round(timeInHours * 60);
  
  if (minutes < 60) {
    return `${minutes} min`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
};