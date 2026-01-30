import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Lock, X } from 'lucide-react-native';
import { colors, typography } from '../../styles/theme';

interface LockedLessonAlertProps {
    visible: boolean;
    onClose: () => void;
    message?: string;
}

const LockedLessonAlert: React.FC<LockedLessonAlertProps> = ({
    visible,
    onClose,
    message = "Complete previous lesson to unlock the next lesson"
}) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }).start();

            // Auto-hide after 3 seconds
            const timer = setTimeout(() => {
                handleClose();
            }, 3000);
            return () => clearTimeout(timer);
        } else {
            fadeAnim.setValue(0);
        }
    }, [visible]);

    const handleClose = () => {
        Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
        }).start(() => onClose());
    };

    if (!visible) return null;

    return (
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
            <View style={styles.content}>
                <View style={styles.iconContainer}>
                    <Lock size={18} color={colors.white} />
                </View>
                <Text style={styles.text}>{message}</Text>
                <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
                    <X size={18} color={colors.white} />
                </TouchableOpacity>
            </View>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 60,
        left: 20,
        right: 20,
        zIndex: 9999,
        backgroundColor: colors.primaryBlue,
        borderRadius: 4,
        paddingHorizontal: 16,
        paddingVertical: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    iconContainer: {
        width: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    text: {
        flex: 1,
        ...typography.p4,
        color: '#f2f7fe',
        fontSize: 14,
    },
    closeBtn: {
        padding: 4,
    }
});

export default LockedLessonAlert;
