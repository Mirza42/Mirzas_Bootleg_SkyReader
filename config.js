// Configuration file for Mirza's Bootleg SkyReader
const CONFIG = {
    // OpenWeatherMap API Configuration
    WEATHER_API: {
        BASE_URL: 'https://api.openweathermap.org/data/2.5',
        API_KEY: '0f51efebc21bad1f5ed664df03e23cd3', // Replace with your actual API key
        DEFAULT_UNITS: 'metric', // 'metric' for Celsius, 'imperial' for Fahrenheit
        DEFAULT_LANGUAGE: 'en'
    },
    
    // Default location if geolocation fails
    DEFAULT_LOCATION: {
        city: 'New York',
        country: 'US',
        lat: 40.7128,
        lon: -74.0060
    },
    
    // Chart configuration
    CHART_CONFIG: {
        TEMPERATURE_COLOR: '#74b9ff',
        HUMIDITY_COLOR: '#00cec9',
        PRESSURE_COLOR: '#fdcb6e',
        WIND_COLOR: '#a29bfe'
    },
    
    // App settings
    SETTINGS: {
        AUTO_REFRESH_INTERVAL: 10 * 60 * 1000, // 10 minutes
        CACHE_DURATION: 5 * 60 * 1000, // 5 minutes
        MAX_FORECAST_DAYS: 5,
        ENABLE_GEOLOCATION: true,
        ENABLE_NOTIFICATIONS: true
    },
    
    // UV Index descriptions
    UV_DESCRIPTIONS: {
        0: { text: 'Low', color: '#00e676' },
        3: { text: 'Moderate', color: '#ffeb3b' },
        6: { text: 'High', color: '#ff9800' },
        8: { text: 'Very High', color: '#f44336' },
        11: { text: 'Extreme', color: '#9c27b0' }
    }
};

// API endpoints
CONFIG.ENDPOINTS = {
    CURRENT_WEATHER: `${CONFIG.WEATHER_API.BASE_URL}/weather`,
    FORECAST: `${CONFIG.WEATHER_API.BASE_URL}/forecast`,
    ONE_CALL: `${CONFIG.WEATHER_API.BASE_URL}/onecall`,
    GEOCODING: `https://api.openweathermap.org/geo/1.0/direct`
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}