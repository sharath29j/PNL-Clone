import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import Svg, { Path, Circle, G, Defs, LinearGradient, Stop, Filter, FeGaussianBlur, FeMerge, FeMergeNode } from 'react-native-svg';
import { colors } from '../../styles/theme';

interface UnifiedTimerProps {
    size?: number;
    remainingSeconds: number;
    totalSeconds: number;
    showTimeText?: boolean;
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export const UnifiedTimer: React.FC<UnifiedTimerProps> = ({
    size = 44,
    remainingSeconds,
    totalSeconds,
    showTimeText = false
}) => {
    // 1. Calculate Progress
    const duration = Math.max(1, totalSeconds);
    const progress = Math.min(Math.max(remainingSeconds / duration, 0), 1);

    // 2. Animation Values
    const animatedProgress = useRef(new Animated.Value(progress)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;

    // Progress Animation: Smooth transition
    useEffect(() => {
        Animated.timing(animatedProgress, {
            toValue: progress,
            duration: 1000,
            easing: Easing.bezier(0.4, 0, 0.2, 1),
            useNativeDriver: false,
        }).start();
    }, [progress]);

    // Pulse Animation: Critical state (<= 10% remaining)
    useEffect(() => {
        if (progress <= 0.1 && progress > 0) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.1,
                        duration: 500,
                        useNativeDriver: true,
                        easing: Easing.inOut(Easing.ease)
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 1,
                        duration: 500,
                        useNativeDriver: true,
                        easing: Easing.inOut(Easing.ease)
                    })
                ])
            ).start();
        } else {
            pulseAnim.setValue(1);
        }
    }, [progress]);

    // 3. Dynamic Color Logic
    const currentColor = useMemo(() => {
        if (progress > 0.5) return '#0B6AEA'; // Vibrant Blue
        if (progress > 0.15) return '#F2994A'; // Warm Orange
        return '#EB5757'; // Urgent Red
    }, [progress]);

    // 4. SVG Dimensions & Math
    const viewBoxSize = 44;
    const center = viewBoxSize / 2;
    const radius = 18;
    const strokeWidth = 3.5;
    const circumference = 2 * Math.PI * radius;

    const strokeDashoffset = animatedProgress.interpolate({
        inputRange: [0, 1],
        outputRange: [circumference, 0]
    });

    return (
        <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
            <Animated.View style={{
                width: size,
                height: size,
                transform: [{ scale: pulseAnim }],
            }}>
                <Svg width={size} height={size} viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}>
                    <Defs>
                        <Filter id="glow">
                            <FeGaussianBlur stdDeviation="1.5" result="coloredBlur" />
                            <FeMerge>
                                <FeMergeNode in="coloredBlur" />
                                <FeMergeNode in="SourceGraphic" />
                            </FeMerge>
                        </Filter>
                    </Defs>

                    {/* Background Track */}
                    <Circle
                        cx={center}
                        cy={center}
                        r={radius}
                        stroke="#E2E8F0"
                        strokeWidth={strokeWidth}
                        fill="none"
                        opacity={0.3}
                    />

                    {/* Progress Ring with Glow */}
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
                            filter="url(#glow)"
                        />
                    </G>

                    {/* Timer Icon Hands */}
                    <Path
                        d="M21.5 14V22.5H27"
                        stroke={currentColor}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                        transform={`translate(0.5, 0.5)`}
                    />
                    <Circle
                        cx={center}
                        cy={center}
                        r="1.5"
                        fill={currentColor}
                    />
                </Svg>
            </Animated.View>
        </View>
    );
};

