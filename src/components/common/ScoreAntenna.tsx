import React from 'react';
import { View, StyleSheet } from 'react-native';
import Antenna1Svg from '../../../assets/antenna1.svg';
import Antenna2Svg from '../../../assets/antenna2.svg';
import Antenna3Svg from '../../../assets/antenna3.svg';

interface ScoreAntennaProps {
    width?: number;
    height?: number;
    size?: number;
    score?: number; // Percentage (0-100)
    style?: any;
}

/**
 * ScoreAntenna Component
 * 
 * Reusable component for the score antenna SVG icon.
 * Dynamically shows antenna 1, 2, or 3 based on the score.
 */
const ScoreAntenna: React.FC<ScoreAntennaProps> = ({
    width,
    height,
    size,
    score = 0,
    style
}) => {
    const finalWidth = size || width || 24;
    const finalHeight = size || height || 24;

    // Determine which antenna to show logic
    // 0-33: Antenna 1
    // 34-66: Antenna 2
    // 67-100: Antenna 3
    let AntennaComponent = Antenna1Svg;
    if (score > 66) {
        AntennaComponent = Antenna3Svg;
    } else if (score > 33) {
        AntennaComponent = Antenna2Svg;
    }

    return (
        <View style={[styles.container, { width: finalWidth, height: finalHeight }, style]}>
            <AntennaComponent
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

export default ScoreAntenna;
