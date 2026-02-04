import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors, typography, spacing } from '../../../styles/theme';
import Header from '../components/Header';
import BreadcrumbBar from '../../assessments/components/BreadcrumbBar';
import { HomeService } from '../../../api/home';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { RoleRecommendationSkeleton } from './role-skeleton/RoleRecommendationSkeleton';
import StrengthsToggle, { ToggleOption } from '../components/role-recommendation/StrengthsToggle';
import RadarChart from '../components/role-recommendation/RadarChart';
import StrengthDescription from '../components/role-recommendation/StrengthDescription';
import RoleRecommendationCard from '../components/role-recommendation/RoleRecommendationCard';
import FAQAccordionItem from '../components/role-recommendation/FAQAccordionItem';

type NavigationProp = StackNavigationProp<RootStackParamList, 'RoleRecommendation'>;

interface FAQ {
    id: number;
    tag: string;
    page: string;
    question: string;
    answer: string;
}

interface StrengthData {
    label: string;
    value: number;
    abbreviation: string;
    description: string;
}

interface RoleData {
    id: string;
    icon?: string;
    matchPercentage: number;
    title: string;
    description: string;
    skills: string[];
}

interface RoleRecommendationData {
    strengths?: {
        skills?: StrengthData[];
        knowledge?: StrengthData[];
    };
    roles?: RoleData[];
    faqs?: FAQ[];
}

const RoleRecommendationScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedToggle, setSelectedToggle] = useState<ToggleOption>('Knowledge');
    const [selectedStrength, setSelectedStrength] = useState<string | undefined>(undefined);
    const [expandedFAQs, setExpandedFAQs] = useState<Set<number>>(new Set([1]));
    const [data, setData] = useState<RoleRecommendationData>({});
    const [refreshing, setRefreshing] = useState(false);

    const fetchRoleRecommendationData = async () => {
        try {
            setLoading(true);
            setError(null);
            const [recResponse, faqResponse] = await Promise.all([
                HomeService.getRoleRecommendation(),
                HomeService.getRoleRecommendationFAQs()
            ]);
            let faqs: FAQ[] = [];
            if (Array.isArray(faqResponse)) {
                faqs = faqResponse;
            } else if (faqResponse && (Array.isArray(faqResponse.faqs) || Array.isArray(faqResponse.data))) {
                faqs = faqResponse.faqs || faqResponse.data || [];
            }
            const formatPercentage = (val: string | number) => {
                if (typeof val === 'number') return val;
                if (!val) return 0;
                return parseInt(val.toString().replace('%', ''), 10) || 0;
            };

            const getAbbreviation = (str: string) => {
                return str.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
            };
            const knowledge: StrengthData[] = Object.entries(recResponse.systemScores || {}).map(([key, value]) => ({
                label: key,
                value: formatPercentage(value as string),
                abbreviation: getAbbreviation(key),
                description: `Proficiency in ${key} systems and concepts.`
            }));
            const skills: StrengthData[] = Object.entries(recResponse.roleSkill || {}).map(([key, value]) => ({
                label: key,
                value: formatPercentage(value as string),
                abbreviation: getAbbreviation(key),
                description: `Skill match for ${key} role.`
            }));
            const roles: RoleData[] = (recResponse.recommendedRoles || [])
                .map((role: any) => ({
                    id: role.dataRoleId || role.roleId || role.id,
                    title: role.role,
                    description: role.description,
                    matchPercentage: formatPercentage(role.percentage),
                    skills: role.skills || [],
                    icon: role.imageUrl
                }))
                .sort((a: RoleData, b: RoleData) => b.matchPercentage - a.matchPercentage);

            const parsedData: RoleRecommendationData = {
                strengths: {
                    knowledge: knowledge.length > 0 ? knowledge : undefined,
                    skills: skills.length > 0 ? skills : undefined
                },
                roles: roles.length > 0 ? roles : undefined,
                faqs: faqs
            };

            setData(parsedData);
            if (knowledge.length > 0) {
                setSelectedStrength(knowledge[0].label);
            }
        } catch (err: any) {
            setError(err?.message || 'Failed to load role recommendations');
        } finally {
            setLoading(false);
        }
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchRoleRecommendationData();
        setRefreshing(false);
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchRoleRecommendationData();
        }, [])
    );

    const toggleFAQ = (id: number) => {
        setExpandedFAQs(prev => {
            const newSet = new Set<number>();
            if (!prev.has(id)) {
                newSet.add(id);
            }
            return newSet;
        });
    };

    const handleProfilePress = () => {
        navigation.navigate('Profile');
    };

    const handleLogoPress = () => {
        navigation.navigate('Home');
    };

    const handleLearnMore = (roleId: string) => {
        navigation.navigate('RoleExploration', { roleId });
    };
    const displayStrengths = selectedToggle === 'Skills'
        ? (data.strengths?.skills || [])
        : (data.strengths?.knowledge || []);

    const displayRoles = data.roles || [];
    const displayFAQs = data.faqs || [];

    if (loading && !refreshing) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <Header
                    onProfilePress={handleProfilePress}
                    onLogoPress={handleLogoPress}
                />
                <BreadcrumbBar items={['Role Recommendation']} />
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    style={styles.scrollView}
                >
                    <RoleRecommendationSkeleton />
                </ScrollView>
            </SafeAreaView>
        );
    }

    if (error && !data.roles) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <Header
                    onProfilePress={handleProfilePress}
                    onLogoPress={handleLogoPress}
                />
                <BreadcrumbBar items={['Role Recommendation']} />
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    style={styles.scrollView}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                >
                    <View style={styles.errorContainer}>
                        <Text style={styles.errorText}>{error}</Text>
                    </View>
                </ScrollView>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <Header
                onProfilePress={handleProfilePress}
                onLogoPress={handleLogoPress}
            />
            <BreadcrumbBar items={['Role Recommendation']} />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                style={styles.scrollView}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                <View style={styles.strengthsSection}>
                    <View style={styles.titleToggleSection}>
                        <Text style={styles.sectionTitle}>Your Career Strengths</Text>
                        <StrengthsToggle
                            selected={selectedToggle}
                            onToggle={setSelectedToggle}
                        />
                    </View>

                    <View style={styles.chartDescriptionsSection}>
                        <View style={styles.chartContainer}>
                            <RadarChart
                                strengths={displayStrengths}
                                selectedStrength={selectedStrength}
                            />
                        </View>

                        <View style={styles.strengthDescriptionsContainer}>
                            {displayStrengths.map((strength, index) => (
                                <View key={index} style={styles.strengthItemWrapper}>
                                    <StrengthDescription
                                        title={strength.label}
                                        description={strength.description}
                                    />
                                </View>
                            ))}
                        </View>
                    </View>
                </View>

                <View style={styles.rolesSection}>
                    <Text style={styles.rolesSectionTitle}>Most Suited Roles For You!</Text>
                    <View style={styles.rolesContainer}>
                        {displayRoles.length > 0 ? (
                            displayRoles.map((role) => (
                                <RoleRecommendationCard
                                    key={role.id}
                                    roleIcon={role.icon}
                                    matchPercentage={role.matchPercentage}
                                    roleTitle={role.title}
                                    roleDescription={role.description}
                                    skills={role.skills}
                                    onLearnMorePress={() => handleLearnMore(role.id)}
                                />
                            ))
                        ) : (
                            <View style={styles.emptyStateContainer}>
                                <Text style={styles.emptyStateText}>No role recommendations available yet.</Text>
                            </View>
                        )}
                    </View>
                </View>

                {displayFAQs.length > 0 && (
                    <View style={styles.faqSection}>
                        <Text style={styles.faqSectionTitle}>Frequently Asked Questions</Text>
                        <View style={styles.faqContainer}>
                            {displayFAQs.map((faq) => (
                                <FAQAccordionItem
                                    key={faq.id}
                                    question={faq.question}
                                    answer={faq.answer}
                                    isExpanded={expandedFAQs.has(faq.id)}
                                    onToggle={() => toggleFAQ(faq.id)}
                                />
                            ))}
                        </View>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.mainBgGrey,
    },
    content: {
        flex: 1,
        padding: spacing.cardPaddingH,
    },
    scrollView: {
        flex: 1,
        width: '100%',
    },
    scrollContent: {
        padding: 0,
        paddingBottom: 32,
        width: '100%',
        alignItems: 'center',
    },
    strengthsSection: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 24,
        marginTop: 24,
        marginBottom: spacing.sectionGap,
        marginHorizontal: 16,
        width: 'auto',
        alignSelf: 'stretch',
        flexShrink: 0,
    },
    titleToggleSection: {
        flexDirection: 'column',
        gap: 16,
        width: '100%',
        marginBottom: 40,
    },
    sectionTitle: {
        ...typography.p2Bold,
        color: colors.primaryDarkBlue,
        width: '100%',
    },
    rolesSectionTitle: {
        ...typography.p2Bold,
        color: colors.primaryDarkBlue,
        paddingLeft: 16,
        paddingRight: 0,
        paddingVertical: 0,
        width: '100%',
    },
    chartDescriptionsSection: {
        flexDirection: 'column',
        gap: 40,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    chartContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        alignSelf: 'stretch',
    },
    strengthDescriptionsContainer: {
        flexDirection: 'column',
        gap: 32,
        width: '100%',
    },
    strengthItemWrapper: {
        width: '100%',
    },
    rolesSection: {
        flexDirection: 'column',
        gap: 0,
        marginBottom: spacing.sectionGap,
        width: '100%',
        alignSelf: 'stretch',
        flexShrink: 0,
        paddingHorizontal: 16,
    },
    rolesContainer: {
        flexDirection: 'column',
        gap: 20,
        width: '100%',
        alignSelf: 'stretch',
        flexShrink: 0,
    },
    roleCardWrapper: {
        width: '100%',
        flexShrink: 0,
    },
    faqSection: {
        flexDirection: 'column',
        gap: 32,
        marginBottom: 32,
        marginTop: 16,
        width: 'auto',
        alignSelf: 'stretch',
        marginHorizontal: 16,
    },
    faqSectionTitle: {
        ...typography.p2Bold,
        color: colors.primaryDarkBlue,
        width: '100%',
    },
    faqContainer: {
        flexDirection: 'column',
        gap: 0,
        width: '100%',
    },
    errorContainer: {
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    errorText: {
        ...typography.p3Regular,
        color: colors.error,
        textAlign: 'center',
    },
    emptyStateContainer: {
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.white,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        marginTop: 10,
    },
    emptyStateText: {
        ...typography.p3Regular,
        color: colors.textGrey,
        textAlign: 'center',
    },
});

export default RoleRecommendationScreen;
