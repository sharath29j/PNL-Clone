import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { colors, typography } from '../../../styles/theme';
import { Clock } from 'lucide-react-native';
import AssessmentLogo from './AssessmentLogo';

export interface HeaderCardProps {
    // Variant
    variant?: 'assessment' | 'assignment';
    // Icon
    iconUrl?: string | number;
    // Content
    shortName?: string; // "ASSESSMENT", "ASSIGNMENT", etc.
    subtitle?: string; // Optional subtitle (e.g. "Automotive Fundamental" if ShortName is generic)
    title: string;
    description: string;
    // Metadata
    duration?: string;
    deadline?: string;
    questions?: string;
    section?: string; // "4 Parts" or similar
    status?: 'completed' | 'submitted' | 'pending' | 'start';
    submittedDate?: string;
    // Layout
    showIcon?: boolean;
    actionButton?: React.ReactNode;
}

/**
 * HeaderCard - Unified header card component for assessments and assignments
 * Replaces: AssessmentHeaderCard, AssignmentHeaderCard
 */
const HeaderCard: React.FC<HeaderCardProps> = ({
    variant = 'assessment',
    iconUrl,
    shortName,
    title,
    description,
    duration,
    questions,
    section,
    showIcon = true,
    deadline,
    actionButton,
    status,
    submittedDate,
}) => {
    const isAssignment = variant === 'assignment';
    const displayShortName = shortName || (isAssignment ? 'ASSIGNMENT' : 'ASSESSMENT');
    const isSubmitted = status === 'completed' || status === 'submitted';

    return (
        <View style={styles.container}>
            {/* Icon (for assessment variant) */}
            {!isAssignment && showIcon && (
                <View style={styles.iconContainer}>
                    {iconUrl ? (
                        <View style={styles.iconBackgroundMask}>
                            <Image
                                source={typeof iconUrl === 'string' ? { uri: iconUrl } : iconUrl}
                                style={styles.icon}
                                resizeMode="contain"
                            />
                        </View>
                    ) : (
                        <View style={styles.assessmentLogoContainer}>
                            <AssessmentLogo size={70} />
                        </View>
                    )}
                </View>
            )}

            {/* Icon (for assignment variant) */}
            {isAssignment && showIcon && (
                <View style={styles.iconContainer}>
                    {iconUrl ? (
                        <View style={styles.iconBackgroundMask}>
                            <Image
                                source={typeof iconUrl === 'string' ? { uri: iconUrl } : iconUrl}
                                style={styles.icon}
                                resizeMode="contain"
                            />
                        </View>
                    ) : (
                        <View style={styles.assignmentLogoContainer}>
                            <Image
                                source={require('../../../../../assets/assignmentSpaceLogo.png')}
                                style={styles.assignmentLogo}
                                resizeMode="contain"
                            />
                        </View>
                    )}
                </View>
            )}

            {/* Content Section */}
            <View style={styles.contentSection}>
                {/* Short Name */}
                <Text style={styles.shortName}>{displayShortName.toUpperCase()}</Text>

                {/* Title and Description */}
                <View style={styles.titleDescriptionContainer}>
                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.description}>{description}</Text>
                </View>

                {/* Metadata: Duration / Deadline and Questions */}
                {isAssignment ? (
                    <View style={styles.assignmentMetaContainer}>
                        {isSubmitted ? (
                            <View style={styles.submittedMetaContainer}>
                                <View style={styles.completedBadge}>
                                    <Text style={styles.completedBadgeText}>Completed</Text>
                                </View>
                                {submittedDate && (
                                    <Text style={styles.submittedDateText}>
                                        <Text style={{ fontWeight: '700' }}>Submitted on: </Text>
                                        {submittedDate}
                                    </Text>
                                )}
                            </View>
                        ) : deadline ? (
                            <View style={styles.deadlinePill}>
                                <Text style={styles.deadlineText}>
                                    <Text style={styles.deadlineLabel}>Deadline: </Text>
                                    <Text style={styles.deadlineDate}>{deadline}</Text>
                                </Text>
                            </View>
                        ) : (
                            duration && (
                                <View style={styles.durationSection}>
                                    <Clock size={24} color={colors.lightGrey} />
                                    <Text style={styles.durationText}>{duration}</Text>
                                </View>
                            )
                        )}

                        {/* Action Button */}
                        {actionButton && (
                            <View style={styles.actionButtonContainer}>
                                {actionButton}
                            </View>
                        )}
                    </View>
                ) : (
                    (section || questions || duration) && (
                        <View style={styles.metadataRow}>
                            {[section, questions, duration]
                                .filter(Boolean)
                                .map((item, index, array) => (
                                    <React.Fragment key={index}>
                                        <Text style={styles.metadataText}>{item}</Text>
                                        {index < array.length - 1 && <View style={styles.dot} />}
                                    </React.Fragment>
                                ))}
                        </View>
                    )
                )}
            </View>

            {/* Decorative background elements (for both assessment and assignment variants) */}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.reportBlue || '#0049b5',
        padding: 24,
        flexDirection: 'column',
        gap: 20,
        alignItems: 'flex-start',
        justifyContent: 'center',
        width: '100%',
        position: 'relative',
        overflow: 'hidden',
    },
    iconContainer: {
        width: 70,
        height: 70,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    assessmentLogoContainer: {
        width: 70,
        height: 70,
        justifyContent: 'center',
        alignItems: 'center',
    },
    assignmentLogoContainer: {
        width: 90,
        height: 90,
        justifyContent: 'center',
        alignItems: 'center',
    },
    assignmentLogo: {
        width: 80,
        height: 80,
    },
    iconBackgroundMask: {
        width: 60.007,
        height: 59.999,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'absolute',
    },
    icon: {
        width: 90,
        height: 84,
    },
    contentSection: {
        width: '100%',
        flexDirection: 'column',
        // Gap handled by margins to match mixed Figma spacings:
        // ShortName -> Title: 16px
        // Description -> Meta: 24px
    },
    shortName: {
        ...typography.s1Regular,
        color: colors.lightGrey,
        marginBottom: 16,
    },
    titleDescriptionContainer: {
        width: '100%',
        flexDirection: 'column',
        gap: 8,
        marginBottom: 24,
    },
    title: {
        ...typography.h5, // Font size 20px, Bold
        color: colors.white,
        marginBottom: 0,
        fontWeight: '700',
    },
    description: {
        ...typography.p4, // Font size 14px
        fontSize: 14,
        lineHeight: 20,
        color: colors.white,
    },
    metadataRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        height: 20,
    },
    metadataText: {
        ...typography.p4,
        color: colors.lightGrey,
    },
    dot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: colors.lightGrey,
    },
    assignmentMetaContainer: {
        width: '100%',
        gap: 16, // Gap between Deadline and Button
    },
    submittedMetaContainer: {
        width: '100%',
        gap: 8,
    },
    completedBadge: {
        backgroundColor: '#27AE60', // Green
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 4,
        alignSelf: 'flex-start',
    },
    completedBadgeText: {
        ...typography.s2SemiBold,
        color: colors.white,
        fontSize: 10,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    submittedDateText: {
        ...typography.p4,
        color: colors.white,
    },
    durationSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        height: 20,
    },
    durationText: {
        ...typography.p4,
        color: colors.lightGrey,
    },
    deadlinePill: {
        backgroundColor: colors.primaryDarkBlue, // Solid dark blue instead of transparent
        borderRadius: 20, // Pill shape
        paddingVertical: 10,
        paddingHorizontal: 16,
        alignSelf: 'flex-start',
    },
    deadlineText: {
        ...typography.p4,
        color: colors.lightGrey,
        fontSize: 14,
        includeFontPadding: false,
    },
    deadlineLabel: {
        fontWeight: '700', // Bold for "Deadline:"
        color: colors.lightGrey,
    },
    deadlineDate: {
        fontWeight: '400', // Regular for the date
        color: colors.lightGrey,
    },
    actionButtonContainer: {
        width: '100%',
        // No margin top needed as gap=16 in container handles it
    },
});

export default HeaderCard;
