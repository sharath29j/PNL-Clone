import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { colors, typography } from '../../styles/theme';
import RoleExplorationService from '../../api/role-exploration';
import Header from '../../features/home/components/Header';
import BreadcrumbBar from '../../features/assessments/components/BreadcrumbBar';
import Storage from '../../utils/storage';

// Assets
import Frame16417Svg from '../../../assets/Frame 16417.svg';
import Group186Svg from '../../../assets/rightsideArrow.svg'; // Using as play icon based on Figma Group 186 reference
import ClockIconSvg from '../../../assets/timer.svg';
import BookIconSvg from '../../../assets/degreeCourse.svg';
import UsersIconSvg from '../../../assets/mdi_comma.svg';
import GreaterIcon from '../../components/common/GreaterIcon';
import { SvgUri } from 'react-native-svg';

// Figma Assets for Course at a Glance
const CIRCLE_BG = 'http://localhost:3845/assets/1e13e4f412b0ffcc7cf3e811b3f5f79dc6c829db.svg';
const STUDENT_IMG = 'http://localhost:3845/assets/899e35aa04292a3beb5c27f7008a38960e4677a9.png';
const ARROW_RIGHT = 'http://localhost:3845/assets/7cfecc5500db7ee29836d3bc852d103e09a8084a.svg';
const CERTIFICATE_IMG = 'http://localhost:3845/assets/a87cbb9284871d8b6eb4e3f2fdd4c2f9d7ade312.png';
const INDUSTRY_IMG = 'http://localhost:3845/assets/0d416e301f82b724cc53795cf892234505b9a956.png';
const DISCUSSION_IMG = 'http://localhost:3845/assets/22eba7a1ec1f5d18ea7ef53bddb6658689d03335.png';

const GLANCE_ICONS = [
    { url: 'http://localhost:3845/assets/e3e4a0a91a664cf44dd78435952da2d3b5ec3b59.svg', top: '0%', left: '46%' }, // Cap
    { url: 'http://localhost:3845/assets/72b942bf3348bd1c1cb6eefac157d689560fe7d7.svg', top: '15%', left: '80%' }, // Checklist
    { url: 'http://localhost:3845/assets/fe2552c6c854991d5eaad0b782c6f8b9b43ac92b.svg', top: '48%', left: '92%' }, // Chart
    { url: 'http://localhost:3845/assets/386684fe6ae620caf803eabdd240cd3fd7a044af.svg', top: '80%', left: '80%' }, // Play
    { url: 'http://localhost:3845/assets/54721d2389da234377f362338073b422d2b27716.svg', top: '94%', left: '46%' }, // Chat
    { url: 'http://localhost:3845/assets/4f1b2663a2014197c148b3c117421e32158c9a82.svg', top: '80%', left: '12%' }, // Reward
    { url: 'http://localhost:3845/assets/a2ab5e761ab74de708e2f25a26ebf0f9689476bf.svg', top: '48%', left: '0%' }, // ID
    { url: 'http://localhost:3845/assets/fff62ad64b86d73d39dbddbde70b839e807808dd.svg', top: '15%', left: '12%' }, // Search
];

const GLANCE_CARDS = [
    {
        title: 'Self- Paced Courses',
        description: '58 hours of Self-Learning at own pace',
        icon: 'http://localhost:3845/assets/72b942bf3348bd1c1cb6eefac157d689560fe7d7.svg',
        bgColor: '#e9f4f1'
    },
    {
        title: 'Assignments, MCQs & Challenges',
        description: 'Test your skills and practice',
        icon: 'http://localhost:3845/assets/6b432ab5563bd8fa3e7e52ece1a3cc13870d93f9.svg',
        bgColor: '#eeefff'
    }
];

type LearningJourneyRouteProp = RouteProp<RootStackParamList, 'LearningJourney'>;

const LearningJourneyScreen: React.FC = () => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const route = useRoute<LearningJourneyRouteProp>();
    const { roleId } = route.params;

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);
    const [expandedStages, setExpandedStages] = useState<Set<number>>(new Set([0]));

    useEffect(() => {
        fetchLearningJourney();
    }, [roleId]);

    const fetchLearningJourney = async () => {
        try {
            setLoading(true);
            setError(null);

            const userId = await Storage.getItem('userId');

            // Using placeholder domainId as per user request example
            const response = await RoleExplorationService.getLearningJourneyCourseList({
                roleId: roleId,
                domainId: "DOMAIN000001",
                userId: userId || "627fe1f1-2410-4c9a-a326-8fb3a1fad4e3"
            });

            setData(response);
        } catch (err: any) {
            console.error('Learning Journey API error:', err);
            setError('Failed to load learning journey. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const toggleStage = (index: number) => {
        setExpandedStages(prev => {
            const next = new Set(prev);
            if (next.has(index)) {
                next.delete(index);
            } else {
                next.add(index);
            }
            return next;
        });
    };

    const handleProfilePress = () => navigation.navigate('Profile');
    const handleNotificationPress = () => navigation.navigate('Notifications');
    const handleLogoPress = () => navigation.navigate('Home');

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <Header onProfilePress={handleProfilePress} onLogoPress={handleLogoPress} />
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={colors.primaryBlue} />
                </View>
            </SafeAreaView>
        );
    }

    if (error || !data) {
        return (
            <SafeAreaView style={styles.container}>
                <Header onProfilePress={handleProfilePress} onLogoPress={handleLogoPress} />
                <View style={styles.centerContainer}>
                    <Text style={styles.errorText}>{error || 'Something went wrong'}</Text>
                </View>
            </SafeAreaView>
        );
    }

    const { roleDetails, curriculam } = data;

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <Header
                onProfilePress={handleProfilePress}
                onNotificationPress={handleNotificationPress}
                onLogoPress={handleLogoPress}
            />
            <BreadcrumbBar items={['Your Learning Journey', 'Learning Path']} />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Video Header Card */}
                <View style={styles.headerCard}>
                    <View style={styles.videoThumbnail}>
                        {Frame16417Svg ? (
                            <Frame16417Svg width="100%" height={215} />
                        ) : (
                            <View style={[styles.videoPlaceholder, { height: 215 }]} />
                        )}
                        <View style={styles.playOverlay}>
                            <View style={styles.playCircle}>
                                {Group186Svg ? <Group186Svg width={32} height={32} fill={colors.white} /> : null}
                            </View>
                        </View>
                    </View>

                    <View style={styles.headerInfo}>
                        <View style={styles.roleBadge}>
                            <Text style={styles.roleBadgeText}>ROLE</Text>
                        </View>
                        <Text style={styles.roleTitle}>{roleDetails?.title}</Text>
                        <Text style={styles.roleDescription}>{roleDetails?.description}</Text>

                        <View style={styles.statsRow}>
                            <View style={styles.statItem}>
                                <ClockIconSvg width={16} height={16} fill={colors.textGrey} />
                                <Text style={styles.statText}>{roleDetails?.duration} of learning</Text>
                            </View>
                            <View style={styles.statItem}>
                                <BookIconSvg width={16} height={16} />
                                <Text style={styles.statText}>{roleDetails?.courseCount} Courses</Text>
                            </View>
                        </View>

                        <View style={styles.statsRow}>
                            <View style={styles.statItem}>
                                <UsersIconSvg width={16} height={16} fill={colors.textGrey} />
                                <Text style={styles.statText}>{roleDetails?.enrolCount?.toLocaleString()} students enrolled</Text>
                            </View>
                        </View>

                        <TouchableOpacity style={styles.enrollButton}>
                            <Text style={styles.enrollButtonText}>Enroll now</Text>
                        </TouchableOpacity>

                        <Text style={styles.deadlineText}>
                            Last date to enroll <Text style={styles.deadlineBold}>{roleDetails?.lastDate}</Text>
                        </Text>
                    </View>
                </View>

                {/* Learning Path Journey */}
                <View style={styles.journeySection}>
                    <Text style={styles.journeyTitle}>Learning Path Journey</Text>

                    {curriculam?.map((stage: any, sIdx: number) => (
                        <View key={sIdx} style={styles.stageCard}>
                            <TouchableOpacity
                                style={styles.stageHeader}
                                activeOpacity={0.7}
                                onPress={() => toggleStage(sIdx)}
                            >
                                <View style={styles.stageTitleRow}>
                                    <View style={styles.stageIconPlaceholder} />
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.stageTitle}>{stage.stageTitle}</Text>
                                        <View style={styles.stageMetaRow}>
                                            <Text style={styles.stageMetaText}>{stage.courseCount} Courses</Text>
                                            <View style={styles.metaDot} />
                                            <Text style={styles.stageMetaText}>{stage.duration}</Text>
                                        </View>
                                    </View>
                                    <View style={[styles.chevronWrapper, expandedStages.has(sIdx) && styles.chevronRotated]}>
                                        <GreaterIcon size={12} />
                                    </View>
                                </View>
                            </TouchableOpacity>

                            {expandedStages.has(sIdx) && (
                                <View style={styles.stageContent}>
                                    <Text style={styles.stageDescription}>{stage.description}</Text>

                                    <View style={styles.courseList}>
                                        {stage.courses?.map((course: any, cIdx: number) => (
                                            <View key={cIdx} style={styles.courseItem}>
                                                <View style={styles.courseLeft}>
                                                    <View style={styles.courseNumber}>
                                                        <Text style={styles.courseNumberText}>{course.order}</Text>
                                                    </View>
                                                    {cIdx < stage.courses.length - 1 && <View style={styles.courseConnector} />}
                                                </View>
                                                <View style={styles.courseBody}>
                                                    <Text style={styles.courseName}>{course.name}</Text>
                                                    <Text style={styles.courseDesc}>{course.dec}</Text>

                                                    <View style={styles.courseMetrics}>
                                                        <View style={styles.metricItem}>
                                                            <ClockIconSvg width={12} height={12} fill={colors.textGrey} />
                                                            <Text style={styles.metricText}>{course.duration} Mins</Text>
                                                        </View>
                                                        {course.unit > 0 && (
                                                            <View style={styles.metricItem}>
                                                                <Text style={styles.metricText}>{course.unit} Units</Text>
                                                            </View>
                                                        )}
                                                    </View>
                                                </View>
                                            </View>
                                        ))}
                                    </View>
                                </View>
                            )}
                        </View>
                    ))}
                </View>

                {/* The Course at a Glance Section */}
                <View style={styles.glanceSection}>
                    <Text style={styles.glanceTitle}>The Course at a Glance</Text>

                    <View style={styles.diagramContainer}>
                        <View style={styles.circleBgWrapper}>
                            <SvgUri uri={CIRCLE_BG} width={292} height={292} />
                        </View>

                        <Image
                            source={{ uri: STUDENT_IMG }}
                            style={styles.centralStudent}
                            resizeMode="contain"
                        />

                        {GLANCE_ICONS.map((icon, idx) => (
                            <View
                                key={idx}
                                style={[styles.badgeWrapper, { top: icon.top, left: icon.left }]}
                            >
                                <View style={styles.badgeInner}>
                                    <SvgUri uri={icon.url} width={20} height={20} />
                                </View>
                            </View>
                        ))}
                    </View>

                    <View style={styles.glanceCardsRow}>
                        {GLANCE_CARDS.map((card, idx) => (
                            <View key={idx} style={[styles.glanceCard, { backgroundColor: card.bgColor }]}>
                                <View style={styles.glanceCardIcon}>
                                    <SvgUri uri={card.icon} width={24} height={24} />
                                </View>
                                <Text style={styles.glanceCardTitle}>{card.title}</Text>
                                <Text style={styles.glanceCardDesc}>{card.description}</Text>
                            </View>
                        ))}
                    </View>

                    <View style={styles.glancePagination}>
                        <View style={[styles.dot, styles.dotActive]} />
                        <View style={styles.dot} />
                        <View style={styles.dot} />
                    </View>

                    <View style={styles.glanceArrows}>
                        <TouchableOpacity style={styles.arrowButton}>
                            <Image source={{ uri: ARROW_RIGHT }} style={[styles.arrowIcon, { transform: [{ rotate: '180deg' }] }]} />
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.arrowButton, styles.arrowButtonActive]}>
                            <Image source={{ uri: ARROW_RIGHT }} style={styles.arrowIcon} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Certification Section */}
                <View style={[styles.cardBase, styles.certSection]}>
                    <View style={styles.certTextContent}>
                        <Text style={styles.sectionSubtitle}>CERTIFICATION</Text>
                        <Text style={styles.sectionTitleLarge}>Earn your Certification</Text>
                        <Text style={styles.sectionDescText}>
                            This certification acknowledges the successful completion of all required assessments, including assignments, MCQs and challenges.
                        </Text>
                    </View>
                    <Image source={{ uri: CERTIFICATE_IMG }} style={styles.certificateThumb} resizeMode="contain" />
                </View>

                {/* Career & Support Section */}
                <View style={styles.supportCardsRow}>
                    <View style={[styles.supportCard, { backgroundColor: '#fff9ef' }]}>
                        <Text style={styles.cardSubtitle}>INDUSTRY PROFILE</Text>
                        <Text style={styles.cardTitle}>Ready to Apply Your Skills</Text>
                        <Text style={styles.cardDesc}>
                            Explore your Industry Profile to discover career opportunities and industry insights.
                        </Text>
                        <TouchableOpacity style={styles.supportButton}>
                            <Text style={styles.supportButtonText}>View Industry Profile</Text>
                        </TouchableOpacity>
                        <Image source={{ uri: INDUSTRY_IMG }} style={styles.supportIllustration} resizeMode="contain" />
                    </View>

                    <View style={[styles.supportCard, { backgroundColor: '#f3f4ff' }]}>
                        <Text style={styles.cardSubtitlePrimary}>DISCUSSION GROUP</Text>
                        <Text style={styles.cardTitle}>Join our Discussion Forums</Text>
                        <Text style={styles.cardDesc}>
                            Discover our tailored learning course designed specifically for aspiring ADAS Engineers.
                        </Text>
                        <TouchableOpacity style={styles.supportButton}>
                            <Text style={styles.supportButtonText}>Join Now</Text>
                        </TouchableOpacity>
                        <Image source={{ uri: DISCUSSION_IMG }} style={styles.supportIllustration} resizeMode="contain" />
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f6f9fc',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: 24,
        paddingBottom: 40,
    },
    headerCard: {
        backgroundColor: '#d7f4ff',
        borderRadius: 12,
        overflow: 'hidden',
        marginBottom: 32,
    },
    videoThumbnail: {
        width: '100%',
        height: 215,
        position: 'relative',
    },
    videoPlaceholder: {
        backgroundColor: '#00213d',
    },
    playOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
    },
    playCircle: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.4)',
    },
    headerInfo: {
        padding: 16,
    },
    roleBadge: {
        backgroundColor: '#beedff',
        paddingHorizontal: 8,
        paddingVertical: 6,
        borderRadius: 4,
        alignSelf: 'flex-start',
        marginBottom: 16,
    },
    roleBadgeText: {
        ...typography.s2SemiBold,
        color: '#0b6aea',
        letterSpacing: 0.6,
        fontSize: 12,
    },
    roleTitle: {
        ...typography.h6,
        color: '#00213d',
        marginBottom: 12,
    },
    roleDescription: {
        ...typography.p4,
        color: '#525252',
        lineHeight: 20,
        marginBottom: 24,
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 20,
        marginBottom: 12,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    statText: {
        ...typography.p4,
        color: '#525252',
    },
    enrollButton: {
        backgroundColor: '#0b6aea',
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 12,
    },
    enrollButtonText: {
        ...typography.p4SemiBold,
        color: colors.white,
    },
    deadlineText: {
        textAlign: 'center',
        fontSize: 12,
        color: '#525252',
    },
    deadlineBold: {
        fontWeight: 'bold',
    },
    journeySection: {
        gap: 16,
    },
    journeyTitle: {
        ...typography.p2Bold,
        color: colors.primaryDarkBlue,
        marginBottom: 8,
    },
    stageCard: {
        backgroundColor: colors.white,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e2ebf3',
        overflow: 'hidden',
    },
    stageHeader: {
        padding: 16,
    },
    stageTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    stageIconPlaceholder: {
        width: 44,
        height: 44,
        borderRadius: 8,
        backgroundColor: '#f0f7ff',
    },
    stageTitle: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
        fontSize: 16,
    },
    stageMetaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 4,
    },
    stageMetaText: {
        fontSize: 12,
        color: colors.textGrey,
    },
    metaDot: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
        backgroundColor: colors.lightGrey,
    },
    chevronWrapper: {
        transform: [{ rotate: '90deg' }],
    },
    chevronRotated: {
        transform: [{ rotate: '270deg' }],
    },
    stageContent: {
        paddingHorizontal: 16,
        paddingBottom: 24,
    },
    stageDescription: {
        fontSize: 13,
        color: colors.textGrey,
        lineHeight: 18,
        marginBottom: 20,
    },
    courseList: {
        gap: 0,
    },
    courseItem: {
        flexDirection: 'row',
        gap: 12,
    },
    courseLeft: {
        alignItems: 'center',
        width: 24,
    },
    courseNumber: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#0b6aea10',
        borderWidth: 1,
        borderColor: '#0b6aea',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
    },
    courseNumberText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#0b6aea',
    },
    courseConnector: {
        width: 1,
        flex: 1,
        backgroundColor: '#e2ebf3',
        marginVertical: 4,
    },
    courseBody: {
        flex: 1,
        paddingBottom: 20,
    },
    courseName: {
        ...typography.p4SemiBold,
        color: colors.primaryDarkBlue,
        marginBottom: 4,
    },
    courseDesc: {
        fontSize: 12,
        color: colors.textGrey,
        marginBottom: 8,
        lineHeight: 16,
    },
    courseMetrics: {
        flexDirection: 'row',
        gap: 12,
    },
    metricItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metricText: {
        fontSize: 11,
        color: colors.textGrey,
    },
    errorText: {
        color: colors.error,
        textAlign: 'center',
    },
    // Glance Section Styles
    glanceSection: {
        marginTop: 48,
        alignItems: 'center',
        paddingBottom: 40,
    },
    glanceTitle: {
        ...typography.p2Bold,
        color: colors.primaryDarkBlue,
        textAlign: 'center',
        marginBottom: 32,
    },
    diagramContainer: {
        width: 328,
        height: 328,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 40,
    },
    circleBgWrapper: {
        position: 'absolute',
        opacity: 0.6,
    },
    centralStudent: {
        width: 170,
        height: 196,
        zIndex: 2,
    },
    badgeWrapper: {
        position: 'absolute',
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 3,
    },
    badgeInner: {
        width: 36,
        height: 36,
        borderRadius: 8,
        backgroundColor: colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    glanceCardsRow: {
        flexDirection: 'row',
        gap: 12,
        width: '100%',
    },
    glanceCard: {
        flex: 1,
        padding: 16,
        borderRadius: 12,
        minHeight: 160,
    },
    glanceCardIcon: {
        marginBottom: 16,
    },
    glanceCardTitle: {
        ...typography.p4SemiBold,
        color: '#00213d',
        marginBottom: 8,
        fontSize: 16,
    },
    glanceCardDesc: {
        fontSize: 13,
        color: '#525252',
        lineHeight: 18,
    },
    glancePagination: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 24,
        justifyContent: 'center',
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#e2ebf3',
    },
    dotActive: {
        backgroundColor: '#adb5bd',
    },
    glanceArrows: {
        flexDirection: 'row',
        gap: 16,
        marginTop: 24,
        justifyContent: 'center',
    },
    arrowButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: '#e2ebf3',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.white,
    },
    arrowButtonActive: {
        borderColor: '#0b6aea',
    },
    arrowIcon: {
        width: 24,
        height: 24,
    },
    // Shared Card Styles
    cardBase: {
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 24,
        borderWidth: 1,
        borderColor: '#e2ebf3',
        marginBottom: 24,
    },
    // Certification
    certSection: {
        backgroundColor: '#f8f9fa',
        marginTop: 60,
    },
    certTextContent: {
        marginBottom: 20,
    },
    sectionSubtitle: {
        ...typography.s2SemiBold,
        color: '#80919f',
        letterSpacing: 0.6,
        marginBottom: 8,
        fontSize: 12,
    },
    sectionTitleLarge: {
        ...typography.h5,
        color: colors.primaryDarkBlue,
        marginBottom: 12,
        fontSize: 24,
    },
    sectionDescText: {
        ...typography.p3Regular,
        color: '#696a6f',
        lineHeight: 25,
        fontSize: 16,
    },
    certificateThumb: {
        width: '100%',
        height: 200,
        backgroundColor: colors.white,
        borderRadius: 8,
    },
    // Support Cards
    supportCardsRow: {
        flexDirection: 'column',
        gap: 24,
        marginTop: 32,
    },
    supportCard: {
        padding: 24,
        borderRadius: 16,
        minHeight: 380,
    },
    cardSubtitle: {
        fontSize: 12,
        fontWeight: '600',
        color: '#d4a017',
        letterSpacing: 0.6,
        marginBottom: 12,
    },
    cardSubtitlePrimary: {
        fontSize: 12,
        fontWeight: '600',
        color: '#0b6aea',
        letterSpacing: 0.6,
        marginBottom: 12,
    },
    cardTitle: {
        ...typography.p2Bold,
        color: colors.primaryDarkBlue,
        marginBottom: 12,
        fontSize: 22,
    },
    cardDesc: {
        ...typography.p4,
        color: '#525252',
        lineHeight: 20,
        marginBottom: 24,
    },
    supportButton: {
        backgroundColor: '#eef3f7',
        alignSelf: 'flex-start',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
        marginBottom: 20,
    },
    supportButtonText: {
        ...typography.p4SemiBold,
        color: '#525252',
        fontSize: 13,
    },
    supportIllustration: {
        width: '100%',
        height: 180,
        marginTop: 'auto',
    },
});

export default LearningJourneyScreen;
