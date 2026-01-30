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
import Checkbox from '../../components/SignUp/Checkbox';
import TextAreaWithFloatingLabel from './components/TextAreaWithFloatingLabel';
import EditableSkillTag from './components/EditableSkillTag';
import DateInput from '../../components/common/DateInput';
import { RootStackParamList } from '../../navigation/AppNavigator';
import useProfileStore from '../../store/useProfileStore';
import ProfileService from '../../api/profile';

/**
 * EditWorkInternshipDetailsScreen Component
 * Displays the edit form for Work / Internship Details section
 *
 * This screen appears when the Edit/Add button is clicked on the
 * Work / Internship Details card in the Profile screen.
 *
 * Form Fields (per Figma design):
 * - companyName: Company/Organization name
 * - employmentType: Employment type (Full-time, Part-time, Internship, etc.)
 * - designation: Job designation/role
 * - currentlyWorking: Currently working checkbox
 * - startMonth: Start date month
 * - startYear: Start date year
 * - endMonth: End date month (disabled when currentlyWorking is true)
 * - endYear: End date year (disabled when currentlyWorking is true)
 * - responsibilities: Job responsibilities (textarea, max 500 chars)
 * - skillsUsed: Selected skills (tags with remove functionality)
 */

type NavigationProp = StackNavigationProp<RootStackParamList>;

const EditWorkInternshipDetailsScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const { profileData, profileDetails, initializeHome, skills: skillsFromStore } = useProfileStore();
    const [saving, setSaving] = useState(false);
    const [allSkillsOptions, setAllSkillsOptions] = useState<string[]>([]);

    // Extract existing work/internship data from store
    const userData = profileDetails || profileData || {};
    // workExperience is an array, get the first entry or empty object
    const workExperienceArray = Array.isArray(userData.workExperience) ? userData.workExperience : [];
    const workData = workExperienceArray.length > 0 ? workExperienceArray[0] : {};

    // Helper function to parse date from "YYYY-MM" format
    const parseYYYYMM = (str?: string) => {
        if (!str) return null;
        try {
            const parts = str.split('-');
            if (parts.length < 2) return null;
            const y = parseInt(parts[0]);
            const m = parseInt(parts[1]);
            return new Date(y, m - 1, 1);
        } catch (e) { return null; }
    };

    // Date state
    const [startDate, setStartDate] = useState<Date | null>(parseYYYYMM(workData.workStartDate));
    const [endDate, setEndDate] = useState<Date | null>(parseYYYYMM(workData.workEndDate));
    const [dateError, setDateError] = useState<string>('');

    // Extract skillsAcquired array and convert to skill names array
    const skillsFromAPI = Array.isArray(workData.skillsAcquired)
        ? workData.skillsAcquired.map((skill: any) => skill.skillName || skill.skill || '')
        : [];

    // Form state - initialized from store data
    const [companyName, setCompanyName] = useState(workData.companyName || '');
    // Map API empType to display format (e.g., "Internship" -> "Internship", "Full-time" -> "Full Time")
    const mapEmpTypeToDisplay = (empType: string) => {
        if (!empType) return '';
        // Convert "Full-time" to "Full Time", "Part-time" to "Part Time"
        return empType.replace(/-/g, ' ');
    };
    const mapDisplayToEmpType = (displayType: string) => {
        if (!displayType) return '';
        // Convert "Full Time" to "Full-time", "Part Time" to "Part-time" for API
        // Keep "Internship" and "Contract" as-is
        // Ensure enum values match API expectations (case-sensitive)
        if (displayType === 'Full Time') return 'Full-time';
        if (displayType === 'Part Time') return 'Part-time';
        if (displayType === 'Internship') return 'Internship';
        if (displayType === 'Contract') return 'Contract';
        return displayType;
    };
    const [employmentType, setEmploymentType] = useState(mapEmpTypeToDisplay(workData.empType || ''));
    const [designation, setDesignation] = useState(workData.designation || '');
    const [currentlyWorking, setCurrentlyWorking] = useState(workData.isWorking || false);

    // Auto-clear end date if currently working
    useEffect(() => {
        if (currentlyWorking && endDate) {
            setEndDate(null);
        }
    }, [currentlyWorking]);

    const [responsibilities, setResponsibilities] = useState(workData.jobDesc || '');
    const [skillsUsed, setSkillsUsed] = useState<string[]>(skillsFromAPI);

    // Dropdown options
    const employmentTypeOptions = ['Full Time', 'Part Time', 'Internship', 'Contract'];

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
            // Format dates as "YYYY-MM"
            const formatToPayload = (d: Date | null) => {
                if (!d) return '';
                const y = d.getFullYear();
                const m = String(d.getMonth() + 1).padStart(2, '0');
                return `${y}-${m}`;
            };

            const formattedStartDate = formatToPayload(startDate);
            const formattedEndDate = currentlyWorking ? '' : formatToPayload(endDate);

            // Validate End Date > Start Date if both exist
            if (formattedStartDate && formattedEndDate && startDate && endDate && !currentlyWorking) {
                if (endDate < startDate) {
                    Alert.alert('Error', 'End date cannot be before start date');
                    setSaving(false);
                    return;
                }
            }

            // Map skills to skillsAcquired format with skillId and skillName
            // Match skill names with skills from store/API to get correct skillId
            // Only include skills that have a valid skillId (greater than 0)
            const skillsAcquired = skillsUsed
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

            // Validate required fields
            if (!companyName || !employmentType || !designation || !formattedStartDate) {
                Alert.alert('Error', 'Please fill in all required fields (Company Name, Employment Type, Designation, Start Date)');
                setSaving(false);
                return;
            }

            // Prepare workExperience array in API format
            // Preserve existing id if updating, otherwise create new entry
            const existingId = workData.id || undefined;
            // Convert display format back to API format (e.g., "Full Time" -> "Full-time")
            const apiEmpType = mapDisplayToEmpType(employmentType);

            // Build workExperience object - ensure all fields match API schema
            const workExperienceEntry: any = {};

            // Include id only if it exists (for updates)
            if (existingId) {
                workExperienceEntry.id = existingId;
            }

            // Required fields - ensure they are not empty or null
            // Prisma validation requires these fields to have actual values
            if (!companyName.trim() || !apiEmpType || !designation.trim() || !formattedStartDate) {
                Alert.alert('Error', 'Please fill in all required fields (Company Name, Employment Type, Designation, Start Date)');
                setSaving(false);
                return;
            }

            workExperienceEntry.companyName = companyName.trim();
            workExperienceEntry.empType = apiEmpType;
            workExperienceEntry.designation = designation.trim();
            workExperienceEntry.workStartDate = formattedStartDate;
            workExperienceEntry.isWorking = currentlyWorking;

            // End date - use null instead of empty string when currently working or not provided
            // Prisma expects null for optional date fields, not empty strings
            if (currentlyWorking || !formattedEndDate) {
                workExperienceEntry.workEndDate = null;
            } else {
                workExperienceEntry.workEndDate = formattedEndDate;
            }

            // Job description - use null instead of empty string if not provided
            if (responsibilities && responsibilities.trim()) {
                workExperienceEntry.jobDesc = responsibilities.trim();
            } else {
                workExperienceEntry.jobDesc = null;
            }

            // Skills - always include as array, even if empty
            // Filter out invalid skills (skillId must be > 0)
            const validSkills = skillsAcquired.filter(skill =>
                skill &&
                typeof skill.skillId === 'number' &&
                skill.skillId > 0 &&
                skill.skillName &&
                skill.skillName.trim()
            );

            // Ensure each skill has both skillId and skillName
            workExperienceEntry.skillsAcquired = validSkills.map(skill => ({
                skillId: skill.skillId,
                skillName: skill.skillName.trim(),
            }));

            const workExperience = [workExperienceEntry];

            // Prepare payload for PUT /api/student/user-profile
            const profileUpdateData = {
                workExperience: workExperience,
            };

            // Call API to update work/internship details
            // Get existing profile data to merge with update
            const existingData = profileDetails || profileData || {};

            const response = await ProfileService.updateProfileDetails(profileUpdateData, existingData);

            // Refresh profile data after successful update
            await initializeHome();

            // Show success message from backend if available
            const successMessage = response?.message || 'Work/Internship details updated successfully';
            Alert.alert('Success', successMessage);
            navigation.goBack();
        } catch (error: any) {

            // Show more detailed error message
            const errorMessage = error?.response?.data?.message ||
                error?.response?.data?.error ||
                error?.message ||
                'Failed to update work/internship details. Please try again.';

            Alert.alert('Error', errorMessage);
        } finally {
            setSaving(false);
        }
    };

    const handleDiscardChanges = () => {
        navigation.goBack();
    };

    const handleAddSkill = (skill: string) => {
        if (!skillsUsed.includes(skill)) {
            setSkillsUsed([...skillsUsed, skill]);
        }
    };

    const handleRemoveSkill = (skillToRemove: string) => {
        setSkillsUsed(skillsUsed.filter(skill => skill !== skillToRemove));
    };

    // Available skills for dropdown (exclude already selected ones)
    const availableSkillsOptions = allSkillsOptions.filter(skill => !skillsUsed.includes(skill));

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <Header onProfilePress={handleProfilePress} onLogoPress={() => navigation.navigate('Home')} />

            {/* Breadcrumb Bar */}
            <BreadcrumbBar items={['Your Profile', 'Edit Work/Internship Details']} />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Form Card - matches Figma: padding 16px horizontal, 32px vertical, gap 32px between sections */}
                <View style={styles.formCard}>
                    {/* Title - matches Figma: 18px Bold, primaryDarkBlue, gap 32px below */}
                    <Text style={styles.title}>Work/Internship Details</Text>

                    {/* Form Fields Container - matches Figma spacing */}
                    <View style={styles.formFieldsContainer}>
                        {/* Company Name - full width, 24px gap below */}
                        <View style={styles.fieldRow}>
                            <TextInputField
                                value={companyName}
                                onChangeText={setCompanyName}
                                placeholder="Company Name*"
                            />
                        </View>

                        {/* Employment Type and Designation - side by side with 24px gap */}
                        <View style={styles.firstRow}>
                            <View style={styles.firstRowField}>
                                <DropdownField
                                    value={employmentType}
                                    onValueChange={setEmploymentType}
                                    placeholder="Employment Type*"
                                    options={employmentTypeOptions}
                                />
                            </View>
                            <View style={styles.firstRowField}>
                                <TextInputField
                                    value={designation}
                                    onChangeText={setDesignation}
                                    placeholder="Designation*"
                                />
                            </View>
                        </View>

                        {/* Currently Working Checkbox - full width, 24px gap below */}
                        <View style={styles.checkboxRow}>
                            <Checkbox
                                checked={currentlyWorking}
                                onToggle={() => setCurrentlyWorking(!currentlyWorking)}
                                size={16}
                            />
                            <Text style={styles.checkboxLabel}>Currently Working</Text>
                        </View>

                        {/* Start Date Section */}
                        <View style={styles.dateSection}>
                            <View style={styles.dateFields}>
                                <View style={styles.dateField}>
                                    <DateInput
                                        label="Start Date"
                                        value={startDate}
                                        onChange={(d) => { setStartDate(d); setDateError(''); }}
                                        error={dateError}
                                        dateFormat={{ year: 'numeric', month: 'short' }}
                                    />
                                </View>
                                {/* End Date Field */}
                                <View style={styles.dateField}>
                                    <DateInput
                                        label="End Date"
                                        value={endDate}
                                        onChange={(d) => { setEndDate(d); setDateError(''); }}
                                        disabled={currentlyWorking}
                                        error={dateError}
                                        minimumDate={startDate || undefined}
                                        dateFormat={{ year: 'numeric', month: 'short' }}
                                    />
                                </View>
                            </View>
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

                        {/* Skills Used Section - matches Figma: label 14px SemiBold, primaryDarkBlue, gap 12px below */}
                        <View style={styles.skillsSection}>
                            <Text style={styles.skillsSectionLabel}>Skills Used</Text>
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
                                {/* Selected skills tags - 16px gap between tags */}
                                {skillsUsed.length > 0 && (
                                    <View style={styles.skillsTagsContainer}>
                                        {skillsUsed.map((skill, index) => (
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
    // First Row: Employment Type and Designation side by side
    firstRow: {
        flexDirection: 'row',
        gap: 24, // Figma: gap-[24px] between Employment Type and Designation
        width: '100%',
    },
    firstRowField: {
        flex: 1,
        minWidth: 0, // Allow flex shrinking
    },
    // Currently Working Checkbox
    checkboxRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8, // Figma: gap-[8px] between checkbox and label
        width: '100%',
        height: 20, // Figma: h-[20px]
    },
    checkboxLabel: {
        ...typography.p4, // Figma: Desktop/P4 Regular, 14px, line-height 20px
        color: colors.textGrey, // Figma: text-[color:var(--text-grey,#696a6f)]
    },
    // Date Sections (Start Date and End Date)
    dateSection: {
        width: '100%',
        gap: 12, // Figma: gap-[12px] between label and fields
    },
    dateSectionLabel: {
        ...typography.p4SemiBold, // Figma: Desktop/P4 SemiBold, 14px, line-height 20px, weight 600
        color: colors.primaryDarkBlue, // Figma: text-[color:var(--primary-dark-blue,#00213d)]
        height: 23, // Figma: h-[23px]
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
    // Skills Used Section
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

export default EditWorkInternshipDetailsScreen;

