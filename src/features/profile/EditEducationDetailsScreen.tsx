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
import RadioButton from '../../components/SignUp/RadioButton';
import DateInput from '../../components/common/DateInput';
import DynamicAggregateInput from './components/DynamicAggregateInput';
import { RootStackParamList } from '../../navigation/AppNavigator';
import useProfileStore from '../../store/useProfileStore';
import ProfileService from '../../api/profile';
import { validateDateRange } from '../../utils/validation';

type NavigationProp = StackNavigationProp<RootStackParamList>;

const EditEducationDetailsScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const { profileData, profileDetails, initializeHome, branches: branchesFromStore, diplomaBranches: diplomaBranchesFromStore } = useProfileStore();
    const [saving, setSaving] = useState(false);
    const [branchOptions, setBranchOptions] = useState<string[]>([]);

    // Extract existing education data from store
    const userData = profileDetails || profileData || {};
    const educationalDetailsArray = Array.isArray(userData.educationalDetails) ? userData.educationalDetails : [];
    const educationData = educationalDetailsArray.length > 0 ? educationalDetailsArray[0] : {};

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

    // Form state - matching Figma design
    const [education, setEducation] = useState(() => {
        if (educationData.educationLevel) return educationData.educationLevel;
        // Map phase/courses to education level if possible
        const c = educationData.courses || educationData.phase;
        if (c && (c === 'B.E' || c === 'B.Tech' || c === 'Degree')) return 'Graduation';
        return '';
    });
    const [universityCollege, setUniversityCollege] = useState(educationData.collegeName || '');
    const [course, setCourse] = useState(educationData.courses || educationData.phase || '');
    const [specialization, setSpecialization] = useState(educationData.specialization?.branch || '');

    // Date State
    const [startDate, setStartDate] = useState<Date | null>(parseYYYYMM(educationData.collegeStartDate));
    const [endDate, setEndDate] = useState<Date | null>(parseYYYYMM(educationData.collegeEndDate));
    const [currentlyPursuing, setCurrentlyPursuing] = useState(!educationData.collegeEndDate || educationData.collegeEndDate === '');
    const [gradingSystem, setGradingSystem] = useState(educationData.gradingSystem || '');
    // Initialize aggregate value from either grade (CGPA/Grade) or percentage
    const [aggregateValue, setAggregateValue] = useState<string>(
        educationData.grade || (educationData.percentage ? String(educationData.percentage) : '')
    );
    const [aggregateError, setAggregateError] = useState('');
    const [courseType, setCourseType] = useState<'Full time' | 'Part time' | 'Correspondence/Distance learning'>(
        educationData.educationType || 'Full time'
    );
    const [dateError, setDateError] = useState<string>('');

    // Handle Grading System Change
    const handleGradingSystemChange = (system: string) => {
        setGradingSystem(system);
        setAggregateValue(''); // Clear old value to prevent type mismatch context
        setAggregateError('');
    };

    // Fetch branches from API if not in store
    useEffect(() => {
        const fetchBranches = async () => {
            let branches = branchesFromStore;
            let diplomaBranches = diplomaBranchesFromStore;

            if (!branches || !diplomaBranches) {
                try {
                    const profileDataResponse = await ProfileService.fetchProfileData();
                    branches = Array.isArray(profileDataResponse.branches) ? profileDataResponse.branches : null;
                    diplomaBranches = Array.isArray(profileDataResponse.diplomaBranches) ? profileDataResponse.diplomaBranches : null;
                } catch (error) {
                }
            }

            // Update branch options based on education level
            if (education === 'Diploma' && diplomaBranches) {
                const branchNames = diplomaBranches.map((branch: any) => branch.branch);
                setBranchOptions(branchNames);
            } else if ((education === 'Graduation' || education === 'Post Graduation') && branches) {
                const branchNames = branches.map((branch: any) => branch.branch);
                setBranchOptions(branchNames);
            } else {
                setBranchOptions([]);
            }
        };
        fetchBranches();
    }, [education, branchesFromStore, diplomaBranchesFromStore]);

    // Validate dates whenever they change
    useEffect(() => {
        // Only validate if not currently pursuing and we have all fields
        if (!currentlyPursuing && startDate && endDate) {
            const validation = validateDateRange(startDate, endDate, 0); // Check logical validity first
            if (!validation.isValid) {
                setDateError(validation.error || 'End date cannot be before start date');
            } else {
                // Approximate 2.5 years check if appropriate? User request didn't strictly specify logic change but mentioned "End date cannot be before start date"
                // validation util handles the diff. Assuming 0 is passed for basic validity.
                // The original code had 2.5 years check. Let's keep it if relevant, but maybe relaxed?
                // Actually the API logic had 2.5 years check. Let's stick to basic ordering validation in UI
                if (endDate < startDate) {
                    setDateError('End date cannot be before start date');
                } else {
                    setDateError('');
                }
            }
        } else {
            // Clear error if currently pursuing
            if (currentlyPursuing) {
                setDateError('');
                if (endDate) setEndDate(null); // Auto-clear end date
            }
        }
    }, [startDate, endDate, currentlyPursuing]);

    // Dropdown options
    const educationOptions = ['10th', '12th', 'Diploma', 'Graduation', 'Post Graduation', 'PhD'];
    const courseOptions = ['B.Tech', 'B.E.', 'B.Sc', 'B.Com', 'B.A.', 'M.Tech', 'M.E.', 'M.Sc', 'M.Com', 'M.A.', 'MBA', 'Other'];
    const gradingSystemOptions = ['CGPA', 'Percentage', 'Grade'];

    const handleProfilePress = () => {
        navigation.navigate('Profile');
    };

    const handleSaveChanges = async () => {
        setSaving(true);
        try {
            // Format to YYYY-MM
            const formatToPayload = (d: Date | null) => {
                if (!d) return null;
                const y = d.getFullYear();
                const m = String(d.getMonth() + 1).padStart(2, '0');
                return `${y}-${m}`;
            };

            const formattedStartDate = formatToPayload(startDate);
            const formattedEndDate = currentlyPursuing ? null : formatToPayload(endDate);

            // Validate duration if both dates are present
            if (formattedStartDate && formattedEndDate && startDate && endDate) {
                // Keep 2.5 years check if strictly required, or relax. 
                // Original code had it.
                const validation = validateDateRange(startDate, endDate, 2.5);
                if (!validation.isValid) {
                    // Check if it's REALLY a duration issue or valid logic
                    // If user insists on modern UX, logic should remain same.
                    // But blocking 2.5 years might be annoying for shorter courses like MBA or Diploma.
                    // I will leave it as per existing logic but using dates.
                    setDateError(validation.error || 'Course duration check failed');
                    // setSaving(false); return; // Disable this strict check if needed or keep it.
                    // Keeping it for consistency with legacy rule
                    if (!validation.isValid) {
                        setDateError(validation.error || 'Course duration must be at least 2.5 years');
                        setSaving(false); return;
                    }
                }
            }

            // Find branchId for selected specialization
            let branchId: number | null = null;
            if (specialization) {
                if (education === 'Diploma' && diplomaBranchesFromStore) {
                    const foundBranch = diplomaBranchesFromStore.find((b: any) => b.branch === specialization);
                    branchId = foundBranch?.branchId ? Number(foundBranch.branchId) : null;
                } else if ((education === 'Graduation' || education === 'Post Graduation') && branchesFromStore) {
                    const foundBranch = branchesFromStore.find((b: any) => b.branch === specialization);
                    branchId = foundBranch?.branchId ? Number(foundBranch.branchId) : null;
                }
            }

            // Prepare educationalDetails array in API format
            const existingId = educationData.id || undefined;

            // Handle specialization - only include if we have both branch and branchId
            let specializationObj: any = null;
            if (specialization && branchId !== null && branchId > 0) {
                specializationObj = {
                    branch: specialization,
                    branchId: branchId,
                };
            } else if (educationData.specialization &&
                educationData.specialization.branch &&
                educationData.specialization.branchId) {
                const existingBranchId = Number(educationData.specialization.branchId);
                if (existingBranchId > 0) {
                    specializationObj = {
                        branch: educationData.specialization.branch,
                        branchId: existingBranchId,
                    };
                }
            }

            // Map grading system and CGPA/percentage
            let grade: string | null = null;
            let percentage: number | null = null;

            // Validate Aggregate Score
            if (gradingSystem === 'CGPA') {
                const val = parseFloat(aggregateValue);
                if (isNaN(val) || val < 0 || val > 10) {
                    setAggregateError('CGPA must be between 0 and 10');
                    setSaving(false); return;
                }
                grade = aggregateValue; // Send as string
            } else if (gradingSystem === 'Percentage') {
                const val = parseFloat(aggregateValue);
                if (isNaN(val) || val < 0 || val > 100) {
                    setAggregateError('Percentage must be between 0 and 100');
                    setSaving(false); return;
                }
                percentage = val; // Send as number
            } else if (gradingSystem === 'Grade') {
                if (!aggregateValue.trim()) {
                    setAggregateError('Grade is required');
                    setSaving(false); return;
                }
                grade = aggregateValue;
            }

            // Note: If fields are empty but gradingSystem is selected, we enforce validation above?
            // If gradingSystem is set, aggregateValue should probably be present. 
            // If gradingSystem is optional, skipping.
            if (gradingSystem && !aggregateValue) {
                setAggregateError('Please enter the aggregate score');
                setSaving(false); return;
            }

            const educationalDetails = [{
                ...(existingId && { id: existingId }),
                courses: course || education || '',
                educationLevel: education || '',
                collegeName: universityCollege || '',
                collegeStartDate: formattedStartDate,
                collegeEndDate: formattedEndDate,
                schoolMedium: null, // Not in new design
                gradingSystem: gradingSystem || null,
                grade: grade,
                percentage: percentage,
                educationType: courseType || null,
                ...(specializationObj && { specialization: specializationObj }),
            }];

            // Prepare payload for PUT /api/student/user-profile
            const profileUpdateData = {
                educationalDetails: educationalDetails,
            };

            // Validate required fields
            if (!education || !universityCollege) {
                Alert.alert('Error', 'Please fill in all required fields (Education and University/College)');
                setSaving(false);
                return;
            }

            // Call API to update education details
            const existingData = profileDetails || profileData || {};
            const response = await ProfileService.updateProfileDetails(profileUpdateData, existingData);

            // Refresh profile data after successful update
            await initializeHome();

            // Show success message from backend if available
            const successMessage = response?.message || 'Education details updated successfully';
            Alert.alert('Success', successMessage);
            navigation.goBack();
        } catch (error: any) {
            const errorMessage = error?.response?.data?.message ||
                error?.response?.data?.error ||
                error?.message ||
                'Failed to update education details. Please try again.';
            Alert.alert('Error', errorMessage);
        } finally {
            setSaving(false);
        }
    };

    const handleDiscardChanges = () => {
        navigation.goBack();
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <Header onProfilePress={handleProfilePress} onLogoPress={() => navigation.navigate('Home')} />
            <BreadcrumbBar items={['Your Profile', 'Edit Education Details']} />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.formCard}>
                    {/* Title - Figma: 18px Bold, primaryDarkBlue */}
                    <Text style={styles.title}>Educational Details</Text>

                    {/* Form Fields Container - gap 28px between rows */}
                    <View style={styles.formFieldsContainer}>
                        {/* Education Level */}
                        <View style={styles.fieldRow}>
                            <DropdownField
                                value={education}
                                onValueChange={setEducation}
                                placeholder="Education"
                                options={educationOptions}
                                disabled={true}
                            />
                        </View>

                        {/* College Name */}
                        <View style={styles.fieldRow}>
                            <TextInputField
                                value={universityCollege}
                                onChangeText={setUniversityCollege}
                                placeholder="College Name"
                                disabled={true}
                            />
                        </View>

                        {/* Course */}
                        <View style={styles.fieldRow}>
                            <DropdownField
                                value={course}
                                onValueChange={setCourse}
                                placeholder="Course"
                                options={courseOptions}
                                disabled={true}
                            />
                        </View>

                        {/* Specialisation */}
                        <View style={styles.fieldRow}>
                            <DropdownField
                                value={specialization}
                                onValueChange={setSpecialization}
                                placeholder="Specialisation"
                                options={branchOptions}
                                disabled={true}
                            />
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
                                <View style={styles.dateField}>
                                    <DateInput
                                        label="End Date"
                                        value={endDate}
                                        onChange={(d) => { setEndDate(d); setDateError(''); }}
                                        error={dateError}
                                        minimumDate={startDate || undefined}
                                        dateFormat={{ year: 'numeric', month: 'short' }}
                                        disabled={currentlyPursuing}
                                    />
                                </View>
                            </View>
                            {/* Currently Pursuing - Checkbox */}
                            <View style={styles.checkboxContainer}>
                                <Checkbox
                                    checked={currentlyPursuing}
                                    onToggle={() => setCurrentlyPursuing(!currentlyPursuing)}
                                    size={16}
                                />
                                <Text style={styles.checkboxLabel}>Currently Pursuing</Text>
                            </View>
                        </View>


                        {/* Grading System */}
                        <View style={styles.fieldRow}>
                            <DropdownField
                                value={gradingSystem}
                                onValueChange={handleGradingSystemChange}
                                placeholder="Grading System"
                                options={gradingSystemOptions}
                            />
                        </View>

                        {/* Aggregate Score - Dynamic Input */}
                        <View style={styles.fieldRow}>
                            <TextInputField
                                value={aggregateValue}
                                onChangeText={setAggregateValue}
                                placeholder="Aggregate Score"
                                error={aggregateError}
                            />
                        </View>

                        {/* Course Type Section */}
                        <View style={styles.courseTypeSection}>
                            <Text style={styles.courseTypeLabel}>Course Type</Text>
                            <View style={styles.radioGroup}>
                                <RadioButton
                                    selected={courseType === 'Full time'}
                                    onPress={() => setCourseType('Full time')}
                                    label="Full time"
                                />
                                <RadioButton
                                    selected={courseType === 'Part time'}
                                    onPress={() => setCourseType('Part time')}
                                    label="Part time"
                                />
                                <RadioButton
                                    selected={courseType === 'Correspondence/Distance learning'}
                                    onPress={() => setCourseType('Correspondence/Distance learning')}
                                    label="Correspondence/Distance learning"
                                />
                            </View>
                        </View>
                    </View>

                    {/* Bottom Buttons */}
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
        </SafeAreaView >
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
        paddingHorizontal: 16, // Matches EditCertificates
        paddingVertical: 32,
        gap: 32,
    },
    title: {
        ...typography.p2Bold,
        color: colors.primaryDarkBlue,
    },
    formFieldsContainer: {
        width: '100%',
        gap: 24, // Matches EditCertificates
    },
    // fieldRow replaces row and rowField
    fieldRow: {
        width: '100%',
    },
    dateSection: {
        width: '100%',
        gap: 12, // Figma: gap-[12px] between label and fields
    },
    dateLabel: {
        ...typography.p4SemiBold, // Figma: Desktop/P4 SemiBold, 14px, line-height 20px, weight 600
        color: colors.primaryDarkBlue,
    },
    dateFields: {
        flexDirection: 'row',
        gap: 16, // Figma: gap-[16px] between Month and Year
        width: '100%',
    },
    dateField: {
        flex: 1,
        minWidth: 0,
    },
    checkboxContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 8,
    },
    checkboxLabel: {
        ...typography.p4,
        color: colors.textGrey,
    },
    disabledField: {
        backgroundColor: '#ededed',
        borderWidth: 1,
        borderColor: colors.lightGrey,
        borderRadius: 8,
        paddingHorizontal: 20,
        paddingVertical: 12,
        minHeight: 48,
        justifyContent: 'center',
    },
    disabledText: {
        ...typography.p4,
        color: '#80919f',
    },
    courseTypeSection: {
        width: '100%',
        gap: 8, // Figma: gap-[8px] between label and radio buttons
    },
    courseTypeLabel: {
        ...typography.p4SemiBold,
        color: colors.primaryDarkBlue,
    },
    radioGroup: {
        flexDirection: 'row',
        gap: 32, // Figma: gap-[32px] between radio buttons
        width: '100%',
    },
    buttonRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 24, // Figma: gap-[24px] between buttons
        width: '100%',
    },
    saveButton: {
        backgroundColor: colors.primaryBlue,
        borderRadius: borderRadius.input,
        paddingHorizontal: 24,
        paddingVertical: 12,
        minWidth: 140,
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveButtonDisabled: {
        opacity: 0.7,
    },
    saveButtonText: {
        ...typography.p4SemiBold,
        color: colors.white,
        textAlign: 'center',
    },
    discardButton: {
        paddingHorizontal: 0,
        paddingVertical: 12,
    },
    discardButtonText: {
        ...typography.p4SemiBold,
        color: colors.primaryBlue,
    },
});

export default EditEducationDetailsScreen;
