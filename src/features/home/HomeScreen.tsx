import React, { useEffect, useMemo, useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Linking, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors, typography } from '../../styles/theme';
import Header from './components/Header';
import BreadcrumbBar from '../assessments/components/BreadcrumbBar';
import CompleteProfileWidget from './components/CompleteProfileWidget';
import CompletedActivitiesCard from './components/CompletedActivitiesCard';
import JourneyBlock from './components/JourneyBlock';
import EngineeringAssessmentCard from './components/EngineeringAssessmentCard';
import AbortedAssessmentCard from './components/AbortedAssessmentCard';
import ActiveCourseCard from './components/ActiveCourseCard';
import LockedCourseCard from './components/LockedCourseCard';
import CompletedCourseCard from './components/CompletedCourseCard';
import ComingSoonCourseCard from './components/ComingSoonCourseCard';
import BeforeWeBeginModal from '../assessments/components/BeforeWeBeginModal';
import { useProfileGating } from '../../hooks/useProfileGating';
import HomeSectionHeader from './components/HomeSectionHeader';
import useProfileStore from '../../store/useProfileStore';
import { RootStackParamList } from '../../navigation/AppNavigator';
import ScreenOverlay from '../../components/common/ScreenOverlay';
import HomeService from '../../api/home';
import { findResumeLesson } from '../../utils/courseHelpers';
import { HomeScreenSkeleton } from '../../components/common/SkeletonLoaders';
import Storage from '../../utils/storage';
import { extractAssessmentStats } from '../assessments/utils/assessmentHelpers';


// Icons removed - will be added later

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

const HomeScreen: React.FC = () => {
    const navigation = useNavigation<HomeScreenNavigationProp>();

    // Gating Hook
    const {
        showProfileGatingModal,
        setShowProfileGatingModal,
        profilePercentages,
        checkingProfile,
        checkGating,
        handleAddDetails,
    } = useProfileGating();

    const { initializeHome, profilePercentage, loading, profileData, error, enrolledCourses, isEnrolled } = useProfileStore();

    // Load home data on mount
    useEffect(() => {
        initializeHome();
    }, [initializeHome]);

    // Debug: Log data when it changes

    // Debug: Log data when it changes


    // Extract percentage value from API response
    const percentageValue = profilePercentage?.overallPercentage || profilePercentage?.percentage || 70;

    const handleProfilePress = () => {
        navigation.navigate('Profile');
    };

    const handleNotificationPress = () => {
        navigation.navigate('Notifications');
    };

    const handleLogoPress = () => {
        // Logo clicked - already on home, no action needed
        // Could add scroll to top or other behavior if needed
    };

    const handleUpdateProfile = () => {
        navigation.navigate('Profile');
    };

    /**
     * Centralized entry point for all card actions
     * Implements Profile Gating Rules:
     * 1. STEM Assessments (contentType: 'stemAssessment') bypass gating.
     * 2. Role Recommendation and Automotive Awareness bypass gating.
     * 3. Locked courses are blocked.
     * 4. Everything else is blocked if profile < 80%.
     */
    /**
     * Centralized entry point for all card actions
     * Implements strict DATA-DRIVEN routing based on contentType.
     */
    const handleCardStart = async (course: any) => {
        const title = course?.title || 'Activity';
        // Normalize contentType to uppercase for consistent switch matching
        const rawContentType = (course?.contentType || course?.Courses?.contentType || course?.raw?.contentType || 'COURSE').toString();
        const contentType = rawContentType.toUpperCase();

        const moodleUrl = course?.moodleUrl || course?.Courses?.moodleUrl || '';

        const lessonId = course?.Courses?.moodleCourseId ||
            course?.moodleCourseId ||
            course?.lessonId ||
            course?.Courses?.lessonId ||
            course?.id;

        const courseId = course?.id || course?.courseId || course?.Courses?.courseId;

        const surveyAttemptId = course?.attemptId || course?.raw?.Courses?.attemptId || course?.raw?.attemptId;

        // 2. CHECK IF LOCKED BY BACKEND
        const courseStatus = course?.CourseProgress?.lockedOrUnlocked ||
            course?.courseProgress?.lockedOrUnlocked ||
            course?.lockedOrUnlocked ||
            'unlocked';

        if (courseStatus.toLowerCase() !== 'unlocked') {
            return;
        }

        // 3. PROFILE PERCENTAGE GATING
        // Exceptions: STEM, RoleRec, Automotive (Course) bypass gating
        const isStem = contentType === 'STEMASSESSMENT';
        const isRoleRec = contentType === 'ROLERECOMMENDATION';
        // Automotive is typically 'COURSE' but we can check checking specific type if needed, 
        // but per rule: "Automotive course must be detected ONLY by contentType === 'Course'"
        // However, 'Course' is generic. If multiple courses exist, we rely on the generic Course handler.
        const isExempt = isStem || isRoleRec || contentType === 'COURSE';

        if (!isExempt && percentageValue < 80) {
            checkGating();
            setShowProfileGatingModal(true);
            return;
        }

        // 4. STRICT ROUTING SWITCH
        switch (contentType) {
            case 'STEMASSESSMENT':
                if (!lessonId) {
                    Alert.alert('Error', 'Missing lesson information for STEM assessment.');
                    return;
                }
                navigation.navigate('StemAssessmentInstructions', {
                    lessonId: lessonId.toString(),
                    moodleCourseId: lessonId.toString(),
                    title: title,
                    description: course?.description,
                    subtitle: course?.subTitle || contentType,
                    contentType: rawContentType
                });
                break;

            case 'ROLERECOMMENDATION':
                // Logic for Role Recommendation (if specific screen exists, else via URL)
                handleOpenMoodleUrl(moodleUrl, course);
                break;

            case 'SURVEY':
                if (!lessonId) {
                    Alert.alert('Error', 'Missing lesson information.');
                    return;
                }
                navigation.navigate('EngineeringAssessmentInstructions', {
                    lessonId: lessonId.toString(),
                    moodleCourseId: lessonId.toString(),
                    attemptId: surveyAttemptId,
                    title: title,
                    description: course?.description,
                    subtitle: course?.subTitle || contentType,
                    contentType: rawContentType,
                    buttonText: course?.buttonText,
                });
                break;

            case 'ASSIGNMENT':
                const assignMoodleId = course?.Courses?.moodleCourseId || course?.moodleCourseId || lessonId;
                navigation.navigate('AssignmentInstructions', {
                    lessonId: assignMoodleId.toString(),
                    assignmentId: assignMoodleId.toString(),
                    moodleCourseId: assignMoodleId.toString(),
                });
                break;

            case 'ENGINEERINGSTEM': // Example if exists
            case 'ASSESSMENT':
            case 'TEST':
                // Generic Assessment Routing
                navigation.navigate('EngineeringAssessmentInstructions', {
                    lessonId: lessonId.toString(),
                    moodleCourseId: lessonId.toString(),
                    attemptId: surveyAttemptId,
                    title: title,
                    description: course?.description,
                    subtitle: course?.subTitle || contentType,
                    contentType: rawContentType,
                    buttonText: course?.buttonText,
                });
                break;

            case 'COURSE':
                // Default Course Routing (Automotive, etc.)
                if (courseId) {
                    navigation.navigate('AutomotiveAwareness', {
                        courseId: courseId.toString()
                    });
                } else {
                    Alert.alert("Unable to Start", "Course ID missing.");
                }
                break;

            default:
                // Fallback for unknown types or web-based content
                console.warn(`Unknown ContentType: ${contentType}, falling back to Moodle URL`);
                handleOpenMoodleUrl(moodleUrl, course);
                break;
        }
    };

    const handleCourseDetails = (courseTitle?: string) => {
        // Check if it's Automotive Industry Awareness course
        if (courseTitle && courseTitle.toLowerCase().includes('automotive industry awareness')) {
            // Navigate to Course Details screen
            navigation.navigate('CourseDetails', {
                courseId: 'automotive-awareness',
                courseTitle: 'Different Players In The Automotive Industry',
            });
        } else {
            // Default behavior for other courses
        }
    };

    const handleViewReport = async (course?: any) => {
        // Extract moodleCourseId from course data
        const moodleCourseId = course?.moodleCourseId ||
            course?.lessonId ||
            course?.raw?.moodleCourseId ||
            course?.raw?.lessonId ||
            course?.raw?.Courses?.moodleCourseId ||
            course?.raw?.Courses?.id;


        if (!moodleCourseId) {
            // Still navigate but let the screen handle the error
            navigation.navigate('StemAssessmentReport', {
                lessonId: undefined,
                moodleCourseId: undefined,
            });
            return;
        }

        try {
            // Call POST /api/lms/attempt/quiz with page: "score" to get quiz report
            const AssessmentService = (await import('../../api/assessment')).default;
            const userId = await Storage.getItem('userId');

            if (!userId) {
                throw new Error('User ID not found');
            }

            const quizReport = await AssessmentService.attemptQuiz({
                lessonId: moodleCourseId,
                page: 'score',
                userId: userId,
            });


            // Use helper to standardized stats extraction
            const stats = extractAssessmentStats(quizReport);
            const {
                isPass,
                finalResult,
                finalScorePercentage,
                finalScoreDisplay,
                timeTakenDisplay,
                finalData,
                cooldownDays,
                minimumScore
            } = stats;
            const correctAnswersDisplay = finalScoreDisplay; // Map for legacy param naming
            const timeDisplay = timeTakenDisplay;

            // Determine if this is a STEM Assessment
            // Use regex to strictly match "stem" as a whole word to avoid matching "Systems" in "Engineering Systems Assessment"
            const courseTitle = course?.title || course?.courseName || '';
            const reportTitle = quizReport?.title || quizReport?.final?.title || '';
            const titleLower = courseTitle.toLowerCase();
            const reportTitleLower = reportTitle.toLowerCase();

            const isStem = /\bstem\b/i.test(titleLower) ||
                /\bstem\b/i.test(reportTitleLower) ||
                (typeof moodleCourseId === 'string' && moodleCourseId.includes('LID-A-0019'));



            if (isStem) {
                // STEM Assessment -> Show StemAssessmentReport (Blue Card + Table)
                navigation.navigate('StemAssessmentReport', {
                    lessonId: moodleCourseId,
                    moodleCourseId: moodleCourseId,
                    quizReportData: quizReport,
                    finalResult: (isPass ? 'Pass' : 'Fail') as 'Pass' | 'Fail',
                });
            } else {
                // Engineering/Other Assessments -> Show Rocket Screen (Failed) or Success Screen
                const navigationParams = {
                    lessonId: moodleCourseId,
                    moodleCourseId: moodleCourseId,
                    quizReportData: quizReport,
                    finalResult: (isPass ? 'Pass' : 'Fail') as 'Pass' | 'Fail',
                    finalScore: finalScorePercentage,
                    correctAnswers: correctAnswersDisplay,
                    timeTaken: timeDisplay,
                    failMessage: finalData?.failReason || finalData?.message || 'Assessment Failed',
                    cooldownDays: cooldownDays,
                    minimumScore: minimumScore,
                };

                if (isPass) {
                    navigation.navigate('AssessmentClearedSuccess', navigationParams);
                } else {
                    navigation.navigate('AssessmentFailed', navigationParams);
                }
            }

        } catch (error: any) {

            // Still navigate to report screen, but without data (screen will handle loading/error)
            navigation.navigate('StemAssessmentReport', {
                lessonId: moodleCourseId,
                moodleCourseId: moodleCourseId,
            });
        }
    };

    const handleViewSubmission = async (course: any) => {
        // Extract moodleCourseId to use as lessonId for API calls
        const moodleCourseId = course?.moodleCourseId || course?.lessonId;

        if (!moodleCourseId) {
            return;
        }

        try {

            // First, call POST /api/lms/lesson/contents to get assignment details
            const { default: AssignmentService } = await import('../../api/assignment');

            const lessonContents = await AssignmentService.getLessonContents(moodleCourseId);


            // Extract assignment data from response
            // Response structure: { assign_data: { assign_data: { ... } } } or direct assignment data
            const assignDataRaw = lessonContents?.assign_data?.assign_data || lessonContents?.assign_data || lessonContents;
            const studentDataRaw = lessonContents?.assign_data?.studentData || lessonContents?.studentData || {};


            // Also get attempt summary to get current submission status
            const attemptSummary = await AssignmentService.getAttemptSummary(moodleCourseId);


            // Build assignData from lesson contents API response
            const assignData = {
                title: assignDataRaw?.title || course?.title || 'Assignment',
                description: assignDataRaw?.description || assignDataRaw?.description || '',
                brief: assignDataRaw?.brief || assignDataRaw?.breif || attemptSummary?.breif || '',
                instructions: assignDataRaw?.assignmentDetails || assignDataRaw?.instructions || assignDataRaw?.html || '',
                maxCharacters: assignDataRaw?.maxCharacters || 5000,
                allowedFileTypes: assignDataRaw?.allowedFileTypes || ['.pdf', '.doc', '.docx'],
                maxFileSize: assignDataRaw?.maxFileSize || 10,
            };

            // Build attemptData from attempt summary (prioritize attempt summary for current status)
            const attemptData = {
                status: (attemptSummary?.status || studentDataRaw?.status || 'submitted') as 'not_started' | 'in_progress' | 'submitted' | 'evaluated',
                startTime: attemptSummary?.startTime || studentDataRaw?.startedAt || undefined,
                deadline: attemptSummary?.deadline || assignDataRaw?.deadline || '',
                fileStatus: (attemptSummary?.fileStatus || 'not uploaded') as 'none' | 'uploaded' | 'pending' | 'not uploaded',
                file: attemptSummary?.file || null,
                fileIds: attemptSummary?.fileIds || [],
                is_draft: attemptSummary?.is_draft || false,
                evaluated: attemptSummary?.evaluated || false,
                submissionText: attemptSummary?.text || attemptSummary?.submissionText || '',
                uploadedFileName: attemptSummary?.file || undefined,
                fileUrl: attemptSummary?.url || attemptSummary?.fileUrl || undefined,
                submittedDate: attemptSummary?.endTime || undefined,
            };


            // Navigate to AssignmentAttemptScreen with the fetched data
            navigation.navigate('AssignmentAttempt', {
                moodleCourseId: moodleCourseId,
                assignData: assignData,
                attemptData: attemptData,
            });
        } catch (error: any) {

            // Still navigate to assignment attempt screen, but without data (screen will handle loading/error)
            navigation.navigate('AssignmentAttempt', {
                moodleCourseId: moodleCourseId,
            });
        }
    };

    const handleRewatchCourse = async (course?: any) => {
        const courseId = course?.courseId || course?.id || course?.raw?.courseId || course?.raw?.id;
        // Normalize contentType
        const rawContentType = (course?.contentType || course?.Courses?.contentType || course?.raw?.contentType || 'COURSE').toString();
        const contentType = rawContentType.toUpperCase();

        // 1. Call course view API again (Authority sync)
        if (courseId) {
            try {
                const { default: HomeService } = await import('../../api/home');
                await HomeService.getCourseView(courseId);
            } catch (error) {
                console.error('[Rewatch] Course validation failed:', error);
            }
        }

        // 2. Strict Routing
        switch (contentType) {
            case 'ASSIGNMENT':
                const lessonId = course?.lessonId || course?.moodleCourseId || course?.id;
                if (lessonId) {
                    navigation.navigate('AssignmentInstructions', {
                        lessonId: lessonId,
                        assignmentId: lessonId,
                        moodleCourseId: course?.moodleCourseId || lessonId,
                        viewOnly: true,
                        rewatchMode: true
                    });
                }
                break;

            case 'COURSE':
                if (courseId) {
                    navigation.navigate('AutomotiveAwareness', {
                        courseId: courseId.toString(),
                        viewOnly: true,
                        rewatchMode: true
                    });
                }
                break;

            case 'STEMASSESSMENT':
                // Navigate to report or instructions in view/rewatch mode? 
                // Usually STEM is one-time, but if rewatch rules allow:
                // navigation.navigate('StemAssessmentReport', ...);
                break;

            default:
                // Fallback
                handleOpenMoodleUrl(course?.moodleUrl, course);
                break;
        }
    };



    const handleTakeTheTest = async () => {
        // STEM Assessment - Directly navigate to instructions
        // Gating logic is now handled in the instruction screen, if applicable (though STEM is exempt)
        navigation.navigate('StemAssessmentInstructions');
    };

    const handleReattempt = async () => {
        handleTakeTheTest();
    };




    const handleOpenPreviousReport = () => {
        navigation.navigate('StemAssessmentReport', { finalResult: 'Fail' });
    };

    /**
     * Normalize enrolledCourses response from /api/lms/enrol/get-enroll-course
     * using CourseProgress.* and Courses.* fields.
     * 
     * API Response Structure:
     * [
     *   {
     *     courseId: "CID-0543",           // Root-level courseId - USE THIS for course-view API
     *     Courses: {
     *       courseId: "CID-0543",         // Same as root level
     *       moodleCourseId: "LID-2278",   // Use for lesson/assessment APIs
     *       title: "...",
     *       contentType: "survey" | "assignment" | "stemAssessment" | "Course" | ...
     *     },
     *     CourseProgress: { ... }
     *   }
     * ]
     * 
     * For courses (contentType: "Course"), use root-level courseId to call:
     * POST /api/lms/course/course-view with { courseId, userId }
     */
    const normalizedCourses = useMemo(() => {
        if (!Array.isArray(enrolledCourses)) {
            return [];
        }

        return enrolledCourses
            .map((course: any, index: number) => {
                const courseProgress = course?.CourseProgress || course?.courseProgress || {};
                const courseMeta = course?.Courses || course?.course || course || {};

                const lockedOrUnlocked = courseProgress?.lockedOrUnlocked || course?.lockedOrUnlocked;
                const courseProgressStatus =
                    courseProgress?.courseProgress || course?.courseProgressStatus || course?.courseProgress;
                const result = courseProgress?.result || course?.result;
                const contentType = (courseMeta?.contentType || course?.contentType || 'COURSE')
                    .toString()
                    .toUpperCase();
                const buttonText = courseMeta?.buttonText || course?.buttonText;
                const title =
                    courseMeta?.title || course?.title || course?.courseName || course?.name || 'Untitled';
                const description =
                    courseMeta?.description || course?.description || course?.courseDescription || '';
                const duration =
                    courseMeta?.duration || course?.duration || course?.estimatedDuration || '3 hours';
                const subTitle = courseMeta?.subTitle || course?.subTitle || contentType;
                const moodleUrl = courseMeta?.moodleUrl || course?.moodleUrl;
                const reason = courseProgress?.reason || course?.reason;
                const iconUrl = course?.iconUrl || course?.thumbnailUrl || undefined;
                // Extract moodleCourseId to use as lessonId for API calls
                // Priority: Courses.moodleCourseId > course.moodleCourseId
                const moodleCourseId = courseMeta?.moodleCourseId ||
                    course?.moodleCourseId ||
                    courseMeta?.moodleCourseId ||
                    course?.moodleCourseId;

                // Log moodleCourseId extraction for debugging (only for assignments)
                if (courseMeta?.contentType?.includes('ASSIGNMENT') || course?.contentType?.includes('ASSIGNMENT')) {

                }

                const courseOrder =
                    courseMeta?.courseOrder ??
                    course?.courseOrder ??
                    course?.order ??
                    index;

                // Derive state from CourseProgress.* and fall back to existing fields
                const status = (course?.status || course?.courseStatus || '').toString().toLowerCase();
                const progressState = (courseProgressStatus || '').toString().toLowerCase();
                const lockedState = (lockedOrUnlocked || '').toString().toLowerCase();
                const resultState = (result || '').toString().toLowerCase();

                const isCompleted =
                    progressState === 'completed' ||
                    status === 'completed' ||
                    status === 'passed' ||
                    resultState === 'pass' ||
                    course?.isCompleted;

                // Check if assessment is aborted/failed BEFORE checking locked state
                const isAborted =
                    resultState === 'fail' ||
                    resultState === 'failed' ||
                    status === 'aborted' ||
                    status === 'failed' ||
                    progressState === 'aborted' ||
                    progressState === 'failed';

                const isUnlocked = lockedState === 'unlocked';
                const isLocked = lockedState === 'locked';
                const isActiveProgress =
                    progressState === 'notstarted' ||
                    progressState === 'not_started' ||
                    progressState === 'inprogress' ||
                    progressState === 'in_progress' ||
                    progressState === 'started';

                // More lenient state detection - also check status field
                const statusActive = status === 'active' || status === 'in_progress' || status === 'available' || status === 'started';
                const statusLocked = status === 'locked' || status === 'coming_soon';

                let state: 'completed' | 'active' | 'locked' | 'comingSoon' | 'aborted' = 'comingSoon';
                if (isCompleted) {
                    state = 'completed';
                } else if (isAborted) {
                    // Aborted state takes priority over locked
                    state = 'aborted';
                } else if (isUnlocked && (isActiveProgress || statusActive)) {
                    state = 'active';
                } else if (isUnlocked && !isLocked) {
                    // If unlocked but no progress state, still show as active
                    state = 'active';
                } else if (isLocked || statusLocked) {
                    state = 'locked';
                } else if (statusActive) {
                    // Fallback: if status says active, treat as active
                    state = 'active';
                } else {
                    state = 'comingSoon';
                }

                // Progress data
                const progressPercentage =
                    course?.progressPercentage ||
                    course?.progress?.percent ||
                    courseProgress?.percent ||
                    course?.percent ||
                    course?.percentage ||
                    0;

                const completedModules =
                    course?.completedModules ||
                    course?.modulesCompleted ||
                    courseProgress?.completedModules ||
                    course?.questionsAnswered ||
                    course?.answeredQuestions ||
                    0;

                const totalModules =
                    course?.totalModules ||
                    course?.totalModulesCount ||
                    course?.modulesTotal ||
                    courseProgress?.totalModules ||
                    course?.totalQuestions ||
                    course?.questions ||
                    course?.questionsCount ||
                    0;

                // Extract deadline from various possible locations
                const deadline = courseMeta?.deadline ||
                    course?.deadline ||
                    courseProgress?.deadline ||
                    course?.endTime ||
                    course?.endDate ||
                    courseMeta?.endTime ||
                    courseMeta?.endDate;

                // Extract courseId from root level (for course-view API)
                // Priority: course.courseId (root level) > courseMeta.courseId > course.id
                const courseIdForView = course?.courseId ||
                    courseMeta?.courseId ||
                    course?.id ||
                    index;

                const retakeDays = course?.retakeDays || courseMeta?.retakeDays || null;
                const retakeExact = course?.retakeExact || courseMeta?.retakeExact || null;

                // Extract attemptId
                const attemptId = courseMeta?.attemptId || course?.attemptId || courseProgress?.attemptId;

                // Extract lockedOrUnlocked status from CourseProgress
                const lockedOrUnlockedStatus = lockedOrUnlocked || course?.lockedOrUnlocked || 'unlocked';

                return {
                    raw: course,
                    id: course?.id || course?.courseId || courseMeta?.courseId || index,
                    courseId: courseIdForView, // Store root-level courseId for course-view API
                    lessonId: moodleCourseId, // Store moodleCourseId as lessonId for assignment navigation
                    moodleCourseId: moodleCourseId, // Also store separately for clarity
                    attemptId, // Store attemptId
                    order: courseOrder,
                    state,
                    contentType,
                    title,
                    description,
                    duration,
                    subTitle,
                    level: courseMeta?.level || course?.level || subTitle, // Add level field from API
                    moodleUrl,
                    buttonText,
                    reason,
                    iconUrl,
                    progressPercentage,
                    completedModules,
                    totalModules,
                    deadline, // Store deadline for deadline exceeded checks
                    isAborted, // Store aborted state for later use
                    resultState, // Store result state for aborted detection
                    lockedOrUnlocked: lockedOrUnlockedStatus, // Store locked/unlocked status
                    retakeDays: retakeDays, // Store retake days
                    retakeExact: (retakeExact && !retakeExact.includes('NaN')) ? retakeExact : null, // Store exact retake time, filtering out invalid "NaN" strings
                };
            })
            .sort((a, b) => {
                const aOrder = a.order !== undefined && a.order !== null ? Number(a.order) : Infinity;
                const bOrder = b.order !== undefined && b.order !== null ? Number(b.order) : Infinity;
                return aOrder - bOrder;
            });
    }, [enrolledCourses]);

    const activeCourses = useMemo(
        () => normalizedCourses.filter((c) => c.state === 'active'),
        [normalizedCourses]
    );
    const lockedCourses = useMemo(
        () => normalizedCourses.filter((c) => c.state === 'locked' || c.state === 'aborted'),
        [normalizedCourses]
    );
    const comingSoonCourses = useMemo(
        () => normalizedCourses.filter((c) => c.state === 'comingSoon'),
        [normalizedCourses]
    );
    // Helper function to check if deadline has passed
    const isDeadlineExceeded = useCallback((deadline: string | null | undefined): boolean => {
        if (!deadline) return false;

        try {
            // Parse various deadline formats
            // Format examples: "7th January 2026, 5:18pm", "2026-01-07T17:18:00.000Z", etc.
            let deadlineDate: Date | null = null;

            // Try ISO format first
            if (deadline.includes('T') || deadline.includes('Z')) {
                deadlineDate = new Date(deadline);
            } else {
                // Try parsing common date formats
                // Handle formats like "7th January 2026, 5:18pm"
                const dateStr = deadline.replace(/(\d+)(st|nd|rd|th)/, '$1'); // Remove ordinal suffixes
                deadlineDate = new Date(dateStr);
            }

            if (!deadlineDate || isNaN(deadlineDate.getTime())) {
                return false; // Invalid date
            }

            const now = new Date();
            return deadlineDate < now;
        } catch (error) {
            return false;
        }
    }, []);

    const completedCourses = useMemo(
        () => normalizedCourses.filter((c) => c.state === 'completed'),
        [normalizedCourses]
    );

    // Find assessments/exams with expired deadlines that aren't already completed
    const deadlineExceededAssessments = useMemo(() => {
        return normalizedCourses
            .filter((course) => {
                const isAssessment =
                    course.contentType.includes('ASSESSMENT') || course.contentType.includes('TEST');
                if (!isAssessment) return false;

                // Check if already completed
                if (course.state === 'completed') return false;

                // Check for deadline - use the deadline field we stored during normalization
                const deadline = course.deadline;

                return deadline && isDeadlineExceeded(deadline);
            })
            .map((course) => ({
                ...course,
                state: 'completed' as const, // Mark as completed for display
            }));
    }, [normalizedCourses, isDeadlineExceeded]);

    // Combine completed courses with deadline-exceeded assessments
    const allCompletedItems = useMemo(() => {
        return [...completedCourses, ...deadlineExceededAssessments];
    }, [completedCourses, deadlineExceededAssessments]);

    // Process completed courses into CompletedActivitiesCard items
    const completedItems = useMemo(() => {
        return allCompletedItems.map((course) => {
            const contentType = course.contentType || '';
            const contentTypeUpper = contentType.toUpperCase();
            const titleLower = (course.title || '').toLowerCase();

            // Treat STEM / Engineering assessments as assessments even if contentType
            // is not correctly tagged from backend. This ensures their CTA shows
            // "View Report" instead of "Rewatch Course" when finished.
            const isStemOrEngineeringAssessment =
                titleLower.includes('stem assessment') ||
                titleLower.includes('engineering assessment') ||
                titleLower.includes('engineering systems');

            const isAssessment =
                contentTypeUpper.includes('ASSESSMENT') ||
                contentTypeUpper.includes('TEST') ||
                isStemOrEngineeringAssessment;
            const isAssignment = contentType.includes('ASSIGNMENT');

            // Check if this is a deadline-exceeded assessment
            const deadline = course.deadline;
            const isDeadlinePassed =
                deadline &&
                isDeadlineExceeded(deadline) &&
                isAssessment &&
                !completedCourses.some((c) => c.id === course.id);

            // Special-case: Automotive Awareness Assignment in completed activities
            // Check for "CC Automotive" or any automotive-related assignment
            const courseTitleLower = (course.title || '').toLowerCase();
            const isAutomotiveAwarenessAssignment =
                isAssignment &&
                (courseTitleLower.includes('automotive') ||
                    courseTitleLower.includes('cc automotive') ||
                    courseTitleLower.includes('automotive awareness'));

            // Determine button label
            let buttonLabel: string | undefined;

            const isSurvey = courseTitleLower.includes('survey') ||
                contentTypeUpper.includes('SURVEY') ||
                course.subTitle?.toLowerCase().includes('survey');

            if (isSurvey) {
                // Remove button for surveys as requested
                buttonLabel = undefined;
            } else if (isAssessment) {
                // Force 'View Report' for assessments
                buttonLabel = 'View Report';
            } else if (isAssignment) {
                // Force 'View Submission' for assignments
                buttonLabel = 'View Submission';
            } else if (isAutomotiveAwarenessAssignment) {
                buttonLabel = 'View Submission';
            } else {
                // Fallback to Re-watch Course
                buttonLabel = 'Re-watch Course';
            }

            return {
                checkIconUrl: '', // Icon wiring handled separately; keeps visuals unchanged for now
                useGreenCheck: isAssessment, // Use green check icon for completed assessments
                subtitle: isDeadlinePassed
                    ? 'ASSESSMENT DEADLINE EXCEEDED'
                    : isAssessment
                        ? 'ASSESSMENT CLEARED'
                        : isAssignment
                            ? 'ASSIGNMENT COMPLETED'
                            : 'COURSE COMPLETED',
                title: course.title,
                buttonLabel,
                onButtonPress: isAssessment
                    ? () => handleViewReport(course)
                    : (isAssignment || isAutomotiveAwarenessAssignment)
                        ? () => handleViewSubmission(course)
                        : () => handleRewatchCourse(course),
            };
        });
    }, [allCompletedItems, isDeadlineExceeded, completedCourses]);

    // Debug: Log data when it changes
    useEffect(() => {

        if (enrolledCourses && Array.isArray(enrolledCourses)) {
        } else if (enrolledCourses) {
        } else {
        }

        // Log normalized courses
    }, [profileData, profilePercentage, loading, error, enrolledCourses, isEnrolled, normalizedCourses, activeCourses, lockedCourses, comingSoonCourses, completedCourses]);

    const completedCount = completedItems.length;
    const totalCount = normalizedCourses.length;

    const handleOpenMoodleUrl = async (url?: string, course?: any) => {
        // PROFILE GATING: Check profile completion before allowing any content access
        // This applies to ALL content types (assignments, assessments, courses, etc.)
        const canProceed = await checkGating();
        if (!canProceed) {
            // Modal will be shown automatically by checkGating()
            return;
        }

        // Check if this is Automotive Awareness course - check both URL and course title/subtitle
        // This check should happen even if URL is missing, as we can identify by title
        const courseTitle = (course?.title || '').toLowerCase();
        const courseSubtitle = (course?.subTitle || '').toLowerCase();
        const isAutomotiveAwareness = (courseTitle.includes('automotive') &&
            (courseTitle.includes('awareness') || courseSubtitle.includes('awareness'))) ||
            (url && (url.includes('/automotive') && url.includes('/awareness')));

        if (isAutomotiveAwareness) {

            // Get courseId from root level of enrolled courses API response
            // Priority: course.courseId (from normalized) > course.raw.courseId (root level) > course.raw.Courses.courseId > fallback
            const courseId = course?.courseId ||
                course?.raw?.courseId ||
                course?.raw?.Courses?.courseId ||
                course?.id ||
                course?.moodleCourseId;


            // Ensure courseId is a valid string
            const validCourseId = courseId &&
                courseId !== 'undefined' &&
                courseId !== 'null' &&
                String(courseId).trim() !== '';

            const courseIdString = validCourseId ? String(courseId).trim() : '';

            if (validCourseId) {
                // Navigate to AutomotiveAwareness list screen
                navigation.navigate('AutomotiveAwareness', { courseId: courseIdString });
            } else {
                navigation.navigate('AutomotiveAwareness', { courseId: courseIdString });
            }
            return;
        }

        // Check if this is a Role Recommendation course - navigate to FAQ screen
        const isRoleRecommendation = course?.contentType &&
            (course.contentType.includes('ROLERECOMMENDATION') ||
                course.contentType.toUpperCase().includes('ROLERECOMMENDATION')) ||
            (url && (url.includes('/role') || url.includes('student/role'))) ||
            course?.title?.toLowerCase().includes('role recommendation') ||
            course?.buttonText?.toLowerCase().includes('view insights');

        if (isRoleRecommendation) {
            navigation.navigate('RoleRecommendation');
            return;
        }

        if (!url) return;

        // Check if this is an assignment - check both URL and course contentType
        const isAssignmentUrl = url.includes('/student/assignment') ||
            url.includes('/assignment');
        const isAssignmentCourse = course?.contentType &&
            (course.contentType.includes('ASSIGNMENT') ||
                course.contentType.toUpperCase().includes('ASSIGNMENT'));

        if (isAssignmentUrl || isAssignmentCourse) {
            // Extract moodleCourseId to use as lessonId - prioritize from normalized course data
            let lessonId: string | undefined;

            // First, try to get moodleCourseId from normalized course data
            if (course?.moodleCourseId) {
                lessonId = course.moodleCourseId;
            } else if (course?.lessonId) {
                // Fallback to lessonId if moodleCourseId not available
                lessonId = course.lessonId;
            } else if (isAssignmentUrl) {
                // Extract from URL path if not in course data
                const urlParts = url.split('/');
                lessonId = urlParts[urlParts.length - 1];
            }

            // Fallback to raw course data if extraction didn't work
            if (!lessonId) {
                lessonId = course?.raw?.Courses?.moodleCourseId ||
                    course?.raw?.moodleCourseId ||
                    course?.raw?.Courses?.lessonId ||
                    course?.raw?.lessonId ||
                    course?.raw?.Courses?.id ||
                    course?.raw?.id ||
                    course?.raw?.courseId ||
                    course?.raw?.Courses?.courseId;
            }

            if (lessonId) {
                // Pass both lessonId (for fetching contents) and moodleCourseId (for start assignment API)
                // moodleCourseId comes from Courses.moodleCourseId in the enrolled courses API response
                // If not available in normalized course, try to get from raw course data
                const moodleCourseIdValue = course?.moodleCourseId ||
                    course?.raw?.Courses?.moodleCourseId ||
                    course?.raw?.moodleCourseId ||
                    course?.lessonId ||
                    lessonId;
                navigation.navigate('AssignmentInstructions', {
                    lessonId: lessonId, // Used for /api/lms/lesson/contents (POST /api/lms/lesson/contents)
                    assignmentId: lessonId,
                    moodleCourseId: moodleCourseIdValue, // Used for /api/lms/v1/attempt/assignment (POST /api/lms/v1/attempt/assignment)
                });
            } else {
            }
            return;
        }

        // Check for Survey URL pattern (including "career survey")
        const isSurveyUrl = url.includes('/student/student-survey-intro') ||
            url.includes('student-survey-intro') ||
            url.includes('/survey');
        const isSurveyCourse = course?.title?.toLowerCase().includes('survey') ||
            course?.title?.toLowerCase().includes('career') ||
            course?.subTitle?.toLowerCase().includes('survey') ||
            course?.subTitle?.toLowerCase().includes('career') ||
            course?.contentType?.toLowerCase().includes('survey');

        if (isSurveyUrl || isSurveyCourse) {
            // Extract moodleCourseId to use as lessonId for API calls
            const moodleCourseId = course?.moodleCourseId || course?.lessonId;

            if (moodleCourseId) {
                // Navigate to instructions screen first, which will then navigate to SurveyAssessmentQuestions
                navigation.navigate('EngineeringAssessmentInstructions', {
                    lessonId: moodleCourseId,
                    moodleCourseId: moodleCourseId,
                    title: course?.title,
                    description: course?.description,
                    subtitle: course?.subTitle || course?.contentType,
                    contentType: course?.contentType,
                    buttonText: course?.buttonText, // Pass buttonText from API
                });
            } else {
            }
            return;
        }

        // Check if this is a regular course (not assignment, survey, or assessment)
        // For regular courses, navigate to LearningPath screen which will fetch course-view API
        const isRegularCourse = !isAssignmentUrl &&
            !isAssignmentCourse &&
            !url.includes('/student/student-survey-intro') &&
            !url.includes('/survey') &&
            !url.includes('/student/engIntro') &&
            !url.includes('engIntro') &&
            course?.contentType &&
            (course.contentType.includes('COURSE') ||
                course.contentType.toUpperCase().includes('COURSE'));

        if (isRegularCourse) {
            // Extract courseId from root level of enrolled courses API response
            // This is the courseId that should be used for POST /api/lms/course/course-view
            // Priority: course.courseId (from normalized) > course.raw.courseId (root level) > fallback
            const courseId = course?.courseId ||
                course?.raw?.courseId ||
                course?.id ||
                course?.moodleCourseId;


            if (courseId) {
                // Navigate to LearningPath screen which will fetch course-view API with this courseId
                navigation.navigate('LearningPath', { courseId });
                return;
            } else {
            }
        }

        // Check for Engineering Systems Assessment URL pattern
        if (url.includes('/student/engIntro') || url.includes('engIntro') || url.includes('/student/eng/attempt')) {
            const fallbackId = course?.moodleCourseId || course?.id || course?.courseId || course?.raw?.id;
            navigation.navigate('EngineeringSystemsAssessment', {
                lessonId: String(fallbackId),
                moodleCourseId: String(fallbackId),
                title: course?.title || 'Engineering Systems Assessment',
                description: course?.description,
                subtitle: course?.subTitle || course?.contentType,
                contentType: course?.contentType,
            });
            return;
        }

        // Check for other assessment/test patterns
        const isAssessmentUrl = url.includes('/student/assessment') ||
            url.includes('/assessment') ||
            url.includes('/test') ||
            url.includes('/quiz');
        const isAssessmentCourse = course?.contentType &&
            (course.contentType.includes('ASSESSMENT') ||
                course.contentType.includes('TEST') ||
                course.contentType.toUpperCase().includes('ASSESSMENT'));

        if (isAssessmentUrl || isAssessmentCourse) {
            // Extract moodleCourseId to use as lessonId for API calls
            // Use a comprehensive fallback strategy to ensure we always have an ID
            const targetId = course?.moodleCourseId || course?.lessonId || course?.id || course?.courseId || course?.raw?.id;
            const targetIdString = String(targetId);


            // Check if this is STEM Assessment
            const isStemAssessment = course?.title?.toLowerCase().includes('stem') ||
                course?.subTitle?.toLowerCase().includes('stem') ||
                targetIdString?.includes('LID-A-0019');

            if (isStemAssessment) {
                navigation.navigate('StemAssessmentInstructions', {
                    lessonId: targetIdString,
                    moodleCourseId: targetIdString,
                    title: course?.title || 'STEM Assessment',
                    description: course?.description,
                    subtitle: course?.subTitle,
                    contentType: course?.contentType,
                });
                return;
            }

            // Check if Automotive Assessment
            const isAutomotive = course?.title?.toLowerCase().includes('automotive') ||
                course?.subTitle?.toLowerCase().includes('automotive');

            if (isAutomotive) {
                navigation.navigate('AutomotiveQuizInstructions', {
                    lessonId: targetIdString,
                    courseId: targetIdString, // Automotive screen might expect courseId
                    title: course?.title || 'Automotive Assessment',
                    description: course?.description,
                });
                return;
            }

            // Check if Engineering Assessment
            const isEngineering = course?.title?.toLowerCase().includes('engineering') ||
                course?.subTitle?.toLowerCase().includes('engineering');

            if (isEngineering) {
                navigation.navigate('EngineeringSystemsAssessment', {
                    lessonId: targetIdString,
                    moodleCourseId: targetIdString,
                    title: course?.title || 'Engineering Systems Assessment',
                    description: course?.description,
                    subtitle: course?.subTitle || course?.contentType,
                    contentType: course?.contentType,
                });
                return;
            }

            // Default/Generic Assessment
            navigation.navigate('EngineeringAssessmentInstructions', {
                lessonId: targetIdString,
                moodleCourseId: targetIdString,
                title: course?.title,
                description: course?.description,
                subtitle: course?.subTitle || course?.contentType,
                contentType: course?.contentType,
                buttonText: course?.buttonText, // Pass buttonText from API
            });
            return;
        }
        return;


        // For external URLs (moodle URLs), use Linking
        // Check if it's a full URL (starts with http:// or https://)
        if (url && typeof url === 'string' && ((url as string).startsWith('http://') || (url as string).startsWith('https://'))) {
            Linking.openURL(url as string).catch((err) => {
            });
            return;
        }

        // Relative URL that doesn't match any known pattern - log for debugging
    };

    // Show skeleton loader while fetching initial data or if there's a critical error with no data
    if (loading || (error && !profileData && !enrolledCourses)) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <Header onProfilePress={handleProfilePress} onLogoPress={() => navigation.navigate('Home')} />
                <BreadcrumbBar items={['Your Learning Journey']} />
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <HomeScreenSkeleton />
                </ScrollView>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            {/* Header */}
            <Header
                onProfilePress={handleProfilePress}
                onNotificationPress={handleNotificationPress}
                onLogoPress={handleLogoPress}
            />

            {/* Breadcrumb Bar */}
            <BreadcrumbBar items={['Your Learning Journey']} />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Complete Your Profile Widget */}
                <CompleteProfileWidget
                    // Pass 0 if loading to avoid jumping
                    percentage={loading ? 0 : percentageValue}
                    onUpdatePress={handleUpdateProfile}
                    loading={loading && !profilePercentage} // Show skeleton if loading AND no percentage data
                />

                {/* Learning Journey Section */}
                <View style={styles.learningJourneySection}>
                    <Text style={styles.sectionTitle}>Your Learning Journey</Text>
                    <View style={styles.blocksContainer}>
                        {/* Section 3: Past Activities - Show first if there are completed items */}
                        {completedCount > 0 && (
                            <CompletedActivitiesCard
                                completed={completedCount}
                                total={totalCount || completedCount}
                                completedItems={completedItems}
                            />
                        )}

                        {/* Section 1: Active / Unlocked Courses */}
                        {activeCourses.length > 0 && (
                            <>
                                {activeCourses.map((course) => {
                                    // Check if this is an assessment (case-insensitive)
                                    const contentTypeUpper = (course.contentType || '').toUpperCase();
                                    const isAssessment = (contentTypeUpper.includes('ASSESSMENT') || contentTypeUpper.includes('TEST')) &&
                                        !course.title?.toLowerCase().includes('automotive'); // Exempt Automotive course from being treated as assessment

                                    // Check if this is a survey FIRST (before assessment check)
                                    const isSurvey = course.title?.toLowerCase().includes('survey') ||
                                        course.title?.toLowerCase().includes('career') ||
                                        course.subTitle?.toLowerCase().includes('survey') ||
                                        course.subTitle?.toLowerCase().includes('career') ||
                                        course.contentType?.toLowerCase().includes('survey') ||
                                        course.moodleUrl?.includes('/survey') ||
                                        course.moodleUrl?.includes('student-survey-intro');

                                    if (isSurvey) {
                                        // Extract moodleCourseId to use as lessonId for API calls
                                        const moodleCourseId = course?.moodleCourseId || course?.lessonId;

                                        // Check if assessment is aborted
                                        // Check if assessment is aborted
                                        const resultState = (course?.resultState || course?.raw?.result || course?.raw?.CourseProgress?.result || '').toString().toLowerCase();
                                        const status = (course?.raw?.status || course?.raw?.courseStatus || '').toString().toLowerCase();
                                        const isAborted = resultState === 'fail' ||
                                            resultState === 'failed' ||
                                            status === 'aborted' ||
                                            status === 'failed' ||
                                            course?.state === 'aborted';

                                        // Calculate reattempt days (if available from API)
                                        // Calculate reattempt days (if available from API)
                                        const reattemptDays = course?.retakeDays || course?.raw?.reattemptDays || course?.raw?.daysUntilReattempt || 60;

                                        if (isAborted) {
                                            return (
                                                <AbortedAssessmentCard
                                                    key={course.id}
                                                    subtitle="TEST"
                                                    title={course.title}
                                                    reattemptDays={reattemptDays}
                                                    buttonLabel={course?.buttonText}
                                                    onViewReport={() => handleViewReport(course)}
                                                />
                                            );
                                        }

                                        // Check if survey is in progress
                                        const isSurveyInProgress = course?.raw?.CourseProgress?.courseProgress === 'inProgress' ||
                                            course?.buttonText?.toLowerCase().includes('resume') ||
                                            course?.raw?.Courses?.attemptId;
                                        const surveyAttemptId = course?.attemptId || course?.raw?.Courses?.attemptId || course?.raw?.attemptId;

                                        return (
                                            <EngineeringAssessmentCard
                                                key={course.id}
                                                subtitle={course?.contentType?.toUpperCase() || 'SURVEY'}
                                                title={course.title}
                                                description={course.description || 'You need to clear the test by scoring at least 7/10 in-order to access the next activity in your journey'}
                                                level={course.level || course.subTitle || 'Beginner'}
                                                duration={course.duration || '3 hours'}
                                                buttonLabel={course?.buttonText || (isSurveyInProgress ? "Resume Survey" : "Start Survey")}
                                                onButtonPress={() => handleCardStart(course)}
                                            />
                                        );
                                    }

                                    // Use the already declared contentTypeUpper and isAssessment variables

                                    if (isAssessment) {
                                        // Extract moodleCourseId to use as lessonId for API calls
                                        const moodleCourseId = course?.moodleCourseId || course?.lessonId || course?.id;

                                        // Check if assessment is aborted
                                        // Check if assessment is aborted
                                        const resultState = (course?.resultState || course?.raw?.result || course?.raw?.CourseProgress?.result || '').toString().toLowerCase();
                                        const status = (course?.raw?.status || course?.raw?.courseStatus || '').toString().toLowerCase();
                                        const isAborted = resultState === 'fail' ||
                                            resultState === 'failed' ||
                                            status === 'aborted' ||
                                            status === 'failed' ||
                                            course?.state === 'aborted';

                                        // Calculate reattempt days (if available from API)
                                        // Calculate reattempt days (if available from API)
                                        const reattemptDays = course?.retakeDays || course?.raw?.reattemptDays || course?.raw?.daysUntilReattempt || 60;

                                        if (isAborted) {
                                            return (
                                                <AbortedAssessmentCard
                                                    key={course.id}
                                                    subtitle="TEST"
                                                    title={course.title}
                                                    reattemptDays={reattemptDays}
                                                    buttonLabel={course?.buttonText}
                                                    onViewReport={() => {
                                                        // Navigate to assessment report
                                                        if (moodleCourseId) {
                                                            navigation.navigate('StemAssessmentReport', {
                                                                lessonId: moodleCourseId,
                                                                moodleCourseId: moodleCourseId,
                                                            });
                                                        }
                                                    }}
                                                />
                                            );
                                        }

                                        return (
                                            <EngineeringAssessmentCard
                                                key={course.id}
                                                subtitle={course?.contentType?.toUpperCase() || 'ASSESSMENT'}
                                                title={course.title}
                                                description={course.description || 'You need to clear the test by scoring at least 7/10 in-order to access the next activity in your journey'}
                                                level={course.level || course.subTitle || 'Beginner'}
                                                duration={course.duration || '3 hours'}
                                                buttonLabel={course?.buttonText || (isSurvey ? "Start Survey" : "Start Assessment")}
                                                onButtonPress={() => handleCardStart(course)}
                                            />
                                        );
                                    }

                                    // Regular course card
                                    return (
                                        <ActiveCourseCard
                                            key={course.id}
                                            iconUrl={course.iconUrl}
                                            subtitle={course.subTitle || course.contentType}
                                            title={course.title}
                                            description={course.description || 'Continue your learning journey with this course.'}
                                            level={course.subTitle}
                                            duration={course.duration}
                                            contentType={course.contentType}
                                            lockedOrUnlocked={course.lockedOrUnlocked}
                                            retakeDays={course.retakeDays}
                                            retakeExact={course.retakeExact}
                                            progressPercentage={course.progressPercentage}
                                            completedModules={course.completedModules}
                                            totalModules={course.totalModules}
                                            primaryButtonLabel={course.buttonText || 'Start Learning'}
                                            onPrimaryButtonPress={() => handleCardStart(course)}
                                        />
                                    );
                                })}
                            </>
                        )}

                        {/* Section 2: Locked / Coming Soon Courses */}
                        {(lockedCourses.length > 0 || comingSoonCourses.length > 0) && (
                            <>
                                {lockedCourses.map((course) => {
                                    // Check if this is an aborted assessment
                                    const contentTypeUpper = (course.contentType || '').toUpperCase();
                                    const isAssessment = contentTypeUpper.includes('ASSESSMENT') || contentTypeUpper.includes('TEST');
                                    const moodleCourseId = course?.moodleCourseId || course?.lessonId;

                                    // Check if assessment is aborted
                                    const resultState = course?.resultState || (course?.raw?.result || course?.raw?.CourseProgress?.result || '').toString().toLowerCase();
                                    const status = (course?.raw?.status || course?.raw?.courseStatus || '').toString().toLowerCase();
                                    const isAborted = course?.isAborted ||
                                        resultState === 'fail' ||
                                        resultState === 'failed' ||
                                        status === 'aborted' ||
                                        status === 'failed';

                                    // Calculate reattempt days (if available from API)
                                    const reattemptDays = course?.raw?.reattemptDays || course?.raw?.daysUntilReattempt || 60;

                                    if (isAssessment && isAborted) {
                                        return (
                                            <AbortedAssessmentCard
                                                key={course.id}
                                                subtitle="TEST"
                                                title={course.title}
                                                reattemptDays={reattemptDays}
                                                iconUrl={course.iconUrl}
                                                buttonLabel={course?.buttonText}
                                                onViewReport={() => handleViewReport(course)}
                                            />
                                        );
                                    }

                                    return (
                                        <LockedCourseCard
                                            key={course.id}
                                            iconUrl={course.iconUrl}
                                            subtitle={course.subTitle || course.contentType}
                                            title={course.title}
                                            description={course.description || 'This course will be available soon.'}
                                            level={course.subTitle}
                                            duration={course.duration}
                                        />
                                    );
                                })}
                                {comingSoonCourses.map((course) => (
                                    <ComingSoonCourseCard
                                        key={course.id}
                                        iconUrl={course.iconUrl}
                                        subtitle={course.subTitle || course.contentType}
                                        title={course.title}
                                    />
                                ))}
                            </>
                        )}

                        {/* Fallback: Render ALL courses if normalizedCourses is empty but enrolledCourses has data */}
                        {normalizedCourses.length === 0 && Array.isArray(enrolledCourses) && enrolledCourses.length > 0 && (
                            <>
                                <HomeSectionHeader title="Your Courses" />
                                {enrolledCourses.map((course: any, index: number) => {
                                    const courseStatus = course?.status?.toLowerCase() || course?.courseStatus?.toLowerCase() || '';
                                    const courseType = course?.type?.toUpperCase() || course?.courseType?.toUpperCase() || course?.contentType?.toUpperCase() || 'COURSE';
                                    const isAssessment = courseType.includes('ASSESSMENT') || courseType.includes('TEST');
                                    const isAssignment = courseType.includes('ASSIGNMENT');
                                    const isCompleted = courseStatus === 'completed' || courseStatus === 'passed' || course?.isCompleted;
                                    const isReattempt = courseStatus === 'failed' || courseStatus === 'reattempt' || course?.needsReattempt;
                                    const isActive = courseStatus === 'active' || courseStatus === 'in_progress' || courseStatus === 'available';

                                    // Determine block type
                                    let blockType: 'active' | 'comingSoon' | 'reattempt' = 'comingSoon';
                                    if (isActive) blockType = 'active';
                                    else if (isReattempt) blockType = 'reattempt';

                                    // Skip completed (already shown in CompletedActivitiesCard)
                                    if (isCompleted) return null;

                                    const courseTitle = course?.title || course?.courseName || course?.name || course?.Courses?.title || 'Untitled';
                                    let courseDescription = course?.description || course?.courseDescription || course?.Courses?.description || '';

                                    // Format deadline if it exists and clean up any "Invalid Date" text in description
                                    const deadline = course?.deadline || course?.raw?.deadline || course?.CourseProgress?.deadline || course?.raw?.CourseProgress?.deadline;

                                    // Remove any "Invalid Date" text from description
                                    if (courseDescription) {
                                        courseDescription = courseDescription.replace(/Invalid Date/gi, '').trim();
                                    }

                                    if (isAssignment && deadline) {
                                        try {
                                            // Format deadline for display
                                            let deadlineDate: Date | null = null;

                                            // Try ISO format first
                                            if (deadline.includes('T') || deadline.includes('Z')) {
                                                deadlineDate = new Date(deadline);
                                            } else {
                                                // Try parsing common date formats
                                                const dateStr = deadline.replace(/(\d+)(st|nd|rd|th)/, '$1'); // Remove ordinal suffixes
                                                deadlineDate = new Date(dateStr);
                                            }

                                            if (deadlineDate && !isNaN(deadlineDate.getTime())) {
                                                const formattedDeadline = deadlineDate.toLocaleDateString('en-GB', {
                                                    day: 'numeric',
                                                    month: 'long',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                });
                                                // Replace any existing deadline text or append if not present
                                                const deadlineRegex = /deadline:\s*[^\n]*/gi;
                                                if (deadlineRegex.test(courseDescription)) {
                                                    courseDescription = courseDescription.replace(deadlineRegex, `Deadline: ${formattedDeadline}`);
                                                } else if (!courseDescription.toLowerCase().includes('deadline')) {
                                                    courseDescription = courseDescription
                                                        ? `${courseDescription}\n\nDeadline: ${formattedDeadline}`
                                                        : `Deadline: ${formattedDeadline}`;
                                                }
                                            }
                                        } catch (error) {
                                            // Don't add invalid date to description
                                        }
                                    }

                                    const courseLevel = course?.level || course?.difficulty || course?.Courses?.level || 'Beginner';
                                    const courseDuration = course?.duration || course?.estimatedDuration || course?.Courses?.duration || '3 hours';
                                    // Import generic assessment/space logo as fallback
                                    const AssessmentSpaceLogo = require('../../../assets/assesmentLogoSpace.png');



                                    // Determine icon URL with fallback for Automotive courses
                                    let courseIconUrl = course?.iconUrl || course?.thumbnailUrl || course?.raw?.iconUrl || course?.raw?.thumbnailUrl || course?.Courses?.iconUrl;

                                    // Fallback for Automotive/Engineering courses if API icon is missing
                                    if (!courseIconUrl && (courseTitle?.toLowerCase().includes('automotive') || courseTitle?.toLowerCase().includes('engineering'))) {
                                        courseIconUrl = AssessmentSpaceLogo;
                                    }

                                    // Explicit undefined if still null
                                    if (!courseIconUrl) courseIconUrl = undefined;

                                    // Extract progress data from API - handle nested structures
                                    const courseProgress = course?.CourseProgress || course?.courseProgress || course?.progress || {};
                                    const progressPercentage = course?.progressPercentage || course?.progress?.percent || courseProgress?.percent || course?.percent || course?.percentage || 0;
                                    const completedModules = course?.completedModules || course?.modulesCompleted || courseProgress?.completedModules || 0;
                                    const totalModules = course?.totalModules || course?.totalModulesCount || course?.modulesTotal || courseProgress?.totalModules || 10;

                                    // Use EngineeringAssessmentCard for assessments, JourneyBlock for assignments
                                    if (isAssessment) {
                                        // Extract moodleCourseId to use as lessonId for API calls
                                        const moodleCourseId = course?.moodleCourseId ||
                                            course?.lessonId ||
                                            course?.Courses?.moodleCourseId ||
                                            course?.raw?.moodleCourseId;

                                        // Check if assessment is aborted
                                        const resultState = (course?.result || course?.CourseProgress?.result || courseStatus || '').toString().toLowerCase();
                                        const isAborted = resultState === 'fail' ||
                                            resultState === 'failed' ||
                                            courseStatus === 'aborted' ||
                                            courseStatus === 'failed' ||
                                            isReattempt; // Reattempt also means aborted/failed

                                        // Calculate reattempt days (if available from API)
                                        const reattemptDays = course?.reattemptDays || course?.daysUntilReattempt || 60;

                                        if (isAborted) {
                                            return (
                                                <AbortedAssessmentCard
                                                    key={course?.id || course?.courseId || course?.Courses?.courseId || index}
                                                    subtitle="TEST"
                                                    title={courseTitle}
                                                    reattemptDays={reattemptDays}
                                                    iconUrl={courseIconUrl}
                                                    buttonLabel={course?.buttonText}
                                                    onViewReport={() => {
                                                        // Navigate to assessment report
                                                        if (moodleCourseId) {
                                                            navigation.navigate('StemAssessmentReport', {
                                                                lessonId: moodleCourseId,
                                                                moodleCourseId: moodleCourseId,
                                                            });
                                                        }
                                                    }}
                                                />
                                            );
                                        }

                                        // Check if this is a survey (including "career survey")
                                        const isSurvey = courseTitle?.toLowerCase().includes('survey') ||
                                            courseTitle?.toLowerCase().includes('career') ||
                                            course?.subTitle?.toLowerCase().includes('survey') ||
                                            course?.subTitle?.toLowerCase().includes('career') ||
                                            course?.contentType?.toLowerCase().includes('survey') ||
                                            course?.moodleUrl?.includes('/survey') ||
                                            course?.moodleUrl?.includes('student-survey-intro');

                                        return (
                                            <EngineeringAssessmentCard
                                                key={course?.id || course?.courseId || course?.Courses?.courseId || index}
                                                subtitle={(course?.contentType || course?.Courses?.contentType || 'ASSESSMENT').toUpperCase()}
                                                title={courseTitle}
                                                description={courseDescription || 'You need to clear the test by scoring at least 7/10 in-order to access the next activity in your journey'}
                                                level={course?.level || courseLevel}
                                                duration={courseDuration}
                                                iconUrl={courseIconUrl}
                                                buttonLabel={course?.buttonText || (isSurvey ? "Start Survey" : "Start Assessment")}
                                                onButtonPress={() => handleCardStart(course)}
                                            />
                                        );
                                    }
                                    if (isAssignment) {
                                        return (
                                            <JourneyBlock
                                                key={course?.id || course?.courseId || course?.Courses?.courseId || index}
                                                type={blockType}
                                                iconUrl={courseIconUrl}
                                                subtitle="ASSIGNMENT"
                                                title={courseTitle}
                                                description={courseDescription || 'Complete this assignment to progress in your learning journey.'}
                                                level={courseLevel}
                                                duration={courseDuration}
                                                buttonLabel={course?.buttonText || (progressPercentage > 0 ? 'Resume Learning' : 'Start Assignment')}
                                                onButtonPress={() => handleCardStart(course)}
                                                onSecondaryButtonPress={() => handleCourseDetails(courseTitle)}
                                                progressPercentage={isActive ? progressPercentage : undefined}
                                                completedModules={isActive ? completedModules : undefined}
                                                totalModules={isActive ? totalModules : undefined}
                                                buttons={isReattempt ? [
                                                    {
                                                        label: course?.reattemptMessage || 'Locked',
                                                        disabled: course?.canReattempt === false,
                                                        showIcon: course?.canReattempt === false,
                                                        onPress: handleReattempt,
                                                    },
                                                    {
                                                        label: 'Open Previous Report',
                                                        disabled: false,
                                                        onPress: handleOpenPreviousReport,
                                                    },
                                                ] : undefined}
                                            />
                                        );
                                    }

                                    // For regular courses, use ActiveCourseCard if active, otherwise ComingSoonCourseCard
                                    if (isActive) {
                                        const isAutoCourse = courseTitle?.toLowerCase().includes('automotive') ||
                                            course?.title?.toLowerCase().includes('automotive') ||
                                            course?.Courses?.title?.toLowerCase().includes('automotive');

                                        return (
                                            <ActiveCourseCard
                                                key={course?.id || course?.courseId || course?.Courses?.courseId || index}
                                                iconUrl={courseIconUrl}
                                                subtitle={courseType}
                                                title={courseTitle}
                                                description={courseDescription || 'Continue your learning journey with this course.'}
                                                level={courseLevel}
                                                duration={courseDuration}
                                                contentType={course?.contentType || course?.Courses?.contentType}
                                                lockedOrUnlocked={course?.lockedOrUnlocked || course?.CourseProgress?.lockedOrUnlocked}
                                                retakeDays={course?.retakeDays}
                                                retakeExact={course?.retakeExact}
                                                progressPercentage={progressPercentage}
                                                completedModules={completedModules}
                                                totalModules={totalModules}
                                                primaryButtonLabel={isAutoCourse ? (progressPercentage > 0 ? "Resume Learning" : "Start Learning") : (course?.buttonText || course?.Courses?.buttonText || 'Start Learning')}
                                                onPrimaryButtonPress={() => handleCardStart(course)}
                                                secondaryButtonLabel={isAutoCourse ? "Learning Path" : "Course Details"}
                                                onSecondaryButtonPress={() => {
                                                    if (isAutoCourse) {
                                                        navigation.navigate('AutomotiveAwareness', { courseId: (course?.courseId || course?.id || course?.Courses?.courseId).toString() });
                                                    } else {
                                                        handleCourseDetails(courseTitle);
                                                    }
                                                }}
                                            />
                                        );
                                    }

                                    return (
                                        <ComingSoonCourseCard
                                            key={course?.id || course?.courseId || course?.Courses?.courseId || index}
                                            iconUrl={courseIconUrl}
                                            subtitle={courseType}
                                            title={courseTitle}
                                        />
                                    );
                                })}
                            </>
                        )}

                        {/* Empty state - show message if no courses at all */}
                        {(!enrolledCourses || !Array.isArray(enrolledCourses) || enrolledCourses.length === 0) && !loading && (
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyStateText}>
                                    {isEnrolled === false
                                        ? 'You are not enrolled in any courses yet.'
                                        : 'No courses available at the moment.'}
                                </Text>
                                <Text style={styles.emptyStateSubtext}>
                                    {isEnrolled === false
                                        ? 'Please contact your administrator to get enrolled in courses.'
                                        : 'Check back later for new learning opportunities.'}
                                </Text>
                            </View>
                        )}
                    </View>
                </View>
            </ScrollView>

            {/* Gating Modal */}
            {/* State-Driven Overlay System */}
            {showProfileGatingModal && (
                <>
                    <ScreenOverlay onPress={() => setShowProfileGatingModal(false)} />
                    <BeforeWeBeginModal
                        visible={showProfileGatingModal}
                        percentages={profilePercentages}
                        isLoading={checkingProfile}
                        onAddDetails={handleAddDetails}
                        onClose={() => setShowProfileGatingModal(false)}
                    />
                </>
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    errorText: {
        ...typography.p3Bold,
        color: colors.error,
        marginBottom: 8,
        textAlign: 'center',
    },
    errorSubtext: {
        ...typography.p4,
        color: colors.textGrey,
        textAlign: 'center',
    },
    errorTextOld: {
        ...typography.p3Regular,
        color: colors.error || '#FF0000',
        textAlign: 'center',
        marginBottom: 8,
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 32,
    },
    learningJourneySection: {
        paddingHorizontal: 16,
        paddingTop: 24, // Gap from widget to section title
        gap: 24, // Gap between title and blocks
        width: '100%',
    },
    sectionTitle: {
        ...typography.h6,
        color: colors.black2 || colors.primaryDarkBlue,
        width: '100%',
    },
    blocksContainer: {
        gap: 16,
        width: '100%',
    },
    emptyState: {
        paddingVertical: 48,
        paddingHorizontal: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyStateText: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
        textAlign: 'center',
        marginBottom: 8,
    },
    emptyStateSubtext: {
        ...typography.p4,
        color: colors.textGrey,
        textAlign: 'center',
    },
});

export default HomeScreen;

