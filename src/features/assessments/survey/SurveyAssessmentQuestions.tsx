import React, { useState, useEffect, useMemo, useRef } from 'react';
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors, borderRadius, typography } from '../../../styles/theme';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { AssessmentService } from '../../../api/assessment';
import { HomeService } from '../../../api/home';
import Storage from '../../../utils/storage';
import PrimaryButton from '../../../components/SignUp/PrimaryButton';
import SecondaryButton from '../../../components/SignUp/SecondaryButton';
import SubmitSurveyConfirmationModal from '../components/SubmitSurveyConfirmationModal';
import { CardSkeleton, SurveyQuestionsScreenSkeleton } from '../../../components/common/SkeletonLoaders';
import ProgressBar from '../components/ProgressBar';
import QuestionCard from '../components/QuestionCard';
import { useServerTimer } from '../hooks/useServerTimer';
import { useAutoSubmit } from '../hooks/useAutoSubmit';

type NavigationProp = StackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, 'SurveyAssessmentQuestions'>;

interface Question {
    questionId: string;
    questionText: string;
    questionType?: string;
    type?: string;
    choices?: string[];
    page?: number;
    slot?: number;
    status?: string;
    maxMark?: number;
    section?: string; // Dynamic section key from backend
}

interface SectionMetadata {
    name: string;
    startIndex: number;
    endIndex: number;
    questionCount: number;
}


const SurveyAssessmentQuestions: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute<RouteProps>();

    const [loading, setLoading] = useState(true);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [sections, setSections] = useState<SectionMetadata[]>([]); // Track sections for segmented progress
    const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
    const [markedForReview, setMarkedForReview] = useState<Set<string>>(new Set());
    const [skippedQuestions, setSkippedQuestions] = useState<Set<string>>(new Set());
    const [attemptId, setAttemptId] = useState<string | null>(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [showSubmitModal, setShowSubmitModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [attemptStartTime, setAttemptStartTime] = useState<number>(Date.now());
    const [totalDurationSeconds, setTotalDurationSeconds] = useState(0);
    const scrollViewRef = useRef<ScrollView>(null);
    const lessonId = route.params?.lessonId || route.params?.moodleCourseId;

    const performSubmit = React.useCallback(async () => {
        if (isSubmitting) return;
        await handleConfirmSubmit();
    }, [isSubmitting]);

    const { secondsRemaining } = useServerTimer({
        attemptStartTime,
        durationSeconds: totalDurationSeconds,
        onTimeExpire: performSubmit
    });

    useAutoSubmit({
        submitFunction: performSubmit,
        isEnabled: !loading && !isSubmitting && secondsRemaining > 0,
        attemptId: attemptId || undefined
    });
    const routeAttemptId = route.params?.attemptId;
    const routeQuestionData = route.params?.questionData;
    const routeTitle = route.params?.title;
    const routeSubtitle = route.params?.subtitle;

    useEffect(() => {
        const fetchQuestions = async () => {
            if (!lessonId) {
                setError('No lesson ID provided');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError(null);
                if (routeQuestionData) {
                    let allRawQuestions: any[] = [];
                    if (Array.isArray(routeQuestionData)) {
                        allRawQuestions = routeQuestionData;
                    } else if (typeof routeQuestionData === 'object' && routeQuestionData !== null) {
                        Object.values(routeQuestionData).forEach((sectionQuestions: any) => {
                            if (Array.isArray(sectionQuestions)) {
                                allRawQuestions = [...allRawQuestions, ...sectionQuestions];
                            }
                        });
                    }

                    if (allRawQuestions.length > 0) {
                        const processedQuestions: Question[] = allRawQuestions.map((q: any) => {
                            if (q.chosenAnswer && q.chosenAnswer.length > 0 && q.choices && q.choices.length > 0) {
                                const chosenValue = q.chosenAnswer[0];
                                const choiceIndex = q.choices.findIndex((choice: string) =>
                                    choice === chosenValue || String(choice) === String(chosenValue)
                                );

                                let answerKey: string = String(chosenValue);
                                if (choiceIndex >= 0) {
                                    answerKey = String(choiceIndex + 1);
                                } else {
                                    const parsedNum = parseInt(chosenValue);
                                    if (!isNaN(parsedNum) && parsedNum >= 1 && parsedNum <= q.choices.length) {
                                        answerKey = String(parsedNum);
                                    }
                                }

                                setSelectedAnswers(prev => ({ ...prev, [q.questionId]: answerKey }));
                            }
                            if (q.status === 'toReview' || q.status === 'review') {
                                setMarkedForReview(prev => new Set(prev).add(q.questionId));
                            }
                            const rawText = q.questionText || q.text || q.question || q.name || q.question_text || q.content || q.body || q.intro || '';
                            const cleanText = rawText.replace(/<[^>]*>?/gm, '').replace(/&nbsp;/g, ' ').trim();
                            let choices: string[] = [];
                            if (Array.isArray(q.choices)) {
                                choices = q.choices;
                            } else if (Array.isArray(q.options)) {
                                choices = q.options.map((opt: any) => typeof opt === 'string' ? opt : (opt.text || opt.label || JSON.stringify(opt)));
                            }

                            return {
                                questionId: q.questionId || q.id || `q-${Math.random()}`,
                                questionText: cleanText,
                                questionType: q.questionType || q.type || q.qtype || 'survey',
                                type: q.questionType || q.type || q.qtype || 'survey',
                                choices: choices,
                                page: q.page || 1,
                                slot: q.slot || 0,
                                status: q.status || 'notStarted',
                                maxMark: q.maxMark || 1,
                            };
                        });
                        processedQuestions.sort((a, b) => {
                            if (a.page !== b.page) return (a.page || 0) - (b.page || 0);
                            return (a.slot || 0) - (b.slot || 0);
                        });

                        setQuestions(processedQuestions);
                        setAttemptId(routeAttemptId || null);
                        setTotalDurationSeconds(3600);
                        setAttemptStartTime(Date.now());

                        setLoading(false);
                        return;
                    }
                }
                const isSurveyInProgress = !!routeAttemptId;

                if (isSurveyInProgress) {
                    try {
                        const userId = await Storage.getItem('userId');
                        const email = await Storage.getItem('username');

                        if (userId && email) {
                            const enrollCourseResponse = await HomeService.getEnrollCourse();
                            const surveyCourse = Array.isArray(enrollCourseResponse)
                                ? enrollCourseResponse.find((course: any) =>
                                    course?.Courses?.moodleCourseId === lessonId ||
                                    course?.Courses?.courseId === lessonId ||
                                    course?.courseId === lessonId
                                )
                                : null;

                            if (surveyCourse && surveyCourse?.Courses?.attemptId) {
                                setAttemptId(surveyCourse.Courses.attemptId);
                            }
                        }
                    } catch (enrollError: any) {
                    }
                }
                // Use attemptQuiz to start a new attempt or resume, which returns questions
                const response = await AssessmentService.attemptQuiz({
                    lessonId: lessonId,
                    page: 'start'
                });

                // Handle response from attemptQuiz
                const rawData = response.data || response;

                if (rawData.attemptId) {
                    setAttemptId(rawData.attemptId);
                }
                const apiTimeLimit = rawData.timeLimit || rawData.timelimit || rawData.time_limit || rawData.duration || 0;
                let durationSeconds = 0;

                if (apiTimeLimit) {
                    const parsed = parseInt(String(apiTimeLimit));
                    if (!isNaN(parsed) && parsed > 0) {
                        durationSeconds = parsed * 60;
                    }
                }
                setTotalDurationSeconds(durationSeconds);

                if (durationSeconds === 0) {
                    setAttemptStartTime(Date.now());
                } else {
                    const startedAt = rawData.attempt?.startedAt ? new Date(rawData.attempt.startedAt).getTime() : Date.now();
                    setAttemptStartTime(startedAt);
                }

                const qData = rawData.questionData || rawData.questions;
                let processedQuestions: Question[] = [];
                const sectionMeta: SectionMetadata[] = [];

                if (Array.isArray(qData)) {
                    // Standard array of questions - direct map (single section)
                    processedQuestions = qData.map((q: any) => ({ ...q, section: 'Questions' }));
                    sectionMeta.push({
                        name: 'Questions',
                        startIndex: 0,
                        endIndex: qData.length - 1,
                        questionCount: qData.length
                    });
                } else if (typeof qData === 'object' && qData !== null) {
                    // Dynamic Key-Value Sections (e.g. { "Technical": [...], "Soft Skills": [...] })
                    let currentIdx = 0;
                    Object.keys(qData).forEach(sectionKey => {
                        const sectionQuestions = qData[sectionKey];
                        if (Array.isArray(sectionQuestions) && sectionQuestions.length > 0) {
                            const questionsWithSection = sectionQuestions.map((q: any) => ({
                                ...q,
                                section: sectionKey
                            }));
                            const startIndex = currentIdx;
                            const endIndex = currentIdx + questionsWithSection.length - 1;
                            sectionMeta.push({
                                name: sectionKey,
                                startIndex,
                                endIndex,
                                questionCount: questionsWithSection.length
                            });
                            processedQuestions = [...processedQuestions, ...questionsWithSection];
                            currentIdx += questionsWithSection.length;
                        }
                    });
                }

                if (processedQuestions.length > 0) {
                    const allQuestions: Question[] = processedQuestions.map((q: any) => {
                        if (q.chosenAnswer && q.chosenAnswer.length > 0 && q.choices && q.choices.length > 0) {
                            const chosenValue = q.chosenAnswer[0];
                            const choiceIndex = q.choices.findIndex((choice: string) =>
                                choice === chosenValue || String(choice) === String(chosenValue)
                            );

                            let answerKey: string;
                            if (choiceIndex >= 0) {
                                answerKey = String(choiceIndex + 1);
                            } else {
                                const parsedNum = parseInt(chosenValue);
                                if (!isNaN(parsedNum) && parsedNum >= 1 && parsedNum <= q.choices.length) {
                                    answerKey = String(parsedNum);
                                } else {
                                    answerKey = String(chosenValue);
                                }
                            }

                            setSelectedAnswers(prev => ({ ...prev, [q.questionId]: answerKey }));
                        }

                        if (q.status === 'toReview' || q.status === 'review') {
                            setMarkedForReview(prev => new Set(prev).add(q.questionId));
                        }

                        const rawText = q.questionText || q.text || q.question || q.name || q.question_text || q.content || q.body || q.intro || '';
                        const cleanText = rawText.replace(/<[^>]*>?/gm, '').replace(/&nbsp;/g, ' ').trim();

                        let choices: string[] = [];
                        if (Array.isArray(q.choices)) {
                            choices = q.choices;
                        } else if (Array.isArray(q.options)) {
                            choices = q.options.map((opt: any) => typeof opt === 'string' ? opt : (opt.text || opt.label || JSON.stringify(opt)));
                        }

                        return {
                            questionId: q.questionId || q.id || `q-${Math.random()}`,
                            questionText: cleanText,
                            questionType: q.questionType || q.type || q.qtype || 'survey',
                            type: q.questionType || q.type || q.qtype || 'survey',
                            choices: choices,
                            page: q.page || 1,
                            slot: q.slot || 0,
                            status: q.status || 'notStarted',
                            maxMark: q.maxMark || 1,
                            section: q.section, // Preserve section tag
                        };
                    });

                    // Only sort if multiple sections aren't strictly ordered, but usually concat preserves order.
                    // If we have sections, we might want to respect insertion order (Object.keys/iteration order)
                    // rather than re-sorting by page/slot unless explicitly paginated.
                    // Existing logic sorts by page/slot. I'll keep it as a fallback but usually flattened list IS the order.
                    allQuestions.sort((a, b) => {
                        if (a.page !== b.page) {
                            return (a.page || 0) - (b.page || 0);
                        }
                        return (a.slot || 0) - (b.slot || 0);
                    });

                    setQuestions(allQuestions);
                    setSections(sectionMeta);
                    setCurrentQuestionIndex(0);
                } else {
                    setError('No questions found in the assessment. Please contact support.');
                }
            } catch (err: any) {

                // Provide more specific error messages based on error type
                let errorMessage = 'Failed to load assessment questions. Please try again.';

                if (err.response?.status === 500) {
                    errorMessage = 'Server error occurred while loading questions. The assessment may not be available yet. Please contact support or try again later.';
                } else if (err.response?.status === 404) {
                    errorMessage = 'Assessment not found. Please check if the lesson ID is correct.';
                } else if (err.response?.status === 401 || err.response?.status === 403) {
                    errorMessage = 'You do not have permission to access this assessment. Please login again.';
                } else if (!err.response) {
                    errorMessage = 'Network error. Please check your internet connection.';
                }

                setError(errorMessage);
                Alert.alert(
                    'Error Loading Assessment',
                    errorMessage,
                    [
                        { text: 'Go Back', onPress: () => navigation.goBack() },
                        { text: 'Retry', onPress: () => fetchQuestions() }
                    ]
                );
            } finally {
                setLoading(false);
            }
        };

        fetchQuestions();
    }, [lessonId, routeAttemptId, routeQuestionData]);
    const currentQuestion = questions[currentQuestionIndex] || null;
    useEffect(() => {
        if (scrollViewRef.current && questions.length > 0) {
            scrollViewRef.current.scrollTo({ y: 0, animated: true });
        }
    }, [currentQuestionIndex, questions.length]);
    const questionStates = useMemo(() => {
        return questions.map((q, index) => {
            const isSelected = index === currentQuestionIndex;
            const isAnswered = !!selectedAnswers[q.questionId];
            const isMarked = markedForReview.has(q.questionId);

            if (isSelected) {
                return 'Selected';
            }
            if (isMarked && !isAnswered) {
                return 'Review Unanswered';
            }
            if (isMarked && isAnswered) {
                return 'Review Answered';
            }
            if (isAnswered) {
                return 'Answered';
            }
            return 'Unanswered';
        });
    }, [questions, currentQuestionIndex, selectedAnswers, markedForReview]);

    const unansweredCount = useMemo(() => {
        return questionStates.filter(state => state === 'Unanswered').length;
    }, [questionStates]);

    const reviewMarkedCount = useMemo(() => {
        return questionStates.filter(state =>
            state === 'Review Unanswered' || state === 'Review Answered'
        ).length;
    }, [questionStates]);

    const handleAnswerSelect = async (optionNumber: string) => {
        if (!currentQuestion || !attemptId || !lessonId) return;

        const questionId = currentQuestion.questionId;
        const isDeselecting = selectedAnswers[questionId] === optionNumber;
        const newAnswerValue = isDeselecting ? null : optionNumber;

        // 1. Update UI state immediately for responsiveness
        setSelectedAnswers((prev) => {
            if (isDeselecting) {
                const newState = { ...prev };
                delete newState[questionId];
                return newState;
            } else {
                return { ...prev, [questionId]: optionNumber };
            }
        });

        if (!isDeselecting) {
            setSkippedQuestions((prev) => {
                const newSet = new Set(prev);
                newSet.delete(questionId);
                return newSet;
            });
        }

        // 2. Call API dynamically on click
        try {
            const chosenAnswer = newAnswerValue ? [newAnswerValue] : [];
            const status = newAnswerValue
                ? (markedForReview.has(questionId) ? 'toReview' : 'submitted')
                : (markedForReview.has(questionId) ? 'toReview' : 'notSubmitted');

            await AssessmentService.attemptQuiz({
                page: 'question-submit',
                lessonId: lessonId,
                attemptId: attemptId,
                questionId: questionId,
                chosenAnswer: chosenAnswer,
                status: status,
            });
        } catch (err: any) {
            console.error('[Survey] Quick Submit Error:', err);
            // We don't alert here to avoid interrupting the user's flow, 
            // as handleNext will provide a formal retry point if needed.
        }
    };

    const handleMarkForReview = async () => {
        if (!currentQuestion || !attemptId || !lessonId) return;

        const questionId = currentQuestion.questionId;
        const isCurrentlyMarked = markedForReview.has(questionId);
        const hasAnswer = !!selectedAnswers[questionId];

        setMarkedForReview((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(questionId)) {
                newSet.delete(questionId);
            } else {
                newSet.add(questionId);
            }
            return newSet;
        });

        try {
            const chosenAnswer = hasAnswer ? [selectedAnswers[questionId]] : [];
            const status = !isCurrentlyMarked
                ? 'toReview'
                : (hasAnswer ? 'submitted' : 'notSubmitted');

            await AssessmentService.attemptQuiz({
                page: 'question-submit',
                lessonId: lessonId,
                attemptId: attemptId,
                questionId: questionId,
                chosenAnswer: chosenAnswer,
                status: status,
            });
        } catch (err: any) {
            setMarkedForReview((prev) => {
                const newSet = new Set(prev);
                if (isCurrentlyMarked) {
                    newSet.add(questionId);
                } else {
                    newSet.delete(questionId);
                }
                return newSet;
            });
            Alert.alert('Error', 'Failed to mark question for review. Please try again.');
        }
    };

    const handlePrevious = () => {
        if (currentQuestionIndex > 0 && questions.length > 0) {
            const newIndex = currentQuestionIndex - 1;
            setCurrentQuestionIndex(newIndex);
        }
    };

    const handleNext = async () => {
        if (!attemptId || !lessonId || !currentQuestion) {
            Alert.alert('Error', 'Missing attempt ID or lesson ID');
            return;
        }

        try {
            const questionId = currentQuestion.questionId;
            const hasAnswer = !!selectedAnswers[questionId];

            if (!hasAnswer) {
                setSkippedQuestions((prev) => new Set(prev).add(questionId));
            } else {
                setSkippedQuestions((prev) => {
                    const newSet = new Set(prev);
                    newSet.delete(questionId);
                    return newSet;
                });
            }

            const chosenAnswer = hasAnswer ? [selectedAnswers[questionId]] : [];
            const status = hasAnswer
                ? (markedForReview.has(questionId) ? 'toReview' : 'submitted')
                : (markedForReview.has(questionId) ? 'toReview' : 'notSubmitted');

            await AssessmentService.attemptQuiz({
                page: 'question-submit',
                lessonId: lessonId,
                attemptId: attemptId,
                questionId: questionId,
                chosenAnswer: chosenAnswer,
                status: status,
            });

            if (currentQuestionIndex < questions.length - 1) {
                const newIndex = currentQuestionIndex + 1;
                setCurrentQuestionIndex(newIndex);
            } else {
                setShowSubmitModal(true);
            }
        } catch (err: any) {
            Alert.alert('Error', 'Failed to submit answer. Please try again.');
        }
    };

    const handleSubmitTest = () => {
        setShowSubmitModal(true);
    };

    const handleConfirmSubmit = async () => {
        if (!attemptId || !lessonId) {
            Alert.alert('Error', 'Missing attempt ID or lesson ID');
            setShowSubmitModal(false);
            return;
        }

        try {
            setIsSubmitting(true);

            const qdata = questions.map((q) => {
                const answer = selectedAnswers[q.questionId];
                const isMarked = markedForReview.has(q.questionId);
                return {
                    questionId: q.questionId,
                    chosenAnswer: answer ? [answer] : [],
                    status: (answer
                        ? (isMarked ? 'toReview' : 'submitted')
                        : (isMarked ? 'toReview' : 'notSubmitted')) as 'toReview' | 'submitted' | 'notSubmitted',
                };
            });

            await AssessmentService.attemptQuiz({
                page: 'quiz-submit',
                lessonId: lessonId,
                attemptId: attemptId,
                qdata: qdata,
            });

            setShowSubmitModal(false);
            setIsSubmitting(false);
            navigation.navigate('SurveyCompleted');
        } catch (err: any) {
            setIsSubmitting(false);
            Alert.alert('Error', 'Failed to submit assessment. Please try again.');
        }
    };

    const handleQuestionSelect = (index: number) => {
        if (index >= 0 && index < questions.length) {
            setCurrentQuestionIndex(index);
        }
    };

    if (loading || error || questions.length === 0) {
        return <SurveyQuestionsScreenSkeleton />;
    }

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>

            <ProgressBar
                progress={(currentQuestionIndex + 1) / questions.length * 100}
                sections={sections}
                currentQuestionIndex={currentQuestionIndex}
                onClose={() => {
                    Alert.alert(
                        'Exit Assessment',
                        'Are you sure you want to exit? Your progress will be saved.',
                        [
                            { text: 'Cancel', style: 'cancel' },
                            {
                                text: 'Exit',
                                onPress: () => navigation.goBack(),
                                style: 'destructive',
                            },
                        ]
                    );
                }}
            />

            <ScrollView
                ref={scrollViewRef}
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {currentQuestion && (
                    <QuestionCard
                        questionId={currentQuestion.questionId}
                        questionNumber={currentQuestionIndex + 1}
                        questionText={currentQuestion.questionText}
                        questionType={currentQuestion.questionType}
                        choices={currentQuestion.choices || []}
                        selectedAnswer={selectedAnswers[currentQuestion.questionId]}
                        onAnswerSelect={handleAnswerSelect}
                        isAnswered={!!selectedAnswers[currentQuestion.questionId]}
                        isSkipped={skippedQuestions.has(currentQuestion.questionId)}
                    />
                )}
            </ScrollView>


            <View style={styles.bottomNavigation}>
                <View style={styles.buttonContainer}>
                    <SecondaryButton
                        label="Previous"
                        onPress={handlePrevious}
                        disabled={currentQuestionIndex === 0}
                    />
                </View>
                <View style={styles.buttonContainer}>
                    <PrimaryButton
                        label={currentQuestionIndex === questions.length - 1 ? 'Submit' : 'Next'}
                        onPress={currentQuestionIndex === questions.length - 1 ? handleSubmitTest : handleNext}
                        disabled={!currentQuestion || !selectedAnswers[currentQuestion.questionId]}
                    />
                </View>
            </View>


            <SubmitSurveyConfirmationModal
                visible={showSubmitModal}
                onSubmit={handleConfirmSubmit}
                onBack={() => setShowSubmitModal(false)}
                isSubmitting={isSubmitting}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 100,
    },
    bottomNavigation: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        gap: 16,
        padding: 16,
        backgroundColor: colors.white,
        borderTopWidth: 1,
        borderTopColor: colors.lightGrey,
    },
    buttonContainer: {
        flex: 1,
        minWidth: 140,
    },
});

export default SurveyAssessmentQuestions;
