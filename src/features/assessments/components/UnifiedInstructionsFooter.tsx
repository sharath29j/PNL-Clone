import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { colors, typography, borderRadius } from '../../../styles/theme';
import Checkbox from '../../../components/SignUp/Checkbox';
import PrimaryButton from '../../../components/SignUp/PrimaryButton';

interface UnifiedInstructionsFooterProps {
    termsContent: React.ReactNode; // Accepts simple string or complex styled text
    buttonLabel: string;
    onStart: () => void;
    loading?: boolean;
    disabled?: boolean;
    // Controlled state for checkbox
    isChecked: boolean;
    onToggle: () => void;
}

/**
 * Unified Footer for Instructions Screens
 * Contains Terms Checkbox and Primary CTA
 */
const UnifiedInstructionsFooter: React.FC<UnifiedInstructionsFooterProps> = ({
    termsContent,
    buttonLabel,
    onStart,
    loading = false,
    disabled = false,
    isChecked,
    onToggle
}) => {
    return (
        <View style={styles.container}>
            {/* Terms Agreement - Only show if content exists */}
            {termsContent ? (
                <TouchableOpacity
                    style={styles.termsRow}
                    onPress={onToggle}
                    activeOpacity={0.7}
                >
                    <View style={styles.checkboxContainer}>
                        <Checkbox
                            checked={isChecked}
                            onToggle={onToggle}
                            size={16}
                        />
                    </View>
                    <View style={styles.textContainer}>
                        {typeof termsContent === 'string' ? (
                            <Text style={styles.termsText}>{termsContent}</Text>
                        ) : (
                            termsContent
                        )}
                    </View>
                </TouchableOpacity>
            ) : null}

            {/* Main Action Button */}
            <PrimaryButton
                label={buttonLabel}
                onPress={onStart}
                disabled={disabled || (!!termsContent && !isChecked)} // Only enforce check if terms exist
                isLoading={loading}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'column',
        gap: 16,
        width: '100%',
        paddingHorizontal: 16, // Consistent padding
        paddingBottom: 24,
    },
    termsRow: {
        flexDirection: 'row',
        gap: 12,
        alignItems: 'flex-start',
        width: '100%',
    },
    checkboxContainer: {
        paddingTop: 2, // Align with first line of text
        flexShrink: 0,
    },
    textContainer: {
        flex: 1,
    },
    termsText: {
        ...typography.s1Regular,
        color: colors.textGrey || colors.primaryDarkBlue, // Fallback/Match
        lineHeight: 16,
    },
});

export default UnifiedInstructionsFooter;
