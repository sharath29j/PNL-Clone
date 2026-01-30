import React from 'react';
import { View, StyleSheet } from 'react-native';
import IndiaFlagSvg from '../../../assets/India.svg';

interface IndiaFlagProps {
    width?: number;
    height?: number;
    size?: number; // Convenience prop for square icons
    style?: any;
}

/**
 * India Flag Component
 * 
 * Reusable component for the India flag icon (India.svg).
 * Used in phone number input fields to indicate the country code.
 */
const IndiaFlag: React.FC<IndiaFlagProps> = ({
    width,
    height,
    size,
    style
}) => {
    const finalWidth = size || width || 24;
    const finalHeight = size || height || 24;

    return (
        <View style={[styles.container, { width: finalWidth, height: finalHeight }, style]}>
            <IndiaFlagSvg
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

export default IndiaFlag;
