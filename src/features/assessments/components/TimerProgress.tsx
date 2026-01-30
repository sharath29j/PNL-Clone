import React, { useEffect, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Clock } from 'lucide-react-native';
import { colors, typography } from '../../../styles/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface TimerProgressProps {
    totalSeconds: number;
    remainingSeconds: number;
    timeLabel?: string;
}

const TimerProgress: React.FC<TimerProgressProps> = ({
    totalSeconds,
    remainingSeconds,
    timeLabel = "TIME REMAINING",
}) => {
    const size = 32;
    const strokeWidth = 3.5; // Thinner border for cleaner look
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const center = size / 2;

    const animatedValue = useRef(new Animated.Value(0)).current;
    const pulseValue = useRef(new Animated.Value(1)).current;

    const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0; // 0 to 1

    // Urgency Colors - Removed to match strict Figma (Blue Ring)
    // Figma Design Node: 7381-70049 -> Blue ring #0B6AEA
    const timerColor = '#0B6AEA';
    const isCritical = progress <= 0.1 && remainingSeconds > 0; // Keep pulse for UX, can be removed if strict static required

    // Animate Progress
    useEffect(() => {
        // progress goes from 1.0 down to 0.0
        // strokeDashoffset:
        // 0 = full circle
        // circumference = empty circle

        // We want full circle at start (progress 1).
        // offset = circumference * (1 - progress)

        const toValue = circumference * (1 - progress);

        Animated.timing(animatedValue, {
            toValue,
            duration: 900, // Slightly less than 1s to ensure completion before next tick
            easing: Easing.linear,
            useNativeDriver: true,
        }).start();
    }, [progress, circumference]);

    // Animate Pulse for Critical State (RED zone < 10%)
    useEffect(() => {
        if (isCritical) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseValue, {
                        toValue: 1.15,
                        duration: 500,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseValue, {
                        toValue: 1,
                        duration: 500,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                ])
            ).start();
        } else {
            pulseValue.setValue(1);
        }
    }, [isCritical]);

    // Format time directly
    const formattedTime = useMemo(() => {
        const h = Math.floor(remainingSeconds / 3600);
        const m = Math.floor((remainingSeconds % 3600) / 60);
        const s = remainingSeconds % 60;

        if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }, [remainingSeconds]);

    return (
        <View style={styles.container}>
            <Animated.View style={[styles.timerBar, { transform: [{ scale: pulseValue }] }]}>
                <Svg width={size} height={size} style={styles.svg}>
                    {/* Outer Ring - Static Border */}
                    <Circle
                        cx={center}
                        cy={center}
                        r={radius}
                        stroke={colors.lightGrey}
                        strokeWidth={strokeWidth}
                        fill="none"
                    />
                    {/* Inner Ring - Animated Stroke */}
                    <AnimatedCircle
                        cx={center}
                        cy={center}
                        r={radius}
                        stroke={timerColor}
                        strokeWidth={strokeWidth}
                        fill="none"
                        strokeDasharray={circumference}
                        strokeDashoffset={animatedValue}
                        strokeLinecap="round"
                        transform={`rotate(-90 ${center} ${center})`}
                    />
                </Svg>
                <View style={{ position: 'absolute', justifyContent: 'center', alignItems: 'center' }}>
                    <Clock size={18} color={colors.primaryDarkBlue} />
                </View>
            </Animated.View>
            <View style={styles.timeInfo}>
                <Text style={[styles.timeText, { color: timerColor }]}>
                    {formattedTime}
                </Text>
                <Text style={styles.timeLabel}>{timeLabel}</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    timerBar: {
        width: 32,
        height: 32,
        justifyContent: 'center',
        alignItems: 'center',
    },
    svg: {
        // rotation handled in transform prop of elements
    },
    timeInfo: {
        flexDirection: 'column',
    },
    timeText: {
        ...typography.p3Bold,
        lineHeight: 20,
        fontVariant: ['tabular-nums'], // Ensures numbers don't jump width
    },
    timeLabel: {
        ...typography.s1Regular,
        fontSize: 10,
        color: colors.textGrey,
        textTransform: 'uppercase',
        letterSpacing: 0.5
    },
});

export default TimerProgress;






