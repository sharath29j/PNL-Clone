import React, { Suspense } from 'react';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { View, ActivityIndicator } from 'react-native';

// Lazy load screens
const LoginScreen = React.lazy(() => import('../features/auth/login/LoginScreen'));
const ForgotPasswordScreen = React.lazy(() => import('../features/auth/login/ForgotPasswordScreen'));
const ForgotPasswordSuccessScreen = React.lazy(() => import('../features/auth/login/ForgotPasswordSuccessScreen'));
const SignUpScreen = React.lazy(() => import('../features/auth/signup/SignUpScreen'));
const VerificationOTPScreen = React.lazy(() => import('../features/auth/verification/VerificationOTPScreen'));
const PersonalDetailsScreen = React.lazy(() => import('../features/auth/personal-details/PersonalDetailsScreen'));
const CollegeCourseDetailsScreen = React.lazy(() => import('../features/auth/college-course/CollegeCourseDetailsScreen'));
const AccountCreatedSuccessScreen = React.lazy(() => import('../features/auth/account-created/AccountCreatedSuccessScreen'));
const HomeScreen = React.lazy(() => import('../features/home/HomeScreen'));
const StemAssessmentReportScreen = React.lazy(() => import('../features/assessments/stem/StemAssessmentReportScreen'));
const StemAssessmentInstructionsScreen = React.lazy(() => import('../features/assessments/stem/StemAssessmentInstructionsScreen'));
const StemAssessmentTestScreen = React.lazy(() => import('../features/assessments/stem/StemAssessmentTestScreen'));
const EngineeringSystemsAssessmentScreen = React.lazy(() => import('../features/assessments/engineering/EngineeringSystemsAssessmentScreen'));
const EngineeringAssessmentInstructionsScreen = React.lazy(() => import('../features/assessments/engineering/EngineeringAssessmentInstructionsScreen'));
const EngineeringAssessmentTestScreen = React.lazy(() => import('../features/assessments/engineering/EngineeringAssessmentTestScreen'));
const SurveyAssessmentQuestions = React.lazy(() => import('../features/assessments/survey/SurveyAssessmentQuestions'));
const SurveyCompletedScreen = React.lazy(() => import('../features/assessments/survey/SurveyCompletedScreen'));
const ProfileScreen = React.lazy(() => import('../features/profile/ProfileScreen'));
const EditPersonalDetailsScreen = React.lazy(() => import('../features/profile/EditPersonalDetailsScreen'));
const EditEducationDetailsScreen = React.lazy(() => import('../features/profile/EditEducationDetailsScreen'));
const EditWorkInternshipDetailsScreen = React.lazy(() => import('../features/profile/EditWorkInternshipDetailsScreen'));
const EditTechnicalCompetenciesScreen = React.lazy(() => import('../features/profile/EditTechnicalCompetenciesScreen'));
const EditCertificatesScreen = React.lazy(() => import('../features/profile/EditCertificatesScreen'));
const AutomotiveAwarenessScreen = React.lazy(() => import('../features/home/automotive/AutomotiveAwarenessScreen'));
const CourseDetailsScreen = React.lazy(() => import('../features/home/course/CourseDetailsScreen'));

const AutomotiveQuizInstructionsScreen = React.lazy(() => import('../features/home/automotive/AutomotiveQuizInstructionsScreen'));
const AutomotiveTestScreen = React.lazy(() => import('../features/home/automotive/AutomotiveTestScreen'));
const QuizCompletedScreen = React.lazy(() => import('../features/home/quiz/QuizCompletedScreen'));
const QuizFailedScreen = React.lazy(() => import('../features/home/quiz/QuizFailedScreen'));
const CourseCompletedScreen = React.lazy(() => import('../features/home/course/CourseCompletedScreen'));
const AssignmentInstructionsScreen = React.lazy(() => import('../features/assignments/AssignmentInstructionsScreen'));
const AutomotiveAssignmentInstructionsScreen = React.lazy(() => import('../features/home/automotive/AutomotiveAssignmentInstructionsScreen')); // Add import
const AssignmentAttemptScreen = React.lazy(() => import('../features/assignments/AssignmentAttemptScreen'));
const AssignmentSubmittedSuccessScreen = React.lazy(() => import('../features/assignments/AssignmentSubmittedSuccessScreen'));
const AssessmentClearedSuccessScreen = React.lazy(() => import('../features/assessments/results/AssessmentClearedSuccessScreen'));
const AssessmentFailedScreen = React.lazy(() => import('../features/assessments/results/AssessmentFailedScreen'));
const LearningPathScreen = React.lazy(() => import('../features/home/LearningPathScreen'));
const GenericErrorScreen = React.lazy(() => import('../screens/GenericErrorScreen'));
const NotificationScreen = React.lazy(() => import('../screens/NotificationScreen'));
const RoleRecommendationFAQScreen = React.lazy(() => import('../features/home/role-recommendation/RoleRecommendationFAQScreen'));
const RoleRecommendationScreen = React.lazy(() => import('../features/home/role-recommendation/RoleRecommendationScreen'));
const RoleExplorationScreen = React.lazy(() => import('../screens/RoleExploration/RoleExplorationScreen'));
const NoConnectionScreen = React.lazy(() => import('../screens/NoConnectionScreen'));

const LearningJourneyScreen = React.lazy(() => import('../screens/RoleExploration/LearningJourneyScreen'));
const LessonLearningScreen = React.lazy(() => import('../features/learning/lesson/LessonLearningScreen'));
const AutomotiveReadingScreen = React.lazy(() => import('../features/home/automotive/AutomotiveReadingScreen'));
const ReadingCompletionScreen = React.lazy(() => import('../features/home/automotive/ReadingCompletionScreen'));
const QuizInstructionScreen = React.lazy(() => import('../features/learning/quiz/QuizInstructionScreen'));

import { AssignmentAttemptData, AssignmentAttemptInfo } from '../api/assignment';

export type RootStackParamList = {
    Login: undefined;
    ForgotPassword: undefined;
    ForgotPasswordSuccess: undefined;
    Register: undefined;
    VerificationOTP: {
        phoneNumber?: string;
        email?: string;
        firstName?: string;
        lastName?: string;
        password?: string;
    };
    PersonalDetails: { email?: string; collegeId?: string; collegeName?: string } | undefined;
    CollegeCourseDetails: {
        email?: string;
        firstName?: string;
        lastName?: string;
        mobileNumber?: string;
        password?: string;
        branches?: Array<{ branchId: number; branch: string }>;
        collegeId?: string;
        collegeName?: string;
    } | undefined;
    AccountCreatedSuccess: undefined;
    Home: undefined;
    StemAssessmentReport: { finalResult?: 'Pass' | 'Fail'; lessonId?: string; moodleCourseId?: string; assignmentData?: any; quizReportData?: any; attemptId?: string } | undefined;
    StemAssessmentInstructions: { lessonId?: string; moodleCourseId?: string; title?: string; description?: string; subtitle?: string; contentType?: string } | undefined;
    StemAssessmentTest: { lessonId?: string; moodleCourseId?: string } | undefined;
    EngineeringSystemsAssessment: { lessonId?: string; moodleCourseId?: string; attemptId?: string; title?: string; contentType?: string; subtitle?: string; description?: string } | undefined;
    EngineeringAssessmentInstructions: { lessonId?: string; moodleCourseId?: string; attemptId?: string; title?: string; contentType?: string; subtitle?: string; description?: string; buttonText?: string } | undefined;
    SurveyAssessmentQuestions: { lessonId?: string; moodleCourseId?: string; attemptId?: string; questionData?: any; quizResult?: any; title?: string; subtitle?: string } | undefined;
    EngineeringAssessmentTest: { lessonId?: string; moodleCourseId?: string; attemptId?: string; questionData?: any; title?: string; duration?: string; sections?: any[] } | undefined;
    SurveyCompleted: undefined;
    Profile: undefined;
    EditPersonalDetails: undefined;
    EditEducationDetails: undefined;
    EditWorkInternshipDetails: undefined;
    EditTechnicalCompetencies: undefined;
    EditCertificates: undefined;
    AutomotiveAwareness: { courseId: string; viewOnly?: boolean; rewatchMode?: boolean } | undefined;
    CourseDetails: { courseId?: string; courseTitle?: string; lessonId?: string; parentCourseId?: string } | undefined;

    AutomotiveQuizInstructions: { courseId?: string; lessonId?: string; title?: string; description?: string; lessonType?: string; duration?: string; viewOnly?: boolean; rewatchMode?: boolean } | undefined;
    AutomotiveTest: {
        lessonId?: string;
        courseId?: string;
        attemptId?: string;
        questionData?: any;
        title?: string; // Quiz title from API
        duration?: string | number; // Duration from API
        graded?: boolean;
        viewOnly?: boolean;
        startedAt?: string; // Sync server start time
        rewatchMode?: boolean;
        lessonType?: string;
    } | undefined;
    AutomotiveNonGradedTest: {
        lessonId?: string;
        courseId?: string;
        attemptId?: string;
        questionData?: any;
        title?: string;
    } | undefined;
    QuizCompleted: { accuracy: number; timeTaken: string; isUngraded?: boolean; lessonId?: string; courseId?: string } | undefined;
    QuizFailed: { accuracy: number; timeTaken: string; lessonId?: string; courseId?: string } | undefined;
    CourseCompleted: { timeTaken: string } | undefined;
    ReadDifferentPlayers: { courseId: string; lessonId: string; viewOnly?: boolean; rewatchMode?: boolean; title?: string; duration?: string; lessonType?: string } | undefined;
    ReadingCompletion: { courseId: string; lessonId: string; viewOnly?: boolean; rewatchMode?: boolean } | undefined;
    AutomotiveAssignmentInstructions: { lessonId?: string; assignmentId?: string; moodleCourseId?: string; courseId?: string; viewOnly?: boolean; rewatchMode?: boolean } | undefined;
    AssignmentInstructions: { lessonId?: string; assignmentId?: string; moodleCourseId?: string; courseId?: string; viewOnly?: boolean; rewatchMode?: boolean } | undefined;
    AssignmentAttempt: {
        moodleCourseId?: string;
        assignData?: AssignmentAttemptData;
        attemptData?: AssignmentAttemptInfo;
        viewOnly?: boolean;
        rewatchMode?: boolean;
    } | undefined;
    AssignmentSubmittedSuccess: {
        startTime?: string;
        submissionTime?: string;
        duration?: string;
    } | undefined;
    AssessmentClearedSuccess: {
        lessonId?: string;        // lessonId for "View Report" button
        moodleCourseId?: string;  // Alternative lessonId
        quizReportData?: any;     // Full quiz report data for "View Report" button
        finalResult?: 'Pass' | 'Fail';  // Final result status
        finalScore?: number;      // Percentage (e.g., 60)
        correctAnswers?: string;  // String format "40/60"
        timeTaken?: string;       // String format "01m 15s"
    } | undefined;
    AssessmentFailed: {
        lessonId?: string;        // lessonId to fetch data from API
        moodleCourseId?: string;  // Alternative lessonId
        quizReportData?: any;     // Full quiz report data for "View Report" button
        finalResult?: 'Pass' | 'Fail';  // Final result status
        finalScore?: number;      // Percentage (e.g., 30) - fallback if API fails
        correctAnswers?: string;  // String format "0/7" - fallback if API fails
        timeTaken?: string;       // String format "01m 15s" - fallback if API fails
        failMessage?: string;     // Fail message/reason from API - fallback if API fails
        cooldownDays?: number;    // Number of days for cooldown (e.g., 60) - fallback if API fails
        minimumScore?: number;    // Minimum score required (e.g., 50) - fallback if API fails
    } | undefined;
    LearningPath: { courseId: string } | undefined;
    RoleRecommendationFAQ: undefined;
    RoleRecommendation: undefined;
    RoleExploration: { roleId: string };
    LearningJourney: { roleId: string };
    NoConnection: undefined;
    GenericError: undefined;
    Notifications: undefined;
    // CourseView: { courseId: string };
    LessonLearning: { lessonId: string };
    QuizInstruction: { lessonId: string };
};

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

const Stack = createStackNavigator<RootStackParamList>();

const LoadingFallback = () => (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f6f9fc' }}>
        <ActivityIndicator size="large" color="#0000ff" />
    </View>
);

const AppNavigator: React.FC = () => {
    return (
        <NavigationContainer ref={navigationRef}>
            <Suspense fallback={<LoadingFallback />}>
                <Stack.Navigator
                    initialRouteName="Login"
                    screenOptions={{
                        headerShown: false,
                        cardStyle: { backgroundColor: '#f6f9fc' },
                    }}
                >
                    <Stack.Screen name="Login" component={LoginScreen} />
                    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
                    <Stack.Screen name="ForgotPasswordSuccess" component={ForgotPasswordSuccessScreen} />
                    <Stack.Screen name="Register" component={SignUpScreen} />
                    <Stack.Screen name="VerificationOTP" component={VerificationOTPScreen} />
                    <Stack.Screen name="PersonalDetails" component={PersonalDetailsScreen} />
                    <Stack.Screen name="CollegeCourseDetails" component={CollegeCourseDetailsScreen} />
                    <Stack.Screen name="AccountCreatedSuccess" component={AccountCreatedSuccessScreen} />
                    <Stack.Screen name="Home" component={HomeScreen} />
                    <Stack.Screen name="StemAssessmentReport" component={StemAssessmentReportScreen} />
                    <Stack.Screen name="StemAssessmentInstructions" component={StemAssessmentInstructionsScreen} />
                    <Stack.Screen name="StemAssessmentTest" component={StemAssessmentTestScreen} />
                    <Stack.Screen name="EngineeringSystemsAssessment" component={EngineeringSystemsAssessmentScreen} />
                    <Stack.Screen name="EngineeringAssessmentInstructions" component={EngineeringAssessmentInstructionsScreen} />
                    <Stack.Screen name="SurveyAssessmentQuestions" component={SurveyAssessmentQuestions} />
                    <Stack.Screen name="EngineeringAssessmentTest" component={EngineeringAssessmentTestScreen} />
                    <Stack.Screen name="SurveyCompleted" component={SurveyCompletedScreen} />
                    <Stack.Screen name="Profile" component={ProfileScreen} />
                    <Stack.Screen name="EditPersonalDetails" component={EditPersonalDetailsScreen} />
                    <Stack.Screen name="EditEducationDetails" component={EditEducationDetailsScreen} />
                    <Stack.Screen name="EditWorkInternshipDetails" component={EditWorkInternshipDetailsScreen} />
                    <Stack.Screen name="EditTechnicalCompetencies" component={EditTechnicalCompetenciesScreen} />
                    <Stack.Screen name="EditCertificates" component={EditCertificatesScreen} />
                    <Stack.Screen name="AutomotiveAwareness" component={AutomotiveAwarenessScreen} />
                    <Stack.Screen name="CourseDetails" component={CourseDetailsScreen} />

                    <Stack.Screen name="AutomotiveQuizInstructions" component={AutomotiveQuizInstructionsScreen} />
                    <Stack.Screen name="AutomotiveTest" component={AutomotiveTestScreen} />
                    <Stack.Screen name="QuizCompleted" component={QuizCompletedScreen} />
                    <Stack.Screen name="QuizFailed" component={QuizFailedScreen} />
                    <Stack.Screen name="CourseCompleted" component={CourseCompletedScreen} />
                    <Stack.Screen name="AssignmentInstructions" component={AssignmentInstructionsScreen} />
                    <Stack.Screen name="AssignmentAttempt" component={AssignmentAttemptScreen} />
                    <Stack.Screen name="AssignmentSubmittedSuccess" component={AssignmentSubmittedSuccessScreen} />
                    <Stack.Screen name="AssessmentClearedSuccess" component={AssessmentClearedSuccessScreen} />
                    <Stack.Screen name="AssessmentFailed" component={AssessmentFailedScreen} />
                    <Stack.Screen name="LearningPath" component={LearningPathScreen} />
                    <Stack.Screen name="RoleRecommendationFAQ" component={RoleRecommendationFAQScreen} />
                    <Stack.Screen name="RoleRecommendation" component={RoleRecommendationScreen} />
                    <Stack.Screen name="RoleExploration" component={RoleExplorationScreen} />
                    <Stack.Screen name="LearningJourney" component={LearningJourneyScreen} />
                    <Stack.Screen name="NoConnection" component={NoConnectionScreen} />
                    <Stack.Screen name="GenericError" component={GenericErrorScreen} />
                    <Stack.Screen name="Notifications" component={NotificationScreen} />
                    {/* <Stack.Screen name="CourseView" component={CourseViewScreen} /> */}
                    <Stack.Screen name="LessonLearning" component={LessonLearningScreen} />
                    <Stack.Screen name="QuizInstruction" component={QuizInstructionScreen} />
                    <Stack.Screen name="ReadDifferentPlayers" component={AutomotiveReadingScreen} />
                    <Stack.Screen name="ReadingCompletion" component={ReadingCompletionScreen} />
                    <Stack.Screen name="AutomotiveAssignmentInstructions" component={AutomotiveAssignmentInstructionsScreen} />
                </Stack.Navigator>
            </Suspense>
        </NavigationContainer>
    );
};

export default AppNavigator;
