import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import axios from 'axios';
import { colors, typography, spacing, borderRadius, sizes } from '../../../styles/theme';
import TextInputField from '../../../components/SignUp/TextInputField';
import PrimaryButton from '../../../components/SignUp/PrimaryButton';
import CreamCollarLogo from '../../../components/common/CreamCollarLogo';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { validateEmail } from '../../../utils/validation';
import { ENV } from '../../../constants/env';

type ForgotPasswordScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ForgotPassword'>;

const ForgotPasswordScreen: React.FC = () => {
    const navigation = useNavigation<ForgotPasswordScreenNavigationProp>();
    const [email, setEmail] = useState('');
    const [emailError, setEmailError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleBackToLogin = () => {
        navigation.goBack();
    };

    const handleResetPassword = async () => {
        // Reset states
        setEmailError('');

        // 1. Client-side validation
        if (!email.trim()) {
            setEmailError('Email is required');
            return;
        }

        const emailValidation = validateEmail(email);
        if (!emailValidation.isValid) {
            setEmailError(emailValidation.error || 'Enter a valid email address');
            return;
        }

        // 2. API Call
        setLoading(true);
        try {
            const payload = {
                email: email.trim(),
                platform: 'student'
            };

            // Using axios directly here to keep it contained, similar to auth service usage
            await axios.post(`${ENV.API_BASE_URL}/api/auth/user/request-password-reset`, payload);

            // 3. Success Handling
            // Navigate to success screen
            navigation.replace('ForgotPasswordSuccess');

        } catch (error: any) {
            // 4. Safe Error Handling
            const errorMessage = error?.response?.data?.message ||
                error?.message ||
                'Something went wrong. Please try again later.';

            // Map error to input field
            setEmailError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Logo */}
                <View style={styles.logoContainer}>
                    <CreamCollarLogo width={149} height={32} />
                </View>

                {/* Main Card */}
                <View style={styles.cardContainer}>
                    <View style={styles.card}>
                        <View style={styles.titleSection}>
                            <View style={styles.titleContainer}>
                                <Text style={styles.title}>Forgot Password</Text>
                            </View>
                            <View style={styles.subtitleContainer}>
                                <Text style={styles.subtitleText}>
                                    Enter your valid Email address and we will send you instructions on how to create a new password.
                                </Text>
                            </View>
                        </View>

                        <View style={styles.inputSection}>
                            <View style={styles.inputFieldsContainer}>
                                <TextInputField
                                    placeholder="Email Address"
                                    value={email}
                                    onChangeText={(text) => {
                                        setEmail(text);
                                        // Immediate validation for stable error state (matches Login/SignUp logic)
                                        if (text.length > 0) {
                                            const validation = validateEmail(text);
                                            if (!validation.isValid) {
                                                setEmailError(validation.error || 'Invalid email format');
                                            } else {
                                                // Format is valid, clear error
                                                setEmailError('');
                                            }
                                        } else {
                                            // If empty, clear error
                                            setEmailError('');
                                        }
                                    }}
                                    autoCapitalize="none"
                                    keyboardType="email-address"
                                    error={emailError}
                                    disabled={loading}
                                />
                            </View>

                            <View style={styles.buttonSection}>
                                <PrimaryButton
                                    label="Submit"
                                    onPress={handleResetPassword}
                                    isLoading={loading}
                                    disabled={loading}
                                />
                                <TouchableOpacity onPress={handleBackToLogin} style={styles.backButton}>
                                    <Text style={styles.backButtonText}>Go Back</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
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
        paddingTop: 40,
        paddingBottom: 32,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 0,
    },
    cardContainer: {
        width: '100%',
        maxWidth: 328,
        paddingHorizontal: 16,
    },
    card: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        borderRadius: borderRadius.card,
        paddingHorizontal: 16,
        paddingVertical: spacing.cardPaddingV,
        marginBottom: 12,
    },
    titleSection: {
        gap: 8,
        alignItems: 'center',
        marginBottom: 0,
    },
    titleContainer: {
        alignItems: 'center',
    },
    title: {
        ...typography.p2Bold,
        color: colors.primaryDarkBlue,
        textAlign: 'center',
    },
    subtitleContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 8,
    },
    subtitleText: {
        ...typography.p4,
        color: colors.textGrey,
        textAlign: 'center',
    },
    inputSection: {
        width: '100%',
        gap: 32,
        marginTop: 32,
    },
    inputFieldsContainer: {
        width: '100%',
    },
    buttonSection: {
        width: '100%',
        gap: 16,
    },
    backButton: {
        alignItems: 'center',
        padding: 8,
    },
    backButtonText: {
        ...typography.s2SemiBold, // Matches updated Login styling
        color: colors.primaryBlue,
    },
});

export default ForgotPasswordScreen;
