import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Platform,
    UIManager,
    LayoutAnimation,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Bookmark, Clock, ChevronDown, ChevronUp, X } from 'lucide-react-native';
import DownwardArrow from '../../../components/common/DownwardArrow';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { colors, typography, borderRadius } from '../../../styles/theme';
import { AssessmentService } from '../../../api/assessment';
import TimerProgress from '../../assessments/components/TimerProgress';
import UnifiedQuestionTag, { QuestionTagState } from '../../assessments/components/UnifiedQuestionTag';
import AnswerOption from '../../assessments/components/AnswerOption';
import ExplanationAnswerOption, { AnswerOptionState } from '../../assessments/components/ExplanationAnswerOption';
import AnswerExplanationWidget, { ExplanationType } from '../../assessments/components/AnswerExplanationWidget';
import ExplanationSection from '../../assessments/components/ExplanationSection';
import { useGlobalTimerEngine } from '../../assessments/hooks/useGlobalTimerEngine';

type NavigationProp = StackNavigationProp<RootStackParamList, 'AutomotiveTest'>;

// Question tag states as defined in Figma
// QuestionTagState imported from UnifiedQuestionTag

// Question state tracking - internal representation
interface QuestionState {
    visited: boolean;
    answered: boolean;
    selectedOption: string | null;
    markedForReview: boolean;
    skipped: boolean; // Track if question was skipped (navigated away without answering)
}

interface Question {
    id: number; // Internal numeric ID (1, 2, 3...)
    backendId: string; // Real backend ID (e.g. "hvuv3pzcgk4mr4ilusiwotm2")
    type: string;
    text: string;
    options: { text: string; number: string }[];
    correctAnswer: string;
    explanation: string;
    initialAnswer?: string; // For Resume/ViewOnly
}

// Sample questions for the automotive test
// Questions are loaded dynamically from route params.

const TOTAL_TIME_SECONDS = 2 * 60 * 60; // 2 hours in seconds

// Initialize question states - all unvisited initially
// Helper to initialize states from a questions array
// Initialize states from questions, respecting initial answers (Resume)
const initializeQuestionStates = (questions: Question[]): Map<number, QuestionState> => {
    const states = new Map<number, QuestionState>();
    questions.forEach((q) => {
        states.set(q.id, {
            visited: !!q.initialAnswer, // If answered, assume visited
            answered: !!q.initialAnswer,
            selectedOption: q.initialAnswer || null,
            markedForReview: false,
            skipped: false,
        });
    });
    return states;
};

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

/**
 * AutomotiveTestScreen
 * Production-grade quiz/assessment screen with proper state management
 * Based on Figma design node-id=7381-70007
 *
 * Question States (from Figma):
 * - Unanswered: White bg, grey border (#e2ebf3), grey text (#696a6f)
 * - Selected: White bg, blue border 2px (#0b6aea), blue text (#0b6aea)
 * - Answered: Blue bg (#0b6aea), white text
 * - Review Unanswered: Orange bg (#f18522), white text
 * - Review Answered: Orange bg (#f18522), white text with blue indicator
 */
const AutomotiveTestScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();

    // Get params
    const route = (useRoute && useRoute()) as any; // Safe cast if useRoute imported
    const { questionData, duration, graded, lessonId, courseId, attemptId, viewOnly, lessonType } = route?.params || {};

    // Robust Graded Check (Fix 11) - Handle missing flags by checking lessonType
    const isNonGraded = graded === false || lessonType === 'nongraded' || lessonType === 'quiz';

    // Attempt Safety (Fix 9)
    useEffect(() => {
        if (!attemptId && !viewOnly) {
            Alert.alert("Error", "Invalid attempt session. Please restart.");
            navigation.goBack();
        }
    }, [attemptId, viewOnly]);

    const [questions, setQuestions] = useState<Question[]>([]);

    // Feedback state for Non-Graded mode (Immediate feedback)
    const [feedbackState, setFeedbackState] = useState<Map<number, { isCorrect: boolean; explanation: string; reason?: string; correctOption?: string }>>(new Map());

    // Menu expansion state - Default to closed for non-graded
    const [isMenuExpanded, setIsMenuExpanded] = useState(graded !== false);

    // Current question index (0-based)
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

    // Question states map - tracks all question states
    const [questionStates, setQuestionStates] = useState<Map<number, QuestionState>>(new Map());

    // Timer hook integration
    // Timer hook integration
    const durationParam = duration;
    const parsedDuration = useMemo(() => {
        // User confirmed API sends Seconds. Use directly.
        // Fallback to string parsing only if necessary.
        let val = Number(durationParam);

        if (isNaN(val) || val <= 0) {
            // Legacy/String handling fallback
            if (typeof durationParam === 'string') {
                const d = durationParam.toLowerCase().trim();
                if (d.includes(':')) {
                    const parts = d.split(':').map(Number);
                    if (parts.length === 3) val = parts[0] * 3600 + parts[1] * 60 + parts[2];
                    else if (parts.length === 2) val = parts[0] * 60 + parts[1];
                } else if (d.includes('m')) {
                    // Handle "30 mins", "30m", "30 minutes"
                    val = (parseInt(d, 10) || 0) * 60;
                } else {
                    val = parseInt(d, 10) || 0;
                }
            } else {
                val = 2 * 60 * 60; // Default 2 hours if missing
            }
        }
        return val;
    }, [durationParam]);

    const { timeRemaining, isExpired, formattedTime } = useGlobalTimerEngine({
        totalDuration: parsedDuration,
        // Ensure serverStartTime is a NUMBER (Epoch ms). API/Route might send ISO String.
        serverStartTime: route.params?.startedAt ? new Date(route.params.startedAt).getTime() : undefined,
        onTimeout: () => {
            // Handled via effect
        }
    });

    // ... (rest of code)

    // ... inside return ...
    <View style={styles.timerTextContainer}>
        <Text style={styles.timerValue}>{formattedTime}</Text>
        <Text style={styles.timerSubText}>TIME REMAINING: PART 1</Text>
    </View>

    // Track start time for calculating time taken (Legacy ref used for score, sync with hook logic?)
    // Hook handles countdown. "Time Taken" = Total - Remaining.
    const timeTakenSeconds = parsedDuration - timeRemaining;

    // Track if test is submitted
    const isSubmittedRef = useRef(false);

    // Track if test is finished (submitted) - used to show correct/incorrect states
    const [isTestFinished, setIsTestFinished] = useState(false);

    // Auto-submit on expiration
    useEffect(() => {
        if (isExpired && !isSubmittedRef.current) {
            handleSubmitTest();
        }
    }, [isExpired]);

    // Current question's temporary answer (before navigation)
    const [currentAnswer, setCurrentAnswer] = useState<string | null>(null);

    // Initialize Questions from Params or Fetch if missing IDs
    useEffect(() => {
        const initializeQuestions = async () => {
            let parsedQuestions: any[] = [];
            let needsFetch = false;

            // Handle array directly or object
            if (questionData) {
                if (Array.isArray(questionData)) {
                    parsedQuestions = questionData;
                } else if (typeof questionData === 'object') {
                    Object.keys(questionData).forEach(section => {
                        if (Array.isArray(questionData[section])) {
                            parsedQuestions = [...parsedQuestions, ...questionData[section]];
                        }
                    });
                }
            }

            // Check if we have valid backend IDs. 'start' endpoint often returns items without 'questionId'.
            // If missing, we MUST fetch from /contents/questions.
            // Check if we have valid backend IDs. 'start' endpoint often returns items without 'questionId'.
            // If missing, we MUST fetch from /contents/questions.
            if (parsedQuestions.length > 0) {
                // Check if we have valid backend IDs AND valid text.
                // Replaced strict length check with existence check to avoid false positives.
                const hasIds = parsedQuestions.every(q => q.questionId || q.backendId || q.id || q._id);
                const hasText = parsedQuestions.every(q => (q.text && String(q.text).length > 0) || (q.questionText && String(q.questionText).length > 0) || (q.question && String(q.question).length > 0) || (q.question_text && String(q.question_text).length > 0) || (q.name && String(q.name).length > 0));

                if (!hasIds || !hasText) {
                    needsFetch = true;
                    // Only log if it's a genuine issue to avoid noise
                    console.log('AutomotiveTestScreen: Incomplete question data detected, attempting to enrich via fetch.');
                }
            } else {
                needsFetch = true;
            }

            // Always try to enrich if lessonId is present and not viewOnly AND (needsFetch OR explicit requirement)
            if (lessonId && !viewOnly && (needsFetch || !parsedQuestions.length)) {
                try {
                    const freshData = await AssessmentService.getLessonQuestions(lessonId);
                    let freshQuestions: any[] = [];

                    // Handle various response structures
                    if (Array.isArray(freshData)) {
                        freshQuestions = freshData;
                    } else if (freshData?.questionData && Array.isArray(freshData?.questionData)) {
                        freshQuestions = freshData.questionData;
                    } else if (freshData?.questions && Array.isArray(freshData?.questions)) {
                        freshQuestions = freshData.questions;
                    } else if (freshData?.data && Array.isArray(freshData?.data)) {
                        freshQuestions = freshData.data;
                    }

                    // MERGE Logic:
                    if (parsedQuestions.length > 0 && freshQuestions.length > 0) {
                        parsedQuestions = parsedQuestions.map((q, i) => {
                            // Try to find match by ID first, else fallback to index
                            const fresh = freshQuestions.find(fq => (fq.questionId && fq.questionId === q.questionId) || (fq.id && fq.id === q.id)) || freshQuestions[i] || {};
                            return {
                                ...q,
                                ...fresh,
                                // Prefer Fresh ID/Text
                                questionId: fresh.questionId || fresh.id || q.questionId || q.id,
                                questionText: fresh.questionText || fresh.text || fresh.question || fresh.question_text || fresh.name || q.questionText || q.text,
                                // Prefer Fresh Choices if available
                                options: fresh.choices || fresh.options || q.choices || q.options
                            };
                        });
                    } else if (freshQuestions.length > 0) {
                        parsedQuestions = freshQuestions;
                    }
                } catch (err) {
                    console.error("Failed to fetch full question details", err);
                }
            }

            // Map to Question interface
            // Use `questionId` (preferred) or `id`.
            const mappedQuestions: Question[] = parsedQuestions.map((q: any, index: number) => {
                const choices = q.choices || q.options || [];
                const mappedOptions = Array.isArray(choices) ? choices.map((opt: any, i: number) => ({
                    text: typeof opt === 'string' ? opt : (opt.text || opt.value || opt.option || ''),
                    number: typeof opt === 'string' ? String(i + 1) : (opt.number || opt.id || String(i + 1))
                })) : [];

                // Mapping logic: ensure we use a valid ID for backend submission
                const rawId = q.questionId || q.id || q._id;

                // Robust Question Text Extraction
                let qText = q.questionText || q.text || q.question || q.question_text || q.name || 'Question Text Missing';
                if (typeof qText === 'object') {
                    qText = qText.text || qText.html || JSON.stringify(qText);
                }

                // Robust Initial Answer Mapping (Fix: Match text or number for resume logic)
                const rawInitial = (q.chosenAnswer && q.chosenAnswer.length > 0) ? q.chosenAnswer[0] : undefined;
                let finalInitial = rawInitial;
                if (rawInitial && mappedOptions.length > 0) {
                    const match = mappedOptions.find(o => String(o.text) === String(rawInitial) || String(o.number) === String(rawInitial));
                    if (match) finalInitial = match.number;
                }

                return {
                    id: index + 1, // Visual ID
                    backendId: rawId ? String(rawId) : '', // TRUST THE ID if it exists
                    type: q.type || q.questionType || 'SINGLE CHOICE',
                    text: qText,
                    options: mappedOptions,
                    correctAnswer: q.correctAnswer || q.correct || '',
                    explanation: q.explanation || '',
                    initialAnswer: finalInitial
                };
            });

            if (mappedQuestions.length > 0) {
                setQuestions(mappedQuestions);
                setQuestionStates(initializeQuestionStates(mappedQuestions));

                console.log(`[AutomotiveTest] Loaded ${mappedQuestions.length} questions. Non-Graded: ${isNonGraded}`);

                // Mark first as visited
                setQuestionStates(prev => {
                    const newMap = new Map(prev);
                    if (newMap.has(mappedQuestions[0].id)) {
                        const s = newMap.get(mappedQuestions[0].id);
                        if (s) newMap.set(mappedQuestions[0].id, { ...s, visited: true });
                    }
                    return newMap;
                });
            }
        };

        initializeQuestions();
    }, [questionData, lessonId, viewOnly]);

    // Mark first question as visited on mount
    useEffect(() => {
        setQuestionStates((prev) => {
            const newStates = new Map(prev);
            const firstQuestionState = newStates.get(1);
            if (firstQuestionState && !firstQuestionState.visited) {
                newStates.set(1, { ...firstQuestionState, visited: true });
            }
            return newStates;
        });
    }, []);

    // Load current answer when question changes
    useEffect(() => {
        const questionId = currentQuestionIndex + 1;
        const state = questionStates.get(questionId);
        setCurrentAnswer(state?.selectedOption || null);
    }, [currentQuestionIndex, questionStates]);

    // Format time taken as MMm SSs (for quiz results)
    const formatTimeTaken = useCallback((milliseconds: number): string => {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const mins = Math.floor(totalSeconds / 60);
        const secs = totalSeconds % 60;
        return `${mins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
    }, []);

    // Calculate timer percentage
    const timerPercentage = (timeRemaining / TOTAL_TIME_SECONDS) * 100;

    // ... (rest of state)

    // Track submission status per question to prevent race conditions
    const [submittingQuestions, setSubmittingQuestions] = useState<Map<number, boolean>>(new Map());

    // Auto-navigate to first unanswered question on load (Resume Logic)
    useEffect(() => {
        if (questions.length > 0 && questionStates.size > 0) {
            // Find first unvisited/unanswered question
            let firstUnansweredIndex = 0;
            for (let i = 0; i < questions.length; i++) {
                const state = questionStates.get(questions[i].id);
                if (state && !state.answered) {
                    firstUnansweredIndex = i;
                    break;
                }
            }
            if (firstUnansweredIndex > 0) {
                setCurrentQuestionIndex(firstUnansweredIndex);
            }
        }
    }, [questions.length, questionStates.size]); // Run once when questions populate

    // AUTO-SAVE ANSWER TO BACKEND
    const saveAnswerToBackend = useCallback(async (visualQuestionId: number, backendQuestionId: string, answer: string) => {
        if (viewOnly && !attemptId) return; // Only block if viewOnly AND no active attempt
        if (!attemptId) return;
        if (!backendQuestionId) {
            console.warn("[AutomotiveTest] Skipping save: No backend ID found for question", visualQuestionId);
            return;
        }

        console.log(`[AutomotiveTest] Saving answer for Q${visualQuestionId} (${backendQuestionId}): ${answer}`);

        // Lock this question (use Visual ID)
        setSubmittingQuestions(prev => new Map(prev).set(visualQuestionId, true));

        try {
            // Fix: Map option number to actual option TEXT
            // Access questions from ref or dependency if possible, but questions is a dependency here
            const currentQ = questions.find(q => q.id === visualQuestionId);
            let answerText = answer;
            if (currentQ && currentQ.options) {
                const selectedOpt = currentQ.options.find(o => String(o.number) === String(answer));
                if (selectedOpt) {
                    answerText = selectedOpt.text;
                }
            }

            const response = await AssessmentService.attemptQuiz({
                page: 'question-submit',
                attemptId,
                questionId: backendQuestionId,
                chosenAnswer: [answerText],
                status: 'submitted'
            });

            console.log("[AutomotiveTest] Answer saved successfully");

            // NON-GRADED LOGIC: Process immediate feedback
            if (isNonGraded && response) {
                const feedbackData = response.qData || response.data || response;
                const isCorrectBool = feedbackData.correct === true || feedbackData.isCorrect === true || feedbackData.result === 'correct' || String(feedbackData.correct).toLowerCase() === 'true';

                setFeedbackState(prev => {
                    const newMap = new Map(prev);
                    newMap.set(visualQuestionId, {
                        isCorrect: isCorrectBool,
                        explanation: feedbackData.explanation || feedbackData.rationale || feedbackData.feedback || (isCorrectBool ? 'Correct Answer' : 'Incorrect Answer'),
                        reason: feedbackData.reason || feedbackData.explanation_reason || '',
                        correctOption: feedbackData.correctOption || feedbackData.correctAnswer || feedbackData.rightAnswer || feedbackData.correct_answer || feedbackData.correct_option
                    });
                    return newMap;
                });
            }
        } catch (error) {
            console.error("Auto-save failed", error);
        } finally {
            // Unlock
            setSubmittingQuestions(prev => {
                const newMap = new Map(prev);
                newMap.delete(visualQuestionId);
                return newMap;
            });
        }
    }, [viewOnly, attemptId, questions, isNonGraded]);

    /**
     * Handle answer selection (supports toggle/deselection)
     */
    const handleAnswerSelect = useCallback((optionNumber: string) => {
        // Allow interaction for non-graded quizzes even if viewOnly flag is on (e.g. practice mode)
        // Allow interaction for non-graded quizzes even if viewOnly flag is on (e.g. practice mode)
        // Also allow if we have an attemptId (Active Graded Attempt), overriding viewOnly
        if (viewOnly && !isNonGraded && !attemptId) {
            console.log("Ignored click: View Only mode");
            return;
        }

        const questionId = currentQuestionIndex + 1; // Visual Index
        const currentQuestionObj = questions[currentQuestionIndex];
        const backendQuestionId = currentQuestionObj?.backendId;

        // Ensure string comparison
        const newAnswer = String(currentAnswer) === String(optionNumber) ? null : optionNumber;

        // Always update UI
        setCurrentAnswer(newAnswer);

        // Update state
        setQuestionStates((prev) => {
            const newStates = new Map(prev);
            const currentState = newStates.get(questionId);
            if (currentState) {
                newStates.set(questionId, {
                    ...currentState,
                    selectedOption: newAnswer,
                    answered: !!newAnswer // Update answered status
                });
            }
            return newStates;
        });

        // Save logic - Allow updates to override previous pending saves (LWW)
        if (newAnswer && backendQuestionId) {
            console.log(`[Non-Graded] Triggering API for Question ${questionId} (Answer: ${newAnswer})`);
            saveAnswerToBackend(questionId, backendQuestionId, newAnswer);
        } else if (!backendQuestionId) {
            console.error(`[Non-Graded] Missing Backend ID for Question ${questionId}. Cannot trigger API.`);
        }
    }, [currentQuestionIndex, currentAnswer, questions, saveAnswerToBackend, viewOnly]);

    /**
     * Get the visual state for a question tag
     */
    const getQuestionTagState = useCallback((questionId: number): QuestionTagState => {
        const state = questionStates.get(questionId);
        const questionAtIndex = questions[questionId - 1];
        if (!state || !questionAtIndex) return 'Unanswered';

        // 1. NON-GRADED: Show correctness immediately if available
        if (isNonGraded) {
            const realId = questionAtIndex.id;
            const feedback = feedbackState.get(realId);
            if (feedback) {
                return feedback.isCorrect ? 'Correct' : 'Incorrect';
            }
        }

        // 2. GRADED & Fallback: Standard LMS states
        // Never reveal correctness for Graded quizzes

        const isCurrentQuestion = questionId === currentQuestionIndex + 1;
        if (isCurrentQuestion) return 'Selected';

        if (state.answered) {
            if (state.markedForReview) return 'Review Answered';
            return 'Answered';
        }

        if (state.visited && !state.answered) {
            if (state.markedForReview) return 'Review Unanswered';
            return 'Unanswered';
        }

        return 'Unanswered';
    }, [currentQuestionIndex, questionStates, isNonGraded, questions, feedbackState]);

    const saveCurrentQuestionState = useCallback(() => {
        const questionId = currentQuestionIndex + 1;
        setQuestionStates((prev) => {
            const newStates = new Map(prev);
            const currentState = newStates.get(questionId);
            if (currentState) {
                const hasAnswer = currentAnswer !== null;
                newStates.set(questionId, {
                    ...currentState,
                    visited: true,
                    answered: hasAnswer,
                    selectedOption: currentAnswer,
                    skipped: !hasAnswer,
                });
            }
            return newStates;
        });
    }, [currentQuestionIndex, currentAnswer]);

    const navigateToQuestion = useCallback((targetIndex: number) => {
        saveCurrentQuestionState();
        const targetQuestionId = targetIndex + 1;
        setQuestionStates((prev) => {
            const newStates = new Map(prev);
            const targetState = newStates.get(targetQuestionId);
            if (targetState) {
                newStates.set(targetQuestionId, { ...targetState, visited: true });
            }
            return newStates;
        });
        setCurrentQuestionIndex(targetIndex);
        setIsMenuExpanded(false);
    }, [saveCurrentQuestionState]);

    const handleMarkForReview = useCallback(() => {
        const questionId = currentQuestionIndex + 1;
        setQuestionStates((prev) => {
            const newStates = new Map(prev);
            const currentState = newStates.get(questionId);
            if (currentState) {
                newStates.set(questionId, {
                    ...currentState,
                    markedForReview: !currentState.markedForReview,
                });
            }
            return newStates;
        });
    }, [currentQuestionIndex]);

    const handlePrevious = useCallback(() => {
        if (currentQuestionIndex > 0) {
            navigateToQuestion(currentQuestionIndex - 1);
        }
    }, [currentQuestionIndex, navigateToQuestion]);

    const handleNext = useCallback(() => {
        if (currentQuestionIndex < questions.length - 1) {
            navigateToQuestion(currentQuestionIndex + 1);
        }
    }, [currentQuestionIndex, navigateToQuestion, questions.length]);

    const handleSubmitTest = useCallback(async () => {
        if (viewOnly && !attemptId) {
            Alert.alert("View Only", "You are in rewatch mode.");
            return;
        }

        if (isSubmittedRef.current) return;
        isSubmittedRef.current = true;

        // Finalize UI state
        saveCurrentQuestionState();
        setIsTestFinished(true);

        try {
            // NON-GRADED LOGIC (Strict Figma/Backlog Requirement)
            if (isNonGraded) {
                if (!attemptId || !lessonId) {
                    Alert.alert("Error", "Missing attempt info");
                    isSubmittedRef.current = false;
                    return;
                }

                // Construct qdata payload for ALL questions
                const qdata = questions.map(q => {
                    const state = questionStates.get(q.id);
                    return {
                        questionId: q.backendId,
                        chosenAnswer: state?.selectedOption ? [state.selectedOption] : [],
                        status: 'submitted' as const
                    };
                });

                await AssessmentService.submitQuizProgress({
                    page: 'quiz-submit',
                    lessonId,
                    attemptId,
                    qdata
                });

                // Navigate to completion
                // For now, accuracy 100 is dummy, or we can fetch results if backend returns them
                navigation.navigate('QuizCompleted', {
                    accuracy: 100,
                    timeTaken: formatTimeTaken((parsedDuration - timeRemaining) * 1000),
                    lessonId,
                    courseId,
                    isUngraded: true
                });
                return;
            }

            // GRADED LOGIC
            // 1. Submit Quiz
            if (attemptId) {
                await AssessmentService.attemptQuiz({
                    page: 'quiz-submit',
                    attemptId,
                    status: 'submitted'
                });

                // 2. Get Score
                const scoreResponse = await AssessmentService.attemptQuiz({
                    page: 'score',
                    lessonId,
                    status: 'submitted'
                });

                // 3. Navigate based on result
                const isPassed = scoreResponse?.passed || (scoreResponse?.score >= 50);
                const score = scoreResponse?.score || 0;
                const timeTaken = (parsedDuration - timeRemaining) * 1000;

                if (isPassed) {
                    navigation.navigate('QuizCompleted', {
                        accuracy: score,
                        timeTaken: formatTimeTaken(timeTaken),
                        lessonId,
                        courseId
                    });
                } else {
                    navigation.navigate('QuizFailed', {
                        accuracy: score,
                        timeTaken: formatTimeTaken(timeTaken),
                        lessonId,
                        courseId
                    });
                }
            }
        } catch (error) {
            console.error("Quiz submission failed", error);
            Alert.alert("Submission Error", "There was an issue submitting your quiz. Please try again.");
            isSubmittedRef.current = false; // Allow retry
        }
    }, [navigation, questionStates, saveCurrentQuestionState, formatTimeTaken, isNonGraded, attemptId, lessonId, courseId, questions, parsedDuration, timeRemaining]);

    /**
     * Handle question tag press (from menu)
     */
    const handleQuestionTagPress = useCallback((questionIndex: number) => {
        navigateToQuestion(questionIndex);
    }, [navigateToQuestion]);

    // Current question data
    const currentQuestion = questions[currentQuestionIndex];

    // Options rendering memoized to follow Rules of Hooks
    const renderedOptions = useMemo(() => {
        if (!currentQuestion) return null;
        return currentQuestion.options.map((option) => {
            const feedback = isNonGraded ? feedbackState.get(currentQuestion.id) : null;
            let optionState: any = 'notAttempted';

            if (feedback) {
                if (currentAnswer === option.number) {
                    optionState = feedback.isCorrect ? 'correct' : 'wrong';
                } else if (feedback.correctOption && (String(feedback.correctOption) === String(option.number) || String(feedback.correctOption) === String(option.text))) {
                    optionState = 'correctMissed';
                } else {
                    optionState = 'disabled';
                }
            }

            return (
                <AnswerOption
                    key={option.number}
                    optionText={option.text}
                    optionNumber={option.number}
                    isSelected={currentAnswer === option.number}
                    state={optionState}
                    onPress={() => {
                        if (isMenuExpanded && !isNonGraded) {
                            // Auto-collapse palette on selection for better UX
                            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                            setIsMenuExpanded(false);
                        }
                        handleAnswerSelect(option.number);
                    }}
                />
            );
        });
    }, [currentQuestion, currentAnswer, feedbackState, isMenuExpanded, isNonGraded, handleAnswerSelect]);

    // Loading state if questions not yet loaded
    if (questions.length === 0) {
        return (
            <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ ...typography.p3Regular, color: colors.textGrey }}>Loading Assessment...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!currentQuestion) return null; // Safe guard

    const currentQuestionState = questionStates.get(currentQuestion.id);
    const isCurrentMarkedForReview = currentQuestionState?.markedForReview || false;
    const currentFeedback = isNonGraded ? feedbackState.get(currentQuestion.id) : null;

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            {/* Header Area */}
            {isNonGraded ? (
                /* Non-Graded Sticky Header: Progress Bar */
                <View style={styles.progressBarWrapper}>
                    <View style={styles.progressBarBg}>
                        <View
                            style={[
                                styles.progressBarFill,
                                { width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }
                            ]}
                        />
                        {/* Progress Badge */}
                        <View
                            style={[
                                styles.progressBadge,
                                { left: `${Math.min(90, Math.max(0, ((currentQuestionIndex + 1) / questions.length) * 100 - 5))}%` }
                            ]}
                        >
                            <Text style={styles.progressBadgeText}>{currentQuestionIndex + 1}/{questions.length}</Text>
                        </View>
                    </View>
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={styles.closeBtn}
                    >
                        <X size={20} color={colors.textGrey} />
                    </TouchableOpacity>
                </View>
            ) : (
                /* Standard Header (Graded / Timer) */
                <View style={[styles.header, isMenuExpanded && styles.headerExpanded]}>
                    <View style={styles.headerTopRow}>
                        <View style={styles.timerContainer}>
                            <View style={styles.clockIconContainer}>
                                <View style={styles.clockBorder}>
                                    <Clock size={20} color={colors.primaryBlue} />
                                </View>
                            </View>
                            <View style={styles.timerTextContainer}>
                                <Text style={styles.timerValue}>
                                    {formattedTime || '00:00:00'}
                                </Text>
                                <Text style={styles.timerSubText}>TIME REMAINING: PART 1</Text>
                            </View>
                        </View>
                    </View>

                    {isMenuExpanded && (
                        <View style={styles.paletteContent}>
                            <View style={styles.paletteInfo}>
                                <Text style={styles.paletteSubtitle}>STEM ASSESSMENT</Text>
                                <Text style={styles.paletteTitle}>Part 1 of 4: Science</Text>
                            </View>

                            <ScrollView
                                style={styles.paletteScrollContainer}
                                showsVerticalScrollIndicator={true}
                                nestedScrollEnabled={true}
                            >
                                <View style={styles.gridContainer}>
                                    {questions.map((_, index) => (
                                        <TouchableOpacity
                                            key={index}
                                            style={styles.gridItem}
                                            onPress={() => handleQuestionTagPress(index)}
                                            activeOpacity={0.7}
                                        >
                                            <UnifiedQuestionTag
                                                questionNo={String(index + 1)}
                                                state={getQuestionTagState(questions[index].id)}
                                                size={36}
                                            />
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </ScrollView>

                            <TouchableOpacity
                                style={styles.expandedSubmitButton}
                                onPress={handleSubmitTest}
                                activeOpacity={0.8}
                            >
                                <Text style={styles.expandedSubmitButtonText}>Submit Test</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* Header Toggle Chevron */}
                    <TouchableOpacity
                        style={styles.paletteToggle}
                        onPress={() => {
                            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                            setIsMenuExpanded(!isMenuExpanded);
                        }}
                        activeOpacity={0.8}
                    >
                        <View style={styles.toggleCircle}>
                            {isMenuExpanded ? (
                                <ChevronUp size={24} color={colors.textGrey} />
                            ) : (
                                <ChevronDown size={24} color={colors.textGrey} />
                            )}
                        </View>
                    </TouchableOpacity>
                </View>
            )}


            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                scrollEnabled={true}
            >
                <View style={styles.questionSection}>
                    {/* Progress Bar moved to Header for Non-Graded */}

                    <View style={styles.questionHeader}>
                        <Text style={styles.passageType}>{currentQuestion.type || 'PASSAGE SINGLE CHOICE QUESTION'}</Text>
                        <Text style={styles.questionTitle}>{currentQuestion.text}</Text>
                    </View>

                    <View style={styles.answerOptions}>
                        {renderedOptions}
                    </View>

                    {/* Explanation Section (Figma Requirement) */}
                    {isNonGraded && feedbackState.has(currentQuestion.id) && (feedbackState.get(currentQuestion.id)?.explanation || feedbackState.get(currentQuestion.id)?.reason) && (
                        <View style={styles.explanationWrapper}>
                            <ExplanationSection
                                explanation={feedbackState.get(currentQuestion.id)?.explanation || ''}
                                reason={feedbackState.get(currentQuestion.id)?.reason || ''}
                            />
                        </View>
                    )}
                </View>
            </ScrollView>

            {/* Bottom Navigation / Feedback Panel */}
            {isNonGraded && feedbackState.has(currentQuestion.id) ? (
                <AnswerExplanationWidget
                    type={feedbackState.get(currentQuestion.id)!.isCorrect ? 'correct' : 'incorrect'}
                    onPrevious={handlePrevious}
                    onNext={currentQuestionIndex === questions.length - 1 ? handleSubmitTest : handleNext}
                />
            ) : (
                <View style={styles.footer}>
                    {!isNonGraded && (
                        <TouchableOpacity
                            style={styles.markForReviewAction}
                            onPress={handleMarkForReview}
                            activeOpacity={0.7}
                            disabled={!!currentFeedback}
                        >
                            <Bookmark
                                size={24}
                                color={colors.primaryBlue}
                                fill={isCurrentMarkedForReview ? colors.primaryBlue : 'transparent'}
                            />
                            <Text style={[
                                styles.markForReviewLabel,
                                isCurrentMarkedForReview && { color: colors.primaryBlue, fontWeight: '700' }
                            ]}>
                                Mark For Review
                            </Text>
                        </TouchableOpacity>
                    )}

                    <View style={styles.navRow}>
                        <TouchableOpacity
                            style={[styles.navBtn, styles.prevBtn, currentQuestionIndex === 0 && { opacity: 0.5 }]}
                            onPress={handlePrevious}
                            disabled={currentQuestionIndex === 0}
                        >
                            <Text style={styles.prevBtnText}>Previous</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.navBtn,
                                styles.nextBtn,
                                !currentAnswer && { opacity: 0.5 }
                            ]}
                            onPress={currentQuestionIndex === questions.length - 1 ? handleSubmitTest : handleNext}
                            disabled={!currentAnswer}
                        >
                            <Text style={styles.nextBtnText}>
                                {currentQuestionIndex === questions.length - 1 ? 'Submit' : 'Next'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    progressBarWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        gap: 12,
    },
    progressBarBg: {
        flex: 1,
        height: 6,
        backgroundColor: '#E2E8F0',
        borderRadius: 3,
        position: 'relative',
        justifyContent: 'center',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: '#0B6AEA',
        borderRadius: 3,
    },
    progressBadge: {
        position: 'absolute',
        top: -10,
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 100, // Pill/Circle
        paddingHorizontal: 10,
        paddingVertical: 2,
        minWidth: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },
    progressBadgeText: {
        fontSize: 12,
        fontWeight: '700',
        color: colors.primaryDarkBlue,
    },
    closeBtn: {
        padding: 4,
    },
    closeText: {
        fontSize: 18,
        color: colors.textGrey,
        fontWeight: '300',
    },
    header: {
        backgroundColor: colors.white,
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 24,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        position: 'relative',
        zIndex: 10,
    },
    headerExpanded: {
        paddingBottom: 40,
    },
    headerTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    timerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    clockIconContainer: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    clockBorder: {
        width: 32,
        height: 32,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: colors.primaryBlue,
        justifyContent: 'center',
        alignItems: 'center',
    },
    timerTextContainer: {
        gap: 2,
    },
    timerValue: {
        ...typography.h6,
        color: colors.primaryDarkBlue,
        fontSize: 20,
        fontWeight: '700',
    },
    timerSubText: {
        ...typography.s2SemiBold, // 12px SB
        color: colors.textGrey,
        textTransform: 'uppercase',
    },
    explanationWrapper: {
        marginTop: 24,
        paddingBottom: 20,
    },
    paletteToggle: {
        position: 'absolute',
        bottom: -24,
        alignSelf: 'center',
        zIndex: 11,
    },
    toggleCircle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
        // Shadow for premium feel
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    paletteContent: {
        marginTop: 24,
        gap: 24,
    },
    paletteInfo: {
        gap: 4,
    },
    paletteSubtitle: {
        ...typography.s1Regular,
        color: colors.textGrey,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    paletteTitle: {
        ...typography.h6,
        color: colors.primaryDarkBlue,
        fontWeight: '700',
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        paddingBottom: 4,
    },
    paletteScrollContainer: {
        maxHeight: 200,
        width: '100%',
    },
    gridItem: {
        // No extra styles needed as UnifiedQuestionTag handles it
    },
    expandedSubmitButton: {
        borderWidth: 1,
        borderColor: colors.primaryBlue,
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    expandedSubmitButtonText: {
        ...typography.p4SemiBold,
        color: colors.primaryBlue,
    },
    scrollContent: {
        paddingTop: 0,
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    questionSection: {
        gap: 32,
        paddingTop: 32, // Extra space if header is not present
    },
    questionHeader: {
        gap: 12,
    },
    passageType: {
        ...typography.s2SemiBold,
        color: colors.textGrey,
        textTransform: 'uppercase',
    },
    questionTitle: {
        ...typography.h6,
        color: colors.primaryDarkBlue,
        fontSize: 20,
        fontWeight: '700',
        lineHeight: 28,
    },
    answerOptions: {
        gap: 16,
    },
    footer: {
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        backgroundColor: colors.white,
        gap: 16,
    },
    markForReviewAction: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    markForReviewLabel: {
        ...typography.p3Bold,
        color: colors.primaryBlue,
        fontSize: 14,
    },
    navRow: {
        flexDirection: 'row',
        gap: 12,
    },
    navBtn: {
        flex: 1,
        height: 48,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    prevBtn: {
        borderWidth: 1,
        borderColor: colors.primaryBlue,
    },
    prevBtnText: {
        ...typography.p4SemiBold,
        color: colors.primaryBlue,
    },
    nextBtn: {
        backgroundColor: colors.primaryBlue,
    },
    nextBtnText: {
        ...typography.p4SemiBold,
        color: colors.white,
    },
});

export default AutomotiveTestScreen;
