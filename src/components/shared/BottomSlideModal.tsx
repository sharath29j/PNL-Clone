import React, { useEffect, useRef, useState } from 'react';
import {
    Modal,
    View,
    StyleSheet,
    Animated,
    Dimensions,
    TouchableWithoutFeedback,
    PanResponder,
    KeyboardAvoidingView,
    Platform,
    Easing
} from 'react-native';
import { colors, shadows } from '../../styles/theme';

interface BottomSlideModalProps {
    visible: boolean;
    onClose: () => void;
    children: React.ReactNode;
    height?: number | 'auto'; // 'auto' will fit content
    dismissible?: boolean; // If false, user cannot close by tapping backdrop
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const BottomSlideModal: React.FC<BottomSlideModalProps> = ({
    visible,
    onClose,
    children,
    height = 'auto',
    dismissible = true,
}) => {
    const [contentHeight, setContentHeight] = useState(0);
    // Slide animation value: 0 = hidden (bottom), 1 = visible (top)
    const slideAnim = useRef(new Animated.Value(0)).current;

    // Backdrop opacity animation
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            // Reset to ensure smooth fresh entry every time
            slideAnim.setValue(0);
            fadeAnim.setValue(0);

            // Animate In - Smooth Slide Up
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: 1,
                    duration: 400,
                    useNativeDriver: true,
                    easing: Easing.out(Easing.cubic),
                }),
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 400,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            // Animate Out - Smooth Slide Down
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                    easing: Easing.in(Easing.cubic),
                }),
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [visible]);

    // Calculate translation based on height
    // If auto, we guess/measure. For now, let's just translate from SCREEN_HEIGHT
    const translateY = slideAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [SCREEN_HEIGHT, 0],
    });

    const handleBackdropPress = () => {
        if (dismissible) {
            onClose();
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none" // We handle animation manually
            onRequestClose={dismissible ? onClose : () => { }}
            statusBarTranslucent
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.container}
            >
                {/* Backdrop */}
                <TouchableWithoutFeedback onPress={handleBackdropPress}>
                    <Animated.View
                        style={[
                            styles.backdrop,
                            { opacity: fadeAnim }
                        ]}
                    />
                </TouchableWithoutFeedback>

                {/* Modal Content */}
                <Animated.View
                    style={[
                        styles.modalContainer,
                        {
                            transform: [{ translateY }],
                            // If fixed height is provided, use it, else auto
                            ...(height !== 'auto' ? { height } : {}),
                        }
                    ]}
                    onLayout={(event) => {
                        if (height === 'auto') {
                            setContentHeight(event.nativeEvent.layout.height);
                        }
                    }}
                >
                    {/* Drag Handle (Visual only for now) */}
                    <View style={styles.dragHandleContainer}>
                        <View style={styles.dragHandle} />
                    </View>

                    {children}
                </Animated.View>
            </KeyboardAvoidingView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContainer: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingTop: 12,
        paddingHorizontal: 24,
        paddingBottom: 40, // Safe area padding
        width: '100%',
        ...shadows.activeElement,
    },
    dragHandleContainer: {
        width: '100%',
        alignItems: 'center',
        marginBottom: 20,
    },
    dragHandle: {
        width: 48,
        height: 4,
        backgroundColor: '#E2EBF3', // Light grey from theme
        borderRadius: 2,
    },
});

export default BottomSlideModal;
