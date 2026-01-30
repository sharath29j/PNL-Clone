import React from 'react';
import { View, StyleSheet } from 'react-native';
import TimerSvg from '../../../assets/timer.svg';

interface AssessmentTimerProps {
    width?: number;
    height?: number;
    size?: number;
    style?: any;
}

/**
 * AssessmentTimer Component
 * 
 * Reusable component for the timer SVG icon.
 */
const AssessmentTimer: React.FC<AssessmentTimerProps> = ({
    width,
    height,
    size,
    style
}) => {
    const finalWidth = size || width || 24;
    const finalHeight = size || height || 24;

    return (
        <View style={[styles.container, { width: finalWidth, height: finalHeight }, style]}>
            <TimerSvg
                width={finalWidth}
                height={finalHeight}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default AssessmentTimer;
