// Re-export from Expo-compatible skeleton loaders
export {
    CardSkeleton,
    ProfileHeaderSkeleton,
    ProfileFieldSkeleton,
    ProfileSectionSkeleton,
    ListSkeleton,
    CourseCardSkeleton,
    AssessmentCardSkeleton,
    HomeScreenSkeleton,
    ProfileScreenSkeleton,
    ButtonSkeleton,
    InlineLoaderSkeleton,
    CompleteProfileWidgetSkeleton,
    CompletedActivitiesCardSkeleton,
} from './ExpoSkeletonLoaders';

// Re-export Assessment skeletons
export {
    AssessmentInstructionsScreenSkeleton,
    AssessmentTestScreenSkeleton,
    AssessmentReportScreenSkeleton,
    SurveyQuestionsScreenSkeleton,
    RoleRecommendationScreenSkeleton,
    CourseDetailsScreenSkeleton,
    LearningPathScreenSkeleton,
    AssignmentInstructionsScreenSkeleton,
    AssignmentAttemptScreenSkeleton,
} from '../../features/assessments/components/AssessmentSkeletons';

// Re-export Home skeletons
export {
    HomeScreenSkeleton as HomeScreenSkeletonDetailed,
    AutomotiveAwarenessScreenSkeleton,
    ReadDifferentPlayersScreenSkeleton,
    ReadingCompletionScreenSkeleton,
    QuizCompletedScreenSkeleton,
    QuizFailedScreenSkeleton,
    CourseCompletedScreenSkeleton,
} from '../../features/home/components/HomeSkeletons';

// Re-export Profile skeletons
export {
    ProfileScreenSkeleton as ProfileScreenSkeletonDetailed,
    EditProfileScreenSkeleton,
    AssignmentSubmittedSuccessScreenSkeleton,
    LoginScreenSkeleton,
    SignUpScreenSkeleton,
    VerificationOTPScreenSkeleton,
    AccountCreatedSuccessScreenSkeleton,
} from '../../features/profile/components/ProfileSkeletons';

export { ScreenLoader } from './ScreenLoader';
