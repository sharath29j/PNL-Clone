import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { colors, typography, borderRadius } from '../../../styles/theme';
import CustomTrophy from '../../../components/common/Trophy';
import QuizStatistics from '../components/QuizStatistics';

type QuizCompletedScreenNavigationProp = StackNavigationProp<RootStackParamList, 'QuizCompleted'>;
type QuizCompletedScreenRouteProp = RouteProp<RootStackParamList, 'QuizCompleted'>;

/**
 * QuizCompletedScreen Component
 * Shows quiz completion success screen
 * Based on Figma design node-id=7381-70231
 */
const QuizCompletedScreen: React.FC = () => {
    const navigation = useNavigation<QuizCompletedScreenNavigationProp>();
    const route = useRoute<QuizCompletedScreenRouteProp>();
    const { accuracy, timeTaken, isUngraded, lessonId, courseId } = route.params || { accuracy: 60, timeTaken: '01m 15s' };

    const handleNextChapter = () => {
        // Navigate back to course overview to see next unlocked lesson
        navigation.navigate('AutomotiveAwareness', { courseId: courseId || '' });
    };

    const handleReattemptQuiz = () => {
        // Navigate back to quiz instructions
        navigation.navigate('AutomotiveQuizInstructions', {
            lessonId,
            courseId
        });
    };

    // Format accuracy as percentage
    const accuracyText = `${accuracy}%`;

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <View style={styles.content}>
                {/* Illustration Section */}
                <View style={styles.illustrationContainer}>
                    {/* Confetti background - placeholder for image */}
                    <View style={styles.confettiBackground} />
                    {/* Trophy icon */}
                    <View style={styles.trophyIcon}>
                        <CustomTrophy width={190} height={190} />
                    </View>
                </View>


                {/* Content Section */}
                <View style={styles.contentSection}>
                    <Text style={styles.title}>{isUngraded ? 'Assessment Completed!' : 'Quiz Completed!'}</Text>

                    {/* Statistics - Only show for graded quizzes */}
                    {!isUngraded && <QuizStatistics accuracy={accuracy} timeTaken={timeTaken} />}

                    {/* Simple completion message for ungraded quizzes */}
                    {isUngraded && (
                        <Text style={{ ...typography.p3Regular, color: colors.textGrey, textAlign: 'center' }}>
                            You have successfully completed this assessment.
                        </Text>
                    )}
                </View>
            </View>

            {/* Bottom Action Buttons */}
            <View style={styles.actionsContainer}>
                <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={handleNextChapter}
                    activeOpacity={0.7}
                >
                    <Text style={styles.primaryButtonText}>Next Chapter</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={handleReattemptQuiz}
                    activeOpacity={0.7}
                >
                    <Text style={styles.secondaryButtonText}>Reattempt Quiz</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView >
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
        width: 328,
        height: 212,
        position: 'relative',
        marginBottom: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },
    confettiBackground: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        backgroundColor: 'transparent', // Transparent
    },
    trophyIcon: {
        width: 190,
        height: 190,
        backgroundColor: 'transparent', // Transparent
        borderRadius: 95,
    },
    contentSection: {
        width: '100%',
        alignItems: 'center',
        gap: 16,
    },
    title: {
        ...typography.h6,
        color: colors.primaryDarkBlue,
        textAlign: 'center',
    },

    actionsContainer: {
        paddingHorizontal: 16,
        paddingVertical: 16,
        gap: 16,
        borderTopWidth: 1,
        borderTopColor: colors.lightGrey,
        backgroundColor: colors.white,
    },
    primaryButton: {
        backgroundColor: colors.primaryBlue,
        borderRadius: borderRadius.input,
        paddingHorizontal: 24,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 40,
    },
    primaryButtonText: {
        ...typography.p4SemiBold,
        color: colors.white,
    },
    secondaryButton: {
        borderWidth: 1,
        borderColor: colors.primaryBlue,
        borderRadius: borderRadius.input,
        paddingHorizontal: 24,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 40,
        backgroundColor: colors.white,
    },
    secondaryButtonText: {
        ...typography.p4SemiBold,
        color: colors.primaryBlue,
    },
});

export default QuizCompletedScreen;






