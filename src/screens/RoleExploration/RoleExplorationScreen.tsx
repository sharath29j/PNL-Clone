import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { colors, spacing } from '../../styles/theme';
import RoleExplorationService from '../../api/role-exploration';
import Header from '../../features/home/components/Header';
import BreadcrumbBar from '../../features/assessments/components/BreadcrumbBar';

// Import local components
import RoleHeader from './RoleHeader';
import RoleTabs from './RoleTabs';
import RoleOutcomes from './RoleOutcomes';
import CareerTrajectory from './CareerTrajectory';
import DayInLifeVideo from './DayInLifeVideo';
import RoleResponsibilities from './RoleResponsibilities';
import RoleSkills from './RoleSkills';
import ToolsTechnologies from './ToolsTechnologies';
import HiringCompanies from './HiringCompanies';
import BeginADASJourney from './BeginADASJourney';
import IndustryInsights from './IndustryInsights';
import RoleExplorationFAQs from './RoleExplorationFAQs';

type RoleExplorationRouteProp = RouteProp<RootStackParamList, 'RoleExploration'>;

const RoleExplorationScreen: React.FC = () => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const route = useRoute<RoleExplorationRouteProp>();
    const { roleId } = route.params;

    const handleProfilePress = () => navigation.navigate('Profile');
    const handleNotificationPress = () => navigation.navigate('Notifications');
    const handleLogoPress = () => navigation.navigate('Home');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>({
        details: null,
        outcomes: null,
        trajectory: null,
        video: null,
        responsibilities: null,
        skills: null,
        tools: null,
        hiringCompanies: null,
        insights: null,
        globalDemand: null,
        faqs: null,
    });

    useEffect(() => {
        fetchAllData();
    }, [roleId]);

    const fetchAllData = async () => {
        try {
            setLoading(true);
            setError(null);

            const [
                details,
                responsibilities,
                hiringCompanies,
                trajectory,
                skills,
                tools,
                video,
                faqs,
                insights,
                globalDemand
            ] = await Promise.all([
                RoleExplorationService.getRoleDetails(roleId).catch(e => { console.warn('Details failed', e); return null; }),
                RoleExplorationService.getRoleResponsibilities(roleId).catch(e => { console.warn('Responsibilities failed', e); return null; }),
                RoleExplorationService.getHiringCompanyDetails(roleId).catch(e => { console.warn('HiringCompanies failed', e); return null; }),
                RoleExplorationService.getCareerPath(roleId).catch(e => { console.warn('CareerPath failed', e); return null; }),
                RoleExplorationService.getRoleSkills(roleId).catch(e => { console.warn('Skills failed', e); return null; }),
                RoleExplorationService.getTools(roleId).catch(e => { console.warn('Tools failed', e); return null; }),
                RoleExplorationService.getDayInLifeVideo(roleId).catch(e => { console.warn('Video failed', e); return null; }),
                RoleExplorationService.getFAQs(roleId).catch(e => { console.warn('FAQs failed', e); return null; }),
                RoleExplorationService.getInsights(roleId).catch(e => { console.warn('Insights failed', e); return null; }),
                RoleExplorationService.getGlobalDemand(roleId).catch(e => { console.warn('GlobalDemand failed', e); return null; }),
            ]);

            setData({
                details,
                responsibilities,
                hiringCompanies,
                trajectory,
                skills,
                tools,
                video,
                faqs,
                insights,
                globalDemand
            });
        } catch (err: any) {
            console.error('Critical error in fetchAllData:', err);
            setError('Failed to load role details. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primaryBlue} />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <Header
                onProfilePress={handleProfilePress}
                onNotificationPress={handleNotificationPress}
                onLogoPress={handleLogoPress}
            />
            <BreadcrumbBar items={['Role Recommendation', 'Role Exploration']} />
            <ScrollView showsVerticalScrollIndicator={false}>
                <RoleTabs />
                <RoleHeader
                    data={data.details}
                    roleId={roleId}
                    onExploreJourney={() => navigation.navigate('LearningJourney', { roleId })}
                />

                <RoleOutcomes
                    data={data.details}
                    globalDemand={data.globalDemand}
                />
                <HiringCompanies data={data.hiringCompanies} />
                <CareerTrajectory data={data.trajectory} />
                <DayInLifeVideo data={data.video} />
                <RoleResponsibilities data={data.responsibilities} />
                <RoleSkills data={data.skills} />
                <ToolsTechnologies data={data.tools} />
                <BeginADASJourney roleName={data.details?.roleResponse?.title || 'Career'} />
                <IndustryInsights data={data.insights} />
                <RoleExplorationFAQs data={data.faqs} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.white,
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    errorText: {
        color: colors.error,
        textAlign: 'center',
    },
});

export default RoleExplorationScreen;
