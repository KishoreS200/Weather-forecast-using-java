import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI
from app.core.config import settings
from app.api.routes import router
from app.services.redis_connector import redis_service
from app.services.simulation_logic import run_simulation_loop
from app.core.logging import setup_logging

setup_logging()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await redis_service.connect()
    
    # Start simulation loop in background
    simulation_task = asyncio.create_task(run_simulation_loop(redis_service))
    # Start redis command subscriber in background
    subscriber_task = asyncio.create_task(redis_service.subscribe_commands())
    
    yield
    
    # Shutdown
    simulation_task.cancel()
    subscriber_task.cancel()
    await redis_service.close()

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan,
)

app.include_router(router, prefix=settings.API_V1_STR)

@app.get("/")
async def root():
    return {"message": "Simulator Service Running"}
