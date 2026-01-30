import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import BaseInput from './BaseInput';
import { PasswordInputProps } from './types';
import EyeIcon from '../../common/EyeIcon';
import EyeOffIcon from '../../common/EyeOffIcon';
import { colors, typography } from '../../../../styles/theme';
import { validatePassword } from '../../../utils/validation';

const requirements = [
    { id: 'length', label: 'At least 8 characters', regex: /.{8,}/ },
    { id: 'uppercase', label: 'One uppercase letter', regex: /[A-Z]/ },
    { id: 'lowercase', label: 'One lowercase letter', regex: /[a-z]/ },
    { id: 'number', label: 'One number', regex: /[0-9]/ },
    { id: 'special', label: 'One special character', regex: /[!@#$%^&*(),.?":{}|<>]/ },
];

const PasswordInput: React.FC<PasswordInputProps> = ({
    showStrength,
    value,
    onChangeText,
    onValidationChange,
    ...props
}) => {
    const [isVisible, setIsVisible] = useState(false);
    const [internalStrength, setInternalStrength] = useState(0);

    const toggleVisibility = () => {
        setIsVisible(!isVisible);
    };

    const calculateStrength = (text: string) => {
        let score = 0;
        requirements.forEach(req => {
            if (req.regex.test(text)) score++;
        });
        return score;
    };

    const strength = calculateStrength(value);

    // Notify parent of validation status if callback provided
    useEffect(() => {
        if (onValidationChange) {
            const isValid = strength === requirements.length;
            onValidationChange(isValid);
        }
    }, [strength, onValidationChange]);

    // Only show validation checklist if showStrength is true and there is some text
    const showValidation = showStrength && value.length > 0;

    // Get strength label
    const getStrengthLabel = (score: number) => {
        if (score === 0) return 'Weak';
        if (score < 3) return 'Weak';
        if (score < 5) return 'Good';
        return 'Strong';
    };

    return (
        <View style={styles.container}>
            <BaseInput
                {...props}
                value={value}
                onChangeText={onChangeText}
                secureTextEntry={!isVisible}
                rightIcon={
                    <TouchableOpacity onPress={toggleVisibility} style={styles.eyeIcon}>
                        {isVisible ? (
                            <EyeOffIcon color={colors.textGrey} size={20} />
                        ) : (
                            <EyeIcon color={colors.textGrey} size={20} />
                        )}
                    </TouchableOpacity>
                }
            />

            {showValidation && (
                <View style={styles.validationContainer}>
                    <View style={styles.strengthBarContainer}>
                        {[1, 2, 3, 4, 5].map((step) => (
                            <View
                                key={step}
                                style={[
                                    styles.strengthBar,
                                    {
                                        backgroundColor:
                                            strength >= step
                                                ? (strength === 5 ? colors.highestStrengthGreen : colors.primaryBlue)
                                                : colors.lightGrey
                                    }
                                ]}
                            />
                        ))}
                    </View>
                    <Text style={styles.strengthText}>
                        {getStrengthLabel(strength)}
                    </Text>

                    <View style={styles.requirementsList}>
                        {requirements.map((req) => {
                            const isMet = req.regex.test(value);
                            return (
                                <View key={req.id} style={styles.requirementItem}>
                                    <View style={[styles.bullet, isMet && styles.bulletMet]} />
                                    <Text style={[styles.requirementText, isMet && styles.requirementTextMet]}>
                                        {req.label}
                                    </Text>
                                </View>
                            );
                        })}
                    </View>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
    },
    eyeIcon: {
        padding: 4,
    },
    validationContainer: {
        marginTop: 8,
        paddingHorizontal: 4,
    },
    strengthBarContainer: {
        flexDirection: 'row',
        height: 4,
        marginBottom: 8,
        gap: 4,
    },
    strengthBar: {
        flex: 1,
        borderRadius: 2,
    },
    strengthText: {
        ...typography.s2SemiBold,
        marginBottom: 8,
        textAlign: 'right',
        color: colors.textGrey,
    },
    requirementsList: {
        gap: 4,
    },
    requirementItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    bullet: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: colors.lightGrey,
        marginRight: 8,
    },
    bulletMet: {
        backgroundColor: colors.successGreen,
    },
    requirementText: {
        ...typography.s1Regular,
        color: colors.textGrey,
    },
    requirementTextMet: {
        color: colors.successGreen,
    },
});

export default PasswordInput;
