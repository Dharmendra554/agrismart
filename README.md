# 🌿 AgriSmart — Smart Agriculture Management System

A full-stack MERN web application for farmers to manage crops, resources, activities, irrigation, and weather data.

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- npm or yarn

---

## 📁 Project Structure

```
agrismart/
├── server/                  # Node.js + Express backend
│   ├── config/db.js         # MongoDB connection
│   ├── controllers/         # Route handlers
│   │   ├── authController.js
│   │   ├── cropController.js
│   │   ├── activityController.js
│   │   ├── resourceController.js
│   │   ├── irrigationController.js
│   │   └── weatherController.js
│   ├── middleware/
│   │   ├── auth.js          # JWT protection middleware
│   │   └── errorHandler.js  # Global error handler
│   ├── models/              # Mongoose schemas
│   │   ├── User.js
│   │   ├── Crop.js
│   │   ├── Activity.js
│   │   ├── Resource.js
│   │   └── Irrigation.js
│   ├── routes/              # Express route definitions
│   ├── .env.example         # Environment variable template
│   └── index.js             # Server entry point
│
└── client/                  # React frontend
    ├── src/
    │   ├── components/
    │   │   ├── UI.js         # Reusable components
    │   │   └── Sidebar.js    # Navigation
    │   ├── context/
    │   │   └── AuthContext.js # Global auth state
    │   ├── pages/
    │   │   ├── AuthPage.js   # Login + Register
    │   │   ├── Dashboard.js  # Overview
    │   │   ├── Crops.js      # Crop management
    │   │   ├── FarmPages.js  # Activities, Resources, Irrigation
    │   │   └── WeatherProfile.js # Weather + Profile
    │   ├── utils/api.js      # Axios API client
    │   ├── App.js            # Routes + layout
    │   └── index.js          # Entry point
    └── public/index.html
```

---

## ⚙️ Setup Instructions

### Step 1 — Configure the server

```bash
cd server
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/agrismart   # or your Atlas URI
JWT_SECRET=your_strong_secret_here
JWT_EXPIRE=7d
OPENWEATHER_API_KEY=your_key_here              # optional — uses mock data if blank
CLIENT_URL=http://localhost:3000
```

> **MongoDB Atlas (free tier):** Create a cluster at [cloud.mongodb.com](https://cloud.mongodb.com), then copy your connection string as `MONGO_URI`.
>
> **OpenWeather API (free):** Register at [openweathermap.org](https://openweathermap.org/api) to get a free API key. If you skip this, the app uses realistic mock weather data for Mangalagiri.

### Step 2 — Install dependencies

```bash
# Install root dev dependencies
npm install

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### Step 3 — Run the app

**Development (both server + client simultaneously):**
```bash
# From root directory
npm run dev
```

This starts:
- Backend API → http://localhost:5000
- React frontend → http://localhost:3000

**Production:**
```bash
# Build frontend
cd client && npm run build

# Serve backend (serves built React from /client/build)
cd ../server && npm start
```

---

## 🔌 API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register new farmer |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/update-profile` | Update profile |
| PUT | `/api/auth/change-password` | Change password |

### Crops
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/crops` | Get all crops |
| GET | `/api/crops/stats` | Get crop statistics |
| POST | `/api/crops` | Add crop |
| PUT | `/api/crops/:id` | Update crop |
| DELETE | `/api/crops/:id` | Delete crop |

### Activities
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/activities` | Get all activities |
| POST | `/api/activities` | Log activity |
| PUT | `/api/activities/:id` | Update activity |
| DELETE | `/api/activities/:id` | Delete activity |

### Resources
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/resources` | Get all resource records |
| GET | `/api/resources/summary` | Aggregated summary |
| POST | `/api/resources` | Record resource usage |
| DELETE | `/api/resources/:id` | Delete record |

### Irrigation
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/irrigation` | Get schedules |
| POST | `/api/irrigation` | Create schedule |
| PUT | `/api/irrigation/:id` | Update schedule |
| DELETE | `/api/irrigation/:id` | Delete schedule |

### Weather
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/weather?city=Mangalagiri` | Get weather + forecast |

---

## 🛡️ Security Features
- Passwords hashed with **bcrypt** (salt rounds: 10)
- **JWT** authentication on all private routes
- All data scoped by `userId` — users can only access their own data
- Global error handler — no stack traces exposed in production
- Input validation on all create/update operations

---

## 🌐 Deployment

### Deploy to Railway / Render (free)

1. Push to GitHub
2. Connect repo on [railway.app](https://railway.app) or [render.com](https://render.com)
3. Add environment variables in the dashboard
4. Build command: `cd client && npm run build`
5. Start command: `cd server && npm start`

### Deploy client to Vercel

```bash
cd client
npx vercel --prod
```
Set `REACT_APP_API_URL` to your backend URL.

---

## 🔮 Optional Advanced Features (from project spec)

To extend this system further:
- **IoT soil sensors** — add a `SensorData` model + MQTT broker integration
- **AI crop prediction** — integrate TensorFlow.js or call a Python ML API
- **Disease detection** — add image upload + call a plant disease detection API
- **Market prices** — integrate commodity price APIs (e.g., Agmarknet)
- **GPS field mapping** — integrate Leaflet.js maps with field polygon drawing
- **Mobile app** — wrap frontend with React Native or Capacitor

---

## 👨‍💻 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios |
| Styling | Custom CSS-in-JS (no dependencies) |
| Backend | Node.js, Express.js |
| Auth | JWT + bcryptjs |
| Database | MongoDB + Mongoose |
| Weather | OpenWeatherMap API (with mock fallback) |
| Notifications | react-hot-toast |
