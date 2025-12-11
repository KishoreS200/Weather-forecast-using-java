import { config } from 'dotenv';
import { resolve } from 'path';

// Load environment variables from .env file
export function loadEnv(): void {
  const envPath = resolve(process.cwd(), '.env');
  config({ path: envPath });
}

// Get environment variable with optional default value
export function getEnv(key: string, defaultValue?: string): string {
  const value = process.env[key];
  if (value === undefined) {
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new Error(`Environment variable ${key} is not defined`);
  }
  return value;
}

// Get environment variable as number
export function getEnvNumber(key: string, defaultValue?: number): number {
  const value = getEnv(key);
  const num = Number(value);
  if (isNaN(num)) {
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new Error(`Environment variable ${key} is not a valid number`);
  }
  return num;
}

// Get environment variable as boolean
export function getEnvBoolean(key: string, defaultValue?: boolean): boolean {
  const value = getEnv(key);
  if (value.toLowerCase() === 'true') return true;
  if (value.toLowerCase() === 'false') return false;
  if (defaultValue !== undefined) {
    return defaultValue;
  }
  throw new Error(`Environment variable ${key} is not a valid boolean`);
}
