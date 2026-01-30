import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Linking, Alert, useWindowDimensions, Platform, ActivityIndicator } from 'react-native';
import RenderHtml from 'react-native-render-html';
import { AlertCircle, Check, ChevronDown, ChevronUp } from 'lucide-react-native';
import { colors, typography, borderRadius } from '../../../styles/theme';
import PrimaryButton from '../../../components/SignUp/PrimaryButton';
import SecondaryButton from '../../../components/SignUp/SecondaryButton';
import SubmitAssignmentConfirmationModal from './SubmitAssignmentConfirmationModal';
import FileUpload from '../../../components/common/FileUpload';
import LoaderIcon from '../../../components/common/LoaderIcon';

/**
 * AssignmentSubmissionPanel Component
 *
 * Renders the assignment submission panel matching Figma designs (Nodes 8217-85764 & 8217-85987).
 * Includes instructions, assignment brief, text area, file upload, and mandatory declaration.
 */
export interface AssignmentSubmissionPanelProps {
    instructions?: string;
    brief: string;
    maxCharacters?: number;
    allowedFileTypes?: string[];
    maxFileSize?: number;
    initialText?: string;
    initialFileName?: string;
    initialFileUrl?: string; // For View Submission download
    fileStatus?: 'none' | 'uploaded' | 'pending' | 'not uploaded';
    fileIds?: string[];
    isDraft?: boolean;
    isSubmitted?: boolean;
    isEvaluated?: boolean;
    isDeadlineExceeded?: boolean;
    submittedDate?: string;
    onSaveDraft: (text: string, file?: any) => Promise<void>;
    onSubmit: (text: string, file?: any) => Promise<void>;
    onFileUpload?: (file: any) => Promise<void>; // New prop for immediate upload
    title?: string;
}

const AssignmentSubmissionPanel: React.FC<AssignmentSubmissionPanelProps> = ({
    instructions,
    brief,
    maxCharacters = 5000,
    allowedFileTypes = ['.pdf', '.doc', '.docx'],
    maxFileSize = 10,
    initialText = '',
    initialFileName,
    initialFileUrl,
    fileStatus,
    fileIds = [],
    isDraft = false,
    isSubmitted = false,
    isEvaluated = false,
    isDeadlineExceeded = false,
    submittedDate,
    onSaveDraft,
    onSubmit,
    onFileUpload,
    title,
}) => {
    const { width } = useWindowDimensions();
    const [submissionText, setSubmissionText] = useState(initialText);
    const [selectedFile, setSelectedFile] = useState<{ name: string; uri?: string } | null>(
        initialFileName ? { name: initialFileName, uri: initialFileUrl } : null
    );
    const [isSaving, setIsSaving] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showConfirmationModal, setShowConfirmationModal] = useState(false);
    const [termsAccepted, setTermsAccepted] = useState(false);
    const [isInstructionsOpen, setIsInstructionsOpen] = useState(title?.toLowerCase().includes('automotive') || false);
    const [isUploading, setIsUploading] = useState(false); // New state
    const [isEditing, setIsEditing] = useState(false);

    // Debug Instructions
    useEffect(() => {
    }, [instructions]);

    // Determine if file is uploaded based on API response
    const isFileUploaded = fileStatus === 'uploaded' || (fileIds && fileIds.length > 0);

    // Determine if we're in Edit Draft state
    const isEditDraftState = isDraft && isFileUploaded && !isSubmitted && !isEvaluated;

    // Update selectedFile when fileStatus or fileIds change
    useEffect(() => {
        if (isFileUploaded && initialFileName) {
            setSelectedFile({ name: initialFileName, uri: '' });
        } else if (!isFileUploaded && !initialFileName) {
            setSelectedFile(null);
        }
    }, [isFileUploaded, initialFileName]);

    // Character count
    const characterCount = submissionText.length;
    const isOverLimit = characterCount > maxCharacters;

    // Determine if we're in View Mode (Draft exists and not editing)
    const isViewMode = isEditDraftState && !isEditing;

    // isEditable controls TextInput and FileUpload
    // True if: Not submitted/evaluated/deadline exceeded AND (Not in EditDraftState OR isEditing is true)
    const canEdit = !isSubmitted && !isEvaluated && !isDeadlineExceeded;
    const isEditable = canEdit && (!isEditDraftState || isEditing);

    // Format allowed file types for display
    const allowedTypesDisplay = allowedFileTypes.map(type => type.toUpperCase().replace('.', '')).join(', ');

    // Handle text change
    const handleTextChange = useCallback((text: string) => {
        if (isEditable) {
            setSubmissionText(text);
            setError(null);
        }
    }, [isEditable]);

    // Handle file removal
    const handleFileRemove = useCallback(() => {
        if (isEditable) {
            setSelectedFile(null);
        }
    }, [isEditable]);

    // Handle save draft / edit draft
    const handleSaveDraft = useCallback(async () => {

        // If in view mode, switch to edit mode
        if (isEditDraftState && !isEditing) {
            setIsEditing(true);
            return;
        }

        if (!isEditable) {
            return;
        }
        if (isSaving || isSubmitting) {
            return;
        }

        // User Requirement: "Do NOT block the API call on validation"
        // API must fire even if No file is uploaded or Summary is partially filled.

        /* Removed Validation:
        if (!submissionText.trim() && !selectedFile) {
            setError('Please enter your submission text or upload a file');
            return;
        }
        */

        try {
            setIsSaving(true);
            setError(null);
            // Pass FULL file object to support upload in parent component
            await onSaveDraft(submissionText, selectedFile);
            // Optional: Switch back to view mode after save? 
            // Usually user expects to just save and keep editing or see success. 
            // Let's keep it in edit mode or let parent handle navigation/refresh.
        } catch (err: any) {
            setError(err?.message || 'Failed to save draft');
        } finally {
            setIsSaving(false);
        }
    }, [isEditDraftState, isEditing, isEditable, isSaving, isSubmitting, onSaveDraft, submissionText, selectedFile]);

    // Handle submit button click - show confirmation modal
    const handleSubmitClick = useCallback(() => {
        if (!isEditable || isSaving || isSubmitting) return;

        // Validate Declaration
        if (!termsAccepted) {
            setError('Please accept the declaration to submit.');
            return;
        }

        // Validate submission
        if (!submissionText.trim() && !selectedFile) {
            setError('Please enter your submission text or upload a file');
            return;
        }

        if (isOverLimit) {
            setError(`Submission exceeds ${maxCharacters} character limit`);
            return;
        }

        // Show confirmation modal
        setShowConfirmationModal(true);
    }, [isEditable, isSaving, isSubmitting, submissionText, selectedFile, isOverLimit, maxCharacters, termsAccepted]);

    // Handle confirmed submit
    const handleConfirmSubmit = useCallback(async () => {
        try {
            setIsSubmitting(true);
            setError(null);
            // Pass the FULL file object (uri needed for upload)
            await onSubmit(submissionText, selectedFile);
            // Close modal after successful submission
            setShowConfirmationModal(false);
        } catch (err: any) {
            setError(err?.message || 'Failed to submit assignment');
            // Keep modal open on error so user can retry
        } finally {
            setIsSubmitting(false);
        }
    }, [onSubmit, submissionText, selectedFile]);

    // Handle cancel confirmation
    const handleCancelConfirmation = useCallback(() => {
        setShowConfirmationModal(false);
    }, []);

    return (
        <View style={styles.container}>
            {/* Instructions Section */}
            {instructions && (
                <View style={styles.section}>
                    <TouchableOpacity
                        style={styles.accordionHeader}
                        onPress={() => setIsInstructionsOpen(!isInstructionsOpen)}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.sectionTitle}>Instructions</Text>
                        {isInstructionsOpen ? <ChevronUp size={20} color={colors.textGrey} /> : <ChevronDown size={20} color={colors.textGrey} />}
                    </TouchableOpacity>
                    {isInstructionsOpen && (
                        <View style={{ width: '100%' }}>
                            <RenderHtml
                                contentWidth={width - 72} // Screen padding (32) + Card padding (40) 
                                source={{ html: instructions || '' }}
                                tagsStyles={{
                                    body: { color: colors.textGrey, fontFamily: 'Inter', fontSize: 14, lineHeight: 22 },
                                    ul: { paddingLeft: 20, marginBottom: 12 },
                                    ol: { paddingLeft: 20, marginBottom: 12 },
                                    li: { marginBottom: 8, lineHeight: 22 },
                                    p: { marginBottom: 12 }
                                }}
                            />
                        </View>
                    )}
                </View>
            )}

            {/* Divider */}
            {instructions && <View style={styles.divider} />}

            {/* Assignment Brief Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Assignment Brief</Text>
                <Text style={styles.sectionContent}>{brief}</Text>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* My Submission Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>My Submission</Text>

                {/* Summary - Show as read-only text in Edit Draft state (View Mode), otherwise show TextInput */}
                {isViewMode ? (
                    <View style={styles.textAreaContainer}>
                        <Text style={styles.innerLabel}>Summary</Text>
                        <Text style={styles.textArea}>
                            {submissionText || 'No summary provided'}
                        </Text>
                    </View>
                ) : (
                    <>
                        {/* Text Area */}
                        <View style={[
                            styles.textAreaContainer,
                            !isEditable && styles.textAreaDisabled,
                            isOverLimit && styles.textAreaError,
                        ]}>
                            <Text style={styles.innerLabel}>Summary*</Text>
                            <TextInput
                                style={styles.textArea}
                                placeholder="Type your submission here..."
                                placeholderTextColor={colors.placeholderGrey}
                                value={submissionText}
                                onChangeText={handleTextChange}
                                multiline
                                numberOfLines={8}
                                textAlignVertical="top"
                                editable={isEditable}
                            />
                            <Text style={[
                                styles.characterCounter,
                                isOverLimit && styles.characterCounterError,
                            ]}>
                                {characterCount}/{maxCharacters}
                            </Text>
                        </View>
                    </>
                )}
            </View>

            {/* File Upload Section */}
            <View style={styles.section}>
                <FileUpload
                    label={(selectedFile || isEditDraftState) ? 'Your File' : 'Submit Your File*'}
                    onFileSelect={async (file) => {
                        setSelectedFile(file);
                        setError(null);
                        // Trigger immediate upload
                        if (onFileUpload && file) {
                            setIsUploading(true);
                            try {
                                await onFileUpload(file);
                            } catch (err: any) {
                                setError(err?.message || 'File upload failed');
                                setSelectedFile(null); // Revert selection on failure
                            } finally {
                                setIsUploading(false);
                            }
                        }
                    }}
                    selectedFile={selectedFile}
                    maxFileSizeMB={maxFileSize}
                    allowedTypes={allowedFileTypes}
                    disabled={!isEditable || isUploading}
                    onError={(msg) => setError(msg)}
                />
                {isUploading && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
                        <LoaderIcon size={20} color={colors.primaryBlue} />
                        <Text style={{ marginLeft: 8, color: colors.textGrey, ...typography.p4 }}>Uploading file...</Text>
                    </View>
                )}
            </View>

            {/* Declaration Checkbox */}
            {isEditable && (
                <TouchableOpacity
                    style={styles.checkboxContainer}
                    onPress={() => setTermsAccepted(!termsAccepted)}
                    activeOpacity={0.7}
                >
                    <View style={[styles.checkbox, termsAccepted && styles.checkboxChecked]}>
                        {termsAccepted && <Check size={14} color={colors.white} />}
                    </View>
                    <Text style={styles.checkboxText}>
                        I understand that submitting a work that is not my own will result in permanent failure of this course or the deactivation of my account
                    </Text>
                </TouchableOpacity>
            )}

            {/* Error Message */}
            {error && (
                <View style={styles.errorContainer}>
                    <AlertCircle size={16} color={colors.error} />
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            )}

            {/* Action Buttons */}
            {canEdit && (
                <View style={styles.buttonsContainer}>
                    {/* Save Draft / Edit Draft Button */}
                    <SecondaryButton
                        label={isViewMode ? 'Edit Draft' : 'Save Draft'}
                        onPress={handleSaveDraft}
                        isLoading={isSaving}
                        disabled={isSubmitting} // isSaving handled by isLoading
                    />

                    {/* Submit Assignment Button (requires declaration) */}
                    <PrimaryButton
                        label="Submit Assignment"
                        onPress={handleSubmitClick}
                        isLoading={isSubmitting}
                        disabled={isSaving || (isOverLimit && !isEditDraftState) || !termsAccepted}
                    />
                </View>
            )}

            {/* Submitted State Message */}
            {isSubmitted && (
                <View style={styles.submittedContainer}>
                    <Text style={styles.submittedText}>
                        {isEvaluated ? 'Assignment has been evaluated' : 'Assignment submitted successfully'}
                    </Text>
                    {submittedDate && (
                        <Text style={styles.submittedDateText}>
                            Submitted on {new Date(submittedDate).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })} at {new Date(submittedDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                    )}
                </View>
            )}

            {/* Submit Assignment Confirmation Modal */}
            <SubmitAssignmentConfirmationModal
                visible={showConfirmationModal}
                onConfirm={handleConfirmSubmit}
                onCancel={handleCancelConfirmation}
                isSubmitting={isSubmitting}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.white,
        padding: 24, // internal padding kept for content breathing room
        flexDirection: 'column',
        gap: 32,
        width: '100%',
        // Removed shadows, rounded corners, and margins
    },
    accordionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
    },
    instructionText: {
        marginTop: 8,
    },
    section: {
        flexDirection: 'column',
        gap: 16, // Gap between title and content
        width: '100%',
    },
    sectionTitle: {
        ...typography.h6, // Start using H6 or P3Bold for section headers
        fontSize: 18,
        fontWeight: '700',
        color: colors.primaryDarkBlue,
    },
    sectionContent: {
        ...typography.p4,
        color: colors.textGrey,
        lineHeight: 22,
    },
    divider: {
        height: 1,
        width: '100%',
        backgroundColor: '#E2EBF3', // Lighter grey for dividers
    },
    textAreaContainer: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#E2EBF3', // Specific border color from design
        padding: 16,
        minHeight: 200,
    },
    textAreaDisabled: {
        backgroundColor: '#F7FAFC',
    },
    textAreaError: {
        borderColor: colors.error,
    },
    textArea: {
        ...typography.p4,
        color: '#1D1D1D', // Darker text for input
        minHeight: 168,
        textAlignVertical: 'top',
        marginTop: 8,
    },
    innerLabel: {
        ...typography.s2SemiBold, // Slightly bolder label
        color: colors.primaryDarkBlue,
        marginBottom: 4,
    },
    characterCounter: {
        ...typography.s1Regular,
        fontSize: 12,
        color: colors.placeholderGrey,
        alignSelf: 'flex-end',
        marginTop: 8,
    },
    characterCounterError: {
        color: colors.error,
    },
    fileHint: {
        ...typography.s1Regular,
        color: colors.textGrey,
    },
    checkboxContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        paddingVertical: 8,
        marginTop: 8,
    },
    checkbox: {
        width: 20,
        height: 20,
        borderWidth: 1.5,
        borderColor: '#E2EBF3', // Default border
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.white,
        marginTop: 2,
    },
    checkboxChecked: {
        backgroundColor: colors.primaryBlue,
        borderColor: colors.primaryBlue,
    },
    checkboxText: {
        ...typography.p4, // Use P4 for readability
        fontSize: 13,
        color: colors.textGrey,
        flex: 1,
        lineHeight: 20,
    },
    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#FEF2F2', // Lighter red bg
        padding: 12,
        borderRadius: 8,
        marginTop: 4,
        borderWidth: 1,
        borderColor: '#FECACA',
    },
    errorText: {
        ...typography.s1Regular,
        color: colors.error,
        flex: 1,
    },
    buttonsContainer: {
        flexDirection: 'column',
        gap: 16,
        width: '100%',
        marginTop: 16, // Increase top margin slightly for better separation
        alignItems: 'stretch', // Ensure buttons take full width
    },
    submittedContainer: {
        backgroundColor: 'rgba(39, 174, 96, 0.1)',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    submittedText: {
        ...typography.p4SemiBold,
        color: colors.successGreen || '#27ae60',
        marginBottom: 4,
    },
    submittedDateText: {
        ...typography.s1Regular,
        color: colors.textGrey,
    },
    summaryContainer: {
        flexDirection: 'column',
        gap: 4,
        width: '100%',
    },
    summaryLabel: {
        ...typography.s2SemiBold,
        color: colors.primaryDarkBlue,
    },
    summaryTextContainer: {
        flexDirection: 'row',
        gap: 8,
        alignItems: 'center',
        width: '100%',
    },
    summaryText: {
        flex: 1,
        ...typography.p4,
        color: colors.textGrey,
    },
    editDraftFileContainer: {
        flexDirection: 'column',
        gap: 4,
        width: '100%',
    },
    editDraftFileRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    editDraftFileLink: {
        flex: 1,
    },
    editDraftFileLinkText: {
        ...typography.p4,
        color: colors.primaryBlue,
        textDecorationLine: 'underline',
    },
    editDraftDownloadIcon: {
        width: 32,
        height: 32,
        borderRadius: 19.2,
        backgroundColor: colors.lightGrey,
        alignItems: 'center',
        justifyContent: 'center',
    },
    downloadTemplateButton: {
        marginTop: 8,
        alignSelf: 'flex-start',
    },
    downloadTemplateText: {
        ...typography.p4SemiBold,
        color: colors.primaryBlue,
        textDecorationLine: 'underline',
    },
});

export default AssignmentSubmissionPanel;
