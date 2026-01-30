import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import NotificationIcon from '../../../assets/NotificationIcon.svg';
import { colors, typography, shadows } from '../../styles/theme';

interface NotificationBellProps {
    badgeCount: number;
    onPress?: () => void;
}

const NotificationBell: React.FC<NotificationBellProps> = ({ badgeCount, onPress }) => {
    // Limit badge count display to "9+" if greater than 9
    const displayCount = badgeCount > 9 ? '9+' : badgeCount.toString();

    return (
        <TouchableOpacity
            style={styles.container}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <NotificationIcon width={24} height={24} color={colors.primaryDarkBlue} />

            {badgeCount > 0 && (
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>{displayCount}</Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: colors.lightGrey, // Logic: Match the grey circular background from Figma
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    badge: {
        position: 'absolute',
        top: -2,  // moved up slightly to overlap border
        right: -2, // moved right slightly
        backgroundColor: '#EB5757', // Error color
        minWidth: 18, // slightly larger for visibility
        height: 18,
        borderRadius: 9,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 4,
        borderWidth: 1.5,
        borderColor: colors.white,
    },
    badgeText: {
        color: colors.white,
        fontSize: 10,
        fontWeight: '700',
        fontFamily: 'Inter',
        textAlign: 'center',
        lineHeight: 12,
    },
});

export default NotificationBell;
