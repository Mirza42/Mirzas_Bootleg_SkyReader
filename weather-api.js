// Weather API module for Mirza's Bootleg SkyReader
class WeatherAPI {
    constructor() {
        this.cache = new Map();
        this.apiKey = CONFIG.WEATHER_API.API_KEY;
        this.baseUrl = CONFIG.WEATHER_API.BASE_URL;
    }

    // Check if data is cached and still valid
    isCacheValid(key) {
        if (!this.cache.has(key)) return false;
        const cached = this.cache.get(key);
        return Date.now() - cached.timestamp < CONFIG.SETTINGS.CACHE_DURATION;
    }

    // Cache data with timestamp
    setCacheData(key, data) {
        this.cache.set(key, {
            data: data,
            timestamp: Date.now()
        });
    }

    // Get cached data
    getCacheData(key) {
        return this.cache.get(key)?.data;
    }

    // Build API URL with parameters
    buildUrl(endpoint, params = {}) {
        const url = new URL(endpoint);
        params.appid = this.apiKey;
        params.units = params.units || CONFIG.WEATHER_API.DEFAULT_UNITS;
        
        Object.keys(params).forEach(key => {
            url.searchParams.append(key, params[key]);
        });
        
        return url.toString();
    }

    // Generic API request method
    async makeRequest(url) {
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Weather API Error: ${response.status} - ${response.statusText}`);
            }
            return await response.json();
        } catch (error) {
            console.error('API Request failed:', error);
            throw error;
        }
    }

    // Get current weather by coordinates
    async getCurrentWeatherByCoords(lat, lon) {
        const cacheKey = `current_${lat}_${lon}`;
        
        if (this.isCacheValid(cacheKey)) {
            return this.getCacheData(cacheKey);
        }

        const url = this.buildUrl(`${this.baseUrl}/weather`, {
            lat: lat,
            lon: lon
        });

        const data = await this.makeRequest(url);
        this.setCacheData(cacheKey, data);
        return data;
    }

    // Get current weather by city name
    async getCurrentWeatherByCity(cityName) {
        const cacheKey = `current_city_${cityName}`;
        
        if (this.isCacheValid(cacheKey)) {
            return this.getCacheData(cacheKey);
        }

        const url = this.buildUrl(`${this.baseUrl}/weather`, {
            q: cityName
        });

        const data = await this.makeRequest(url);
        this.setCacheData(cacheKey, data);
        return data;
    }

    // Get 5-day forecast by coordinates
    async getForecastByCoords(lat, lon) {
        const cacheKey = `forecast_${lat}_${lon}`;
        
        if (this.isCacheValid(cacheKey)) {
            return this.getCacheData(cacheKey);
        }

        const url = this.buildUrl(`${this.baseUrl}/forecast`, {
            lat: lat,
            lon: lon
        });

        const data = await this.makeRequest(url);
        this.setCacheData(cacheKey, data);
        return data;
    }

    // Get 5-day forecast by city name
    async getForecastByCity(cityName) {
        const cacheKey = `forecast_city_${cityName}`;
        
        if (this.isCacheValid(cacheKey)) {
            return this.getCacheData(cacheKey);
        }

        const url = this.buildUrl(`${this.baseUrl}/forecast`, {
            q: cityName
        });

        const data = await this.makeRequest(url);
        this.setCacheData(cacheKey, data);
        return data;
    }

    // Get weather icon URL
    getWeatherIconUrl(iconCode, size = '2x') {
        return `https://openweathermap.org/img/wn/${iconCode}@${size}.png`;
    }

    // Process forecast data to get daily summaries
    processForecastData(forecastData) {
        const dailyForecasts = {};
        
        forecastData.list.forEach(item => {
            const date = new Date(item.dt * 1000).toDateString();
            
            if (!dailyForecasts[date]) {
                dailyForecasts[date] = {
                    date: date,
                    temps: [],
                    conditions: [],
                    humidity: [],
                    wind: [],
                    icon: item.weather[0].icon
                };
            }
            
            dailyForecasts[date].temps.push(item.main.temp);
            dailyForecasts[date].conditions.push(item.weather[0].description);
            dailyForecasts[date].humidity.push(item.main.humidity);
            dailyForecasts[date].wind.push(item.wind.speed);
        });

        // Calculate averages and get most common condition
        return Object.values(dailyForecasts).slice(0, 5).map(day => ({
            date: day.date,
            maxTemp: Math.round(Math.max(...day.temps)),
            minTemp: Math.round(Math.min(...day.temps)),
            avgTemp: Math.round(day.temps.reduce((a, b) => a + b, 0) / day.temps.length),
            condition: this.getMostFrequent(day.conditions),
            icon: day.icon,
            humidity: Math.round(day.humidity.reduce((a, b) => a + b, 0) / day.humidity.length),
            windSpeed: Math.round(day.wind.reduce((a, b) => a + b, 0) / day.wind.length)
        }));
    }

    // Helper function to get most frequent item in array
    getMostFrequent(arr) {
        return arr.sort((a, b) =>
            arr.filter(v => v === a).length - arr.filter(v => v === b).length
        ).pop();
    }

    // Convert temperature between Celsius and Fahrenheit
    convertTemperature(temp, fromUnit, toUnit) {
        if (fromUnit === toUnit) return temp;
        
        if (fromUnit === 'celsius' && toUnit === 'fahrenheit') {
            return (temp * 9/5) + 32;
        } else if (fromUnit === 'fahrenheit' && toUnit === 'celsius') {
            return (temp - 32) * 5/9;
        }
        
        return temp;
    }

    // Get UV Index (simplified calculation based on weather conditions)
    calculateUVIndex(weather) {
        // This is a simplified calculation - in a real app, you'd use UV Index API
        const cloudiness = weather.clouds?.all || 0;
        const baseUV = 7; // Assume moderate UV
        const uvReduction = (cloudiness / 100) * 5;
        return Math.max(0, Math.round(baseUV - uvReduction));
    }
}

// Initialize the weather API
const weatherAPI = new WeatherAPI();