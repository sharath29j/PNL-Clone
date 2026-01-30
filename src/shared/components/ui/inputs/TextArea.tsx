import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import BaseInput from './BaseInput';
import { BaseInputProps } from './types';
import { colors, typography } from '../../../../styles/theme';

interface TextAreaProps extends BaseInputProps {
    showCharCount?: boolean;
}

const TextArea: React.FC<TextAreaProps> = ({
    maxLength,
    value,
    showCharCount,
    ...props
}) => {
    return (
        <View style={styles.container}>
            <BaseInput
                {...props}
                value={value}
                multiline={true}
                numberOfLines={4}
                maxLength={maxLength}
                containerStyle={styles.baseInputContainer}
            />
            {showCharCount && maxLength && (
                <Text style={styles.charCount}>
                    {value.length}/{maxLength}
                </Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
    },
    baseInputContainer: {
        marginBottom: 0, // Remove bottom margin to keeping count tight
    },
    charCount: {
        ...typography.s1Regular,
        color: colors.textGrey,
        textAlign: 'right',
        marginTop: 4,
    },
});

export default TextArea;
