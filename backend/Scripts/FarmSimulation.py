from Farm_fixed import Farm as Farm_fixed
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
    "p": 0.2
    }

SOIL : SoilConfig = {
    "TAW_per_m": 0.02
    }

def farmSimulation():
    """Main farm simulation loop"""
    try:
        farm = Farm_fixed(CROP, SOIL)
        current_state = farm.get_state()
        day = current_state['day']
        
        L_total = CROP['L_init'] + CROP['L_dev'] + CROP['L_mid'] + CROP['L_late']
        logger.info(f"Starting simulation for {CROP['name']}, total season length: {L_total} days")
        
        while day < L_total:
            logger.info(f"Day: {day}, Growth Stage: {current_state['growth_stage']}")
            
            try:
                # Fetch weather data
                weather_forecast = Weather.get_daily_data("Johannesburg")
                
                # Observe current state and decide irrigation
                depletion, RAW, should_irrigate = farm.irrigation_trigger(current_state['soil_water'], current_state['TAW_root'])
                irrigation_amount = farm.calculate_irrigation_requirement(depletion, RAW) if should_irrigate else 0.0
                
                # Update environment to next state
                day += 1
                farm.update_state(weather_forecast, day)
                
                # Get updated state for logging
                current_state = farm.get_state()
                
                # Log daily state
                logger.info(f"  Growth Stage: {current_state['growth_stage']}, Root Depth: {current_state['root_depth']:.3f}m, Kc: {current_state['Kc']:.2f}")
                logger.info(f"  ETc: {current_state['ETc']:.2f}mm, Soil Water: {current_state['soil_water']:.2f}mm, Moisture: {current_state['soil_moisture']:.2%}")
                logger.info(f"  Depletion: {current_state['depletion']:.2f}mm, RAW: {current_state['RAW']:.2f}mm, Irrigation: {current_state['irrigation_today']:.2f}mm")
                
            except Exception as e:
                logger.error(f"Error on day {day}: {str(e)}")
                break
        
        logger.info(f"Simulation completed. Final day: {day}, Final growth stage: {current_state['growth_stage']}")
        return current_state
        
    except Exception as e:
        logger.error(f"Fatal simulation error: {str(e)}")
        raise

if __name__ == "__main__":
    farmSimulation()
