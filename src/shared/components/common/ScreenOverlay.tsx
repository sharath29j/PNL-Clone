import React from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { colors } from '../../../../styles/theme';

interface ScreenOverlayProps {
    onPress?: () => void;
}

const ScreenOverlay: React.FC<ScreenOverlayProps> = ({ onPress }) => {
    return (
        <View style={styles.overlay}>
            {onPress && (
                <TouchableOpacity
                    style={styles.touchable}
                    onPress={onPress}
                    activeOpacity={1}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        zIndex: 10,
        // elevation: 10, // Android z-index equivalent if needed, but zIndex usually works with absolute
    },
    touchable: {
        width: '100%',
        height: '100%',
    }
});

export default ScreenOverlay;
