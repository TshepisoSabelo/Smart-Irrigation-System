# Smart Irrigation System

A full-stack application for intelligent crop irrigation management with real-time weather integration and crop water balance simulation.

## Project Structure

```
Smart-Irrigation-System/
├── backend/                    # Python backend with crop simulation
│   ├── myVenv/                # Python virtual environment
│   ├── Scripts/               # Backend simulation scripts
│   │   ├── Farm.py           # Farm class implementation
│   │   ├── FarmSimulation.py  # Main simulation entry point
│   │   ├── Weather.py        # Open-Meteo weather API integration
│   │   └── Variables.py      # Crop and soil configuration
│   └── requirements.txt       # Backend Python dependencies
├── frontend/                   # React/Vite web application
│   └── frontend/
│       ├── src/              # React components and styles
│       ├── public/           # Static assets
│       ├── package.json      # Frontend dependencies
│       └── vite.config.js    # Vite configuration
├── setup.bat                  # Complete project setup script
├── install.bat               # Dependency update script
├── requirements.txt          # Root project dependencies
└── README.md                 # This file
```

## Quick Start

### Option 1: Automated Setup (Recommended)
Run the complete setup script from the project root:
```bash
setup.bat
```
This will:
- Create the Python virtual environment
- Install backend dependencies
- Install frontend dependencies
- Verify Node.js is installed

### Option 2: Manual Setup

#### Backend Setup
1. Open terminal in `backend/` directory
2. Create virtual environment:
   ```bash
   python -m venv myVenv
   ```
3. Activate virtual environment:
   - **Windows Command Prompt:**
     ```cmd
     myVenv\Scripts\activate.bat
     ```
   - **Windows PowerShell:**
     ```powershell
     .\myVenv\Scripts\Activate.ps1
     ```
4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

#### Frontend Setup
1. Open terminal in `frontend/frontend/` directory
2. Install dependencies:
   ```bash
   npm install
   ```

## Running the Application

### Backend - Farm Simulation
```bash
cd backend
myVenv\Scripts\activate.bat
python Scripts/FarmSimulation.py
```

### Frontend - Web Application
```bash
cd frontend/frontend
npm run dev
```
The app will be available at `http://localhost:5173` (or port shown by Vite)

## Updating Dependencies

To update all project dependencies:
```bash
install.bat
```

## Backend Overview

The backend simulates irrigation management for agricultural crops:

- **Farm.py** - Core farm and crop state management
- **FarmSimulation.py** - Main simulation loop and orchestration
- **Weather.py** - Fetches real-time weather data from Open-Meteo API
- **Variables.py** - Defines crop types, soil properties, and growth stages

### Key Features
- Crop water balance calculations
- Growth stage tracking
- Irrigation trigger determination
- Root depth progression
- Real-time weather data integration

## Frontend Overview

A modern React application for monitoring and managing irrigation:

- **React 18** with Vite for fast development
- **Dashboard** - Real-time system overview
- **Sensors** - Live sensor data display
- **Irrigation** - Control and scheduling
- **Analytics** - Historical data and trends
- **Alerts** - System notifications
- **Settings** - Configuration management

### Technology Stack
- React/JSX for UI components
- CSS modules for styling
- Vite for fast bundling
- Mock data for development (integrate with backend API when ready)

## Dependencies

### Python Backend
- **numpy** - Numerical computing
- **pandas** - Data manipulation and analysis
- **openmeteo-requests** - Weather API client
- **requests-cache** - HTTP caching
- **retry-requests** - Automatic retry logic

### JavaScript Frontend
- See `frontend/frontend/package.json`

## Development Notes

- Backend uses mock weather data during development
- Frontend currently uses mock data in `src/mockData.js`
- Frontend routing is configured in `App.jsx`
- API integration with backend is ready for implementation

## Requirements

- Python 3.8+
- Node.js 16+
- npm 8+
- Windows, macOS, or Linux

## License

[Add license information here]


