import asyncio
import random
import math
from typing import Dict, List
import logging

from app.core.config import settings
from app.services.ml_predictor import predictor

logger = logging.getLogger(__name__)

class SimulationState:
    def __init__(self):
        self.time_of_day = 8.0  # Start at 8 AM
        self.traffic_density = settings.TRAFFIC_DENSITY
        self.solar_output = 0.0
        self.ev_queue_length = 0
        self.pollution_heatmap: Dict[str, float] = {} # "x,y" -> pollution level
        self.charging_load_forecast = 0.0
        self.history: List[Dict] = []
        
    def update(self):
        # Update time
        self.time_of_day = (self.time_of_day + (settings.SIMULATION_INTERVAL / 3600.0)) % 24.0
        
        # Solar Energy (peak at noon)
        # Simple curve: max at 12, 0 at 6 and 18
        if 6 <= self.time_of_day <= 18:
            self.solar_output = 100 * math.sin((self.time_of_day - 6) * math.pi / 12) * settings.SOLAR_EFFICIENCY
        else:
            self.solar_output = 0.0

        # Traffic Simulation (random fluctuation around base density)
        # Peak traffic at 8-9 AM and 5-6 PM
        is_rush_hour = (8 <= self.time_of_day <= 9) or (17 <= self.time_of_day <= 18)
        current_density_factor = 1.5 if is_rush_hour else 1.0
        self.traffic_density = min(1.0, max(0.0, settings.TRAFFIC_DENSITY * current_density_factor + random.uniform(-0.1, 0.1)))

        # EV Charging Queue
        # Arrivals depend on traffic
        new_arrivals = int(self.traffic_density * 5)
        processed = 2 # Process 2 cars per tick
        self.ev_queue_length = max(0, self.ev_queue_length + new_arrivals - processed)

        # Pollution Dispersion (simplified 5x5 grid)
        # Sources: Traffic. Sinks: Dispersion over time.
        for x in range(5):
            for y in range(5):
                key = f"{x},{y}"
                current = self.pollution_heatmap.get(key, 0.0)
                # Add pollution based on traffic
                added = self.traffic_density * 10
                # Disperse
                current = current * 0.9 + added * 0.1
                self.pollution_heatmap[key] = round(current, 2)

        # ML Prediction
        self.charging_load_forecast = predictor.predict(self.time_of_day)

        # Append to history
        self.history.append(self.to_dict())
        if len(self.history) > 1000:
            self.history.pop(0)

    def to_dict(self):
        return {
            "time_of_day": self.time_of_day,
            "traffic_density": self.traffic_density,
            "solar_output": self.solar_output,
            "ev_queue_length": self.ev_queue_length,
            "pollution_heatmap": self.pollution_heatmap,
            "charging_load_forecast": self.charging_load_forecast
        }

simulator_state = SimulationState()

async def run_simulation_loop(redis_client=None):
    logger.info("Starting simulation loop")
    while True:
        try:
            simulator_state.update()
            state = simulator_state.to_dict()
            
            # Publish to Redis if available
            if redis_client:
                await redis_client.publish("simulator:telemetry", str(state))
                
            logger.debug(f"Simulation tick: {state}")
        except Exception as e:
            logger.error(f"Error in simulation loop: {e}")
            
        await asyncio.sleep(settings.SIMULATION_INTERVAL)
