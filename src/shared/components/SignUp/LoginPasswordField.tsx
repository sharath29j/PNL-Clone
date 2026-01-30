import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import PasswordField from './PasswordField';
import { colors, typography } from '../../../../styles/theme';

interface LoginPasswordFieldProps {
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
    error?: string;
    onForgotPassword?: () => void;
}

const LoginPasswordField: React.FC<LoginPasswordFieldProps> = ({
    value,
    onChangeText,
    placeholder = "Password",
    error,
    onForgotPassword
}) => {
    return (
        <View style={styles.container}>
            <PasswordField
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                error={error}
            />
            {onForgotPassword && (
                <TouchableOpacity onPress={onForgotPassword} style={styles.forgotPasswordContainer}>
                    <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        gap: 8,
    },
    forgotPasswordContainer: {
        alignSelf: 'flex-end',
    },
    forgotPasswordText: {
        fontFamily: typography.p4.fontFamily,
        fontSize: 12,
        fontWeight: '400',
        lineHeight: 15,
        color: colors.primaryBlue,
        textDecorationLine: 'underline',
    },
});

export default LoginPasswordField;
