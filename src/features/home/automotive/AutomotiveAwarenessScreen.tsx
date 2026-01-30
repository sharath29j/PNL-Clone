import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, LayoutAnimation, Platform, UIManager, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { colors, typography, shadows } from '../../../styles/theme';
import Header from '../components/Header';
import BreadcrumbBar from '../../assessments/components/BreadcrumbBar';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import HomeService from '../../../api/home';
import LessonItem from './LessonItem';
import { findResumeLesson } from '../../../utils/courseHelpers';
import LockedLessonAlert from '../../../components/common/LockedLessonAlert';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

import { CourseViewResponse, Module as ApiModule, Lesson as ApiLesson } from '../../../store/useCourseStore';

interface ViewLesson {
    id: string;
    title: string;
    duration?: string;
    type?: 'video' | 'article' | 'quiz' | 'assignment';
    isCompleted?: boolean;
    isLocked?: boolean;
}

interface ViewModule {
    id: string;
    title: string;
    description?: string;
    duration?: string;
    progress?: number;
    lessons: ViewLesson[];
    isExpanded?: boolean;
}

const AutomotiveAwarenessScreen: React.FC = () => {
    const route = useRoute();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const params = route.params as { courseId: string; viewOnly?: boolean; rewatchMode?: boolean } | undefined;
    const courseId = params?.courseId || '';
    const isRewatch = params?.rewatchMode || false;
    const isViewOnly = params?.viewOnly || false;

    const [courseData, setCourseData] = useState<CourseViewResponse | null>(null);
    const [modules, setModules] = useState<ViewModule[]>([]);
    const [loading, setLoading] = useState(true);
    const [showLockedAlert, setShowLockedAlert] = useState(false);

    const defaultSkills = ["UX Design", "Prototyping", "Wireframing", "UX Research", "Usability Testing"];

    useEffect(() => {
        const fetchCourse = async () => {
            if (!courseId) {
                setLoading(false);
                return;
            }

            try {
                // If in rewatch mode, we call course-view as per rule #1
                const response = await HomeService.getCourseView(courseId);
                const data: CourseViewResponse = response.data || response;
                setCourseData(data);

                const rawModules = data.module || [];
                const parsedModules: ViewModule[] = rawModules.map((m, index) => {
                    const totalLessons = m.lessons?.length || 0;
                    const completedLessons = m.lessons?.filter(l => l.completionStatus === 'completed').length || 0;
                    const modProgress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

                    return {
                        id: m.unitId || `module-${index}`,
                        title: m.name || `Module ${index + 1}`,
                        description: m.summary || '',
                        duration: m.duration || '',
                        progress: modProgress,
                        isExpanded: index === 0,
                        lessons: (m.lessons || []).map(l => {
                            let type: 'video' | 'article' | 'quiz' | 'assignment' = 'article';
                            const lowerType = (l.type || l.lessonType || '').toLowerCase();
                            const lowerTitle = (l.name || '').toLowerCase();

                            if (lowerType.includes('video')) type = 'video';
                            else if (lowerType.includes('quiz') || lowerTitle.includes('quiz') || lowerTitle.includes('test')) type = 'quiz';
                            else if (lowerType.includes('assign') || lowerTitle.includes('assignment')) type = 'assignment';
                            else if (lowerType.includes('article') || lowerType.includes('read')) type = 'article';

                            return {
                                id: l.lessonId,
                                title: l.name,
                                duration: l.duration,
                                type: type,
                                isCompleted: l.completionStatus === 'completed',
                                isLocked: l.isLocked,
                            };
                        })
                    };
                });
                setModules(parsedModules);
                console.log('Automotive Parse Result - Modules:', JSON.stringify(parsedModules));
            } catch (err) {
                console.error('AutomotiveAwarenessScreen Fetch Error:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchCourse();
    }, [courseId]);

    const toggleModule = (index: number) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setModules(prev => prev.map((m, i) => i === index ? { ...m, isExpanded: !m.isExpanded } : m));
    };

    const handleStartLesson = (lessonId: string, type: string, isLocked: boolean = false, viewOnly: boolean = false, title?: string, duration?: string) => {
        // GLOBAL ROUTING GUARD (FIX 3)
        // Locked content must NEVER open.
        if (isLocked) {
            setShowLockedAlert(true);
            return;
        }

        if (!lessonId) return;

        const navParams = {
            courseId,
            lessonId,
            viewOnly: viewOnly || isViewOnly,
            rewatchMode: isRewatch,
            title,
            duration,
            lessonType: type,
        };

        // Route based on type
        switch (type) {
            case 'quiz':
                navigation.navigate('AutomotiveQuizInstructions', {
                    ...navParams,
                    title: title || 'General Automotive Quiz',
                    description: 'Test your knowledge about the automotive industry.',
                    lessonType: type
                });
                break;
            case 'assignment':
                navigation.navigate('AssignmentInstructions', navParams);
                break;
            case 'video':
            case 'article':
            case 'read':
            default:
                navigation.navigate('ReadDifferentPlayers', navParams);
                break;
        }
    };

    const handleMainCTA = () => {
        // START LEARNING LOGIC (FIX 2)
        // Always use Strict Resume Engine from shared helper.
        if (!courseData) {
            return;
        }

        const targetLesson = findResumeLesson(courseData);

        if (targetLesson) {
            let type: string = 'article';
            const lowerType = (targetLesson.type || targetLesson.lessonType || '').toLowerCase();
            const lowerTitle = (targetLesson.name || '').toLowerCase();

            if (lowerType.includes('video')) type = 'video';
            else if (lowerType.includes('quiz') || lowerTitle.includes('quiz') || lowerTitle.includes('test')) type = 'quiz';
            else if (lowerType.includes('assign') || lowerTitle.includes('assignment')) type = 'assignment';

            handleStartLesson(targetLesson.lessonId, type, targetLesson.isLocked, false, targetLesson.name, targetLesson.duration);
        } else {
            // Course Complete case or Error (No unlocked lessons found?)
            if (percent === 100) {
                // Should use Rewatch logic
                handleRewatchCourse();
                return;
            }
            // Fallback
            Alert.alert("Info", "Select a lesson to start from the list.");
        }
    };

    const handleRewatchCourse = async () => {
        // REWATCH MODE: View Only. No backend resets.
        // 1. Call course view API again (Authority sync)
        if (courseId) {
            try {
                await HomeService.getCourseView(courseId);
            } catch (error) {
                console.error('[Rewatch] Course validation failed:', error);
            }
        }
        // Navigate to the absolute first lesson in rewatch mode.
        if (modules.length > 0 && modules[0].lessons.length > 0) {
            const firstLesson = modules[0].lessons[0];
            handleStartLesson(firstLesson.id, firstLesson.type || 'video', false, true, firstLesson.title, firstLesson.duration);
        } else {
            Alert.alert("Error", "No content available to rewatch.");
        }
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <Header />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primaryBlue} />
                </View>
            </SafeAreaView>
        );
    }

    const title = courseData?.name || 'Automotive Industry Awareness';
    const summary = courseData?.summary || 'The intent of this awareness course is to help the students understand all that is needed to know about the industry in which they will work in the future and progress their career.';
    const percent = courseData?.percent || 0;
    const skills = courseData?.skills || defaultSkills;

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <LockedLessonAlert visible={showLockedAlert} onClose={() => setShowLockedAlert(false)} />
            <Header onProfilePress={() => navigation.navigate('Profile')} onLogoPress={() => navigation.navigate('Home')} />
            <BreadcrumbBar items={['Your Learning Journey', title]} />

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={styles.mainCard}>
                    <Text style={styles.label}>LEARNING PATH</Text>
                    <Text style={styles.courseTitle}>{title}</Text>
                    <Text style={styles.courseSummary}>{summary}</Text>

                    <Text style={styles.skillsLabel}>Key Skills:</Text>
                    <View style={styles.skillsContainer}>
                        {skills.map((skill, i) => (
                            <View key={i} style={styles.skillChip}>
                                <Text style={styles.skillText}>{skill}</Text>
                            </View>
                        ))}
                    </View>

                    <View style={styles.metaRow}>
                        <Text style={styles.metaText}>{courseData?.noOfModules || modules.length} Modules</Text>
                        <View style={styles.dot} />
                        <Text style={styles.metaText}>Beginner</Text>
                        <View style={styles.dot} />
                        <Text style={styles.metaText}>{courseData?.duration || '3 hours'}</Text>
                    </View>

                    {percent > 0 && (
                        <View style={styles.mainProgressContainer}>
                            <Text style={styles.progressText}>{percent}% complete</Text>
                            <View style={styles.progressBarBg}>
                                <View style={[styles.progressBarFill, { width: `${percent}%` }]} />
                            </View>
                        </View>
                    )}

                    <TouchableOpacity
                        style={[styles.resumeButton, percent === 100 && styles.rewatchButton]}
                        onPress={percent === 100 ? handleRewatchCourse : handleMainCTA}
                    >
                        <Text style={[styles.resumeButtonText, percent === 100 && styles.rewatchButtonText]}>
                            {percent === 100 ? 'Re-watch Course' : (percent > 0 ? 'Resume Learning' : 'Start Learning')}
                        </Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.journeySection}>
                    <Text style={styles.journeyTitle}>Learning Path Journey</Text>
                    <View style={styles.modulesList}>
                        {modules.map((module, index) => (
                            <View key={module.id} style={styles.moduleCard}>
                                <TouchableOpacity style={styles.moduleHeader} onPress={() => toggleModule(index)}>
                                    <Text style={styles.moduleTitle}>{module.title}</Text>
                                    {module.isExpanded ? <ChevronUp size={24} color={colors.primaryDarkBlue} /> : <ChevronDown size={24} color={colors.primaryDarkBlue} />}
                                </TouchableOpacity>

                                {module.isExpanded && (
                                    <View style={styles.expandedContent}>
                                        {/* Removed Module Status Section (Progress/Resume) to match Figma Node 7381-72826 */}

                                        {module.description ? <Text style={styles.moduleDescription}>{module.description}</Text> : null}
                                        <Text style={styles.moduleDuration}>{module.duration}</Text>
                                        <View style={styles.divider} />

                                        <View style={styles.lessonsList}>
                                            {module.lessons.map(lesson => (
                                                <LessonItem
                                                    key={lesson.id}
                                                    lesson={{
                                                        id: lesson.id,
                                                        title: lesson.title,
                                                        duration: lesson.duration,
                                                        type: lesson.type || 'article',
                                                        isCompleted: lesson.isCompleted,
                                                        isLocked: lesson.isLocked,
                                                    }}
                                                    onPress={(id, type) => handleStartLesson(id, type, lesson.isLocked, false, lesson.title, lesson.duration)}
                                                />
                                            ))}
                                        </View>
                                    </View>
                                )}
                            </View>
                        ))}
                    </View>
                </View>
                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F5F5' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    scrollContent: { padding: 16 },
    mainCard: { backgroundColor: colors.white, borderRadius: 16, padding: 24, marginBottom: 24 },
    label: { ...typography.s1Regular, color: colors.textGrey, marginBottom: 8, textTransform: 'uppercase' },
    courseTitle: { ...typography.h6, color: colors.primaryDarkBlue, marginBottom: 12 },
    courseSummary: { ...typography.p3Regular, color: colors.textGrey, marginBottom: 24 },
    skillsLabel: { ...typography.p4SemiBold, color: colors.primaryDarkBlue, marginBottom: 12 },
    skillsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 },
    skillChip: { backgroundColor: '#f2f7fe', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 30 },
    skillText: { ...typography.s1Regular, color: colors.primaryBlue },
    metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
    metaText: { ...typography.s1Regular, color: colors.textGrey },
    dot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#D9D9D9', marginHorizontal: 8 },
    resumeButton: { backgroundColor: colors.primaryBlue, borderRadius: 8, height: 48, alignItems: 'center', justifyContent: 'center', width: '100%' },
    resumeButtonText: { ...typography.p3Bold, color: colors.white },
    journeySection: { marginBottom: 20 },
    journeyTitle: { ...typography.h6, fontSize: 18, color: colors.primaryDarkBlue, marginBottom: 16 },
    modulesList: { gap: 16 },
    moduleCard: { backgroundColor: colors.white, borderRadius: 12, marginBottom: 16 },
    moduleHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, minHeight: 64 },
    moduleTitle: { ...typography.p3Bold, color: colors.primaryDarkBlue, flex: 1 },
    expandedContent: { paddingHorizontal: 24, paddingBottom: 24 },
    moduleStatusSection: { marginBottom: 20 },
    progressText: { ...typography.s1Regular, color: colors.textGrey, marginBottom: 8 },
    progressBarBg: { height: 6, backgroundColor: colors.lightGrey, borderRadius: 3, width: '100%', marginBottom: 20, overflow: 'hidden' },
    progressBarFill: { height: '100%', backgroundColor: colors.primaryBlue, borderRadius: 3 },
    moduleResumeButton: { backgroundColor: colors.primaryBlue, borderRadius: 8, height: 44, alignItems: 'center', justifyContent: 'center', width: '100%' },
    moduleResumeButtonText: { ...typography.p3Bold, fontSize: 14, color: colors.white },
    moduleDescription: { ...typography.p4, color: colors.textGrey, marginBottom: 16, lineHeight: 22 },
    moduleDuration: { ...typography.s1Regular, color: colors.textGrey, marginBottom: 24 },
    divider: { height: 1, backgroundColor: '#F1F5F9', marginBottom: 16 },
    lessonsList: {},
    mainProgressContainer: { marginBottom: 20 },
    rewatchButton: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.primaryBlue },
    rewatchButtonText: { color: colors.primaryBlue },
});

export default AutomotiveAwarenessScreen;
