import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { colors } from '../../../styles/theme';
import AssessmentService from '../../../api/assessment';
import Storage from '../../../utils/storage';
import AssessmentFailedSkeleton from '../components/AssessmentFailedSkeleton';
import AssessmentFailedView from '../components/AssessmentFailedView';
import { extractAssessmentStats, parseReportData } from '../utils/assessmentHelpers';

type AssessmentFailedScreenNavigationProp = StackNavigationProp<RootStackParamList, 'AssessmentFailed'>;
type AssessmentFailedScreenRouteProp = RouteProp<RootStackParamList, 'AssessmentFailed'>;


const AssessmentFailedScreen: React.FC = () => {
    const navigation = useNavigation<AssessmentFailedScreenNavigationProp>();
    const route = useRoute<AssessmentFailedScreenRouteProp>();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reportData, setReportData] = useState<any>(null);
    const lessonId = route.params?.lessonId || route.params?.moodleCourseId;
    const moodleCourseId = route.params?.moodleCourseId || route.params?.lessonId;
    const quizReportDataFromRoute = route.params?.quizReportData;
    const finalResult = route.params?.finalResult || 'Fail';
    const {
        finalScore: fallbackFinalScore,
        correctAnswers: fallbackCorrectAnswers,
        timeTaken: fallbackTimeTaken,
        failMessage: fallbackFailMessage,
        cooldownDays: fallbackCooldownDays,
        minimumScore: fallbackMinimumScore,
    } = route.params || {};
    useEffect(() => {
        const fetchQuizReport = async () => {
            if (quizReportDataFromRoute) {
                setReportData(quizReportDataFromRoute);
                setLoading(false);
                return;
            }

            if (!lessonId) {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError(null);

                const userId = await Storage.getItem('userId');
                if (!userId) {
                    throw new Error('User ID not found');
                }
                const response = await AssessmentService.attemptQuiz({
                    page: 'score',
                    userId,
                    lessonId,
                });

                setReportData(response);
            } catch (err: any) {
                setError(err?.message || 'Failed to load quiz report');
            } finally {
                setLoading(false);
            }
        };

        fetchQuizReport();
    }, [lessonId, quizReportDataFromRoute]);
    const stats = extractAssessmentStats(reportData);
    const { finalData, overallData } = stats;

    const scoredMarks = stats.scoredMarks || (fallbackCorrectAnswers ? parseInt(fallbackCorrectAnswers.split('/')[0]) : 0);
    const totalMarks = stats.totalMarks || (fallbackCorrectAnswers ? parseInt(fallbackCorrectAnswers.split('/')[1]) : 7);
    const correctAnswersDisplay = fallbackCorrectAnswers || `${scoredMarks}/${totalMarks}`;
    const finalScorePercentage = totalMarks > 0 ? Math.round((scoredMarks / totalMarks) * 100) : (fallbackFinalScore || 0);
    const finalScoreDisplay = `${finalScorePercentage}%`;

    const timeTakenRaw = stats.timeTakenDisplay !== '00m 00s' ? stats.timeTakenDisplay : fallbackTimeTaken;
    const timeTakenDisplay = timeTakenRaw || '00m 00s';
    const failMessage = finalData?.failReason ||
        finalData?.failureReason ||
        finalData?.message ||
        reportData?.failReason ||
        reportData?.message ||
        fallbackFailMessage ||
        '';

    const cooldownDays = stats.cooldownDays !== 60 ? stats.cooldownDays : (fallbackCooldownDays || 60);
    const minimumScore = stats.minimumScore !== 50 ? stats.minimumScore : (fallbackMinimumScore || 50);
    const warningMessage = failMessage || `You didn't clear it. You must score at least ${minimumScore}% in-order to clear the test. You must now reattempt the STEM Assessment and the Engineering Systems Assessment in ${cooldownDays} days`;

    const handleHome = () => {
        navigation.navigate('Home');
    };
    if (loading && lessonId && !quizReportDataFromRoute) {
        return (
            <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
                <View style={styles.content}>
                    <AssessmentFailedSkeleton />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <AssessmentFailedView
                warningMessage={warningMessage}
                finalScorePercentage={finalScorePercentage}
                finalScoreDisplay={finalScoreDisplay}
                correctAnswersDisplay={correctAnswersDisplay}
                timeTakenDisplay={timeTakenDisplay}
                cooldownDays={cooldownDays}
                onHomePress={handleHome}
            />
        </SafeAreaView>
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
});

export default AssessmentFailedScreen;


