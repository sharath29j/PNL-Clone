import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { colors, typography } from '../../../styles/theme';
import useProfileStore from '../../../store/useProfileStore';
import CreamCollarLogo from '../../../components/common/CreamCollarLogo';
import AssessmentLogo from '../../../components/common/AssessmentLogo';
import Avatar from '../../../components/common/Avatar';

// Icons removed - will be added later

import NotificationBell from '../../../components/shared/NotificationBell';

interface HeaderProps {
    onProfilePress?: () => void;
    onNotificationPress?: () => void;
    onLogoPress?: () => void;
    useAssessmentLogo?: boolean; // Use assessment logo instead of regular logo
}

import { ProfileProgressAvatar } from '../../../shared/components/ProfileProgressAvatar';

// ... other imports

const Header: React.FC<HeaderProps> = ({ onProfilePress, onNotificationPress, onLogoPress, useAssessmentLogo = false }) => {
    // Get notifications and badgeCount from store
    const { badgeCount, profilePercentage, profileData, profileDetails } = useProfileStore();

    // Calculate percentage (safe fallback)
    const percentageValue = profilePercentage?.overallPercentage ?? profilePercentage?.percentage ?? 0;

    // Get Avatar content
    const userData = { ...(profileData || {}), ...(profileDetails || {}) };
    const avatarUrl = userData?.profilePicture || userData?.profile_picture;

    return (
        <View style={styles.container}>
            {/* Left Section: Logo */}
            <View style={styles.leftSection}>
                {/* ... Logo ... */}
                <TouchableOpacity
                    onPress={onLogoPress}
                    activeOpacity={0.7}
                    style={styles.logoContainer}
                >
                    {useAssessmentLogo ? (
                        <AssessmentLogo size={32} />
                    ) : (
                        <CreamCollarLogo width={149} height={32} />
                    )}
                </TouchableOpacity>
            </View>

            {/* Right Section: Notification and Profile */}
            <View style={styles.rightSection}>
                {/* Notification Icon */}
                <NotificationBell
                    badgeCount={badgeCount}
                    onPress={onNotificationPress}
                />

                {/* Profile Avatar */}
                <ProfileProgressAvatar
                    variant="static"
                    size={40}
                    avatarSource={avatarUrl}
                    onPress={onProfilePress}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.white,
        borderBottomWidth: 1,
        borderBottomColor: colors.lightGrey,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        width: '100%',
        zIndex: 10, // Ensure header stays on top
        elevation: 2, // Android shadow
    },
    leftSection: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logoContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: colors.lightGrey,
        borderWidth: 1,
        borderColor: '#E2EBF3', // Subtle border
    },
    rightSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8, // Spacing between Bell and Avatar
    },
});

export default Header;

