from typing import TypedDict

class CropConfig(TypedDict):
    name: str

    # Growth stage lengths (days)
    L_init: float
    L_dev: float
    L_mid: float
    L_late: float

    # Crop coefficients (FAO)
    Kc_init: float
    Kc_mid: float
    Kc_end: float

    # Root depth limits (meters)
    Zr_min: float
    Zr_max: float

    # Fraction of TAW that can be depleted before stress
    p: float


class SoilConfig(TypedDict):
    # Total Available Water per meter depth (mm/m)
    TAW_per_m: float


class StateConfig(TypedDict):
    # Time
    day: int                  # days since planting
    growth_stage: str         # initial/dev/mid/late

    # Crop variables
    root_depth: float        # Zr (m)
    Kc: float                # crop coefficient

    # Soil water variables
    soil_water: float        # SW (mm in root zone)
    soil_moisture: float     # fraction (0–1)

    # Water balance variables
    ETc: float               # crop evapotranspiration (mm/day)
    TAW_root: float         # max water in root zone (mm)
    RAW: float              # readily available water (mm)
    depletion: float        # D (mm)

    # Decision variable (model output)
    irrigation_today: float  # mm/day
