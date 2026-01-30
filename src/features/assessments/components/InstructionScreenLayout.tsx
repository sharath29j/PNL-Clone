import React, { useMemo } from 'react';
import { StyleSheet, View, ScrollView, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors, typography } from '../../../styles/theme';
import Header from '../../home/components/Header';
import BreadcrumbBar from '../components/BreadcrumbBar';
import HeaderCard from '../../../components/common/HeaderCard';
import UnifiedInstructionsFooter from '../components/UnifiedInstructionsFooter';
import AssessmentInstructionsCard from '../components/AssessmentInstructionsCard';
import SurveyInstructionsCard from '../components/SurveyInstructionsCard';
import AssignmentInstructions from '../../assignments/components/AssignmentInstructions';
import { CardSkeleton } from '../../../components/common/SkeletonLoaders';
import { NormalizedInstructionData } from '../hooks/useInstructionScreenController';
import { Bookmark } from 'lucide-react-native';
import UnifiedQuestionTag from '../components/UnifiedQuestionTag';
import AssessmentHeroCard from './AssessmentHeroCard';

interface InstructionScreenLayoutProps {
    loading: boolean;
    error: string | null;
    data: NormalizedInstructionData | null;
    starting: boolean;
    agreementChecked: boolean;
    setAgreementChecked: (val: boolean) => void;
    onStart: () => void;
    backgroundColor?: string;
    courseWidget?: React.ReactNode;
    bottomMenu?: React.ReactNode;
}

const InstructionScreenLayout: React.FC<InstructionScreenLayoutProps> = ({
    loading,
    error,
    data,
    starting,
    agreementChecked,
    setAgreementChecked,
    onStart,
    backgroundColor = colors.mainBgGrey,
    courseWidget,
    bottomMenu
}) => {
    const navigation = useNavigation<any>();

    const navigationItems = useMemo(() => [
        {
            label: 'Mark For Review',
            description: 'Click on this button to mark a question and review it later',
            variant: 'link' as const,
            icon: <Bookmark size={20} color={colors.primaryBlue} />,
        },
        {
            label: 'Previous',
            description: 'Click on this button to go to previous question',
            variant: 'outline' as const,
        },
        {
            label: 'Next',
            description: 'Save your response and move to the next question',
            variant: 'primary' as const,
        },
        {
            label: 'Submit Test',
            description: "Click on this button to submit your test once you've reviewed all your answers",
            variant: 'outline' as const,
        },
    ], []);

    const surveyNavigationItems = useMemo(() => [
        { label: 'Previous', description: 'Click on this button to go to previous question', variant: 'outline' as const },
        { label: 'Next', description: 'Save your response and move to the next question', variant: 'primary' as const },
    ], []);

    const legendItems = useMemo(() => [
        { tag: <UnifiedQuestionTag questionNo="1" state="Unanswered" />, label: 'Not Visited/Unanswered Question' },
        { tag: <UnifiedQuestionTag questionNo="1" state="Selected" />, label: 'Current Question' },
        { tag: <UnifiedQuestionTag questionNo="1" state="Answered" />, label: 'Answered Question' },
        { tag: <UnifiedQuestionTag questionNo="1" state="Review Unanswered" />, label: 'Unanswered and Marked for Review' },
        { tag: <UnifiedQuestionTag questionNo="1" state="Review Answered" />, label: 'Answered and Marked for Review' },
    ], []);

    // Assignment Header Button Logic
    const headerActionButton = useMemo(() => {
        if (data?.type === 'assignment' && data.isSubmittedOrCompleted) {
            return (
                <TouchableOpacity
                    style={styles.headerButton}
                    onPress={onStart} // Usually re-navigates to "View Submission" mode of AttemptScreen
                    activeOpacity={0.8}
                >
                    <Text style={styles.headerButtonText}>My Submission</Text>
                </TouchableOpacity>
            );
        }
        return undefined;
    }, [data, onStart]);

    // Terms Content Construction (Legacy logic)
    const termsContent = useMemo(() => {
        if (!data) return '';

        // Default for non-assignments or missing terms
        if (data.type !== 'assignment' || !data.terms) return data.terms;

        const termsText = data.terms;
        const deadlineDate = data.deadline;

        // 1. Parse text & deadline
        let text = termsText;
        let parsedDeadline: string | undefined;

        // Extract from <p>
        const pMatch = termsText.match(/<p[^>]*>(.*?)<\/p>/s);
        if (pMatch) {
            text = pMatch[1];
            // Extract deadline from <strong>
            const strongMatch = text.match(/<strong[^>]*>(.*?)<\/strong>/);
            parsedDeadline = strongMatch ? strongMatch[1].trim() : undefined;
            // Clean tags
            text = text.replace(/<strong[^>]*>(.*?)<\/strong>/g, '$1')
                .replace(/<[^>]*>/g, '')
                .replace(/&nbsp;/g, ' ')
                .replace(/&amp;/g, '&')
                .trim();
        }

        const finalDeadline = deadlineDate || parsedDeadline;
        let formattedTerms = text;

        if (finalDeadline && !text.includes(finalDeadline)) {
            formattedTerms = text.replace(
                /Your deadline will be set for\s*(?:<strong>.*?<\/strong>)?/i,
                `Your deadline will be set for ${finalDeadline}`
            );
        }

        // Return components with bolding
        return (
            <Text style={{ ...typography.s1Regular, color: colors.primaryDarkBlue, lineHeight: 16 }}>
                {formattedTerms.split(finalDeadline || '').map((part: string, index: number, array: string[]) => (
                    <React.Fragment key={index}>
                        {part}
                        {index < array.length - 1 && finalDeadline && (
                            <Text style={{ fontWeight: '700' }}>{finalDeadline}</Text>
                        )}
                    </React.Fragment>
                ))}
            </Text>
        );
    }, [data]);

    // Handle Loading/Error
    if (loading || error || !data) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor }]} edges={['top', 'bottom']}>
                <Header
                    onProfilePress={() => navigation.navigate('Profile')}
                    onLogoPress={() => navigation.navigate('Home')}
                    useAssessmentLogo={false}
                />
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    {error ? (
                        <View style={styles.errorContainer}>
                            <Text style={styles.errorText}>{error}</Text>
                        </View>
                    ) : <CardSkeleton />}
                </ScrollView>
            </SafeAreaView>
        );
    }

    const isAssignment = data.type === 'assignment';
    const isSurvey = data.type === 'survey';
    // isGraded can be undefined, true, or false. Assume true unless explicitly false.
    const isGraded = data.rawResponse?.graded !== false;
    const useHeroLayout = data.type !== 'assignment' && data.type !== 'survey';

    const isStemOrEngineering = data.title?.toLowerCase().includes('stem') || data.title?.toLowerCase().includes('engineering');

    return (
        <SafeAreaView style={[styles.container, { backgroundColor }]} edges={['top', 'bottom']}>
            <Header
                onProfilePress={() => navigation.navigate('Profile')}
                onLogoPress={() => navigation.navigate('Home')}
                useAssessmentLogo={false}
            />
            <BreadcrumbBar items={isAssignment ? ['Your Learning Journey', data.title] : [data.title]} />

            {/* Injected Course Widget (e.g. Hamburger / Title Bar for Courses) */}
            {courseWidget && (
                <View style={styles.courseWidgetContainer}>
                    {courseWidget}
                </View>
            )}

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {useHeroLayout ? (
                    <View style={styles.heroContainer}>
                        <AssessmentHeroCard
                            title={data.title}
                            description={data.description}
                            questions={data.questions}
                            iconUrl={data.iconUrl}
                            isGraded={isGraded}
                            onStart={onStart}
                            loading={starting}
                            showStartButton={!isGraded} // MATCH FIGMA: Show button in card for Non-Graded
                            type={isAssignment ? 'assignment' : 'assessment'}
                            duration={data.duration}
                            section={data.section}
                            variant="banner"
                            isStem={isStemOrEngineering}
                            partsCount={data.sections?.length || 0}
                        />
                    </View>
                ) : (
                    <HeaderCard
                        variant={isAssignment ? 'assignment' : 'assessment'}
                        showIcon={true}
                        shortName={data.shortName}
                        title={data.title}
                        description={data.description}
                        duration={data.duration}
                        questions={data.questions}
                        section={data.section}
                        iconUrl={data.iconUrl}
                        deadline={data.deadline ? data.deadline : undefined}
                        actionButton={headerActionButton}
                    />
                )}

                {/* Show Instructions for Assignments, Surveys, GRADED Assessments, or STEM/Engineering */}
                {(isAssignment || isSurvey || (useHeroLayout && (isGraded || isStemOrEngineering))) && (
                    <View style={[styles.instructionsContainer, useHeroLayout && { paddingHorizontal: 16 }]}>
                        {isAssignment ? (
                            <AssignmentInstructions instructionsHtml={data.html || ''} />
                        ) : isSurvey ? (
                            <SurveyInstructionsCard
                                aboutText={data.description || ''}
                                instructions={data.instructions.map(i => i.text)}
                                navigationItems={surveyNavigationItems}
                            />
                        ) : (
                            <AssessmentInstructionsCard
                                aboutItems={data.aboutItems}
                                instructions={data.instructions}
                                procedureItems={data.procedureItems}
                                navigationItems={navigationItems}
                                legendItems={legendItems}
                                sections={data.sections}
                                aboutItemsBottom={data.aboutItemsBottom}
                            />
                        )}
                    </View>
                )}

                {/* Footer Logic:
                    - Assignments/Surveys: Always Show Footer
                    - Graded Assessments: Footer (Start Button)
                    - STEM/Engineering: Footer (Start Button)
                    - Non-Graded (Automotive): NO Footer
                */}
                {((isAssignment || isSurvey) || (useHeroLayout && (isGraded || isStemOrEngineering))) && !(isAssignment && data.isSubmittedOrCompleted) && (
                    <UnifiedInstructionsFooter
                        termsContent={(isGraded || isAssignment || isSurvey || isStemOrEngineering) ? termsContent : null}
                        buttonLabel={data.buttonLabel}
                        isChecked={agreementChecked}
                        onToggle={() => setAgreementChecked(!agreementChecked)}
                        onStart={onStart}
                        loading={starting}
                    />
                )}
            </ScrollView>

            {/* Injected Bottom Menu (e.g. Hamburger Overlay) */}
            {bottomMenu}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 0, // Removed padding
    },
    instructionsContainer: {
        padding: 0, // Removed padding
        width: '100%',
    },
    heroContainer: {
        padding: 0,
        width: '100%',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    errorText: {
        ...typography.p3Regular,
        color: colors.textGrey,
        textAlign: 'center',
    },
    headerButton: {
        backgroundColor: colors.white,
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
    },
    headerButtonText: {
        ...typography.p4SemiBold,
        color: colors.primaryBlue,
        fontSize: 14,
        fontWeight: '600',
    },
    courseWidgetContainer: {
        marginBottom: 16,
    },
});

export default InstructionScreenLayout;
