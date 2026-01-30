import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors, typography, borderRadius } from '../../styles/theme';
import Header from '../home/components/Header';
import BreadcrumbBar from '../assessments/components/BreadcrumbBar';
import DropdownField from '../../components/SignUp/DropdownField';
import TextInputField from '../../components/SignUp/TextInputField';
import DateInput from '../../components/common/DateInput';
import TextAreaWithFloatingLabel from './components/TextAreaWithFloatingLabel';
import EditableSkillTag from './components/EditableSkillTag';
import { RootStackParamList } from '../../navigation/AppNavigator';
import useProfileStore from '../../store/useProfileStore';
import ProfileService from '../../api/profile';
import { validateUrl, fixUrlFormat } from '../../utils/validation';

/**
 * EditCertificatesScreen Component
 * Displays the edit form for Certificates section
 *
 * This screen appears when the Edit/Add button is clicked on the
 * Certificates card in the Profile screen.
 *
 * Form Fields (per Figma design):
 * - courseName: Certificate/Course name
 * - issuingOrganisation: Issuing organization name
 * - certificateUrl: Certificate URL
 * - completedMonth: Completion month
 * - completedYear: Completion year
 * - responsibilities: Responsibilities/description (textarea, max 500 chars)
 * - skillsAcquired: Selected skills (tags with remove functionality)
 */

type NavigationProp = StackNavigationProp<RootStackParamList>;

const EditCertificatesScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const { profileData, profileDetails, initializeHome, skills: skillsFromStore } = useProfileStore();
    const [saving, setSaving] = useState(false);
    const [allSkillsOptions, setAllSkillsOptions] = useState<string[]>([]);

    // Extract existing certificate data from store
    const userData = profileDetails || profileData || {};
    // certificate is an array, get the first entry or empty object
    const certificateArray = Array.isArray(userData.certificate) ? userData.certificate : [];
    const certificateData = certificateArray.length > 0 ? certificateArray[0] : {};

    // Helper function to parse date from "YYYY-MM-DD" or "YYYY-MM" format
    const parseDateToObj = (dateStr: string) => {
        if (!dateStr) return null;
        try {
            const parts = dateStr.split('-');
            if (parts.length < 2) return null;
            const y = parseInt(parts[0]);
            const m = parseInt(parts[1]);
            return new Date(y, m - 1, 1);
        } catch (e) { return null; }
    };

    // Extract skillsAcquired array and convert to skill names array
    const skillsFromAPI = Array.isArray(certificateData.skillsAcquired)
        ? certificateData.skillsAcquired.map((skill: any) => skill.skillName || skill.skill || '')
        : [];

    // Form state - initialized from store data (using API field names)
    const [courseName, setCourseName] = useState(certificateData.certCourseName || '');
    const [issuingOrganisation, setIssuingOrganisation] = useState(certificateData.certProvider || '');
    const [certificateUrl, setCertificateUrl] = useState(certificateData.certUrl || '');
    const [completedDate, setCompletedDate] = useState<Date | null>(parseDateToObj(certificateData.certDate));
    const [responsibilities, setResponsibilities] = useState(''); // Not in API response, keeping for form compatibility
    const [skillsAcquired, setSkillsAcquired] = useState<string[]>(skillsFromAPI);
    const [certificateUrlError, setCertificateUrlError] = useState('');



    // Dropdown options
    // Removed month/year options in favor of DateInput

    // Fetch skills from API if not in store
    useEffect(() => {
        const fetchSkills = async () => {
            if (skillsFromStore && skillsFromStore.length > 0) {
                // Use skills from store
                const skillNames = skillsFromStore.map(skill => skill.skillName);
                setAllSkillsOptions(skillNames);
            } else {
                // Fetch from API if not in store
                try {
                    const profileDataResponse = await ProfileService.fetchProfileData();
                    if (Array.isArray(profileDataResponse.skills) && profileDataResponse.skills.length > 0) {
                        const skillNames = profileDataResponse.skills.map((skill: any) => skill.skillName);
                        setAllSkillsOptions(skillNames);
                    }
                } catch (error) {
                }
            }
        };
        fetchSkills();
    }, [skillsFromStore]);

    const handleProfilePress = () => {
        navigation.navigate('Profile');
    };

    const handleSaveChanges = async () => {
        setSaving(true);
        try {
            // Validate Certificate URL
            if (certificateUrl) {
                const fixed = fixUrlFormat(certificateUrl);
                const val = validateUrl(fixed, 'general'); // General URL as it can be any issuer
                if (!val.isValid) {
                    setCertificateUrlError(val.error || 'Invalid Certificate URL');
                    setCertificateUrl(fixed);
                    Alert.alert('Validation Error', val.error || 'Please enter a valid URL');
                    setSaving(false);
                    return;
                }
            }
            // Format completed date as "YYYY-MM-DD" (API expects full date)
            const formattedCompletedDate = completedDate
                ? `${completedDate.getFullYear()}-${String(completedDate.getMonth() + 1).padStart(2, '0')}-01`
                : null;

            // Map skillsAcquired to format with skillId and skillName
            // Only include skills that have a valid skillId (greater than 0)
            const skillsAcquiredFormatted = skillsAcquired
                .map((skillName) => {
                    // Find matching skill from store to get skillId
                    const matchingSkill = skillsFromStore?.find(skill => skill.skillName === skillName);
                    const skillId = matchingSkill?.skillId;

                    // Only include if we have a valid skillId
                    if (skillId && skillId > 0) {
                        return {
                            skillId: skillId,
                            skillName: skillName,
                        };
                    }
                    return null;
                })
                .filter((skill): skill is { skillId: number; skillName: string } => skill !== null);

            // Prepare certificate array in API format (using correct field names)
            // Preserve existing id if updating, otherwise create new entry
            const existingId = certificateData.id || undefined;

            // Map skillsAcquired to format with skillId and skillName
            // Only include skills that have a valid skillId (greater than 0)
            const validSkillsAcquired = skillsAcquiredFormatted
                .filter((skill: any) => skill && typeof skill.skillId === 'number' && skill.skillId > 0 && skill.skillName && skill.skillName.trim());

            const certificate = [{
                ...(existingId && { id: existingId }), // Include id if updating existing entry
                certCourseName: courseName || '',
                certProvider: issuingOrganisation || '',
                certUrl: certificateUrl ? fixUrlFormat(certificateUrl) : null, // Ensure format
                certDate: formattedCompletedDate || null, // Use null instead of empty string
                skillsAcquired: validSkillsAcquired.length > 0 ? validSkillsAcquired : [],
            }];

            // Prepare payload for PUT /api/student/user-profile
            const profileUpdateData = {
                certificate: certificate,
            };

            // Call API to update certificate details
            // Get existing profile data to merge with update
            const existingData = profileDetails || profileData || {};

            const response = await ProfileService.updateProfileDetails(profileUpdateData, existingData);

            // Refresh profile data after successful update
            await initializeHome();

            // Show success message from backend if available
            const successMessage = response?.message || 'Certificate details updated successfully';
            Alert.alert('Success', successMessage);
            navigation.goBack();
        } catch (error: any) {
            // Extract error message from backend response
            const errorMessage = error?.response?.data?.message ||
                error?.response?.data?.error ||
                error?.message ||
                'Failed to update certificate details. Please try again.';
            Alert.alert('Error', errorMessage);
        } finally {
            setSaving(false);
        }
    };

    const handleDiscardChanges = () => {
        navigation.goBack();
    };

    const handleAddSkill = (skill: string) => {
        if (!skillsAcquired.includes(skill)) {
            setSkillsAcquired([...skillsAcquired, skill]);
        }
    };

    const handleRemoveSkill = (skillToRemove: string) => {
        setSkillsAcquired(skillsAcquired.filter(skill => skill !== skillToRemove));
    };

    // Available skills for dropdown (exclude already selected ones)
    const availableSkillsOptions = allSkillsOptions.filter(skill => !skillsAcquired.includes(skill));

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <Header onProfilePress={handleProfilePress} onLogoPress={() => navigation.navigate('Home')} />

            {/* Breadcrumb Bar */}
            <BreadcrumbBar items={['Your Profile', 'Edit Certificates']} />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Form Card - matches Figma: padding 16px horizontal, 32px vertical, gap 32px between sections */}
                <View style={styles.formCard}>
                    {/* Title - matches Figma: 18px Bold, primaryDarkBlue */}
                    <Text style={styles.title}>Certifications</Text>

                    {/* Form Fields Container - matches Figma spacing */}
                    <View style={styles.formFieldsContainer}>
                        {/* Course Name - full width, 24px gap below */}
                        <View style={styles.fieldRow}>
                            <TextInputField
                                value={courseName}
                                onChangeText={setCourseName}
                                placeholder="Course Name*"
                            />
                        </View>

                        {/* Issuing Organisation - full width, 24px gap below */}
                        <View style={styles.fieldRow}>
                            <TextInputField
                                value={issuingOrganisation}
                                onChangeText={setIssuingOrganisation}
                                placeholder="Issuing Organisation*"
                            />
                        </View>

                        {/* Certificate URL - full width, 24px gap below */}
                        <View style={styles.fieldRow}>
                            <TextInputField
                                value={certificateUrl}
                                onChangeText={(text) => {
                                    setCertificateUrl(text);
                                    if (certificateUrlError) setCertificateUrlError('');
                                }}
                                placeholder="Certificate URL"
                                error={certificateUrlError}
                                onBlur={() => {
                                    const fixed = fixUrlFormat(certificateUrl);
                                    setCertificateUrl(fixed);
                                    const val = validateUrl(fixed, 'general');
                                    if (!val.isValid && fixed) {
                                        setCertificateUrlError(val.error || 'Invalid URL');
                                    }
                                }}
                            />
                        </View>

                        {/* Completed On Date Section */}
                        <View style={styles.dateSection}>
                            <DateInput
                                label="Completed On Date"
                                value={completedDate}
                                onChange={setCompletedDate}
                                dateFormat={{ year: 'numeric', month: 'short' }}
                            />
                        </View>

                        {/* Your Responsibilities - full width, 24px gap below */}
                        <View style={styles.fieldRow}>
                            <TextAreaWithFloatingLabel
                                value={responsibilities}
                                onChangeText={setResponsibilities}
                                placeholder="Your Responsibilities*"
                                maxLength={500}
                            />
                        </View>

                        {/* Skills Acquired Section - matches Figma: label 14px SemiBold, primaryDarkBlue, gap 12px below */}
                        <View style={styles.skillsSection}>
                            <Text style={styles.skillsSectionLabel}>Skills Acquired</Text>
                            <View style={styles.skillsContainer}>
                                {/* Skills dropdown - full width, 16px gap below */}
                                <View style={styles.skillsDropdown}>
                                    {availableSkillsOptions.length > 0 ? (
                                        <DropdownField
                                            value=""
                                            onValueChange={handleAddSkill}
                                            placeholder="Select Your Skills*"
                                            options={availableSkillsOptions}
                                        />
                                    ) : (
                                        <View style={styles.skillsDropdownDisabled}>
                                            <Text style={styles.skillsDropdownDisabledText}>All skills selected</Text>
                                        </View>
                                    )}
                                </View>
                                {/* Selected skills tags - 16px gap from dropdown, 12px gap between tags */}
                                {skillsAcquired.length > 0 && (
                                    <View style={styles.skillsTagsContainer}>
                                        {skillsAcquired.map((skill, index) => (
                                            <EditableSkillTag
                                                key={index}
                                                skill={skill}
                                                onRemove={() => handleRemoveSkill(skill)}
                                                isHighlighted={index >= 2} // First 2 use light blue, rest use darker blue (per Figma)
                                            />
                                        ))}
                                    </View>
                                )}
                            </View>
                        </View>
                    </View>

                    {/* Bottom Buttons - matches Figma: gap 24px between buttons, 32px gap from form */}
                    <View style={styles.buttonRow}>
                        <TouchableOpacity
                            style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                            onPress={handleSaveChanges}
                            activeOpacity={0.7}
                            disabled={saving}
                        >
                            <Text style={styles.saveButtonText}>
                                {saving ? 'Saving...' : 'Save Changes'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.discardButton}
                            onPress={handleDiscardChanges}
                            activeOpacity={0.7}
                            disabled={saving}
                        >
                            <Text style={styles.discardButtonText}>Discard Changes</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.mainBgGrey,
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 32,
    },
    formCard: {
        backgroundColor: colors.white,
        paddingHorizontal: 16, // Figma: px-[16px]
        paddingVertical: 32, // Figma: py-[32px]
        gap: 32, // Figma: gap-[32px] between main sections (title to form, form to buttons)
    },
    title: {
        ...typography.p2Bold, // Figma: Desktop/P2 Bold, 18px, line-height 25px, weight 700
        color: colors.primaryDarkBlue, // Figma: text-[color:var(--primary-dark-blue,#00213d)]
    },
    formFieldsContainer: {
        width: '100%',
        gap: 24, // Figma: gap-[24px] between form fields
    },
    fieldRow: {
        width: '100%',
    },
    // Completed On Date Section
    dateSection: {
        width: '100%',
        gap: 12, // Figma: gap-[12px] between label and fields
    },
    dateSectionLabel: {
        ...typography.p4SemiBold, // Figma: Desktop/P4 SemiBold, 14px, line-height 20px, weight 600
        color: colors.primaryDarkBlue, // Figma: text-[color:var(--primary-dark-blue,#00213d)]
    },
    dateFields: {
        flexDirection: 'row',
        gap: 16, // Figma: gap-[16px] between Month and Year
        width: '100%',
    },
    dateField: {
        flex: 1,
        minWidth: 0, // Allow flex shrinking
    },
    // Skills Acquired Section
    skillsSection: {
        width: '100%',
        gap: 12, // Figma: gap-[12px] between label and container
    },
    skillsSectionLabel: {
        ...typography.p4SemiBold, // Figma: Desktop/P4 SemiBold, 14px, line-height 20px, weight 600
        color: colors.primaryDarkBlue, // Figma: text-[color:var(--primary-dark-blue,#00213d)]
    },
    skillsContainer: {
        width: '100%',
        gap: 16, // Figma: gap-[16px] between dropdown and tags
    },
    skillsDropdown: {
        width: '100%',
    },
    skillsDropdownDisabled: {
        backgroundColor: '#ededed', // Disabled background
        borderWidth: 1,
        borderColor: colors.lightGrey,
        borderRadius: borderRadius.input,
        paddingHorizontal: 20,
        paddingVertical: 12,
        minHeight: 48,
        justifyContent: 'center',
    },
    skillsDropdownDisabledText: {
        ...typography.p4,
        color: colors.placeholderGrey,
    },
    skillsTagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12, // Figma: gap-[12px_8px] - 12px vertical, 8px horizontal (we'll use 12px for both)
        rowGap: 8, // Horizontal gap between items in row
    },
    // Bottom Buttons
    buttonRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 24, // Figma: gap-[24px] between buttons
        width: '100%',
    },
    saveButton: {
        backgroundColor: colors.primaryBlue, // Figma: bg-[var(--primary-blue,#0b6aea)]
        borderRadius: borderRadius.input, // Figma: rounded-[8px]
        paddingHorizontal: 24, // Figma: px-[24px]
        paddingVertical: 12, // Figma: py-[12px]
        minWidth: 140, // Figma: min-w-[140px]
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveButtonDisabled: {
        opacity: 0.7,
    },
    saveButtonText: {
        ...typography.p4SemiBold, // Figma: Desktop/P4 SemiBold, 14px, line-height 20px, weight 600
        color: colors.white, // Figma: text-[color:var(--white,white)]
        textAlign: 'center',
    },
    discardButton: {
        paddingHorizontal: 0, // No padding, just text
        paddingVertical: 12, // Match save button vertical padding
    },
    discardButtonText: {
        ...typography.p4SemiBold, // Figma: Desktop/P4 SemiBold, 14px, line-height 20px, weight 600
        color: colors.primaryBlue, // Figma: text-[color:var(--primary-blue,#0b6aea)]
    },
});

export default EditCertificatesScreen;

