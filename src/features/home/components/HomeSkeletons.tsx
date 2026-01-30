import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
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
 * Home Screen Skeleton
 * Matches: HomeScreen with all sections
 */
export const HomeScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Profile completion widget */}
                    <View style={styles.completionWidget}>
                        <View style={styles.completionHeader}>
                            <BaseSkeleton width={80} height={80} borderRadius={40} />
                            <View style={{ flex: 1, marginLeft: 16 }}>
                                <BaseSkeleton width="70%" height={18} style={{ marginBottom: 8 }} />
                                <BaseSkeleton width="50%" height={14} />
                            </View>
                        </View>
                        <BaseSkeleton width="100%" height={8} borderRadius={4} style={{ marginVertical: 12 }} />
                        <BaseSkeleton width={120} height={36} borderRadius={8} />
                    </View>

                    {/* Completed activities */}
                    <View style={styles.sectionCard}>
                        <BaseSkeleton width={180} height={20} style={{ marginBottom: 16 }} />
                        <View style={styles.activitiesGrid}>
                            {[...Array(4)].map((_, i) => (
                                <View key={i} style={styles.activityCard}>
                                    <BaseSkeleton width={60} height={60} borderRadius={8} style={{ marginBottom: 8 }} />
                                    <BaseSkeleton width="80%" height={14} />
                                </View>
                            ))}
                        </View>
                    </View>

                    {/* Learning journey cards */}
                    {[...Array(3)].map((_, i) => (
                        <View key={i} style={styles.courseCard}>
                            <View style={styles.courseCardHeader}>
                                <BaseSkeleton width={40} height={40} borderRadius={4} />
                                <View style={{ flex: 1, marginLeft: 12 }}>
                                    <BaseSkeleton width={80} height={12} style={{ marginBottom: 4 }} />
                                    <BaseSkeleton width="90%" height={18} style={{ marginBottom: 8 }} />
                                    <BaseSkeleton width="70%" height={14} />
                                </View>
                            </View>
                            <View style={styles.courseProgress}>
                                <BaseSkeleton width="100%" height={4} borderRadius={2} style={{ marginVertical: 12 }} />
                                <BaseSkeleton width={120} height={40} borderRadius={8} />
                            </View>
                        </View>
                    ))}
                </ScrollView>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Automotive Awareness Screen Skeleton
 * Matches: AutomotiveAwarenessScreen
 */
export const AutomotiveAwarenessScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                {/* Breadcrumb */}
                <View style={styles.breadcrumbContainer}>
                    <BaseSkeleton width={250} height={16} />
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Video section */}
                    <View style={styles.videoCard}>
                        <BaseSkeleton width="100%" height={220} borderRadius={0} />
                        <View style={{ padding: 16 }}>
                            <BaseSkeleton width="80%" height={20} style={{ marginBottom: 12 }} />
                            <BaseSkeleton width="60%" height={14} />
                        </View>
                    </View>

                    {/* Content sections */}
                    <View style={styles.contentSection}>
                        <BaseSkeleton width={150} height={18} style={{ marginBottom: 16 }} />
                        {[...Array(4)].map((_, i) => (
                            <BaseSkeleton
                                key={i}
                                width={i === 3 ? "85%" : "100%"}
                                height={14}
                                style={{ marginBottom: 8 }}
                            />
                        ))}
                    </View>

                    {/* Navigation buttons */}
                    <View style={styles.navButtons}>
                        <BaseSkeleton width="48%" height={44} borderRadius={8} />
                        <BaseSkeleton width="48%" height={44} borderRadius={8} />
                    </View>
                </ScrollView>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Read Different Players Screen Skeleton
 * Matches: ReadDifferentPlayersScreen
 */
export const ReadDifferentPlayersScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                {/* Breadcrumb */}
                <View style={styles.breadcrumbContainer}>
                    <BaseSkeleton width={280} height={16} />
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Article header */}
                    <View style={styles.articleHeader}>
                        <BaseSkeleton width="70%" height={24} style={{ marginBottom: 12 }} />
                        <BaseSkeleton width="40%" height={14} />
                    </View>

                    {/* Article content */}
                    <View style={styles.articleContent}>
                        {[...Array(8)].map((_, i) => (
                            <BaseSkeleton
                                key={i}
                                width={i % 4 === 3 ? "80%" : "100%"}
                                height={14}
                                style={{ marginBottom: 10 }}
                            />
                        ))}
                    </View>

                    {/* Image placeholder */}
                    <View style={styles.imagePlaceholder}>
                        <BaseSkeleton width="100%" height={200} borderRadius={8} />
                    </View>

                    {/* More content */}
                    <View style={styles.articleContent}>
                        {[...Array(6)].map((_, i) => (
                            <BaseSkeleton
                                key={i}
                                width={i % 3 === 2 ? "75%" : "100%"}
                                height={14}
                                style={{ marginBottom: 10 }}
                            />
                        ))}
                    </View>

                    {/* Complete button */}
                    <View style={styles.footer}>
                        <BaseSkeleton width="100%" height={44} borderRadius={8} />
                    </View>
                </ScrollView>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Reading Completion Screen Skeleton
 * Matches: ReadingCompletionScreen
 */
export const ReadingCompletionScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                <View style={styles.centeredContent}>
                    {/* Success icon */}
                    <BaseSkeleton width={120} height={120} borderRadius={60} style={{ marginBottom: 24 }} />

                    {/* Title */}
                    <BaseSkeleton width={200} height={24} style={{ marginBottom: 12 }} />

                    {/* Description */}
                    <BaseSkeleton width="80%" height={16} style={{ marginBottom: 8 }} />
                    <BaseSkeleton width="70%" height={16} style={{ marginBottom: 32 }} />

                    {/* Stats cards */}
                    <View style={styles.statsCardRow}>
                        <View style={styles.statCard}>
                            <BaseSkeleton width={80} height={14} style={{ marginBottom: 8 }} />
                            <BaseSkeleton width={60} height={20} />
                        </View>
                        <View style={styles.statCard}>
                            <BaseSkeleton width={80} height={14} style={{ marginBottom: 8 }} />
                            <BaseSkeleton width={60} height={20} />
                        </View>
                    </View>
                </View>

                {/* Bottom button */}
                <View style={styles.footer}>
                    <BaseSkeleton width="100%" height={44} borderRadius={8} />
                </View>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Quiz Completed Screen Skeleton
 * Matches: QuizCompletedScreen
 */
export const QuizCompletedScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                <View style={styles.centeredContent}>
                    {/* Trophy icon */}
                    <BaseSkeleton width={160} height={160} borderRadius={80} style={{ marginBottom: 32 }} />

                    {/* Title */}
                    <BaseSkeleton width={180} height={24} style={{ marginBottom: 16 }} />

                    {/* Score display */}
                    <View style={styles.scoreCard}>
                        <BaseSkeleton width={100} height={16} style={{ marginBottom: 12 }} />
                        <BaseSkeleton width={80} height={48} style={{ marginBottom: 16 }} />
                        <BaseSkeleton width={120} height={14} />
                    </View>

                    {/* Stats */}
                    <View style={styles.statsGrid}>
                        {[...Array(3)].map((_, i) => (
                            <View key={i} style={styles.statBox}>
                                <BaseSkeleton width="100%" height={16} style={{ marginBottom: 8 }} />
                                <BaseSkeleton width="70%" height={20} />
                            </View>
                        ))}
                    </View>
                </View>

                {/* Bottom buttons */}
                <View style={styles.bottomButtons}>
                    <BaseSkeleton width="100%" height={44} borderRadius={8} style={{ marginBottom: 12 }} />
                    <BaseSkeleton width="100%" height={44} borderRadius={8} />
                </View>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Quiz Failed Screen Skeleton
 * Matches: QuizFailedScreen
 */
export const QuizFailedScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                <View style={styles.centeredContent}>
                    {/* Sad icon */}
                    <BaseSkeleton width={140} height={140} borderRadius={70} style={{ marginBottom: 24 }} />

                    {/* Title */}
                    <BaseSkeleton width={160} height={24} style={{ marginBottom: 12 }} />

                    {/* Message */}
                    <BaseSkeleton width="85%" height={16} style={{ marginBottom: 8 }} />
                    <BaseSkeleton width="80%" height={16} style={{ marginBottom: 24 }} />

                    {/* Info card */}
                    <View style={styles.infoCard}>
                        <BaseSkeleton width="80%" height={16} style={{ marginBottom: 12 }} />
                        <BaseSkeleton width="90%" height={14} style={{ marginBottom: 8 }} />
                        <BaseSkeleton width="75%" height={14} />
                    </View>

                    {/* Stats */}
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <BaseSkeleton width={80} height={14} style={{ marginBottom: 8 }} />
                            <BaseSkeleton width={60} height={20} />
                        </View>
                        <View style={styles.statItem}>
                            <BaseSkeleton width={80} height={14} style={{ marginBottom: 8 }} />
                            <BaseSkeleton width={60} height={20} />
                        </View>
                    </View>
                </View>

                {/* Bottom button */}
                <View style={styles.footer}>
                    <BaseSkeleton width="100%" height={44} borderRadius={8} />
                </View>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Course Completed Screen Skeleton
 * Matches: CourseCompletedScreen
 */
export const CourseCompletedScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                <View style={styles.centeredContent}>
                    {/* Success illustration */}
                    <BaseSkeleton width={180} height={180} borderRadius={90} style={{ marginBottom: 32 }} />

                    {/* Title */}
                    <BaseSkeleton width={200} height={24} style={{ marginBottom: 24 }} />

                    {/* Time taken card */}
                    <View style={styles.timeCard}>
                        <View style={styles.timeCardRow}>
                            <BaseSkeleton width={100} height={16} />
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                <BaseSkeleton width={24} height={24} borderRadius={12} />
                                <BaseSkeleton width={80} height={20} />
                            </View>
                        </View>
                    </View>
                </View>

                {/* Bottom button */}
                <View style={styles.footer}>
                    <BaseSkeleton width="100%" height={44} borderRadius={8} />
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
    completionWidget: {
        padding: 20,
        backgroundColor: colors.white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
    },
    completionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    sectionCard: {
        padding: 20,
        backgroundColor: colors.white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
    },
    activitiesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    activityCard: {
        width: '48%',
        alignItems: 'center',
        padding: 12,
        backgroundColor: colors.mainBgGrey,
        borderRadius: 8,
    },
    courseCard: {
        padding: 20,
        backgroundColor: colors.white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
    },
    courseCardHeader: {
        flexDirection: 'row',
    },
    courseProgress: {
        marginTop: 16,
    },
    videoCard: {
        backgroundColor: colors.white,
        borderRadius: 8,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.lightGrey,
    },
    contentSection: {
        padding: 16,
        backgroundColor: colors.white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
    },
    navButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    articleHeader: {
        padding: 16,
        backgroundColor: colors.white,
        borderRadius: 8,
        marginBottom: 16,
    },
    articleContent: {
        padding: 16,
        backgroundColor: colors.white,
        borderRadius: 8,
        marginBottom: 16,
    },
    imagePlaceholder: {
        marginBottom: 16,
    },
    footer: {
        padding: 16,
        backgroundColor: colors.white,
        borderTopWidth: 1,
        borderTopColor: colors.lightGrey,
    },
    centeredContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    statsCardRow: {
        flexDirection: 'row',
        gap: 16,
        width: '100%',
        marginTop: 16,
    },
    statCard: {
        flex: 1,
        padding: 16,
        backgroundColor: colors.white,
        borderRadius: 8,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.lightGrey,
    },
    scoreCard: {
        padding: 24,
        backgroundColor: colors.white,
        borderRadius: 8,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.lightGrey,
        marginVertical: 24,
        width: '90%',
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginTop: 24,
        width: '100%',
    },
    statBox: {
        flex: 1,
        minWidth: '45%',
        padding: 16,
        backgroundColor: colors.white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        alignItems: 'center',
    },
    bottomButtons: {
        padding: 16,
        backgroundColor: colors.white,
        borderTopWidth: 1,
        borderTopColor: colors.lightGrey,
    },
    infoCard: {
        padding: 20,
        backgroundColor: colors.white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        marginBottom: 24,
        width: '100%',
    },
    statsRow: {
        flexDirection: 'row',
        gap: 16,
        width: '100%',
    },
    statItem: {
        flex: 1,
        padding: 16,
        backgroundColor: colors.white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        alignItems: 'center',
    },
    timeCard: {
        width: '100%',
        padding: 20,
        backgroundColor: colors.white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
    },
    timeCardRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
});
