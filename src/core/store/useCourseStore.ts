import { create } from 'zustand';
import { HomeService } from '../api/home';

// Types matching API response
export interface Lesson {
    lessonId: string;
    type: string;
    name: string;
    isLocked: boolean;
    lessonType: string;
    sub: string;
    order: number;
    url: string;
    duration: string;
    category: string | null;
    globalOrder: number;
    completionStatus?: string;
    completedAt?: string | null;
}

export interface Module {
    unitId: string;
    order: number;
    skills: Record<string, any>;
    modules: number;
    summary: string;
    name: string;
    duration: string;
    durationInHrs: string;
    rawDuration: number;
    lessons: Lesson[];
    isLocked: boolean;
}

export interface CourseViewResponse {
    id: string;
    name: string;
    type: string;
    summary: string;
    is_reviewed: boolean;
    lockLessons: boolean;
    learningJourney: boolean;
    duration: string;
    duartionInHr: string;
    module: Module[];
    noOfModules: number;
    skills: string[];
    can_review: boolean;
    resume1?: {
        lessonId: string;
        globalOrder: number;
        completedAt: string;
        lessonType: string;
        name: string;
    };
    resumeUrl: string;
    timeTaken: string;
    percent: number;
}

interface CourseState {
    courseData: CourseViewResponse | null;
    currentCourseId: string | null;
    loading: boolean;
    error: string | null;
    fetchCourseView: (courseId: string) => Promise<void>;
    clearCourseData: () => void;
}

const useCourseStore = create<CourseState>((set, get) => ({
    courseData: null,
    currentCourseId: null,
    loading: false,
    error: null,

    fetchCourseView: async (courseId: string) => {
        // Always refetch to ensure fresh data
        // if (get().currentCourseId === courseId && get().courseData) {
        //     return;
        // }

        set({ loading: true, error: null });

        try {

            const data = await HomeService.getCourseView(courseId);

            set({
                courseData: data,
                currentCourseId: courseId,
                loading: false,
                error: null,
            });
        } catch (error: any) {
            set({
                error: error?.message || 'Failed to load course data',
                loading: false,
            });
        }
    },

    clearCourseData: () => {
        set({
            courseData: null,
            currentCourseId: null,
            error: null,
        });
    },
}));

export default useCourseStore;

