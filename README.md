# Smart-Irrigation-System

This repository contains a Smart Irrigation System with a React/Vite frontend and a Python-based backend.

## Frontend

The frontend is located in `frontend/frontend`.

### Run locally

1. Open a terminal in `frontend/frontend`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

The app should be available at the local address shown by Vite (usually `http://localhost:5173`).

## Backend

The backend simulation code is in `backend/Scripts` and uses a local Python virtual environment in `backend/myVenv`.

### Run locally

1. Open a terminal in `backend`.
2. Activate the virtual environment:
   - On Windows PowerShell:
     ```powershell
     .\myVenv\Scripts\Activate.ps1
     ```
   - On Windows Command Prompt:
     ```cmd
     .\myVenv\Scripts\activate.bat
     ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the farm simulation:
   ```bash
   python Scripts/FarmSimulation.py
   ```

### Backend notes

- The backend simulates crop water balance, irrigation triggers, and crop growth stages.
- Weather data is fetched from Open-Meteo in `backend/Scripts/Weather.py`.
- Crop and soil types are defined in `backend/Scripts/Variables.py`.
- The simulation entrypoint is `backend/Scripts/FarmSimulation.py`.

## Notes

- The frontend currently uses mock data in `frontend/frontend/src/mockData.js`.
- Routing is handled in `frontend/frontend/src/App.jsx` using browser history.
- UI components and shared primitives are defined in `frontend/frontend/src/index.jsx`.


