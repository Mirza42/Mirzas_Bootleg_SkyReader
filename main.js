// Main application file for Mirza's Bootleg SkyReader
class SkyReader {
    constructor() {
        this.currentUnit = 'celsius';
        this.currentWeatherData = null;
        this.forecastData = null;
        this.currentCity = 'kansas-city';
        this.currentTab = 'overview';
        this.charts = {};
        this.isLoading = false;
        
        // Predefined cities
        this.cities = {
            'kansas-city': { name: 'Kansas City', lat: 39.0997, lon: -94.5786, country: 'US' },
            'dhaka': { name: 'Dhaka', lat: 23.8103, lon: 90.4125, country: 'BD' },
            'new-york': { name: 'New York', lat: 40.7128, lon: -74.0060, country: 'US' },
            'caracas': { name: 'Caracas', lat: 10.4806, lon: -66.9036, country: 'VE' },
            'bali': { name: 'Bali', lat: -8.3405, lon: 115.0920, country: 'ID' }
        };
        
        this.initializeApp();
    }

    async initializeApp() {
        this.bindEventListeners();
        this.showLoading(true);
        
        try {
            // Load weather for default city (Kansas City)
            await this.loadWeatherForCity('kansas-city');
        } catch (error) {
            this.showError('Failed to load weather data. Please try again.');
        }
        
        this.setupAutoRefresh();
    }

    bindEventListeners() {
        // City selector buttons
        document.querySelectorAll('.city-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const cityId = e.currentTarget.getAttribute('data-city');
                this.selectCity(cityId);
            });
        });

        // Tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabId = e.currentTarget.getAttribute('data-tab');
                this.switchTab(tabId);
            });
        });

        // Temperature unit toggles
        const celsiusBtn = document.getElementById('celsiusBtn');
        const fahrenheitBtn = document.getElementById('fahrenheitBtn');
        
        if (celsiusBtn) {
            celsiusBtn.addEventListener('click', () => this.setTemperatureUnit('celsius'));
        }
        
        if (fahrenheitBtn) {
            fahrenheitBtn.addEventListener('click', () => this.setTemperatureUnit('fahrenheit'));
        }

        // Dew point unit toggles
        const dewCelsiusBtn = document.getElementById('dewCelsiusBtn');
        const dewFahrenheitBtn = document.getElementById('dewFahrenheitBtn');
        
        if (dewCelsiusBtn) {
            dewCelsiusBtn.addEventListener('click', () => this.setDewPointUnit('celsius'));
        }
        
        if (dewFahrenheitBtn) {
            dewFahrenheitBtn.addEventListener('click', () => this.setDewPointUnit('fahrenheit'));
        }
    }

    async selectCity(cityId) {
        if (cityId === this.currentCity) return;
        
        this.currentCity = cityId;
        
        // Update active city button
        document.querySelectorAll('.city-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-city="${cityId}"]`).classList.add('active');
        
        // Load weather for selected city
        await this.loadWeatherForCity(cityId);
    }

    switchTab(tabId) {
        if (tabId === this.currentTab) return;
        
        this.currentTab = tabId;
        
        // Update active tab button
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
        
        // Show/hide tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabId}-tab`).classList.add('active');
        
        // Load tab-specific data
        this.loadTabData(tabId);
    }

    async loadWeatherForCity(cityId) {
        const city = this.cities[cityId];
        if (!city) return;
        
        try {
            this.showLoading(true);
            
            // Load current weather and forecast simultaneously
            const [currentWeather, forecast] = await Promise.all([
                weatherAPI.getCurrentWeatherByCoords(city.lat, city.lon),
                weatherAPI.getForecastByCoords(city.lat, city.lon)
            ]);

            this.currentWeatherData = currentWeather;
            this.forecastData = forecast;
            
            await this.displayWeatherData();
            this.showLoading(false);
            
        } catch (error) {
            console.error('Weather loading error:', error);
            this.showError('Failed to load weather data. Please try again.');
        }
    }

    async displayWeatherData() {
        if (!this.currentWeatherData) return;

        // Update overview tab (always update this)
        this.updateOverviewTab();
        
        // Update current active tab
        this.loadTabData(this.currentTab);
        
        // Update last updated time
        this.updateLastUpdatedTime();
        
        // Show the dashboard
        document.getElementById('dashboard').style.display = 'block';
    }

    updateOverviewTab() {
        const weather = this.currentWeatherData;
        
        // Location and time
        const locationElement = document.getElementById('currentLocation');
        const timeElement = document.getElementById('currentTime');
        
        if (locationElement) {
            locationElement.textContent = `${weather.name}, ${weather.sys.country}`;
        }
        
        if (timeElement) {
            timeElement.textContent = new Date().toLocaleString();
        }

        // Weather icon and description
        const iconElement = document.getElementById('weatherIcon');
        const descriptionElement = document.getElementById('weatherDescription');
        
        if (iconElement) {
            iconElement.src = weatherAPI.getWeatherIconUrl(weather.weather[0].icon);
            iconElement.alt = weather.weather[0].description;
        }
        
        if (descriptionElement) {
            descriptionElement.textContent = weather.weather[0].description.charAt(0).toUpperCase() + 
                                           weather.weather[0].description.slice(1);
        }

        // Temperature
        this.updateTemperatureDisplay(weather.main.temp);
        
        // Weather details
        this.updateWeatherDetails();
        
        // Forecast in overview
        this.updateForecastDisplay();
    }

    loadTabData(tabId) {
        switch(tabId) {
            case 'overview':
                // Already updated in updateOverviewTab
                break;
            case 'forecast':
                this.updateForecastTab();
                break;
            case 'details':
                this.updateDetailsTab();
                break;
            case 'air-quality':
                this.updateAirQualityTab();
                break;
            case 'dew-point':
                this.updateDewPointTab();
                break;
        }
    }

    updateForecastTab() {
        if (!this.forecastData) return;

        // Extended 5-day forecast
        const extendedForecast = document.getElementById('extendedForecast');
        if (extendedForecast) {
            const processedForecast = weatherAPI.processForecastData(this.forecastData);
            
            extendedForecast.innerHTML = processedForecast.map(day => `
                <div class="forecast-item">
                    <h4>${this.formatForecastDate(day.date)}</h4>
                    <img src="${weatherAPI.getWeatherIconUrl(day.icon)}" alt="${day.condition}">
                    <p class="forecast-temp">
                        <span class="high">${this.convertTempForDisplay(day.maxTemp)}°</span>
                        <span class="low">${this.convertTempForDisplay(day.minTemp)}°</span>
                    </p>
                    <p class="forecast-condition">${day.condition}</p>
                    <div class="forecast-details">
                        <small>Humidity: ${day.humidity}%</small>
                        <small>Wind: ${day.windSpeed} km/h</small>
                    </div>
                </div>
            `).join('');
        }

        // 24-hour forecast
        this.updateHourlyForecast();
    }

    updateHourlyForecast() {
        const hourlyContainer = document.getElementById('hourlyContainer');
        if (!hourlyContainer || !this.forecastData) return;

        // Take first 8 items for 24-hour forecast (3-hour intervals)
        const hourlyData = this.forecastData.list.slice(0, 8);
        
        hourlyContainer.innerHTML = hourlyData.map(hour => {
            const time = new Date(hour.dt * 1000).toLocaleTimeString('en-US', { 
                hour: 'numeric', 
                hour12: true 
            });
            
            return `
                <div class="hourly-item">
                    <div class="hourly-time">${time}</div>
                    <img src="${weatherAPI.getWeatherIconUrl(hour.weather[0].icon)}" alt="${hour.weather[0].description}">
                    <div class="hourly-temp">${this.convertTempForDisplay(hour.main.temp)}°</div>
                    <div class="hourly-condition">${hour.weather[0].main}</div>
                </div>
            `;
        }).join('');
    }

    updateDetailsTab() {
        if (!this.currentWeatherData) return;
        
        const weather = this.currentWeatherData;
        
        // Temperature analysis
        const tempRange = document.getElementById('tempRange');
        const tempAverage = document.getElementById('tempAverage');
        const heatIndex = document.getElementById('heatIndex');
        
        if (tempRange) {
            const min = this.convertTempForDisplay(weather.main.temp_min);
            const max = this.convertTempForDisplay(weather.main.temp_max);
            const unit = this.currentUnit === 'fahrenheit' ? '°F' : '°C';
            tempRange.textContent = `${min}${unit} to ${max}${unit}`;
        }
        
        if (tempAverage) {
            const avg = this.convertTempForDisplay((weather.main.temp_min + weather.main.temp_max) / 2);
            const unit = this.currentUnit === 'fahrenheit' ? '°F' : '°C';
            tempAverage.textContent = `${avg}${unit}`;
        }
        
        if (heatIndex) {
            // Simplified heat index calculation
            const temp = this.convertTempForDisplay(weather.main.temp);
            const unit = this.currentUnit === 'fahrenheit' ? '°F' : '°C';
            heatIndex.textContent = `${temp}${unit}`;
        }
        
        // Wind analysis
        const windSpeedDetail = document.getElementById('windSpeedDetail');
        const windGustDetail = document.getElementById('windGustDetail');
        const windDirectionDetail = document.getElementById('windDirectionDetail');
        
        if (windSpeedDetail) {
            windSpeedDetail.textContent = `${Math.round(weather.wind.speed * 3.6)} km/h`;
        }
        
        if (windGustDetail) {
            const gust = weather.wind.gust ? Math.round(weather.wind.gust * 3.6) : Math.round(weather.wind.speed * 3.6 * 1.3);
            windGustDetail.textContent = `${gust} km/h`;
        }
        
        if (windDirectionDetail) {
            const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
            const deg = weather.wind.deg || 0;
            const directionIndex = Math.round(deg / 22.5) % 16;
            windDirectionDetail.textContent = `${directions[directionIndex]} (${deg}°)`;
        }
        
        // Visibility and conditions
        const visibilityRange = document.getElementById('visibilityRange');
        const cloudCover = document.getElementById('cloudCover');
        const weatherCondition = document.getElementById('weatherCondition');
        
        if (visibilityRange) {
            const visibility = weather.visibility ? (weather.visibility / 1000) : 10;
            visibilityRange.textContent = `${visibility} km`;
        }
        
        if (cloudCover) {
            cloudCover.textContent = `${weather.clouds.all}%`;
        }
        
        if (weatherCondition) {
            weatherCondition.textContent = weather.weather[0].description.charAt(0).toUpperCase() + 
                                         weather.weather[0].description.slice(1);
        }
    }

    updateAirQualityTab() {
        // Simulated air quality data (in a real app, you'd fetch from air quality API)
        const simulatedAQI = this.generateSimulatedAQI();
        
        const aqiValue = document.getElementById('aqiValue');
        const aqiLabel = document.getElementById('aqiLabel');
        const aqiDescription = document.getElementById('aqiDescription');
        
        if (aqiValue) aqiValue.textContent = simulatedAQI.aqi;
        if (aqiLabel) aqiLabel.textContent = simulatedAQI.level;
        if (aqiDescription) aqiDescription.textContent = simulatedAQI.description;
        
        // Update pollutant bars
        Object.keys(simulatedAQI.pollutants).forEach(pollutant => {
            const fill = document.getElementById(`${pollutant}Fill`);
            const value = document.getElementById(`${pollutant}Value`);
            
            if (fill) {
                const percentage = (simulatedAQI.pollutants[pollutant] / 100) * 100;
                fill.style.width = `${Math.min(percentage, 100)}%`;
                fill.style.backgroundColor = this.getAQIColor(simulatedAQI.pollutants[pollutant]);
            }
            
            if (value) {
                value.textContent = `${simulatedAQI.pollutants[pollutant]} μg/m³`;
            }
        });
    }

    updateDewPointTab() {
        if (!this.currentWeatherData) return;
        
        const weather = this.currentWeatherData;
        const dewPoint = this.calculateDewPoint(weather.main.temp, weather.main.humidity);
        
        const dewPointValue = document.getElementById('dewPointValue');
        const dewPointComfort = document.getElementById('dewPointComfort');
        const relativeHumidity = document.getElementById('relativeHumidity');
        const absoluteHumidity = document.getElementById('absoluteHumidity');
        const vaporPressure = document.getElementById('vaporPressure');
        
        if (dewPointValue) {
            const convertedDewPoint = this.currentUnit === 'fahrenheit' ? 
                weatherAPI.convertTemperature(dewPoint, 'celsius', 'fahrenheit') : dewPoint;
            const unit = this.currentUnit === 'fahrenheit' ? '°F' : '°C';
            dewPointValue.textContent = `${Math.round(convertedDewPoint)}${unit}`;
        }
        
        if (dewPointComfort) {
            dewPointComfort.textContent = this.getDewPointComfort(dewPoint);
        }
        
        if (relativeHumidity) {
            relativeHumidity.textContent = `${weather.main.humidity}%`;
        }
        
        if (absoluteHumidity) {
            const absHumidity = this.calculateAbsoluteHumidity(weather.main.temp, weather.main.humidity);
            absoluteHumidity.textContent = `${absHumidity} g/m³`;
        }
        
        if (vaporPressure) {
            const vp = this.calculateVaporPressure(weather.main.temp, weather.main.humidity);
            vaporPressure.textContent = `${vp} hPa`;
        }
    }

    updateTemperatureDisplay(temp) {
        const tempElement = document.getElementById('currentTemp');
        if (tempElement) {
            const convertedTemp = this.currentUnit === 'fahrenheit' ? 
                weatherAPI.convertTemperature(temp, 'celsius', 'fahrenheit') : temp;
            const unit = this.currentUnit === 'fahrenheit' ? '°F' : '°C';
            tempElement.textContent = Math.round(convertedTemp) + unit;
        }
    }

    updateWeatherDetails() {
        if (!this.currentWeatherData) return;
        
        const weather = this.currentWeatherData;
        
        // Feels like temperature
        const feelsLikeElement = document.getElementById('feelsLike');
        if (feelsLikeElement) {
            const feelsLike = this.currentUnit === 'fahrenheit' ? 
                weatherAPI.convertTemperature(weather.main.feels_like, 'celsius', 'fahrenheit') : 
                weather.main.feels_like;
            const unit = this.currentUnit === 'fahrenheit' ? '°F' : '°C';
            feelsLikeElement.textContent = Math.round(feelsLike) + unit;
        }

        // Humidity
        const humidityElement = document.getElementById('humidity');
        if (humidityElement) {
            humidityElement.textContent = weather.main.humidity + '%';
        }

        // Wind speed
        const windElement = document.getElementById('windSpeed');
        if (windElement) {
            windElement.textContent = Math.round(weather.wind.speed * 3.6) + ' km/h';
        }

        // Pressure
        const pressureElement = document.getElementById('pressure');
        if (pressureElement) {
            pressureElement.textContent = weather.main.pressure + ' hPa';
        }
    }

    updateForecastDisplay() {
        if (!this.forecastData) return;

        const forecastContainer = document.getElementById('forecastContainer');
        if (!forecastContainer) return;

        const processedForecast = weatherAPI.processForecastData(this.forecastData);
        
        forecastContainer.innerHTML = processedForecast.map(day => `
            <div class="forecast-item">
                <h4>${this.formatForecastDate(day.date)}</h4>
                <img src="${weatherAPI.getWeatherIconUrl(day.icon)}" alt="${day.condition}">
                <p class="forecast-temp">
                    <span class="high">${this.convertTempForDisplay(day.maxTemp)}°</span>
                    <span class="low">${this.convertTempForDisplay(day.minTemp)}°</span>
                </p>
                <p class="forecast-condition">${day.condition}</p>
            </div>
        `).join('');
    }

    formatForecastDate(dateString) {
        const date = new Date(dateString);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === tomorrow.toDateString()) {
            return 'Tomorrow';
        } else {
            return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        }
    }

    convertTempForDisplay(temp) {
        return this.currentUnit === 'fahrenheit' ? 
            Math.round(weatherAPI.convertTemperature(temp, 'celsius', 'fahrenheit')) : 
            Math.round(temp);
    }

    setTemperatureUnit(unit) {
        this.currentUnit = unit;
        
        // Update button states
        const celsiusBtn = document.getElementById('celsiusBtn');
        const fahrenheitBtn = document.getElementById('fahrenheitBtn');
        
        if (celsiusBtn && fahrenheitBtn) {
            celsiusBtn.classList.toggle('active', unit === 'celsius');
            fahrenheitBtn.classList.toggle('active', unit === 'fahrenheit');
        }

        // Update display
        if (this.currentWeatherData) {
            this.updateTemperatureDisplay(this.currentWeatherData.main.temp);
            this.updateWeatherDetails();
            this.updateForecastDisplay();
            if (this.currentTab === 'details') {
                this.updateDetailsTab();
            }
            if (this.currentTab === 'dew-point') {
                this.updateDewPointTab();
            }
        }
    }

    setDewPointUnit(unit) {
        // Update dew point unit buttons
        const dewCelsiusBtn = document.getElementById('dewCelsiusBtn');
        const dewFahrenheitBtn = document.getElementById('dewFahrenheitBtn');
        
        if (dewCelsiusBtn && dewFahrenheitBtn) {
            dewCelsiusBtn.classList.toggle('active', unit === 'celsius');
            dewFahrenheitBtn.classList.toggle('active', unit === 'fahrenheit');
        }

        // Update dew point display
        if (this.currentTab === 'dew-point') {
            this.updateDewPointTab();
        }
    }

    // Helper functions for calculations
    calculateDewPoint(tempC, humidity) {
        const a = 17.27;
        const b = 237.7;
        const alpha = ((a * tempC) / (b + tempC)) + Math.log(humidity / 100);
        return (b * alpha) / (a - alpha);
    }

    calculateAbsoluteHumidity(tempC, relativeHumidity) {
        const saturationVaporPressure = 6.11 * Math.exp((17.27 * tempC) / (tempC + 237.3));
        const vaporPressure = (relativeHumidity / 100) * saturationVaporPressure;
        const absoluteHumidity = (2.17 * vaporPressure) / (tempC + 273.15);
        return Math.round(absoluteHumidity * 10) / 10;
    }

    calculateVaporPressure(tempC, relativeHumidity) {
        const saturationVaporPressure = 6.11 * Math.exp((17.27 * tempC) / (tempC + 237.3));
        return Math.round((relativeHumidity / 100) * saturationVaporPressure * 10) / 10;
    }

    getDewPointComfort(dewPointC) {
        if (dewPointC < 10) return 'Very Comfortable - Dry and pleasant';
        if (dewPointC < 13) return 'Comfortable - Slight humidity noticeable';
        if (dewPointC < 16) return 'Slightly Humid - Mild discomfort';
        if (dewPointC < 18) return 'Humid - Noticeable moisture in air';
        if (dewPointC < 21) return 'Very Humid - Quite uncomfortable';
        if (dewPointC < 24) return 'Oppressive - Very uncomfortable, sticky';
        return 'Extremely Oppressive - Unbearably humid';
    }

    generateSimulatedAQI() {
        // Simulate AQI based on city and basic weather conditions
        const cityModifiers = {
            'kansas-city': 0.8,
            'dhaka': 1.8,
            'new-york': 1.1,
            'caracas': 1.3,
            'bali': 0.7
        };
        
        const baseAQI = 50;
        const modifier = cityModifiers[this.currentCity] || 1.0;
        const randomVariation = (Math.random() - 0.5) * 20;
        const simulatedAQI = Math.max(1, Math.round((baseAQI * modifier) + randomVariation));
        
        let level, description;
        if (simulatedAQI <= 50) {
            level = 'Good';
            description = 'Air quality is satisfactory, and air pollution poses little or no risk.';
        } else if (simulatedAQI <= 100) {
            level = 'Moderate';
            description = 'Air quality is acceptable. However, there may be a risk for some people, particularly those who are unusually sensitive to air pollution.';
        } else if (simulatedAQI <= 150) {
            level = 'Unhealthy for Sensitive Groups';
            description = 'Members of sensitive groups may experience health effects. The general public is less likely to be affected.';
        } else if (simulatedAQI <= 200) {
            level = 'Unhealthy';
            description = 'Some members of the general public may experience health effects; members of sensitive groups may experience more serious health effects.';
        } else if (simulatedAQI <= 300) {
            level = 'Very Unhealthy';
            description = 'Health alert: The risk of health effects is increased for everyone.';
        } else {
            level = 'Hazardous';
            description = 'Health warning of emergency conditions: everyone is more likely to be affected.';
        }
        
        return {
            aqi: simulatedAQI,
            level: level,
            description: description,
            pollutants: {
                pm25: Math.round(simulatedAQI * 0.7 + (Math.random() * 10)),
                pm10: Math.round(simulatedAQI * 0.9 + (Math.random() * 15)),
                o3: Math.round(simulatedAQI * 0.6 + (Math.random() * 12)),
                no2: Math.round(simulatedAQI * 0.5 + (Math.random() * 8)),
                co: Math.round(simulatedAQI * 0.3 + (Math.random() * 5))
            }
        };
    }

    getAQIColor(value) {
        if (value <= 50) return '#00e676';
        if (value <= 100) return '#ffeb3b';
        if (value <= 150) return '#ff9800';
        if (value <= 200) return '#f44336';
        if (value <= 300) return '#9c27b0';
        return '#795548';
    }

    showLoading(show) {
        const loading = document.getElementById('loading');
        const dashboard = document.getElementById('dashboard');
        const error = document.getElementById('error');
        
        if (show) {
            if (loading) loading.style.display = 'block';
            if (dashboard) dashboard.style.display = 'none';
            if (error) error.style.display = 'none';
        } else {
            if (loading) loading.style.display = 'none';
        }
        
        this.isLoading = show;
    }

    showError(message) {
        const error = document.getElementById('error');
        const errorMessage = document.getElementById('errorMessage');
        const loading = document.getElementById('loading');
        const dashboard = document.getElementById('dashboard');
        
        if (error) error.style.display = 'block';
        if (errorMessage) errorMessage.textContent = message;
        if (loading) loading.style.display = 'none';
        if (dashboard) dashboard.style.display = 'none';
    }

    updateLastUpdatedTime() {
        const lastUpdatedElement = document.getElementById('lastUpdated');
        if (lastUpdatedElement) {
            lastUpdatedElement.textContent = new Date().toLocaleTimeString();
        }
    }

    setupAutoRefresh() {
        setInterval(() => {
            if (!this.isLoading && this.currentCity) {
                this.loadWeatherForCity(this.currentCity);
            }
        }, CONFIG.SETTINGS.AUTO_REFRESH_INTERVAL);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check if API key is configured
    if (CONFIG.WEATHER_API.API_KEY === 'YOUR_API_KEY_HERE') {
        document.body.innerHTML = `
            <div style="text-align: center; padding: 50px; font-family: Arial, sans-serif;">
                <h1>🌤️ Mirza's Bootleg SkyReader</h1>
                <div style="background: #ff7675; color: white; padding: 20px; border-radius: 10px; margin: 20px auto; max-width: 500px;">
                    <h3>API Key Required</h3>
                    <p>To use this weather app, you need to:</p>
                    <ol style="text-align: left;">
                        <li>Get a free API key from <a href="https://openweathermap.org/api" target="_blank" style="color: white;">OpenWeatherMap</a></li>
                        <li>Open config.js and replace 'YOUR_API_KEY_HERE' with your actual API key</li>
                        <li>Refresh this page</li>
                    </ol>
                </div>
            </div>
        `;
        return;
    }
    
    // Initialize the main app
    const skyReader = new SkyReader();
});