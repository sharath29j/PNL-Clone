import { ReactNode } from 'react';
import { TextInputProps, ViewStyle, StyleProp } from 'react-native';

export interface BaseInputProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
    /**
     * The text value of the input.
     */
    value: string;
    /**
     * Callback when text changes.
     */
    onChangeText: (text: string) => void;
    /**
     * The floating label / placeholder text.
     */
    label: string;
    /**
     * Error message to display below the input.
     */
    error?: string;
    /**
     * Helper text to display below the input (if no error).
     */
    helperText?: string;
    /**
     * Whether the input is disabled.
     */
    disabled?: boolean;
    /**
     * Whether the input is in a loading state.
     */
    isLoading?: boolean;
    /**
     * Whether the input is in a success state.
     */
    isSuccess?: boolean;
    /**
     * Icon to display on the left side.
     */
    leftIcon?: ReactNode;
    /**
     * Icon to display on the right side.
     */
    rightIcon?: ReactNode;
    /**
     * Container style override.
     */
    containerStyle?: StyleProp<ViewStyle>;
    /**
     * Whether to show a red asterisk indicating the field is required.
     */
    required?: boolean;
}

export interface PasswordInputProps extends BaseInputProps {
    /**
     * Whether to show password strength indicator.
     */
    showStrength?: boolean;
    /**
     * Callback with validation status (true if all requirements met).
     */
    onValidationChange?: (isValid: boolean) => void;
}

export interface PhoneInputProps extends BaseInputProps {
    /**
     * Selected country code (e.g., "+91").
     */
    countryCode?: string;
    /**
     * Callback when country code changes.
     */
    onCountryCodeChange?: (code: string) => void;
    /**
     * Function to call when "Verify" is clicked.
     */
    onVerify?: () => void;
    /**
     * Whether the phone number is verified.
     */
    isVerified?: boolean;
    /**
     * Whether the verification is in progress.
     */
    isVerifying?: boolean;
}

export interface DateInputProps extends Omit<BaseInputProps, 'value' | 'onChangeText' | 'onChange'> {
    value: Date | null;
    onChange: (date: Date) => void;
}

export type DropdownOption = {
    label: string;
    value: string;
};

export interface DropdownProps {
    label: string;
    value: string;
    options: DropdownOption[];
    onSelect: (value: string) => void;
    placeholder?: string;
    error?: string;
    disabled?: boolean;
    isLoading?: boolean;
    containerStyle?: StyleProp<ViewStyle>;
}
