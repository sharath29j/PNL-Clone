

/**
 * Interface for standardized assessment statistics extracted from the raw report data.
 */
export interface AssessmentStats {
    isPass: boolean;
    finalResult: 'Pass' | 'Fail';
    scoredMarks: number;
    totalMarks: number;
    finalScoreDisplay: string; // e.g., "8/10"
    finalScorePercentage: number; // e.g., 80
    timeTakenDisplay: string; // e.g., "05m 30s"
    minimumScore: number;
    cooldownDays: number;
    failMessageHeader: string;
    failMessageDetails: string;
    finalData: any;
    overallData: any;
    sectionDetails: any; // Raw section details object/array
}

/**
 * Helper to recursively search for section details in the data structure
 */
const findSectionDetails = (obj: any): any => {
    if (!obj || typeof obj !== 'object') return null;

    // If it's an array and looks like section data, return it
    if (Array.isArray(obj)) {
        if (obj.length > 0 && (
            'section' in obj[0] ||
            'markScored' in obj[0] ||
            'scoredMarks' in obj[0] ||
            'correct' in obj[0]
        )) {
            return obj;
        }
        return null; // Just an array of something else
    }

    // Check specific known keys first
    if (obj.sectionDetails) return findSectionDetails(obj.sectionDetails);
    if (obj.sections) return findSectionDetails(obj.sections);
    if (obj.questions && Array.isArray(obj.questions)) return findSectionDetails(obj.questions);

    // Search values
    for (const key of Object.keys(obj)) {
        // Avoid potentially circular or known large objects
        if (key === 'final' || key === 'overall') continue;

        const result = findSectionDetails(obj[key]);
        if (result) return result;
    }

    return null;
};

/**
 * Robustly parses a potential JSON string. If already an object, returns it.
 */
export const safeParse = (data: any): any => {
    if (typeof data === 'string') {
        try {
            return JSON.parse(data);
        } catch (e) {
            return {};
        }
    }
    return data || {};
};

/**
 * Deeply parses the known JSON-stringified fields in the report data
 */
export const parseReportData = (data: any): any => {
    if (!data) return null;

    // Shallow copy root
    const parsed = { ...data };

    // Parse specific fields that API often sends as strings
    parsed.final = safeParse(parsed.final);
    parsed.questions = safeParse(parsed.questions);

    if (parsed.questions) {
        // deep parse questions internals
        parsed.questions.overall = safeParse(parsed.questions.overall);
        parsed.questions.sectionDetails = safeParse(parsed.questions.sectionDetails);
    }

    parsed.sectionDetails = safeParse(parsed.sectionDetails);
    parsed.result = safeParse(parsed.result);

    return parsed;
};

/**
 * Extracts standardized statistics from the raw API response (or parsed data).
 */
export const extractAssessmentStats = (reportData: any): AssessmentStats => {
    if (!reportData) {
        return {
            isPass: false,
            finalResult: 'Fail',
            scoredMarks: 0,
            totalMarks: 0,
            finalScoreDisplay: '0/0',
            finalScorePercentage: 0,
            timeTakenDisplay: '00m 00s',
            minimumScore: 50,
            cooldownDays: 60,
            failMessageHeader: '',
            failMessageDetails: '',
            finalData: {},
            overallData: {},
            sectionDetails: {}
        };
    }

    // Ensure data is parsed
    const parsedData = parseReportData(reportData);

    const finalData = parsedData.final || parsedData.result?.final || parsedData.quizResult?.final || {};
    const questionsData = parsedData.questions || parsedData.result?.questions || parsedData.quizResult?.questions || {};
    const overallData = questionsData.overall || questionsData.summary || {};

    const rootPass = parsedData.pass;

    // 1. Determine Pass/Fail (Robust Logic)
    // 1. Determine Pass/Fail (Robust Logic)
    const isPass = rootPass === true ||
        finalData.pass === true ||
        parsedData.result?.pass === true ||
        parsedData.quizResult?.pass === true ||
        (typeof finalData.pass === 'string' && finalData.pass.toLowerCase() === 'true') ||
        finalData.quizStatus?.toLowerCase() === 'pass' ||
        finalData.quizStatus?.toLowerCase() === 'cleared' ||
        finalData.quizStatus?.toLowerCase().includes('cleared') ||
        finalData.status?.toLowerCase() === 'pass' ||
        finalData.status?.toLowerCase() === 'cleared' ||
        (finalData.quizStatus !== 'Fail' &&
            finalData.status !== 'Fail' &&
            finalData.pass !== false &&
            rootPass !== false &&
            (finalData.message?.toLowerCase().includes('pass') ||
                finalData.message?.toLowerCase().includes('cleared') ||
                finalData.message?.toLowerCase().includes('congratulations')));

    const finalResult = isPass ? 'Pass' : 'Fail';

    // 2. Score
    // 2. Score
    let scoredMarks = Number(
        overallData.scoredMarks ||
        overallData.marksScored ||
        finalData.scoredMarks ||
        finalData.marksScored ||
        finalData.rawScore ||
        parsedData.rawScore ||
        parsedData.scoredMarks ||
        0
    );

    let totalMarks = Number(
        overallData.totalMarks ||
        finalData.totalMarks ||
        parsedData.totalMarks ||
        overallData.totalQuestions || // fallback
        0
    );

    // Handle "correctAnswers": "2/7" format
    if ((scoredMarks === 0 && totalMarks === 0) || (isNaN(scoredMarks) || isNaN(totalMarks))) {
        const ca = finalData.correctAnswers || parsedData.correctAnswers;
        if (typeof ca === 'string' && ca.includes('/')) {
            const parts = ca.split('/');
            if (parts.length === 2) {
                scoredMarks = Number(parts[0]);
                totalMarks = Number(parts[1]);
            }
        }
    }

    const finalScoreDisplay = totalMarks > 0 ? `${scoredMarks}/${totalMarks}` : '0/0';
    let finalScorePercentage = totalMarks > 0 ? Math.round((scoredMarks / totalMarks) * 100) : 0;

    // Override if API provides explicit string like "28%"
    if (finalData.finalScore && typeof finalData.finalScore === 'string' && finalData.finalScore.includes('%')) {
        const p = parseInt(finalData.finalScore);
        if (!isNaN(p)) finalScorePercentage = p;
    }

    // 3. Time
    const timeTakenRaw = finalData.timeTaken || finalData.timeSpent || parsedData.timeTaken || overallData.timeTaken || '';
    const timeTakenDisplay = timeTakenRaw || '00m 00s';

    // 4. Requirements & Messages
    const minimumScore = Number(finalData.minimumScore || finalData.passingScore || 50);
    const cooldownDays = Number(finalData.cooldownDays || finalData.reattemptDays || 60);

    const failMessageHeader = `You didn't clear the STEM Assessment this time, but don't be discouraged — every step is progress, and you're on the right path.`;
    const failMessageDetails = `You need to clear the test by scoring at least ${minimumScore}% in-order to unlock the next activity. You can retake the Quiz after ${cooldownDays} days.`;

    // 5. Section details (lazy search)
    const sectionDetails =
        questionsData.sectionDetails ||
        questionsData.sections ||
        parsedData.sectionDetails ||
        findSectionDetails(parsedData) ||
        {};

    return {
        isPass,
        finalResult,
        scoredMarks,
        totalMarks,
        finalScoreDisplay,
        finalScorePercentage,
        timeTakenDisplay,
        minimumScore,
        cooldownDays,
        failMessageHeader,
        failMessageDetails,
        finalData,
        overallData,
        sectionDetails
    };
};
