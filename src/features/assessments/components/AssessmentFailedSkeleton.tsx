import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors, borderRadius } from '../../../styles/theme';
import { BaseSkeleton } from '../../../components/common/ExpoSkeletonLoaders';

/**
 * AssessmentFailedScreen Skeleton
 * Mimics the layout of the Assessment Failed Screen (Rocket UI)
 */
const AssessmentFailedSkeleton: React.FC = () => {
    return (
        <BaseSkeleton>
            <View style={styles.container}>
                {/* Illustration Skeleton */}
                <View style={styles.illustrationSkeleton} />

                {/* Content Section */}
                <View style={styles.contentSection}>
                    {/* Title Skeleton */}
                    <View style={styles.titleSkeleton} />

                    {/* Warning Box Skeleton */}
                    <View style={styles.warningBoxSkeleton} />

                    {/* Statistics Skeletons */}
                    <View style={styles.statisticsContainer}>
                        {[1, 2, 3].map((key) => (
                            <View key={key} style={styles.statItemSkeleton}>
                                <View style={styles.statLabelSkeleton} />
                                <View style={styles.statRsValueSkeleton} />
                            </View>
                        ))}
                    </View>
                </View>

                {/* Action Buttons Skeleton */}
                <View style={styles.actionsContainer}>
                    <View style={styles.buttonSkeleton} />
                    <View style={styles.buttonSkeleton} />
                </View>
            </View>
        </BaseSkeleton>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 48,
        width: '100%',
        backgroundColor: colors.white,
    },
    illustrationSkeleton: {
        width: 138,
        height: 211,
        borderRadius: 16,
        backgroundColor: colors.lightGrey,
        marginBottom: 24,
    },
    contentSection: {
        width: '100%',
        alignItems: 'center',
        gap: 24,
        flex: 1,
    },
    titleSkeleton: {
        width: 200,
        height: 24,
        borderRadius: 4,
        backgroundColor: colors.lightGrey,
    },
    warningBoxSkeleton: {
        width: '100%',
        height: 80,
        borderRadius: borderRadius.input,
        backgroundColor: colors.lightGrey,
    },
    statisticsContainer: {
        width: '100%',
        gap: 12,
    },
    statItemSkeleton: {
        width: '100%',
        height: 56,
        borderRadius: borderRadius.input,
        backgroundColor: colors.lightGrey, // Base skeleton opacity handles the "lighter" look? No, we need color.
        // Actually BaseSkeleton handles the opacity animation.
        // To visualize "border" style, we can make this 'transparent' with border?
        // But usually skeletons are filled blocks.
        // Let's make it a filled block for simplicity and better visuals.
        justifyContent: 'space-between',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    statLabelSkeleton: {
        width: 80,
        height: 14,
        borderRadius: 4,
        backgroundColor: '#e0e0e0', // Slightly darker than container if container has color
    },
    statRsValueSkeleton: {
        width: 40,
        height: 16,
        borderRadius: 4,
        backgroundColor: '#e0e0e0',
    },
    actionsContainer: {
        width: '100%',
        paddingVertical: 16,
        gap: 12,
    },
    buttonSkeleton: {
        width: '100%',
        height: 48,
        borderRadius: borderRadius.input,
        backgroundColor: colors.lightGrey,
    },
});

export default AssessmentFailedSkeleton;
