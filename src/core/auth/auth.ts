import axios from 'axios';
import { ENV } from '../config/env';
import Storage from '../../shared/utils/storage';
import GlobalAxiosConfig from '../axios/GlobalAxiosConfig';

const AuthService = {
    doLogin: async (username: string, password: string) => {
        const payload = /^\d{10}$/.test(username)
            ? { method: "mobile", phoneNumber: username, password, platform: "student" }
            : { email: username, method: "email", password, platform: "student" };

        try {
            const res = await axios.post(`${ENV.API_BASE_URL}/api/auth/user/login`, payload);

            if (res.data.message === "Login successful") {
                const tokenValue = res.data.accessToken || res.data.access_token || res.data.token || '';

                await Storage.setItem("accessToken", tokenValue);
                await Storage.setItem("refreshToken", res.data.refreshToken || '');
                await Storage.setItem("userId", res.data.userId != null ? String(res.data.userId) : '');
                await Storage.setItem("username", username || '');
                if (res.data.platformId) {
                    await Storage.setItem("platformId", String(res.data.platformId));
                }
                if (res.data.organizationId) {
                    await Storage.setItem("organizationId", String(res.data.organizationId));
                }
                
                return res.data;
            }
            throw new Error(res.data.message || "Login failed");
        } catch (error: any) {
            const errorMessage = error?.response?.data?.message || error?.message || "Login failed. Please try again.";
            throw new Error(errorMessage);
        }
    },

    doLogout: async () => {
        await Storage.clear();
    },

    
    checkUserAuthorized: async (userId: string) => {
        try {
            const payload = { userId };
            
            const response = await GlobalAxiosConfig.post(
                '/api/admin/v2/authorize-student/check-user-authorized',
                payload
            );
            
            
            return response.data;
        } catch (error: any) {
            const errorMessage = error?.response?.data?.message || error?.message || "Failed to check user authorization";
            throw new Error(errorMessage);
        }
    },

    
    authorizeEmail: async (email: string) => {
        try {
            const payload = { email };
            
            const response = await GlobalAxiosConfig.post(
                '/api/admin/authorize-student/get-authorized-email-college',
                payload
            );
            
            
            return response.data;
        } catch (error: any) {
            const errorMessage = error?.response?.data?.message || error?.message || "Failed to verify email";
            throw new Error(errorMessage);
        }
    },

    
    checkAccountExists: async (type: 'phone' | 'email', value: string) => {
        try {
            const payload = type === 'phone' 
                ? { type: 'phone', phone: value }
                : { type: 'email', email: value };
            
            
            const response = await GlobalAxiosConfig.post(
                '/api/auth/user/account-exists',
                payload
            );
            
            
            return response.data;
        } catch (error: any) {
            if (error?.response?.data && error.response.data.exists === false) {
                return error.response.data;
            }
            const errorMessage = error?.response?.data?.message || error?.message || "Failed to check account";
            throw new Error(errorMessage);
        }
    },

    
    sendSmsOtp: async (phone: string) => {
        try {
            const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;
            
            const payload = { phone: formattedPhone };
            
            
            const response = await GlobalAxiosConfig.post(
                '/api/auth/sms/send-sms-otp-v1',
                payload
            );
            
            
            return response.data;
        } catch (error: any) {
            const errorMessage = error?.response?.data?.message || error?.message || "Failed to send OTP";
            throw new Error(errorMessage);
        }
    },

    
    verifySmsOtp: async (phone: string, otp: string) => {
        try {
            const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;
            
            const payload = { 
                phone: formattedPhone,
                otp: otp
            };
            
            
            const response = await GlobalAxiosConfig.post(
                '/api/auth/sms/verify-sms-otp-v1',
                payload
            );
            
            
            return response.data;
        } catch (error: any) {
            const errorMessage = error?.response?.data?.message || error?.response?.data?.error || error?.message || "Failed to verify OTP";
            throw new Error(errorMessage);
        }
    },

    
    register: async (userData: {
        email: string;
        firstName: string;
        lastName: string;
        mobileNumber: string;
        password: string;
        platform?: string;
        phase?: string;
    }) => {
        try {
            const payload = {
                email: userData.email,
                firstName: userData.firstName,
                lastName: userData.lastName,
                mobileNumber: userData.mobileNumber,
                password: userData.password,
                platform: userData.platform || 'student',
                ...(userData.phase && { phase: userData.phase }),
            };
            
            
            const response = await GlobalAxiosConfig.post(
                '/api/auth/user/register',
                payload
            );
            
            
            return response.data;
        } catch (error: any) {
            if (error?.response?.data) {
                const errorData = error.response.data;
            }
            throw error;
        }
    },
};

export default AuthService;


