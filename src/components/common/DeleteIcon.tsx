import React from 'react';
import { View, StyleSheet } from 'react-native';
import DeleteIconSvg from '../../../assets/deleteIcon.svg';

interface DeleteIconProps {
    width?: number;
    height?: number;
    size?: number; // Convenience prop for square icons
    color?: string; // Optional color tint
    style?: any;
}

/**
 * Delete Icon Component
 * 
 * Reusable component for the delete icon (deleteIcon.svg).
 * Used in delete buttons, remove actions, and anywhere deletion is needed.
 * Supports fill color for customization.
 */
const DeleteIcon: React.FC<DeleteIconProps> = ({
    width,
    height,
    size,
    color,
    style
}) => {
    // If size is provided, use it for both width and height (square)
    // Otherwise use width/height or default to 24x24
    const finalWidth = size || width || 24;
    const finalHeight = size || height || 24;

    return (
        <View style={[styles.container, { width: finalWidth, height: finalHeight }, style]}>
            <DeleteIconSvg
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

export default DeleteIcon;
