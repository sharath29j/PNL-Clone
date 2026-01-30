import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, typography } from '../../../styles/theme';

export type QuestionTagState = 'Unanswered' | 'Selected' | 'Answered' | 'Review Unanswered' | 'Review Answered' | 'Correct' | 'Incorrect';

export interface TestQuestionTagProps {
    questionNo?: string;
    index?: number;
    visited?: boolean;
    answered?: boolean;
    markedForReview?: boolean;
    isCurrent?: boolean;
    state?: QuestionTagState;
    size?: number;
    onPress?: () => void;
}

// Palette: Legend Theme Map
const THEME = {
    unanswered: { bg: colors.white, border: '#F1F5F9', text: colors.textGrey, borderThickness: 1 },
    selected: { bg: colors.white, border: colors.primaryBlue, text: colors.primaryBlue, borderThickness: 2 },
    answered: { bg: colors.primaryBlue, border: colors.primaryBlue, text: colors.white, borderThickness: 0 },
    reviewUnanswered: { bg: colors.reviewOrange, border: colors.reviewOrange, text: colors.white, borderThickness: 0 },
    // Review Answered is special (Split)
};

/**
 * UnifiedQuestionTag
 * Matches the exact visual legend provided:
 * 1. Unanswered: White, Grey Border
 * 2. Current: White, Blue Border
 * 3. Answered: Blue Fill
 * 4. Unanswered & Marked: Orange Fill
 * 5. Answered & Marked: Split (Orange Top / Blue Bottom)
 */
const UnifiedQuestionTag: React.FC<TestQuestionTagProps> = ({
    questionNo,
    index,
    visited = false,
    answered = false,
    markedForReview = false,
    isCurrent = false,
    state: manualState,
    size = 36, // Standard size from design
    onPress,
}) => {
    // 1. Determine Effective State
    let currentState: QuestionTagState = 'Unanswered';

    if (manualState) {
        currentState = manualState;
    } else {
        // Priority Logic matching standard exam rules
        if (isCurrent) {
            currentState = 'Selected'; // "Current Question" visual overrides others usually, OR it adds a border. 
            // In the legend, "Current Question" is distinct. 
            // If I am on an answered question, does it show as "Answered" or "Current"?
            // Usually "Current" adds a blue highlight border.
            // But strict legend says "Current" is white with blue border.
            // If I am on an answered question, it should probably show "Current" (White/Blue Border) 
            // OR retain its status with a highlight?
            // "Current Question" in legend is typically for the cursor.
            // Let's assume strict mapping:
            currentState = 'Selected';
        } else if (markedForReview && answered) {
            currentState = 'Review Answered';
        } else if (markedForReview && !answered) {
            currentState = 'Review Unanswered';
        } else if (answered) {
            currentState = 'Answered';
        } else {
            currentState = 'Unanswered';
        }
    }

    // 2. Select Theme Styles
    let themeStyle = THEME.unanswered;
    let isSplitView = false;

    switch (currentState) {
        case 'Selected':
            themeStyle = THEME.selected;
            break;
        case 'Answered':
            themeStyle = THEME.answered;
            break;
        case 'Review Unanswered':
            themeStyle = THEME.reviewUnanswered;
            break;
        case 'Review Answered':
            // Special Case: Orange/Blue Split
            themeStyle = { bg: colors.reviewOrange, border: colors.reviewOrange, text: colors.white, borderThickness: 0 };
            isSplitView = true;
            break;
        case 'Correct':
            themeStyle = { bg: colors.successGreen, border: colors.successGreen, text: colors.white, borderThickness: 0 };
            break;
        case 'Incorrect':
            themeStyle = { bg: colors.error || '#D32F2F', border: colors.error || '#D32F2F', text: colors.white, borderThickness: 0 };
            break;
        default:
            themeStyle = THEME.unanswered;
    }

    const Container = onPress ? TouchableOpacity : View;
    const displayText = questionNo || (index !== undefined ? (index + 1).toString() : '');
    const isMediumFont = isCurrent;

    return (
        <Container
            style={[
                styles.container,
                {
                    width: size,
                    height: size,
                    backgroundColor: themeStyle.bg,
                    borderColor: themeStyle.border,
                    borderWidth: themeStyle.borderThickness,
                }
            ]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            {/* Split View for Answered & Marked: Blue Bottom Half */}
            {isSplitView && (
                <View style={[styles.splitBottomHalf, { backgroundColor: colors.primaryBlue }]} />
            )}

            <Text style={[
                styles.textBase,
                {
                    color: themeStyle.text,
                    fontWeight: isMediumFont ? '600' : '400',
                    // Split view text must be white, which comes from baseTheme for review states
                }
            ]}>
                {displayText}
            </Text>
        </Container>
    );
};

const styles = StyleSheet.create({
    container: {
        borderRadius: 6, // Slightly rounded as per common UI, or 4 for sharper
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden', // Ensures split view stays inside
    },
    textBase: {
        ...typography.p4, // Use p4 for clearer number
        fontSize: 14,
        zIndex: 2, // Above split background
    },
    splitBottomHalf: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '50%',
        width: '100%',
        zIndex: 1,
    }
});

export default UnifiedQuestionTag;
