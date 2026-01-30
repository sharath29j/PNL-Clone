import { create } from 'zustand';
import LessonService from '../../api/learning/lesson';

interface LessonContent {
    title: string;
    description: string;
    videoUrl?: string; // For video lessons
    content?: string; // For article/text lessons
    duration?: string;
    type?: string;
}

interface LessonState {
    lesson: any | null; // Full API response
    content: LessonContent | null;
    isLoading: boolean;
    error: string | null;

    fetchLesson: (lessonId: string) => Promise<void>;
    clearLesson: () => void;
}

const useLessonStore = create<LessonState>((set) => ({
    lesson: null,
    content: null,
    isLoading: false,
    error: null,

    fetchLesson: async (lessonId: string) => {
        set({ isLoading: true, error: null });
        try {
            const data = await LessonService.getLessonView(lessonId);

            const contentData: LessonContent = {
                title: data.name || data.title || 'Lesson',
                description: data.description || data.summary || '',
                videoUrl: data.videoUrl || data.url,
                content: data.content || data.htmlContent || data.body,
                duration: data.duration,
                type: data.type || data.lessonType
            };

            set({
                lesson: data,
                content: contentData,
                isLoading: false
            });
        } catch (error: any) {
            set({
                error: error.message || 'Failed to load lesson',
                isLoading: false
            });
        }
    },

    clearLesson: () => {
        set({
            lesson: null,
            content: null,
            error: null,
            isLoading: false
        });
    }
}));

export default useLessonStore;
