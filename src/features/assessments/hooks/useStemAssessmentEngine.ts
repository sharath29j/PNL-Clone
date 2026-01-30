import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Alert, AppState, AppStateStatus } from 'react-native';
import AssessmentService from '../../../api/assessment';
import Storage from '../../../utils/storage';
import { useNavigation } from '@react-navigation/native';

export interface Question {
    id: string;
    text: string;
    type: string;
    options: { id: string; value: string }[];
    hasPassage: boolean;
    passageText: string | null;
    category: string;
}

export interface Section {
    id: string; // Title or ID
    title: string;
    timeLimit: number; // Seconds
    questions: Question[];
    status: 'locked' | 'active' | 'completed';
    index: number;
}

interface UseStemAssessmentEngineProps {
    userId: string | null;
    lessonId: string;
    onComplete: (result: any) => void;
    onError: (error: any) => void;
}

export const useStemAssessmentEngine = ({
    userId,
    lessonId,
    onComplete,
    onError
}: UseStemAssessmentEngineProps) => {
    const navigation = useNavigation<any>(); // Type loosely for internal use or pass generic
    const [isLoading, setIsLoading] = useState(true);
    const [sections, setSections] = useState<Section[]>([]);
    const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
    const [currentQuestionGlobalIndex, setCurrentQuestionGlobalIndex] = useState(0);

    // Attempt State
    const attemptIdRef = useRef<string | undefined>(undefined);
    const [attemptStartTime, setAttemptStartTime] = useState<number | undefined>(undefined);
    const [sectionStartTime, setSectionStartTime] = useState<number | undefined>(undefined); // Time when current section started

    // Responses
    const [responses, setResponses] = useState<{ [key: string]: string }>({});
    const [reviewStatus, setReviewStatus] = useState<{ [key: string]: boolean }>({});
    const [visitedStatus, setVisitedStatus] = useState<{ [key: string]: boolean }>({});

    // Processing
    const [isSubmitting, setIsSubmitting] = useState(false);

    // --- Helpers ---

    const parseSections = (data: any): Section[] => {
        // Priority: questionData as Object (Section Map) -> sectionData (Array) -> flat questionData
        const rawQuestionData = data.questionData || data.data?.questions || data.quiz_data?.questionData;
        const rawSections = data.sectionData || data.sections || [];
        const globalTimeLimit = data.quiz?.duration || data.duration || data.timeLimit;

        let parsedSections: Section[] = [];

        // 1. Handle Object Map: { "Section 1": [Qs], "Section 2": [Qs] }
        if (rawQuestionData && !Array.isArray(rawQuestionData) && typeof rawQuestionData === 'object') {
            const sectionKeys = Object.keys(rawQuestionData);

            // Calculate time per section if not provided explicitly
            // If global limit exists, distribute equally or as per logic. 
            // Better: Use global limit for *each* section if independent, or split.
            // Assumption for Exam Engine: Independent sections usually share total time OR have specific limits.
            // If backend doesn't give per-section limit in this format, we default to a safe value or split global.
            // Requirement says: "Time per section must come from backend timeLimit if present, if missing derive from total duration / sections"
            let derivedTime = 900;
            if (typeof globalTimeLimit === 'number' && globalTimeLimit > 0) {
                derivedTime = Math.floor(globalTimeLimit / (sectionKeys.length || 1));
            }

            parsedSections = sectionKeys.map((key, idx) => {
                const qList = rawQuestionData[key] || [];

                const parsedQ = qList.map((q: any, qIdx: number) => ({
                    id: q.questionId || q.id || `${key}-q-${qIdx}`,
                    text: q.questionText ? q.questionText.replace(/<[^>]*>?/gm, '') : 'Question',
                    type: q.questionType || 'SINGLE CHOICE',
                    options: (q.choices || q.options || []).map((c: any, cIdx: number) => ({
                        id: typeof c === 'string' ? c : (c.id || c.value || String(cIdx)),
                        value: typeof c === 'string' ? c : (c.value || c.text || 'Option')
                    })),
                    hasPassage: !!q.passageText,
                    passageText: q.passageText || null,
                    category: key
                }));

                // Check if there is metadata for this section in `sectionData` array if it exists
                const meta = Array.isArray(rawSections) ? rawSections.find((s: any) => s.sectionTitle === key || s.name === key) : null;
                let limit = derivedTime;
                if (meta?.timeLimit) {
                    limit = meta.timeLimit;
                } else if (typeof globalTimeLimit === 'number' && globalTimeLimit > 0 && sectionKeys.length === 1) {
                    limit = globalTimeLimit; // If only one section, use global limit directly
                }

                return {
                    id: key,
                    title: key,
                    timeLimit: limit > 0 ? limit : 900,
                    questions: parsedQ,
                    status: 'locked',
                    index: idx
                };
            });

        }
        // 2. Handle Array of Sections (Legacy/Backup)
        else if (Array.isArray(rawSections) && rawSections.length > 0) {
            parsedSections = rawSections.map((sec: any, idx: number) => {
                const qList = sec.questionData || sec.questions || [];
                const parsedQ = qList.map((q: any, cIdx: number) => ({
                    id: q.questionId || q.id,
                    text: q.questionText ? q.questionText.replace(/<[^>]*>?/gm, '') : '',
                    type: q.questionType || 'SINGLE CHOICE',
                    options: (q.choices || q.options || []).map((c: any, optIdx: number) => ({
                        id: typeof c === 'string' ? c : (c.id || c.value || String(optIdx)),
                        value: typeof c === 'string' ? c : (c.value || c.text || 'Option')
                    })),
                    hasPassage: !!q.passageText,
                    passageText: q.passageText || null,
                    category: sec.sectionTitle || `Section ${idx + 1}`
                }));

                let limit = 900;
                const dRaw = sec.timeLimit || globalTimeLimit;

                if (typeof dRaw === 'number') limit = dRaw;
                else if (typeof dRaw === 'string') {
                    const d = dRaw.trim().toLowerCase();
                    if (d.includes('min')) {
                        const matches = d.match(/(\d+)/);
                        if (matches) limit = parseInt(matches[0]) * 60;
                    } else if (!isNaN(Number(d))) {
                        limit = Number(d);
                    }
                }

                return {
                    id: sec.sectionTitle || `sec-${idx}`,
                    title: sec.sectionTitle || `Section ${idx + 1}`,
                    timeLimit: limit > 0 ? limit : 900,
                    questions: parsedQ,
                    status: 'locked',
                    index: idx
                };
            });
        }
        // 3. Handle Flat List (Fallback)
        else if (Array.isArray(rawQuestionData) && rawQuestionData.length > 0) {
            parsedSections = [{
                id: 'default',
                title: 'Assessment',
                timeLimit: typeof globalTimeLimit === 'number' ? globalTimeLimit : 3600,
                questions: rawQuestionData.map((q: any, idx: number) => ({
                    id: q.questionId || q.id,
                    text: q.questionText ? q.questionText.replace(/<[^>]*>?/gm, '') : 'Question',
                    type: q.questionType,
                    options: (q.choices || []).map((c: any, cIdx: number) => ({
                        id: typeof c === 'string' ? c : (c.id || c.value || String(cIdx)),
                        value: typeof c === 'string' ? c : (c.value || c.text)
                    })),
                    hasPassage: !!q.passageText,
                    passageText: q.passageText || null,
                    category: 'General'
                })),
                status: 'active',
                index: 0
            }];
        } else {
            console.warn("StemEngine: No sections or questions found in response.");
        }

        // Filter out empty sections to prevent crashes
        const validSections = parsedSections.filter(s => s.questions.length > 0);
        if (validSections.length === 0 && parsedSections.length > 0) {
            console.warn("StemEngine: Sections exist but have no questions.");
        }

        return validSections;
    };

    // --- Actions ---

    const init = useCallback(async () => {
        if (!userId || !lessonId) {
            return;
        }

        setIsLoading(true);

        try {
            const payload = {
                page: 'start' as const,
                userId: userId || undefined,
                lessonId: lessonId || undefined
            };

            const response = await AssessmentService.attemptQuiz(payload);

            if (!response) throw new Error("No response from server");

            attemptIdRef.current = response?.attemptId || response?.attempt?.id;

            const pSections = parseSections(response);

            if (pSections.length === 0) {
                Alert.alert("Error", "No questions loaded.");
                onError("No data");
                return;
            }

            // Determine active section from backend
            // Logic: Backend might send `currentSection`, `currentSectionIndex`, or we derive from what's submitted.
            // Requirement: "System must restore correct section from backend"
            // We'll look for `currentSectionIndex` in response.attempt or response.
            let activeIdx = response.currentSectionIndex || response.attempt?.currentSectionIndex || 0;

            // Safety: Ensure valid index
            if (activeIdx >= pSections.length) activeIdx = pSections.length - 1;

            // Update statuses
            const updatedSections = pSections.map((s, i) => ({
                ...s,
                status: i < activeIdx ? 'completed' : (i === activeIdx ? 'active' : 'locked')
            })) as Section[];

            setSections(updatedSections);
            setCurrentSectionIndex(activeIdx);

            // Determine global question index start for this section
            let qOffset = 0;
            for (let i = 0; i < activeIdx; i++) {
                qOffset += updatedSections[i].questions.length;
            }
            setCurrentQuestionGlobalIndex(qOffset); // Start at first question of active section

            // Set Time
            // Requirement: "Timer uses backend start time"
            // If backend sends `sectionStartedAt`, use it. Else `startedAt` (quiz start).
            // Robust fallback: If specific section start time is missing, use NOW if it's a fresh entry to section (inferred),
            // OR use quiz start time if singular.
            // Given "Each section has its OWN timer" and "Sequential", typically backend returns `activeSectionStartTime` or similar.
            // If not available, we might need to assume the section started NOW if explicitly entering, or fall back to quiz start.
            // However, sticking to user provided contract: "Timer sync uses: response.attempt.startedAt". 
            // This is contradictory to "Each section has its OWN timer".
            // Compromise: We use `startedAt` as the base anchor. 
            // If we are in Section 2, we need its specific start.
            // I will implement a check: `response.attempt.currentSectionStartedAt` ?? `response.attempt.startedAt`

            const rawStart = response.attempt?.currentSectionStartedAt || response.attempt?.startedAt;
            const startTime = rawStart ? new Date(rawStart).getTime() : Date.now();
            setSectionStartTime(startTime);
            setAttemptStartTime(response.attempt?.startedAt ? new Date(response.attempt.startedAt).getTime() : Date.now());

        } catch (e) {
            console.error(e);
            onError(e);
        } finally {
            setIsLoading(false);
        }
    }, [userId, lessonId]);


    const saveQuestion = async (questionId: string, answer: string) => {
        if (!attemptIdRef.current) return;

        // Optimistic
        setResponses(prev => ({ ...prev, [questionId]: answer }));

        // API
        try {
            await AssessmentService.attemptQuiz({
                page: 'question-submit',
                userId: userId || undefined,
                lessonId: lessonId || undefined,
                attemptId: attemptIdRef.current || undefined,
                questionId: questionId,
                chosenAnswer: [answer],
                status: 'submitted'
            });
        } catch (e: any) {
            console.warn("Auto-save failed", e);
        }
    };

    const submitSection = async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);

        try {
            const currentSection = sections[currentSectionIndex];

            // Gather answers for this section to send (redundant safety)
            const sectionAnswers = currentSection.questions.map(q => {
                const ans = responses[q.id];
                return ans ? {
                    questionId: q.id,
                    chosenAnswer: [ans],
                    status: 'submitted' as const
                } : null;
            }).filter(Boolean) as any[];

            await AssessmentService.attemptQuiz({
                page: 'section-submit',
                userId: userId || undefined,
                lessonId: lessonId || undefined,
                attemptId: attemptIdRef.current || undefined,
                section: currentSection.title, // Backend uses title or index? Requirement says: section: "Section 3"
                qdata: sectionAnswers
            });

            // Move to next section
            const nextIdx = currentSectionIndex + 1;
            if (nextIdx < sections.length) {
                setSections(prev => prev.map((s, i) => ({
                    ...s,
                    status: i === currentSectionIndex ? 'completed' : (i === nextIdx ? 'active' : s.status)
                })));
                setCurrentSectionIndex(nextIdx);

                // Reset Timer for next section
                // "Starts next section timer"
                // Ideally backend would have returned new start time in response to section-submit.
                // We'll set it to NOW optimistically, or valid sync if we got response data.
                setSectionStartTime(Date.now());

                // Update global question index
                let qOffset = 0;
                for (let i = 0; i < nextIdx; i++) {
                    qOffset += sections[i].questions.length;
                }
                setCurrentQuestionGlobalIndex(qOffset);

            } else {
                // Was last section, trigger final submit
                await submitQuiz();
            }

        } catch (e) {
            console.error("Section submit failed", e);
            Alert.alert("Error", "Failed to submit section. Please ensure you are connected to the internet.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const submitQuiz = async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);

        try {
            // 1. Gather all answers for final submit
            const allAnswers = Object.keys(responses).map(k => ({
                questionId: k,
                chosenAnswer: [responses[k]],
                status: 'submitted' as const
            }));

            // 2. Submit Quiz
            console.log('[StemEngine] Submitting Quiz...');
            const submitResponse = await AssessmentService.attemptQuiz({
                page: 'quiz-submit',
                userId: userId || undefined,
                lessonId: lessonId || undefined,
                attemptId: attemptIdRef.current || undefined,
                qdata: allAnswers
            });
            console.log('[StemEngine] Quiz Submitted. Fetching Score...');

            // 3. Fetch Score (Strict Backend Driven Report)
            // We must wait for this before completing
            const scoreResponse = await AssessmentService.attemptQuiz({
                page: 'score',
                userId: userId || undefined,
                lessonId: lessonId || undefined,
                attemptId: attemptIdRef.current || undefined
            });

            console.log('[StemEngine] Score Fetched. Completing...');

            // 4. Pass SCORE response to onComplete
            // The TestScreen will render the report using THIS data
            onComplete(scoreResponse);

        } catch (e) {
            console.error("Quiz submit/score failed", e);
            Alert.alert("Submission Failed", "Failed to submit assessment. Please check your internet connection and try again.");
            // Do NOT call onError(e) here, as that would redirect to Home/Error screen.
            // We want to keep the user here to retry.
        } finally {
            setIsSubmitting(false);
        }
    };

    // Auto-init
    useEffect(() => {
        init();
    }, [init]);

    // Timer Logic
    const currentSection = sections[currentSectionIndex];
    // Timer is active if loaded and section is active
    const { secondsRemaining, timeFormatted, progress } = useTimerInternal(
        sectionStartTime,
        currentSection?.timeLimit || 0,
        submitSection // Auto submit on expire
    );

    return {
        isLoading,
        sections,
        currentSectionIndex,
        currentSection,
        currentQuestionGlobalIndex,
        setCurrentQuestionGlobalIndex,

        // Timer
        secondsRemaining,
        timeFormatted,
        progress,

        // Methods
        saveQuestion,
        submitSection,
        submitQuiz,

        // Status
        responses,
        reviewStatus,
        setReviewStatus, // Expose setter for direct toggle
        visitedStatus,
        setVisitedStatus,

        isSubmitting
    };
};

// Internal Timer Hook to avoid conflict
const useTimerInternal = (startTime: number | undefined, duration: number, onExpire: () => void) => {
    const onExpireRef = useRef(onExpire);
    useEffect(() => { onExpireRef.current = onExpire; }, [onExpire]);

    const [remaining, setRemaining] = useState(duration);

    useEffect(() => {
        if (!startTime || duration <= 0) return;

        const tick = () => {
            const now = Date.now();
            const elapsed = Math.floor((now - startTime) / 1000);
            const left = Math.max(0, duration - elapsed);
            setRemaining(left);
            if (left <= 0) {
                onExpireRef.current();
            }
        };

        tick();
        const int = setInterval(tick, 1000);
        return () => clearInterval(int);
    }, [startTime, duration]);

    const format = (s: number) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
    };

    return {
        secondsRemaining: remaining,
        timeFormatted: format(remaining),
        progress: Math.min(100, ((duration - remaining) / duration) * 100)
    };
};
