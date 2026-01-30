import React from 'react';
import { View, StyleSheet } from 'react-native';
import TrophySvg from '../../../assets/trophy.svg';

interface TrophyProps {
    width?: number;
    height?: number;
    size?: number;
    style?: any;
}

/**
 * Trophy Component
 * 
 * Reusable component for the trophy SVG icon.
 * Used in success screens and achievement displays.
 */
const Trophy: React.FC<TrophyProps> = ({
    width,
    height,
    size,
    style
}) => {
    const finalWidth = size || width || 160;
    const finalHeight = size || height || 160;

    return (
        <View style={[styles.container, { width: finalWidth, height: finalHeight }, style]}>
            <TrophySvg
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

export default Trophy;
