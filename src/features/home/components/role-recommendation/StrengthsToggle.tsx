import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
import { colors, typography } from '../../../../styles/theme';

export type ToggleOption = 'Skills' | 'Knowledge';

interface StrengthsToggleProps {
    selected: ToggleOption;
    onToggle: (option: ToggleOption) => void;
}

/**
 * StrengthsToggle - Reusable toggle component for Skills/Knowledge switching
 * Exact implementation of Figma design: node 12085:61726
 */
const StrengthsToggle: React.FC<StrengthsToggleProps> = ({ selected, onToggle }) => {
    const isSkills = selected === 'Skills';

    // Animation values
    const animatedValue = useRef(new Animated.Value(isSkills ? 0 : 1)).current;

    useEffect(() => {
        Animated.timing(animatedValue, {
            toValue: isSkills ? 0 : 1,
            duration: 300,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false, // Layout properties cannot use native driver
        }).start();
    }, [isSkills]);

    // Interpolations for Pill
    const pillLeft = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [4, 72] // Left padding 4px -> 176 - 100 - 4 = 72px
    });

    const pillWidth = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [80, 100] // Skills width 80 -> Knowledge width 100 (from Figma)
    });

    // Interpolations for Text Color
    const skillsColor = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [colors.white, colors.primaryBlue]
    });

    const knowledgeColor = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [colors.primaryBlue, colors.white]
    });

    return (
        <View style={styles.container}>
            {/* Animated Pill Background */}
            <Animated.View
                style={[
                    styles.pill,
                    {
                        left: pillLeft,
                        width: pillWidth,
                    }
                ]}
            />

            {/* Touchable Options Overlay */}
            <View style={styles.optionsContainer}>
                <TouchableOpacity
                    style={styles.option}
                    onPress={() => onToggle('Skills')}
                    activeOpacity={0.8}
                >
                    <Animated.Text style={[styles.text, { color: skillsColor }]}>
                        Skills
                    </Animated.Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.option}
                    onPress={() => onToggle('Knowledge')}
                    activeOpacity={0.8}
                >
                    <Animated.Text style={[styles.text, { color: knowledgeColor }]}>
                        Knowledge
                    </Animated.Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: 176, // Exact width from Figma
        height: 38, // Exact height from Figma (including border)
        borderRadius: 31, // Exact radius
        borderWidth: 1,
        borderColor: colors.primaryBlue,
        backgroundColor: colors.white,
        position: 'relative',
        justifyContent: 'center',
    },
    pill: {
        position: 'absolute',
        top: 3, // (38 - 1*2 - 30) / 2 = 3px vertical padding
        height: 30, // Exact height from Figma
        backgroundColor: colors.primaryBlue,
        borderRadius: 16, // Exact radius from Figma
    },
    optionsContainer: {
        flexDirection: 'row',
        width: '100%',
        height: '100%',
    },
    option: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: {
        ...typography.p4SemiBold, // Inter SemiBold 14
        textAlign: 'center',
    },
});

export default StrengthsToggle;
