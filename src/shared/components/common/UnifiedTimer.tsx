import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import Svg, { Path, Circle, G } from 'react-native-svg';
import { colors } from '../../../../styles/theme';

interface UnifiedTimerProps {
    size?: number;
    remainingSeconds: number;
    totalSeconds: number;
    showTimeText?: boolean; // If true, renders time inside/below (optional, often text is external)
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export const UnifiedTimer: React.FC<UnifiedTimerProps> = ({
    size = 32,
    remainingSeconds,
    totalSeconds,
    showTimeText = false
}) => {
    // 1. Calculate Progress (0 to 1)
    // Avoid division by zero
    const duration = Math.max(1, totalSeconds);
    const progress = Math.min(Math.max(remainingSeconds / duration, 0), 1);

    // 2. Animation Value (0 to 1)
    const animatedProgress = useRef(new Animated.Value(progress)).current;

    // Smoothly animate to new progress whenever it changes
    useEffect(() => {
        Animated.timing(animatedProgress, {
            toValue: progress,
            duration: 900, // Slightly less than 1s to allow catchup
            easing: Easing.linear,
            useNativeDriver: false, // SVG props require JS driver without Reanimated
        }).start();
    }, [progress]);

    // 3. Color Logic
    // > 50% -> Blue (#0B6AEA - based on SVG, or #1E6EFF provided in prompt?)
    // Prompt says: #1E6EFF. I'll use that.
    // <= 50% -> Orange (#FFA500)
    // <= 20% -> Red (#FF3B30)

    const getColor = (p: number) => {
        if (p > 0.5) return '#1E6EFF'; // Blue
        if (p > 0.2) return '#FFA500'; // Orange
        return '#FF3B30'; // Red
    };

    // We can also animate color if we want, but JS driver color interpolation is tricky with re-renders. 
    // We'll calculate strictly based on current progress target for stability.
    const currentColor = getColor(progress);

    // 4. SVG Dimensions
    // ViewBox is 32x32.
    // Center 16, 16.
    // Outer Radius ~13.3 (Diameter ~26.6).
    // Stroke Width estimate ~2.5.
    const radius = 12;
    const strokeWidth = 2.5;
    const circumference = 2 * Math.PI * radius;
    const center = 16;

    // Interpolate StrokeDashoffset
    // Full = 0 offset. Empty = circumference offset.
    // progress 1 -> offset 0.
    // progress 0 -> offset circumference.
    const strokeDashoffset = animatedProgress.interpolate({
        inputRange: [0, 1],
        outputRange: [circumference, 0]
    });

    return (
        <View style={{ width: size, height: size }}>
            <Svg width={size} height={size} viewBox="0 0 32 32">
                {/* 1. Track (Background Ring) - Derived from original SVG outer shape but stroke-based for matching */}
                <Circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={colors.lightGrey || '#E0E0E0'}
                    strokeWidth={strokeWidth}
                    fill="none"
                />

                {/* 2. Hands (Static from assets/timer.svg) - Tinted with current color or standard? 
                   Original SVG hands were Blue. I'll match current color for consistency/urgency.
                   d="M14.635 9.5..." 
                */}
                <Path
                    d="M14.635 9.5C15.2015 9.5 15.6607 9.9592 15.6607 10.5256V16.3376H21.4726C22.0391 16.3376 22.4983 16.7968 22.4983 17.3632C22.4983 17.9297 22.0391 18.3889 21.4726 18.3889H14.635C14.0686 18.3889 13.6094 17.9297 13.6094 17.3632V10.5256C13.6094 9.9592 14.0686 9.5 14.635 9.5Z"
                    fill={currentColor}
                />

                {/* 3. Animated Progress Ring */}
                {/* Rotate -90deg to start from top */}
                <G rotation="-90" origin={`${center}, ${center}`}>
                    <AnimatedCircle
                        cx={center}
                        cy={center}
                        r={radius}
                        stroke={currentColor}
                        strokeWidth={strokeWidth}
                        fill="none"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                    />
                </G>
            </Svg>
        </View>
    );
};
