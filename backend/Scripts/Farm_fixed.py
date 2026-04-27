import pandas as pd
import numpy as np
import logging
from Variables import CropConfig, SoilConfig, StateConfig

logger = logging.getLogger(__name__)


class Farm:
    # Crop variables
    __CROP: CropConfig

    # Soil variables
    __SOIL: SoilConfig

    # State variables
    __state: StateConfig

    def __init__(self, crop: CropConfig, soil: SoilConfig) -> None:
        self.__CROP = crop
        self.__SOIL = soil
        self.initialize()

    def initialize(self) -> None:
        """Initialize farm state at the start of the season."""
        initial_root_depth = self.__CROP["Zr_min"]
        initial_TAW_root = self.__SOIL["TAW_per_m"] * initial_root_depth *1000
        initial_RAW = self.__CROP["p"] * initial_TAW_root

        self.__state = {}
        self.__state["day"] = 0
        self.__state["growth_stage"] = "initial"
        self.__state["root_depth"] = initial_root_depth
        self.__state["Kc"] = self.__CROP["Kc_init"]
        self.__state["TAW_root"] = initial_TAW_root
        self.__state["RAW"] = initial_RAW
        self.__state["soil_water"] = initial_TAW_root
        self.__state["soil_moisture"] = 1.0
        self.__state["depletion"] = 0.0
        self.__state["ETc"] = 0.0
        self.__state["rain_today"] = 0.0
        self.__state["irrigation_today"] = 0.0
        self.__state["should_irrigate"] = False

    def update_crop_growth(self, day: int) -> str:
        """Calculate growth stage based on day of season."""
        if day <= self.__CROP["L_init"]:
            return "initial"
        elif day <= self.__CROP["L_init"] + self.__CROP["L_dev"]:
            return "development"
        elif day <= self.__CROP["L_init"] + self.__CROP["L_dev"] + self.__CROP["L_mid"]:
            return "mid"
        else:
            return "late"

    def update_root_depth(self, day: int, growth_stage: str) -> float:
        """Update root depth based on day and growth stage."""
        if growth_stage == "initial":
            return float(self.__CROP["Zr_min"])

        if growth_stage == "development":
            # Root depth increases gradually during the development stage.
            f = (day - self.__CROP["L_init"]) / self.__CROP["L_dev"]
            f = np.clip(f, 0, 1)

            Zr = self.__CROP["Zr_min"] + (
                self.__CROP["Zr_max"] - self.__CROP["Zr_min"]
            ) * f
            return float(Zr)

        return float(self.__CROP["Zr_max"])

    def update_Kc(self, day: int, growth_stage: str) -> float:
        """Calculate crop coefficient based on growth stage and day."""
        if growth_stage == "initial":
            return float(self.__CROP["Kc_init"])

        if growth_stage == "development":
            # Kc increases gradually from Kc_init to Kc_mid during development.
            f = (day - self.__CROP["L_init"]) / self.__CROP["L_dev"]
            f = np.clip(f, 0, 1)

            kc = self.__CROP["Kc_init"] + (
                self.__CROP["Kc_mid"] - self.__CROP["Kc_init"]
            ) * f
            return float(kc)

        if growth_stage == "mid":
            return float(self.__CROP["Kc_mid"])

        return float(self.__CROP["Kc_end"])

    def soil_water_capacity(self, root_depth: float) -> float:
        """Calculate total available water in the root zone."""
        return float(self.__SOIL["TAW_per_m"] * root_depth * 1000)  # Convert m to mm

    def get_rainfall(self, weather: pd.DataFrame) -> float:
        """Get rainfall amount from weather data."""
        if weather.empty or "rain_sum" not in weather.columns:
            return 0.0

        return float(weather["rain_sum"].iloc[0]) if len(weather) > 0 else 0.0

    def update_water_usage(self, kc: float, weather: pd.DataFrame) -> float:
        """Calculate crop evapotranspiration: ETc = Kc * ET0."""
        if weather.empty or "evapotranspiration" not in weather.columns:
            logger.warning("Weather data missing evapotranspiration column")
            return 0.0

        ET0 = float(weather["evapotranspiration"].iloc[0]) if len(weather) > 0 else 0.0
        return float(kc * ET0)

    def update_soil_volume(self, water_gained: float, TAW_root: float, ETc: float) -> tuple[float, float]:
        """Update soil water content and soil moisture fraction."""
        soil_water = self.__state["soil_water"] + water_gained - ETc
        soil_water = np.clip(soil_water, 0.0, TAW_root)

        soil_moisture = soil_water / TAW_root if TAW_root > 0 else 0.0
        return float(soil_water), float(soil_moisture)

    def irrigation_trigger(self, soil_water: float, TAW_root: float) -> tuple[float, float, bool]:
        """Determine if irrigation is needed."""
        depletion = TAW_root - soil_water
        RAW = self.__CROP["p"] * TAW_root
        should_irrigate = depletion > RAW

        return float(depletion), float(RAW), bool(should_irrigate)

    def calculate_irrigation_requirement(self, depletion: float, RAW: float) -> float:
        """Calculate irrigation needed to refill the root zone to field capacity."""
        if depletion > RAW:
            return float(depletion)

        return 0.0

    def update_state(self, weather: pd.DataFrame, day: int) -> None:
        """
        Update the farm state for one day.

        Daily order:
        1. Update crop stage, root depth, Kc, and root-zone water capacity.
        2. Apply natural water balance: rainfall - ETc.
        3. Check depletion against RAW.
        4. If needed, irrigate on the same day.
        5. Save final soil water, moisture, depletion, and irrigation state.
        """
        # 1. Update crop parameters
        growth_stage = self.update_crop_growth(day)
        root_depth = self.update_root_depth(day, growth_stage)
        kc = self.update_Kc(day, growth_stage)
        TAW_root = self.soil_water_capacity(root_depth)

        # 2. Apply rainfall and crop water use first
        rain_today = self.get_rainfall(weather)
        ETc = self.update_water_usage(kc, weather)
        soil_water, _ = self.update_soil_volume(rain_today, TAW_root, ETc)

        # 3. Check whether irrigation is needed after rainfall and ETc
        depletion, RAW, should_irrigate = self.irrigation_trigger(soil_water, TAW_root)
        irrigation_today = self.calculate_irrigation_requirement(depletion, RAW)

        logger.info(
            f"Before Irrigation | "
            f"TAW_root: {TAW_root:.2f}mm, "
            f"Soil Water: {soil_water:.2f}mm, "
            f"Depletion: {depletion:.2f}mm, "
            f"RAW: {RAW:.2f}mm, "
            f"Should Irrigate: {should_irrigate}"
        )
        # 4. Apply irrigation on the same day
        if should_irrigate:
            soil_water = min(soil_water + irrigation_today, TAW_root)

        # 5. Recalculate final moisture and depletion after irrigation
        soil_moisture = soil_water / TAW_root if TAW_root > 0 else 0.0
        final_depletion = TAW_root - soil_water

        # 6. Update state
        self.__state["day"] = day
        self.__state["growth_stage"] = growth_stage
        self.__state["root_depth"] = root_depth
        self.__state["Kc"] = kc
        self.__state["TAW_root"] = TAW_root
        self.__state["soil_water"] = float(soil_water)
        self.__state["soil_moisture"] = float(soil_moisture)
        self.__state["RAW"] = RAW
        self.__state["depletion"] = float(final_depletion)
        self.__state["ETc"] = ETc
        self.__state["rain_today"] = rain_today
        self.__state["irrigation_today"] = irrigation_today
        self.__state["should_irrigate"] = should_irrigate

    def get_state(self) -> StateConfig:
        return self.__state.copy()

    def get_crop(self) -> CropConfig:
        return self.__CROP

    def get_soil(self) -> SoilConfig:
        return self.__SOIL
