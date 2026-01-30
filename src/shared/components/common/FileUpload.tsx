import React, { useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { colors, typography, borderRadius } from '../../../../styles/theme';
import GreenTick from './GreenTick';
import UploadIcon from './UploadIcon';
import ErrorIconExcla from './ErrorIconExcla';

interface FileUploadProps {
    label?: string;
    onFileSelect: (file: { name: string; uri: string; type?: string }) => void;
    selectedFile?: { name: string; uri?: string; type?: string } | null;
    maxFileSizeMB?: number; // Default 10MB
    allowedTypes?: string[]; // Default ['.pdf', '.doc', '.docx']
    error?: string | null;
    disabled?: boolean;
    style?: ViewStyle;
    onError?: (message: string) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({
    label,
    onFileSelect,
    selectedFile,
    maxFileSizeMB = 10,
    allowedTypes = ['.pdf', '.doc', '.docx'],
    error,
    disabled = false,
    style,
    onError
}) => {
    // Format allowed file types for display
    const allowedTypesDisplay = allowedTypes.map(type => type.toUpperCase().replace('.', '')).join(', ');

    const handleFileSelect = useCallback(async () => {
        if (disabled) return;

        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: [
                    'application/pdf',
                    'application/msword',
                    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                ],
                copyToCacheDirectory: true,
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                const file = result.assets[0];

                // Check file size (convert bytes to MB)
                const fileSizeMB = (file.size || 0) / (1024 * 1024);
                if (fileSizeMB > maxFileSizeMB) {
                    const msg = `File size exceeds ${maxFileSizeMB}MB limit`;
                    if (onError) onError(msg);
                    return;
                }

                onFileSelect({ name: file.name, uri: file.uri, type: file.mimeType });
            }
        } catch (err) {
            if (onError) onError('Failed to select file. Please try again.');
        }
    }, [disabled, maxFileSizeMB, onFileSelect, onError]);

    return (
        <View style={[styles.container, style]}>
            {label && (
                <Text style={styles.label}>{label}</Text>
            )}

            {selectedFile ? (
                // Filled State - Green Tick Style
                <View style={styles.uploadedFileContainer}>
                    <View style={styles.uploadedFileRow}>
                        <View style={styles.uploadedFileInputContainer}>
                            <TouchableOpacity
                                disabled={!selectedFile.uri}
                                onPress={() => {
                                    if (selectedFile.uri) {
                                        // Import Linking if not imported, or pass handler
                                        // Assuming Linking imported or added
                                        // Actually, best to use onFilePress prop or implicit Linking
                                        const { Linking } = require('react-native');
                                    }
                                }}
                                activeOpacity={0.7}
                            >
                                <View style={[styles.uploadedFileInput, error ? { borderColor: colors.error } : null]}>
                                    <View style={styles.uploadedFileIconContainer}>
                                        {error ? <ErrorIconExcla size={24} /> : <GreenTick size={24} />}
                                    </View>
                                    <View style={styles.uploadedFileTextContainer}>
                                        <Text style={[styles.uploadedFileText, error ? { color: colors.error } : null]} numberOfLines={1}>
                                            {selectedFile.name}
                                        </Text>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        </View>
                        {!disabled && (
                            <TouchableOpacity
                                style={styles.replaceFileButton}
                                onPress={handleFileSelect}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.replaceFileText}>Replace File</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                    <View style={styles.fileInfoRow}>
                        <Text style={styles.fileInfoText}>Maximum file size: {maxFileSizeMB}MB</Text>
                        <View style={styles.fileInfoSeparator} />
                        <Text style={styles.fileInfoText}>File Types: {allowedTypesDisplay}</Text>
                    </View>
                </View>
            ) : (
                // Empty State - Input Style
                <View style={styles.uploadedFileContainer}>
                    <TouchableOpacity
                        onPress={handleFileSelect}
                        disabled={disabled}
                        activeOpacity={0.7}
                        style={{ width: '100%' }}
                    >
                        <View style={[
                            styles.uploadedFileInput,
                            {
                                borderColor: error ? colors.error : colors.lightGrey,
                                justifyContent: 'flex-start'
                            }
                        ]}>
                            <View style={styles.uploadedFileIconContainer}>
                                <UploadIcon size={24} color={colors.textGrey} />
                            </View>
                            <Text style={{ ...typography.p4, color: colors.textGrey }}>Upload File</Text>
                        </View>
                    </TouchableOpacity>
                    <View style={styles.fileInfoRow}>
                        <Text style={styles.fileInfoText}>Maximum file size: {maxFileSizeMB}MB</Text>
                        <View style={styles.fileInfoSeparator} />
                        <Text style={styles.fileInfoText}>File Types: {allowedTypesDisplay}</Text>
                    </View>
                </View>
            )}

            {/* Error Message */}
            {error && (
                <View style={styles.errorContainer}>
                    <ErrorIconExcla size={16} color={colors.error} />
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        flexDirection: 'column',
        gap: 8,
    },
    label: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
        marginBottom: 4,
    },
    uploadedFileContainer: {
        flexDirection: 'column',
        gap: 8,
        width: '100%',
    },
    uploadedFileRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        width: '100%',
    },
    uploadedFileInputContainer: {
        flex: 1,
    },
    uploadedFileInput: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.primaryBlue,
        borderRadius: borderRadius.input,
        paddingHorizontal: 20,
        paddingVertical: 12,
        height: 48,
    },
    uploadedFileIconContainer: {
        marginRight: 16,
    },
    uploadedFileTextContainer: {
        flex: 1,
    },
    uploadedFileText: {
        ...typography.p4,
        color: colors.primaryBlue,
    },
    replaceFileButton: {
        paddingVertical: 4,
    },
    replaceFileText: {
        ...typography.p4SemiBold,
        color: colors.primaryBlue,
        textDecorationLine: 'underline',
    },
    fileInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    fileInfoText: {
        ...typography.s1Regular,
        color: colors.placeholderGrey || '#80919f',
    },
    fileInfoSeparator: {
        width: 1,
        height: 16,
        backgroundColor: colors.placeholderGrey || '#80919f',
        marginHorizontal: 4,
    },
    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: 'rgba(235, 87, 87, 0.1)',
        padding: 12,
        borderRadius: borderRadius.input,
        marginTop: 4,
    },
    errorText: {
        ...typography.s1Regular,
        color: colors.error,
        flex: 1,
    },
});

export default FileUpload;
