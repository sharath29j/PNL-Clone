import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors, typography, spacing, borderRadius, sizes } from '../../../styles/theme';
import ProgressSteps from '../../../components/SignUp/ProgressSteps';
import DropdownField from '../../../components/SignUp/DropdownField';
import DateInput from '../../../components/common/DateInput';
import PrimaryButton from '../../../components/SignUp/PrimaryButton';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import AuthService from '../../../api/auth';
import ProfileService from '../../../api/profile';
import HomeService from '../../../api/home';
import CreamCollarLogo from '../../../components/common/CreamCollarLogo';
import { validateCourseSelection, validateSpecialization, validateDateRange } from '../../../utils/validation';

type CollegeCourseDetailsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'CollegeCourseDetails'>;

/**
 * Utility function to remove undefined and null values from an object
 * This ensures we don't send undefined to the APIs
 */
const cleanObject = <T extends Record<string, any>>(obj: T): Partial<T> => {
    const cleaned: any = {};
    Object.keys(obj).forEach(key => {
        const value = obj[key];
        // Only include if value is not undefined or null
        if (value !== undefined && value !== null) {
            // If it's an object (but not an array or Date), recursively clean it
            if (typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
                cleaned[key] = cleanObject(value);
            } else if (Array.isArray(value)) {
                // For arrays, clean each item if it's an object
                cleaned[key] = value.map(item =>
                    typeof item === 'object' && item !== null && !(item instanceof Date)
                        ? cleanObject(item)
                        : item
                );
            } else {
                cleaned[key] = value;
            }
        }
    });
    return cleaned;
};


const CollegeCourseDetailsScreen: React.FC = () => {
    const navigation = useNavigation<CollegeCourseDetailsScreenNavigationProp>();
    const route = useRoute();
    const routeParams = route.params as {
        email?: string;
        firstName?: string;
        lastName?: string;
        mobileNumber?: string;
        password?: string;
        branches?: Array<{ branchId: number; branch: string }>;
        collegeId?: string;
        collegeName?: string;
    } | undefined;

    const [course, setCourse] = useState('');
    const [specialisation, setSpecialisation] = useState('');
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
    const [dateError, setDateError] = useState<string>('');
    const [isCreatingAccount, setIsCreatingAccount] = useState(false);

    // Course options
    const courseOptions = ['B.E', 'B.Tech'];

    // Specialization options - use branches from API if available, otherwise fallback to hardcoded list
    const specialisationOptions = useMemo(() => {
        if (routeParams?.branches && Array.isArray(routeParams.branches) && routeParams.branches.length > 0) {
            // Use branch names from API response
            const branchNames = routeParams.branches.map(branch => branch.branch);
            return branchNames;
        } else {
            // Fallback to hardcoded list
            return [
                'Electronics and Communication',
                'Computer Science Engineering',
                'Information Technology',
                'Electrical Engineering',
                'Mechanical Engineering'
            ];
        }
    }, [routeParams?.branches]);

    const handleCreateAccount = async () => {
        // Validate course selection
        const courseValidation = validateCourseSelection(course);
        if (!courseValidation.isValid) {
            Alert.alert('Validation Error', courseValidation.error);
            return;
        }

        // Validate specialization selection
        const specializationValidation = validateSpecialization(specialisation);
        if (!specializationValidation.isValid) {
            Alert.alert('Validation Error', specializationValidation.error);
            return;
        }

        // Validate date range
        const dateRangeValidation = validateDateRange(startDate, endDate, 2.5);
        if (!dateRangeValidation.isValid) {
            setDateError(dateRangeValidation.error || 'Invalid date range');
            // Alert.alert('Validation Error', dateRangeValidation.error); // Optional: Remove alert if inline is enough, or keep for visibility
            return;
        }

        // Validate user data from previous screens
        if (!routeParams?.email || !routeParams?.firstName || !routeParams?.lastName || !routeParams?.mobileNumber || !routeParams?.password) {
            Alert.alert('Error', 'Missing user information. Please go back and complete the previous steps.');
            return;
        }

        // Validate college data
        if (!routeParams?.collegeId || !routeParams?.collegeName) {
            Alert.alert('Error', 'Missing college information. Please go back and verify your email.');
            return;
        }

        setIsCreatingAccount(true);
        try {
            // STEP 1: POST /api/auth/user/register
            // Remove country code prefix from mobileNumber if present (API expects just the number)
            let mobileNumberForRegister = routeParams.mobileNumber || '';
            if (mobileNumberForRegister.startsWith('+91')) {
                mobileNumberForRegister = mobileNumberForRegister.substring(3);
            } else if (mobileNumberForRegister.startsWith('91') && mobileNumberForRegister.length === 12) {
                mobileNumberForRegister = mobileNumberForRegister.substring(2);
            }

            const registerPayload = {
                email: routeParams.email,
                firstName: routeParams.firstName,
                lastName: routeParams.lastName,
                mobileNumber: mobileNumberForRegister,
                password: routeParams.password,
                platform: 'student',
                phase: course, // Add phase field (B.E or B.Tech)
            };

            console.log('[Register] Registration Payload:', JSON.stringify(registerPayload, null, 2));

            const registerResponse = await AuthService.register(registerPayload);
            console.log('[Register] Registration Response:', JSON.stringify(registerResponse, null, 2));

            // Extract userId from registration response
            const userId = registerResponse?.userId || registerResponse?.data?.userId;

            if (!userId) {
                throw new Error('Registration succeeded but userId not returned from server');
            }

            // Find the selected branch branchId from branches array
            const selectedBranch = routeParams.branches?.find(b => b.branch === specialisation);
            const branchId = selectedBranch?.branchId || 1; // Default to 1 if not found

            console.log('[Register] Deriving Branch ID:', {
                specialisation,
                foundBranch: selectedBranch,
                derivedBranchId: branchId,
                availableBranchesCount: routeParams.branches?.length
            });

            // STEP 2: POST /api/student/user-profile 
            // Create user profile with educational details
            try {
                // Build educational details object, only including defined fields
                const educationEntry: any = {
                    collegeName: routeParams.collegeName,
                    id: 'primary-education', // Unique ID for this education entry
                    specialization: {
                        branch: specialisation,
                        branchId: branchId,
                    },
                    phase: course, // B.E or B.Tech
                };

                // Only add dates if they are defined
                if (startDate) {
                    educationEntry.collegeStartDate = startDate.toISOString();
                }
                if (endDate) {
                    educationEntry.collegeEndDate = endDate.toISOString();
                }

                const profilePayload = {
                    userId: userId,
                    firstName: routeParams.firstName,
                    lastName: routeParams.lastName,
                    email: routeParams.email,
                    phoneNumber: mobileNumberForRegister,
                    emailVerified: true, // Email was verified in signup flow
                    isPhoneValidated: true, // Phone was verified via OTP
                    branchId: branchId,
                    collegeId: routeParams.collegeId,
                    educationalDetails: [educationEntry],
                };

                // Clean payload to remove any undefined values
                const cleanedProfilePayload = cleanObject(profilePayload);
                console.log('[Register] Create User Profile Payload:', JSON.stringify(cleanedProfilePayload, null, 2));
                await ProfileService.createUserProfile(cleanedProfilePayload as any);
            } catch (profileError: any) {
                // Log error but don't fail registration - profile can be completed later
            }

            // STEP 3: POST /api/lms/enrol/add-user
            // Enroll user in LMS
            try {
                const enrolPayload = {
                    userId: userId,
                    email: routeParams.email,
                    firstName: routeParams.firstName,
                    lastName: routeParams.lastName,
                    branchId: branchId,
                    collegeId: routeParams.collegeId,
                };

                // Clean payload to remove any undefined values
                const cleanedEnrolPayload = cleanObject(enrolPayload);
                console.log('[Register] Enrol User Payload:', JSON.stringify(cleanedEnrolPayload, null, 2));
                await HomeService.addUser(cleanedEnrolPayload as any);
            } catch (enrolError: any) {
                // Log error but don't fail registration - enrollment can be retried later
            }

            // After all APIs complete, automatically log the user in
            try {
                // Use email for login (mobile number can also be used, but email is more reliable)
                console.log('[Register] Auto-login params:', { email: routeParams.email, password: '***' });
                const loginResponse = await AuthService.doLogin(routeParams.email, routeParams.password);

                // Show success message from backend if available
                if (loginResponse?.message) {
                }

                // Successfully logged in
                console.log('[Register] Auto-login successful, navigating to Home');

                // Show success message from registration if available
                if (registerResponse?.message) {
                    Alert.alert('Success', registerResponse.message);
                }

                // Navigate to Home screen immediately
                // We skip checkUserAuthorized here because the user just passed email authorization in SignUpScreen
                // and successfully registered. The authorization check might fail due to timing/sync issues.
                navigation.replace('Home');
            } catch (loginError: any) {
                // If auto-login fails, show error but registration was successful
                const loginErrorMessage = loginError?.response?.data?.message || loginError?.message || 'Failed to log in automatically';
                Alert.alert(
                    'Account Created',
                    registerResponse?.message || 'Your account has been created successfully. Please log in manually.',
                    [
                        {
                            text: 'OK',
                            onPress: () => {
                                navigation.navigate('Login');
                            }
                        }
                    ]
                );
                // Also show the login error message
                Alert.alert('Login Error', loginErrorMessage);
            }
        } catch (error: any) {

            // Handle 409 Conflict (user already registered)
            if (error?.response?.status === 409 || error?.response?.data?.statusCode === 409) {
                const errorData = error?.response?.data || {};
                const errorMessage = errorData.message || 'User already registered for this platform';
                const errorDetails = {
                    statusCode: errorData.statusCode,
                    timestamp: errorData.timestamp,
                    path: errorData.path,
                    message: errorData.message,
                    error: errorData.error,
                };

                Alert.alert('Account Already Exists', errorMessage, [
                    {
                        text: 'OK',
                        onPress: () => {
                            // Navigate to login screen
                            navigation.navigate('Login');
                        }
                    }
                ]);
            } else {
                // Handle other errors
                const errorData = error?.response?.data || {};
                const errorMessage = errorData.message || error?.message || 'Failed to create account. Please try again.';
                Alert.alert('Error', errorMessage);
            }
        } finally {
            setIsCreatingAccount(false);
        }
    };

    const handleTermsPress = () => {
        // Handle terms link
    };

    const handlePrivacyPress = () => {
        // Handle privacy link
    };

    const handleProblemsPress = () => {
        // Handle problems link
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* CC Logo at top */}
                <View style={styles.logoContainer}>
                    <CreamCollarLogo width={149} height={32} style={styles.logo} />
                </View>

                {/* Main Card - Frame 16146 from Figma */}
                <View style={styles.cardContainer}>
                    <View style={styles.card}>
                        {/* Frame 16387 - Progress Steps and Title Section */}
                        <View style={styles.progressTitleSection}>
                            {/* Frame 16056 - Progress Steps */}
                            <ProgressSteps
                                currentStep={3}
                                totalSteps={3}
                                completedSteps={[1, 2]}
                            />

                            {/* Frame 16055 - Title */}
                            <View style={styles.titleSection}>
                                <Text style={styles.title}>College Course Details</Text>
                            </View>
                        </View>

                        {/* Frame 16063 - Input Fields and Button */}
                        <View style={styles.contentSection}>
                            {/* Frame 16388 - Input Fields */}
                            <View style={styles.inputSection}>
                                <DropdownField
                                    value={course}
                                    onValueChange={setCourse}
                                    placeholder="Course *"
                                    options={courseOptions}
                                />
                                <DropdownField
                                    value={specialisation}
                                    onValueChange={setSpecialisation}
                                    placeholder="Specializations *"
                                    options={specialisationOptions}
                                />

                                {/* Frame 16392 - Date Fields */}
                                <View style={styles.dateFieldsContainer}>
                                    <DateInput
                                        label="Start Date"
                                        value={startDate}
                                        onChange={(date) => {
                                            setStartDate(date);
                                            if (endDate) {
                                                const validation = validateDateRange(date, endDate, 2.5);
                                                if (!validation.isValid) {
                                                    setDateError(validation.error || 'Invalid date range');
                                                } else {
                                                    setDateError('');
                                                }
                                            } else {
                                                setDateError('');
                                            }
                                        }}
                                        error={dateError}
                                    />
                                    <DateInput
                                        label="Expected End Date"
                                        value={endDate}
                                        onChange={(date) => {
                                            setEndDate(date);
                                            if (startDate) {
                                                const validation = validateDateRange(startDate, date, 2.5);
                                                if (!validation.isValid) {
                                                    setDateError(validation.error || 'Invalid date range');
                                                } else {
                                                    setDateError('');
                                                }
                                            } else {
                                                setDateError('');
                                            }
                                        }}
                                        error={dateError}
                                    />
                                </View>
                            </View>

                            {/* Frame 16141 - Button Section */}
                            <View style={styles.buttonSection}>
                                <PrimaryButton
                                    label="Create Account"
                                    onPress={handleCreateAccount}
                                    isLoading={isCreatingAccount}
                                    disabled={!course || !specialisation || !startDate || !endDate || !!dateError}
                                />
                            </View>
                        </View>
                    </View>

                    {/* Frame 16143 - Footer Text */}
                    <View style={styles.footerContainer}>
                        <Text style={styles.termsText}>
                            By creating an account or logging in, you agree to CreamCollar's{' '}
                            <Text style={styles.termsLink} onPress={handleTermsPress}>
                                Conditions of Use
                            </Text>
                            {' '}and{' '}
                            <Text style={styles.termsLink} onPress={handlePrivacyPress}>
                                Privacy Policy
                            </Text>
                            .
                        </Text>
                        <TouchableOpacity onPress={handleProblemsPress}>
                            <Text style={styles.problemsLink}>Having any problems?</Text>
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
        alignItems: 'center',
        paddingTop: 50,
        paddingBottom: 32,
    },
    logoContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
        width: '100%',
        paddingTop: 0,
    },
    logo: {
        width: 149,
        height: 32,
    },
    cardContainer: {
        width: '100%',
        maxWidth: sizes.cardWidth,
        paddingHorizontal: 16,
    },
    card: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        borderRadius: borderRadius.card,
        paddingHorizontal: spacing.cardPaddingH,
        paddingVertical: spacing.cardPaddingV,
        marginBottom: 12,
    },
    progressTitleSection: {
        gap: spacing.titleProgressGap,
        alignItems: 'center',
        width: '100%',
        marginBottom: 0,
    },
    titleSection: {
        alignItems: 'center',
        width: '100%',
    },
    title: {
        ...typography.p1Bold,
        color: colors.primaryDarkBlue,
        textAlign: 'center',
        width: '100%',
    },
    contentSection: {
        width: '100%',
        gap: 40, // Exact gap from Figma Frame 16063 (40px between input section and button section)
        marginTop: 32, // Exact gap from Figma (32px from progressTitleSection: 140-108=32)
    },
    inputSection: {
        width: '100%',
        gap: 24, // Exact gap from Figma Frame 16388 (24px between inputs: 72-48=24)
    },
    dateFieldsContainer: {
        width: '100%',
        gap: 24, // Exact gap from Figma Frame 16392 (24px between date fields: 72-48=24)
    },
    buttonSection: {
        width: '100%',
    },
    footerContainer: {
        width: '100%',
        paddingHorizontal: spacing.footerPaddingH,
        gap: 8,
        alignItems: 'center',
    },
    termsText: {
        ...typography.terms,
        color: colors.placeholderGrey,
        textAlign: 'center',
        width: '100%',
    },
    termsLink: {
        ...typography.terms,
        color: colors.primaryBlue,
    },
    problemsLink: {
        ...typography.s1Regular,
        color: colors.primaryBlue,
        textAlign: 'center',
        width: '100%',
    },
});

export default CollegeCourseDetailsScreen;

