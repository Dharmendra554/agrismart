import React, { useEffect, useState } from 'react';
import { weatherAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Card, Loader } from '../components/UI';
import toast from 'react-hot-toast';

const WEATHER_ICONS = {
  '01d': '☀️', '01n': '🌙',
  '02d': '⛅', '02n': '⛅',
  '03d': '☁️', '03n': '☁️',
  '04d': '☁️', '04n': '☁️',
  '09d': '🌧', '09n': '🌧',
  '10d': '🌦', '10n': '🌦',
  '11d': '⛈', '11n': '⛈',
  '13d': '❄️', '13n': '❄️',
  '50d': '🌫', '50n': '🌫',
};
const getIcon = (code) => WEATHER_ICONS[code] || '🌤';

const ADV_STYLES = {
  success: { bg: '#1e3d21', text: '#74b86e', border: '#2a5430', icon: '✅' },
  warning: { bg: '#2d1f00', text: '#f5d07a', border: '#4a3300', icon: '⚠️' },
  info:    { bg: '#0d1e2a', text: '#8ecce0', border: '#1a3a4a', icon: '💡' },
};

export default function Weather() {
  const { user } = useAuth();
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    weatherAPI
      .get({ city: user?.location || 'Mangalagiri' })
      .then((res) => setWeather(res.data.weather))
      .catch(() => toast.error('Weather data unavailable'))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <Loader text="Fetching weather data..." />;

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: 26, fontFamily: 'Georgia, serif', color: '#d4edd0', marginBottom: 4 }}>
          Weather Insights
        </h1>
        <p style={{ fontSize: 14, color: '#6a9460' }}>
          Forecast for {weather?.city || user?.location || 'your location'}
        </p>
      </div>

      {!weather ? (
        <div style={{ padding: '2rem', color: '#6a9460', textAlign: 'center' }}>
          Weather data unavailable. Check your API key in .env
        </div>
      ) : (
        <>
          {/* Current conditions card */}
          <Card style={{ display: 'flex', alignItems: 'flex-start', gap: '2rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
            <div>
              <div style={{ fontSize: 60, fontFamily: 'Georgia, serif', fontWeight: 400, lineHeight: 1, color: '#d4edd0' }}>
                {weather.temp}°C
              </div>
              <div style={{ fontSize: 16, color: '#a8c9a0', marginTop: 6, textTransform: 'capitalize' }}>
                {weather.description}
              </div>
              <div style={{ fontSize: 13, color: '#6a9460', marginTop: 4 }}>
                📍 {weather.city}, {weather.country}
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {[
                  ['🌡 Feels Like', `${weather.feelsLike}°C`],
                  ['💧 Humidity', `${weather.humidity}%`],
                  ['💨 Wind', `${weather.wind} km/h`],
                  ['👁 Visibility', `${weather.visibility} km`],
                ].map(([label, val]) => (
                  <div key={label} style={{ background: '#0d1f0f', borderRadius: 8, padding: '10px 12px', border: '1px solid #2a5430' }}>
                    <div style={{ fontSize: 12, color: '#6a9460' }}>{label}</div>
                    <div style={{ fontSize: 16, fontWeight: 500, color: '#e8f5e0', marginTop: 2 }}>{val}</div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* 7-day forecast */}
          <div style={{ fontSize: 16, fontFamily: 'Georgia, serif', color: '#a8d9a3', marginBottom: 12 }}>
            7-Day Forecast
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 10, marginBottom: '1.5rem' }}>
            {weather.daily?.map((day, i) => (
              <div key={i} style={{ background: '#152b18', border: '1px solid #2a5430', borderRadius: 10, padding: '14px 10px', textAlign: 'center' }}>
                <div style={{ fontSize: 28, marginBottom: 6 }}>{getIcon(day.icon)}</div>
                <div style={{ fontSize: 12, color: '#6a9460', marginBottom: 4 }}>{day.date}</div>
                <div style={{ fontSize: 20, fontFamily: 'Georgia, serif', fontWeight: 500, color: '#d4edd0' }}>
                  {day.temp}°C
                </div>
                <div style={{ fontSize: 11, color: '#8ecce0', marginTop: 3 }}>
                  {day.rain > 0 ? `${day.rain} mm` : 'No rain'}
                </div>
              </div>
            ))}
          </div>

          {/* Advisories */}
          {weather.advisories?.length > 0 && (
            <Card>
              <div style={{ fontSize: 16, fontFamily: 'Georgia, serif', color: '#a8d9a3', marginBottom: 12 }}>
                Agricultural Advisories
              </div>
              {weather.advisories.map((adv, i) => {
                const s = ADV_STYLES[adv.type] || ADV_STYLES.info;
                return (
                  <div key={i} style={{ padding: '10px 14px', borderRadius: 8, border: `1px solid ${s.border}`, background: s.bg, color: s.text, fontSize: 13, marginBottom: 8, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span style={{ flexShrink: 0 }}>{s.icon}</span>
                    <span>{adv.message}</span>
                  </div>
                );
              })}
            </Card>
          )}
        </>
      )}
    </div>
  );
}
