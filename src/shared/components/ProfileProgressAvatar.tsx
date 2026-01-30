import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Text, Image, Animated, TextInput, TouchableOpacity } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, typography } from '../../styles/theme';
import Avatar from '../../components/common/Avatar';
import EditPencilIcon from '../../components/common/EditPencilIcon';
import { useAnimatedProgress } from '../hooks/useAnimatedProgress';
import { useIsFocused } from '@react-navigation/native';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// Calculate circumference for animation logic
const getCircumference = (radius: number) => 2 * Math.PI * radius;

interface ProfileProgressAvatarProps {
    /** Variant controls the behavior */
    variant: 'static' | 'animated';
    /** Current progress percentage (0-100) - Required for animated, ignored for static */
    percentage?: number;
    /** Avatar size (diameter) - defaults to 40 for header */
    size?: number;
    /** Image source URL or object */
    avatarSource?: any;
    /** Whether to show edit icon (Profile screen) */
    showEditIcon?: boolean;
    /** Edit icon press handler */
    onEditPress?: () => void;
    /** Press handler for the whole avatar */
    onPress?: () => void;
    /** Custom stroke width */
    strokeWidth?: number;
    /** Whether to show percentage badge (defaults to true for animated, false for static) */
    showPercentageBadge?: boolean;
}

/**
 * ProfileProgressAvatar
 * Global component for displaying user avatar.
 * 
 * variant="static": Simple avatar, no ring, no animation. Used in Navbar.
 * variant="animated": Animated progress ring, green color, percentage. Used in Profile Page & Complete Profile widget.
 */
export const ProfileProgressAvatar: React.FC<ProfileProgressAvatarProps> = ({
    variant,
    percentage = 0,
    size = 40,
    avatarSource,
    showEditIcon = false,
    onEditPress,
    onPress,
    strokeWidth,
    showPercentageBadge, // Can override default behavior
}) => {
    // Determine props based on variant
    const isAnimated = variant === 'animated';
    const showRing = isAnimated; // Only show ring if animated
    const showBadge = showPercentageBadge !== undefined ? showPercentageBadge : isAnimated; // Default to true if animated, false if static

    // Safety check for percentage
    const safePercentage = Math.min(100, Math.max(0, percentage || 0));

    // Calculate dimensions
    const ringStrokeWidth = strokeWidth || (size < 50 ? 2 : 3);
    const radius = (size - ringStrokeWidth) / 2;
    const circumference = getCircumference(radius);
    const center = size / 2;

    // Avatar size logic
    // If showing ring, avatar is smaller to fit inside.
    // If static, avatar takes full size.
    const avatarSize = showRing ? size - (ringStrokeWidth * 3) : size;

    // Animation
    // Animation
    const { value: animatedProgress, replay } = useAnimatedProgress(safePercentage, 2000);

    // Trigger animation on screen focus if animated variant
    // We use a try-catch-like approach for useIsFocused in case it's used outside navigation context
    // But since hooks can't be conditional, we assume navigation exists or we mock it.
    // However, it's safer to just use it if we are sure package exists.
    // The prompt implies navigation context.
    const isFocused = useIsFocused();

    useEffect(() => {
        if (isFocused && isAnimated) {
            replay();
        }
    }, [isFocused, isAnimated, replay]);

    const strokeDashoffset = animatedProgress.interpolate({
        inputRange: [0, 100],
        outputRange: [circumference, 0],
    });

    const ContainerComponent = onPress ? TouchableOpacity : View;

    return (
        <ContainerComponent
            onPress={onPress}
            activeOpacity={onPress ? 0.7 : 1}
            style={[
                styles.container,
                { width: size, height: size }
            ]}
        >
            {/* SVG Ring - ONLY visible for 'animated' variant */}
            {showRing && (
                <View style={StyleSheet.absoluteFill}>
                    <Svg width={size} height={size}>
                        {/* Background Track */}
                        <Circle
                            cx={center}
                            cy={center}
                            r={radius}
                            stroke={colors.lightGrey}
                            strokeWidth={ringStrokeWidth}
                            fill="none"
                        />
                        {/* Progress Arc */}
                        <AnimatedCircle
                            cx={center}
                            cy={center}
                            r={radius}
                            stroke={colors.successGreen}
                            strokeWidth={ringStrokeWidth}
                            fill="none"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            strokeLinecap="round"
                            transform={`rotate(-90 ${center} ${center})`}
                        />
                    </Svg>
                </View>
            )}

            {/* Avatar Image */}
            <View style={[
                styles.imageContainer,
                {
                    width: avatarSize,
                    height: avatarSize,
                    borderRadius: avatarSize / 2,
                    backgroundColor: colors.lightGrey
                }
            ]}>
                {avatarSource ? (
                    <Image
                        source={typeof avatarSource === 'string' ? { uri: avatarSource } : avatarSource}
                        style={styles.image}
                        resizeMode="cover"
                    />
                ) : (
                    <Avatar size={avatarSize} />
                )}
            </View>

            {/* Percentage Badge - ONLY if enabled (default true for animated) */}
            {showBadge && (
                <View style={[styles.badge, { top: -size * 0.15 }]}>
                    <Text style={styles.badgeText}>{Math.round(safePercentage)}%</Text>
                </View>
            )}

            {/* Edit Icon */}
            {showEditIcon && (
                <TouchableOpacity
                    style={[styles.editButton, { bottom: -2, right: -2 }]}
                    onPress={onEditPress}
                    activeOpacity={0.8}
                >
                    <View style={styles.editIconBg}>
                        <EditPencilIcon size={12} color={colors.primaryBlue} />
                    </View>
                </TouchableOpacity>
            )}
        </ContainerComponent>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    imageContainer: {
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    badge: {
        position: 'absolute',
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 36,
        zIndex: 10,
    },
    badgeText: {
        fontSize: 10,
        fontWeight: '600',
        color: colors.successGreen,
    },
    editButton: {
        position: 'absolute',
        zIndex: 10,
    },
    editIconBg: {
        backgroundColor: colors.white,
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.lightGrey,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    }
});
