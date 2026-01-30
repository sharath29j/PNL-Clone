import GlobalAxiosConfig from '../axios/GlobalAxiosConfig';
import Storage from '../../shared/utils/storage';

export const NotificationService = {
    /**
     * STEP 4: GET /api/student/notification/{userId}
     * Fetches notifications for the user
     * USER_ID must be dynamic (from storage)
     */
    getNotifications: async () => {
        try {
            const userId = await Storage.getItem('userId');
            if (!userId) {
                return null;
            }

            const response = await GlobalAxiosConfig.get(
                `/api/student/notification/${userId}`
            );
            return response.data;
        } catch (error) {
            // Non-blocking - return null on error
            return null;
        }
    },

    /**
     * Mark a notification as read
     * PUT /api/student/notification/read/{notificationId}
     */
    markAsRead: async (notificationId: string) => {
        try {
            await GlobalAxiosConfig.put(
                `/api/student/notification/read/${notificationId}`
            );
            return true;
        } catch (error) {
            return false;
        }
    },
};

export default NotificationService;

