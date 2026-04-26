from Farm import Farm
from Variables import CropConfig, SoilConfig, StateConfig
import numpy as np
import pandas as pd
import Weather
import logging

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

day:int  = 0
growth_stage = ''

GROWTH_STAGES = {
    "init" : "initial",
    "dev" : "development",
    "mid" : "mid",
    "late" : "late"
}


CROP : CropConfig = {
    "name": "Tomato",
    "L_init": 25,
    "L_dev": 30,
    "L_mid": 40,
    "L_late": 25,
    "Kc_init": 0.6,
    "Kc_mid": 1.15,
    "Kc_end": 0.8,
    "Zr_min": 0.15,
    "Zr_max": 0.8,
    "p": 0.4
    }

SOIL : SoilConfig = {
    "TAW_per_m": 0.02
    }

def update_crop_growth(day: int, current_state: StateConfig):
    """Calculate growth stage based on day of season"""
    L_total = CROP['L_init'] + CROP['L_dev'] + CROP['L_mid'] + CROP['L_late']
    
    if day <= CROP['L_init']: 
        growth_stage = GROWTH_STAGES['init']
    elif day <= CROP['L_init'] + CROP['L_dev']: 
        growth_stage = GROWTH_STAGES['dev']
    elif day <= CROP['L_init'] + CROP['L_dev'] + CROP['L_mid']: 
        growth_stage = GROWTH_STAGES['mid']
    else: 
        growth_stage = GROWTH_STAGES['late']

    return growth_stage


def update_root_depth(growth_stage: str) -> float:
    """Update root depth based on growth stage"""
    if growth_stage == GROWTH_STAGES['init']:
        Zr = CROP['Zr_min']
    elif growth_stage == GROWTH_STAGES['dev']:
        # Linear interpolation during development stage
        t_dev = (CROP['L_init'] + CROP['L_dev'] / 2) - CROP['L_init']  # Mid-dev point
        Zr = CROP['Zr_min'] + ((CROP['Zr_max'] - CROP['Zr_min']) * (t_dev / CROP['L_dev']))
    else:
        Zr = CROP['Zr_max']
    
    return Zr


def update_Kc(day: int, growth_stage: str) -> float:
    """Calculate crop coefficient based on growth stage and day"""
    if growth_stage == GROWTH_STAGES['init']:
        kc = CROP['Kc_init']
    elif growth_stage == GROWTH_STAGES['dev']:
        # Linear interpolation during development stage
        f = (day - CROP['L_init']) / CROP['L_dev']
        f = np.clip(f, 0, 1)  # Ensure f is between 0 and 1
        kc = CROP['Kc_init'] + (CROP['Kc_mid'] - CROP['Kc_init']) * f
    elif growth_stage == GROWTH_STAGES['mid']:
        kc = CROP['Kc_mid']
    else:
        kc = CROP['Kc_end']
    
    return kc


def update_water_usage(kc: float, weather: pd.DataFrame) -> float:
    """Calculate crop evapotranspiration"""
    if weather.empty or 'evapotranspiration' not in weather.columns:
        logger.warning("Weather data missing evapotranspiration column")
        return 0.0
    
    ET0 = float(weather['evapotranspiration'].iloc[0]) if len(weather) > 0 else 0.0
    ETc = kc * ET0
    return ETc


def soil_water_capacity(Zr: float) -> float:
    """Calculate total available water in root zone"""
    TAW_root = SOIL['TAW_per_m'] * Zr
    return TAW_root


def water_gain(weather: pd.DataFrame, current_state: StateConfig) -> float:
    """Calculate water gained from rain and irrigation"""
    if weather.empty or 'rain_sum' not in weather.columns:
        rain = 0.0
    else:
        rain = float(weather['rain_sum'].iloc[0]) if len(weather) > 0 else 0.0
    
    irrigation = current_state.get('irrigation_today', 0.0)
    WG = rain + irrigation
    return WG


def update_soil_volume(current_state: StateConfig, WG: float, TAW_root: float, ETc: float) -> tuple:
    """Update soil water content and soil moisture fraction"""
    SW = current_state['soil_water'] + WG - ETc
    SW = np.maximum(SW, 0.0)  # Ensure non-negative
    SW = np.minimum(SW, TAW_root)  # Cap at field capacity
    soil_moisture = SW / TAW_root if TAW_root > 0 else 0.0
    return float(SW), float(soil_moisture)


def irrigation_trigger(SW: float, TAW_root: float) -> tuple:
    """Determine if irrigation is needed"""
    depletion = TAW_root - SW
    RAW = CROP['p'] * TAW_root
    
    # Irrigation logic: trigger when depletion exceeds RAW
    should_irrigate = depletion > RAW
    
    return depletion, RAW, should_irrigate


def calculate_irrigation_requirement(depletion: float, RAW: float) -> float:
    """Calculate irrigation amount needed to refill to field capacity"""
    if depletion > RAW:
        irrigation_amount = depletion  # Refill to field capacity
        return irrigation_amount
    return 0.0


def farmSimulation():
    """Main farm simulation loop"""
    try:
        farm = Farm(CROP, SOIL)
        current_state = farm.get_state()
        day = current_state['day']
        growth_stage = current_state['growth_stage']
        
        L_total = CROP['L_init'] + CROP['L_dev'] + CROP['L_mid'] + CROP['L_late']
        logger.info(f"Starting simulation for {CROP['name']}, total season length: {L_total} days")
        
        while day < L_total:
            logger.info(f"Day: {day}, Growth Stage: {growth_stage}")
            
            try:
                # Fetch weather data
                weather_forecast = Weather.get_daily_data("Witbank")
                
                # Update crop parameters
                day += 1
                growth_stage = update_crop_growth(day, current_state)
                root_depth = update_root_depth(growth_stage)
                kc = update_Kc(day, growth_stage)
                TAW_root = soil_water_capacity(root_depth)
                
                # Update water balance
                water_gained = water_gain(weather_forecast, current_state)
                ETc = update_water_usage(kc, weather_forecast)
                soil_water, soil_moisture = update_soil_volume(current_state, water_gained, TAW_root, ETc)
                
                # Irrigation decision
                depletion, RAW, should_irrigate = irrigation_trigger(soil_water, TAW_root)
                irrigation_amount = calculate_irrigation_requirement(depletion, RAW) if should_irrigate else 0.0
                
                # Log daily state
                logger.info(f"  Growth Stage: {growth_stage}, Root Depth: {root_depth:.3f}m, Kc: {kc:.2f}")
                logger.info(f"  ETc: {ETc:.2f}mm, Soil Water: {soil_water:.2f}mm, Moisture: {soil_moisture:.2%}")
                logger.info(f"  Depletion: {depletion:.2f}mm, RAW: {RAW:.2f}mm, Irrigation: {irrigation_amount:.2f}mm")
                
                # Update state for next iteration
                current_state['day'] = day
                current_state['growth_stage'] = growth_stage
                current_state['root_depth'] = root_depth
                current_state['Kc'] = kc
                current_state['TAW_root'] = TAW_root
                current_state['soil_water'] = soil_water
                current_state['soil_moisture'] = soil_moisture
                current_state['RAW'] = RAW
                current_state['depletion'] = depletion
                current_state['ETc'] = ETc
                current_state['irrigation_today'] = irrigation_amount
                
                farm.update_state(current_state)
                
            except Exception as e:
                logger.error(f"Error on day {day}: {str(e)}")
                break
        
        logger.info(f"Simulation completed. Final day: {day}, Final growth stage: {growth_stage}")
        return current_state
        
    except Exception as e:
        logger.error(f"Fatal simulation error: {str(e)}")
        raise

if __name__ == "__main__":
    farmSimulation()
