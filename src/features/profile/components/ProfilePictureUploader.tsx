import React, { useState } from 'react';
import { View, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useProfilePicture } from '../hooks/useProfilePicture';
import { ProfileProgressAvatar } from '../../../shared/components/ProfileProgressAvatar'; // Restored component
import ProfilePictureModal from './ProfilePictureModal';
import ConfirmationModal from '../../../components/common/ConfirmationModal';
import { colors } from '../../../styles/theme';

interface ProfilePictureUploaderProps {
    percentage: number | null;
    avatarUrl?: string | null;
}

const ProfilePictureUploader: React.FC<ProfilePictureUploaderProps> = ({
    percentage,
    avatarUrl,
}) => {
    const { pickImage, removeProfilePicture, isUploading } = useProfilePicture();
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const handleEditPress = () => {
        setShowProfileModal(true);
    };

    const handleReplacePicture = () => {
        setShowProfileModal(false);
        // Give a small delay for modal to close before opening image picker
        setTimeout(() => {
            pickImage();
        }, 300);
    };

    const handleRemoveRequest = () => {
        if (!avatarUrl) {
            Alert.alert('Info', 'No profile picture to remove.');
            setShowProfileModal(false);
            return;
        }
        setShowProfileModal(false);
        // Small delay before showing confirmation
        setTimeout(() => {
            setShowDeleteConfirm(true);
        }, 300);
    };

    const confirmRemove = async () => {
        setShowDeleteConfirm(false);
        await removeProfilePicture();
    };

    return (
        <View style={styles.container}>
            <ProfileProgressAvatar
                variant="animated"
                percentage={percentage || 0}
                size={72}
                avatarSource={avatarUrl || ''}
                showPercentageBadge={percentage !== null}
                showEditIcon={true}
                onEditPress={isUploading ? undefined : handleEditPress}
            />

            {isUploading && (
                <View style={[styles.loadingOverlay, styles.circleOverlay]}>
                    <ActivityIndicator size="small" color={colors.primaryBlue} />
                </View>
            )}

            <ProfilePictureModal
                visible={showProfileModal}
                avatarUrl={avatarUrl}
                onClose={() => setShowProfileModal(false)}
                onReplacePicture={handleReplacePicture}
                onRemovePicture={handleRemoveRequest}
            />

            <ConfirmationModal
                visible={showDeleteConfirm}
                title="Remove Profile Picture"
                description="Are you sure you want to remove your profile picture? This action cannot be undone."
                variant="warning"
                primaryButtonLabel="Remove"
                secondaryButtonLabel="Cancel"
                onConfirm={confirmRemove}
                onCancel={() => setShowDeleteConfirm(false)}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    circleOverlay: {
        // Match dimensions of the avatar container roughly to center spinner
        // The component is 72x75, we can center absolute
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.6)',
    }
});

export default ProfilePictureUploader;
