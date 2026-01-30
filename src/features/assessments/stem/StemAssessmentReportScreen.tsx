import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, Text, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../../styles/theme';
import Header from '../../home/components/Header';
import BreadcrumbBar from '../components/BreadcrumbBar';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import AssessmentService from '../../../api/assessment';
import { HomeService } from '../../../api/home';
import Storage from '../../../utils/storage';
import SecondaryButton from '../../../components/SignUp/SecondaryButton';
import StemAssessmentReportSkeleton from '../components/StemAssessmentReportSkeleton';
import StemAssessmentReportView from '../components/StemAssessmentReportView';
import AssessmentFailedView from '../components/AssessmentFailedView';
import { extractAssessmentStats, parseReportData } from '../utils/assessmentHelpers';
import ReportIssueModal from '../components/ReportIssueModal';

type StemAssessmentReportScreenNavigationProp = StackNavigationProp<RootStackParamList, 'StemAssessmentReport'>;
type StemAssessmentReportScreenRouteProp = RouteProp<RootStackParamList, 'StemAssessmentReport'>;
const StemAssessmentReportScreen: React.FC = () => {
    const navigation = useNavigation<StemAssessmentReportScreenNavigationProp>();
    const route = useRoute<StemAssessmentReportScreenRouteProp>();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reportData, setReportData] = useState<any>(null);
    const lessonId = route.params?.lessonId || route.params?.moodleCourseId;
    const attemptId = route.params?.attemptId;
    const quizReportDataFromRoute = route.params?.quizReportData;
    useEffect(() => {
        const fetchQuizReport = async () => {
            if (quizReportDataFromRoute) {
                await new Promise(resolve => setTimeout(resolve, 1500));
                const parsedResponse = parseReportData(quizReportDataFromRoute);

                setReportData(parsedResponse);
                setLoading(false);
                return;
            }
            if (!lessonId) {
                setError('Lesson ID is required to view report. Please try again.');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError(null);
                await new Promise(resolve => setTimeout(resolve, 1500));

                const userId = await Storage.getItem('userId');
                if (!userId) {
                    throw new Error('User ID not found');
                }

                const payload: any = {
                    page: 'score',
                    userId,
                    lessonId,
                };

                if (attemptId) {
                    payload.attemptId = attemptId;
                }


                const response = await AssessmentService.attemptQuiz(payload);
                const parsedResponse = parseReportData(response);
                setReportData(parsedResponse);
            } catch (err: any) {
                setError(err?.message || 'Failed to load quiz report');
            } finally {
                setLoading(false);
            }
        };

        fetchQuizReport();
    }, [lessonId, quizReportDataFromRoute]);
    const stats = extractAssessmentStats(reportData);
    const {
        isPass,
        finalResult,
        finalScoreDisplay,
        failMessageHeader,
        failMessageDetails,
        finalData,
        sectionDetails: sectionDetailsRaw
    } = stats;
    const message = (isPass ? 'Congratulations on clearing the assessment!' : `${failMessageHeader} ${failMessageDetails}`);
    const failReason = '';
    let tableData: Array<{ testPart: string; result: 'Pass' | 'Fail'; score: string }> = [];


    if (sectionDetailsRaw && typeof sectionDetailsRaw === 'object') {
        if (Array.isArray(sectionDetailsRaw)) {
            tableData = sectionDetailsRaw.map((section: any, index: number) => {
                const sectionName = section?.sectionName || section?.name || section?.section || `Section ${index + 1}`;
                const isSectionPass = section?.passed === true ||
                    section?.result === 'Pass' ||
                    section?.pass === true ||
                    section?.correct === true ||
                    (section?.quizStatus === 'Pass');
                const result: 'Pass' | 'Fail' = isSectionPass ? 'Pass' : 'Fail';
                const scoredMarks = section?.scoredMarks || section?.marksScored || section?.markScored || 0;
                const totalMarks = section?.totalMarks || section?.maxMarks || 0;


                return {
                    testPart: sectionName,
                    result: result,
                    score: totalMarks > 0 ? `${scoredMarks}/${totalMarks}` : '0/0',
                };
            });
        } else {
            const entries = Object.entries(sectionDetailsRaw);

            tableData = entries.map(([sectionKey, section]: [string, any], index: number) => {
                const sectionName = section?.sectionName || section?.name || sectionKey || `Section ${index + 1}`;
                const isSectionPass = section?.pass === true ||
                    section?.passed === true ||
                    section?.result === 'Pass' ||
                    section?.result === 'pass' ||
                    section?.correct === true ||
                    (section?.quizStatus === 'Pass') ||
                    (section?.quizStatus === 'pass');
                const result: 'Pass' | 'Fail' = isSectionPass ? 'Pass' : 'Fail';
                const scoredMarks = section?.scoredMarks || section?.marksScored || section?.markScored || section?.correctQuestions || 0;
                const totalMarks = section?.totalMarks || section?.maxMarks || section?.totalQuestions || 0;


                return {
                    testPart: sectionName,
                    result: result,
                    score: totalMarks > 0 ? `${scoredMarks}/${totalMarks}` : '0/0',
                };
            });
        }
    } else {
    }

    const handleBackToHomepage = () => {
        navigation.navigate('Home');
    };

    const handleGiveFeedback = () => {
    };

    const [reportModalVisible, setReportModalVisible] = useState(false);

    const handleReportIssue = () => {
        setReportModalVisible(true);
    };

    const handleSubmitReport = async (issueData: any) => {
        try {

            const email = await Storage.getItem('username');
            if (!email) {
                Alert.alert('Error', 'User email not found. Please log in again.');
                return;
            }

            const formData = new FormData();
            formData.append('email', email);
            formData.append('issueCategoryId', '53716dea-0930-4439-9a75-eb069b6bf1ef');
            formData.append('issueSubCategoryId', 'd940e8fa-64f5-40f9-97b4-9f9ca3c6a373');
            formData.append('platform', 'student_portal');

            formData.append('subject', issueData.subject);
            formData.append('description', issueData.description);

            if (issueData.attachments && issueData.attachments.length > 0) {
                issueData.attachments.forEach((file: any) => {
                    const fileToUpload = {
                        uri: file.uri,
                        name: file.name,
                        type: file.mimeType || 'image/jpeg'
                    };
                    formData.append('attachment', fileToUpload as any);
                });
            }
            await HomeService.reportIssue(formData);

        } catch (err: any) {
            Alert.alert('Error', 'Failed to submit report. Please try again.');
            throw err;
        }
    };

    const handleProfilePress = () => {
        navigation.navigate('Profile');
    };
    if (error) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <Header onProfilePress={handleProfilePress} onLogoPress={() => navigation.navigate('Home')} />
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
                    <Text style={{ color: colors.error || 'red', marginBottom: 20, textAlign: 'center' }}>{error}</Text>
                    <SecondaryButton label="Go Back" onPress={() => navigation.navigate('Home')} />
                </View>
            </SafeAreaView>
        );
    }
    if (loading || (!reportData && !loading)) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <Header onProfilePress={handleProfilePress} onLogoPress={() => navigation.navigate('Home')} />
                <BreadcrumbBar items={['STEM Assessment Report']} />
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <StemAssessmentReportSkeleton />
                </ScrollView>
            </SafeAreaView>
        );
    }
    const reportTitle = finalData?.quizTitle ||
        reportData?.quizTitle ||
        reportData?.title ||
        'STEM Assessment Report';




    return (

        <SafeAreaView style={styles.container} edges={['top']}>
            { }
            <Header onProfilePress={handleProfilePress} onLogoPress={() => navigation.navigate('Home')} />

            { }
            <BreadcrumbBar items={['STEM Assessment Report']} />

            <StemAssessmentReportView
                isPass={isPass}
                reportTitle={reportTitle}
                message={message}
                finalResult={finalResult}
                finalScore={finalScoreDisplay}
                failReason={failReason}
                tableData={tableData}
                onBack={handleBackToHomepage}
                onFeedback={handleGiveFeedback}
                onReportIssue={handleReportIssue}
            />
            <ReportIssueModal
                visible={reportModalVisible}
                onClose={() => setReportModalVisible(false)}
                onSubmit={handleSubmitReport}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.mainBgGrey,
    },
    scrollContent: {
        padding: 0,
        paddingBottom: 40,
        gap: 24,
    },
});

export default StemAssessmentReportScreen;

