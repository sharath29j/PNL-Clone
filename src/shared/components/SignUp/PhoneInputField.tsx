import React, { useState, useRef, useEffect } from 'react';
import { View, TextInput, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import DownwardArrow from '../common/DownwardArrow';
import IndiaFlag from '../common/IndiaFlag';
import {
    colors,
    typography,
    inputVariants,
    inputBaseStyles,
    getInputVariant,
    InputVariant,
    animations
} from '../../../../styles/theme';

interface PhoneInputFieldProps {
    value: string;
    onChangeText: (text: string) => void;
    countryCode?: string;
    error?: string;
    disabled?: boolean;
    onValidationChange?: (isValid: boolean, errorMessage?: string) => void;
}

const PhoneInputField: React.FC<PhoneInputFieldProps> = ({
    value,
    onChangeText,
    countryCode = '+91',
    error,
    disabled = false,
    onValidationChange
}) => {
    const [isFocused, setIsFocused] = useState(false);
    const [showCountryPicker, setShowCountryPicker] = useState(false);

    // Animated value for floating label
    const labelAnimation = useRef(new Animated.Value(value ? 1 : 0)).current;

    // Track if label should be floated (focused OR has value)
    const shouldFloat = isFocused || value.length > 0;

    useEffect(() => {
        Animated.timing(labelAnimation, {
            toValue: shouldFloat ? 1 : 0,
            duration: animations.floatingLabel.duration,
            useNativeDriver: false,
        }).start();
    }, [shouldFloat, labelAnimation]);

    // Determine current variant based on state
    const variant: InputVariant = getInputVariant({
        isFocused,
        hasError: !!error,
        isDisabled: disabled,
        hasValue: !!value,
    });

    // Get variant-specific styles
    const variantStyles = inputVariants[variant];

    // Interpolate label position and font size
    const labelTop = labelAnimation.interpolate({
        inputRange: [0, 1],
        outputRange: [animations.floatingLabel.defaultTop, animations.floatingLabel.floatedTop],
    });

    const labelFontSize = labelAnimation.interpolate({
        inputRange: [0, 1],
        outputRange: [animations.floatingLabel.defaultFontSize, animations.floatingLabel.floatedFontSize],
    });

    const labelColor = labelAnimation.interpolate({
        inputRange: [0, 1],
        outputRange: [
            variantStyles.placeholderColor,
            error ? colors.error : (isFocused ? colors.primaryBlue : colors.textGrey)
        ],
    });

    // Interpolate label left position to account for country code section when floated
    const labelLeft = labelAnimation.interpolate({
        inputRange: [0, 1],
        outputRange: [120, 16], // Start after country code section, move to left when floated
    });

    return (
        <View style={styles.container}>
            <View style={[
                styles.inputContainer,
                {
                    // Use variant styles for border color (handles error > focused priority)
                    borderColor: variantStyles.borderColor,
                    backgroundColor: variantStyles.backgroundColor,
                }
            ]}>
                {/* Floating Label */}
                <Animated.Text
                    style={[
                        styles.floatingLabel,
                        {
                            top: labelTop,
                            left: labelLeft,
                            fontSize: labelFontSize,
                            color: labelColor,
                            backgroundColor: shouldFloat ? colors.white : 'transparent',
                            paddingHorizontal: shouldFloat ? animations.floatingLabel.horizontalPadding : 0,
                        }
                    ]}
                    pointerEvents="none"
                >
                    Mobile Number<Text style={{ color: colors.error }}> *</Text>
                </Animated.Text>

                {/* Country Code Prefix Section */}
                <View style={styles.countryCodeContainer}>
                    <View style={styles.countryCodeWrapper}>
                        {/* India Flag Icon */}
                        <IndiaFlag size={24} />
                        {/* Country Code */}
                        <Text style={[styles.countryCodeText, { color: variantStyles.textColor }]}>
                            {countryCode}
                        </Text>
                        {/* Dropdown Chevron */}
                        <TouchableOpacity
                            style={styles.chevronContainer}
                            onPress={() => setShowCountryPicker(!showCountryPicker)}
                        >
                            <DownwardArrow size={24} />
                        </TouchableOpacity>
                    </View>
                    {/* Divider */}
                    <View style={styles.divider} />
                </View>

                {/* Phone Number Input */}
                <TextInput
                    style={[styles.input, { color: variantStyles.textColor }]}
                    value={value}
                    maxLength={10}
                    onChangeText={(text) => {
                        const numeric = text.replace(/[^0-9]/g, '');
                        if (numeric.length <= 10) onChangeText(numeric);
                    }}
                    keyboardType="phone-pad"
                    autoCorrect={false}
                    editable={!disabled}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                />
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        ...inputBaseStyles.container,
    },
    inputContainer: {
        ...inputBaseStyles.inputContainer,
        flexDirection: 'row',
        alignItems: 'center',
        position: 'relative',
    },
    floatingLabel: {
        position: 'absolute',
        fontFamily: typography.p4.fontFamily,
        zIndex: 1,
    },
    countryCodeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingRight: 16,
    },
    countryCodeWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    countryCodeText: {
        ...typography.p4,
    },
    chevronContainer: {
        width: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    divider: {
        width: 1,
        height: 24,
        backgroundColor: colors.lightGrey,
        marginLeft: 16,
    },
    input: {
        ...inputBaseStyles.input,
        flex: 1,
        minHeight: 24,
    },
    errorText: {
        ...inputBaseStyles.errorText,
    },
});

export default PhoneInputField;
