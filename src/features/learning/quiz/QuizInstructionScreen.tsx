import React, { useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import useLessonStore from '../../../store/learning/useLessonStore';
import { colors, typography } from '../../../styles/theme';
import InstructionHeader from '../../../shared/components/InstructionHeader'; // Reusable header
import InstructionCard from '../../../shared/components/InstructionCard'; // Reusable instruction card
import PrimaryButton from '../../../shared/components/PrimaryButton'; // Reusable button if available or create one

const QuizInstructionScreen: React.FC = () => {
    const route = useRoute();
    const navigation = useNavigation();
    const params = route.params as { lessonId: string } | undefined;
    const lessonId = params?.lessonId || '';
    const { lesson, content, isLoading, error, fetchLesson, clearLesson } = useLessonStore();

    useEffect(() => {
        if (lessonId) {
            fetchLesson(lessonId);
        }
        return () => {
            clearLesson();
        };
    }, [lessonId]);

    const handleStartQuiz = () => {
        // Navigate to actual quiz screen (todo: define quiz screen)
        // For now log
        console.log('Start Quiz for:', lessonId);
    };

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primaryBlue} />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
            </View>
        );
    }

    // Default mock data if content is empty (for dev)
    const title = content?.title || 'Quiz Instructions';
    const instructions = [
        "Ensure you have a stable internet connection.",
        "Do not refresh the page during the quiz.",
        "Each question has a time limit.",
        "You cannot go back to previous questions once submitted."
    ]; // Replace with dynamic data if available

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <InstructionHeader
                title="Quiz Instructions"
                onBack={() => navigation.goBack()}
            />

            <View style={styles.content}>
                <InstructionCard
                    title={title}
                    duration={content?.duration || '10 mins'}
                    questionCount={content?.type === 'quiz' ? '10 Questions' : undefined}
                    instructions={instructions}
                />
            </View>

            <View style={styles.footer}>
                <PrimaryButton
                    label="Start The Test"
                    onPress={handleStartQuiz}
                />
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.white,
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    errorText: {
        color: colors.error,
        textAlign: 'center',
        ...typography.p3Regular,
    },
    content: {
        flex: 1,
        padding: 16,
    },
    footer: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: colors.lightGrey,
        backgroundColor: colors.white,
    }
});

export default QuizInstructionScreen;
