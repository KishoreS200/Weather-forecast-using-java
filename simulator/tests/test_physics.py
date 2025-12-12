import pytest
from app.services.simulation_logic import SimulationState
from app.core.config import settings

def test_simulation_state_initialization():
    state = SimulationState()
    assert state.time_of_day == 8.0
    assert state.traffic_density == settings.TRAFFIC_DENSITY
    assert state.solar_output == 0.0

def test_simulation_update():
    state = SimulationState()
    initial_time = state.time_of_day
    state.update()
    
    # Time should advance
    expected_time = (initial_time + settings.SIMULATION_INTERVAL / 3600.0) % 24.0
    assert abs(state.time_of_day - expected_time) < 0.0001
    
    # History should be populated
    assert len(state.history) == 1

def test_solar_output():
    state = SimulationState()
    # Set time to Noon
    state.time_of_day = 12.0
    state.update() # Trigger calculation
    # Just check if solar output was calculated (might be overwritten by update logic if update advances time first)
    # The update function updates time FIRST.
    # So if we set time to 12.0, update will change it to 12.00027 or so.
    # Solar should be > 0.
    assert state.solar_output > 0

    # Set time to Midnight
    state.time_of_day = 0.0
    state.update()
    assert state.solar_output == 0
