import { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Alert } from 'react-native';

interface UseCourseNavigationProps {
    parentCourseId?: string;
    courseSections: any[]; // Or ModuleSection type if available
}

export const useCourseNavigation = ({
    parentCourseId,
    courseSections
}: UseCourseNavigationProps) => {
    const navigation = useNavigation<any>();

    const handleLessonNavigation = useCallback((itemId: string, status?: 'completed' | 'current' | 'locked') => {
        // CRITICAL: Do not navigate to locked lessons
        if (status === 'locked') {
            Alert.alert('Locked Lesson', 'This lesson is locked and cannot be accessed yet.');
            return;
        }

        const parts = itemId.split('-');
        if (parts.length < 2) return;

        // Extract raw ID (e.g. "VID-001" from "video-VID-001" or "LID-001" from "lesson-LID-001")
        // Actually, itemId usually is "video-VID-..." so split(1).join('-') gives ID.
        // But need to verify if the extracted ID is the lessonId.
        const extractedLessonId = parts.slice(1).join('-');

        // Search for lesson metadata to determine type
        let lessonType: string | null = null;
        let lessonTitle: string = '';
        let lessonStatus: 'completed' | 'current' | 'locked' = 'locked';

        for (const section of courseSections) {
            const item = section.items?.find((i: any) => i.id === itemId);
            if (item) {
                lessonType = item.type;
                lessonStatus = item.status;
                lessonTitle = item.title;
                break;
            }
        }

        // Double check status from metadata
        if (lessonStatus === 'locked') {
            Alert.alert('Locked Lesson', 'This lesson is locked.');
            return;
        }

        switch (lessonType) {
            case 'video':
                // Reuse CourseDetails for video
                navigation.navigate('CourseDetails', {
                    courseId: extractedLessonId,
                    courseTitle: lessonTitle,
                    parentCourseId,
                });
                break;

            case 'read':
                navigation.navigate('ReadDifferentPlayers', {
                    courseId: parentCourseId,
                    lessonId: extractedLessonId,
                });
                break;

            // Assessments/Quizzes
            case 'quiz':
            case 'assessment':
                // Determine if STEM or Engineering or Assignment or Survey
                // Check ID or Title conventions
                if (extractedLessonId.includes('STEM') || extractedLessonId.includes('LID-A-0019') || lessonTitle.toLowerCase().includes('stem')) {
                    navigation.navigate('StemAssessmentInstructions', {
                        lessonId: extractedLessonId,
                        moodleCourseId: parentCourseId,
                        title: lessonTitle
                    });
                } else if (lessonTitle.toLowerCase().includes('assignment')) {
                    navigation.navigate('AssignmentInstructions', {
                        lessonId: extractedLessonId,
                        moodleCourseId: parentCourseId,
                        title: lessonTitle
                    });
                } else if (lessonTitle.toLowerCase().includes('survey')) {
                    navigation.navigate('EngineeringAssessmentInstructions', {
                        lessonId: extractedLessonId,
                        moodleCourseId: parentCourseId,
                        title: lessonTitle,
                        contentType: 'survey' // Helper for controller to switch to survey mode
                    });
                } else {
                    // Default Engineering Assessment
                    navigation.navigate('EngineeringAssessmentInstructions', {
                        lessonId: extractedLessonId,
                        moodleCourseId: parentCourseId,
                        title: lessonTitle
                    });
                }
                break;

            case 'assignment':
                navigation.navigate('AssignmentInstructions', {
                    lessonId: extractedLessonId,
                    moodleCourseId: parentCourseId,
                    title: lessonTitle
                });
                break;

            default:
                break;
        }

    }, [navigation, parentCourseId, courseSections]);

    return {
        handleLessonNavigation
    };
};
