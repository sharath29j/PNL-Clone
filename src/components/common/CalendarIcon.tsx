import React from 'react';
import { View, StyleSheet } from 'react-native';
import CalendarIconSvg from '../../../assets/CalendarIconSvg.svg';

interface CalendarIconProps {
    width?: number;
    height?: number;
    size?: number; // Convenience prop for square icons
    style?: any;
    color?: string;
}

/**
 * Calendar Icon Component
 * 
 * Reusable component for the calendar icon (CalendarIconSvg.svg).
 * Used in date fields, profile screens, and anywhere date selection is needed.
 */
const CalendarIcon: React.FC<CalendarIconProps> = ({
    width,
    height,
    size,
    style,
    color
}) => {
    // If size is provided, use it for both width and height (square)
    // Otherwise use width/height or default to 24x24
    const finalWidth = size || width || 24;
    const finalHeight = size || height || 24;

    return (
        <View style={[styles.container, { width: finalWidth, height: finalHeight }, style]}>
            <CalendarIconSvg
                width={finalWidth}
                height={finalHeight}
                fill={color}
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

export default CalendarIcon;

