import pandas as pd
import numpy as np
import logging
from Variables import CropConfig, SoilConfig, StateConfig
from Weather import get_daily_data

logger = logging.getLogger(__name__)

class Farm:
    #Crop variables
    __CROP:CropConfig

    #Soil Varibales
    __SOIL: SoilConfig

    #State variables
    __state: StateConfig

    def __init__(self, crop: CropConfig, soil: SoilConfig) -> None:
        self.__CROP = crop
        self.__SOIL = soil
        self.initialize()

    def initialize(self) -> None:
        self.__state = {}  # Initialize the state dict
        self.__state["day"] = 0
        self.__state["growth_stage"] = "initial"
        self.__state["root_depth"] = self.__CROP["Zr_min"]
        self.__state["Kc"] = self.__CROP["Kc_init"]
        self.__state["soil_water"] = self.__SOIL["TAW_per_m"] * self.__CROP["Zr_min"]
        self.__state["soil_moisture"] = 1.0
        self.__state["ETc"] = 0.0
        self.__state["TAW_root"] = self.__SOIL["TAW_per_m"] * self.__CROP["Zr_min"]
        self.__state["RAW"] = self.__CROP["p"] * self.__SOIL["TAW_per_m"] * self.__CROP["Zr_min"]
        self.__state["depletion"] = 0.0
        self.__state["irrigation_today"] = 0.0

    def update_crop_growth(self, day: int) -> str:
        """Calculate growth stage based on day of season"""
        L_total = self.__CROP['L_init'] + self.__CROP['L_dev'] + self.__CROP['L_mid'] + self.__CROP['L_late']
        
        if day <= self.__CROP['L_init']: 
            growth_stage = "initial"
        elif day <= self.__CROP['L_init'] + self.__CROP['L_dev']: 
            growth_stage = "development"
        elif day <= self.__CROP['L_init'] + self.__CROP['L_dev'] + self.__CROP['L_mid']: 
            growth_stage = "mid"
        else: 
            growth_stage = "late"

        return growth_stage

    def update_root_depth(self, growth_stage: str) -> float:
        """Update root depth based on growth stage"""
        if growth_stage == "initial":
            Zr = self.__CROP['Zr_min']
        elif growth_stage == "development":
            # Linear interpolation during development stage
            t_dev = (self.__CROP['L_init'] + self.__CROP['L_dev'] / 2) - self.__CROP['L_init']  # Mid-dev point
            Zr = self.__CROP['Zr_min'] + ((self.__CROP['Zr_max'] - self.__CROP['Zr_min']) * (t_dev / self.__CROP['L_dev']))
        else:
            Zr = self.__CROP['Zr_max']
        
        return Zr

    def update_Kc(self, day: int, growth_stage: str) -> float:
        """Calculate crop coefficient based on growth stage and day"""
        if growth_stage == "initial":
            kc = self.__CROP['Kc_init']
        elif growth_stage == "development":
            # Linear interpolation during development stage
            f = (day - self.__CROP['L_init']) / self.__CROP['L_dev']
            f = np.clip(f, 0, 1)  # Ensure f is between 0 and 1
            kc = self.__CROP['Kc_init'] + (self.__CROP['Kc_mid'] - self.__CROP['Kc_init']) * f
        elif growth_stage == "mid":
            kc = self.__CROP['Kc_mid']
        else:
            kc = self.__CROP['Kc_end']
        
        return kc

    def soil_water_capacity(self, Zr: float) -> float:
        """Calculate total available water in root zone"""
        TAW_root = self.__SOIL['TAW_per_m'] * Zr
        return TAW_root

    def water_gain(self, weather: pd.DataFrame, irrigation_today: float) -> float:
        """Calculate water gained from rain and irrigation"""
        if weather.empty or 'rain_sum' not in weather.columns:
            rain = 0.0
        else:
            rain = float(weather['rain_sum'].iloc[0]) if len(weather) > 0 else 0.0
        
        WG = rain + irrigation_today
        return WG

    def update_water_usage(self, kc: float, weather: pd.DataFrame) -> float:
        """Calculate crop evapotranspiration"""
        if weather.empty or 'evapotranspiration' not in weather.columns:
            logger.warning("Weather data missing evapotranspiration column")
            return 0.0
        
        ET0 = float(weather['evapotranspiration'].iloc[0]) if len(weather) > 0 else 0.0
        ETc = kc * ET0
        return ETc

    def update_soil_volume(self, WG: float, TAW_root: float, ETc: float) -> tuple:
        """Update soil water content and soil moisture fraction"""
        SW = self.__state['soil_water'] + WG - ETc
        SW = np.maximum(SW, 0.0)  # Ensure non-negative
        SW = np.minimum(SW, TAW_root)  # Cap at field capacity
        soil_moisture = SW / TAW_root if TAW_root > 0 else 0.0
        return float(SW), float(soil_moisture)

    def irrigation_trigger(self, SW: float, TAW_root: float) -> tuple:
        """Determine if irrigation is needed"""
        depletion = TAW_root - SW
        RAW = self.__CROP['p'] * TAW_root
        
        # Irrigation logic: trigger when depletion exceeds RAW
        should_irrigate = depletion > RAW
        
        return depletion, RAW, should_irrigate

    def calculate_irrigation_requirement(self, depletion: float, RAW: float) -> float:
        """Calculate irrigation amount needed to refill to field capacity"""
        if depletion > RAW:
            irrigation_amount = depletion  # Refill to field capacity
            return irrigation_amount
        return 0.0

    def update_state(self, weather: pd.DataFrame, day: int, irrigation_today: float) -> None:
        """Update the farm state based on weather, day, and irrigation action"""
        # Update crop parameters
        growth_stage = self.update_crop_growth(day)
        root_depth = self.update_root_depth(growth_stage)
        kc = self.update_Kc(day, growth_stage)
        TAW_root = self.soil_water_capacity(root_depth)
        
        # Update water balance
        water_gained = self.water_gain(weather, irrigation_today)
        ETc = self.update_water_usage(kc, weather)
        soil_water, soil_moisture = self.update_soil_volume(water_gained, TAW_root, ETc)
        
        # Irrigation decision (for logging/reference, but action is already taken)
        depletion, RAW, should_irrigate = self.irrigation_trigger(soil_water, TAW_root)
        irrigation_amount = self.calculate_irrigation_requirement(depletion, RAW)  # This could be used for next day
        
        # Update state
        self.__state['day'] = day
        self.__state['growth_stage'] = growth_stage
        self.__state['root_depth'] = root_depth
        self.__state['Kc'] = kc
        self.__state['TAW_root'] = TAW_root
        self.__state['soil_water'] = soil_water
        self.__state['soil_moisture'] = soil_moisture
        self.__state['RAW'] = RAW
        self.__state['depletion'] = depletion
        self.__state['ETc'] = ETc
        self.__state['irrigation_today'] = irrigation_today  # The action taken

    def get_state(self) -> StateConfig:
        return self.__state.copy()
    
    def get_crop(self) -> CropConfig:
        return self.__CROP
    
    def get_soil(self) -> SoilConfig:
        return self.__SOIL
    

    