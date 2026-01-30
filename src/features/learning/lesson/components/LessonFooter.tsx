import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, typography } from '../../../../styles/theme';
import { ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react-native';

interface LessonFooterProps {
    onNext?: () => void;
    onPrevious?: () => void;
    isLastLesson?: boolean;
    isCompleted?: boolean;
    canGoNext?: boolean;
    canGoPrevious?: boolean;
    showStartQuiz?: boolean;
    onStartQuiz?: () => void;
}

const LessonFooter: React.FC<LessonFooterProps> = ({
    onNext,
    onPrevious,
    isLastLesson = false,
    isCompleted = false,
    canGoNext = true,
    canGoPrevious = false,
    showStartQuiz = false,
    onStartQuiz
}) => {
    return (
        <View style={styles.container}>
            <View style={styles.controls}>
                <TouchableOpacity
                    style={[styles.navButton, !canGoPrevious && styles.disabledButton]}
                    onPress={onPrevious}
                    disabled={!canGoPrevious}
                >
                    <ChevronLeft size={24} color={canGoPrevious ? colors.primaryBlue : colors.textGrey} />
                    <Text style={[styles.navText, !canGoPrevious && styles.disabledText]}>Previous</Text>
                </TouchableOpacity>

                {showStartQuiz ? (
                    <TouchableOpacity
                        style={styles.quizButton}
                        onPress={onStartQuiz}
                    >
                        <Text style={styles.actionText}>Start Quiz</Text>
                        <ChevronRight size={20} color={colors.white} />
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={[styles.actionButton, isLastLesson && styles.completeButton]}
                        onPress={onNext}
                        disabled={!canGoNext}
                    >
                        <Text style={styles.actionText}>
                            {isLastLesson ? 'Complete Lesson' : 'Next Lesson'}
                        </Text>
                        {isLastLesson ?
                            <CheckCircle size={20} color={colors.white} /> :
                            <ChevronRight size={20} color={colors.white} />
                        }
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.white,
        borderTopWidth: 1,
        borderTopColor: colors.lightGrey,
        padding: 16,
        paddingBottom: 24, // Safety for bottom notches
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    controls: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    navButton: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        backgroundColor: colors.white,
    },
    disabledButton: {
        borderColor: '#F1F5F9',
        backgroundColor: '#F8FAFC',
    },
    navText: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.primaryBlue,
        marginLeft: 4,
    },
    disabledText: {
        color: colors.textGrey,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.primaryBlue,
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
        gap: 8,
    },
    completeButton: {
        backgroundColor: colors.successGreen,
    },
    actionText: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.white,
    },
    quizButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.info, // Use Info blue or Primary Blue
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
        gap: 8,
    },
});

export default LessonFooter;
