import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, borderRadius } from '../../../styles/theme';
import AnswerOption from './AnswerOption';
import GridAnswerOption from './GridAnswerOption';

interface QuestionCardProps {
    questionId: string;
    questionNumber: number;
    questionText: string;
    questionType?: string;
    choices: string[];
    selectedAnswer?: string;
    onAnswerSelect: (option: string) => void;
    isSkipped?: boolean;
    isAnswered?: boolean;
}

const QuestionCard: React.FC<QuestionCardProps> = ({
    questionId,
    questionNumber,
    questionText,
    questionType = 'Survery Question',
    choices,
    selectedAnswer,
    onAnswerSelect,
    isSkipped = false,
    isAnswered = false,
}) => {
    // Detect if this is a rating scale question (10 options, typically 1-10)
    const isRatingScale = choices.length === 10;

    return (
        <View style={styles.container}>
            {/* Header: Question Type & Text */}
            <View style={styles.header}>
                <Text style={styles.typeText}>{questionType?.toUpperCase()}</Text>
                <Text style={styles.questionText}>
                    {questionText}
                </Text>
            </View>

            {/* Options Display */}
            {isRatingScale ? (
                <>
                    {/* Grid layout for rating scale */}
                    <View style={styles.gridContainer}>
                        {Array.from({ length: 10 }, (_, index) => {
                            const optionNumber = String(index + 1);
                            const isSelected = selectedAnswer === optionNumber;

                            return (
                                <GridAnswerOption
                                    key={`${questionId}-${index}`}
                                    optionNumber={optionNumber}
                                    isSelected={isSelected}
                                    onPress={() => onAnswerSelect(optionNumber)}
                                />
                            );
                        })}
                    </View>

                    {/* Scale labels */}
                    <View style={styles.scaleLabels}>
                        <Text style={styles.scaleLabelText}>1 - Beginner</Text>
                        <Text style={styles.scaleLabelText}>10 - Expert</Text>
                    </View>
                </>
            ) : (
                /* List layout for regular questions */
                <View style={styles.optionsContainer}>
                    {choices && choices.length > 0 ? (
                        choices.map((choice, index) => {
                            const optionNumber = String(index + 1);
                            const isSelected = selectedAnswer === optionNumber;

                            // Determine option status based on question status
                            let optionState: 'attempted' | 'notAttempted' | 'skipped' = 'notAttempted';
                            if (isSkipped) {
                                optionState = 'skipped';
                            } else if (isAnswered) {
                                optionState = 'attempted';
                            }

                            // Ensure choice text is a string
                            const choiceText = String(choice || '');

                            return (
                                <AnswerOption
                                    key={`${questionId}-${index}`}
                                    optionText={choiceText}
                                    optionNumber={optionNumber}
                                    isSelected={isSelected}
                                    state={optionState}
                                    onPress={() => onAnswerSelect(optionNumber)}
                                />
                            );
                        })
                    ) : (
                        <View style={styles.noChoicesContainer}>
                            <Text style={styles.noChoicesText}>No options available</Text>
                        </View>
                    )}
                </View>
            )}
        </View>
    );
};


const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.white,
        borderRadius: borderRadius.card,
        padding: 16,
        gap: 24,
    },
    header: {
        gap: 8,
    },
    typeText: {
        ...typography.s1Regular,
        color: colors.textGrey,
    },
    questionText: {
        ...typography.p4SemiBold,
        color: colors.primaryDarkBlue,
    },
    questionNumber: {
        color: colors.primaryBlue,
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        justifyContent: 'space-between',
    },
    scaleLabels: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 4,
    },
    scaleLabelText: {
        ...typography.s1Regular,
        color: colors.textGrey,
    },
    optionsContainer: {
        gap: 16,
    },
    noChoicesContainer: {
        padding: 16,
        alignItems: 'center',
    },
    noChoicesText: {
        ...typography.s1Regular,
        color: colors.textGrey,
    },
});

export default QuestionCard;

