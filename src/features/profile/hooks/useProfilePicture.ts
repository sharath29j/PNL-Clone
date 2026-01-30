import { useState, useCallback } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Platform } from 'react-native';
import ProfileService from '../../../api/profile';
import Storage from '../../../utils/storage';
import useProfileStore from '../../../store/useProfileStore';

export const useProfilePicture = () => {
    const [isUploading, setIsUploading] = useState(false);
    const { initializeHome } = useProfileStore();

    const pickImage = async () => {
        // Request permissions
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Sorry, we need camera roll permissions to make this work!');
            return;
        }

        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.7, // Compress image
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                const selectedAsset = result.assets[0];
                handleUpload(selectedAsset);
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to pick image');
        }
    };

    const takePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Sorry, we need camera permissions to make this work!');
            return;
        }

        try {
            const result = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.7,
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                const selectedAsset = result.assets[0];
                handleUpload(selectedAsset);
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to take photo');
        }
    };

    const handleUpload = async (asset: ImagePicker.ImagePickerAsset) => {
        setIsUploading(true);
        try {
            const userId = await Storage.getItem('userId');
            if (!userId) {
                throw new Error('User ID not found');
            }

            const formData = new FormData();

            // Append file
            // React Native FormData expects an object with uri, name, and type
            const filename = asset.uri.split('/').pop() || 'profile.jpg';
            const match = /\.(\w+)$/.exec(filename);
            const type = match ? `image/${match[1]}` : 'image/jpeg';

            formData.append('file', {
                uri: Platform.OS === 'ios' ? asset.uri.replace('file://', '') : asset.uri,
                name: filename,
                type: type,
            } as any);

            // Append userId
            formData.append('userId', userId);

            await ProfileService.uploadProfilePicture(formData);

            // Refresh profile data in store
            await initializeHome();

            Alert.alert('Success', 'Profile picture updated successfully');
        } catch (error: any) {
            console.error('Upload error:', error);
            const message = error?.response?.data?.message || 'Failed to upload profile picture';
            Alert.alert('Error', message);
        } finally {
            setIsUploading(false);
        }
    };

    const removeProfilePicture = async () => {
        setIsUploading(true);
        try {
            const userId = await Storage.getItem('userId');
            if (!userId) {
                throw new Error('User ID not found');
            }

            await ProfileService.removeProfilePicture(userId);

            // Refresh profile data in store
            await initializeHome();

            Alert.alert('Success', 'Profile picture removed successfully');
        } catch (error: any) {
            console.error('Remove error:', error);
            const message = error?.response?.data?.message || 'Failed to remove profile picture';
            Alert.alert('Error', message);
        } finally {
            setIsUploading(false);
        }
    };

    return {
        pickImage,
        takePhoto,
        removeProfilePicture,
        isUploading,
    };
};
