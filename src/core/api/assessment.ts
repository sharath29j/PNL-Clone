import GlobalAxiosConfig from '../axios/GlobalAxiosConfig';
import Storage from '../../shared/utils/storage';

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


            const response = await GlobalAxiosConfig.post(
                '/api/lms/attempt/quiz',
                payload
            );
            if (response.data?.questionData) {
                Object.keys(response.data.questionData).forEach((section) => {
                    const questions = response.data.questionData[section];
                });
            }
            if (response.data?.attemptId) {
            }
            if (response.data?.result) {
            }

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

            // Use the standard contents endpoint which seems to work for most content types including survey instructions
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
};

export default AssessmentService;










