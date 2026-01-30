import GlobalAxiosConfig from './GlobalAxiosConfig';
import Storage from '../utils/storage';

export const AssessmentService = {


    attemptQuiz: async (payload: {
        page: 'start' | 'question-submit' | 'quiz-submit' | 'score' | 'section-submit';
        userId?: string;
        lessonId?: string;
        attemptId?: string;
        questionId?: string;
        chosenAnswer?: string[];
        status?: 'submitted' | 'toReview' | 'notSubmitted';
        section?: string;
        qdata?: Array<{
            questionId: string;
            chosenAnswer: string[];
            status: 'submitted' | 'toReview' | 'notSubmitted';
            section?: string;
        }>;
    }) => {
        try {
            if (!payload.userId) {
                const userId = await Storage.getItem('userId');
                if (userId) {
                    payload.userId = userId;
                }
            }


            console.log('API Request: /api/lms/attempt/quiz', JSON.stringify(payload));
            const response = await GlobalAxiosConfig.post(
                '/api/lms/attempt/quiz',
                payload
            );
            return response.data;
        } catch (error: any) {
            throw error;
        }
    },


    getLessonContents: async (lessonId: string) => {
        try {
            const userId = await Storage.getItem('userId');
            if (!userId) {
                throw new Error('User ID not found');
            }

            if (!lessonId) {
                throw new Error('Lesson ID is required');
            }

            const requestPayload = { lessonId, userId };
            const response = await GlobalAxiosConfig.post(
                '/api/lms/lj/contents/lesson',
                requestPayload
            );

            const responseData = response.data?.quiz_data || response.data;
            return responseData;
        } catch (error: any) {
            throw error;
        }
    },


    getStemLessonContents: async (lessonId: string) => {
        try {
            const userId = await Storage.getItem('userId');
            if (!userId) {
                throw new Error('User ID not found');
            }

            if (!lessonId) {
                throw new Error('Lesson ID is required');
            }


            const requestPayload = { lessonId, userId };

            const response = await GlobalAxiosConfig.post(
                '/api/lms/lesson/contents',
                requestPayload
            );
            return response.data?.quiz_data || response.data;
        } catch (error: any) {
            throw error;
        }
    },


    getSurveyQuestions: async (lessonId: string) => {
        try {
            const userId = await Storage.getItem('userId');
            if (!userId) {
                throw new Error('User ID not found');
            }

            if (!lessonId) {
                throw new Error('Lesson ID is required');
            }

            const requestPayload = { userId, lessonId };

            const response = await GlobalAxiosConfig.post(
                '/api/lms/contents/questions',
                requestPayload
            );


            return response.data;
        } catch (error: any) {
            throw error;
        }
    },

    updateLessonProgress: async (payload: {
        lessonId: string;
        userId?: string;
        lastTimeStamp?: number;
    }) => {
        try {
            if (!payload.userId) {
                const userId = await Storage.getItem('userId');
                if (userId) payload.userId = userId;
            }

            const response = await GlobalAxiosConfig.post(
                '/api/lms/lesson/update-progress',
                payload
            );
            return response.data;
        } catch (error: any) {
            throw error;
        }
    },

    getLessonQuestions: async (lessonId: string) => {
        try {
            const userId = await Storage.getItem('userId');
            if (!userId) throw new Error('User ID not found');

            const response = await GlobalAxiosConfig.post(
                '/api/lms/lj/contents/questions',
                { userId, lessonId }
            );
            return response.data;
        } catch (error: any) {
            throw error;
        }
    },

    submitQuizProgress: async (payload: {
        page: 'quiz-submit';
        lessonId: string;
        attemptId: string;
        qdata: Array<{
            questionId: string;
            chosenAnswer: string[];
            status: 'submitted';
        }>;
    }) => {
        try {
            const userId = await Storage.getItem('userId');
            const p = { ...payload, userId };

            console.log('API Request: /api/lms/v1/lj/update/progress', JSON.stringify(p));
            const response = await GlobalAxiosConfig.post(
                '/api/lms/v1/lj/update/progress',
                p
            );
            return response.data;
        } catch (error: any) {
            throw error;
        }
    },

    updateLJProgress: async (lessonId: string) => {
        try {
            const userId = await Storage.getItem('userId');
            if (!userId) throw new Error('User ID not found');

            console.log('API Request: /api/lms/lj/progress/update', JSON.stringify({ userId, lessonId }));
            const response = await GlobalAxiosConfig.post(
                '/api/lms/lj/progress/update',
                { userId, lessonId }
            );
            return response.data;
        } catch (error: any) {
            throw error;
        }
    },

    getLJAssignmentSummary: async (lessonId: string) => {
        try {
            const userId = await Storage.getItem('userId');
            if (!userId) throw new Error('User ID not found');

            const payload = {
                lessonId,
                page: 'attempt-summary',
                userId
            };

            const response = await GlobalAxiosConfig.post(
                '/api/lms/lj/contents/assign-summary',
                payload
            );
            return response.data;
        } catch (error: any) {
            throw error;
        }
    },
};

export default AssessmentService;
