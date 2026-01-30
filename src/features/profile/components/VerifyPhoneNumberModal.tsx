import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert } from 'react-native';
import BottomSlideModal from '../../../components/shared/BottomSlideModal';
import { colors, typography, borderRadius } from '../../../styles/theme';
import PrimaryButton from '../../../components/SignUp/PrimaryButton';
import SecondaryButton from '../../../components/SignUp/SecondaryButton';
import TimerResend from '../../../components/SignUp/TimerResend';
import CrossIcon from '../../../components/common/CrossIcon';

interface VerifyPhoneNumberModalProps {
    visible: boolean;
    phoneNumber: string;
    onClose: () => void;
    onVerifySuccess: () => void;
}

/**
 * VerifyPhoneNumberModal Component
 * Modal that appears when user clicks "Verify" button for phone number in profile
 * 
 * Displays OTP input field and handles verification flow
 */
const VerifyPhoneNumberModal: React.FC<VerifyPhoneNumberModalProps> = ({
    visible,
    phoneNumber,
    onClose,
    onVerifySuccess,
}) => {
    const [otp, setOtp] = useState('');
    const [timerSeconds, setTimerSeconds] = useState(120); // 2 minutes countdown

    // Format timer for display
    const formatTime = useCallback((seconds: number): string => {
        if (seconds <= 0) return '0s';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        if (mins > 0) {
            return `${mins}:${secs.toString().padStart(2, '0')}`;
        }
        return `${secs}s`;
    }, []);

    const timeRemaining = formatTime(timerSeconds);

    // Timer countdown effect
    useEffect(() => {
        if (!visible || timerSeconds <= 0) return;

        const interval = setInterval(() => {
            setTimerSeconds((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [visible, timerSeconds]);

    // Reset OTP and timer when modal opens
    useEffect(() => {
        if (visible) {
            setOtp('');
            setTimerSeconds(120);
        }
    }, [visible]);

    const handleVerify = () => {
        if (!otp || otp.length < 4) {
            Alert.alert('Error', 'Please enter a valid OTP');
            return;
        }

        // TODO: Call API to verify OTP
        // await verifyPhoneOTP(phoneNumber, otp);

        // Simulate verification
        Alert.alert('Success', 'Phone number verified successfully');
        onVerifySuccess();
        onClose();
    };

    const handleResend = () => {
        // Reset timer and resend OTP
        setTimerSeconds(120);
        setOtp('');
        // TODO: Call API to resend OTP
        Alert.alert('OTP Sent', 'A new OTP has been sent to your phone number');
    };

    const handleClose = () => {
        setOtp('');
        onClose();
    };

    return (
        <BottomSlideModal
            visible={visible}
            onClose={handleClose}
        >
            <View style={styles.contentInner}>
                {/* Close Button - Optional, keeping it if design requires explicitly locally */}
                <TouchableOpacity
                    style={styles.closeButton}
                    onPress={handleClose}
                    activeOpacity={0.7}
                >
                    <CrossIcon size={24} />
                </TouchableOpacity>

                {/* Title */}
                <Text style={styles.title}>Verify Phone Number</Text>

                {/* Subtitle */}
                <Text style={styles.subtitle}>
                    An SMS with the One Time Password (OTP) has been sent to {phoneNumber}
                </Text>

                {/* OTP Input Field */}
                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.otpInput}
                        value={otp}
                        onChangeText={setOtp}
                        placeholder="Enter OTP"
                        placeholderTextColor={colors.placeholderGrey}
                        keyboardType="number-pad"
                        maxLength={6}
                        autoFocus={true}
                    />
                </View>

                {/* Timer and Resend */}
                <TimerResend
                    timeRemaining={timeRemaining}
                    onResend={handleResend}
                />

                {/* Buttons */}
                <View style={styles.buttonContainer}>
                    <PrimaryButton
                        label="Verify"
                        onPress={handleVerify}
                    />
                    <SecondaryButton
                        label="Cancel"
                        onPress={handleClose}
                    />
                </View>
            </View>
        </BottomSlideModal>
    );
};

const styles = StyleSheet.create({
    contentInner: {
        width: '100%',
        gap: 24,
    },
    // Remnants if needed
    closeButton: {
        position: 'absolute',
        top: -10, // Adjust relative to content
        right: 0,
        width: 32,
        height: 32,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
    },
    title: {
        ...typography.p1Bold,
        color: colors.primaryDarkBlue,
        textAlign: 'center',
        marginTop: 8,
    },
    subtitle: {
        ...typography.s1Regular,
        color: colors.placeholderGrey,
        textAlign: 'center',
        lineHeight: 16,
    },
    inputContainer: {
        width: '100%',
    },
    otpInput: {
        ...typography.p4,
        color: colors.textGrey,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        borderRadius: borderRadius.input,
        paddingHorizontal: 20,
        paddingVertical: 12,
        minHeight: 48,
        textAlign: 'center',
    },
    buttonContainer: {
        width: '100%',
        gap: 16,
    },
});

export default VerifyPhoneNumberModal;








