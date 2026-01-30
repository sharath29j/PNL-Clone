import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, typography, borderRadius } from '../../../styles/theme';

interface GridAnswerOptionProps {
    optionNumber: string;
    isSelected?: boolean;
    onPress?: () => void;
}

const GridAnswerOption: React.FC<GridAnswerOptionProps> = ({
    optionNumber,
    isSelected = false,
    onPress,
}) => {
    return (
        <TouchableOpacity
            style={[
                styles.container,
                isSelected && styles.containerSelected,
            ]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <Text style={[
                styles.optionText,
                isSelected && styles.optionTextSelected,
            ]}>
                {optionNumber}
            </Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flexBasis: '22%', // Approximate width for 4 columns with gaps
        aspectRatio: 1,
        minHeight: 56,
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        borderRadius: borderRadius.input,
        justifyContent: 'center',
        alignItems: 'center',
    },
    containerSelected: {
        borderColor: colors.primaryBlue,
        borderWidth: 2,
        backgroundColor: '#F0F8FF', // Very light blue tint
    },
    optionText: {
        ...typography.p3Regular,
        color: colors.textGrey,
    },
    optionTextSelected: {
        ...typography.p3Regular,
        color: colors.primaryBlue,
        fontWeight: '600',
    },
});

export default GridAnswerOption;
