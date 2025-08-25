# 🌤️ Mirza's Bootleg SkyReader

A comprehensive weather dashboard application with location services, data visualization, and progressive web app capabilities.

## ✨ Features

- **Real-time Weather Data**: Current conditions, 5-day forecasts, and detailed metrics
- **Smart Location Detection**: Automatic geolocation with IP-based fallback
- **City Search**: Search weather for any city worldwide
- **Temperature Units**: Toggle between Celsius and Fahrenheit
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Progressive Web App**: Installable with offline functionality
- **Data Caching**: Smart caching for faster load times and offline access
- **Auto-refresh**: Automatic weather updates every 10 minutes

## 🚀 Getting Started

### Prerequisites

1. **OpenWeatherMap API Key**: Get a free API key from [OpenWeatherMap](https://openweathermap.org/api)

### Installation

1. **Clone or download** this project to your local machine

2. **Configure API Key**:
   - Open `config.js`
   - Replace `'YOUR_API_KEY_HERE'` with your actual OpenWeatherMap API key:
   ```javascript
   API_KEY: 'your_actual_api_key_here'
   ```

3. **Serve the application**:
   - **Option A**: Use a local web server (recommended)
     ```bash
     # Using Python
     python -m http.server 8000
     
     # Using Node.js http-server
     npx http-server
     
     # Using PHP
     php -S localhost:8000
     ```
   
   - **Option B**: Open `index.html` directly in your browser (some features may be limited)

4. **Access the app** at `http://localhost:8000` (or your chosen port)

## 📁 File Structure

```
Mirzas_Bootleg_SkyReader/
├── index.html              # Main HTML structure
├── styles.css              # Application styling
├── config.js               # Configuration and API settings
├── weather-api.js          # Weather API integration
├── location.js             # Geolocation services
├── main.js                 # Main application logic
├── manifest.json           # PWA manifest
├── service-worker.js       # Service worker for offline functionality
└── README.md              # This file
```

## 🔧 Configuration Options

Edit `config.js` to customize:

- **API Settings**: Base URL, API key, default units
- **Default Location**: Fallback location if geolocation fails
- **Chart Colors**: Customize visualization colors
- **App Behavior**: Auto-refresh interval, cache duration
- **Features**: Enable/disable geolocation, notifications

## 🌐 API Integration

This app integrates with:

- **OpenWeatherMap Current Weather API**: Real-time weather conditions
- **OpenWeatherMap 5-Day Forecast API**: Extended weather predictions
- **OpenWeatherMap Geocoding API**: City name to coordinates conversion
- **IP Geolocation API**: Fallback location detection

## 📱 Progressive Web App Features

- **Installable**: Add to home screen on mobile/desktop
- **Offline Support**: Cached weather data available offline
- **Background Sync**: Updates when connection is restored
- **Responsive Design**: Optimized for all screen sizes

## 🎨 Customization

### Styling
- Modify `styles.css` to change colors, fonts, and layout
- The app uses CSS Grid and Flexbox for responsive design
- CSS custom properties make color theming easy

### Functionality
- Extend `weather-api.js` to add new weather data sources
- Modify `location.js` to add additional location services
- Customize charts and visualizations in `main.js`

## 🔧 Troubleshooting

### Common Issues

1. **"API Key Required" Error**:
   - Ensure you've replaced `'YOUR_API_KEY_HERE'` in `config.js`
   - Verify your API key is valid and active

2. **Location Not Found**:
   - Check your internet connection
   - Allow location permissions in your browser
   - Try searching for a different city name

3. **Weather Data Not Loading**:
   - Verify your API key has sufficient quota
   - Check browser console for specific error messages
   - Ensure you're serving the app via HTTP/HTTPS (not file://)

4. **Service Worker Issues**:
   - Clear browser cache and reload
   - Check if HTTPS is required for your browser
   - Inspect Application tab in browser dev tools

### Development Mode

For development, you can:
- Enable console logging by setting debug flags in `config.js`
- Use browser dev tools to inspect network requests
- Test offline functionality by going offline in dev tools

## 🚀 Deployment

### Static Hosting (GitHub Pages, Netlify, Vercel)
1. Upload all files to your hosting platform
2. Ensure `config.js` has your API key configured
3. Access via HTTPS for full PWA functionality

### Self-Hosted
1. Use any web server (Apache, Nginx, etc.)
2. Serve files from the project directory
3. Configure HTTPS for optimal PWA features

## 📋 Browser Compatibility

- **Modern Browsers**: Chrome 60+, Firefox 55+, Safari 11+, Edge 79+
- **PWA Features**: Requires HTTPS for full functionality
- **Geolocation**: Requires user permission and secure context

## 🤝 Contributing

Feel free to:
- Report bugs by creating detailed issue descriptions
- Suggest new features
- Submit pull requests for improvements
- Share your customizations

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Credits

- **Weather Data**: [OpenWeatherMap](https://openweathermap.org/)
- **Icons**: Font Awesome
- **Charts**: Chart.js (if implemented)
- **Developer**: Mirza

## 🔮 Future Enhancements

Potential future features:
- Weather maps integration
- Historical weather data
- Weather alerts and notifications
- Multiple location tracking
- Weather widgets
- Social sharing capabilities

---

**Made with ❤️ by Mirza**

*Bootleg quality, premium experience!* 🌟