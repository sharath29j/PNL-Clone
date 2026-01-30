import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { colors, typography, spacing, borderRadius } from '../../../../styles/theme';
import LoaderIcon from '../common/LoaderIcon';

interface PrimaryButtonProps {
    label: string;
    onPress: () => void;
    disabled?: boolean;
    isLoading?: boolean;
}

const PrimaryButton: React.FC<PrimaryButtonProps> = ({ label, onPress, disabled = false, isLoading = false }) => {
    const handlePress = () => {
        if (!disabled && !isLoading && onPress) {
            onPress();
        }
    };

    return (
        <TouchableOpacity
            style={[
                styles.button,
                (disabled || isLoading) && styles.buttonDisabled,
            ]}
            onPress={handlePress}
            disabled={disabled || isLoading}
            activeOpacity={0.7}
        >
            {isLoading ? (
                <View style={styles.contentRow}>
                    <LoaderIcon color="#72818c" size={20} />
                    <Text style={[styles.buttonText, styles.buttonTextDisabled, { marginLeft: 8 }]}>
                        {label}
                    </Text>
                </View>
            ) : (
                <Text style={[styles.buttonText, disabled && styles.buttonTextDisabled]}>{label}</Text>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        backgroundColor: colors.primaryBlue,
        borderRadius: borderRadius.input,
        paddingHorizontal: spacing.cardPaddingH / 2, // 24px
        paddingVertical: 10,
        minWidth: 140,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonDisabled: {
        backgroundColor: '#ededed', // Exact grey from Figma
        opacity: 1,
    },
    buttonText: {
        ...typography.p4SemiBold,
        color: colors.white,
        textAlign: 'center',
    },
    buttonTextDisabled: {
        color: '#72818c', // Exact grey text from Figma
    },
    contentRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default PrimaryButton;

