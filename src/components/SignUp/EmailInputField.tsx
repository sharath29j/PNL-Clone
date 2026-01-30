import React from 'react';
import TextInputField from './TextInputField';

interface EmailInputFieldProps {
    value: string;
    onChangeText: (text: string) => void;
    error?: string;
    showCheckmark?: boolean;
    isLoading?: boolean;
    disabled?: boolean;
}

const EmailInputField: React.FC<EmailInputFieldProps> = ({
    value,
    onChangeText,
    error,
    showCheckmark = false,
    isLoading = false,
    disabled = false
}) => {
    return (
        <TextInputField
            placeholder="Email ID*"
            value={value}
            onChangeText={onChangeText}
            error={error}
            isSuccess={showCheckmark}
            isLoading={isLoading}
            disabled={disabled}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
        />
    );
};

export default EmailInputField;
