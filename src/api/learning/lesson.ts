import GlobalAxiosConfig from '../../core/axios/GlobalAxiosConfig';
import Storage from '../../utils/storage';

export const LessonService = {
    /**
     * POST /api/lms/course/lesson-view
     * Fetches details for a specific lesson
     */
    getLessonView: async (lessonId: string) => {
        try {
            const userId = await Storage.getItem('userId');
            if (!userId) {
                throw new Error('User ID not found');
            }

            if (!lessonId) {
                throw new Error('Lesson ID is required');
            }

            const requestPayload = { lessonId, userId };

            console.log('[LessonService] Sending Request Payload:', JSON.stringify(requestPayload, null, 2));

            const response = await GlobalAxiosConfig.post(
                '/api/lms/lj/contents/lesson',
                requestPayload
            );

            console.log('LessonView API Response:', JSON.stringify(response.data, null, 2));
            return response.data;
        } catch (error: any) {
            console.error('LessonService.getLessonView error:', error);
            throw error;
        }
    }
};

export default LessonService;
