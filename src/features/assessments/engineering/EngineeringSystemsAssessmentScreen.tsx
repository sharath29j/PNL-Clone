import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors, typography } from '../../../styles/theme';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { AssessmentService } from '../../../api/assessment';
import AssessmentInstructionsCard from '../components/AssessmentInstructionsCard';
import SurveyInstructionsCard from '../components/SurveyInstructionsCard';
import { CardSkeleton, AssessmentInstructionsScreenSkeleton } from '../../../components/common/SkeletonLoaders';
import { parseInstructionsFromHTML, InstructionItem } from '../utils/htmlParser';
import BreadcrumbBar from '../components/BreadcrumbBar';
import Header from '../../home/components/Header';
import { Bookmark } from 'lucide-react-native';
import UnifiedQuestionTag from '../components/UnifiedQuestionTag';
import HeaderCard from '../../../components/common/HeaderCard';
import UnifiedInstructionsFooter from '../components/UnifiedInstructionsFooter';

type NavigationProp = StackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, 'EngineeringSystemsAssessment'>;

interface QuizData {
    shortName?: string;
    title?: string;
    description?: string;
    duration?: string;
    quizDetails?: any;
    section?: any;
    terms?: string;
    btntext?: string;
    questions?: string;
    html?: string;
    isXPShow?: boolean;
    eligible?: boolean;
    warnMsg?: string;
}

const EngineeringSystemsAssessmentScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute<any>();
    const [loading, setLoading] = useState(true);
    const [quizData, setQuizData] = useState<QuizData | null>(null);
    const [aboutItems, setAboutItems] = useState<InstructionItem[]>([]);
    const [instructions, setInstructions] = useState<InstructionItem[]>([]);
    const [procedureItems, setProcedureItems] = useState<InstructionItem[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [agreementChecked, setAgreementChecked] = useState(false);
    const [startingQuiz, setStartingQuiz] = useState(false);
    const lessonId = route.params?.lessonId || route.params?.moodleCourseId;
    const routeAttemptId = route.params?.attemptId;
    const isSurvey = lessonId?.includes('LID-A-0022') ||
        lessonId?.includes('LID-2278') ||
        lessonId?.toLowerCase().includes('survey') ||
        route.params?.title?.toLowerCase().includes('survey') ||
        route.params?.title?.toLowerCase().includes('career') ||
        route.params?.contentType?.toLowerCase().includes('survey') ||
        route.params?.contentType === 'survey';

    useEffect(() => {
        const fetchLessonContents = async () => {
            if (!lessonId) {
                setError('No assessment ID provided. Please access this assessment from the Home screen.');
                setLoading(false);
                return;
            }

            if (isSurvey && routeAttemptId) {
                setLoading(false);
                navigation.replace('SurveyAssessmentQuestions', {
                    lessonId,
                    moodleCourseId: lessonId,
                    attemptId: routeAttemptId,
                    title: route.params?.title || 'Career Survey',
                    subtitle: 'SURVEY',
                });
                return;
            }

            try {
                setLoading(true);
                setError(null);
                const response = await AssessmentService.getLessonContents(lessonId);
                const responseData = response?.quiz_data || response;

                if (responseData) {
                    const mappedData: QuizData = {
                        shortName: responseData.shortName || responseData.short_name,
                        title: responseData.title || route.params?.title,
                        description: responseData.description || (route.params as any)?.description,
                        duration: responseData.duration,
                        quizDetails: responseData.quizDetails || responseData.quiz_details,
                        section: responseData.section,
                        terms: responseData.terms,
                        btntext: responseData.btntext || responseData.btn_text || responseData.buttonText,
                        questions: responseData.questions,
                        html: responseData.html,
                    };

                    setQuizData(mappedData);

                    if (responseData.html) {
                        const parsed = parseInstructionsFromHTML(responseData.html);
                        const descriptionItems = mappedData.description ? [{ text: mappedData.description }] : [];
                        setAboutItems(descriptionItems.length > 0 ? descriptionItems : (parsed.aboutItems || []));
                        setInstructions(parsed.instructions || []);
                        setProcedureItems(parsed.procedureItems || []);
                    }
                } else {
                    setError('No data found for this assessment.');
                }
            } catch (err: any) {
                const isStemAssessment = lessonId?.includes('LID-A-0019') || lessonId?.includes('STEM');
                if (isStemAssessment && err?.response?.status === 500) {
                    navigation.replace('StemAssessmentInstructions');
                    return;
                }
                setError(err?.message || 'Failed to load assessment instructions');
            } finally {
                setLoading(false);
            }
        };

        fetchLessonContents();
    }, [lessonId]);

    const handleStartAssessment = async () => {
        if (!agreementChecked) {
            Alert.alert('Required', 'Please read and agree to the terms before starting the assessment.');
            return;
        }

        if (!lessonId) {
            Alert.alert('Error', 'No lesson ID available');
            return;
        }

        try {
            setStartingQuiz(true);
            if (isSurvey) {
                navigation.navigate('SurveyAssessmentQuestions', {
                    lessonId,
                    moodleCourseId: lessonId,
                    title: quizData?.title || 'Career Survey',
                    subtitle: quizData?.shortName || 'SURVEY',
                });
                setStartingQuiz(false);
                return;
            }
            const startQuizResponse = await AssessmentService.attemptQuiz({
                lessonId,
                page: 'start',
            });

            navigation.navigate('EngineeringAssessmentTest', {
                lessonId,
                moodleCourseId: lessonId,
                attemptId: startQuizResponse?.attemptId,
                questionData: startQuizResponse?.questionData,
                title: quizData?.title || 'Assessment',
                duration: quizData?.duration
            });

        } catch (error: any) {
            Alert.alert('Error', 'Failed to start assessment. Please try again.');
        } finally {
            setStartingQuiz(false);
        }
    };

    if (loading || error || !quizData) {
        if (loading) {
            return <AssessmentInstructionsScreenSkeleton />;
        }
        return (
            <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
                <Header onProfilePress={() => navigation.navigate('Profile')} onLogoPress={() => navigation.navigate('Home')} />
                <BreadcrumbBar items={['Your Learning Journey', 'Assessment']} />
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error || 'Something went wrong'}</Text>
                    <Text style={[styles.errorText, { marginTop: 10, fontSize: 12 }]}>If you are seeing this, please access the assessment from the Home Screen card.</Text>
                </View>
            </SafeAreaView>
        );
    }

    const assessmentNavigationItems = [
        {
            label: 'Mark For Review',
            description: 'Click on this button to mark a question and review it later',
            variant: 'link' as const,
            icon: <Bookmark size={20} color={colors.primaryBlue} />
        },
        { label: 'Previous', description: 'Click on this button to go to previous question', variant: 'outline' as const },
        { label: 'Next', description: 'Save your response and move to the next question', variant: 'primary' as const },
        { label: 'Submit Test', description: "Click on this button to submit your test once you've reviewed all your answers", variant: 'outline' as const },
    ];

    const surveyNavigationItems = [
        { label: 'Previous', description: 'Click on this button to go to previous question', variant: 'outline' as const },
        { label: 'Next', description: 'Save your response and move to the next question', variant: 'primary' as const },
    ];

    const legendItems = [
        { tag: <UnifiedQuestionTag questionNo="1" state="Unanswered" />, label: 'Not Visited/Unanswered Question' },
        { tag: <UnifiedQuestionTag questionNo="1" state="Selected" />, label: 'Current Question' },
        { tag: <UnifiedQuestionTag questionNo="1" state="Answered" />, label: 'Answered Question' },
        { tag: <UnifiedQuestionTag questionNo="1" state="Review Unanswered" />, label: 'Unanswered and Marked for Review' },
        { tag: <UnifiedQuestionTag questionNo="1" state="Review Answered" />, label: 'Answered and Marked for Review' },
    ];

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <Header onProfilePress={() => navigation.navigate('Profile')} onLogoPress={() => navigation.navigate('Home')} />
            <BreadcrumbBar items={['Your Learning Journey', quizData.title || 'Assessment']} />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <HeaderCard
                    variant="assessment"
                    showIcon={true}
                    shortName={quizData.shortName || 'ASSESSMENT'}
                    title={quizData.title || 'Assessment'}
                    description={quizData.description || ''}
                    duration={quizData.duration}
                    questions={quizData.questions}
                    section={quizData.section}
                />
                <View style={styles.instructionsContainer}>
                    {isSurvey ? (
                        <SurveyInstructionsCard
                            aboutText={quizData.description || 'Survey Description'}
                            instructions={instructions.map(i => i.text)}
                            navigationItems={surveyNavigationItems}
                        />
                    ) : (
                        <AssessmentInstructionsCard
                            aboutItems={aboutItems}
                            instructions={instructions}
                            procedureItems={procedureItems}
                            navigationItems={assessmentNavigationItems}
                            legendItems={legendItems}
                        />
                    )}
                </View>
                <UnifiedInstructionsFooter
                    termsContent={quizData.terms || 'I agree to the terms.'}
                    buttonLabel={quizData.btntext || "Start Assessment"}
                    isChecked={agreementChecked}
                    onToggle={() => setAgreementChecked(!agreementChecked)}
                    onStart={handleStartAssessment}
                    loading={startingQuiz}
                />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f6f9fc' },
    scrollContent: { flexGrow: 1, paddingBottom: 24 },
    instructionsContainer: { padding: 16, width: '100%' },
    errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
    errorText: { ...typography.p3Regular, color: colors.textGrey, textAlign: 'center' },
});

export default EngineeringSystemsAssessmentScreen;
