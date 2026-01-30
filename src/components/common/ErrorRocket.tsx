import React from 'react';
import { View, StyleSheet } from 'react-native';
import ErrorRocketSvg from '../../../assets/ErrorRocketDestroyed.svg';

interface ErrorRocketProps {
    width?: number;
    height?: number;
    size?: number;
    style?: any;
}

/**
 * ErrorRocket Component
 * 
 * Reusable component for the destroyed rocket SVG icon.
 * Used in failure screens.
 */
const ErrorRocket: React.FC<ErrorRocketProps> = ({
    width,
    height,
    size,
    style
}) => {
    const finalWidth = size || width || 138;
    const finalHeight = size || height || 211;

    return (
        <View style={[styles.container, { width: finalWidth, height: finalHeight }, style]}>
            <ErrorRocketSvg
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

export default ErrorRocket;
