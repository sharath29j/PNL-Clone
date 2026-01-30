import axios from 'axios';
import Storage from '../utils/storage';
import { ENV } from '../constants/env';
import { navigationRef } from '../navigation/AppNavigator';

// Create an Axios instance with global configurations
const GlobalAxiosConfig = axios.create({
    baseURL: ENV.API_BASE_URL,
});

// Axios request interceptor: Attach headers (like tokens) before sending the request
GlobalAxiosConfig.interceptors.request.use(
    async (config) => {
        // Attach Authorization token from AsyncStorage to every request
        const token = await Storage.getItem('accessToken');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Axios response interceptor: Handle errors globally
GlobalAxiosConfig.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        const isNetworkError = error.message === 'Network Error' ||
            error.code === 'ERR_NETWORK' ||
            error.code === 'ECONNABORTED' ||
            !error.response;

        if (isNetworkError) {
            if (navigationRef.isReady()) {
                // @ts-ignore
                navigationRef.navigate('NoConnection');
            }
            return Promise.reject(error);
        }

        // Handle Server Errors (500+) or other unexpected errors
        // Note: 401 (Unauthorized) handling was removed as per user request to disable session timeout

        return Promise.reject(error);
    }
);

export default GlobalAxiosConfig;
