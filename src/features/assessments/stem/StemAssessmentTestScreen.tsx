import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, BackHandler, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Flag, Clock } from 'lucide-react-native';
import DownwardArrow from '../../../components/common/DownwardArrow';
import { colors, typography, borderRadius } from '../../../styles/theme';
import UnifiedQuestionTag from '../components/UnifiedQuestionTag';
import AnswerOption from '../components/AnswerOption';
import SubmitTestConfirmationModal from '../components/SubmitTestConfirmationModal';
import { AssessmentTestScreenSkeleton } from '../../../components/common/SkeletonLoaders';
import Storage from '../../../utils/storage';
import { useStemAssessmentEngine } from '../hooks/useStemAssessmentEngine';
import Svg, { Circle, G, Path, Defs, ClipPath } from 'react-native-svg';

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

const StemAssessmentTestScreen: React.FC = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { lessonId, moodleCourseId, title } = route.params || {};
    const finalLessonId = lessonId || moodleCourseId;

    const [userId, setUserId] = useState<string | null>(null);
    const [isMenuExpanded, setIsMenuExpanded] = useState(false);
    const [showSubmitConfirmation, setShowSubmitConfirmation] = useState(false);

    // Current Question Index (Local to the section)
    const [localQuestionIndex, setLocalQuestionIndex] = useState(0);

    useEffect(() => {
        const loadUser = async () => {
            const uId = await Storage.getItem('userId');
            if (!uId) {
                Alert.alert("Error", "User session not found.");
                navigation.replace('Home');
            } else {
                setUserId(uId);
            }
        };
        loadUser();

        // Disable Hardware Back Button
        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => true);
        return () => backHandler.remove();
    }, []);

    const handleComplete = async (response: any) => {
        console.log("Stem Assessment Completed. Processing result...");
        const finalData = response?.final || {};
        const isPass = finalData?.pass || response?.pass || finalData?.quizStatus?.toLowerCase() === 'cleared';

        const questionsData = response?.questions || {};
        const overallData = questionsData?.overall || {};
        const scoredMarks = overallData?.scoredMarks || 0;
        const totalMarks = overallData?.totalMarks || 100;
        const finalScorePercentage = overallData?.scaledScore || Math.round((scoredMarks / totalMarks) * 100);
        const correctCount = overallData?.correct || overallData?.right || scoredMarks;

        const resultParams = {
            lessonId: finalLessonId,
            moodleCourseId: finalLessonId,
            quizReportData: response,
            finalResult: isPass ? 'Pass' : 'Fail',
            finalScore: finalScorePercentage,
            correctAnswers: correctCount,
            timeTaken: finalData?.timeTaken || '00m 00s',
            failMessage: finalData?.failReason,
            cooldownDays: finalData?.cooldownDays,
            minimumScore: finalData?.minimumScore
        };

        navigation.replace('StemAssessmentReport', resultParams);
    };

    const engine = useStemAssessmentEngine({
        userId,
        lessonId: finalLessonId,
        onComplete: handleComplete,
        onError: () => navigation.replace('Home')
    });

    // Smooth Animation for Timer Loader
    const animatedProgress = useRef(new Animated.Value(0)).current;
    const [displayAngle, setDisplayAngle] = useState(0);
    const hasInitializedRef = useRef(false);

    useEffect(() => {
        // Init value if not set
        if (engine.progress > 0 && !hasInitializedRef.current) {
            animatedProgress.setValue(engine.progress);
            hasInitializedRef.current = true;
        }

        Animated.timing(animatedProgress, {
            toValue: engine.progress || 0,
            duration: 1000,
            easing: Easing.linear,
            useNativeDriver: false,
        }).start();

        const listenerId = animatedProgress.addListener(({ value }: { value: number }) => {
            setDisplayAngle(value * 3.6);
        });

        return () => animatedProgress.removeListener(listenerId);
    }, [engine.progress]);

    useEffect(() => {
        setLocalQuestionIndex(0);
    }, [engine.currentSectionIndex]);

    const currentSection = engine.currentSection;
    const currentQuestion = currentSection?.questions[localQuestionIndex];

    // Calculate boundaries safely
    let globalOffset = 0;
    if (engine.sections) {
        for (let i = 0; i < engine.currentSectionIndex; i++) {
            if (engine.sections[i]) globalOffset += engine.sections[i].questions.length;
        }
    }

    const isLastQuestion = currentSection && currentSection.questions ? localQuestionIndex === currentSection.questions.length - 1 : false;
    const isLastSection = engine.sections ? engine.currentSectionIndex === engine.sections.length - 1 : false;

    const handleNext = () => {
        const qId = currentQuestion?.id;
        if (!qId) return;
        const hasAnswer = !!engine.responses[qId];
        const isMarked = !!engine.reviewStatus[qId];

        if (!hasAnswer && !isMarked) {
            Alert.alert("Action Required", "Please answer or mark for review.");
            return;
        }

        if (isLastQuestion) {
            setShowSubmitConfirmation(true);
        } else {
            setLocalQuestionIndex(prev => prev + 1);
        }
    };

    const handlePrevious = () => {
        if (localQuestionIndex > 0) {
            setLocalQuestionIndex(prev => prev - 1);
        }
    };

    const handleAnswer = useCallback((optId: string) => {
        if (currentQuestion?.id) {
            engine.saveQuestion(currentQuestion.id, optId);
        }
    }, [currentQuestion?.id, engine.saveQuestion]);

    const handleMarkReview = () => {
        const qId = currentQuestion?.id;
        if (qId) {
            engine.setReviewStatus(prev => ({ ...prev, [qId]: !prev[qId] }));
        }
    };

    // Memoized Answer Options to follow Rules of Hooks
    const renderedOptions = useMemo(() => {
        if (!currentQuestion) return null;
        return currentQuestion.options.map((opt, idx) => (
            <AnswerOption
                key={opt.id}
                optionText={opt.value}
                optionNumber={(idx + 1).toString()}
                isSelected={engine.responses[currentQuestion.id] === opt.id}
                onPress={() => handleAnswer(opt.id)}
            />
        ));
    }, [currentQuestion, engine.responses[currentQuestion?.id || ''], handleAnswer]);

    if (engine.isLoading || !engine.currentSection) {
        return <AssessmentTestScreenSkeleton />;
    }

    if (!currentQuestion) return null;

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            {/* Top Navigation & Timer */}
            <View style={styles.topNavigation}>
                <View style={styles.topNavigationContent}>
                    <View style={styles.timerSection}>
                        <View style={styles.timerContainer}>
                            <View style={styles.clockIconContainer}>
                                <Svg width={40} height={40} viewBox="0 0 32 32">
                                    <Defs>
                                        <ClipPath id="timerClip">
                                            <Path d={describeArc(16, 16, 20, 0, displayAngle)} />
                                        </ClipPath>
                                    </Defs>

                                    {/* Ellipse 452 (Track) */}
                                    <Path
                                        d="M16 0C24.8366 0 32 7.16344 32 16C32 24.8366 24.8366 32 16 32C7.16344 32 0 24.8366 0 16C0 7.16344 7.16344 0 16 0ZM16 29.5088C23.4607 29.5088 29.5088 23.4607 29.5088 16C29.5088 8.53927 23.4607 2.49116 16 2.49116C8.53927 2.49116 2.49116 8.53928 2.49116 16C2.49116 23.4607 8.53928 29.5088 16 29.5088Z"
                                        fill={colors.tableHeaderBlue}
                                    />

                                    {/* Ellipse 451 (Progress) wrapped in ClipPath */}
                                    <G clipPath="url(#timerClip)">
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
                                <Text style={styles.timerText}>{engine.timeFormatted}</Text>
                                <Text style={styles.timerLabel}>
                                    Time Remaining For {currentSection.title}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

                {isMenuExpanded && (
                    <View style={styles.menuContent}>
                        <View style={styles.testInfo}>
                            <Text style={styles.testSubtitle}>STEM ASSESSMENT</Text>
                            <Text style={styles.testTitle}>
                                Part {engine.currentSectionIndex + 1} of {engine.sections.length}: {currentSection.title}
                            </Text>
                        </View>

                        <View style={styles.sectionGroup}>
                            {/* <Text style={styles.sectionHeader}>
                                    {currentSection.title} (Active)
                                </Text> */}
                            <ScrollView
                                style={styles.sectionGridScrollContainer}
                                showsVerticalScrollIndicator={true}
                                nestedScrollEnabled={true}
                            >
                                <View style={styles.sectionGrid}>
                                    {currentSection.questions.map((q, idx) => {
                                        const qGlobalIndex = globalOffset + idx;
                                        const isCurrent = idx === localQuestionIndex;
                                        return (
                                            <TouchableOpacity
                                                key={q.id}
                                                onPress={() => setLocalQuestionIndex(idx)}
                                            >
                                                <UnifiedQuestionTag
                                                    index={qGlobalIndex}
                                                    questionNo={(idx + 1).toString()}
                                                    visited={true}
                                                    answered={!!engine.responses[q.id]}
                                                    markedForReview={!!engine.reviewStatus[q.id]}
                                                    isCurrent={isCurrent}
                                                    size={36}
                                                />
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            </ScrollView>
                        </View>

                        <TouchableOpacity
                            style={styles.submitButton}
                            onPress={() => setShowSubmitConfirmation(true)}
                        >
                            <Text style={styles.submitButtonText}>
                                Submit Test
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>

            {/* Visual Tab for Menu Toggle */}
            <TouchableOpacity
                style={styles.menuToggle}
                onPress={() => setIsMenuExpanded(!isMenuExpanded)}
                activeOpacity={0.9}
            >
                <View style={[styles.menuToggleTab, isMenuExpanded && styles.chevronRotated]}>
                    <DownwardArrow size={24} />
                </View>
            </TouchableOpacity>

            {/* Question Content */}
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {currentQuestion.hasPassage && (
                    <View style={styles.passageSection}>
                        <Text style={styles.passageInstruction}>Read the information:</Text>
                        <Text style={styles.passageText}>{currentQuestion.passageText}</Text>
                    </View>
                )}

                <View style={[styles.questionSection, !currentQuestion.hasPassage && styles.questionSectionNoPassage]}>
                    <View style={styles.questionHeader}>
                        <Text style={styles.questionCategory}>{currentQuestion.category || "PASSAGE SINGLE CHOICE QUESTION"}</Text>
                        <Text style={styles.questionText}>{currentQuestion.text}</Text>
                    </View>

                    <View style={styles.answerOptions}>
                        {renderedOptions}
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Nav */}
            <View style={styles.bottomNavigation}>
                <TouchableOpacity
                    style={styles.markForReviewButton}
                    onPress={handleMarkReview}
                    activeOpacity={0.7}
                >
                    <Flag
                        size={20}
                        color={colors.primaryBlue}
                        fill={engine.reviewStatus[currentQuestion.id] ? colors.primaryBlue : 'transparent'}
                    />
                    <Text style={styles.markForReviewText}>Mark For Review</Text>
                </TouchableOpacity>

                <View style={styles.navButtons}>
                    <TouchableOpacity
                        style={[
                            styles.previousButton,
                            localQuestionIndex === 0 && { borderColor: colors.lightGrey, opacity: 0.5 }
                        ]}
                        onPress={handlePrevious}
                        disabled={localQuestionIndex === 0}
                    >
                        <Text style={[
                            styles.previousButtonText,
                            localQuestionIndex === 0 && { color: colors.textGrey }
                        ]}>Previous</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.nextButton,
                            !engine.responses[currentQuestion.id] && { opacity: 0.5 }
                        ]}
                        onPress={handleNext}
                        activeOpacity={0.8}
                        disabled={!engine.responses[currentQuestion.id]}
                    >
                        <Text style={styles.nextButtonText}>
                            {isLastQuestion ? (isLastSection ? "Submit" : "Next Section") : "Next"}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>

            <SubmitTestConfirmationModal
                visible={showSubmitConfirmation}
                unansweredCount={currentSection.questions.filter(q => !engine.responses[q.id]).length}
                reviewMarkedCount={currentSection.questions.filter(q => engine.reviewStatus[q.id]).length}
                onConfirm={() => {
                    setShowSubmitConfirmation(false);
                    engine.submitSection();
                }}
                onCancel={() => setShowSubmitConfirmation(false)}
                isSubmitting={engine.isSubmitting}
            />
        </SafeAreaView >
    );
};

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
    },
    timerSection: {
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    timerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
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

    // Menu Overlay and Toggle
    menuContent: {
        width: '100%',
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 24,
        gap: 20,
        borderTopWidth: 1,
        borderColor: colors.lightGrey,
        backgroundColor: colors.white,
    },
    menuToggle: {
        alignItems: 'center',
        justifyContent: 'flex-start',
        marginTop: -1, // Overlap the border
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

    testInfo: {
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 4,
    },
    testSubtitle: {
        ...typography.s1Regular,
        color: colors.textGrey,
    },
    testTitle: {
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
        paddingBottom: 4,
    },
    sectionGridScrollContainer: {
        maxHeight: 200,
        width: '100%',
    },
    submitButton: {
        borderWidth: 1,
        borderColor: colors.primaryBlue,
        borderRadius: borderRadius.input,
        paddingHorizontal: 24,
        paddingVertical: 12,
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
    },
    submitButtonText: {
        ...typography.p4SemiBold,
        color: colors.primaryBlue,
    },

    // Content Styles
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
    passageText: {
        ...typography.p3Regular,
        color: colors.textGrey,
    },
    questionSection: {
        gap: 24,
    },
    questionSectionNoPassage: {
        gap: 24,
    },
    questionHeader: {
        gap: 4,
    },
    questionCategory: {
        ...typography.s1Regular,
        color: colors.textGrey,
        textTransform: 'uppercase',
    },
    questionText: {
        ...typography.p4SemiBold,
        fontSize: 16,
        lineHeight: 22,
        color: colors.primaryDarkBlue,
    },
    answerOptions: {
        gap: 16,
    },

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
});

export default StemAssessmentTestScreen;
