from http.client import responses

import pandas as pd
from pandas import DataFrame
import requests_cache
from retry_requests import retry
import openmeteo_requests

# Setup the Open-Meteo API client with cache and retry on error
cache_session = requests_cache.CachedSession('.cache', expire_after = 3600)
retry_session = retry(cache_session, retries = 5, backoff_factor = 0.2)
openmeteo = openmeteo_requests.Client(session = retry_session)

# Make sure all required weather variables are listed here
# The order of variables in hourly or daily is important to assign them correctly below
url = "https://api.open-meteo.com/v1/forecast"

def _get_coordinates(location:str):
	geocoding_url = "https://geocoding-api.open-meteo.com/v1/search"
	geocoding_params = {"name": location, "count": 1}
	try:
		geocoding_response = cache_session.get(geocoding_url, params = geocoding_params)
		geocoding_response.raise_for_status()
	except Exception as e:
		raise RuntimeError(f"Failed to fetch geocoding data: {str(e)}")
	
	geocoding_data = geocoding_response.json()
	if geocoding_data["results"]:
		latitude = geocoding_data["results"][0]["latitude"]
		longitude = geocoding_data["results"][0]["longitude"]
		print(geocoding_data["results"][0]["name"] + ", " + geocoding_data["results"][0]["country"])
		return latitude, longitude
	else:
		raise ValueError(f"Location '{location}' not found")
    

def get_daily_data(location) -> DataFrame:
	latitude, longitude = _get_coordinates(location)
	features = [
		"visibility_max", 
		"visibility_min", 
		"pressure_msl_max", 
		"vapour_pressure_deficit_max", 
		"wet_bulb_temperature_2m_min", 
		"wet_bulb_temperature_2m_max", 
		"temperature_2m_mean", 
		"weather_code", 
		"temperature_2m_min", 
		"rain_sum", 
		"sunshine_duration", 
		"precipitation_hours", 
		"daylight_duration", 
		"temperature_2m_max", 
		"et0_fao_evapotranspiration", 
		"leaf_wetness_probability_mean", 
		"relative_humidity_2m_mean", 
		"wind_speed_10m_mean"
	]
	params = {
		"latitude": latitude,
		"longitude": longitude,
		"daily": features,
		"past_days": 0,
		"forecast_days": 1,
		"timezone": "auto",
	}

	try:
		responses = openmeteo.weather_api(url, params = params)
		response = responses[0]
	except Exception as e:
		raise RuntimeError(f"Failed to fetch weather data: {str(e)}")

	# Process first location. Add a for-loop for multiple locations or weather models
	print(f"Coordinates: {response.Latitude()}°N {response.Longitude()}°E")
	print(f"Elevation: {response.Elevation()} m asl")
	print(f"Timezone: {response.Timezone()}{response.TimezoneAbbreviation()}")
	print(f"Timezone difference to GMT+0: {response.UtcOffsetSeconds()}s")

	# Process daily data. The order of variables needs to be the same as requested.
	daily = response.Daily()
	daily_relative_humidity_2m_mean = daily.Variables(0).ValuesAsNumpy()
	daily_wind_speed_10m_mean = daily.Variables(1).ValuesAsNumpy()
	daily_precipitation_probability_mean = daily.Variables(2).ValuesAsNumpy()
	daily_leaf_wetness_probability_mean = daily.Variables(3).ValuesAsNumpy()
	daily_weather_code = daily.Variables(4).ValuesAsNumpy()
	daily_temperature_2m_max = daily.Variables(5).ValuesAsNumpy()
	daily_temperature_2m_min = daily.Variables(6).ValuesAsNumpy()
	daily_temperature_2m_mean = daily.Variables(7).ValuesAsNumpy()
	daily_sunshine_duration = daily.Variables(8).ValuesAsNumpy()
	daily_daylight_duration = daily.Variables(9).ValuesAsNumpy()
	daily_rain_sum = daily.Variables(10).ValuesAsNumpy()
	daily_precipitation_hours = daily.Variables(11).ValuesAsNumpy()
	daily_et0_fao_evapotranspiration = daily.Variables(12).ValuesAsNumpy()

	daily_data = {"date": pd.date_range(
		start = pd.to_datetime(daily.Time() + response.UtcOffsetSeconds(), unit = "s", utc = True),
		end = pd.to_datetime(daily.TimeEnd() + response.UtcOffsetSeconds(), unit = "s", utc = True),
		freq = pd.Timedelta(seconds = daily.Interval()),
		inclusive = "left"
	)}

	daily_data["relative_humidity_2m_mean"] = daily_relative_humidity_2m_mean
	daily_data["wind_speed_10m_mean"] = daily_wind_speed_10m_mean
	daily_data["precipitation_probability_mean"] = daily_precipitation_probability_mean
	daily_data["leaf_wetness_probability_mean"] = daily_leaf_wetness_probability_mean
	daily_data["weather_code"] = daily_weather_code
	daily_data["temperature_2m_max"] = daily_temperature_2m_max
	daily_data["temperature_2m_min"] = daily_temperature_2m_min
	daily_data["temperature_2m_mean"] = daily_temperature_2m_mean
	daily_data["sunshine_duration"] = daily_sunshine_duration
	daily_data["daylight_duration"] = daily_daylight_duration
	daily_data["rain_sum"] = daily_rain_sum
	daily_data["precipitation_hours"] = daily_precipitation_hours
	daily_data["evapotranspiration"] = daily_et0_fao_evapotranspiration

	daily_dataframe = pd.DataFrame(data = daily_data)
	return daily_dataframe