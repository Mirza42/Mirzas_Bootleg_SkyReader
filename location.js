// Location services module for Mirza's Bootleg SkyReader
class LocationService {
    constructor() {
        this.currentPosition = null;
        this.watchId = null;
    }

    // Get user's current position
    async getCurrentPosition() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation is not supported by this browser'));
                return;
            }

            const options = {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 300000 // 5 minutes
            };

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.currentPosition = {
                        lat: position.coords.latitude,
                        lon: position.coords.longitude,
                        accuracy: position.coords.accuracy,
                        timestamp: Date.now()
                    };
                    resolve(this.currentPosition);
                },
                (error) => {
                    let errorMessage = 'Unable to get your location. ';
                    
                    switch(error.code) {
                        case error.PERMISSION_DENIED:
                            errorMessage += 'Location access denied by user.';
                            break;
                        case error.POSITION_UNAVAILABLE:
                            errorMessage += 'Location information is unavailable.';
                            break;
                        case error.TIMEOUT:
                            errorMessage += 'Location request timed out.';
                            break;
                        default:
                            errorMessage += 'An unknown error occurred.';
                            break;
                    }
                    
                    reject(new Error(errorMessage));
                },
                options
            );
        });
    }

    // Watch user's position for changes
    watchPosition(callback, errorCallback) {
        if (!navigator.geolocation) {
            errorCallback?.(new Error('Geolocation is not supported'));
            return null;
        }

        const options = {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 60000 // 1 minute
        };

        this.watchId = navigator.geolocation.watchPosition(
            (position) => {
                this.currentPosition = {
                    lat: position.coords.latitude,
                    lon: position.coords.longitude,
                    accuracy: position.coords.accuracy,
                    timestamp: Date.now()
                };
                callback(this.currentPosition);
            },
            (error) => {
                errorCallback?.(error);
            },
            options
        );

        return this.watchId;
    }

    // Stop watching position
    stopWatching() {
        if (this.watchId !== null) {
            navigator.geolocation.clearWatch(this.watchId);
            this.watchId = null;
        }
    }

    // Get location from IP address (fallback method)
    async getLocationFromIP() {
        try {
            const response = await fetch('https://ipapi.co/json/');
            const data = await response.json();
            
            if (data.latitude && data.longitude) {
                return {
                    lat: data.latitude,
                    lon: data.longitude,
                    city: data.city,
                    country: data.country_name,
                    source: 'ip'
                };
            }
        } catch (error) {
            console.warn('IP geolocation failed:', error);
        }
        
        // Return default location if IP geolocation fails
        return {
            lat: CONFIG.DEFAULT_LOCATION.lat,
            lon: CONFIG.DEFAULT_LOCATION.lon,
            city: CONFIG.DEFAULT_LOCATION.city,
            country: CONFIG.DEFAULT_LOCATION.country,
            source: 'default'
        };
    }

    // Geocode city name to coordinates
    async geocodeCity(cityName) {
        try {
            const url = new URL(CONFIG.ENDPOINTS.GEOCODING);
            url.searchParams.append('q', cityName);
            url.searchParams.append('limit', '5');
            url.searchParams.append('appid', CONFIG.WEATHER_API.API_KEY);

            const response = await fetch(url.toString());
            
            if (!response.ok) {
                throw new Error(`Geocoding failed: ${response.status}`);
            }

            const data = await response.json();
            
            if (data.length === 0) {
                throw new Error(`City "${cityName}" not found`);
            }

            // Return the first result
            return {
                lat: data[0].lat,
                lon: data[0].lon,
                city: data[0].name,
                country: data[0].country,
                state: data[0].state,
                source: 'geocoding'
            };
        } catch (error) {
            console.error('Geocoding error:', error);
            throw error;
        }
    }

    // Reverse geocode coordinates to location name
    async reverseGeocode(lat, lon) {
        try {
            const url = new URL(CONFIG.ENDPOINTS.GEOCODING);
            url.searchParams.append('lat', lat.toString());
            url.searchParams.append('lon', lon.toString());
            url.searchParams.append('limit', '1');
            url.searchParams.append('appid', CONFIG.WEATHER_API.API_KEY);

            const response = await fetch(url.toString());
            
            if (!response.ok) {
                throw new Error(`Reverse geocoding failed: ${response.status}`);
            }

            const data = await response.json();
            
            if (data.length === 0) {
                return {
                    city: 'Unknown Location',
                    country: '',
                    state: ''
                };
            }

            return {
                city: data[0].name,
                country: data[0].country,
                state: data[0].state || '',
                source: 'reverse_geocoding'
            };
        } catch (error) {
            console.error('Reverse geocoding error:', error);
            return {
                city: 'Unknown Location',
                country: '',
                state: ''
            };
        }
    }

    // Calculate distance between two coordinates (Haversine formula)
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth's radius in kilometers
        const dLat = this.toRadians(lat2 - lat1);
        const dLon = this.toRadians(lon2 - lon1);
        const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c; // Distance in kilometers
    }

    // Convert degrees to radians
    toRadians(degrees) {
        return degrees * (Math.PI / 180);
    }

    // Check if location permissions are granted
    async checkLocationPermission() {
        if (!navigator.permissions) {
            return 'unsupported';
        }

        try {
            const result = await navigator.permissions.query({ name: 'geolocation' });
            return result.state; // 'granted', 'denied', or 'prompt'
        } catch (error) {
            console.warn('Permission check failed:', error);
            return 'unknown';
        }
    }

    // Request location permission
    async requestLocationPermission() {
        try {
            const position = await this.getCurrentPosition();
            return { granted: true, position };
        } catch (error) {
            return { granted: false, error: error.message };
        }
    }
}

// Initialize the location service
const locationService = new LocationService();