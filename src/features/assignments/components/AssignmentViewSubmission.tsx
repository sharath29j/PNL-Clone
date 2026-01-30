import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, LayoutAnimation, Platform, UIManager, useWindowDimensions, Linking } from 'react-native';
import RenderHtml from 'react-native-render-html';
import { ChevronDown, ChevronUp, Download } from 'lucide-react-native';
import { colors, typography } from '../../../styles/theme';
import Checkbox from '../../../components/SignUp/Checkbox';
import PrimaryButton from '../../../components/SignUp/PrimaryButton';
import SecondaryButton from '../../../components/SignUp/SecondaryButton';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface AssignmentViewSubmissionProps {
    instructions: string;
    brief: string;
    attemptData: {
        submissionText?: string;
        uploadedFileName?: string;
        file?: any;
        fileUrl?: string;
    };
    assignData: {
        title?: string;
        description?: string;
    };
    isDraft?: boolean;
    isSubmitted?: boolean;
    onEdit?: () => void;
    onSubmit?: () => void;
}

const AssignmentViewSubmission: React.FC<AssignmentViewSubmissionProps> = ({
    instructions,
    brief,
    attemptData,
    isDraft,
    isSubmitted,
    onEdit,
    onSubmit
}) => {
    const { width } = useWindowDimensions();
    const [instructionsExpanded, setInstructionsExpanded] = useState(false);
    const [disclaimerChecked, setDisclaimerChecked] = useState(false);

    const toggleInstructions = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setInstructionsExpanded(!instructionsExpanded);
    };

    // File Logic
    const rawFileName = attemptData.uploadedFileName ||
        (typeof attemptData.file === 'string' ? attemptData.file : null) ||
        (typeof attemptData.file === 'object' ? (attemptData.file?.fileName || attemptData.file?.name) : null);

    const fileName = typeof rawFileName === 'string' ? rawFileName : null;
    const fileUrl = attemptData.fileUrl || (typeof attemptData.file === 'object' ? attemptData.file?.fileUrl : null) || (attemptData.file?.url);

    const handleViewFile = () => {
        if (fileUrl) {
        }
    };

    return (
        <View style={styles.container}>
            {/* 1. INSTRUCTIONS (Collapsed by default) */}
            {instructions ? (
                <View style={styles.sectionCard}>
                    <TouchableOpacity
                        style={styles.accordionHeader}
                        onPress={toggleInstructions}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.sectionTitle}>Instructions</Text>
                        {instructionsExpanded ? (
                            <ChevronUp size={20} color={colors.primaryDarkBlue} />
                        ) : (
                            <ChevronDown size={20} color={colors.primaryDarkBlue} />
                        )}
                    </TouchableOpacity>

                    {instructionsExpanded && (
                        <View style={styles.accordionContent}>
                            <RenderHtml
                                contentWidth={width - 48}
                                source={{ html: instructions }}
                                tagsStyles={{
                                    body: { ...typography.p4, color: colors.textGrey },
                                    p: { marginBottom: 8, lineHeight: 20 },
                                    ul: { marginBottom: 8 },
                                    li: { marginBottom: 4 },
                                }}
                            />
                        </View>
                    )}
                </View>
            ) : null}

            {/* 2. ASSIGNMENT BRIEF */}
            <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>Assignment Brief</Text>
                <Text style={styles.briefText}>{brief || "No brief available."}</Text>
            </View>

            {/* 3. MY SUBMISSION */}
            <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>My Submission</Text>

                {/* Summary Text */}
                {attemptData.submissionText ? (
                    <View style={styles.dataBlock}>
                        <Text style={styles.label}>Summary</Text>
                        <Text style={styles.valueText}>{attemptData.submissionText}</Text>
                    </View>
                ) : null}

                {/* Uploaded File Block */}
                {fileName && (
                    <View style={styles.dataBlock}>
                        <Text style={styles.label}>Your File</Text>
                        <View style={styles.fileRow}>
                            <TouchableOpacity onPress={handleViewFile}>
                                <Text style={styles.fileLink}>{fileName}</Text>
                            </TouchableOpacity>
                            {fileUrl && (
                                <TouchableOpacity style={styles.downloadIcon} onPress={handleViewFile}>
                                    <View style={styles.iconCircle}>
                                        <Download size={14} color={colors.primaryBlue} />
                                    </View>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                )}

                {/* Fallback for empty submission */}
                {!attemptData.submissionText && !fileName && (
                    <View style={styles.dataBlock}>
                        <Text style={styles.valueText}>No content submitted.</Text>
                    </View>
                )}

                {/* EDIT / SUBMIT - ONLY IF DRAFT */}
                {!isSubmitted && (
                    <>
                        <View style={styles.disclaimerContainer}>
                            <View style={styles.checkboxWrapper}>
                                <Checkbox
                                    checked={disclaimerChecked}
                                    onToggle={() => setDisclaimerChecked(!disclaimerChecked)}
                                    size={16}
                                />
                            </View>
                            <Text style={styles.disclaimerText}>
                                I understand that submitting a work that is not my own will result in permanent failure of this course or the deactivation of my account
                            </Text>
                        </View>

                        <View style={styles.buttonContainer}>
                            <SecondaryButton
                                label="Edit Draft"
                                onPress={onEdit || (() => { })}
                                disabled={!onEdit}
                            />
                            <PrimaryButton
                                label="Submit Assignment"
                                onPress={onSubmit || (() => { })}
                                disabled={!disclaimerChecked || !onSubmit}
                            />
                        </View>
                    </>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        gap: 0, // No wrapper gaps
        paddingBottom: 40,
    },
    sectionCard: {
        backgroundColor: colors.white,
        padding: 16,
        paddingHorizontal: 16, // Ensure horizontal padding matches standard
        // Removed borderRadius and borderWidth for sharp, edge-to-edge look
        borderBottomWidth: 1, // Optional: add separator line instead of full border
        borderBottomColor: '#E2EBF3',
    },
    accordionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    accordionContent: {
        marginTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#E2EBF3',
        paddingTop: 16,
    },
    sectionTitle: {
        ...typography.h6,
        fontSize: 16,
        fontWeight: '700',
        color: colors.primaryDarkBlue,
        marginBottom: 8,
    },
    briefText: {
        ...typography.p4,
        color: colors.textGrey,
        lineHeight: 22,
    },
    dataBlock: {
        marginTop: 16,
        gap: 8,
    },
    label: {
        ...typography.s2SemiBold, // 12px Semibold
        color: colors.primaryDarkBlue,
        fontSize: 14, // Upscale slightly for readability if needed, or stick to 12
        fontWeight: '700',
    },
    valueText: {
        ...typography.p4,
        color: colors.textGrey,
        lineHeight: 22,
    },
    fileRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    fileLink: {
        ...typography.p4,
        color: colors.primaryBlue,
        textDecorationLine: 'underline',
    },
    downloadIcon: {
        padding: 4,
    },
    iconCircle: {
        width: 24,
        height: 24,
        backgroundColor: '#EBF3FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    disclaimerContainer: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 24,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    checkboxWrapper: {
        marginTop: 2,
    },
    disclaimerText: {
        ...typography.p4,
        fontSize: 12,
        color: colors.textGrey,
        lineHeight: 18,
        flex: 1,
    },
    buttonContainer: {
        flexDirection: 'column',
        gap: 16,
        marginTop: 16,
        width: '100%',
        alignItems: 'stretch',
    },
});

export default AssignmentViewSubmission;
