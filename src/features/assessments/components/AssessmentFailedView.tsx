import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Lock } from 'lucide-react-native';
import { colors, typography, borderRadius } from '../../../styles/theme';
import SecondaryButton from '../../../components/SignUp/SecondaryButton';
import ErrorRocket from '../../../components/common/ErrorRocket';
import ScoreAntenna from '../../../components/common/ScoreAntenna';
import ArcheryBow from '../../../components/common/ArcheryBow';
import AssessmentTimer from '../../../components/common/AssessmentTimer';

interface AssessmentFailedViewProps {
    warningMessage: string;
    finalScorePercentage: number;
    finalScoreDisplay: string;
    correctAnswersDisplay: string;
    timeTakenDisplay: string;
    cooldownDays: number;
    onHomePress: () => void;
}

/**
 * AssessmentFailedView Component
 * 
 * Reusable component for the Assessment Failed UI.
 * Matches Figma design: node 7875-75038 (Rocket Failed Screen)
 */
const AssessmentFailedView: React.FC<AssessmentFailedViewProps> = ({
    warningMessage,
    finalScorePercentage,
    finalScoreDisplay,
    correctAnswersDisplay,
    timeTakenDisplay,
    cooldownDays,
    onHomePress,
}) => {
    return (
        <View style={styles.content}>
            {/* Illustration Section */}
            <View style={styles.illustrationContainer}>
                {/* Destroyed rocket illustration */}
                <ErrorRocket width={138} height={211} />
            </View>

            {/* Content Section */}
            <View style={styles.contentSection}>
                {/* Title */}
                <View style={styles.titleContainer}>
                    <Text style={styles.title}>Assessment Failed</Text>
                </View>

                {/* Warning Message Box - Red border box with fail message */}
                <View style={styles.warningBox}>
                    <Text style={styles.warningText}>
                        {warningMessage}
                    </Text>
                </View>

                {/* Statistics */}
                <View style={styles.statisticsContainer}>
                    {/* Final Score */}
                    <View style={styles.statItem}>
                        <Text style={styles.statLabel}>Final Score</Text>
                        <View style={styles.statValueContainer}>
                            <View style={styles.iconWrapper}>
                                <ScoreAntenna size={24} score={finalScorePercentage} />
                            </View>
                            <Text style={styles.statValue}>{finalScoreDisplay}</Text>
                        </View>
                    </View>

                    {/* Correct Answers */}
                    <View style={styles.statItem}>
                        <Text style={styles.statLabel}>Correct Answers</Text>
                        <View style={styles.statValueContainer}>
                            <View style={styles.iconWrapper}>
                                <ArcheryBow size={24} />
                            </View>
                            <Text style={styles.statValue}>{correctAnswersDisplay}</Text>
                        </View>
                    </View>

                    {/* Time Taken */}
                    <View style={styles.statItem}>
                        <Text style={styles.statLabel}>Time Taken</Text>
                        <View style={styles.statValueContainer}>
                            <View style={styles.iconWrapper}>
                                <AssessmentTimer size={24} />
                            </View>
                            <Text style={styles.statValue}>{timeTakenDisplay}</Text>
                        </View>
                    </View>
                </View>
            </View>

            {/* Bottom Action Buttons */}
            <View style={styles.actionsContainer}>
                <View style={styles.buttonWrapper}>
                    {/* Disabled Reattempt Button */}
                    <TouchableOpacity
                        style={styles.disabledButton}
                        disabled={true}
                        activeOpacity={0.7}
                    >
                        <View style={styles.disabledButtonContent}>
                            <Lock size={24} color="#72818c" />
                            <Text style={styles.disabledButtonText}>
                                Reattempt in {cooldownDays} Days
                            </Text>
                        </View>
                    </TouchableOpacity>
                </View>

                <View style={styles.buttonWrapper}>
                    <SecondaryButton
                        label="Home"
                        onPress={onHomePress}
                    />
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 16,
        backgroundColor: colors.white,
    },
    illustrationContainer: {
        width: 137.89,
        height: 211,
        marginBottom: 24, // Reduced from 48 to fit better
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 24,
    },
    contentSection: {
        width: '100%',
        alignItems: 'center',
        gap: 24, // Reduced gaps
        flex: 1,
    },
    titleContainer: {
        alignItems: 'center',
        gap: 4,
    },
    title: {
        ...typography.h6,
        color: colors.primaryDarkBlue,
        textAlign: 'center',
    },
    warningBox: {
        backgroundColor: '#fff5f5', // Light red background
        borderWidth: 1,
        borderColor: colors.error || '#eb5757', // Red border
        borderRadius: borderRadius.input,
        padding: 16,
        width: '100%',
    },
    warningText: {
        ...typography.p4,
        color: colors.error || '#eb5757',
        textAlign: 'left',
    },
    statisticsContainer: {
        width: '100%',
        gap: 12, // Reduced from 16
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 14, // Reduced from 18
        borderWidth: 2,
        borderColor: colors.lightGrey,
        borderRadius: borderRadius.input,
        backgroundColor: colors.white,
        gap: 16,
        minHeight: 56,
    },
    statLabel: {
        ...typography.p4,
        color: colors.textGrey,
        flex: 1,
    },
    statValueContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
    },
    iconWrapper: {
        width: 24,
        height: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statValue: {
        ...typography.p3Bold,
        color: colors.primaryBlue,
    },
    actionsContainer: {
        width: '100%',
        paddingVertical: 16,
        gap: 12,
        backgroundColor: colors.white,
        borderTopWidth: 0, // Removed top border for cleaner look in report view
    },
    buttonWrapper: {
        width: '100%',
    },
    disabledButton: {
        backgroundColor: '#ededed',
        borderRadius: borderRadius.input,
        paddingHorizontal: 24,
        paddingVertical: 12, // Increased touch area
        minWidth: 140,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        opacity: 1,
    },
    disabledButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    disabledButtonText: {
        ...typography.p4SemiBold,
        color: '#72818c',
        textAlign: 'center',
    },
});

export default AssessmentFailedView;
