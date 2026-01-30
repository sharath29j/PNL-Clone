import React from 'react';
import { Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { colors, typography } from '../../styles/theme';

interface PrimaryButtonProps {
    label: string;
    onPress: () => void;
    disabled?: boolean;
    loading?: boolean;
}

const PrimaryButton: React.FC<PrimaryButtonProps> = ({
    label,
    onPress,
    disabled = false,
    loading = false
}) => {
    return (
        <TouchableOpacity
            style={[styles.container, disabled && styles.disabled]}
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.8}
        >
            {loading ? (
                <ActivityIndicator color={colors.white} />
            ) : (
                <Text style={styles.label}>{label}</Text>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.primaryBlue,
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
    },
    disabled: {
        backgroundColor: colors.lightGrey,
        opacity: 0.7,
    },
    label: {
        color: colors.white,
        fontSize: 16,
        fontWeight: '600',
    },
});

export default PrimaryButton;
