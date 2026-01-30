import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { colors, typography } from '../../../styles/theme';
import PrimaryButton from '../../../components/SignUp/PrimaryButton';
import SecondaryButton from '../../../components/SignUp/SecondaryButton';
import Avatar from '../../../components/common/Avatar';
import BottomSlideModal from '../../../components/shared/BottomSlideModal';

interface ProfilePictureModalProps {
    visible: boolean;
    avatarUrl?: string | null;
    onClose: () => void;
    onReplacePicture: () => void;
    onRemovePicture: () => void;
}

const ProfilePictureModal: React.FC<ProfilePictureModalProps> = ({
    visible,
    avatarUrl,
    onClose,
    onReplacePicture,
    onRemovePicture,
}) => {
    return (
        <BottomSlideModal
            visible={visible}
            onClose={onClose}
        >
            <View style={styles.modalContent}>
                {/* Title */}
                <Text style={styles.title}>Profile Image</Text>

                {/* Avatar */}
                <View style={styles.avatarContainer}>
                    {avatarUrl ? (
                        <Image
                            source={{ uri: avatarUrl }}
                            style={styles.avatar}
                            resizeMode="cover"
                        />
                    ) : (
                        <View style={styles.defaultAvatarWrapper}>
                            <Avatar size={120} />
                        </View>
                    )}
                </View>

                {/* Buttons */}
                <View style={styles.buttonsContainer}>
                    <PrimaryButton
                        label="Replace Picture"
                        onPress={onReplacePicture}
                    />
                    <SecondaryButton
                        label="Remove Picture"
                        onPress={onRemovePicture}
                    />
                </View>
            </View>
        </BottomSlideModal>
    );
};

const styles = StyleSheet.create({
    modalContent: {
        width: '100%',
        alignItems: 'center',
        gap: 24,
    },
    title: {
        ...typography.p2Bold,
        color: colors.primaryDarkBlue,
        textAlign: 'center',
        width: '100%',
    },
    avatarContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        overflow: 'hidden',
        backgroundColor: colors.lightGrey,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatar: {
        width: '100%',
        height: '100%',
    },
    defaultAvatarWrapper: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonsContainer: {
        width: '100%',
        gap: 8,
    },
});

export default ProfilePictureModal;
