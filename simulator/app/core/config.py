from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "Simulator Service"
    API_V1_STR: str = "/api/v1"
    
    REDIS_URL: str = "redis://localhost:6379/0"
    SIMULATION_INTERVAL: float = 1.0  # seconds
    
    # Simulation Parameters
    TRAFFIC_DENSITY: float = 0.5
    SOLAR_EFFICIENCY: float = 0.2
    
    model_config = SettingsConfigDict(env_file=".env")

settings = Settings()
