import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, borderRadius } from '../../../styles/theme';

interface ExplanationSectionProps {
    reason?: string;
    explanation: string;
}

/**
 * ExplanationSection Component
 * Displays reason and explanation text in a highlighted box
 * Based on Figma design (node-id=7381-70178)
 */
const ExplanationSection: React.FC<ExplanationSectionProps> = ({
    reason,
    explanation,
}) => {
    return (
        <View style={styles.container}>
            {reason ? (
                <View style={styles.block}>
                    <Text style={styles.title}>Reason</Text>
                    <Text style={styles.text}>{reason}</Text>
                </View>
            ) : null}

            {explanation ? (
                <View style={styles.block}>
                    <Text style={styles.title}>Explanation</Text>
                    <Text style={styles.text}>{explanation}</Text>
                </View>
            ) : null}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#F1F5F9', // Specific light blue from Figma screenshot
        borderRadius: 12,
        padding: 24,
        gap: 20,
        width: '100%',
    },
    block: {
        gap: 12,
    },
    title: {
        ...typography.p1Bold, // 20px Bold
        color: colors.primaryDarkBlue,
    },
    text: {
        ...typography.p3Regular, // 16px Regular
        color: colors.textGrey,
        lineHeight: 25,
    },
});

export default ExplanationSection;






