import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
import { X } from 'lucide-react-native';
import { colors, typography } from '../../../styles/theme';

interface SectionMetadata {
    name: string;
    startIndex: number;
    endIndex: number;
    questionCount: number;
}

interface ProgressBarProps {
    progress: number; // 0-100 (overall progress, might not be used if sections defined)
    sections?: SectionMetadata[]; // Optional: array of sections for segmented display
    currentQuestionIndex?: number; // Current question index to determine which segment is active
    onClose?: () => void;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ progress, sections, currentQuestionIndex = 0, onClose }) => {
    // If sections are provided, render segmented bars; otherwise render single continuous bar
    const useSegments = sections && sections.length > 0;

    if (useSegments) {
        return (
            <View style={styles.container}>
                <View style={styles.content}>
                    <View style={styles.segmentedContainer}>
                        {sections!.map((section, index) => {
                            // Determine if current question is in this section
                            const isActive = currentQuestionIndex >= section.startIndex && currentQuestionIndex <= section.endIndex;
                            const isCompleted = currentQuestionIndex > section.endIndex;

                            // Calculate fill percentage for this segment
                            let fillPercentage = 0;
                            if (isCompleted) {
                                fillPercentage = 100;
                            } else if (isActive) {
                                const questionsInSection = currentQuestionIndex - section.startIndex + 1;
                                fillPercentage = (questionsInSection / section.questionCount) * 100;
                            }

                            // Calculate overall progress percentage for badge
                            const overallPercentage = Math.round(progress);

                            return (
                                <SegmentedProgressBar
                                    key={index}
                                    fillPercentage={fillPercentage}
                                    isActive={isActive}
                                    isCompleted={isCompleted}
                                    showPercentage={isActive}
                                    percentageValue={overallPercentage}
                                />
                            );
                        })}
                    </View>
                </View>

                {onClose && (
                    <TouchableOpacity
                        style={styles.closeButton}
                        onPress={onClose}
                        activeOpacity={0.7}
                    >
                        <X size={20} color={colors.textGrey} />
                    </TouchableOpacity>
                )}
            </View>
        );
    }

    // Fallback: Single continuous progress bar (legacy mode)
    return <ContinuousProgressBar progress={progress} onClose={onClose} />;
};

// Segmented Progress Bar (individual segment)
const SegmentedProgressBar: React.FC<{ fillPercentage: number; isActive: boolean; isCompleted: boolean; showPercentage?: boolean; percentageValue?: number }> = ({ fillPercentage, isActive, isCompleted, showPercentage = false, percentageValue = 0 }) => {
    const animatedFill = useRef(new Animated.Value(fillPercentage)).current;

    useEffect(() => {
        Animated.timing(animatedFill, {
            toValue: fillPercentage,
            duration: 300,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
        }).start();
    }, [fillPercentage]);

    const fillWidth = animatedFill.interpolate({
        inputRange: [0, 100],
        outputRange: ['0%', '100%'],
    });

    const fillColor = isCompleted || isActive ? colors.primaryBlue : colors.lightGrey;

    return (
        <View style={styles.segment}>
            {/* Percentage Badge - Moves with progress */}
            {showPercentage && (
                <Animated.View
                    style={[
                        styles.percentageBadge,
                        {
                            left: fillWidth,
                        }
                    ]}
                >
                    <View style={styles.badgeTail} />
                    <View style={styles.badgeContainer}>
                        <Text style={styles.percentageBadgeText}>{percentageValue}%</Text>
                    </View>
                </Animated.View>
            )}
            <View style={styles.segmentTrack}>
                <Animated.View
                    style={[
                        styles.segmentFill,
                        {
                            width: fillWidth,
                            backgroundColor: fillColor,
                        },
                    ]}
                />
            </View>
        </View>
    );
};

// Continuous Progress Bar (legacy/fallback)
const ContinuousProgressBar: React.FC<{ progress: number; onClose?: () => void }> = ({ progress, onClose }) => {
    // ... (rest of legacy component kept for safety, though unused in survey)
    const animatedProgress = useRef(new Animated.Value(progress)).current;

    useEffect(() => {
        Animated.timing(animatedProgress, {
            toValue: progress,
            duration: 1000,
            easing: Easing.linear,
            useNativeDriver: false,
        }).start();
    }, [progress]);

    const progressWidth = animatedProgress.interpolate({
        inputRange: [0, 100],
        outputRange: ['0%', '100%'],
    });

    const getProgressColor = () => {
        if (progress > 60) return colors.primaryBlue;
        if (progress > 30) return '#F2C94C';
        if (progress > 10) return colors.reviewOrange;
        return colors.error;
    };

    const progressColor = getProgressColor();

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <View style={styles.progressBars}>
                    {/* ... keeping legacy structure simple for now ... */}
                    <View style={styles.leftSegment}>
                        <View style={styles.progressTrack}>
                            <Animated.View
                                style={[
                                    styles.progressFill,
                                    {
                                        width: progressWidth,
                                        backgroundColor: progressColor,
                                    },
                                ]}
                            />
                        </View>
                    </View>
                </View>
            </View>
            {onClose && (
                <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                    <X size={20} color={colors.textGrey} />
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 16,
        gap: 12,
        backgroundColor: colors.white,
        borderBottomWidth: 1,
        borderBottomColor: colors.lightGrey,
        zIndex: 100, // Ensure badge floats on top
    },
    content: {
        flex: 1,
    },
    // Segmented styles
    segmentedContainer: {
        flexDirection: 'row',
        gap: 6,
        width: '100%',
        alignItems: 'center', // Align segments
    },
    segment: {
        flex: 1,
        position: 'relative',
        height: 24, // Sufficient height for badge area + bar
        justifyContent: 'center',
        overflow: 'visible', // Allow badge to overflow segment
        zIndex: 10,
    },
    percentageBadge: {
        position: 'absolute',
        top: -12, // Position above the bar
        transform: [{ translateX: -16 }], // Center badge (approx width 32/2)
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 20,
    },
    badgeContainer: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.primaryBlue,
        borderRadius: 12,
        paddingHorizontal: 6,
        paddingVertical: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    badgeTail: {
        // Optional: Can add a small triangle tail if desired, skipping for clean pill look
    },
    percentageBadgeText: {
        fontSize: 10,
        fontWeight: '700',
        color: colors.primaryBlue,
        lineHeight: 12,
    },
    segmentTrack: {
        height: 6, // Reduced height
        backgroundColor: colors.lightGrey,
        borderRadius: 3,
        overflow: 'hidden',
        marginTop: 4, // Spacing from badge line
    },
    segmentFill: {
        height: '100%',
        borderRadius: 3,
    },
    // Continuous progress bar styles (legacy)
    progressBars: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    leftSegment: {
        flex: 1,
    },
    centerSegment: {
        width: 45,
        justifyContent: 'center',
        alignItems: 'center',
    },
    rightSegment: {
        flex: 1,
    },
    percentageText: {
        ...typography.p4SemiBold,
        fontSize: 14,
    },
    progressTrack: {
        height: 6,
        backgroundColor: colors.lightGrey,
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 3,
    },
    closeButton: {
        width: 32,
        height: 32,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default ProgressBar;
