import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    TextInput,
    Text,
    StyleSheet,
    Animated,
    TouchableWithoutFeedback,
    Platform
} from 'react-native';
import LoaderIcon from '../../common/LoaderIcon';
import GreenTick from '../../common/GreenTick';
import {
    colors,
    typography,
    inputVariants,
    inputBaseStyles,
    getInputVariant,
    InputVariant,
    animations,
    inputDimensions
} from '../../../../styles/theme';
import { BaseInputProps } from './types';

const BaseInput: React.FC<BaseInputProps> = ({
    value,
    onChangeText,
    label,
    placeholder, // Note: We use label as the primary floating placeholder.
    error,
    helperText,
    disabled = false,
    isLoading = false,
    isSuccess = false,
    rightIcon,
    leftIcon,
    containerStyle,
    style,
    multiline,
    onFocus,
    onBlur,
    required,
    ...rest
}) => {
    const [isFocused, setIsFocused] = useState(false);
    const inputRef = useRef<TextInput>(null);

    // Animated value for floating label
    const labelAnimation = useRef(new Animated.Value(value ? 1 : 0)).current;

    // Track if label should be floated (focused OR has value)
    const shouldFloat = isFocused || (value && value.length > 0);

    useEffect(() => {
        Animated.timing(labelAnimation, {
            toValue: shouldFloat ? 1 : 0,
            duration: animations.floatingLabel.duration,
            useNativeDriver: false,
        }).start();
    }, [shouldFloat, labelAnimation]);

    const handleFocus = (e: any) => {
        setIsFocused(true);
        if (onFocus) onFocus(e);
    };

    const handleBlur = (e: any) => {
        setIsFocused(false);
        if (onBlur) onBlur(e);
    };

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
        outputRange: [
            multiline ? 12 : animations.floatingLabel.defaultTop, // For multiline, start at top padding
            animations.floatingLabel.floatedTop
        ],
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
        <View style={[styles.container, containerStyle]}>
            <TouchableWithoutFeedback onPress={() => inputRef.current?.focus()}>
                <View style={[
                    styles.inputContainer,
                    {
                        borderColor: variantStyles.borderColor,
                        backgroundColor: variantStyles.backgroundColor,
                        minHeight: multiline ? inputDimensions.multilineMinHeight : inputDimensions.minHeight,
                        alignItems: multiline ? 'flex-start' : 'center',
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
                        numberOfLines={1}
                    >
                        {label || placeholder}
                        {required && <Text style={{ color: colors.error }}> *</Text>}
                    </Animated.Text>

                    {leftIcon && <View style={[styles.leftIconContainer, multiline && { marginTop: 12 }]}>{leftIcon}</View>}

                    <TextInput
                        ref={inputRef}
                        style={[
                            styles.input,
                            {
                                color: variantStyles.textColor,
                                minHeight: multiline ? 80 : 24, // Ensure enough height for text
                                textAlignVertical: multiline ? 'top' : 'center',
                                paddingTop: multiline ? 12 : 0, // Padding for multiline text start
                            },
                            style
                        ]}
                        value={value}
                        onChangeText={onChangeText}
                        editable={!disabled && !isLoading}
                        onFocus={handleFocus}
                        onBlur={handleBlur}
                        placeholder="" // We use the custom floating label
                        multiline={multiline}
                        placeholderTextColor="transparent"
                        {...rest}
                    />

                    <View style={[styles.rightContainer, multiline && { marginTop: 12 }]}>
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
        // alignItems is set dynamically based on multiline
    },
    floatingLabel: {
        position: 'absolute',
        left: 16,
        fontFamily: typography.p4.fontFamily,
        zIndex: 1,
        maxWidth: '85%', // Prevent label from overlapping right icon too much
    },
    input: {
        ...inputBaseStyles.input,
        flex: 1,
        paddingVertical: 0,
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

export default BaseInput;
