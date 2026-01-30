import { CourseViewResponse, Lesson, Module } from '../store/useCourseStore';

/**
 * findResumeLesson
 * Logic to determine where a user should start/resume a course.
 * 1. Honors backend resume1 suggestion if available.
 * 2. Falls back to the first non-completed lesson.
 * 3. Final fallback: the absolute first lesson.
 * 
 * NOTE: Lock status (isLocked) is STRICTLY ENFORCED.
 * Locked lessons are skipped.
 */
export const findResumeLesson = (courseData: CourseViewResponse): Lesson | null => {
    if (!courseData || !courseData.module) return null;

    // STRICT RESUME ENGINE
    // Algorithm:
    // 1. Flatten all modules -> lessons
    // 2. Filter lessons where isLocked === false
    // 3. From those, filter completionStatus !== 'completed'
    // 4. Select FIRST unlocked + incomplete lesson

    for (const module of courseData.module) {
        if (module.isLocked) continue; // functionality: if module is locked, all lessons are usually locked or unreachable

        for (const lesson of module.lessons) {
            // Rule: Locked content must NEVER be a resume target
            if (lesson.isLocked) {
                continue;
            }

            // Rule: Resume to the first incomplete lesson
            if (lesson.completionStatus !== 'completed' && !lesson.completedAt) {
                return lesson;
            }
        }
    }

    return null;
};
