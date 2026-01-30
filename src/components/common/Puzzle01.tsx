import React from 'react';
import { View, StyleSheet } from 'react-native';
import Puzzle01Svg from '../../../assets/Puzzle-01.svg';

interface Puzzle01Props {
    width?: number;
    height?: number;
    size?: number;
    style?: any;
}

/**
 * Puzzle01 Component
 * 
 * Reusable component for the Puzzle-01 SVG icon.
 * Used in Assignment Submission Success screen.
 */
const Puzzle01: React.FC<Puzzle01Props> = ({
    width,
    height,
    size,
    style
}) => {
    const finalWidth = size || width || 160;
    const finalHeight = size || height || 160;

    return (
        <View style={[styles.container, { width: finalWidth, height: finalHeight }, style]}>
            <Puzzle01Svg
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
        overflow: 'hidden',
    },
});

export default Puzzle01;
