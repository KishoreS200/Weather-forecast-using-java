from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import List, Dict
from app.api.models import SimulationStatus, UpdateParameters, HealthCheck
from app.services.simulation_logic import simulator_state
from app.core.config import settings

router = APIRouter()

@router.get("/health", response_model=HealthCheck)
async def health():
    return {"status": "ok"}

@router.get("/status", response_model=SimulationStatus)
async def get_status():
    return simulator_state.to_dict()

@router.post("/parameters", response_model=SimulationStatus)
async def update_parameters(params: UpdateParameters):
    settings.TRAFFIC_DENSITY = params.traffic_density
    simulator_state.traffic_density = params.traffic_density
    return simulator_state.to_dict()

@router.get("/history")
async def get_history() -> List[Dict]:
    return simulator_state.history

@router.websocket("/ws/status")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            await websocket.send_json(simulator_state.to_dict())
            import asyncio
            await asyncio.sleep(settings.SIMULATION_INTERVAL)
    except WebSocketDisconnect:
        pass
