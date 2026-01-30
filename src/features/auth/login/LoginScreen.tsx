import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors, typography, spacing, borderRadius, sizes } from '../../../styles/theme';
import TextInputField from '../../../components/SignUp/TextInputField';
import PasswordInput from '../../../components/ui/inputs/PasswordInput';
import PrimaryButton from '../../../components/SignUp/PrimaryButton';
import Checkbox from '../../../components/SignUp/Checkbox';
import AuthService from '../../../api/auth';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import CreamCollarLogo from '../../../components/common/CreamCollarLogo';
import { validateEmailOrPhone } from '../../../utils/validation';

type LoginScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Login'>;

const LoginScreen: React.FC = () => {
    const navigation = useNavigation<LoginScreenNavigationProp>();
    const [emailOrMobile, setEmailOrMobile] = useState('');
    const [password, setPassword] = useState('');
    const [isPasswordValid, setIsPasswordValid] = useState(false);
    const [keepLoggedIn, setKeepLoggedIn] = useState(true);
    const [loading, setLoading] = useState(false);
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [genericError, setGenericError] = useState('');
    const [isLoginAttempted, setIsLoginAttempted] = useState(false);

    const handleLogin = async () => {
        setIsLoginAttempted(true);
        // Basic validation
        let hasError = false;
        if (!emailOrMobile.trim()) {
            setEmailError('Please enter your Email ID or Mobile Number');
            hasError = true;
        }
        if (!password.trim()) {
            setPasswordError('Please enter your password');
            hasError = true;
        }

        if (hasError) return;

        setLoading(true);
        // Do not clear field errors here; let API response overwrite them if needed, or success navigate away.
        // This ensures error continuity as per request.
        setGenericError('');

        try {
            const response = await AuthService.doLogin(emailOrMobile.trim(), password);
            if (response.message === "Login successful") {
                // ... (existing success logic)
                try {
                    const authCheck = await AuthService.checkUserAuthorized(response.userId);
                    if (authCheck.authorized === true) {
                        navigation.replace('Home');
                    } else {
                        const errorMsg = authCheck.message || 'This email is not authorized to login';
                        setGenericError(errorMsg);
                        Alert.alert('Authorization Failed', errorMsg, [
                            { text: 'OK', onPress: async () => await AuthService.doLogout() }
                        ]);
                    }
                } catch (authError: any) {
                    const authErrorMessage = authError?.response?.data?.message || authError?.message || 'Failed to verify authorization';
                    Alert.alert('Warning', authErrorMessage);
                    navigation.replace('Home');
                }
            }
        } catch (error: any) {
            // Extract error message
            const errorMessage = error?.response?.data?.message ||
                error?.response?.data?.error ||
                error?.message ||
                'Please enter correct Email ID / Phone Number or Password.';

            // Try to map error to fields
            const lowerMsg = errorMessage.toLowerCase();
            if (lowerMsg.includes('password')) {
                setPasswordError(errorMessage);
            } else if (lowerMsg.includes('email') || lowerMsg.includes('phone') || lowerMsg.includes('user')) {
                setEmailError(errorMessage);
            } else {
                // Map generic errors to Password field to ensure "Red Variant" input style is shown
                setPasswordError(errorMessage);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleSignUp = () => {
        // Navigate to Register screen
        navigation.navigate('Register');
    };

    const handleForgotPassword = () => {
        navigation.navigate('ForgotPassword');
    };

    const handleTermsPress = () => {
        // Handle terms link
    };

    const handlePrivacyPress = () => {
        // Handle privacy link
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* ... (Logo and Title sections unchanged) */}
                <View style={styles.logoContainer}>
                    <CreamCollarLogo width={149} height={32} />
                </View>

                {/* Main Card */}
                <View style={styles.cardContainer}>
                    <View style={styles.card}>
                        <View style={styles.titleSection}>
                            <View style={styles.titleContainer}>
                                <Text style={styles.title}>Welcome back to CreamCollar</Text>
                            </View>
                            <View style={styles.subtitleContainer}>
                                <Text style={styles.subtitleText}>New to CreamCollar? </Text>
                                <TouchableOpacity onPress={handleSignUp}>
                                    <Text style={styles.subtitleLink}>Sign Up For Free</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={styles.inputSection}>
                            <View style={styles.inputFieldsContainer}>
                                <TextInputField
                                    placeholder="Email ID or Mobile Number"
                                    value={emailOrMobile}
                                    onChangeText={(text) => {
                                        setEmailOrMobile(text);
                                        // "while typing ... if length of typed input is greater than 0 then shiw that red thing"
                                        if (text.length > 0) {
                                            const validation = validateEmailOrPhone(text);
                                            if (!validation.isValid) {
                                                setEmailError(validation.error || 'Invalid format');
                                            } else {
                                                setEmailError('');
                                            }
                                        } else {
                                            // If empty, clear error (don't show "Required" while typing, only "Invalid format")
                                            setEmailError('');
                                        }

                                        if (genericError) setGenericError('');
                                    }}
                                    autoCapitalize="none"
                                    error={emailError}
                                />
                                <PasswordInput
                                    value={password}
                                    label="Password"
                                    showStrength={false}
                                    onChangeText={(text) => {
                                        setPassword(text);
                                        // Reset login attempt state if user clears the field, allowing complexity validation to return
                                        if (text.length === 0) {
                                            setIsLoginAttempted(false);
                                            setPasswordError('');
                                        }
                                        if (genericError) setGenericError('');
                                    }}
                                    onValidationChange={(isValid) => {
                                        setIsPasswordValid(isValid);

                                        // Only show complexity errors if we haven't tried to login yet
                                        // Once login is attempted, we show API errors instead (which shouldn't be overwritten by complexity warnings)
                                        if (!isLoginAttempted) {
                                            if (!isValid && password.length > 0) {
                                                setPasswordError('Password should be at least 8 characters and include at least one uppercase letter, one lowercase letter, and one special character');
                                            } else {
                                                if (passwordError) setPasswordError('');
                                            }
                                        }
                                    }}
                                    error={passwordError}
                                />
                                <TouchableOpacity onPress={handleForgotPassword} style={styles.forgotPasswordButton}>
                                    <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                                </TouchableOpacity>
                                {genericError ? (
                                    <Text style={styles.errorText}>{genericError}</Text>
                                ) : null}
                            </View>

                            <View style={styles.buttonCheckboxSection}>
                                <PrimaryButton
                                    label="Login"
                                    onPress={handleLogin}
                                    isLoading={loading}
                                    disabled={false} // disabled logic handled by isLoading internally, or if other strict checks needed
                                />
                                {/* Frame 16065 - Keep Me Logged In */}
                                <View style={styles.checkboxContainer}>
                                    <Checkbox
                                        checked={keepLoggedIn}
                                        onToggle={() => setKeepLoggedIn(!keepLoggedIn)}
                                    />
                                    <Text style={styles.checkboxLabel}>Keep Me Logged In</Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* Frame 16142 - Footer Text */}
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
        paddingTop: 40, // Logo position from Figma (40px from top)
        paddingBottom: 32,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 0,
    },
    cardContainer: {
        width: '100%',
        maxWidth: 328, // Exact width from Figma (mobile)
        paddingHorizontal: 16,
    },
    card: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        borderRadius: borderRadius.card,
        paddingHorizontal: 16, // Exact from Figma (16px horizontal padding for mobile)
        paddingVertical: spacing.cardPaddingV,
        marginBottom: 12, // Gap between card and footer
    },
    titleSection: {
        gap: 4, // Exact gap from Figma Frame 16086 (4px between title and subtitle)
        alignItems: 'center',
        marginBottom: 0, // Gap handled by inputSection marginTop
    },
    titleContainer: {
        gap: 16, // Exact gap from Figma Title and Toggle (16px)
        alignItems: 'center',
    },
    title: {
        ...typography.p2Bold, // P2 Bold: 18px, line-height 25px, weight 700
        color: colors.primaryDarkBlue,
        textAlign: 'center',
    },
    subtitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8, // Exact gap from Figma Frame 16085 (8px between text and link)
    },
    subtitleText: {
        ...typography.p4,
        color: colors.textGrey,
    },
    subtitleLink: {
        ...typography.p4,
        color: colors.primaryBlue,
    },
    inputSection: {
        width: '100%',
        gap: 32, // Exact gap from Figma Sign Up Options (32px between input fields and button section)
        marginTop: 32, // Exact gap from Figma: 113 - 81 = 32px from title section (Frame 16086 ends at 81px, Sign Up Options starts at 113px)
    },
    inputFieldsContainer: {
        width: '100%',
        gap: 24, // Exact gap from Figma Frame 16144 (24px between inputs: 72 - 48 = 24px)
    },
    buttonCheckboxSection: {
        width: '100%',
        gap: 8, // Exact gap from Figma Frame 16147 (8px between button and checkbox: 48 - 40 = 8px)
    },
    checkboxContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8, // Exact gap from Figma Frame 16065 (8px between checkbox and label: 24 - 16 = 8px)
        justifyContent: 'flex-end',
    },
    checkboxLabel: {
        fontFamily: 'Inter',
        fontSize: 12,
        fontWeight: '400' as const,
        lineHeight: 15, // Normal line height
        color: colors.primaryBlue,
        flex: 1,
    },
    footerContainer: {
        width: '100%',
        paddingHorizontal: 16, // Exact from Figma (16px horizontal padding)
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
    loadingContainer: {
        alignItems: 'center',
        marginTop: 8,
    },
    forgotPasswordButton: {
        alignSelf: 'flex-end',
        marginTop: 4, // Decreased as per request
    },
    forgotPasswordText: {
        ...typography.s2SemiBold, // Bolder as per request
        color: colors.primaryBlue,
        // textDecorationLine: 'underline', // Removed as per request
    },
    errorText: {
        ...typography.s1Regular,
        color: colors.error,
        marginTop: 4,
        textAlign: 'center',
    },
});

export default LoginScreen;

