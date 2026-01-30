import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { ClipboardList } from 'lucide-react-native';
import { colors, typography, borderRadius, shadows } from '../../../styles/theme';
import ModalBackdrop from '../../../components/ModalBackdrop';
import PrimaryButton from '../../../components/SignUp/PrimaryButton';
import SecondaryButton from '../../../components/SignUp/SecondaryButton';

/**
 * SubmitTestConfirmationModal Component
 *
 * A reusable confirmation modal shown when user clicks "Submit Test"
 * and there are unanswered or review-marked questions.
 * Matches Figma design: node 7875-74423
 *
 * Usage:
 * ```tsx
 * <SubmitTestConfirmationModal
 *   visible={showConfirmation}
 *   unansweredCount={5}
 *   reviewMarkedCount={2}
 *   onConfirm={handleConfirmSubmit}
 *   onCancel={handleReturnToAttempt}
 * />
 * ```
 */
export interface SubmitTestConfirmationModalProps {
    visible: boolean;
    unansweredCount: number;
    reviewMarkedCount: number;
    onConfirm: () => void;
    onCancel: () => void;
    isSubmitting?: boolean;
}

const SubmitTestConfirmationModal: React.FC<SubmitTestConfirmationModalProps> = ({
    visible,
    unansweredCount,
    reviewMarkedCount,
    onConfirm,
    onCancel,
    isSubmitting = false,
}) => {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onCancel}
        >
            <View style={styles.modalContainer}>
                <ModalBackdrop onPress={onCancel} />
                <View style={styles.modalContent}>
                    {/* Title and Description */}
                    {/* Title and Description */}
                    <View style={styles.headerSection}>
                        <Text style={styles.title}>Submit All Answers?</Text>
                        <Text style={styles.description}>
                            Once you submit all the answers you won’t be able to{'\n'}change them
                        </Text>
                    </View>

                    {/* Warning Section */}
                    {/* Always render container (even if 0 counts) if needed, but logic says usually only show if there are some issues. 
                        However, the Figma screenshot shows the box. We will assume dynamic content. */}
                    <View style={styles.warningSection}>
                        <Text style={styles.warningText}>
                            <Text>Unanswered Questions: </Text>
                            <Text style={styles.warningValue}>{unansweredCount}</Text>
                        </Text>
                        <Text style={styles.warningText}>
                            <Text>Questions Marked For Review: </Text>
                            <Text style={styles.warningValue}>{reviewMarkedCount}</Text>
                        </Text>
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.buttonsContainer}>
                        {/* Return To Attempt Button (Primary Blue) */}
                        <PrimaryButton
                            label="Return To Attempt"
                            onPress={onCancel}
                            disabled={isSubmitting}
                        />

                        {/* Submit Test Button (Outline) */}
                        <SecondaryButton
                            label="Submit Test"
                            onPress={onConfirm}
                            isLoading={isSubmitting}
                            disabled={isSubmitting}
                        />
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
        paddingHorizontal: 16,
        paddingTop: 24,
        paddingBottom: 24,
        width: '100%',
        alignItems: 'center',
        gap: 32,
        ...shadows.activeElement,
    },
    headerSection: {
        width: '100%',
        alignItems: 'flex-start', // Align left
        gap: 8,
    },
    illustration: {
        width: 120,
        height: 120,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.mainBgGrey,
        borderRadius: 60,
        marginBottom: 8,
    },
    title: {
        ...typography.p2Bold,
        color: colors.primaryDarkBlue,
        textAlign: 'left', // Align left
        width: '100%',
        paddingHorizontal: 0, // Remove padding if aligning left
    },
    description: {
        ...typography.s1Regular,
        color: colors.textGrey,
        textAlign: 'left', // Align left
        width: '100%',
        paddingHorizontal: 0,
    },
    warningSection: {
        backgroundColor: '#fcefdc', // Light orange/peach background from Figma
        borderRadius: borderRadius.input,
        padding: 12,
        width: '100%',
        gap: 8,
        justifyContent: 'center',
    },
    warningText: {
        ...typography.p4,
        color: '#eb5757', // Red/orange text color from Figma
        lineHeight: 20,
    },
    warningValue: {
        ...typography.p4SemiBold,
        color: '#eb5757', // Red/orange text color from Figma
    },
    buttonsContainer: {
        width: '100%',
        flexDirection: 'column',
        gap: 16,
        alignItems: 'center',
    },
    returnButton: {
        backgroundColor: colors.primaryBlue,
        borderRadius: borderRadius.input,
        paddingHorizontal: 24,
        paddingVertical: 10,
        width: '100%',
        minWidth: 140,
        alignItems: 'center',
        justifyContent: 'center',
    },
    returnButtonText: {
        ...typography.p4SemiBold,
        color: colors.white,
        textAlign: 'center',
    },
    submitButton: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.primaryBlue,
        borderRadius: borderRadius.input,
        paddingHorizontal: 24,
        paddingVertical: 10,
        width: '100%',
        minWidth: 140,
        alignItems: 'center',
        justifyContent: 'center',
    },
    submitButtonText: {
        ...typography.p4SemiBold,
        color: colors.primaryBlue,
        textAlign: 'center',
    },
});

export default SubmitTestConfirmationModal;

