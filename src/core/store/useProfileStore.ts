import { create } from 'zustand';
import ProfileService from '../api/profile';
import HomeService from '../api/home';
import NotificationService from '../api/notification';
import Storage from '../../shared/utils/storage';

interface ProfileState {
    profileData: any | null;
    profileDetails: any | null;
    profilePercentage: any | null;
    isEnrolled: boolean | null;
    enrolledCourses: any | null;
    notifications: any | null;
    badgeCount: number;
    loading: boolean;
    error: string | null;
    skills: Array<{ skillId: number; skillName: string }> | null;
    branches: Array<{ branchId: number; branch: string }> | null;
    diplomaBranches: Array<{ branchId: number; branch: string }> | null;
    initializeHome: () => Promise<void>;
    initializeBadgeCount: () => void;
    fetchProfileDropdownData: () => Promise<void>;
    markNotificationAsRead: (notificationId: string) => Promise<void>;
}

const useProfileStore = create<ProfileState>((set, get) => ({
    profileData: null,
    profileDetails: null,
    profilePercentage: null,
    isEnrolled: null,
    enrolledCourses: null,
    notifications: null,
    badgeCount: 0,
    loading: false,
    error: null,
    skills: null,
    branches: null,
    diplomaBranches: null,

    /**
     * Initialize Home: Execute APIs in strict sequential order
     * STEP 1 → STEP 2 → STEP 3 → STEP 4 → STEP 5 → STEP 6
     * APIs must be called ONLY after authentication
     */
    initializeHome: async () => {
        set({ loading: true, error: null });

        try {
            // Verify token exists before making API calls
            const token = await Storage.getItem('accessToken');
            const userId = await Storage.getItem('userId');

            if (!token) {
                set({
                    error: 'Please log in to view your data',
                    loading: false
                });
                return;
            }

            // STEP 1: Fetch Basic User Profile
            // Endpoint: {API_BASE_URL}/api/student/user-profile/data
            const profileDataResponse = await ProfileService.fetchProfileData();

            // Extract skills, branches, and diplomaBranches from response
            const skills = Array.isArray(profileDataResponse.skills) ? profileDataResponse.skills : null;
            const branches = Array.isArray(profileDataResponse.branches) ? profileDataResponse.branches : null;
            const diplomaBranches = Array.isArray(profileDataResponse.diplomaBranches) ? profileDataResponse.diplomaBranches : null;

            set({
                profileData: profileDataResponse,
                skills,
                branches,
                diplomaBranches,
            });

            // STEP 2: Check Enrollment Status
            // Endpoint: {API_BASE_URL}/api/student/v1/home/check-enrol
            let enrollmentData = null;
            try {
                enrollmentData = await HomeService.checkEnrol();
                const isEnrolledValue = enrollmentData?.roleEnrolled || false;
                set({ isEnrolled: isEnrolledValue });
            } catch (error) {
                // Non-blocking - continue flow
                set({ isEnrolled: false });
            }

            // STEP 3: Fetch Full Profile Details
            // Endpoint: {API_BASE_URL}/api/student/user-profile/details
            let profileDetails = null;
            try {
                profileDetails = await ProfileService.fetchProfileDetails();

                // Validate response
                if (!profileDetails) {
                    profileDetails = null;
                } else if (typeof profileDetails === 'object' && Object.keys(profileDetails).length === 0) {
                    profileDetails = null;
                }

                if (profileDetails) {

                    // Merge with basic profile data safely
                    // Get current profileData from store state
                    const currentProfileData = get().profileData || {};
                    set({
                        profileDetails,
                        profileData: { ...currentProfileData, ...profileDetails }
                    });
                } else {
                    // Don't overwrite profileData, set profileDetails to null
                    set({ profileDetails: null });
                }
            } catch (error: any) {

                // Non-blocking - continue flow, set profileDetails to null (not empty object)
                // This way ProfileScreen can fall back to profileData
                set({ profileDetails: null });
            }

            // STEP 4: Fetch Notifications
            // Endpoint: {API_BASE_URL}/api/student/notification/{userId}
            // userId must be dynamic (fetched from storage)
            try {
                const notifications = await NotificationService.getNotifications();
                if (notifications) {
                    set({ notifications });
                    // Calculate badge count (matching web app functionality)
                    const older = notifications.older?.filter((notif: any) => !notif.isRead) || [];
                    const yesterday = notifications.yesterday?.filter((notif: any) => !notif.isRead) || [];
                    const today = notifications.today?.filter((notif: any) => !notif.isRead) || [];
                    const count = older.length + yesterday.length + today.length;
                    set({ badgeCount: count });
                }
            } catch (error) {
                // Non-blocking - continue flow
            }

            // STEP 5: Fetch Profile Completion Percentage
            // Endpoint: {API_BASE_URL}/api/student/user-profile/get-profile-percentage
            try {
                const percentageData = await ProfileService.fetchProfilePercentage();
                if (percentageData) {
                    set({ profilePercentage: percentageData });
                }
            } catch (error) {
                // Non-blocking - continue flow
            }

            // STEP 6: Fetch Enrolled Courses
            // Endpoint: {API_BASE_URL}/api/lms/enrol/get-enroll-course
            // Try to fetch courses regardless of enrollment status, but handle errors gracefully
            const isEnrolled = get().isEnrolled || enrollmentData?.roleEnrolled || false;

            // Always try to fetch courses, but handle errors gracefully if user is not enrolled
            try {
                const coursesResponse = await HomeService.getEnrollCourse();

                if (coursesResponse) {
                    // Handle different response structures: array, { data: [...] }, { courses: [...] }
                    let coursesArray: any[] = [];

                    if (Array.isArray(coursesResponse)) {
                        coursesArray = coursesResponse;
                    } else if (coursesResponse?.data && Array.isArray(coursesResponse.data)) {
                        coursesArray = coursesResponse.data;
                    } else if (coursesResponse?.courses && Array.isArray(coursesResponse.courses)) {
                        coursesArray = coursesResponse.courses;
                    } else if (coursesResponse?.enrolledCourses && Array.isArray(coursesResponse.enrolledCourses)) {
                        coursesArray = coursesResponse.enrolledCourses;
                    } else {
                        // Try to extract any array from the response
                        const keys = Object.keys(coursesResponse || {});
                        for (const key of keys) {
                            if (Array.isArray(coursesResponse[key])) {
                                coursesArray = coursesResponse[key];
                                break;
                            }
                        }
                    }
                    if (coursesArray.length > 0) {
                    }
                    set({ enrolledCourses: coursesArray });
                } else {
                    set({ enrolledCourses: [] });
                }
            } catch (error: any) {

                // If user is not enrolled and we get a 500 or 404, that's expected - set empty array
                // But log it for debugging
                if (error?.response?.status === 500 || error?.response?.status === 404) {
                }

                // Non-blocking - continue flow, set empty array on error
                set({ enrolledCourses: [] });
            }
            set({ loading: false });
        } catch (error: any) {
            set({
                error: error?.message || 'Failed to load home data',
                loading: false
            });
        }
    },

    /**
     * Initialize Badge Count: Calculate badge count from stored notifications
     * Matches web app functionality - calculates unread count from today, yesterday, older arrays
     */
    initializeBadgeCount: () => {
        const state = get();
        const notifications = state.notifications;
        if (notifications && typeof notifications === 'object' && !Array.isArray(notifications)) {
            const older = notifications.older?.filter((notif: any) => !notif.isRead) || [];
            const yesterday = notifications.yesterday?.filter((notif: any) => !notif.isRead) || [];
            const today = notifications.today?.filter((notif: any) => !notif.isRead) || [];
            const count = older.length + yesterday.length + today.length;
            set({ badgeCount: count });
        }
    },

    /**
     * Fetch Profile Dropdown Data
     * Fetches skills, branches, and diplomaBranches from /api/student/user-profile/data
     * This is called when profile page loads to ensure dropdown data is available
     */
    fetchProfileDropdownData: async () => {
        try {
            const profileDataResponse = await ProfileService.fetchProfileData();

            // Extract skills, branches, and diplomaBranches from response
            const skills = Array.isArray(profileDataResponse.skills) ? profileDataResponse.skills : null;
            const branches = Array.isArray(profileDataResponse.branches) ? profileDataResponse.branches : null;
            const diplomaBranches = Array.isArray(profileDataResponse.diplomaBranches) ? profileDataResponse.diplomaBranches : null;

            set({
                skills,
                branches,
                diplomaBranches,
            });
        } catch (error) {
            // Non-blocking - continue with existing data
        }
    },

    /**
     * Mark a notification as read and update store locally
     */
    markNotificationAsRead: async (notificationId: string) => {
        // Optimistic update
        const state = get();
        const notifications = { ...state.notifications };

        // Helper to update read status in a list
        const updateList = (list: any[]) => {
            if (!list) return [];
            return list.map((item: any) =>
                item.id === notificationId ? { ...item, isRead: true } : item
            );
        };

        if (notifications) {
            notifications.today = updateList(notifications.today);
            notifications.yesterday = updateList(notifications.yesterday);
            notifications.older = updateList(notifications.older);

            set({ notifications });
            // Recalculate badge
            get().initializeBadgeCount();
        }

        // Call API in background
        try {
            await NotificationService.markAsRead(notificationId);
        } catch (error) {
            // If failed, could revert, but usually acceptable to keep as read locally
        }
    },
}));

export default useProfileStore;

