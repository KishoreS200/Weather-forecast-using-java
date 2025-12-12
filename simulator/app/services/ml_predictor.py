import numpy as np
from sklearn.linear_model import LinearRegression
import joblib
import os

class DemandPredictor:
    def __init__(self):
        self.model = LinearRegression()
        self.is_trained = False
        # Dummy initialization training
        X = np.array([[0], [6], [12], [18], [24]])  # Time of day
        y = np.array([10, 20, 80, 60, 10])          # Dummy load
        self.train(X, y)

    def train(self, X, y):
        """
        Train the linear regression model.
        X: Feature matrix (e.g., time of day, traffic density)
        y: Target vector (charging load)
        """
        self.model.fit(X, y)
        self.is_trained = True

    def predict(self, hour: float) -> float:
        """
        Predict charging load for a given hour (0-24).
        """
        if not self.is_trained:
            return 0.0
        prediction = self.model.predict(np.array([[hour]]))
        return max(0.0, prediction[0]) # Ensure non-negative

# Global instance
predictor = DemandPredictor()
