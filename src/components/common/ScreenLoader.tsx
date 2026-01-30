import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { colors } from '../../styles/theme';

interface ScreenLoaderProps {
    /** Whether the data is currently loading */
    isLoading: boolean;
    /** Error object or boolean. If present, skeleton remains visible. */
    error?: any;
    /** The Skeleton Component to render while loading or on error */
    skeletonComponent: React.ReactNode;
    /** The Real UI to render when data is ready */
    children: React.ReactNode;
    /** Optional testID for testing */
    testID?: string;
}

/**
 * Global Screen Loader Wrapper
 * Handles the logic for:
 * - Instant navigation rendering (Skeleton first)
 * - Persisting Skeleton on Error (no error screens)
 * - Swapping to Real UI on success
 */
export const ScreenLoader: React.FC<ScreenLoaderProps> = ({
    isLoading,
    error,
    skeletonComponent,
    children,
    testID = 'screen-loader',
}) => {
    // Determine if we should show skeleton
    // We show skeleton if:
    // 1. Data is loading
    // 2. An error occurred (per requirement: "If error -> keep skeleton UI")
    const showSkeleton = isLoading || !!error;

    // Use a small safety delay or immediate?
    // User said "Render Skeleton UI instantly".
    // So we just stick to conditional rendering.

    if (showSkeleton) {
        return (
            <View style={styles.container} testID={`${testID}-skeleton`}>
                {skeletonComponent}
            </View>
        );
    }

    return (
        <View style={styles.container} testID={`${testID}-content`}>
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.mainBgGrey, // Background color consistency
    },
});
