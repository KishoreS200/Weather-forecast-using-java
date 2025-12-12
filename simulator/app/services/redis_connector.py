import redis.asyncio as redis
import logging
import asyncio
import json
from app.core.config import settings
from app.services.simulation_logic import simulator_state

logger = logging.getLogger(__name__)

class RedisService:
    def __init__(self):
        self.redis: redis.Redis = None
        self.pubsub = None

    async def connect(self):
        try:
            self.redis = redis.from_url(settings.REDIS_URL, encoding="utf-8", decode_responses=True)
            await self.redis.ping()
            logger.info("Connected to Redis")
        except Exception as e:
            logger.error(f"Failed to connect to Redis: {e}")
            # We keep the client instance to allow reconnection attempts later by the library

    async def close(self):
        if self.redis:
            await self.redis.close()

    async def publish(self, channel: str, message: str):
        if self.redis:
            try:
                await self.redis.publish(channel, message)
            except Exception as e:
                logger.error(f"Failed to publish to Redis: {e}")

    async def subscribe_commands(self):
        if not self.redis:
            return
        
        try:
            self.pubsub = self.redis.pubsub()
            await self.pubsub.subscribe("simulator:commands")
            logger.info("Subscribed to simulator:commands")

            async for message in self.pubsub.listen():
                if message["type"] == "message":
                    await self.handle_command(message["data"])
        except Exception as e:
            logger.error(f"Error in subscription loop: {e}")
            # Retry logic could go here

    async def handle_command(self, command_data: str):
        try:
            logger.info(f"Received command: {command_data}")
            # Example command: {"action": "set_traffic", "value": 0.8}
            cmd = json.loads(command_data)
            action = cmd.get("action")
            
            if action == "set_traffic":
                # We update the settings or state directly
                # For now let's update settings (though settings are usually constant)
                # or update state directly.
                val = float(cmd.get("value", 0.5))
                settings.TRAFFIC_DENSITY = val
                simulator_state.traffic_density = val
                logger.info(f"Updated traffic density to {val}")
                
        except json.JSONDecodeError:
            logger.error("Invalid JSON command")
        except Exception as e:
            logger.error(f"Error handling command: {e}")

redis_service = RedisService()
