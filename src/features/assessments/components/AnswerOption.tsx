import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import RenderHtml from 'react-native-render-html';
import { colors, typography, borderRadius } from '../../../styles/theme';

type AnswerOptionState = 'attempted' | 'notAttempted' | 'skipped' | 'correct' | 'wrong' | 'correctMissed' | 'disabled';

interface AnswerOptionProps {
    optionText: string;
    optionNumber: string;
    isSelected?: boolean;
    state?: AnswerOptionState; // New prop for question state
    onPress?: () => void;
}

const AnswerOption: React.FC<AnswerOptionProps> = React.memo(({
    optionText,
    optionNumber,
    isSelected = false,
    state = 'notAttempted', // Default to not attempted
    onPress,
}) => {
    const { width } = useWindowDimensions();
    // Estimate width available for text: Screen Width - Padding (32) - Gap (12) - OptionNumber (25) - Border (2)
    const textWidth = width - 16 - 16 - 12 - 25 - 4;

    // Memoize RenderHtml props to prevent costly tree rerenders during parent animations (e.g. timers)
    const htmlSource = React.useMemo(() => ({ html: optionText }), [optionText]);
    const htmlBaseStyle = React.useMemo(() => ({
        ...typography.p4,
        color: (state === 'correct' || state === 'correctMissed')
            ? colors.successGreen
            : (state === 'wrong' ? colors.error : (isSelected ? colors.primaryBlue : colors.textGrey)),
    }), [state, isSelected]);

    const htmlTagsStyles = React.useMemo(() => ({
        p: { marginTop: 0, marginBottom: 0 },
    }), []);

    // Determine container style based on state
    const getContainerStyle = () => {
        if (state === 'correct') return [styles.optionContainer, styles.optionCorrect];
        if (state === 'wrong') return [styles.optionContainer, styles.optionWrong];
        if (state === 'correctMissed') return [styles.optionContainer, styles.optionCorrectMissed];
        if (state === 'disabled') return [styles.optionContainer, styles.optionDisabled];

        // Interactive states
        if (isSelected) {
            return [styles.optionContainer, styles.optionSelected];
        }

        switch (state) {
            case 'attempted':
                return [styles.optionContainer, styles.optionAttempted];
            case 'skipped':
                return [styles.optionContainer, styles.optionSkipped];
            case 'notAttempted':
            default:
                return styles.optionContainer;
        }
    };

    // Determine background shadow style based on state
    const getBackgroundShadowStyle = () => {
        if (state === 'correct') return [styles.backgroundShadow, styles.backgroundShadowCorrect];
        if (state === 'wrong') return [styles.backgroundShadow, styles.backgroundShadowWrong];
        if (state === 'correctMissed') return [styles.backgroundShadow, styles.backgroundShadowCorrectMissed];
        if (isSelected) return [styles.backgroundShadow, styles.backgroundShadowSelected];

        switch (state) {
            case 'attempted':
                return [styles.backgroundShadow, styles.backgroundShadowAttempted];
            case 'skipped':
                return [styles.backgroundShadow, styles.backgroundShadowSkipped];
            case 'notAttempted':
            default:
                return styles.backgroundShadow;
        }
    };

    const getOptionNumberStyle = () => {
        if (state === 'correct') return styles.optionNumberContainerCorrect;
        if (state === 'wrong') return styles.optionNumberContainerWrong;
        if (isSelected) return [styles.optionNumberContainer, styles.optionNumberContainerSelected];
        return styles.optionNumberContainer;
    };

    const getOptionNumberTextStyle = () => {
        if (state === 'correct') return styles.optionNumberTextCorrect;
        if (state === 'wrong') return styles.optionNumberTextWrong;
        if (isSelected) return styles.optionNumberTextSelected;
        return styles.optionNumber;
    };


    return (
        <TouchableOpacity
            style={styles.container}
            onPress={onPress}
            activeOpacity={state === 'disabled' || state === 'correct' || state === 'wrong' ? 1 : 0.7}
            disabled={state === 'disabled' || state === 'correct' || state === 'wrong' || state === 'correctMissed'}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
            {/* Background shadow layer */}
            <View style={getBackgroundShadowStyle()} />
            {/* Option container */}
            <View style={getContainerStyle()}>
                <View style={{ flex: 1, justifyContent: 'center' }}>
                    <RenderHtml
                        contentWidth={textWidth}
                        source={htmlSource}
                        baseStyle={htmlBaseStyle}
                        tagsStyles={htmlTagsStyles}
                    />
                </View>
                <View style={getOptionNumberStyle()}>
                    <Text style={getOptionNumberTextStyle()}>{optionNumber}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );
});

const styles = StyleSheet.create({
    container: {
        width: '100%',
        position: 'relative',
    },
    backgroundShadow: {
        position: 'absolute',
        top: 3,
        left: 0,
        right: 0,
        height: 52,
        backgroundColor: '#F1F5F9',
        borderWidth: 1,
        borderColor: '#F1F5F9',
        borderRadius: borderRadius.input,
    },
    optionContainer: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        borderRadius: borderRadius.input,
        paddingHorizontal: 16,
        paddingVertical: 14,
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 52,
    },
    optionSelected: {
        borderColor: colors.primaryBlue,
        borderWidth: 2,
        backgroundColor: '#E6F3FF', // Light blue background when selected
    },
    optionAttempted: {
        backgroundColor: '#E6F3FF', // Light blue background for attempted
        borderColor: colors.primaryBlue,
    },
    optionSkipped: {
        backgroundColor: '#FFF4E6', // Light orange/yellow background for skipped
        borderColor: colors.reviewOrange,
    },

    // New States
    optionCorrect: {
        backgroundColor: 'rgba(233, 247, 239, 1)',
        borderColor: colors.successGreen,
        borderWidth: 2,
    },
    optionWrong: {
        backgroundColor: '#fdeeee',
        borderColor: colors.error,
        borderWidth: 2,
    },
    optionCorrectMissed: {
        borderColor: colors.successGreen,
        borderWidth: 2,
        backgroundColor: 'rgba(233, 247, 239, 0.5)',
    },
    optionDisabled: {
        opacity: 0.6,
        backgroundColor: '#F5F5F5'
    },

    backgroundShadowAttempted: {
        backgroundColor: '#E6F3FF', // Light blue shadow for attempted
        borderColor: colors.primaryBlue,
    },
    backgroundShadowSkipped: {
        backgroundColor: '#FFF4E6', // Light orange/yellow shadow for skipped
        borderColor: colors.reviewOrange,
    },
    backgroundShadowCorrect: {
        backgroundColor: 'rgba(233, 247, 239, 1)',
        borderColor: colors.successGreen,
    },
    backgroundShadowWrong: {
        backgroundColor: '#fdeeee',
        borderColor: colors.error,
    },
    backgroundShadowCorrectMissed: {
        borderColor: colors.successGreen,
        backgroundColor: 'rgba(233, 247, 239, 0.5)',
    },
    backgroundShadowSelected: {
        backgroundColor: '#E6F3FF',
        borderColor: colors.primaryBlue,
    },

    optionText: {
        ...typography.p4,
        color: colors.textGrey,
        flex: 1,
    },
    optionNumberContainer: {
        width: 25,
        height: 25,
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 4,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 5,
    },
    optionNumberContainerCorrect: {
        width: 25,
        height: 25,
        borderWidth: 1,
        borderColor: colors.successGreen,
        borderRadius: 4,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 5,
        backgroundColor: colors.successGreen
    },
    optionNumberContainerWrong: {
        width: 25,
        height: 25,
        borderWidth: 1,
        borderColor: colors.error,
        borderRadius: 4,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 5,
        backgroundColor: colors.error
    },
    optionNumberContainerSelected: {
        borderColor: colors.primaryBlue,
        backgroundColor: colors.primaryBlue,
    },

    optionNumber: {
        ...typography.s1Regular,
        color: colors.textGrey,
    },
    optionNumberTextCorrect: {
        ...typography.s1Regular,
        color: colors.white,
    },
    optionNumberTextWrong: {
        ...typography.s1Regular,
        color: colors.white,
    },
    optionNumberTextSelected: {
        ...typography.s1Regular,
        color: colors.white,
    },
});

export default AnswerOption;






