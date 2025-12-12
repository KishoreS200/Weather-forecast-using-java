import json
from typing import Dict, Any, List

def load_geojson(file_path: str) -> Dict[str, Any]:
    """
    Load a GeoJSON file and validate it's a FeatureCollection.
    """
    with open(file_path, 'r') as f:
        data = json.load(f)
        
    if data.get("type") != "FeatureCollection":
        raise ValueError("Invalid GeoJSON: Expected FeatureCollection")
        
    return data

def extract_city_features(geojson_data: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    Extract features relevant to the simulator.
    """
    features = []
    for feature in geojson_data.get("features", []):
        props = feature.get("properties", {})
        geom = feature.get("geometry", {})
        
        # Placeholder extraction logic
        extracted = {
            "id": props.get("id"),
            "type": geom.get("type"),
            "coordinates": geom.get("coordinates"),
            "traffic_capacity": props.get("traffic_capacity", 1.0)
        }
        features.append(extracted)
        
    return features
