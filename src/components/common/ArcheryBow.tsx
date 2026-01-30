import React from 'react';
import { View, StyleSheet } from 'react-native';
import ArcheryBowSvg from '../../../assets/archeryBow.svg';

interface ArcheryBowProps {
    width?: number;
    height?: number;
    size?: number;
    style?: any;
}

/**
 * ArcheryBow Component
 * 
 * Reusable component for the archery bow SVG icon.
 * Used for "Correct Answers" statistic.
 */
const ArcheryBow: React.FC<ArcheryBowProps> = ({
    width,
    height,
    size,
    style
}) => {
    const finalWidth = size || width || 24;
    const finalHeight = size || height || 24;

    return (
        <View style={[styles.container, { width: finalWidth, height: finalHeight }, style]}>
            <ArcheryBowSvg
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

export default ArcheryBow;
