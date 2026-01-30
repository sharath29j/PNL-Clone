import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { colors, typography } from '../../../styles/theme';

/**
 * AssignmentAttemptHeader
 * 
 * Blue header card for assignment attempt screen
 * Figma Design: node-id=8217-85766
 */
export interface AssignmentAttemptHeaderProps {
    title: string;
    description?: string;
    deadline: string;
    illustrationUrl?: any;
    isSubmitted?: boolean;
    submittedDate?: string;
    onViewSubmission?: () => void;
}

const AssignmentAttemptHeader: React.FC<AssignmentAttemptHeaderProps> = ({
    title,
    deadline,
    illustrationUrl,
    isSubmitted = false,
    submittedDate,
    onViewSubmission,
}) => {
    const hasIllustration = illustrationUrl && (typeof illustrationUrl === 'string' ? illustrationUrl.length > 0 : true);

    return (
        <View style={styles.headerContainer}>
            {/* Decorative Background Circles */}
            <View style={styles.decorativeCircle1} />
            <View style={styles.decorativeCircle2} />

            <View style={styles.contentContainer}>
                {/* Illustration Icon */}
                <View style={styles.illustrationWrap}>
                    {hasIllustration ? (
                        typeof illustrationUrl === 'string' ? (
                            <Image source={{ uri: illustrationUrl }} style={styles.illustration} resizeMode="contain" />
                        ) : (
                            <Image source={illustrationUrl} style={styles.illustration} resizeMode="contain" />
                        )
                    ) : (
                        <Image
                            source={require('../../../../assets/assesmentLogoSpace.png')}
                            style={styles.illustration}
                            resizeMode="contain"
                        />
                    )}
                </View>

                {/* Tag Label */}
                <Text style={styles.tagText}>ASSIGNMENT</Text>

                {/* Title */}
                <Text style={styles.title}>{title}</Text>

                {/* Status Section */}
                {isSubmitted ? (
                    <View style={styles.statusSection}>
                        <View style={styles.completedBadge}>
                            <Text style={styles.completedText}>Completed</Text>
                        </View>
                        <Text style={styles.submittedDateText}>
                            Submitted on: {submittedDate ? new Date(submittedDate).toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) : '-'}
                        </Text>
                    </View>
                ) : (
                    <>
                        {/* Deadline Badge */}
                        <View style={styles.deadlineBadge}>
                            <Text style={styles.deadlineText}>
                                Deadline: {deadline || 'No deadline set'}
                            </Text>
                        </View>

                        {/* My Submission Button */}
                        {onViewSubmission && (
                            <TouchableOpacity
                                style={styles.button}
                                onPress={onViewSubmission}
                                activeOpacity={0.9}
                            >
                                <Text style={styles.buttonText}>My Submission</Text>
                            </TouchableOpacity>
                        )}
                    </>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    headerContainer: {
        backgroundColor: '#0462D4', // Primary blue from Figma
        marginHorizontal: 16,
        marginTop: 16,
        marginBottom: 20,
        borderRadius: 24,
        paddingHorizontal: 24,
        paddingTop: 32,
        paddingBottom: 28,
        overflow: 'hidden',
        position: 'relative',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 6,
    },
    // Decorative background circles
    decorativeCircle1: {
        position: 'absolute',
        width: 240,
        height: 240,
        backgroundColor: 'rgba(255, 255, 255, 0.06)',
        borderRadius: 120,
        right: -80,
        top: -60,
    },
    decorativeCircle2: {
        position: 'absolute',
        width: 180,
        height: 180,
        backgroundColor: 'rgba(255, 255, 255, 0.04)',
        borderRadius: 90,
        right: 20,
        bottom: -40,
    },
    contentContainer: {
        width: '100%',
        zIndex: 1,
    },
    illustrationWrap: {
        width: 88,
        height: 88,
        borderRadius: 44,
        backgroundColor: 'rgba(110, 169, 240, 0.35)', // Lighter blue circle
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    illustration: {
        width: 60,
        height: 60,
    },
    tagText: {
        fontFamily: 'Inter',
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase',
        color: 'rgba(255, 255, 255, 0.75)',
        letterSpacing: 1.2,
        marginBottom: 8,
    },
    title: {
        fontFamily: 'Inter',
        fontSize: 32,
        fontWeight: '700',
        color: '#FFFFFF',
        marginBottom: 24,
        lineHeight: 40,
    },
    deadlineBadge: {
        backgroundColor: 'rgba(0, 0, 0, 0.25)',
        alignSelf: 'flex-start',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 100,
        marginBottom: 24,
    },
    deadlineText: {
        fontFamily: 'Inter',
        fontSize: 13,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    button: {
        backgroundColor: '#FFFFFF',
        paddingVertical: 16,
        borderRadius: 16,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    buttonText: {
        fontFamily: 'Inter',
        fontSize: 16,
        fontWeight: '700',
        color: '#0462D4',
        letterSpacing: 0.2,
    },
    // Completed state styles
    statusSection: {
        marginTop: 4,
    },
    completedBadge: {
        backgroundColor: '#219653',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 6,
        alignSelf: 'flex-start',
        marginBottom: 12,
    },
    completedText: {
        fontFamily: 'Inter',
        fontSize: 12,
        fontWeight: '700',
        color: '#FFFFFF',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    submittedDateText: {
        fontFamily: 'Inter',
        fontSize: 13,
        fontWeight: '500',
        color: 'rgba(255, 255, 255, 0.9)',
    },
});

export default AssignmentAttemptHeader;
