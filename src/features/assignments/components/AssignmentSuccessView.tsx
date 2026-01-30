import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Clock } from 'lucide-react-native';
import { colors, typography, borderRadius } from '../../../styles/theme';
import PrimaryButton from '../../../components/SignUp/PrimaryButton';
import SecondaryButton from '../../../components/SignUp/SecondaryButton';
import Puzzle01 from '../../../components/common/Puzzle01';

interface AssignmentSuccessViewProps {
    timeTaken: string;
    onNext: () => void;
    onHome: () => void;
}

/**
 * AssignmentSuccessView Component
 * 
 * Reusable component for the Assignment Success state.
 * Implements Figma Design: Node 8217-86493
 */
const AssignmentSuccessView: React.FC<AssignmentSuccessViewProps> = ({
    timeTaken,
    onNext,
    onHome
}) => {
    return (
        <View style={styles.container}>
            <View style={styles.content}>
                {/* Illustration Section */}
                <View style={styles.illustrationContainer}>
                    <Puzzle01 width={289.6} height={200} />
                </View>

                {/* Content Section */}
                <View style={styles.contentSection}>
                    <Text style={styles.title}>Assignment Submitted!</Text>

                    {/* Time Taken Section */}
                    <View style={styles.timeTakenContainer}>
                        <Text style={styles.timeTakenLabel}>Time Taken</Text>
                        <View style={styles.timeTakenValueContainer}>
                            <Clock size={24} color={colors.primaryBlue} />
                            <Text style={styles.timeTakenValue}>{timeTaken}</Text>
                        </View>
                    </View>
                </View>
            </View>

            {/* Bottom Action Buttons */}
            <View style={styles.actionsContainer}>
                <PrimaryButton
                    label="Next"
                    onPress={onNext}
                />
                <SecondaryButton
                    label="Home"
                    onPress={onHome}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    illustrationContainer: {
        // Dimensions from Figma
        width: 289.6,
        height: 200,
        marginBottom: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },
    contentSection: {
        width: 328,
        alignItems: 'center',
        gap: 16,
    },
    title: {
        ...typography.h6,
        color: colors.primaryDarkBlue,
        textAlign: 'center',
    },
    timeTakenContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        paddingHorizontal: 16,
        paddingVertical: 18,
        borderWidth: 2,
        borderColor: colors.lightGrey,
        borderRadius: borderRadius.input,
        backgroundColor: colors.white,
        gap: 32, // gap between label and value
    },
    timeTakenLabel: {
        ...typography.p4,
        color: colors.textGrey,
        flex: 1,
    },
    timeTakenValueContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
    },
    timeTakenValue: {
        ...typography.p2Bold,
        color: colors.primaryBlue,
    },
    actionsContainer: {
        paddingHorizontal: 16,
        paddingVertical: 16,
        gap: 16,
        borderTopWidth: 1,
        borderTopColor: colors.lightGrey,
        backgroundColor: colors.white,
    },
});

export default AssignmentSuccessView;
