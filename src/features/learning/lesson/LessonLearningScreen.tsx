import React, { useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import useLessonStore from '../../../store/learning/useLessonStore';
import LessonHeader from './components/LessonHeader';
import LessonContent from './components/LessonContent';
import LessonFooter from './components/LessonFooter';
import { colors } from '../../../styles/theme';

import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../navigation/AppNavigator';

const LessonLearningScreen: React.FC = () => {
    const route = useRoute();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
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
        navigation.navigate('QuizInstruction', { lessonId });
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
                <Text style={styles.errorText}>Unable to load lesson.</Text>
                <Text style={[styles.errorText, { fontSize: 12, marginTop: 8 }]}>{error}</Text>
            </View>
        );
    }

    if (!content) return null;

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <LessonHeader
                title={content.title}
                type={content.type || 'Lesson'}
                progress={0.5} // Example static progress, connect to store later
                onBack={() => navigation.goBack()}
            />

            <LessonContent
                content={content.content || ''}
                videoUrl={content.videoUrl}
                type={content.type || 'text'}
            />

            <LessonFooter
                onPrevious={() => { }}
                onNext={() => { }}
                canGoPrevious={false} // Logic from store/course context needed here
                canGoNext={true}
                showStartQuiz={true}
                onStartQuiz={handleStartQuiz}
            />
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
    },
});

export default LessonLearningScreen;
