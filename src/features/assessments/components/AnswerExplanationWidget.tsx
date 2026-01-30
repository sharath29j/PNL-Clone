import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, typography } from '../../../styles/theme';
import { CheckCircle2, XCircle } from 'lucide-react-native';

export type ExplanationType = 'correct' | 'incorrect';

interface AnswerExplanationWidgetProps {
    type: ExplanationType;
    onPrevious: () => void;
    onNext: () => void;
}

/**
 * AnswerExplanationWidget Component
 * Bottom widget showing correct/incorrect status and navigation buttons
 * Based on Figma designs: node-id=7381-70178
 */
const AnswerExplanationWidget: React.FC<AnswerExplanationWidgetProps> = ({
    type,
    onPrevious,
    onNext,
}) => {
    const isCorrect = type === 'correct';

    return (
        <View
            style={[
                styles.container,
                isCorrect ? styles.containerCorrect : styles.containerIncorrect,
            ]}
        >
            {/* Status indicator */}
            <View style={styles.statusContainer}>
                <View style={styles.iconContainer}>
                    {isCorrect ? (
                        <CheckCircle2 size={32} color={colors.successGreen} />
                    ) : (
                        <XCircle size={32} color={colors.error} />
                    )}
                </View>
                <Text
                    style={[
                        styles.statusText,
                        isCorrect ? styles.statusTextCorrect : styles.statusTextIncorrect,
                    ]}
                >
                    {isCorrect ? 'Correct' : 'Incorrect'}
                </Text>
            </View>

            {/* Navigation buttons */}
            <View style={styles.navButtons}>
                <TouchableOpacity
                    style={[
                        styles.navBtn,
                        isCorrect ? styles.prevBtnCorrect : styles.prevBtnIncorrect,
                    ]}
                    onPress={onPrevious}
                    activeOpacity={0.7}
                >
                    <Text
                        style={[
                            styles.btnText,
                            isCorrect ? styles.prevBtnTextCorrect : styles.prevBtnTextIncorrect,
                        ]}
                    >
                        Previous
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[
                        styles.navBtn,
                        isCorrect ? styles.nextBtnCorrect : styles.nextBtnIncorrect,
                    ]}
                    onPress={onNext}
                    activeOpacity={0.7}
                >
                    <Text style={styles.btnTextNext}>Next</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        borderTopWidth: 1,
        borderTopColor: colors.lightGrey,
        paddingHorizontal: 20,
        paddingVertical: 16,
        gap: 16,
        backgroundColor: colors.white,
    },
    containerCorrect: {
        backgroundColor: 'rgba(233, 247, 239, 1)', // Light green from Figma
    },
    containerIncorrect: {
        backgroundColor: '#fdeeee', // Light red from Figma
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    iconContainer: {
        width: 32,
        height: 32,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statusText: {
        ...typography.p1Bold, // 20px Bold
        color: colors.primaryDarkBlue,
    },
    statusTextCorrect: {
        color: colors.primaryDarkBlue,
    },
    statusTextIncorrect: {
        color: colors.primaryDarkBlue,
    },
    navButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    navBtn: {
        flex: 1,
        height: 48,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    prevBtnCorrect: {
        borderWidth: 1,
        borderColor: colors.successGreen,
        backgroundColor: 'rgba(233, 247, 239, 0.5)',
    },
    prevBtnIncorrect: {
        borderWidth: 1,
        borderColor: colors.error,
        backgroundColor: 'rgba(253, 238, 238, 0.5)',
    },
    nextBtnCorrect: {
        backgroundColor: colors.successGreen,
    },
    nextBtnIncorrect: {
        backgroundColor: colors.error,
    },
    btnText: {
        ...typography.p4SemiBold,
    },
    prevBtnTextCorrect: {
        color: colors.successGreen,
    },
    prevBtnTextIncorrect: {
        color: colors.error,
    },
    btnTextNext: {
        ...typography.p4SemiBold,
        color: colors.white,
    },
});

export default AnswerExplanationWidget;






