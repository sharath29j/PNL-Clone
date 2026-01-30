import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ProfileService } from '../../core/api/profile';
import { ProfilePercentages } from '../features/assessments/components/BeforeWeBeginModal';
import { RootStackParamList } from '../navigation/AppNavigator';

type NavigationProp = StackNavigationProp<RootStackParamList>;

export const useProfileGating = () => {
    const navigation = useNavigation<NavigationProp>();

    // Gating State
    const [showProfileGatingModal, setShowProfileGatingModal] = useState(false);
    const [profilePercentages, setProfilePercentages] = useState<ProfilePercentages | null>(null);
    const [checkingProfile, setCheckingProfile] = useState(false);

    // Profile Check Logic
    const fetchProfileStatus = async () => {
        try {
            setCheckingProfile(true);
            const data = await ProfileService.fetchProfilePercentage();
            if (data) {
                const percentages = {
                    personalPercentage: Number(data.personalPercentage || 0),
                    educationPercentage: Number(data.educationPercentage || 0),
                    skillPercentage: Number(data.skillPercentage || 0),
                    overallPercentage: Number(data.overallPercentage || 0),
                };
                setProfilePercentages(percentages);
                return percentages;
            }
        } catch (error) {
        } finally {
            setCheckingProfile(false);
        }
        return null;
    };

    // Re-check profile if modal is open (when returning from Add Details)
    useFocusEffect(
        useCallback(() => {
            if (showProfileGatingModal) {
                fetchProfileStatus().then((data) => {
                    // Auto-close if requirements met
                    if (data && data.overallPercentage >= 80) {
                        setShowProfileGatingModal(false);
                    }
                });
            }
        }, [showProfileGatingModal])
    );

    // Navigation logic for the modal
    const handleAddDetails = (section: 'personal' | 'education' | 'skills') => {
        // Close modal to allow interaction with the profile screens
        setShowProfileGatingModal(false);

        if (section === 'personal') {
            navigation.navigate('Profile', { screen: 'PersonalDetails' } as any);
        } else if (section === 'education') {
            navigation.navigate('Profile', { screen: 'EducationDetails' } as any);
        } else if (section === 'skills') {
            navigation.navigate('Profile', { screen: 'SkillDetails' } as any);
        } else {
            navigation.navigate('Profile');
        }
    };

    /**
     * Checks if profile meets 80% criteria. 
     * Opens modal if not. 
     * Returns true if passed (or can proceed), false if blocked/error.
     */
    const checkGating = async (): Promise<boolean> => {
        const data = await fetchProfileStatus();

        if (data) {
            if (data.overallPercentage < 80) {
                setShowProfileGatingModal(true);
                return false; // Blocked
            }
            return true; // Passed
        } else {
            // Failed to fetch data
            Alert.alert('Error', 'Could not verify profile eligibility. Please try again.');
            return false; // Blocked due to error
        }
    };

    return {
        showProfileGatingModal,
        setShowProfileGatingModal,
        profilePercentages,
        checkingProfile,
        fetchProfileStatus,
        checkGating,
        handleAddDetails,
    };
};
