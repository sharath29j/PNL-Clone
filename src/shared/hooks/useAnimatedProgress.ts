import { useRef, useEffect, useCallback } from 'react';
import { Animated, Easing } from 'react-native';

/**
 * useAnimatedProgress
 * Animates a value from 0 (or current) to a target percentage
 * 
 * @param targetPercentage The target percentage (0-100)
 * @param duration Animation duration in ms (default: 1500 for smoother feel)
 * @returns Animated.Value
 */
export const useAnimatedProgress = (
    targetPercentage: number,
    duration: number = 1500
) => {
    const animatedValue = useRef(new Animated.Value(0)).current;

    const animate = useCallback(() => {
        animatedValue.setValue(0);
        Animated.timing(animatedValue, {
            toValue: targetPercentage,
            duration: duration,
            // Use a smoother cubic-bezier like easing or easeOutQuart
            easing: Easing.out(Easing.exp),
            useNativeDriver: false,
        }).start();
    }, [targetPercentage, duration]);

    useEffect(() => {
        animate();
    }, [animate]);

    return { value: animatedValue, replay: animate };
};
