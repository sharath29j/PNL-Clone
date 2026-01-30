import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, useWindowDimensions, BackHandler, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import RenderHtml from 'react-native-render-html';
import { Flag, Clock } from 'lucide-react-native';

import DownwardArrow from '../../../components/common/DownwardArrow';
import { colors, typography, borderRadius } from '../../../styles/theme';
import UnifiedQuestionTag from '../components/UnifiedQuestionTag';
import AnswerOption from '../components/AnswerOption';
import SubmitTestConfirmationModal from '../components/SubmitTestConfirmationModal';
import InstructionBulletList from '../components/InstructionBulletList'; // Ensure this path is correct
import { AssessmentService } from '../../../api/assessment';
import Storage from '../../../utils/storage';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { AssessmentTestScreenSkeleton } from '../../../components/common/SkeletonLoaders';
import { useAutoSubmit } from '../hooks/useAutoSubmit';
import { useUnifiedTimer } from '../../../hooks/useUnifiedTimer';
import Svg, { Circle, G, Path, Defs, ClipPath } from 'react-native-svg';
import { Modal, TouchableWithoutFeedback } from 'react-native';


// Types
type EngineeringAssessmentTestScreenNavigationProp = StackNavigationProp<RootStackParamList>;
type EngineeringAssessmentTestScreenRouteProp = RouteProp<RootStackParamList, 'EngineeringAssessmentTest'>;

interface Question {
    questionId: string;
    questionText: string;
    passageText?: string;
    questionType?: string;
    type?: string;
    choices?: string[];
    page?: number;
    slot?: number;
    status?: string;
    maxMark?: number;
    category?: string;
}

const describeArc = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
    const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
        const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
        return {
            x: centerX + (radius * Math.cos(angleInRadians)),
            y: centerY + (radius * Math.sin(angleInRadians))
        };
    };

    const start = polarToCartesian(x, y, radius, endAngle);
    const end = polarToCartesian(x, y, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

    return [
        "M", start.x, start.y,
        "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
        "L", x, y,
        "Z"
    ].join(" ");
};

const EngineeringAssessmentTestScreen: React.FC = () => {
    const navigation = useNavigation<EngineeringAssessmentTestScreenNavigationProp>();
    const route = useRoute<EngineeringAssessmentTestScreenRouteProp>();
    const { width } = useWindowDimensions();

    // Route Params
    const { lessonId, moodleCourseId, questionData, attemptId: routeAttemptId, title, duration, sections, html, instructions: instructionItems } = (route.params || {}) as any;
    const finalLessonId = lessonId || moodleCourseId;

    // State
    const [loading, setLoading] = useState(true);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
    const [markedForReview, setMarkedForReview] = useState<Set<string>>(new Set());
    const [visitedStatus, setVisitedStatus] = useState<Set<string>>(new Set());
    const [attemptId, setAttemptId] = useState<string | null>(routeAttemptId || null);


    // Section State
    const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
    const [sectionRanges, setSectionRanges] = useState<{ start: number, end: number, duration: number, cumulativeStart: number }[]>([]);

    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [isMenuExpanded, setIsMenuExpanded] = useState(false); // Default collapsed
    const [showSubmitConfirmation, setShowSubmitConfirmation] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);

    // Smooth Animation for Timer Loader
    const animatedProgressE = useRef(new Animated.Value(0)).current;
    const [displayAngleE, setDisplayAngleE] = useState(0);
    const hasInitializedRefE = useRef(false);

    // Timer Init State
    const [attemptStartTime, setAttemptStartTime] = useState<number>(Date.now());
    const [totalDurationSeconds, setTotalDurationSeconds] = useState(0);

    // Refs
    const scrollViewRef = useRef<ScrollView>(null);

    // Load User ID
    useEffect(() => {
        const loadUser = async () => {
            const id = await Storage.getItem('userId');
            setUserId(id);
        };
        loadUser();

        // Disable Hardware Back Button
        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => true);
        return () => backHandler.remove();
    }, []);

    // Calculate Section Ranges
    useEffect(() => {
        if (questions.length > 0) {
            if (sections && sections.length > 0) {
                let currentStart = 0;
                let cumulativeTime = 0;

                const ranges = sections.map((sec: any) => {
                    const count = parseInt(sec.questions || sec.questionCount || 0) || Math.floor(questions.length / sections.length);
                    const dur = sec.duration ? (typeof sec.duration === 'string' && sec.duration.toLowerCase().includes('hour') ? parseInt(sec.duration) * 3600 : parseInt(sec.duration) * 60) : 900;

                    const range = {
                        start: currentStart,
                        end: currentStart + count - 1,
                        duration: dur,
                        cumulativeStart: cumulativeTime
                    };
                    currentStart += count;
                    cumulativeTime += dur;
                    return range;
                });

                if (ranges.length > 0) {
                    ranges[ranges.length - 1].end = questions.length - 1;
                }
                setSectionRanges(ranges);
            } else {
                setSectionRanges([{
                    start: 0,
                    end: questions.length - 1,
                    duration: totalDurationSeconds || 3600,
                    cumulativeStart: 0
                }]);
            }
        }
    }, [questions.length, sections, totalDurationSeconds]);

    // Initial Resume Logic
    useEffect(() => {
        if (sectionRanges.length > 0 && attemptStartTime) {
            const now = Date.now();
            const elapsedSec = (now - attemptStartTime) / 1000;

            let foundIdx = 0;
            for (let i = 0; i < sectionRanges.length; i++) {
                const range = sectionRanges[i];
                if (elapsedSec < range.cumulativeStart + range.duration) {
                    foundIdx = i;
                    break;
                }
                if (i === sectionRanges.length - 1) foundIdx = i;
            }

            if (foundIdx !== currentSectionIndex) {
                setCurrentSectionIndex(foundIdx);
                // Only force jump question if completely out of bounds
                if (currentQuestionIndex < sectionRanges[foundIdx].start || currentQuestionIndex > sectionRanges[foundIdx].end) {
                    setCurrentQuestionIndex(sectionRanges[foundIdx].start);
                }
            }
        }
    }, [sectionRanges, attemptStartTime]);

    // Derived Timer Props
    const currentSectionRange = sectionRanges[currentSectionIndex];
    const virtualStartTime = attemptStartTime + ((currentSectionRange?.cumulativeStart || 0) * 1000);
    const sectionDuration = currentSectionRange?.duration || totalDurationSeconds || 3600;

    // Callbacks
    const handleNextSection = useCallback(() => {
        if (currentSectionIndex < sectionRanges.length - 1) {
            setCurrentSectionIndex(prev => prev + 1);
            setCurrentQuestionIndex(sectionRanges[currentSectionIndex + 1].start);
        } else {
            handleSubmitTest(true);
        }
    }, [currentSectionIndex, sectionRanges]);

    const performSubmit = useCallback(async () => {
        if (isSubmitting) return;
        await handleConfirmSubmit();
    }, [isSubmitting]);

    // --- UNIFIED TIMER HOOK ---
    const { secondsRemaining, timeFormatted, progress: timerProgress } = useUnifiedTimer({
        attemptStartTime: virtualStartTime,
        durationSeconds: sectionDuration,
        onTimeExpire: performSubmit
    });

    useEffect(() => {
        if (timerProgress > 0 && !hasInitializedRefE.current) {
            animatedProgressE.setValue(timerProgress);
            hasInitializedRefE.current = true;
        }

        Animated.timing(animatedProgressE, {
            toValue: timerProgress || 0,
            duration: 1000,
            easing: Easing.linear,
            useNativeDriver: false,
        }).start();

        const listenerId = animatedProgressE.addListener(({ value }: { value: number }) => {
            setDisplayAngleE(value * 360);
        });

        return () => animatedProgressE.removeListener(listenerId);
    }, [timerProgress]);

    useAutoSubmit({
        submitFunction: performSubmit,
        isEnabled: !loading && !isSubmitting && secondsRemaining > 0 && !!attemptId,
        attemptId: attemptId || undefined
    });

    // Fetch Questions
    useEffect(() => {
        const fetchQuestions = async () => {
            if (!finalLessonId) {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                let processedQuestions: Question[] = [];
                let durationSec = 0;

                const processRawQuestions = (rawQuestions: any[]) => {
                    return rawQuestions.map((q: any) => {
                        if (q.chosenAnswer && q.chosenAnswer.length > 0) {
                            const chosenVal = q.chosenAnswer[0];
                            let answerKey = String(chosenVal);
                            if (q.choices && Array.isArray(q.choices)) {
                                const idx = q.choices.findIndex((c: string) => c === chosenVal || String(c) === String(chosenVal));
                                if (idx >= 0) answerKey = String(idx + 1);
                                else {
                                    const p = parseInt(chosenVal);
                                    if (!isNaN(p)) answerKey = String(p);
                                }
                            }
                            setSelectedAnswers(prev => ({ ...prev, [q.questionId]: answerKey }));
                        }

                        if (q.status === 'toReview' || q.status === 'review') {
                            setMarkedForReview(prev => new Set(prev).add(q.questionId));
                        }

                        const rawText = q.questionText || q.text || q.question || '';
                        const passage = q.intro || q.passage || '';
                        let choices: string[] = [];
                        if (Array.isArray(q.choices)) choices = q.choices;
                        else if (Array.isArray(q.options)) choices = q.options.map((o: any) => typeof o === 'string' ? o : o.text);

                        return {
                            questionId: q.questionId || q.id || `q-${Math.random()}`,
                            questionText: rawText,
                            passageText: passage,
                            questionType: q.questionType || 'multiple-choice',
                            choices,
                            page: q.page || 1,
                            slot: q.slot || 0,
                            category: q.category || (passage ? "PASSAGE SINGLE CHOICE QUESTION" : "SINGLE CHOICE QUESTION")
                        };
                    });
                };

                // (Keeping existing fetching logic which handles questionData vs API)
                if (questionData) {
                    let allRaw: any[] = [];
                    if (Array.isArray(questionData)) allRaw = questionData;
                    else if (typeof questionData === 'object') {
                        Object.values(questionData).forEach((v: any) => {
                            if (Array.isArray(v)) allRaw = [...allRaw, ...v];
                        });
                    }
                    processedQuestions = processRawQuestions(allRaw);

                    if (duration) {
                        const dStr = String(duration).trim().toLowerCase();
                        const val = parseInt(dStr);
                        if (!isNaN(val)) {
                            if (dStr.includes('hour') || dStr.includes('hr')) durationSec = val * 3600;
                            else durationSec = val * 60;
                        }
                    }
                } else {
                    const response = await AssessmentService.getSurveyQuestions(finalLessonId);
                    if (response.attemptId) setAttemptId(response.attemptId);
                    if (response.questionData) {
                        processedQuestions = processRawQuestions(response.questionData);
                    }
                    const apiTime = response.timeLimit || response.timelimit || response.duration;
                    if (apiTime) {
                        const dStr = String(apiTime).trim().toLowerCase();
                        const val = parseInt(dStr);
                        if (!isNaN(val)) {
                            if (dStr.includes('hour') || dStr.includes('hr')) durationSec = val * 3600;
                            else durationSec = val * 60;
                        }
                    }
                }

                processedQuestions.sort((a, b) => (a.page || 0) - (b.page || 0) || (a.slot || 0) - (b.slot || 0));

                if (processedQuestions.length === 0) {
                    Alert.alert('Error', 'No questions available for this assessment.');
                }

                setQuestions(processedQuestions);
                setTotalDurationSeconds(durationSec || 3600);
                const params = route.params as any;
                const backendStart = params?.startTime || params?.timestart || (Date.now());
                setAttemptStartTime(Number(backendStart));
                setLoading(false);

            } catch (err: any) {
                Alert.alert('Error', err?.message || 'Failed to load test.');
                setLoading(false);
            }
        };

        fetchQuestions();
    }, [finalLessonId, questionData, duration]);

    // Scroll to top
    useEffect(() => {
        if (questions.length > 0) {
            scrollViewRef.current?.scrollTo({ y: 0, animated: true });
        }
    }, [currentQuestionIndex]);

    const currentQuestion = questions[currentQuestionIndex];
    const hasPassage = !!currentQuestion?.passageText;

    // Memoized Styles for RenderHtml to prevent costly tree rerenders on animation frames
    const passageBaseStyle = useMemo(() => ({
        ...typography.p3Regular,
        color: colors.textGrey,
        lineHeight: 22
    }), []);

    const questionBaseStyle = useMemo(() => ({
        ...typography.p4SemiBold,
        fontSize: 16,
        color: colors.primaryDarkBlue,
        lineHeight: 24
    }), []);

    const questionTagsStyles = useMemo(() => ({
        p: { marginTop: 0, marginBottom: 0 }
    }), []);

    const passageSource = useMemo(() => ({
        html: currentQuestion?.passageText || ''
    }), [currentQuestion?.passageText]);

    const questionSource = useMemo(() => ({
        html: currentQuestion?.questionText || ''
    }), [currentQuestion?.questionText]);

    // Visited
    useEffect(() => {
        if (currentQuestion?.questionId) {
            setVisitedStatus(prev => new Set(prev).add(currentQuestion.questionId));
        }
    }, [currentQuestion?.questionId]);

    // Bounds
    const sectionStart = sectionRanges[currentSectionIndex]?.start || 0;
    // For engineering, usually just show ALL questions in palette if sections aren't strict per-page
    // But aligning with logic: default to full range if no sections
    const sectionEnd = sectionRanges[currentSectionIndex]?.end || (questions.length - 1);

    const isFirst = currentQuestionIndex === sectionStart;
    const isLastInfo = currentQuestionIndex === sectionEnd;
    const isLastSection = currentSectionIndex === sectionRanges.length - 1;
    const isAnswerSelected = !!selectedAnswers[currentQuestion?.questionId || ''];

    // Handlers
    const handleAnswerSelect = useCallback((optionNumber: string) => {
        if (!currentQuestion) return;
        const qId = currentQuestion.questionId;
        setSelectedAnswers(prev => {
            if (prev[qId] === optionNumber) {
                const n = { ...prev };
                delete n[qId];
                return n;
            }
            return { ...prev, [qId]: optionNumber };
        });
    }, [currentQuestion?.questionId]);

    const handleMarkForReview = async () => {
        if (!currentQuestion || !attemptId || !finalLessonId) return;
        const qId = currentQuestion.questionId;
        const isMarked = markedForReview.has(qId);
        const hasAns = !!selectedAnswers[qId];

        setMarkedForReview(prev => {
            const n = new Set(prev);
            if (isMarked) n.delete(qId);
            else n.add(qId);
            return n;
        });

        // Async save status (fire and forget)
        try {
            const chosen = hasAns ? [selectedAnswers[qId]] : [];
            const status = !isMarked ? 'toReview' : (hasAns ? 'submitted' : 'notSubmitted');
            await AssessmentService.attemptQuiz({
                page: 'question-submit',
                lessonId: finalLessonId ?? undefined,
                attemptId: attemptId ?? undefined,
                questionId: qId,
                chosenAnswer: chosen,
                status
            });
        } catch (err) { }
    };

    const handleNext = async () => {
        if (!currentQuestion) return;

        const qId = currentQuestion.questionId;
        const hasAns = !!selectedAnswers[qId];
        const isMarked = markedForReview.has(qId);

        if (!hasAns && !isMarked) {
            Alert.alert('Selection Required', 'Please answer or mark for review to continue');
            return;
        }

        try {
            // Save current question
            const chosen = hasAns ? [selectedAnswers[qId]] : [];
            const status = isMarked ? 'toReview' : 'submitted';

            await AssessmentService.attemptQuiz({
                page: 'question-submit',
                lessonId: finalLessonId ?? undefined,
                attemptId: attemptId ?? undefined,
                questionId: qId,
                chosenAnswer: chosen,
                status
            });

            if (isLastInfo) {
                if (isLastSection) {
                    handleSubmitTest();
                } else {
                    handleNextSection();
                }
            } else {
                setCurrentQuestionIndex(prev => prev + 1);
            }
        } catch (err) {
            Alert.alert('Error', 'Failed to save answer.');
        }
    };

    const handlePrevious = () => {
        if (!isFirst) setCurrentQuestionIndex(prev => prev - 1);
    };

    const handleSubmitTest = (force = false) => {
        if (force) handleConfirmSubmit();
        else setShowSubmitConfirmation(true);
    };

    const handleConfirmSubmit = async () => {
        setShowSubmitConfirmation(false);
        if (isSubmitting) return;
        setIsSubmitting(true);

        try {
            const qdata = questions.map(q => {
                const ans = selectedAnswers[q.questionId];
                const mark = markedForReview.has(q.questionId);
                return {
                    questionId: q.questionId,
                    chosenAnswer: ans ? [ans] : [],
                    status: (ans ? (mark ? 'toReview' : 'submitted') : (mark ? 'toReview' : 'notSubmitted')) as any
                };
            });

            const response = await AssessmentService.attemptQuiz({
                page: 'quiz-submit',
                lessonId: finalLessonId ?? undefined,
                attemptId: attemptId ?? undefined,
                userId: userId ?? undefined,
                qdata
            });

            const finalData = response?.final || {};
            const questionsData = response?.questions || {};
            const overallData = questionsData?.overall || {};

            const isPass = finalData?.pass || response?.pass || finalData?.quizStatus?.toLowerCase().includes('cleared');
            const scoredMarks = overallData?.scoredMarks || 0;
            const totalMarks = overallData?.totalMarks || 100;
            const finalScorePercentage = overallData?.scaledScore || finalData?.rawScore || Math.round((scoredMarks / totalMarks) * 100);

            const timeDisplay = finalData?.timeTaken || '00m 00s';
            let correctCount = overallData?.correct || overallData?.right;
            if (correctCount === undefined) correctCount = scoredMarks;

            if (isPass) {
                navigation.navigate('AssessmentClearedSuccess', {
                    lessonId: finalLessonId,
                    moodleCourseId: finalLessonId,
                    quizReportData: response,
                    finalResult: 'Pass',
                    finalScore: finalScorePercentage,
                    correctAnswers: finalData?.correctAnswers,
                    timeTaken: timeDisplay,
                });
            } else {
                navigation.navigate('AssessmentFailed', {
                    lessonId: finalLessonId,
                    moodleCourseId: finalLessonId,
                    quizReportData: response,
                    finalResult: 'Fail',
                    finalScore: finalScorePercentage,
                    correctAnswers: finalData?.correctAnswers,
                    timeTaken: timeDisplay,
                    failMessage: finalData?.failReason || finalData?.message || 'Assessment Failed',
                    cooldownDays: finalData?.cooldownDays || 60,
                    minimumScore: finalData?.minimumScore || 50,
                });
            }
        } catch (err: any) {
            Alert.alert('Error', 'Failed to submit test.');
            setIsSubmitting(false);
        }
    };
    // Memoized Answer Options to follow Rules of Hooks
    const renderedOptions = useMemo(() => {
        if (!currentQuestion) return null;
        return currentQuestion.choices?.map((choice, idx) => (
            <AnswerOption
                key={idx}
                optionText={choice}
                optionNumber={String(idx + 1)}
                isSelected={selectedAnswers[currentQuestion.questionId] === String(idx + 1)}
                onPress={() => handleAnswerSelect(String(idx + 1))}
            />
        ));
    }, [currentQuestion, selectedAnswers[currentQuestion?.questionId || ''], handleAnswerSelect]);

    if (loading) {
        return <AssessmentTestScreenSkeleton />;
    }

    if (!currentQuestion) return null; // Safe guard

    // --- RENDER ---
    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            {/* Top Navigation & Timer */}
            <View style={styles.topNavigation}>
                <View style={[styles.topNavigationContent, !isMenuExpanded && styles.topNavigationCollapsed]}>
                    <View style={styles.headerTopRow}>
                        <View style={styles.timerContainer}>
                            <View style={styles.clockIconContainer}>
                                <Svg width={40} height={40} viewBox="0 0 32 32">
                                    <Defs>
                                        <ClipPath id="timerClipE">
                                            <Path d={describeArc(16, 16, 20, 0, displayAngleE)} />
                                        </ClipPath>
                                    </Defs>

                                    {/* Ellipse 452 (Track) */}
                                    <Path
                                        d="M16 0C24.8366 0 32 7.16344 32 16C32 24.8366 24.8366 32 16 32C7.16344 32 0 24.8366 0 16C0 7.16344 7.16344 0 16 0ZM16 29.5088C23.4607 29.5088 29.5088 23.4607 29.5088 16C29.5088 8.53927 23.4607 2.49116 16 2.49116C8.53927 2.49116 2.49116 8.53928 2.49116 16C2.49116 23.4607 8.53928 29.5088 16 29.5088Z"
                                        fill={colors.tableHeaderBlue}
                                    />

                                    {/* Ellipse 451 (Progress) wrapped in ClipPath */}
                                    <G clipPath="url(#timerClipE)">
                                        <Path
                                            d="M15.158 1.19871C15.158 0.510791 15.7165 -0.0519188 16.4023 0.00158044C18.9535 0.200584 21.4263 1.00929 23.6094 2.36735C26.1459 3.94528 28.1901 6.20181 29.5104 8.88148C30.8307 11.5611 31.3744 14.5569 31.0801 17.5297C30.7857 20.5024 29.665 23.3334 27.8449 25.7021C26.0247 28.0708 23.5777 29.8826 20.781 30.9325C17.9843 31.9823 14.9495 32.2283 12.0202 31.6424C9.09093 31.0566 6.38416 29.6624 4.20633 27.6177C2.33195 25.8579 0.913816 23.6767 0.0646422 21.2627C-0.16364 20.6138 0.236283 19.9292 0.901005 19.7521C1.56573 19.575 2.24273 19.9729 2.4803 20.6185C3.20362 22.5841 4.3763 24.3602 5.91147 25.8015C7.75022 27.5279 10.0355 28.705 12.5087 29.1996C14.9819 29.6943 17.5442 29.4866 19.9055 28.6002C22.2668 27.7139 24.3328 26.1841 25.8695 24.1842C27.4063 22.1843 28.3525 19.7941 28.6011 17.2842C28.8496 14.7743 28.3905 12.245 27.2757 9.98252C26.161 7.72007 24.4351 5.81488 22.2935 4.48263C20.5055 3.37033 18.4873 2.69451 16.4018 2.50167C15.7168 2.43833 15.158 1.88662 15.158 1.19871Z"
                                            fill={colors.primaryBlue}
                                        />
                                    </G>

                                    {/* timer.svg icon in the center */}
                                    <G transform="scale(0.8) translate(4 4)">
                                        {/* Outer Circle of timer.svg */}
                                        <Path fill-rule="evenodd" clip-rule="evenodd" d="M16.0013 4.71925C9.7704 4.71925 4.71925 9.7704 4.71925 16.0013C4.71925 22.2322 9.7704 27.2834 16.0013 27.2834C22.2322 27.2834 27.2834 22.2322 27.2834 16.0013C27.2834 9.7704 22.2322 4.71925 16.0013 4.71925ZM2.66797 16.0013C2.66797 8.63751 8.63751 2.66797 16.0013 2.66797C23.3651 2.66797 29.3346 8.63751 29.3346 16.0013C29.3346 23.3334 23.3651 29.3346 16.0013 29.3346C8.63751 29.3346 2.66797 23.3334 2.66797 16.0013Z" fill={colors.primaryBlue} />
                                        {/* Hands of timer.svg */}
                                        <Path fill-rule="evenodd" clip-rule="evenodd" d="M14.635 9.5C15.2015 9.5 15.6607 9.9592 15.6607 10.5256V16.3376H21.4726C22.0391 16.3376 22.4983 16.7968 22.4983 17.3632C22.4983 17.9297 22.0391 18.3889 21.4726 18.3889H14.635C14.0686 18.3889 13.6094 17.9297 13.6094 17.3632V10.5256C13.6094 9.9592 14.0686 9.5 14.635 9.5Z" fill={colors.primaryBlue} />
                                    </G>
                                </Svg>
                            </View>
                            <View style={styles.timerTextContainer}>
                                <Text style={styles.timerText}>{timeFormatted}</Text>
                                <Text style={styles.timerLabel}>Time Remaining For {title || 'Assessment'}</Text>
                            </View>
                        </View>


                    </View>

                    {isMenuExpanded && (
                        <View style={styles.expandedContent}>
                            <View style={styles.assessmentInfoContainer}>
                                <Text style={styles.assessmentLabel}>ENGINEERING ASSESSMENT</Text>
                                <Text style={styles.assessmentTitle}>
                                    Part {currentSectionIndex + 1} of {sectionRanges.length}: {title || 'Engineering Assessment'}
                                </Text>
                            </View>

                            {/* Instructions Section */}
                            {(html || (instructionItems && instructionItems.length > 0)) && (
                                <View style={styles.instructionsContainer}>
                                    <Text style={[styles.sectionHeader, { marginBottom: 8 }]}>Instructions</Text>
                                    <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled={true}>
                                        {html ? (
                                            <RenderHtml
                                                contentWidth={width - 48}
                                                source={{ html }}
                                                baseStyle={{ ...typography.p3Regular, color: colors.primaryDarkBlue }}
                                            />
                                        ) : null}

                                        {instructionItems && instructionItems.length > 0 && (
                                            <View style={{ marginTop: html ? 12 : 0 }}>
                                                <InstructionBulletList items={instructionItems} />
                                            </View>
                                        )}
                                    </ScrollView>
                                </View>
                            )}

                            {/* GRID PALETTE */}
                            <View style={styles.sectionGroup}>
                                {/* <Text style={styles.sectionHeader}>QUESTIONS</Text> */}
                                <ScrollView
                                    style={styles.sectionGridScrollContainer}
                                    showsVerticalScrollIndicator={true}
                                    nestedScrollEnabled={true}
                                >
                                    <View style={styles.sectionGrid}>
                                        {questions.slice(sectionStart, sectionEnd + 1).map((q, idx) => {
                                            const actualIdx = sectionStart + idx;
                                            return (
                                                <TouchableOpacity
                                                    key={q.questionId}
                                                    onPress={() => setCurrentQuestionIndex(actualIdx)}
                                                >
                                                    <UnifiedQuestionTag
                                                        index={actualIdx}
                                                        questionNo={String(idx + 1)}
                                                        visited={visitedStatus.has(q.questionId)}
                                                        answered={!!selectedAnswers[q.questionId]}
                                                        markedForReview={markedForReview.has(q.questionId)}
                                                        isCurrent={actualIdx === currentQuestionIndex}
                                                        size={36} // Square as per STEM design
                                                    />
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </View>
                                </ScrollView>
                            </View>

                            <TouchableOpacity style={styles.headerSubmitButton} onPress={() => handleSubmitTest()}>
                                <Text style={styles.headerSubmitButtonText}>Submit Test</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {/* Tab Menu Toggle */}
                <TouchableOpacity
                    style={styles.menuToggle}
                    onPress={() => setIsMenuExpanded(!isMenuExpanded)}
                    activeOpacity={0.9}
                >
                    <View style={[styles.menuToggleTab, isMenuExpanded && styles.chevronRotated]}>
                        <DownwardArrow size={24} />
                    </View>
                </TouchableOpacity>
            </View>

            {/* Question Content */}
            <ScrollView
                ref={scrollViewRef}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {currentQuestion && (
                    <>
                        {hasPassage && (
                            <View style={styles.passageSection}>
                                <Text style={styles.passageInstruction}>Read the passage below:</Text>
                                <RenderHtml
                                    contentWidth={width - 48}
                                    source={passageSource}
                                    baseStyle={passageBaseStyle}
                                />
                            </View>
                        )}
                        <View style={[styles.questionSection, !hasPassage && styles.questionSectionNoPassage]}>
                            <View style={styles.questionHeader}>
                                <Text style={styles.questionCategory}>{currentQuestion.category}</Text>
                                <View style={{ flexDirection: 'row', gap: 4 }}>
                                    {/* <Text style={styles.questionText}>{currentQuestionIndex + 1}.</Text> */}
                                    {/* Question Text Render */}
                                    <View style={{ flex: 1 }}>
                                        <RenderHtml
                                            contentWidth={width - 32}
                                            source={questionSource}
                                            baseStyle={questionBaseStyle}
                                            tagsStyles={questionTagsStyles}
                                        />
                                    </View>
                                </View>
                            </View>

                            <View style={styles.answerOptions}>
                                {renderedOptions}
                            </View>
                        </View>
                    </>
                )}
            </ScrollView>

            <View style={styles.bottomNavigation}>
                <TouchableOpacity
                    style={styles.markForReviewButton}
                    onPress={handleMarkForReview}
                    activeOpacity={0.7}
                >
                    <Flag
                        size={20}
                        color={colors.primaryBlue}
                        fill={markedForReview.has(currentQuestion?.questionId || '') ? colors.primaryBlue : 'transparent'}
                    />
                    <Text style={styles.markForReviewText}>Mark For Review</Text>
                </TouchableOpacity>

                <View style={styles.navButtons}>
                    <TouchableOpacity
                        style={[
                            styles.previousButton,
                            isFirst && { borderColor: colors.lightGrey, opacity: 0.5 }
                        ]}
                        onPress={handlePrevious}
                        disabled={isFirst}
                    >
                        <Text style={[
                            styles.previousButtonText,
                            isFirst && { color: colors.textGrey }
                        ]}>Previous</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.nextButton,
                            !isAnswerSelected && { opacity: 0.5 }
                        ]}
                        onPress={handleNext}
                        activeOpacity={0.8}
                        disabled={!isAnswerSelected}
                    >
                        <Text style={styles.nextButtonText}>
                            {isLastInfo && isLastSection ? 'Submit' : (isLastInfo ? 'Next Section' : 'Next')}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>

            <SubmitTestConfirmationModal
                visible={showSubmitConfirmation}
                unansweredCount={questions.filter(q => !selectedAnswers[q.questionId]).length}
                reviewMarkedCount={markedForReview.size}
                onConfirm={handleConfirmSubmit}
                onCancel={() => setShowSubmitConfirmation(false)}
                isSubmitting={isSubmitting}
            />


        </SafeAreaView>
    );
};

// Matched Styles from StemAssessmentTestScreen
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    topNavigation: {
        backgroundColor: colors.white,
        alignItems: 'center',
        zIndex: 10,
    },
    topNavigationContent: {
        width: '100%',
        backgroundColor: colors.white,
        borderBottomWidth: 1,
        borderBottomColor: colors.lightGrey,
        paddingHorizontal: 16,
        paddingTop: 8,
    },
    topNavigationCollapsed: {
        paddingBottom: 16
    },
    headerTopRow: {
        marginBottom: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    timerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    infoButton: {
        padding: 8,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
    },
    modalContent: {
        width: '100%',
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: 24,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 8,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    modalTitle: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
    },
    modalScroll: {
        paddingBottom: 20,
    },
    noInstructionsText: {
        ...typography.p3Regular,
        color: colors.textGrey,
        textAlign: 'center',
        marginTop: 20,
    },
    clockIconContainer: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    innerClockIcon: {
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
    },
    timerTextContainer: {
        gap: 0,
    },
    timerText: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
    },
    timerLabel: {
        ...typography.s1Regular,
        color: colors.textGrey,
    },

    // Toggle Tab
    menuToggle: {
        alignItems: 'center',
        justifyContent: 'flex-start',
        marginTop: -1,
        zIndex: 20,
    },
    menuToggleTab: {
        width: 80,
        height: 32,
        borderBottomLeftRadius: 40,
        borderBottomRightRadius: 40,
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        borderTopWidth: 0,
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: 4,
    },
    chevronRotated: {
        transform: [{ rotate: '180deg' }],
    },

    // Expanded Menu
    expandedContent: {
        width: '100%',
        paddingTop: 16,
        paddingBottom: 24,
        gap: 20,
        borderTopWidth: 1,
        borderColor: colors.lightGrey,
        marginTop: 16,
    },
    assessmentInfoContainer: {
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 4,
    },
    instructionsContainer: {
        marginTop: 8,
        padding: 16,
        backgroundColor: colors.mainBgGrey,
        borderRadius: 8,
        width: '100%',
    },
    assessmentLabel: {
        ...typography.s1Regular,
        color: colors.textGrey,
    },
    assessmentTitle: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
    },
    sectionGroup: {
        width: '100%',
        gap: 8,
    },
    sectionHeader: {
        ...typography.s1Regular,
        color: colors.textGrey,
        textTransform: 'uppercase',
    },
    sectionGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        width: '100%',
        paddingBottom: 4, // Sligh padding to avoid clipping last row shadow/border
    },
    sectionGridScrollContainer: {
        maxHeight: 200, // Show approx 4 rows
        width: '100%',
    },
    sectionGridScroll: {
        flexDirection: 'row',
        gap: 12,
        paddingRight: 16, // Padding for last item visibility
    },
    headerSubmitButton: {
        borderWidth: 1,
        borderColor: colors.primaryBlue,
        borderRadius: borderRadius.input,
        paddingHorizontal: 24,
        paddingVertical: 12,
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
    },
    headerSubmitButtonText: {
        ...typography.p4SemiBold,
        color: colors.primaryBlue,
    },

    // Content
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 16,
        paddingTop: 24,
        paddingBottom: 20,
        gap: 40,
    },
    passageSection: {
        backgroundColor: colors.mainBgGrey,
        borderRadius: 12,
        paddingHorizontal: 20,
        paddingVertical: 24,
        gap: 16,
    },
    passageInstruction: {
        ...typography.p4SemiBold,
        color: colors.primaryDarkBlue,
    },
    // passageText: { ... }, Using RenderHtml base style

    questionSection: {
        gap: 24,
    },
    questionSectionNoPassage: {
        gap: 24, // Consistent spacing
    },
    questionHeader: {
        gap: 4,
    },
    questionCategory: {
        ...typography.s1Regular,
        color: colors.textGrey,
        textTransform: 'uppercase',
    },
    // questionText: { ... }, Using RenderHtml

    // Bottom Navigation
    bottomNavigation: {
        borderTopWidth: 1,
        borderTopColor: colors.lightGrey,
        backgroundColor: colors.white,
        paddingHorizontal: 16,
        paddingVertical: 16,
        gap: 20,
    },
    markForReviewButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        alignSelf: 'flex-start',
    },
    markForReviewText: {
        ...typography.s2SemiBold, // 14px?
        fontSize: 14,
        color: colors.primaryBlue,
    },
    navButtons: {
        flexDirection: 'row',
        gap: 12,
        justifyContent: 'space-between',
    },
    previousButton: {
        flex: 1,
        paddingVertical: 12,
        borderWidth: 1,
        borderColor: colors.primaryBlue, // Blue Border
        borderRadius: borderRadius.input,
        alignItems: 'center',
    },
    previousButtonText: {
        ...typography.p4SemiBold,
        color: colors.primaryBlue, // Blue Text
    },
    nextButton: {
        flex: 1,
        paddingVertical: 12,
        backgroundColor: colors.primaryBlue,
        borderRadius: borderRadius.input,
        alignItems: 'center',
    },
    nextButtonText: {
        ...typography.p4SemiBold,
        color: colors.white,
    },

    answerOptions: {
        gap: 16,
    },
});

export default EngineeringAssessmentTestScreen;
