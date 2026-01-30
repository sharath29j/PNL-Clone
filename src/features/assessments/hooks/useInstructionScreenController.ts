import { useState, useEffect, useCallback, useMemo } from 'react';
import { Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AssessmentService } from '../../../api/assessment';
import AssignmentService from '../../../api/assignment';
import { parseInstructionsFromHTML, InstructionItem } from '../utils/htmlParser';

// Types representing the normalized data needed for the UI
export interface NormalizedInstructionData {
    title: string;
    description: string;
    shortName: string;
    duration?: string;
    questions?: string;
    section?: string;

    // Parsed Content (for Assessments)
    aboutItems: InstructionItem[];
    aboutItemsBottom?: InstructionItem[]; // Items to show after sections
    instructions: InstructionItem[];
    procedureItems: InstructionItem[];

    // Raw Content (for Assignments/Simple views)
    html?: string;

    // Footer / Actions
    terms: string;
    buttonLabel: string;

    // Meta/Logic
    type: 'stem' | 'engineering' | 'assignment' | 'survey';
    lessonId: string;
    attemptId?: string;

    // Specific flags
    isSubmittedOrCompleted?: boolean;
    deadline?: string;
    iconUrl?: string; // For assignments

    // Raw response for passing to next screen if needed
    rawResponse?: any;
    sections?: any[];
}

interface UseInstructionScreenControllerProps {
    lessonId?: string;
    moodleCourseId?: string; // Sometimes used as courseId or fallback lessonId
    type: 'stem' | 'engineering' | 'assignment'; // Hints at which service/logic to use

    // Overrides/Navigation Params
    routeParams?: any;
}

export const useInstructionScreenController = ({
    lessonId: initialLessonId,
    moodleCourseId,
    type,
    routeParams
}: UseInstructionScreenControllerProps) => {
    const navigation = useNavigation<any>();

    // Consolidated State
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<NormalizedInstructionData | null>(null);
    const [starting, setStarting] = useState(false);
    const [agreementChecked, setAgreementChecked] = useState(false);

    // specific lessonId resolution
    const lessonId = initialLessonId || moodleCourseId || routeParams?.lessonId || routeParams?.assignmentId;

    // --- FETCH LOGIC ---
    useEffect(() => {
        if (!lessonId) {
            setError('No lesson ID provided');
            setLoading(false);
            return;
        }

        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                let response: any;
                let normalized: NormalizedInstructionData | null = null;

                const isSurveyId = String(lessonId).includes('LID-A-0022') ||
                    String(lessonId).includes('LID-2278');

                const isAutomotive = String(lessonId).startsWith('LID-A') && !isSurveyId;

                // 1. Fetch based on Type
                if (type === 'stem' || isSurveyId) {
                    // STEM, Career Survey endpoint: /api/lms/lesson/contents
                    response = await AssessmentService.getStemLessonContents(lessonId);
                } else if (type === 'engineering' && !isAutomotive) {
                    // High-level Engineering assessments: /api/lms/lesson/contents
                    response = await AssessmentService.getStemLessonContents(lessonId);
                } else if (type === 'assignment') {
                    if (isAutomotive) {
                        // Automotive Assignments: Use LJ Lesson Contents Endpoint
                        response = await AssessmentService.getLessonContents(lessonId);

                        // Also try to fetch summary if possible to get 'status' (submitted/evaluated)
                        try {
                            const summaryResponse = await AssessmentService.getLJAssignmentSummary(lessonId);
                            response = {
                                ...response,
                                ...summaryResponse, // specific fields like status, id, attemptId might be here
                                assign_data: {
                                    ...(response.assign_data || response),
                                    ...summaryResponse
                                }
                            };
                        } catch (e) {
                            // ignore if summary fails, we have main content
                        }
                    } else {
                        // Standard Assignments
                        response = await AssignmentService.getLessonContents(lessonId);
                    }
                } else if (isAutomotive) {
                    // Automotive (LJ) LESSONS (not assignments)
                    response = await AssessmentService.getLessonContents(lessonId);
                } else {
                    // General / Engineering
                    response = await AssessmentService.getLessonContents(lessonId);
                }

                // 2. Normalize Data
                // Handle various response shapes (response vs response.quiz_data)
                const payload = response?.quiz_data || response?.assign_data || response;

                if (!payload) {
                    throw new Error('No content found');
                }

                const title = payload.title || routeParams?.title || (type === 'assignment' ? 'Assignment' : 'Assessment');
                const description = payload.description || routeParams?.description || '';

                // Parse HTML if available
                let parsedHtml = { aboutItems: [], instructions: [], procedureItems: [] };
                if (payload.html || payload.content) {
                    parsedHtml = parseInstructionsFromHTML(payload.html || payload.content) as any;
                }

                if (type === 'assignment') {
                    console.log('[Automotive Assignment Start Response]', JSON.stringify(payload, null, 2));
                }

                // Determine subtypes (e.g., if API returns assignment data even if type was 'engineering')
                const isAssignmentActual = type === 'assignment' ||
                    title.toLowerCase().includes('assignment') ||
                    payload.shortName?.toLowerCase().includes('assignment');

                const isSurvey = isSurveyId ||
                    routeParams?.title?.toLowerCase().includes('survey') ||
                    title.toLowerCase().includes('career survey');

                // Determine final Type
                const finalType = isSurvey ? 'survey' : (isAssignmentActual ? 'assignment' : type);

                // Initialize instruction items from HTML parsing
                let finalAboutItems: InstructionItem[] = parsedHtml.aboutItems && parsedHtml.aboutItems.length > 0
                    ? parsedHtml.aboutItems
                    : [];

                const dynamicSections = payload.sections && Array.isArray(payload.sections) ? payload.sections : [];

                // Deduplicate: If we have dynamic sections, remove any static "Following sections" bullets from HTML
                if (dynamicSections.length > 0) {
                    finalAboutItems = finalAboutItems.filter(item =>
                        !item.text.toLowerCase().includes('following sections') &&
                        !item.text.toLowerCase().includes('there are following sections')
                    );
                }

                let finalInstructions: InstructionItem[] = parsedHtml.instructions && parsedHtml.instructions.length > 0
                    ? parsedHtml.instructions
                    : [];

                // Fallback for STEM and Engineering specific summary if HTML is missing or incomplete
                if ((finalType === 'stem' || finalType === 'engineering') && finalAboutItems.length < 2) {
                    // Try to extract from payload
                    let durationStr = (payload.duration || payload.timeLimit || payload.timelimit || '60').toString();
                    const questionsStr = (payload.questions || payload.question_count || payload.total_questions || '40').toString();

                    // Ensure duration has units
                    if (/^\d+$/.test(durationStr)) {
                        durationStr += ' minutes';
                    }

                    // Only add these IF they aren't already there from partial HTML
                    if (!finalAboutItems.some(item => item.text.toLowerCase().includes('duration'))) {
                        finalAboutItems.unshift({ text: `The total duration of this test is ${durationStr}.` });
                    }
                    if (!finalAboutItems.some(item => item.text.toLowerCase().includes('question'))) {
                        finalAboutItems.splice(1, 0, { text: `This test is of ${questionsStr} Questions each of 1 Marks.` });
                    }

                    // Update payload duration field if missing, ensuring it flows to normalized data
                    if (!payload.duration && !payload.timeLimit && !payload.timelimit) {
                        try {
                            payload.duration = durationStr;
                        } catch (e) {
                            // If payload is immutable, ignore (durationStr was at least added to description text)
                        }
                    }
                }

                // If API provides explicit instructions as a separate field (common in some assignment payloads)
                if (finalInstructions.length === 0 && payload.instructions && typeof payload.instructions === 'string') {
                    finalInstructions = [{ text: payload.instructions }];
                }

                // Final fallbacks for aboutItems
                if (finalAboutItems.length === 0) {
                    const aboutText = payload.description || payload.brief || payload.breif || routeParams?.description;
                    if (aboutText) {
                        finalAboutItems = [{ text: aboutText }];
                    }
                }


                normalized = {
                    title,
                    description: (finalType === 'assignment' ? (payload.breif || payload.brief || payload.description) : (payload.description || payload.brief || payload.breif)) || routeParams?.description || '',
                    shortName: payload.shortName || payload.short_name || (finalType === 'survey' ? 'SURVEY' : 'ASSESSMENT'),
                    duration: payload.duration,
                    questions: payload.questions,
                    section: payload.section, // Will be overridden for STEM below

                    aboutItems: finalAboutItems,
                    instructions: finalInstructions,
                    procedureItems: parsedHtml.procedureItems || [],

                    html: payload.html || payload.content || payload.instructions || payload.brief || payload.breif,

                    terms: payload.terms || 'I have read all the instructions carefully and have understood them.',
                    buttonLabel: (response?.status === 'submitted' || response?.studentData?.status === 'submitted' || response?.status === 'evaluated' || response?.studentData?.status === 'evaluated') ? 'View Submission' : (routeParams?.buttonText || payload.btntext || payload.btn_text || payload.buttonText ||
                        (finalType === 'survey' ? 'Start Survey' : (finalType === 'assignment' ? 'Start Assignment' : 'Start The Quiz'))),

                    type: finalType,
                    lessonId,
                    attemptId: routeParams?.attemptId,

                    // Assignment specifics
                    isSubmittedOrCompleted: response?.studentData?.status === 'submitted' || response?.studentData?.status === 'completed' || response?.studentData?.status === 'evaluated' || response?.status === 'submitted' || response?.status === 'completed' || response?.status === 'evaluated',
                    deadline: response?.studentData?.deadline || payload.deadline,
                    iconUrl: payload.icon || payload.iconUrl,

                    rawResponse: payload,
                    sections: dynamicSections
                };

                // Smart merge for STEM and Engineering sections logic
                if (type === 'stem' || type === 'engineering') {
                    // Extract sections from various possible sources in the response
                    let rawSections = payload.sections || payload.quiz_data?.sections || payload.quiz?.sections || response?.sections || response?.data?.sections || [];

                    // Fallback: Parse sections from HTML if rawSections is empty
                    // API might send sections text embedded in HTML (e.g., "Section 1 is Physics consisting of 15 questions")
                    if (!Array.isArray(rawSections) || rawSections.length === 0) {
                        const htmlContent = payload.html || payload.quizDetails?.about || '';
                        // Regex to capture: Section <No> is <Name> consisting of <Count> questions
                        // Matches both "Section 1 is Physics consisting of..." and "Section 1 consisting of..."
                        const matches = Array.from(htmlContent.matchAll(/Section\s+(\d+)(?:\s+is\s+(.*?))?\s+consisting\s+of\s+(\d+)\s+questions/gi));

                        if (matches.length > 0) {
                            rawSections = matches.map((m: any) => ({
                                section_no: m[1],
                                name: m[2] ? m[2].trim() : '',
                                questions: m[3]
                            }));
                        }
                    }

                    if (Array.isArray(rawSections) && rawSections.length > 0) {
                        // 1. Calculate Aggregates
                        const totalSections = rawSections.length;
                        const totalQuestions = rawSections.reduce((acc, sec) => acc + (Number(sec.questions || sec.question_count || sec.total_questions || 0)), 0);
                        const firstSectionQuestions = Number(rawSections[0].questions || rawSections[0].question_count || rawSections[0].total_questions || 0);
                        // Note: questionsPerPart might vary, so using a generic descriptive string or checking consistency is better. 
                        // But strictly following user Request: `${sections.length} Parts • ${questionsPerSection} Questions Per Part • ${totalDuration}`
                        // We will use the first section's count if they are uniform or just average, or explicitly check. 
                        // Let's assume uniform for the banner logic or use a specific format.

                        let durationVal = payload.duration ? String(payload.duration) : '0 Mins';
                        // Ensure it has units if it's just a number
                        if (/^\d+$/.test(durationVal)) {
                            durationVal += ' Mins';
                        }

                        // PRIORITIZE API KEYS (section, questions, duration)
                        // If payload.section exists, use it. Else fall back to calculated.
                        const sectionCount = payload.section || `${totalSections} Parts`;
                        normalized.section = String(sectionCount);

                        // If payload.questions exists, use it. Else fall back to calculated first section.
                        // Do NOT strip "Questions" text. Let the UI handle smart display to prevent partial removal (e.g. "15 Per Part").
                        let questionsVal = payload.questions ? String(payload.questions) : String(firstSectionQuestions);
                        normalized.questions = questionsVal;

                        // Duration
                        normalized.duration = durationVal;

                        // 2. Re-build About Items dynamically

                        const newAboutItems: InstructionItem[] = [];

                        // Add Top Level Stats
                        newAboutItems.push({ text: `The total duration of this test is ${durationVal}.` });
                        newAboutItems.push({ text: `This test is of ${questionsVal} Questions.` });
                        newAboutItems.push({ text: `Total number of sections in this test is ${payload.section ? payload.section : totalSections}.` });

                        // Add Nested Section Details matches Figma: "There are following sections in the test:"
                        if (rawSections.length > 0) {
                            const sectionsParentItem: InstructionItem = {
                                text: 'There are following sections in the test:',
                                subItems: []
                            };

                            rawSections.forEach((sec: any, index: number) => {
                                const part = index + 1;
                                const count = sec.questions || sec.question_count || sec.total_questions || 0;
                                const name = sec.name || sec.title || sec.section || '';

                                let desc = `Section ${part}`;
                                if (name) {
                                    desc += ` is ${name}`;
                                }
                                desc += ` consisting of ${count} questions.`;

                                sectionsParentItem.subItems!.push(desc);
                            });

                            newAboutItems.push(sectionsParentItem);
                        }

                        // Add standard footer items from Figma screenshot if not present
                        // Appended as MAIN bullets after the sections list (to match user request for "main bullet point below")
                        newAboutItems.push({ text: 'There will be a sectional cutoff of 0% for each section and an overall cutoff of 5%.' });
                        newAboutItems.push({ text: 'No Marks will be deducted for un-attempted Questions.' });
                        newAboutItems.push({ text: 'You are advised to not close the browser window before submitting the test.' });

                        normalized.aboutItems = newAboutItems;

                        // Use structured sections only if needed for Hero Card.
                        // We do NOT want AssessmentSectionList to render again if the bullet list covers it.
                        // Ideally we keep normalized.sections for Hero Card (parts count) logic BUT
                        // ensure AssessmentSectionList doesn't duplicate if we don't want it.
                        // However, user screenshot shows bullets.
                        // Keeping normalized.sections creates AssessmentSectionList.
                        // To be safe and avoid duplication vs the bullet list we just built, 
                        // we can leave normalized.sections as undefined or empty arrays IF AssessmentSectionList is what renders the "There are following sections..." section.
                        // But wait, the bullet list (sectionsParentItem) ALREADY contains the sections list.
                        // So if we pass normalized.sections, AssessmentInstructionsCard will render AssessmentSectionList too.
                        // Let's REMOVE normalized.sections mapping to prevent duplication since the bullet list logic handles it.
                        // But wait! Hero Card relies on 'partsCount' which comes from normalized.sections?
                        // No, Hero Card uses `partsCount={data.sections?.length || 0}`.
                        // So we NEED normalized.sections for the Hero Card badge.

                        normalized.sections = rawSections.map((s: any) => ({
                            name: s.name || s.title || s.section,
                            questions: s.questions || s.question_count || s.total_questions,
                            duration: s.duration,
                            section_no: s.section_no
                        }));
                    }
                }

                setData(normalized);

            } catch (err: any) {

                // Fallback for Survey (from existing code)
                // Fallback for Survey (from existing code)
                const isSurvey = (type as string) === 'survey' ||
                    routeParams?.title?.toLowerCase().includes('survey') ||
                    (typeof lessonId === 'string' && lessonId.toLowerCase().includes('survey'));

                if (((type as string) === 'engineering' || (type as string) === 'survey') && isSurvey) {
                    const surveyData: NormalizedInstructionData = {
                        title: routeParams?.title || 'Career Survey',
                        description: routeParams?.description || 'Please complete this survey to help us recommend the best career path for you.',
                        shortName: 'SURVEY',
                        aboutItems: [{ text: 'This survey will help understand your preferences.' }],
                        instructions: [{ text: 'Answer all questions honestly.' }],
                        procedureItems: [],
                        html: '',
                        terms: 'I agree to provide honest feedback.',
                        buttonLabel: 'Start Survey',
                        type: 'survey',
                        lessonId,
                        rawResponse: {}
                    };
                    setData(surveyData);
                    setError(null);
                } else {
                    setError(err?.message || 'Failed to load content');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [lessonId, type]);


    // --- ACTION LOGIC ---
    const handleStart = async () => {
        const viewOnly = routeParams?.viewOnly || false;
        const rewatchMode = routeParams?.rewatchMode || false;

        if (!agreementChecked && !data?.isSubmittedOrCompleted) {
            Alert.alert('Required', 'Please read and agree to the terms before starting.');
            return;
        }

        if (!data) return;

        // NEW RULE: Disable start for graded quizzes in rewatch/viewOnly mode
        const isGraded = data?.rawResponse?.graded !== false;
        if ((data.type === 'stem' || data.type === 'engineering') && isGraded && (viewOnly || rewatchMode)) {
            Alert.alert('Restricted', 'Graded quizzes cannot be attempted in Re-watch mode.');
            return;
        }

        setStarting(true);
        try {
            // ROUTING LOGIC based on Type
            if (data.type === 'assignment') {
                // Assignment Flow
                let startRes: any = null;
                // Strict Inspection: Automotive is 'LID-A' (excluding 0023) OR derived from 'CID-0012'
                const isAutomotive = (String(lessonId).startsWith('LID-A') && !String(lessonId).includes('LID-A-0023')) ||
                    String(routeParams?.courseId).startsWith('CID-0012') ||
                    (String(moodleCourseId).startsWith('LID-A') && !String(moodleCourseId).includes('LID-A-0023'));

                if (viewOnly || rewatchMode) {
                    // RULE: Assignment → viewOnly mode (No attempt creation)
                    startRes = data.rawResponse || {};
                } else if (isAutomotive) {
                    // Automotive specific LJ summary endpoint
                    // This endpoint returns summary which doubles as the "start" signal/data for LJ assignments
                    startRes = await AssessmentService.getLJAssignmentSummary(lessonId);
                } else {
                    // Standard Flow: Start Assignment API
                    // Use startAssignment to initialize/retrieve the attempt
                    startRes = await AssignmentService.startAssignment(moodleCourseId || lessonId);
                }

                console.log('[Assignment Start API Response] Payload:', JSON.stringify(startRes, null, 2));

                const assignData = {
                    title: startRes.assign_data?.assign_data?.title || startRes.title || data.title,
                    description: startRes.assign_data?.assign_data?.description || startRes.description || data.description,
                    brief: startRes.breif || startRes.description || data.description,
                    html: startRes.assign_data?.assign_data?.html || startRes.html || data.html,
                    instructions: startRes.assign_data?.assign_data?.html || startRes.html || data.html,
                    maxCharacters: 5000,
                    allowedFileTypes: ['.pdf', '.doc', '.docx'],
                    maxFileSize: 10,
                    icon: (startRes as any).icon || (startRes.assign_data?.assign_data as any)?.icon
                };

                const attemptData = {
                    id: startRes.id,
                    status: startRes.status,
                    startTime: startRes.startTime,
                    deadline: startRes.deadline,
                    fileStatus: startRes.fileStatus,
                    file: startRes.file,
                    fileIds: startRes.fileIds,
                    is_draft: startRes.is_draft,
                    evaluated: startRes.evaluated,
                    submissionText: startRes.text,
                    uploadedFileName: startRes.file,
                    submittedDate: startRes.endTime
                };

                navigation.navigate('AssignmentAttempt', {
                    moodleCourseId: moodleCourseId || lessonId,
                    assignData,
                    attemptData,
                    courseId: routeParams?.courseId, // Preserve course context
                    viewOnly: viewOnly || rewatchMode,
                    rewatchMode: rewatchMode
                });

            } else if (data.type === 'survey') {
                // Survey Flow
                navigation.navigate('SurveyAssessmentQuestions', {
                    lessonId: lessonId,
                    moodleCourseId: moodleCourseId || lessonId,
                    attemptId: routeParams?.attemptId, // Resume if exists
                    title: data.title,
                    subtitle: data.shortName
                });

            } else {
                // Assessment Flow (STEM or Engineering)
                // RULE: No attempt creation in Rewatch Mode for graded
                if (isGraded && (viewOnly || rewatchMode)) {
                    Alert.alert('Restricted', 'Graded quizzes cannot be attempted in Re-watch mode.');
                    return;
                }

                const startRes = await AssessmentService.attemptQuiz({
                    lessonId,
                    page: 'start'
                });

                // CHOOSE SCREEN BASED ON TYPE
                const screenName = data.type === 'stem' ? 'StemAssessmentTest' : 'EngineeringAssessmentTest';

                navigation.navigate(screenName as any, {
                    lessonId,
                    moodleCourseId: moodleCourseId || lessonId,
                    attemptId: startRes?.attemptId,
                    questionData: startRes?.questionData,
                    title: data.title,
                    duration: startRes?.timeLimit || startRes?.timelimit || startRes?.duration || data.duration,
                    startTime: startRes?.attempt?.startedAt || startRes?.startedAt,
                    sections: data.rawResponse?.sections,
                    html: data.html, // Pass instructions HTML
                    instructions: data.instructions, // Pass parsed instructions items
                    viewOnly: viewOnly || rewatchMode,
                    rewatchMode: rewatchMode
                });
            }

        } catch (err: any) {
            Alert.alert('Error', err?.message || 'Failed to start.');
        } finally {
            setStarting(false);
        }
    };

    return {
        loading,
        error,
        data,
        starting,
        agreementChecked,
        setAgreementChecked,
        handleStart
    };
};
