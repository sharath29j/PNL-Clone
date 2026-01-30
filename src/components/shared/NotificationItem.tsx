import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, typography } from '../../styles/theme';
import BellIcon from '../../../assets/bell-2.svg';
import ArrowUpwardIcon from '../../../assets/arrow_outward.svg';

export interface NotificationItemProps {
    id: string;
    title: string;
    description: string;
    timestamp: string;
    isRead: boolean;
    onPress: () => void;
}

const NotificationItem: React.FC<NotificationItemProps> = ({
    title,
    description,
    timestamp,
    isRead,
    onPress,
}) => {
    return (
        <TouchableOpacity
            style={styles.container}
            onPress={onPress}
            activeOpacity={0.7}
        >
            {/* Left: Icon */}
            <View style={styles.iconContainer}>
                <View style={styles.iconCircle}>
                    <BellIcon width={16} height={16} color={colors.primaryDarkBlue} />
                </View>
                {!isRead && <View style={styles.unreadDot} />}
            </View>

            {/* Middle: Content */}
            <View style={styles.contentContainer}>
                <Text style={styles.title} numberOfLines={1}>
                    {title}
                </Text>
                <Text style={styles.description} numberOfLines={2}>
                    {description}
                </Text>
            </View>

            {/* Right: Meta */}
            <View style={styles.metaContainer}>
                <ArrowUpwardIcon width={16} height={16} color={colors.primaryDarkBlue} style={styles.arrow} />
                <Text style={styles.timestamp}>{timestamp}</Text>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        paddingVertical: 12,
        alignItems: 'flex-start',
        borderBottomWidth: 1,
        borderBottomColor: '#F2F4F7', // Light divider
    },
    iconContainer: {
        position: 'relative',
        marginRight: 12,
    },
    iconCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#EBF2FC', // Light blue bg for icon
        justifyContent: 'center',
        alignItems: 'center',
    },
    unreadDot: {
        position: 'absolute',
        top: 0,
        right: 0,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#DA1E28', // Red alert color
        borderWidth: 1.5,
        borderColor: colors.white,
    },
    contentContainer: {
        flex: 1,
        justifyContent: 'center',
        marginRight: 8,
    },
    title: {
        ...typography.p4SemiBold,
        color: '#101828', // Dark grey/black
        marginBottom: 4,
    },
    description: {
        ...typography.s1Regular, // Small text
        color: '#667085', // Grey text
        lineHeight: 18,
    },
    metaContainer: {
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        height: '100%',
        minHeight: 40,
    },
    arrow: {
        marginBottom: 4,
        transform: [{ rotate: '45deg' }], // Arrow upward needs rotation to match design if it is pure up arrow. Design shows 45deg up-right.
    },
    timestamp: {
        fontSize: 10,
        color: '#667085',
        marginTop: 'auto', // Push to bottom
    },
});

export default NotificationItem;
