import React, { useState, useRef, useEffect, ReactNode } from 'react';
import { View, TextInput, Text, StyleSheet, Animated, TextInputProps, TouchableWithoutFeedback } from 'react-native';
import LoaderIcon from '../../components/common/LoaderIcon';
import GreenTick from '../../components/common/GreenTick';
import {
    colors,
    typography,
    shadows,
    inputVariants,
    inputBaseStyles,
    getInputVariant,
    InputVariant,
    animations
} from '../../../../styles/theme';

interface TextInputFieldProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
    value: string;
    onChangeText: (text: string) => void;
    placeholder: string;
    error?: string;
    helperText?: string;
    disabled?: boolean;
    isLoading?: boolean;
    isSuccess?: boolean;
    rightIcon?: ReactNode;
    leftIcon?: ReactNode;
}

const TextInputField: React.FC<TextInputFieldProps> = ({
    value,
    onChangeText,
    placeholder,
    error,
    helperText,
    disabled = false,
    isLoading = false,
    isSuccess = false,
    rightIcon,
    leftIcon,
    style,
    ...rest
}) => {
    const [isFocused, setIsFocused] = useState(false);
    const inputRef = useRef<TextInput>(null);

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
        isSuccess,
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

    return (
        <View style={styles.container}>
            <TouchableWithoutFeedback onPress={() => inputRef.current?.focus()}>
                <View style={[
                    styles.inputContainer,
                    {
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
                                fontSize: labelFontSize,
                                color: labelColor,
                                backgroundColor: shouldFloat ? colors.white : 'transparent',
                                paddingHorizontal: shouldFloat ? animations.floatingLabel.horizontalPadding : 0,
                            }
                        ]}
                        pointerEvents="none"
                    >
                        {placeholder}
                    </Animated.Text>

                    {leftIcon && <View style={styles.leftIconContainer}>{leftIcon}</View>}

                    <TextInput
                        ref={inputRef}
                        style={[
                            styles.input,
                            { color: variantStyles.textColor }
                        ]}
                        value={value}
                        onChangeText={onChangeText}
                        autoCapitalize="words"
                        autoCorrect={false}
                        editable={!disabled && !isLoading}
                        onFocus={() => setIsFocused(true)}
                        onBlur={(e) => {
                            setIsFocused(false);
                            rest.onBlur?.(e);
                        }}
                        placeholder=""
                        {...rest}
                    />

                    <View style={styles.rightContainer}>
                        {isLoading ? (
                            <LoaderIcon size={20} color={colors.primaryBlue} />
                        ) : isSuccess ? (
                            <View style={styles.iconContainer}>
                                <GreenTick size={20} />
                            </View>
                        ) : rightIcon ? (
                            <View style={styles.iconContainer}>
                                {rightIcon}
                            </View>
                        ) : null}
                    </View>
                </View>
            </TouchableWithoutFeedback>

            {/* Helper Text or Error Text */}
            {error ? (
                <Text style={styles.errorText}>{error}</Text>
            ) : helperText ? (
                <Text style={[styles.helperText, isSuccess && styles.successText]}>{helperText}</Text>
            ) : null}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        ...inputBaseStyles.container,
    },
    inputContainer: {
        ...inputBaseStyles.inputContainer,
        position: 'relative',
        flexDirection: 'row',
        alignItems: 'center',
    },
    floatingLabel: {
        position: 'absolute',
        left: 16, // Slightly inset from input padding
        fontFamily: typography.p4.fontFamily,
        zIndex: 1,
    },
    input: {
        ...inputBaseStyles.input,
        flex: 1,
        minHeight: 24,
        paddingVertical: 0, // Reset default padding
    },
    leftIconContainer: {
        marginRight: 8,
    },
    rightContainer: {
        marginLeft: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorText: {
        ...inputBaseStyles.errorText,
    },
    helperText: {
        ...inputBaseStyles.helperText,
    },
    successText: {
        color: colors.successGreen,
    },
});

export default TextInputField;
