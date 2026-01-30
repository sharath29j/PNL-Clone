import GlobalAxiosConfig from './GlobalAxiosConfig';
import Storage from '../utils/storage';

/**
 * Assignment Attempt Response Types
 *
 * IMPORTANT: For all assignment attempt APIs, use moodleCourseId from Courses.moodleCourseId
 * as the value for the "lessonId" field. Do NOT use LID-xxxx from lesson.
 *
 * API field is "lessonId" but VALUE comes from Courses.moodleCourseId
 */
export interface AssignmentAttemptData {
    title: string;
    description: string;
    brief?: string;
    html?: string;
    instructions?: string;
    maxCharacters?: number;
    allowedFileTypes?: string[];
    maxFileSize?: number;
    icon?: any;
    iconUrl?: any;
    templateUrl?: string;
}

export interface AssignmentAttemptInfo {
    id?: string;
    status: 'not_started' | 'in_progress' | 'submitted' | 'evaluated';
    startTime?: string;
    deadline: string;
    fileStatus?: 'none' | 'uploaded' | 'pending' | 'not uploaded';
    file?: string | null;
    fileIds?: string[];
    is_draft: boolean;
    evaluated: boolean;
    submissionText?: string;
    uploadedFileName?: string;
    submittedDate?: string;
}

export interface StartAssignmentResponse {
    id?: string;
    status?: string;
    startTime?: string;
    endTime?: string | null;
    lastAccess?: string | null;
    fileStatus?: string;
    file?: string | null;
    text?: string | null;
    url?: string | null;
    fileIds?: string[];
    is_draft?: boolean;
    evaluated?: boolean;
    evaluatedBy?: string | null;
    evaluateOn?: string | null;
    evaluation?: any;
    attemptCount?: number;
    deadline?: string;
    duration?: string | null;
    breif?: string; // Note: API has typo "breif" instead of "brief"
    assign_data?: {
        studentData?: {
            status?: string;
            startedAt?: string | null;
        };
        assign_data?: {
            shortName?: string;
            title?: string;
            duration?: string;
            description?: string;
            assignmentDetails?: any;
            html?: string;
            terms?: string;
            btntext?: string;
        };
    };
}

export interface SaveDraftPayload {
    lessonId: string;
    userId: string;
    submissionText: string;
    fileName?: string;
    attemptId?: string;
}

export interface SubmitAssignmentPayload {
    lessonId: string;
    userId: string;
    submissionText: string;
    fileName?: string;
    attemptId?: string;
}

export const AssignmentService = {
    /**
     * POST /api/lms/lesson/contents
     * Fetches assignment content and instructions
     * Request body: { lessonId: string, userId: string }
     */
    /**
     * POST /api/lms/lesson/contents
     * Fetches assignment content and instructions
     * Request body: { lessonId: string, userId: string }
     * This API is used when viewing assignment submission
     */
    getLessonContents: async (lessonId: string) => {
        try {
            const userId = await Storage.getItem('userId');
            if (!userId) {
                throw new Error('User ID not found');
            }

            const payload = { lessonId, userId };

            const response = await GlobalAxiosConfig.post(
                '/api/lms/lesson/contents',
                payload
            );

            // Log key fields from response
            if (response.data) {
            }

            return response.data;
        } catch (error: any) {
            throw error;
        }
    },

    /**
     * POST /api/lms/v1/attempt/assignment
     * Starts an assignment attempt and gets attempt summary
     * Request body: { lessonId: <moodleCourseId>, page: "attempt-summary", userId: string }
     *
     * IMPORTANT: Pass moodleCourseId (from Courses.moodleCourseId) as the parameter.
     * The API field is "lessonId" but the VALUE comes from moodleCourseId.
     *
     * This API is called when user clicks "Start Assignment" button.
     * Returns assignment data and attempt details needed for the submission screen.
     *
     * Response includes:
     * - status, startTime, deadline, fileStatus, is_draft, evaluated
     * - breif (assignment brief text)
     * - assign_data.assign_data (title, description, html, terms, btntext)
     */
    startAssignment: async (moodleCourseId: string): Promise<StartAssignmentResponse> => {
        const userId = await Storage.getItem('userId');
        if (!userId) {
            throw new Error('User ID not found');
        }

        const isAutomotive = String(moodleCourseId).startsWith('LID-A') &&
            !String(moodleCourseId).includes('LID-A-0023');

        if (isAutomotive) {
            const payload = {
                lessonId: moodleCourseId,
                page: 'attempt-summary',
                userId
            };
            const response = await GlobalAxiosConfig.post('/api/lms/lj/contents/assign-summary', payload);
            return response.data;
        }

        const fetchWithPage = async (page: string) => {
            const payload = {
                lessonId: moodleCourseId,
                page,
                userId
            };
            return await GlobalAxiosConfig.post('/api/lms/v1/attempt/assignment', payload);
        };

        try {
            // Default to 'attempt-summary' to check status
            const response = await fetchWithPage('attempt-summary');
            return response.data;
        } catch (error: any) {
            // Check for specific "No attempts found" 400 error
            if (error.response?.status === 400 && error.response?.data?.message?.includes('No attempts found')) {
                try {
                    const startResponse = await fetchWithPage('start');
                    return startResponse.data;
                } catch (startError: any) {
                    throw startError;
                }
            }

            throw error;
        }
    },

    /**
     * POST /api/lms/v1/attempt/assignment
     * Gets assignment attempt summary
     * Request body: { lessonId: <moodleCourseId>, page: "attempt-summary", userId: string }
     *
     * IMPORTANT: Pass moodleCourseId (from Courses.moodleCourseId) in the lessonId field.
     */
    getAttemptSummary: async (moodleCourseId: string) => {
        try {
            const userId = await Storage.getItem('userId');
            if (!userId) {
                throw new Error('User ID not found');
            }

            // API field is "lessonId" but VALUE comes from moodleCourseId
            const payload = { lessonId: moodleCourseId, page: 'attempt-summary', userId };

            const response = await GlobalAxiosConfig.post(
                '/api/lms/v1/attempt/assignment',
                payload
            );
            return response.data;
        } catch (error: any) {
            throw error;
        }
    },

    /**
     * POST /api/lms/v1/attempt/assignment
     * Saves assignment as draft
     * Request body: { lessonId: <moodleCourseId>, page: "save_draft", userId: string, submissionText: string, fileName?: string }
     *
     * IMPORTANT: The lessonId field should contain moodleCourseId value (from Courses.moodleCourseId).
     */
    saveDraft: async (payload: SaveDraftPayload) => {
        try {
            const requestPayload = {
                ...payload,
                page: 'draft',
            };

            const response = await GlobalAxiosConfig.post(
                '/api/lms/v1/attempt/assignment',
                requestPayload
            );
            return response.data;
        } catch (error: any) {
            throw error;
        }
    },

    /**
     * Generic update for backend-driven payload contract
     * Sends payload exactly as constructed by frontend
     */
    updateAttempt: async (payload: any) => {
        try {
            const response = await GlobalAxiosConfig.post(
                '/api/lms/v1/attempt/assignment',
                payload
            );
            return response.data;
        } catch (error: any) {
            throw error;
        }
    },

    /**
     * POST /api/lms/v1/attempt/assignment
     * Submits assignment permanently
     * Request body: { lessonId: <moodleCourseId>, page: "submit", userId: string, submissionText: string, fileName?: string }
     *
     * IMPORTANT: The lessonId field should contain moodleCourseId value (from Courses.moodleCourseId).
     */
    submitAssignment: async (payload: SubmitAssignmentPayload) => {
        try {
            const requestPayload = {
                ...payload,
                page: 'submit',
            };

            const response = await GlobalAxiosConfig.post(
                '/api/lms/v1/attempt/assignment',
                requestPayload
            );
            return response.data;
        } catch (error: any) {
            throw error;
        }
    },
    /**
     * POST /api/lms/upload/upload-assign-file
     * Uploads assignment file
     * Payload: FormData with 'file' field
     */
    uploadAssignFile: async (file: { name: string; uri: string; type?: string }) => {
        try {

            const formData = new FormData();
            formData.append('file', {
                uri: file.uri,
                name: file.name,
                type: file.type || 'application/pdf', // Default or detect
            } as any);

            const response = await GlobalAxiosConfig.post(
                '/api/lms/upload/upload-assign-file',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                    transformRequest: (data: any) => data,
                }
            );

            return response.data;
        } catch (error: any) {
            throw error;
        }
    },
};

export default AssignmentService;
