const axios = require('axios');

// @desc    Get current weather + 7-day forecast
// @route   GET /api/weather?city=Mangalagiri&lat=16.43&lon=80.57
// @access  Private
const getWeather = async (req, res, next) => {
  try {
    const apiKey = process.env.OPENWEATHER_API_KEY;
    const baseURL = process.env.OPENWEATHER_BASE_URL || 'https://api.openweathermap.org/data/2.5';

    // Determine location
    const city = req.query.city || 'Mangalagiri';
    const lat = req.query.lat;
    const lon = req.query.lon;

    // If API key is missing or placeholder, return mock data
    if (!apiKey || apiKey === 'your_openweather_api_key_here') {
      return res.json({ success: true, source: 'mock', weather: getMockWeather() });
    }

    let currentURL, forecastURL;
    if (lat && lon) {
      currentURL = `${baseURL}/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
      forecastURL = `${baseURL}/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    } else {
      currentURL = `${baseURL}/weather?q=${city},IN&appid=${apiKey}&units=metric`;
      forecastURL = `${baseURL}/forecast?q=${city},IN&appid=${apiKey}&units=metric`;
    }

    const [currentRes, forecastRes] = await Promise.all([
      axios.get(currentURL),
      axios.get(forecastURL),
    ]);

    const current = currentRes.data;
    const forecast = forecastRes.data;

    // Extract daily forecasts (one per day at 12:00)
    const daily = [];
    const seenDays = new Set();
    for (const item of forecast.list) {
      const day = item.dt_txt.split(' ')[0];
      const hour = item.dt_txt.split(' ')[1];
      if (!seenDays.has(day) && (hour === '12:00:00' || !seenDays.has(day))) {
        seenDays.add(day);
        daily.push({
          date: day,
          temp: Math.round(item.main.temp),
          minTemp: Math.round(item.main.temp_min),
          maxTemp: Math.round(item.main.temp_max),
          description: item.weather[0].description,
          icon: item.weather[0].icon,
          humidity: item.main.humidity,
          wind: Math.round(item.wind.speed * 3.6),
          rain: item.rain ? item.rain['3h'] || 0 : 0,
        });
      }
      if (daily.length >= 7) break;
    }

    const weatherData = {
      city: current.name,
      country: current.sys.country,
      temp: Math.round(current.main.temp),
      feelsLike: Math.round(current.main.feels_like),
      humidity: current.main.humidity,
      description: current.weather[0].description,
      icon: current.weather[0].icon,
      wind: Math.round(current.wind.speed * 3.6),
      visibility: Math.round((current.visibility || 10000) / 1000),
      uvIndex: current.uvi || 'N/A',
      daily,
      advisories: generateAdvisories(current, daily),
    };

    res.json({ success: true, source: 'live', weather: weatherData });
  } catch (error) {
    // Fallback to mock data if API fails
    if (error.response && (error.response.status === 401 || error.response.status === 404)) {
      return res.json({ success: true, source: 'mock', weather: getMockWeather() });
    }
    next(error);
  }
};

// Generate farming advisories based on weather
const generateAdvisories = (current, daily) => {
  const advisories = [];
  const rainDays = daily.filter((d) => d.rain > 5);

  if (current.main.humidity > 80) {
    advisories.push({ type: 'warning', message: 'High humidity — watch for fungal diseases on crops' });
  }
  if (rainDays.length > 0) {
    advisories.push({
      type: 'info',
      message: `Rain expected on ${rainDays.map((d) => d.date).join(', ')} — delay pesticide application`,
    });
  }
  if (current.main.temp > 35) {
    advisories.push({ type: 'warning', message: 'High temperature — irrigate early morning or evening' });
  }
  if (current.main.temp < 15) {
    advisories.push({ type: 'info', message: 'Cool weather — ideal for leafy vegetable growth' });
  }
  if (advisories.length === 0) {
    advisories.push({ type: 'success', message: 'Weather conditions are favourable for farming activities' });
  }
  return advisories;
};

// Mock weather data for Mangalagiri when API key not configured
const getMockWeather = () => ({
  city: 'Mangalagiri',
  country: 'IN',
  temp: 34,
  feelsLike: 38,
  humidity: 68,
  description: 'Partly Cloudy',
  icon: '02d',
  wind: 12,
  visibility: 10,
  uvIndex: 8,
  daily: [
    { date: 'Today', temp: 34, minTemp: 26, maxTemp: 36, description: 'Partly Cloudy', humidity: 68, wind: 12, rain: 0 },
    { date: 'Fri', temp: 36, minTemp: 27, maxTemp: 38, description: 'Clear Sky', humidity: 60, wind: 10, rain: 0 },
    { date: 'Sat', temp: 35, minTemp: 26, maxTemp: 37, description: 'Light Clouds', humidity: 65, wind: 14, rain: 2 },
    { date: 'Sun', temp: 29, minTemp: 23, maxTemp: 31, description: 'Moderate Rain', humidity: 85, wind: 18, rain: 18 },
    { date: 'Mon', temp: 28, minTemp: 22, maxTemp: 30, description: 'Light Rain', humidity: 80, wind: 15, rain: 8 },
    { date: 'Tue', temp: 30, minTemp: 24, maxTemp: 32, description: 'Overcast', humidity: 72, wind: 12, rain: 5 },
    { date: 'Wed', temp: 33, minTemp: 25, maxTemp: 35, description: 'Clear Sky', humidity: 62, wind: 10, rain: 0 },
  ],
  advisories: [
    { type: 'success', message: 'Good conditions for planting — soil temperature optimal' },
    { type: 'warning', message: 'Rain expected Sunday — delay pesticide application' },
    { type: 'info', message: 'High UV index — protect young seedlings with shade nets' },
  ],
});

module.exports = { getWeather };
