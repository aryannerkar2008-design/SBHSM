# Smart Bridge Health Monitoring System (SBHMS)

SBHMS is an AI-powered IoT dashboard for real-time bridge structural health monitoring. It uses a MERN stack (MongoDB, Express, React, Node.js) to provide engineers and administrators with live telemetry, AI-driven health scores, and automated alerts.

## 🚀 Features

- **Real-time Dashboard**: Live visualization of Stress (MPa), Vibration (Hz), Tilt (°), and Temperature/Humidity.
- **AI Health Scoring**: Rule-based (expandable to ML) scoring of bridge integrity.
- **Automated Alerts**: Instant status changes (Safe/Warning/Critical) based on sensor thresholds.
- **Bridge Management**: CRUD operations for bridge infrastructure.
- **Reporting**: Weekly/Monthly health summary generation.
- **RBAC**: Role-based access control for Admin, Engineer, and Viewer.

## 🛠️ Tech Stack

- **Frontend**: React.js, Vite, Tailwind CSS, Recharts, Lucide React.
- **Backend**: Node.js, Express, Mongoose.
- **Database**: MongoDB.
- **Security**: JWT Authentication, CORS.

## 📋 Prerequisites

- **Node.js** (v16+)
- **npm** or **yarn**
- **MongoDB** (running locally or a connection string)

## ⚙️ Installation & Setup

### 1. Clone & Setup Backend
```bash
cd server
npm install
# Configure .env file (already created)
npm run seed  # Initialize with mock data
npm run dev   # Start development server
```

### 2. Setup Frontend
```bash
cd client
npm install
# Configure .env file (already created)
npm run dev
```

## 🔐 Credentials (Mock)
- **Email**: `admin@sbhms.com`
- **Password**: `password123`

## 📁 Project Structure

- `/client`: Vite + React frontend.
- `/server`: Express backend.
  - `/models`: Mongoose schemas.
  - `/routes`: API endpoints.
  - `/middleware`: Authentication and RBAC.
  - `seed.js`: Database initialization script.
