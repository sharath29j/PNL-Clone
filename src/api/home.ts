import GlobalAxiosConfig from './GlobalAxiosConfig';
import Storage from '../utils/storage';

export const HomeService = {
    /**
     * POST /api/lms/enrol/add-user
     * Enrolls a user in the LMS after registration
     * Request body: { userId: string, email: string, firstName: string, lastName: string, branchId: number, collegeId: string }
     */
    addUser: async (userData: {
        userId: string;
        email: string;
        firstName: string;
        lastName: string;
        branchId: number;
        collegeId: string;
    }) => {
        try {
            const response = await GlobalAxiosConfig.post(
                '/api/lms/enrol/add-user',
                userData
            );
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    checkEnrol: async () => {
        try {
            const userId = await Storage.getItem('userId');
            if (!userId) {
                throw new Error('User ID not found');
            }

            const response = await GlobalAxiosConfig.post(
                '/api/student/v1/home/check-enrol',
                { userId }
            );
            return response.data;
        } catch (error) {
            throw error;
        }
    },


    getEnrollCourse: async () => {
        try {
            const userId = await Storage.getItem('userId');
            const email = await Storage.getItem('username');


            if (!userId) {
                throw new Error('User ID not found');
            }

            if (!email) {
                throw new Error('Email not found');
            }

            const requestPayload = { email, userId };

            const response = await GlobalAxiosConfig.post(
                '/api/lms/enrol/get-enroll-course',
                requestPayload
            );
            if (Array.isArray(response.data)) {
                return response.data;
            } else if (response.data && Array.isArray(response.data.courses)) {
                return response.data.courses;
            } else if (response.data && Array.isArray(response.data.data)) {
                return response.data.data;
            } else {
                return response.data;
            }
        } catch (error: any) {
            throw error;
        }
    },


    getCourseView: async (courseId: string) => {
        try {
            const userId = await Storage.getItem('userId');
            if (!userId) {
                throw new Error('User ID not found');
            }

            if (!courseId) {
                throw new Error('Course ID is required');
            }


            const requestPayload = { courseId, userId };

            console.log('API Request: /api/lms/course/course-view', JSON.stringify(requestPayload));
            const response = await GlobalAxiosConfig.post(
                '/api/lms/course/course-view',
                requestPayload
            );
            if (response.data) {
                console.log('API Response: /api/lms/course/course-view', JSON.stringify(response.data));
            }

            return response.data;
        } catch (error: any) {
            throw error;
        }
    },


    getRoleRecommendationFAQs: async () => {
        try {

            const response = await GlobalAxiosConfig.get(
                '/api/student/faqs/page/role-recommendation'
            );


            return response.data;
        } catch (error: any) {
            throw error;
        }
    },

    getRoleRecommendation: async () => {
        try {
            const userId = await Storage.getItem('userId');
            if (!userId) {
                throw new Error('User ID not found');
            }


            const response = await GlobalAxiosConfig.post(
                '/api/student/role-recommendation/recommend',
                { userId }
            );


            return response.data;
        } catch (error: any) {
            throw error;
        }
    },

    reportIssueAxios: async (formData: FormData) => {
        try {
            const response = await GlobalAxiosConfig.post(
                '/api/student/report-issue/tickets',
                formData,
                {
                    transformRequest: (data: any) => data,
                }
            );


            return response.data;
        } catch (error: any) {
            throw error;
        }
    },



    reportIssue: async (formData: FormData) => {
        try {
            const baseUrl = GlobalAxiosConfig.defaults.baseURL;
            const url = `${baseUrl}/api/student/report-issue/tickets`;
            const token = await Storage.getItem('accessToken');

            const headers: any = {};
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const response = await fetch(url, {
                method: 'POST',
                body: formData,
                headers: headers
            });

            const responseText = await response.text();


            if (!response.ok) {
                throw new Error(`Request failed with status ${response.status}: ${responseText}`);
            }

            try {
                return JSON.parse(responseText);
            } catch (e) {
                return responseText;
            }
        } catch (error: any) {
            throw error;
        }
    },
    getLessonContent: async (lessonId: string) => {
        try {
            const userId = await Storage.getItem('userId');
            if (!userId) {
                throw new Error('User ID not found');
            }

            console.log('API Request: /api/lms/lj/contents/lesson', JSON.stringify({ lessonId, userId }));
            const response = await GlobalAxiosConfig.post(
                '/api/lms/lj/contents/lesson',
                { lessonId, userId }
            );

            return response.data;
        } catch (error: any) {
            throw error;
        }
    },
};

export default HomeService;


