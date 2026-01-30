import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography } from '../../../../styles/theme';

interface StrengthDescriptionProps {
    title: string;
    description: string;
    abbreviation?: string; // Optional abbreviation for the icon
}

/**
 * StrengthDescription - Reusable strength description block
 * Matches Figma design: node 11241:55377
 * Layout: Row with Icon (Left) and Content (Right)
 */
const StrengthDescription: React.FC<StrengthDescriptionProps> = ({ title, description, abbreviation }) => {
    return (
        <View style={styles.container}>
            {/* Icon / Avatar Placeholder */}
            <View style={styles.iconContainer}>
                {/* Design shows grey circle. We can put abbreviation if needed, or leave blank to match wireframe exactly. 
                     Using abbreviation if available makes it livelier. 
                 */}
                {abbreviation && <Text style={styles.iconText}>{abbreviation}</Text>}
            </View>

            <View style={styles.textContainer}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.description}>{description}</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row', // Horizontal layout
        alignItems: 'flex-start',
        gap: 16, // Gap between icon and text
        width: '100%',
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24, // Circle
        backgroundColor: '#E0E0E0', // Grey from screenshot (approx)
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    iconText: {
        ...typography.h6,
        color: colors.primaryDarkBlue,
        fontSize: 16,
    },
    textContainer: {
        flex: 1,
        flexDirection: 'column',
        gap: 4,
    },
    title: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
    },
    description: {
        ...typography.p4,
        color: colors.textGrey,
        lineHeight: 20,
    },
});

export default StrengthDescription;



