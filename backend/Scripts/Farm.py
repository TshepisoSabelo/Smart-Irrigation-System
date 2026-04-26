import pandas as pd
from Variables import CropConfig, SoilConfig, StateConfig
from Weather import get_daily_data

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

    def update_state(self, state: StateConfig) -> None:
        self.__state = state
        # Update state variables based on weather forecast and crop growth stage
        # This is where the core logic of the simulation will be implemented
        # For example, calculate ETc based on Kc and weather data, update soil water balance, etc.

    def get_state(self) -> StateConfig:
        return self.__state
    
    def get_crop(self) -> CropConfig:
        return self.__CROP
    def get_soil(self) -> SoilConfig:
        return self.__SOIL
    

    