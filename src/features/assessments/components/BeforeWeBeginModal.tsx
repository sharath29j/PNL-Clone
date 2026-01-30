import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BeforeWeBeginSvg from '../../../../assets/beforewebegin.svg';
import { colors, typography, shadows } from '../../../styles/theme';
import BottomSlideModal from '../../../components/shared/BottomSlideModal';


export interface ProfilePercentages {
    personalPercentage: number;
    educationPercentage: number;
    skillPercentage: number;
    overallPercentage: number;
}

interface RequirementItem {
    id: string;
    label: string;
    progress: string; // e.g. "50% complete"
    isComplete?: boolean;
}

export interface BeforeWeBeginModalProps {
    visible: boolean;
    onClose: () => void;
    onAddDetails: (section: 'personal' | 'education' | 'skills') => void;
    percentages?: ProfilePercentages | null;
    isLoading?: boolean;
}

const BeforeWeBeginModal: React.FC<BeforeWeBeginModalProps> = ({
    visible,
    onClose,
    onAddDetails,
    percentages,
    isLoading = false,
}) => {
    // const insets = useSafeAreaInsets();

    if (!visible) return null;

    // Convert percentages to requirements format
    const requirements: RequirementItem[] = percentages ? [
        {
            id: 'personal',
            label: 'Personal Details',
            progress: `${Math.round(percentages.personalPercentage)}% complete`,
            isComplete: Math.round(percentages.personalPercentage) >= 80
        },
        {
            id: 'education',
            label: 'Educational',
            progress: `${Math.round(percentages.educationPercentage)}% complete`,
            isComplete: Math.round(percentages.educationPercentage) >= 80
        },
        {
            id: 'skills',
            label: 'Technical Competencies',
            progress: `${Math.round(percentages.skillPercentage)}% complete`,
            isComplete: Math.round(percentages.skillPercentage) >= 80
        },
    ] : [
        { id: 'personal', label: 'Personal Details', progress: '0% complete' },
        { id: 'education', label: 'Educational', progress: '0% complete' },
        { id: 'skills', label: 'Technical Competencies', progress: '0% complete' },
    ];

    return (
        <BottomSlideModal
            visible={visible}
            onClose={onClose}
        >
            <View style={styles.contentInner}>
                {/* Icon Header */}
                <View style={styles.headerSection}>
                    <View style={styles.iconContainer}>
                        <BeforeWeBeginSvg width={60} height={60} />
                    </View>

                    {/* Title Section */}
                    <View style={styles.textSection}>
                        <Text style={styles.title}>Before We Begin</Text>
                        <Text style={styles.description}>
                            Please provide us the below details. This will help us tailor the test accordingly
                        </Text>
                    </View>
                </View>

                {/* Requirements List */}
                <View style={styles.listContainer}>
                    {isLoading ? (
                        <Text style={styles.itemProgress}>Loading profile data...</Text>
                    ) : (
                        requirements.map((item) => (
                            <View
                                key={item.id}
                                style={styles.listItem}
                            >
                                <View style={styles.itemInfo}>
                                    <Text style={styles.itemLabel}>{item.label}</Text>
                                    <Text style={styles.itemProgress}>{item.progress}</Text>
                                </View>
                                <TouchableOpacity
                                    onPress={() => onAddDetails(item.id as 'personal' | 'education' | 'skills')}
                                    activeOpacity={0.7}
                                    style={styles.actionButton}
                                >
                                    <Text style={styles.actionButtonText}>Add Details</Text>
                                </TouchableOpacity>
                            </View>
                        ))
                    )}
                </View>
            </View>
        </BottomSlideModal>
    );
};

const styles = StyleSheet.create({
    contentInner: {
        width: '100%',
        alignItems: 'center',
        gap: 40,
    },
    headerSection: {
        alignItems: 'center',
        gap: 24, // Figma: gap-[24px] between icon and texts
        width: '100%',
    },
    iconContainer: {
        marginBottom: 0,
    },
    textSection: {
        alignItems: 'center',
        gap: 8,
        width: '100%',
    },
    title: {
        fontFamily: 'Inter',
        fontSize: 18, // Figma: 18px
        fontWeight: '700',
        lineHeight: 25,
        color: colors.primaryDarkBlue,
        textAlign: 'center',
    },
    description: {
        fontFamily: 'Inter',
        fontSize: 12, // Figma: 12px
        fontWeight: '400',
        lineHeight: 16,
        color: colors.textGrey,
        textAlign: 'center',
        maxWidth: '90%',
    },
    listContainer: {
        width: '100%',
        flexDirection: 'column',
        gap: 0, // Items might have their own padding
    },
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16, // Spacing for touch target and visual separation
        borderBottomWidth: 0, // Ensure no border
        width: '100%',
    },
    listItemSeparator: {
        display: 'none', // Remove separator
    },
    itemInfo: {
        gap: 4,
    },
    itemLabel: {
        fontFamily: 'Inter',
        fontSize: 14, // Figma: 14px
        fontWeight: '600',
        lineHeight: 20,
        color: colors.primaryDarkBlue,
    },
    itemProgress: {
        fontFamily: 'Inter',
        fontSize: 12, // Figma: 12px
        fontWeight: '400',
        lineHeight: 16,
        color: colors.textGrey,
    },
    actionButton: {
        paddingVertical: 4,
    },
    actionButtonText: {
        fontFamily: 'Inter',
        fontSize: 14, // Figma: 14px
        fontWeight: '600',
        lineHeight: 20,
        color: colors.primaryBlue,
    },
});

export default BeforeWeBeginModal;
