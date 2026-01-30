import React, { useEffect } from 'react';
import { View, StyleSheet, KeyboardTypeOptions } from 'react-native';
import TextInputField from '../../../components/SignUp/TextInputField';

interface DynamicAggregateInputProps {
    gradingSystem: string;
    value: string;
    onValueChange: (text: string) => void;
    error?: string;
}

const DynamicAggregateInput: React.FC<DynamicAggregateInputProps> = ({
    gradingSystem,
    value,
    onValueChange,
    error: externalError
}) => {
    // Derived config based on grading system
    const getConfig = () => {
        switch (gradingSystem) {
            case 'CGPA':
                return {
                    label: 'Aggregate CGPA',
                    placeholder: 'Enter CGPA (e.g. 8.5)',
                    keyboardType: 'decimal-pad' as KeyboardTypeOptions,
                    validate: (val: string) => {
                        if (!val) return '';
                        const num = parseFloat(val);
                        if (isNaN(num)) return 'Must be a number';
                        if (num < 0 || num > 10) return 'CGPA must be between 0 and 10';
                        return '';
                    },
                    maxLength: 4 // e.g. "10.0"
                };
            case 'Percentage':
                return {
                    label: 'Aggregate Percentage',
                    placeholder: 'Enter Percentage (e.g. 85)',
                    keyboardType: 'numeric' as KeyboardTypeOptions,
                    validate: (val: string) => {
                        if (!val) return '';
                        const num = parseFloat(val);
                        if (isNaN(num)) return 'Must be a number';
                        if (num < 0 || num > 100) return 'Percentage must be between 0 and 100';
                        return '';
                    },
                    maxLength: 5 // e.g. "100.0"
                };
            case 'Grade':
                return {
                    label: 'Aggregate Grade',
                    placeholder: 'Enter Grade (e.g. A+)',
                    keyboardType: 'default' as KeyboardTypeOptions,
                    validate: (val: string) => {
                        // Basic empty check or specific pattern if strict
                        // For now, allow text
                        return '';
                    },
                    maxLength: 5
                };
            default:
                return {
                    label: 'Aggregate Score',
                    placeholder: 'Select Grading System first',
                    keyboardType: 'default' as KeyboardTypeOptions,
                    validate: () => '',
                    maxLength: 10,
                    disabled: true
                };
        }
    };

    const config = getConfig();

    // Internal validation message if needed, or pass validation up?
    // User requested "Inline error messages". 
    // We can expose the validation error via the same error prop if we were controlling state entirely here,
    // but the parent likely holds the "error" state for submission checks.
    // For real-time feedback, we can assume the parent might pass checking logic, 
    // OR we can display local validation error.

    // However, the `TextInputField` component likely takes an `error` prop. 
    // Let's rely on parent for state, but we can help by returning validation status? 
    // The prompt says "Validation must change dynamically".

    // Let's handle the Change event to strictly filter/validate input if needed.
    const handleChangeText = (text: string) => {
        if (config.disabled) return;

        // Custom Input Filtering
        if (gradingSystem === 'Percentage') {
            // Allow only numbers and maybe one decimal? 
            // "Keyboard -> numeric only" usually implies integers for percentage if we strictly follow "numeric", 
            // but percentage can be 85.5. "numeric" keyboard in RN usually allows digits. 
            // "decimal-pad" allows decimal.
            // Let's use decimal-pad for Percentage too if decimals are allowed, or strict numeric if integer only.
            // Requirement says "Input type -> number", "Keyboard -> numeric only". 
            // Usually academic percentages can be decimal. I'll stick to numeric/decimal-friendly.

            // Sanitization (prevent non-numeric input)
            // But TextInput with keyboardType doesn't enforce it on pasted text.
            const sanitized = text.replace(/[^0-9.]/g, '');
            // Prevent multiple decimals
            const parts = sanitized.split('.');
            if (parts.length > 2) return;

            // Check range
            const num = parseFloat(sanitized);
            if (!isNaN(num) && num > 100) {
                // Don't update if > 100? Or show error?
                // Better UI is usually to allow typing and show error, or clamp. 
                // Let's allow typing but validation will catch it.
            }
            onValueChange(sanitized);
        } else if (gradingSystem === 'CGPA') {
            const sanitized = text.replace(/[^0-9.]/g, '');
            // Prevent multiple decimals
            const parts = sanitized.split('.');
            if (parts.length > 2) return;
            onValueChange(sanitized);
        } else {
            onValueChange(text);
        }
    };

    return (
        <View style={styles.container}>
            <TextInputField
                value={value}
                onChangeText={handleChangeText}
                placeholder={config.placeholder}
                disabled={config.disabled}
                keyboardType={config.keyboardType}
                maxLength={config.maxLength}
                error={externalError}
            // We might want to pass the label if TextInputField supports it (it usually has a label prop or we render above)
            // Accessing TextInputField source ... it typically doesn't have a label prop in previous context, 
            // but EditEducationDetailsScreen was rendering labels separately?
            // No, in EditEducationDetailsScreen:
            // <DropdownField ... placeholder="Grading System" /> 
            // <TextInputField ... placeholder="Aggregate CGPA" /> --> The placeholder acts as label in floating label inputs usually.
            // If TextInputField acts as floating label input, then `placeholder` prop is the label.
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
    }
});

export default DynamicAggregateInput;
