import { Alert } from 'react-native';

export interface ApiError {
    message: string;
    fieldErrors?: Record<string, string>;
    statusCode?: number;
}

/**
 * Parses API errors into a standardized format.
 * Handles generic HTTP status codes and specific validation formats (Strapi, etc.).
 */
export const parseApiError = (error: any): ApiError => {
    let message = 'An unexpected error occurred.';
    let fieldErrors: Record<string, string> | undefined;
    let statusCode = error?.response?.status;

    // Handle Network Errors / Timeouts
    if (!error.response) {
        if (error.code === 'ECONNABORTED') {
            return { message: 'Request timed out. Please check your connection.', statusCode: 408 };
        }
        if (error.message === 'Network Error') {
            return { message: 'Network error. Please check your internet connection.', statusCode: 0 };
        }
    }

    // Handle 400/422 Validation Errors
    if (statusCode === 400 || statusCode === 422) {
        const data = error.response.data;

        // Strapi v4 format
        if (data?.error?.details?.errors) {
            fieldErrors = {};
            data.error.details.errors.forEach((err: any) => {
                const field = err.path?.[0] || 'global';
                fieldErrors![field] = err.message;
            });
            message = 'Please correct the highlighted errors.';
        }
        // Simple error object format
        else if (data?.errors && typeof data.errors === 'object') {
            fieldErrors = {};
            Object.keys(data.errors).forEach(key => {
                fieldErrors![key] = Array.isArray(data.errors[key]) ? data.errors[key][0] : data.errors[key];
            });
            message = data.message || 'Validation failed.';
        }
        // Fallback message
        else {
            message = data?.error?.message || data?.message || 'Validation failed.';
        }
    } else if (statusCode === 401) {
        message = 'Unauthorized. Please login again.';
    } else if (statusCode === 403) {
        message = 'You do not have permission to perform this action.';
    } else if (statusCode === 404) {
        message = 'Resource not found.';
    } else if (statusCode >= 500) {
        message = 'Server error. Please try again later.';
    } else if (error?.response?.data?.message) {
        message = error.response.data.message;
    }

    return { message, fieldErrors, statusCode };
};

/**
 * Helper to show an alert for global API errors found in the parsed object.
 */
export const showApiErrorAlert = (error: any) => {
    const parsed = parseApiError(error);
    if (!parsed.fieldErrors) { // Only show alert if it's not a field-specific validation error
        Alert.alert('Error', parsed.message);
    }
};
