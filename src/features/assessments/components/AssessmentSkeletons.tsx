import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors } from '../../../styles/theme';
import { BaseSkeleton as ShimmerWrapper, SkeletonBox } from '../../../components/common/ExpoSkeletonLoaders';

/**
 * Base Skeleton Component with pulse animation
 */
/**
 * Base Skeleton Component Adapter
 */
const BaseSkeleton: React.FC<{
    width?: number | string;
    height?: number | string;
    borderRadius?: number;
    style?: any;
}> = ({ width = '100%', height = 20, borderRadius = 4, style }) => (
    <SkeletonBox style={[{ width, height, borderRadius }, style]} />
);

/**
 * Assessment Instructions Screen Skeleton
 * Matches: EngineeringSystemsAssessmentScreen, StemAssessmentInstructionsScreen
 */
export const AssessmentInstructionsScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                {/* Breadcrumb skeleton */}
                <View style={styles.breadcrumbContainer}>
                    <BaseSkeleton width={250} height={16} />
                </View>

                {/* Main content */}
                <View style={styles.scrollContent}>
                    {/* Header Card */}
                    <View style={styles.headerCard}>
                        <BaseSkeleton width={100} height={14} style={{ marginBottom: 8 }} />
                        <BaseSkeleton width="80%" height={20} style={{ marginBottom: 12 }} />
                        <BaseSkeleton width="100%" height={60} style={{ marginBottom: 16 }} />

                        {/* Stats row */}
                        <View style={styles.statsRow}>
                            <View style={styles.statItem}>
                                <BaseSkeleton width={80} height={12} style={{ marginBottom: 4 }} />
                                <BaseSkeleton width={60} height={16} />
                            </View>
                            <View style={styles.statItem}>
                                <BaseSkeleton width={80} height={12} style={{ marginBottom: 4 }} />
                                <BaseSkeleton width={60} height={16} />
                            </View>
                        </View>
                    </View>

                    {/* Instructions Card */}
                    <View style={styles.instructionsCard}>
                        <BaseSkeleton width={150} height={18} style={{ marginBottom: 16 }} />
                        <BaseSkeleton width="100%" height={14} style={{ marginBottom: 8 }} />
                        <BaseSkeleton width="95%" height={14} style={{ marginBottom: 8 }} />
                        <BaseSkeleton width="90%" height={14} style={{ marginBottom: 16 }} />

                        <BaseSkeleton width={150} height={18} style={{ marginBottom: 16 }} />
                        <BaseSkeleton width="100%" height={14} style={{ marginBottom: 8 }} />
                        <BaseSkeleton width="85%" height={14} style={{ marginBottom: 8 }} />
                        <BaseSkeleton width="92%" height={14} />
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <BaseSkeleton width="100%" height={40} />
                    </View>
                </View>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Assessment Test Screen Skeleton
 * Matches: EngineeringAssessmentTestScreen, StemAssessmentTestScreen
 */
export const AssessmentTestScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                {/* Timer section */}
                <View style={styles.timerSection}>
                    <BaseSkeleton width={200} height={16} style={{ marginBottom: 8 }} />
                    <BaseSkeleton width="100%" height={8} borderRadius={4} />
                </View>

                {/* Question tags */}
                <View style={styles.questionTagsContainer}>
                    {[...Array(10)].map((_, i) => (
                        <BaseSkeleton key={i} width={36} height={36} borderRadius={4} />
                    ))}
                </View>

                {/* Question content */}
                <View style={styles.questionContent}>
                    <BaseSkeleton width={180} height={14} style={{ marginBottom: 12 }} />
                    <BaseSkeleton width="100%" height={16} style={{ marginBottom: 8 }} />
                    <BaseSkeleton width="90%" height={16} style={{ marginBottom: 24 }} />

                    {/* Answer options */}
                    {[...Array(4)].map((_, i) => (
                        <View key={i} style={styles.answerOption}>
                            <BaseSkeleton width={40} height={40} borderRadius={4} style={{ marginRight: 12 }} />
                            <BaseSkeleton width="80%" height={16} />
                        </View>
                    ))}
                </View>

                {/* Bottom navigation */}
                <View style={styles.bottomNav}>
                    <BaseSkeleton width={120} height={40} borderRadius={8} />
                    <BaseSkeleton width={120} height={40} borderRadius={8} />
                </View>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Assessment Report Screen Skeleton
 * Matches: StemAssessmentReportScreen
 */
export const AssessmentReportScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                {/* Breadcrumb */}
                <View style={styles.breadcrumbContainer}>
                    <BaseSkeleton width={200} height={16} />
                </View>

                <View style={styles.scrollContent}>
                    {/* Result header */}
                    <View style={styles.resultHeader}>
                        <BaseSkeleton width={120} height={120} borderRadius={60} style={{ marginBottom: 16 }} />
                        <BaseSkeleton width={200} height={24} style={{ marginBottom: 8 }} />
                        <BaseSkeleton width="80%" height={16} />
                    </View>

                    {/* Stats table */}
                    <View style={styles.statsTable}>
                        {[...Array(3)].map((_, i) => (
                            <View key={i} style={styles.statsRow}>
                                <BaseSkeleton width={120} height={16} />
                                <BaseSkeleton width={80} height={16} />
                            </View>
                        ))}
                    </View>

                    {/* Action buttons */}
                    <View style={styles.actionButtons}>
                        <BaseSkeleton width="100%" height={44} borderRadius={8} style={{ marginBottom: 12 }} />
                        <BaseSkeleton width="100%" height={44} borderRadius={8} />
                    </View>
                </View>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Survey Questions Screen Skeleton
 * Matches: SurveyAssessmentQuestions
 */
export const SurveyQuestionsScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                {/* Progress bar */}
                <View style={styles.progressBarContainer}>
                    <BaseSkeleton width="100%" height={8} borderRadius={4} />
                </View>

                {/* Question card */}
                <View style={styles.surveyQuestionCard}>
                    <BaseSkeleton width={60} height={14} style={{ marginBottom: 16 }} />
                    <BaseSkeleton width="100%" height={18} style={{ marginBottom: 8 }} />
                    <BaseSkeleton width="85%" height={18} style={{ marginBottom: 24 }} />

                    {/* Radio options */}
                    {[...Array(5)].map((_, i) => (
                        <View key={i} style={styles.radioOption}>
                            <BaseSkeleton width={24} height={24} borderRadius={12} style={{ marginRight: 12 }} />
                            <BaseSkeleton width="70%" height={16} />
                        </View>
                    ))}
                </View>

                {/* Navigation buttons */}
                <View style={styles.bottomNav}>
                    <BaseSkeleton width="48%" height={44} borderRadius={8} />
                    <BaseSkeleton width="48%" height={44} borderRadius={8} />
                </View>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Role Recommendation Screen Skeleton
 * Matches: RoleRecommendationScreen
 */
export const RoleRecommendationScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                <View style={styles.scrollContent}>
                    {/* Header */}
                    <View style={styles.roleHeader}>
                        <BaseSkeleton width={180} height={24} style={{ marginBottom: 12 }} />
                        <BaseSkeleton width="90%" height={16} style={{ marginBottom: 8 }} />
                        <BaseSkeleton width="80%" height={16} />
                    </View>

                    {/* Role cards */}
                    {[...Array(3)].map((_, i) => (
                        <View key={i} style={styles.roleCard}>
                            <View style={styles.roleCardHeader}>
                                <BaseSkeleton width={50} height={50} borderRadius={25} />
                                <View style={{ flex: 1, marginLeft: 12 }}>
                                    <BaseSkeleton width="80%" height={18} style={{ marginBottom: 8 }} />
                                    <BaseSkeleton width="60%" height={14} />
                                </View>
                            </View>
                            <BaseSkeleton width="100%" height={14} style={{ marginTop: 16, marginBottom: 8 }} />
                            <BaseSkeleton width="95%" height={14} style={{ marginBottom: 8 }} />
                            <BaseSkeleton width="85%" height={14} />
                        </View>
                    ))}
                </View>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Course Details Screen Skeleton
 * Matches: CourseDetailsScreen
 */
export const CourseDetailsScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                {/* Breadcrumb */}
                <View style={styles.breadcrumbContainer}>
                    <BaseSkeleton width={220} height={16} />
                </View>

                <View style={styles.scrollContent}>
                    {/* Video player */}
                    <View style={styles.videoPlayer}>
                        <BaseSkeleton width="100%" height={220} borderRadius={0} />
                    </View>

                    {/* Course info */}
                    <View style={styles.courseInfo}>
                        <BaseSkeleton width="70%" height={20} style={{ marginBottom: 12 }} />
                        <BaseSkeleton width="50%" height={14} style={{ marginBottom: 16 }} />

                        {/* Tabs */}
                        <View style={styles.tabsRow}>
                            <BaseSkeleton width={80} height={36} borderRadius={8} style={{ marginRight: 12 }} />
                            <BaseSkeleton width={80} height={36} borderRadius={8} style={{ marginRight: 12 }} />
                            <BaseSkeleton width={80} height={36} borderRadius={8} />
                        </View>

                        {/* Content */}
                        <View style={{ marginTop: 20 }}>
                            <BaseSkeleton width="100%" height={14} style={{ marginBottom: 8 }} />
                            <BaseSkeleton width="95%" height={14} style={{ marginBottom: 8 }} />
                            <BaseSkeleton width="90%" height={14} style={{ marginBottom: 8 }} />
                            <BaseSkeleton width="85%" height={14} />
                        </View>
                    </View>
                </View>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Learning Path Screen Skeleton
 * Matches: LearningPathScreen
 */
export const LearningPathScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                {/* Course header */}
                <View style={styles.courseHeaderSkeleton}>
                    <BaseSkeleton width="70%" height={24} style={{ marginBottom: 12 }} />
                    <BaseSkeleton width="50%" height={16} style={{ marginBottom: 8 }} />
                    <BaseSkeleton width="40%" height={14} />
                </View>

                {/* Module cards */}
                <View style={styles.scrollContent}>
                    {[...Array(3)].map((_, i) => (
                        <View key={i} style={styles.moduleCard}>
                            <View style={styles.moduleHeader}>
                                <BaseSkeleton width="60%" height={18} />
                                <BaseSkeleton width={24} height={24} borderRadius={12} />
                            </View>

                            {/* Lessons */}
                            {[...Array(3)].map((_, j) => (
                                <View key={j} style={styles.lessonItem}>
                                    <BaseSkeleton width={40} height={40} borderRadius={4} style={{ marginRight: 12 }} />
                                    <View style={{ flex: 1 }}>
                                        <BaseSkeleton width="80%" height={16} style={{ marginBottom: 6 }} />
                                        <BaseSkeleton width="50%" height={12} />
                                    </View>
                                </View>
                            ))}
                        </View>
                    ))}
                </View>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Assignment Instructions Screen Skeleton
 * Matches: AssignmentInstructionsScreen
 */
export const AssignmentInstructionsScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                <View style={styles.scrollContent}>
                    {/* Header */}
                    <View style={styles.assignmentHeader}>
                        <BaseSkeleton width={100} height={14} style={{ marginBottom: 8 }} />
                        <BaseSkeleton width="80%" height={20} style={{ marginBottom: 12 }} />
                        <BaseSkeleton width="100%" height={50} />
                    </View>

                    {/* Deadline info */}
                    <View style={styles.deadlineCard}>
                        <BaseSkeleton width={120} height={16} style={{ marginBottom: 8 }} />
                        <BaseSkeleton width={180} height={20} />
                    </View>

                    {/* Instructions */}
                    <View style={styles.instructionsCard}>
                        <BaseSkeleton width={140} height={18} style={{ marginBottom: 12 }} />
                        {[...Array(5)].map((_, i) => (
                            <BaseSkeleton
                                key={i}
                                width={i === 4 ? "75%" : "100%"}
                                height={14}
                                style={{ marginBottom: 8 }}
                            />
                        ))}
                    </View>

                    {/* Footer button */}
                    <View style={styles.footer}>
                        <BaseSkeleton width="100%" height={44} borderRadius={8} />
                    </View>
                </View>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Assignment Attempt Screen Skeleton
 * Matches: AssignmentAttemptScreen
 */
export const AssignmentAttemptScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                <View style={styles.scrollContent}>
                    {/* Assignment info */}
                    <View style={styles.assignmentInfoCard}>
                        <BaseSkeleton width="70%" height={20} style={{ marginBottom: 12 }} />
                        <BaseSkeleton width="50%" height={14} style={{ marginBottom: 16 }} />

                        {/* Status badges */}
                        <View style={styles.badgesRow}>
                            <BaseSkeleton width={80} height={28} borderRadius={14} style={{ marginRight: 8 }} />
                            <BaseSkeleton width={100} height={28} borderRadius={14} />
                        </View>
                    </View>

                    {/* Upload section */}
                    <View style={styles.uploadSection}>
                        <BaseSkeleton width={150} height={18} style={{ marginBottom: 16 }} />
                        <BaseSkeleton width="100%" height={120} borderRadius={8} />
                    </View>

                    {/* Submit button */}
                    <View style={styles.footer}>
                        <BaseSkeleton width="100%" height={44} borderRadius={8} />
                    </View>
                </View>
            </View>
        </ShimmerWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.mainBgGrey,
    },
    scrollContent: {
        padding: 16,
        gap: 16,
    },
    breadcrumbContainer: {
        padding: 16,
        backgroundColor: colors.white,
        borderBottomWidth: 1,
        borderBottomColor: colors.lightGrey,
    },
    headerCard: {
        backgroundColor: colors.white,
        padding: 20,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
    },
    instructionsCard: {
        backgroundColor: colors.white,
        padding: 20,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
    },
    statsRow: {
        flexDirection: 'row',
        gap: 24,
    },
    statItem: {
        flex: 1,
    },
    footer: {
        padding: 16,
        backgroundColor: colors.white,
        borderTopWidth: 1,
        borderTopColor: colors.lightGrey,
    },
    timerSection: {
        padding: 16,
        backgroundColor: colors.white,
        borderBottomWidth: 1,
        borderBottomColor: colors.lightGrey,
    },
    questionTagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        padding: 16,
        backgroundColor: colors.white,
    },
    questionContent: {
        flex: 1,
        padding: 16,
    },
    answerOption: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        backgroundColor: colors.white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        marginBottom: 12,
    },
    bottomNav: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 16,
        backgroundColor: colors.white,
        borderTopWidth: 1,
        borderTopColor: colors.lightGrey,
        gap: 16,
    },
    resultHeader: {
        alignItems: 'center',
        padding: 24,
        backgroundColor: colors.white,
        borderRadius: 8,
    },
    statsTable: {
        backgroundColor: colors.white,
        padding: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        gap: 16,
    },
    actionButtons: {
        padding: 16,
    },
    progressBarContainer: {
        padding: 16,
        backgroundColor: colors.white,
    },
    surveyQuestionCard: {
        flex: 1,
        padding: 24,
        backgroundColor: colors.white,
    },
    radioOption: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    roleHeader: {
        padding: 16,
        backgroundColor: colors.white,
        borderRadius: 8,
        marginBottom: 16,
    },
    roleCard: {
        padding: 20,
        backgroundColor: colors.white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        marginBottom: 16,
    },
    roleCardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    videoPlayer: {
        marginBottom: 16,
    },
    courseInfo: {
        padding: 16,
        backgroundColor: colors.white,
        borderRadius: 8,
    },
    tabsRow: {
        flexDirection: 'row',
        marginTop: 16,
    },
    courseHeaderSkeleton: {
        padding: 16,
        backgroundColor: colors.white,
        borderBottomWidth: 1,
        borderBottomColor: colors.lightGrey,
    },
    moduleCard: {
        backgroundColor: colors.white,
        padding: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        marginBottom: 16,
    },
    moduleHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    lessonItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: colors.lightGrey,
    },
    assignmentHeader: {
        padding: 16,
        backgroundColor: colors.white,
        borderRadius: 8,
        marginBottom: 16,
    },
    deadlineCard: {
        padding: 16,
        backgroundColor: colors.white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        marginBottom: 16,
    },
    assignmentInfoCard: {
        padding: 16,
        backgroundColor: colors.white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
    },
    badgesRow: {
        flexDirection: 'row',
    },
    uploadSection: {
        padding: 16,
        backgroundColor: colors.white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
    },
});
