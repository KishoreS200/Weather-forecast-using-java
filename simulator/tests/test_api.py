from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Simulator Service Running"}

def test_health_check():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

def test_get_status():
    response = client.get("/api/v1/status")
    assert response.status_code == 200
    data = response.json()
    assert "time_of_day" in data
    assert "traffic_density" in data

def test_update_parameters():
    new_density = 0.9
    response = client.post("/api/v1/parameters", json={"traffic_density": new_density})
    assert response.status_code == 200
    data = response.json()
    assert data["traffic_density"] == new_density
    
    # Verify it persists
    response = client.get("/api/v1/status")
    assert response.json()["traffic_density"] == new_density
