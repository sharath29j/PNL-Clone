import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, typography } from '../../../../styles/theme';
import { ChevronRight } from 'lucide-react-native';

interface LearnMoreCTAProps {
    onPress: () => void;
}

/**
 * LearnMoreCTA - Reusable "Learn More To Enrol" CTA component
 * Matches Figma design: node 12085:61834
 */
const LearnMoreCTA: React.FC<LearnMoreCTAProps> = ({ onPress }) => {
    return (
        <TouchableOpacity
            style={styles.container}
            onPress={onPress}
            activeOpacity={0.8}
        >
            <Text style={styles.text}>Learn More To Enroll</Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.primaryBlue,
        borderRadius: 8,
        paddingVertical: 12,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: {
        ...typography.p3Bold,
        color: colors.white,
    },
});

export default LearnMoreCTA;



