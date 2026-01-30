import Constants from 'expo-constants';

/**
 * Environment Configuration
 * 
 * This file reads environment variables from Expo's configuration (app.config.ts).
 * 
 * IMPORTANT:
 * 1. Values are injected at build time via app.config.ts
 * 2. NO hardcoded secrets or URLs allowed in this file
 * 3. Ensure .env files are properly configured and gitignored
 */

// Type-safe environment configuration
interface EnvironmentConfig {
    API_BASE_URL: string;
    ENV: 'development' | 'staging' | 'production';
    IS_DEV: boolean;
    IS_PROD: boolean;
}

/**
 * Gets the API Base URL from Expo Config
 * Throws strict error if missing to prevent silent failures or security leaks
 */
function getApiBaseUrl(): string {
    // 1. Try Expo Constants (from app.config.ts extra) - Primary Method
    const urlFromConfig = Constants.expoConfig?.extra?.API_BASE_URL;

    // 2. Try process.env directly (Expo 49+ style) - Secondary Method
    const urlFromEnv = process.env.EXPO_PUBLIC_API_BASE_URL;

    const url = urlFromConfig || urlFromEnv;

    if (!url) {
        throw new Error(
            'CRITICAL SECURITY ERROR: API_BASE_URL is not defined.\n' +
            'Check your .env file and app.config.ts configuration.\n' +
            'Ensure EXPO_PUBLIC_API_BASE_URL is set in your .env file.'
        );
    }

    return url;
}

function getEnvironment(): EnvironmentConfig['ENV'] {
    const env = Constants.expoConfig?.extra?.ENV || process.env.EXPO_PUBLIC_ENV || 'development';
    return env as EnvironmentConfig['ENV'];
}

// Get values (will throw if missing)
const API_BASE_URL_VALUE = getApiBaseUrl();
const ENV_VALUE = getEnvironment();

/**
 * Environment Configuration Object
 * 
 * All configuration values should be accessed through this object
 */
export const ENV: EnvironmentConfig = {
    API_BASE_URL: API_BASE_URL_VALUE,
    ENV: ENV_VALUE,
    IS_DEV: ENV_VALUE === 'development',
    IS_PROD: ENV_VALUE === 'production',
};

// Log configuration in development
if (__DEV__) {
    console.log('🔒 Environment Loaded:', {
        ENV: ENV.ENV,
        API_BASE_URL: '***' + (ENV.API_BASE_URL ? ENV.API_BASE_URL.slice(-10) : ''), // Masked logging
        IS_DEV: ENV.IS_DEV,
    });
}

Object.freeze(ENV);

export const { API_BASE_URL, IS_DEV, IS_PROD } = ENV;

export default ENV;
