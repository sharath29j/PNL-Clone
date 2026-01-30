import React, { useState, useCallback, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors, typography, spacing, borderRadius, sizes } from '../../../styles/theme';
import ProgressSteps from '../../../components/SignUp/ProgressSteps';
import TextInputField from '../../../components/SignUp/TextInputField';
import PhoneInputField from '../../../components/SignUp/PhoneInputField';
import PasswordInput from '../../../components/ui/inputs/PasswordInput';
import PrimaryButton from '../../../components/SignUp/PrimaryButton';
import SecondaryButton from '../../../components/SignUp/SecondaryButton';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import AuthService from '../../../api/auth';
import ProfileService from '../../../api/profile';
import CreamCollarLogo from '../../../components/common/CreamCollarLogo';
import { validateName, validatePhoneNumber, validatePassword } from '../../../utils/validation';

type PersonalDetailsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'PersonalDetails'>;
type PersonalDetailsRouteProp = RouteProp<RootStackParamList, 'PersonalDetails'>;

const PersonalDetailsScreen: React.FC = () => {
    const navigation = useNavigation<PersonalDetailsScreenNavigationProp>();
    const route = useRoute<PersonalDetailsRouteProp>();
    const routeParams = route.params;
    const email = routeParams?.email || '';
    const collegeId = routeParams?.collegeId;
    const collegeName = routeParams?.collegeName;

    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [mobileNumber, setMobileNumber] = useState('');
    const [password, setPassword] = useState('');
    const [isPasswordValid, setIsPasswordValid] = useState(false);
    const [phoneError, setPhoneError] = useState('');
    const [firstNameError, setFirstNameError] = useState('');
    const [lastNameError, setLastNameError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [isValidatingPhone, setIsValidatingPhone] = useState(false);
    const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Debounced phone number validation
    const debouncedCheckPhone = useCallback(
        (phoneValue: string) => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }

            debounceTimerRef.current = setTimeout(async () => {
                // Only validate if phone number is 10 digits
                if (phoneValue.length === 10 && /^\d{10}$/.test(phoneValue)) {
                    setIsValidatingPhone(true);
                    // setPhoneError(''); // Do not clear errors before API call to maintain "Freeze" state matching request


                    try {
                        console.log('[PersonalDetails] Checking account existance for phone:', phoneValue);
                        const response = await AuthService.checkAccountExists('phone', phoneValue);

                        // If account EXISTS, show error (phone number already taken)
                        // If account does NOT exist, it's available for signup (no error)
                        if (response.exists === true) {
                            const errorMessage = response.message || 'Phone number is already registered';
                            setPhoneError(errorMessage);
                        } else {
                            setPhoneError('');
                        }
                    } catch (error: any) {
                        // Only show error if account EXISTS (phone already taken)
                        if (error?.response?.data?.exists === true) {
                            setPhoneError(error?.response?.data?.message || 'Phone number is already registered');
                        } else {
                            // For other errors or if account doesn't exist, don't show error (phone is available)
                            setPhoneError('');
                        }
                    } finally {
                        setIsValidatingPhone(false);
                    }
                } else if (phoneValue.length > 0 && phoneValue.length < 10) {
                    // Clear error if user is still typing
                    setPhoneError('');
                } else if (phoneValue.length === 0) {
                    // Clear error if field is empty
                    setPhoneError('');
                }
            }, 500); // 500ms debounce
        },
        []
    );

    const handlePhoneChange = (text: string) => {
        // Only allow digits
        const digitsOnly = text.replace(/\D/g, '');
        // Limit to 10 digits
        const limitedDigits = digitsOnly.slice(0, 10);
        setMobileNumber(limitedDigits);

        // Immediate validation for stable error state
        if (limitedDigits.length > 0 && limitedDigits.length < 10) {
            setPhoneError('Phone number must be 10 digits');
        } else {
            // If 10 digits (or empty), clear local format error
            // The debounced check will handle "already registered" errors
            setPhoneError('');
        }

        // Debounced validation
        debouncedCheckPhone(limitedDigits);
    };

    // Cleanup debounce timer on unmount
    useEffect(() => {
        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, []);

    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleVerify = async () => {
        let hasError = false;

        // Validate first name
        const firstNameValidation = validateName(firstName, 'First name');
        if (!firstNameValidation.isValid) {
            setFirstNameError(firstNameValidation.error || 'Invalid first name');
            hasError = true;
        }

        // Validate last name
        const lastNameValidation = validateName(lastName, 'Last name');
        if (!lastNameValidation.isValid) {
            setLastNameError(lastNameValidation.error || 'Invalid last name');
            hasError = true;
        }

        // Validate phone number - must be exactly 10 digits
        const phoneValidation = validatePhoneNumber(mobileNumber);
        if (!phoneValidation.isValid) {
            setPhoneError(phoneValidation.error || 'Invalid phone number');
            hasError = true;
        }

        // Check if phone account already exists (from debounced check)
        if (phoneError) {
            hasError = true;
        }

        // Validate password - must have uppercase, lowercase, number, special char, min 8 chars
        const passwordValidation = validatePassword(password);
        if (!passwordValidation.isValid) {
            setPasswordError(passwordValidation.error || 'Invalid password');
            hasError = true;
        }

        if (hasError) {
            return;
        }

        setIsSubmitting(true);
        try {

            // Call GET /api/student/user-profile/data to get branches for specializations
            let branches: Array<{ branchId: number; branch: string }> = [];
            try {
                console.log('[PersonalDetails] Fetching branches metadata...');
                const profileData = await ProfileService.fetchProfileData();
                console.log('[PersonalDetails] Fetched branches:', profileData?.branches?.length);

                // Extract branches from response
                if (Array.isArray(profileData.branches)) {
                    branches = profileData.branches;
                } else {
                }
            } catch (apiError: any) {
                console.log('[PersonalDetails] Failed to fetch branches (using fallback):', apiError.message);
                // Continue with empty branches array - will use fallback in CollegeCourseDetailsScreen
            }

            // Format phone number with country code
            const formattedPhone = `+91${mobileNumber}`;

            // Navigate to College Course Details with branches data
            navigation.navigate('CollegeCourseDetails', {
                email: email,
                firstName: firstName,
                lastName: lastName,
                mobileNumber: formattedPhone,
                password: password,
                branches: branches, // Pass branches for specializations dropdown
                collegeId: collegeId,
                collegeName: collegeName,
            });
        } catch (error: any) {
            Alert.alert('Error', error?.message || 'An error occurred. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGoBack = () => {
        // Navigate back to Verification OTP screen
        navigation.goBack();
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

                {/* Main Card - Frame 16143 from Figma */}
                <View style={styles.cardContainer}>
                    <View style={styles.card}>
                        {/* Frame 16387 - Progress Steps and Title Section */}
                        <View style={styles.progressTitleSection}>
                            {/* Frame 16088 - Progress Steps */}
                            <ProgressSteps
                                currentStep={2}
                                totalSteps={3}
                                completedSteps={[1]}
                            />

                            {/* Frame 16086 - Title */}
                            <View style={styles.titleSection}>
                                <Text style={styles.title}>Enter Personal Details</Text>
                            </View>
                        </View>

                        {/* Frame 16388 - Input Fields Section */}
                        <View style={styles.inputSection}>
                            <TextInputField
                                value={firstName}
                                onChangeText={(text) => {
                                    setFirstName(text);
                                    if (firstNameError) setFirstNameError('');
                                }}
                                placeholder="First Name"
                                error={firstNameError}
                            />
                            <TextInputField
                                value={lastName}
                                onChangeText={(text) => {
                                    setLastName(text);
                                    if (lastNameError) setLastNameError('');
                                }}
                                placeholder="Last Name"
                                error={lastNameError}
                            />
                            <PhoneInputField
                                value={mobileNumber}
                                onChangeText={handlePhoneChange}
                                countryCode="+91"
                                error={phoneError}
                            />
                            <PasswordInput
                                value={password}
                                onChangeText={(text) => {
                                    setPassword(text);
                                    // if (passwordError) setPasswordError(''); // Don't clear immediately, let onValidationChange handle logic
                                }}
                                label="Password"
                                showStrength={true}
                                onValidationChange={(isValid) => {
                                    setIsPasswordValid(isValid);
                                    if (!isValid && password.length > 0) {
                                        setPasswordError('Password should be at least 8 characters and include at least one uppercase letter, one lowercase letter, and one special character');
                                    } else {
                                        setPasswordError('');
                                    }
                                }}
                                error={passwordError}
                            />
                        </View>

                        {/* Frame 16391 - Button Section */}
                        <View style={styles.buttonSection}>
                            <PrimaryButton
                                label="Continue"
                                onPress={handleVerify}
                                isLoading={isSubmitting}
                                disabled={!firstName || !lastName || !mobileNumber || mobileNumber.length !== 10 || !isPasswordValid || !!phoneError}
                            />
                            <SecondaryButton
                                label="Go Back"
                                onPress={handleGoBack}
                            />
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
    },
    title: {
        ...typography.h6,
        color: colors.primaryDarkBlue,
        textAlign: 'center',
    },
    inputSection: {
        width: '100%',
        gap: 24, // Exact gap from Figma Frame 16388 (24px between inputs: 72-48=24)
        marginTop: 40, // Exact gap from Figma (40px gap in card)
    },
    buttonSection: {
        width: '100%',
        gap: 16, // Exact gap from Figma (16px between buttons)
        marginTop: 16, // Exact gap from Figma (16px from inputSection)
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

export default PersonalDetailsScreen;

