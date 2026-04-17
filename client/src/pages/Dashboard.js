import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { cropAPI, activityAPI, resourceAPI, weatherAPI } from '../utils/api';
import { Card, StatCard, Badge, ProgressBar, Loader } from '../components/UI';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState({ stats: null, activities: [], weather: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, actRes, weatherRes] = await Promise.all([
          cropAPI.getStats(),
          activityAPI.getAll({ limit: 6 }),
          weatherAPI.get({ city: user?.location || 'Mangalagiri' }),
        ]);
        setData({
          stats: statsRes.data.stats,
          activities: actRes.data.activities,
          weather: weatherRes.data.weather,
        });
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const dotColor = { Completed: '#52964f', Pending: '#e8a528', Scheduled: '#4a9aba' };
  const statusColor = { Completed: 'green', Pending: 'amber', Scheduled: 'sky' };

  if (loading) return <Loader text="Loading your farm dashboard..." />;

  const { stats, activities, weather } = data;

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: 26, fontFamily: 'Georgia, serif', color: '#d4edd0', marginBottom: 4 }}>
          Good morning, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ fontSize: 14, color: '#6a9460' }}>{today}</p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: '1.5rem' }}>
        <StatCard label="Active Crops" value={stats?.active ?? 0} sub="in your fields" />
        <StatCard label="Upcoming Harvests" value={stats?.upcomingHarvests ?? 0} sub="within 30 days" color="#f5a08a" />
        <StatCard label="Activities Logged" value={activities.length} sub="recent records" color="#8ecce0" />
        <StatCard label="Weather" value={weather ? `${weather.temp}°C` : '--'} sub={weather?.description || ''} color="#f5d07a" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Recent Activities */}
        <Card>
          <div style={{ fontSize: 16, fontFamily: 'Georgia, serif', color: '#a8d9a3', marginBottom: 14 }}>Recent Activities</div>
          {activities.length === 0 ? (
            <p style={{ fontSize: 13, color: '#6a9460' }}>No activities logged yet.</p>
          ) : (
            activities.map((a) => (
              <div key={a._id} style={{ display: 'flex', gap: 12, paddingBottom: 10, marginBottom: 10, borderBottom: '1px solid #1a2f1c' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: dotColor[a.status] || '#52964f', marginTop: 5, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 13, color: '#e8f5e0', fontWeight: 500 }}>{a.activityType} – {a.cropName}</div>
                  <div style={{ fontSize: 12, color: '#6a9460', marginTop: 2 }}>
                    {new Date(a.date).toLocaleDateString()} · <Badge color={statusColor[a.status]}>{a.status}</Badge>
                  </div>
                </div>
              </div>
            ))
          )}
        </Card>

        {/* Weather summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card>
            <div style={{ fontSize: 16, fontFamily: 'Georgia, serif', color: '#a8d9a3', marginBottom: 10 }}>Today's Weather</div>
            {weather ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ fontSize: 44, fontFamily: 'Georgia, serif', color: '#d4edd0', lineHeight: 1 }}>{weather.temp}°C</div>
                  <div>
                    <div style={{ fontSize: 14, color: '#e8f5e0', fontWeight: 500 }}>{weather.description}</div>
                    <div style={{ fontSize: 13, color: '#a8c9a0', marginTop: 4 }}>Humidity: {weather.humidity}% · Wind: {weather.wind} km/h</div>
                    <div style={{ fontSize: 12, color: '#6a9460', marginTop: 2 }}>{weather.city}</div>
                  </div>
                </div>
                {weather.advisories?.length > 0 && (
                  <div style={{ marginTop: 12, padding: '8px 12px', background: '#1a2f1c', borderRadius: 8, fontSize: 12, color: '#a8d9a3' }}>
                    💡 {weather.advisories[0].message}
                  </div>
                )}
              </>
            ) : (
              <p style={{ fontSize: 13, color: '#6a9460' }}>Weather data unavailable</p>
            )}
          </Card>

          {/* Resource levels */}
          <Card>
            <div style={{ fontSize: 16, fontFamily: 'Georgia, serif', color: '#a8d9a3', marginBottom: 12 }}>Resource Levels</div>
            {[
              { label: 'Water', pct: 72, color: '#4a9aba' },
              { label: 'Fertilizer', pct: 45, color: '#e8a528' },
              { label: 'Pesticide', pct: 60, color: '#e05a3a' },
            ].map((r) => (
              <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                <span style={{ fontSize: 13, color: '#a8c9a0', width: 90, flexShrink: 0 }}>{r.label}</span>
                <div style={{ flex: 1, height: 8, background: '#1a2f1c', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${r.pct}%`, background: r.color, borderRadius: 4 }} />
                </div>
                <span style={{ fontSize: 12, color: '#6a9460', width: 36, textAlign: 'right' }}>{r.pct}%</span>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}
