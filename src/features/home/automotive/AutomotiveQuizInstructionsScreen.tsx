/**
 * AutomotiveQuizInstructionsScreen
 * Refined instruction screen for Automotive Awareness quizzes.
 * Leverages the unified InstructionScreenLayout and useInstructionScreenController
 * for Figma-perfect UI and robust API handling.
 * 
 * Based on 'Strict Figma Compliance' standards implemented earlier.
 */
import React from 'react';
import { Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { useInstructionScreenController } from '../../assessments/hooks/useInstructionScreenController';
import InstructionScreenLayout from '../../assessments/components/InstructionScreenLayout';
import { AssessmentService } from '../../../api/assessment';
import Storage from '../../../utils/storage';

type NavigationProp = StackNavigationProp<RootStackParamList, 'AutomotiveQuizInstructions'>;
type AutomotiveQuizInstructionsRouteProp = RouteProp<RootStackParamList, 'AutomotiveQuizInstructions'> & {
    params: {
        viewOnly?: boolean;
    };
};

const AutomotiveQuizInstructionsScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute<AutomotiveQuizInstructionsRouteProp>();
    const { lessonId, courseId, title, lessonType, viewOnly, rewatchMode } = route.params || {};

    // Standard assessment logic via controller
    const {
        loading,
        error,
        data,
        starting,
        agreementChecked,
        setAgreementChecked
    } = useInstructionScreenController({
        lessonId,
        moodleCourseId: courseId,
        type: 'engineering',
        routeParams: route.params
    });

    /**
     * Start Assessment Handler
     * - Validates Agreement
     * - Cals attemptQuiz('start') to get attemptId/Questions
     * - Navigates to AutomotiveTest
     */
    const handleStart = async () => {
        const isGraded = data?.rawResponse?.graded !== false;


        if (isGraded && !agreementChecked) {
            Alert.alert('Required', 'Please check the agreement box to continue.');
            return;
        }

        if (!lessonId) {
            Alert.alert('Error', 'Missing lesson information.');
            return;
        }

        try {
            // Get userId to ensure it is explicitly passed (matching raw API expectations)
            const userId = await Storage.getItem('userId');

            // 1. Start attempt to get attemptId (and potentially questions)
            const response = await AssessmentService.attemptQuiz({
                lessonId,
                page: 'start',
                userId: userId || undefined
            });

            if (!response) {
                throw new Error('No response from server');
            }

            let finalQuestionData = response?.questionData;
            let finalAttemptId = response?.attemptId || response?.result?.attempt?.attemptId || response?.result?.attempt?.id;

            // 2. ALWAYS fetch valid questions from /contents/questions as per requirement
            // The 'start' endpoint works to init session, but 'contents/questions' provides the rich data (questionText, choices text)
            // required for the correct payload (chosenAnswer text) in non-graded quizzes.
            const questionsResponse = await AssessmentService.getLessonQuestions(lessonId);

            // Handle different response structures for questions
            if (questionsResponse) {
                // If attemptId was missing from first call (happens in some flows), try to grab it here
                if (!finalAttemptId) {
                    finalAttemptId = questionsResponse.attemptId || questionsResponse.attempt_id;
                }

                if (Array.isArray(questionsResponse)) {
                    finalQuestionData = questionsResponse;
                } else if (questionsResponse.questionData) {
                    finalQuestionData = questionsResponse.questionData;
                } else if (questionsResponse.questions) {
                    finalQuestionData = questionsResponse.questions;
                } else if (questionsResponse.data) {
                    finalQuestionData = questionsResponse.data;
                }
            }

            // Determine graded status from INSTRUCTION data (fetched previously)
            // The 'start' endpoint often doesn't return metadata about grading, but the 'contents/lesson' does.
            // Strict Fallback: Default to TRUE (Graded) to prevent accidental answer revealing in exams if undefined.
            const isGraded = data?.rawResponse?.graded !== false;

            // Duration extraction logic
            let finalDuration = response?.timeLimit || response?.timelimit || response?.duration || data?.duration;

            // User Requirement: Check 'section' in response for duration
            if (questionsResponse) {
                if (questionsResponse.sections && Array.isArray(questionsResponse.sections)) {
                    // Check if any section has duration, prioritising sections with valid numbers
                    const sectionWithDuration = questionsResponse.sections.find((s: any) => s.duration);
                    if (sectionWithDuration) {
                        finalDuration = sectionWithDuration.duration;
                    }
                } else if (questionsResponse.section && questionsResponse.section.duration) {
                    finalDuration = questionsResponse.section.duration;
                }
            }

            // Ensure we aren't passing undefined which causes NaN downstream
            if (!finalDuration) finalDuration = 0;

            navigation.navigate('AutomotiveTest', {
                lessonId,
                courseId,
                attemptId: finalAttemptId,
                questionData: finalQuestionData,
                title: data?.title || title,
                duration: finalDuration,
                graded: isGraded,
                viewOnly: viewOnly,
                startedAt: new Date().toISOString(), // Pass start time for sync

                rewatchMode: rewatchMode
            });
        } catch (err: any) {
            console.error('Failed to start quiz:', err);
            const errorMessage = err?.response?.data?.message || err?.message || 'Failed to start the quiz. Please try again.';
            Alert.alert('Error', errorMessage);
        }
    };

    const [isMenuVisible, setIsMenuVisible] = React.useState(false);
    const [courseSections, setCourseSections] = React.useState<{ title: string; data: any[]; }[]>([]);
    const { courseData, fetchCourseView } = require('../../../store/useCourseStore').default();
    const { transformCourseDataToMenuSections } = require('../../../utils/courseDataTransform');
    const AutomotiveHamburgerMenu = require('../../../components/course-details/AutomotiveHamburgerMenu').default;
    const CourseDetailsModuleWidget = require('../../../components/course-details/CourseDetailsModuleWidget').default;
    const LockedLessonAlert = require('../../../components/common/LockedLessonAlert').default;
    const [showLockedAlert, setShowLockedAlert] = React.useState(false);

    React.useEffect(() => {
        if (courseId) {
            fetchCourseView(courseId);
        }
    }, [courseId, fetchCourseView]);

    React.useEffect(() => {
        if (courseData) {
            const sections = transformCourseDataToMenuSections(courseData, lessonId);
            setCourseSections(sections);
        }
    }, [courseData, lessonId]);

    const handleMenuNavigation = (sectionId: string, itemId: string) => {
        setIsMenuVisible(false);
        // Logic to navigate to lesson (itemId)
        // Find lesson in courseData
        let targetLesson = null;
        if (courseData?.module) {
            for (const module of courseData.module) {
                const found = module.lessons?.find((l: any) => l.lessonId === itemId);
                if (found) {
                    targetLesson = found;
                    break;
                }
            }
        }

        if (targetLesson) {
            if (targetLesson.isLocked && !viewOnly) {
                setShowLockedAlert(true);
                return;
            }

            const type = targetLesson.lessonType || 'read';
            const navParams = {
                courseId: courseId || '',
                lessonId: itemId,
                lessonType: type,
                viewOnly,
                title: targetLesson?.title || targetLesson?.name,
                duration: targetLesson?.duration
            };

            if (type === 'quiz' || type === 'graded' || type === 'nongraded') {
                navigation.navigate('AutomotiveQuizInstructions', navParams);
            } else if (type === 'assignment') {
                navigation.navigate('AutomotiveAssignmentInstructions', navParams);
            } else {
                navigation.navigate('ReadDifferentPlayers', navParams);
            }
        }
    };

    return (
        <>
            <LockedLessonAlert visible={showLockedAlert} onClose={() => setShowLockedAlert(false)} />
            <InstructionScreenLayout
                loading={loading}
                error={error}
                data={data}
                starting={starting}
                agreementChecked={agreementChecked}
                setAgreementChecked={setAgreementChecked}
                onStart={handleStart}
                courseWidget={
                    <CourseDetailsModuleWidget
                        title={courseData?.name || 'Awareness On Automotive Industry'}
                        subtitle={title || data?.title || 'Automotive Component'}
                        onHamburgerPress={() => setIsMenuVisible(true)}
                    />
                }
                bottomMenu={
                    <AutomotiveHamburgerMenu
                        visible={isMenuVisible}
                        onClose={() => setIsMenuVisible(false)}
                        title={courseData?.name}
                        subtitle=''
                        sections={courseSections}
                        onItemPress={handleMenuNavigation}
                    />
                }
            />
        </>
    );
};

export default AutomotiveQuizInstructionsScreen;
