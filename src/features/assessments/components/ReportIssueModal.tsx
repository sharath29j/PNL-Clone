import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { shadows, colors, typography, borderRadius, spacing } from '../../../styles/theme';
import BottomSlideModal from '../../../components/shared/BottomSlideModal';
import PrimaryButton from '../../../components/SignUp/PrimaryButton';
import { Check, X, ChevronDown, ChevronUp, Plus, Image as ImageIcon } from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';

/**
 * ReportIssueModal Component
 * Helper component for reporting issues within Assessments.
 */

interface Attachment {
    uri: string;
    name: string;
    size?: number;
    mimeType?: string;
}

interface ReportIssueModalProps {
    visible: boolean;
    onClose: () => void;
    onSubmit: (issueData: any) => Promise<void> | void;
}

const ISSUE_TYPES = [
    'Question content unavailable',
    'Technical issue',
    'Wrong answer key',
    'Typo/Grammar mistake',
    'Other'
];

const ReportIssueModal: React.FC<ReportIssueModalProps> = ({ visible, onClose, onSubmit }) => {
    const [issueType, setIssueType] = useState('');
    const [subject, setSubject] = useState('');
    const [description, setDescription] = useState('');
    const [attachments, setAttachments] = useState<Attachment[]>([]);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    // Validation: All fields must be filled
    const isValid = issueType.trim() !== '' && subject.trim() !== '' && description.trim() !== '';

    const handleSubmit = async () => {
        if (!isValid || isSubmitting) return;

        try {
            setIsSubmitting(true);
            await onSubmit({ issueType, subject, description, attachments });
            setIsSubmitted(true);
        } catch (error) {
            // Error handled by parent (Alert), keep modal open so user can retry
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        setIsSubmitted(false);
        setIssueType('');
        setSubject('');
        setDescription('');
        setAttachments([]);
        setIsDropdownOpen(false);
        onClose();
    };

    const handleAddAttachment = async () => {
        if (attachments.length >= 3) return;

        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: ['image/png', 'image/jpeg', 'image/jpg'],
                copyToCacheDirectory: true,
                multiple: false // One by one adding
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                const asset = result.assets[0];
                const newAttachment: Attachment = {
                    uri: asset.uri,
                    name: asset.name,
                    size: asset.size,
                    mimeType: asset.mimeType,
                };
                setAttachments([...attachments, newAttachment]);
            }
        } catch (err) {
            Alert.alert('Error', 'Failed to pick image from gallery.');
        }
    };

    const handleRemoveAttachment = (index: number) => {
        const newAttachments = [...attachments];
        newAttachments.splice(index, 1);
        setAttachments(newAttachments);
    };

    const handleSelectIssueType = (type: string) => {
        setIssueType(type);
        setIsDropdownOpen(false);
    };

    const formatFileSize = (bytes?: number) => {
        if (!bytes) return 'Unknown size';
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    if (isSubmitted) {
        return (
            <BottomSlideModal
                visible={visible}
                onClose={handleClose}
            >
                <View style={styles.successContent}>
                    <View style={styles.successIconBg}>
                        <Check size={32} color={colors.white} />
                    </View>
                    <Text style={styles.successTitle}>Report Submitted Successfully</Text>
                    <Text style={styles.successDescription}>
                        Thank you for letting us know! We'll review the issue and fix it as soon as possible.
                    </Text>
                    <View style={{ width: '100%' }}>
                        <PrimaryButton label="Done" onPress={handleClose} />
                    </View>
                </View>
            </BottomSlideModal>
        );
    }

    return (
        <BottomSlideModal
            visible={visible}
            onClose={handleClose}
        >
            <View style={styles.contentInnerForm}>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                    {/* Header Section */}
                    <View style={styles.headerSection}>
                        <Text style={styles.title}>Report The Issue</Text>
                        <Text style={styles.subtitle}>
                            Please choose the correct reason. If found otherwise your request will be rejected.
                        </Text>
                    </View>

                    {/* Body Section */}
                    <View style={styles.bodySection}>

                        {/* Dropdown Field */}
                        <View style={[styles.inputGroup, { zIndex: 10 }]}>
                            <TouchableOpacity
                                style={[styles.dropdownField, isDropdownOpen && styles.dropdownFieldOpen]}
                                onPress={() => setIsDropdownOpen(!isDropdownOpen)}
                                activeOpacity={0.7}
                            >
                                <Text style={[styles.inputText, !issueType && styles.placeholderText]}>
                                    {issueType || "Select an issue type*"}
                                </Text>
                                {isDropdownOpen ? (
                                    <ChevronUp size={20} color={colors.textGrey} />
                                ) : (
                                    <ChevronDown size={20} color={colors.textGrey} />
                                )}
                            </TouchableOpacity>

                            {/* Dropdown Menu (Overlay) */}
                            {isDropdownOpen && (
                                <View style={styles.dropdownMenu}>
                                    {ISSUE_TYPES.map((type, index) => (
                                        <TouchableOpacity
                                            key={index}
                                            style={styles.dropdownItem}
                                            onPress={() => handleSelectIssueType(type)}
                                        >
                                            <Text style={[
                                                styles.dropdownItemText,
                                                issueType === type && styles.dropdownItemTextSelected
                                            ]}>
                                                {type}
                                            </Text>
                                            {issueType === type && <Check size={16} color={colors.primaryBlue} />}
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}
                        </View>

                        {/* Subject Field */}
                        <View style={[styles.inputGroup, { zIndex: 1 }]}>
                            <TextInput
                                style={styles.inputField}
                                placeholder="Subject*"
                                placeholderTextColor={colors.placeholderGrey}
                                value={subject}
                                onChangeText={setSubject}
                            />
                        </View>

                        {/* Description Field */}
                        <View style={styles.inputGroup}>
                            <TextInput
                                style={[styles.inputField, styles.textArea]}
                                placeholder="Description*"
                                placeholderTextColor={colors.placeholderGrey}
                                multiline
                                textAlignVertical="top"
                                value={description}
                                onChangeText={setDescription}
                                maxLength={500}
                            />
                            <Text style={styles.charCount}>{description.length}/500</Text>
                        </View>

                        {/* Attachments List */}
                        {attachments.map((file, index) => (
                            <View key={index} style={styles.attachmentItem}>
                                <View style={styles.attachmentInfo}>
                                    <ImageIcon size={20} color={colors.primaryBlue} />
                                    <View>
                                        <Text style={styles.attachmentName} numberOfLines={1}>{file.name}</Text>
                                        <Text style={styles.attachmentSize}>{formatFileSize(file.size)}</Text>
                                    </View>
                                </View>
                                <TouchableOpacity onPress={() => handleRemoveAttachment(index)}>
                                    <X size={16} color={colors.textGrey} />
                                </TouchableOpacity>
                            </View>
                        ))}

                        {/* Add Attachment Button */}
                        {attachments.length < 3 && (
                            <TouchableOpacity style={styles.addAttachmentButton} onPress={handleAddAttachment} activeOpacity={0.7}>
                                <Text style={styles.addAttachmentText}>Attach Screenshots (Up to 3)</Text>
                                <Plus size={20} color={colors.textGrey} />
                            </TouchableOpacity>
                        )}
                    </View>
                </ScrollView>

                {/* Footer Section (Fixed at bottom) */}
                <View style={styles.footerSection}>
                    <TouchableOpacity
                        style={[
                            styles.submitButton,
                            (!isValid || isSubmitting) && styles.submitButtonDisabled
                        ]}
                        onPress={handleSubmit}
                        disabled={!isValid || isSubmitting}
                    >
                        {isSubmitting ? (
                            <ActivityIndicator size="small" color={colors.white} />
                        ) : (
                            <Text style={[
                                styles.submitButtonText,
                                (!isValid || isSubmitting) && styles.submitButtonTextDisabled
                            ]}>
                                Submit
                            </Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </BottomSlideModal>
    );
};

const styles = StyleSheet.create({
    contentInnerForm: {
        width: '100%',
        maxHeight: '100%', // Allow full height within modal
    },
    // modalContainer: removed
    // modalContent: removed
    scrollContent: {
        padding: 24,
    },
    successContent: {
        alignItems: 'center',
        padding: 24,
    },

    // Header
    headerSection: {
        marginBottom: 24,
        gap: 8,
        borderBottomWidth: 1,
        borderBottomColor: colors.lightGrey,
        paddingBottom: 16,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: '#092C4C',
        fontFamily: 'Inter',
    },
    subtitle: {
        fontSize: 14,
        color: colors.textGrey,
        lineHeight: 20,
        fontFamily: 'Inter',
    },

    // Body
    bodySection: {
        gap: 16,
        paddingBottom: 24,
    },
    inputGroup: {
        width: '100%',
    },
    dropdownField: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: colors.lightGrey,
        borderRadius: borderRadius.input,
        paddingHorizontal: 16,
        height: 50,
        backgroundColor: colors.white,
    },
    dropdownFieldOpen: {
        borderColor: colors.primaryBlue,
    },
    // Dropdown Menu Styles
    dropdownMenu: {
        position: 'absolute',
        top: 54, // Below the field
        left: 0,
        right: 0,
        backgroundColor: colors.white,
        borderRadius: borderRadius.input,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        ...shadows.activeElement, // Drop shadow
        elevation: 5,
        zIndex: 100, // Higher zIndex
    },
    dropdownItem: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: colors.lightGrey,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    dropdownItemText: {
        fontSize: 14,
        color: colors.black2,
        fontFamily: 'Inter',
    },
    dropdownItemTextSelected: {
        color: colors.primaryBlue,
        fontWeight: '600',
    },

    inputField: {
        borderWidth: 1,
        borderColor: colors.lightGrey,
        borderRadius: borderRadius.input,
        paddingHorizontal: 16,
        height: 50,
        backgroundColor: colors.white,
        color: colors.black2,
        fontFamily: 'Inter',
        fontSize: 14,
    },
    inputText: {
        color: colors.black2,
        fontSize: 14,
        fontFamily: 'Inter',
    },
    placeholderText: {
        color: colors.placeholderGrey,
    },
    textArea: {
        height: 120,
        paddingTop: 12,
    },
    charCount: {
        position: 'absolute',
        bottom: 8,
        right: 12,
        fontSize: 12,
        color: colors.textGrey,
    },

    // Attachments
    attachmentItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: colors.primaryBlue,
        borderRadius: borderRadius.input,
        padding: 12,
        backgroundColor: '#F2F7FE',
    },
    attachmentInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1, // Allow text to take width
    },
    attachmentName: {
        fontSize: 14,
        color: colors.primaryBlue,
        fontWeight: '500',
        maxWidth: 200, // Prevent overflow
    },
    attachmentSize: {
        fontSize: 12,
        color: colors.textGrey,
    },
    addAttachmentButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: colors.lightGrey,
        borderStyle: 'dashed',
        borderRadius: borderRadius.input,
        paddingHorizontal: 16,
        height: 50,
        backgroundColor: '#FBFCFE',
    },
    addAttachmentText: {
        color: colors.textGrey,
        fontSize: 14,
    },

    // Footer
    footerSection: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 24,
        borderTopWidth: 1,
        borderTopColor: colors.lightGrey,
        gap: 16,
    },
    submitButton: {
        flex: 1,
        backgroundColor: colors.primaryBlue,
        borderRadius: borderRadius.input,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    submitButtonDisabled: {
        backgroundColor: '#E0E0E0',
    },
    submitButtonText: {
        color: colors.white,
        fontWeight: '600',
        fontSize: 14,
    },
    submitButtonTextDisabled: {
        color: '#A0A0A0',
    },
    cancelButton: {
        flex: 1,
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.primaryBlue,
        borderRadius: borderRadius.input,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cancelButtonText: {
        color: colors.primaryBlue,
        fontWeight: '600',
        fontSize: 14,
    },

    // Success
    successIconBg: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: colors.successGreen,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    successTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.black2,
        textAlign: 'center',
        marginBottom: 8,
    },
    successDescription: {
        fontSize: 14,
        color: colors.textGrey,
        textAlign: 'center',
        marginBottom: 24,
    },
});

export default ReportIssueModal;
