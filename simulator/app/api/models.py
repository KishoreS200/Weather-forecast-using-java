from pydantic import BaseModel
from typing import Dict

class SimulationStatus(BaseModel):
    time_of_day: float
    traffic_density: float
    solar_output: float
    ev_queue_length: int
    pollution_heatmap: Dict[str, float]
    charging_load_forecast: float

class UpdateParameters(BaseModel):
    traffic_density: float

class HealthCheck(BaseModel):
    status: str
