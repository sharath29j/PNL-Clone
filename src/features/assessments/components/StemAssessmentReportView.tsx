import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Star, Flag } from 'lucide-react-native';
import { colors, typography, borderRadius } from '../../../styles/theme';
import PrimaryButton from '../../../components/SignUp/PrimaryButton';
import GreenTick from '../../../components/common/GreenTick';
import WrongTick from '../../../components/common/WrongTick';
import AssessmentLogo from '../../../components/common/AssessmentLogo';
import SummaryTable from './SummaryTable';

interface StemAssessmentReportViewProps {
    isPass: boolean;
    reportTitle: string;
    message: string;
    finalResult: string;
    finalScore: string;
    failReason?: string;
    tableData: Array<{ testPart: string; result: 'Pass' | 'Fail'; score: string }>;
    onBack: () => void;
    onFeedback: () => void;
    onReportIssue: () => void;
}

/**
 * StemAssessmentReportView
 * 
 * Reusable component for displaying STEM Assessment results.
 * Handles both Pass and Fail states based on props.
 * Used in StemAssessmentReportScreen.
 */
const StemAssessmentReportView: React.FC<StemAssessmentReportViewProps> = ({
    isPass,
    reportTitle,
    message,
    finalResult,
    finalScore,
    failReason,
    tableData,
    onBack,
    onFeedback,
    onReportIssue
}) => {
    return (
        <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
        >
            {/* Assessment Report Card - Blue Card */}
            <View style={styles.reportCard}>
                {/* Assessment Logo at top of card */}
                <View style={styles.illustrationContainer}>
                    <AssessmentLogo size={70} />
                </View>

                {/* Content Section */}
                <View style={styles.contentSection}>
                    {/* Title and Message */}
                    <View style={styles.titleSection}>
                        <Text style={styles.title}>{reportTitle}</Text>
                        <Text style={styles.message}>
                            {message}
                        </Text>
                    </View>

                    {/* Divider */}
                    <View style={styles.divider} />

                    {/* Statistics */}
                    <View style={styles.statisticsSection}>
                        <View style={styles.statItem}>
                            <Text style={styles.statLabel}>FINAL RESULT</Text>
                            <View style={styles.resultContainer}>
                                <View style={styles.resultIconContainer}>
                                    {isPass ? (
                                        <GreenTick size={24} />
                                    ) : (
                                        <WrongTick size={24} />
                                    )}
                                </View>
                                <Text style={styles.resultText}>{finalResult}</Text>
                            </View>
                        </View>
                        <View style={[styles.statItem, styles.statItemRight]}>
                            <Text style={styles.statLabel}>FINAL SCORE</Text>
                            <Text style={styles.scoreText}>{finalScore}</Text>
                        </View>
                    </View>


                </View>
            </View>

            {/* Summary Section with Table */}
            <View style={styles.summarySection}>
                <Text style={styles.summaryTitle}>Summary Of Your Attempt</Text>
                {/* Always render the table - it will show "No data available" if empty */}
                <SummaryTable rows={tableData} />

                {/* Action Buttons */}
                <View style={styles.actionsSection}>
                    <PrimaryButton
                        label="Back To Homepage"
                        onPress={onBack}
                    />
                    <View style={styles.actionLinks}>
                        <TouchableOpacity
                            style={styles.actionLink}
                            onPress={onFeedback}
                            activeOpacity={0.7}
                        >
                            <Star size={24} color={colors.textGrey} />
                            <Text style={styles.actionLinkText}>Give Us Feedback</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.actionLink}
                            onPress={onReportIssue}
                            activeOpacity={0.7}
                        >
                            <Flag size={24} color={colors.textGrey} />
                            <Text style={styles.actionLinkText}>Report An Issue</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    scrollContent: {
        padding: 0,
        paddingBottom: 40,
        gap: 24,
    },
    reportCard: {
        backgroundColor: colors.primaryBlue, // Dark blue background
        borderRadius: 0,
        paddingHorizontal: 24,
        paddingVertical: 32,
        alignItems: 'flex-start', // Align content to start
        position: 'relative',
        overflow: 'hidden',
    },
    // ... (other styles)
    illustrationContainer: {
        marginBottom: 16,
        alignItems: 'flex-start', // Align logo to start
        justifyContent: 'center',
        width: '100%',
    },
    contentSection: {
        width: '100%',
        gap: 24,
    },
    titleSection: {
        alignItems: 'flex-start', // Align text container to start
        gap: 8,
        width: '100%',
    },
    title: {
        ...typography.h5, // 24px Bold
        color: colors.white,
        textAlign: 'left', // Left align text
    },
    message: {
        ...typography.p4, // 14px Regular
        color: colors.white,
        textAlign: 'left', // Left align text
    },
    divider: {
        height: 1,
        backgroundColor: colors.lightGrey, // Solid color instead of semi-transparent
        width: '100%',
        marginVertical: 8,
    },
    statisticsSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        paddingRight: 16, // Add some padding to the right for the stats
    },
    statItem: {
        alignItems: 'flex-start', // Left align
        gap: 8,
    },
    statItemRight: {
        alignItems: 'flex-end', // Right align for the second item
    },
    statLabel: {
        ...typography.p4, // Use p4 as fallback for s1, or define custom 12px
        fontSize: 12,
        lineHeight: 16,
        color: colors.lightGrey, // Solid light grey
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    resultContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    resultIconContainer: {
        width: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    resultText: {
        ...typography.h5, // 24px Bold
        color: colors.white,
    },
    scoreText: {
        ...typography.h5, // 24px Bold
        color: colors.white,
    },
    failReasonContainer: {
        backgroundColor: 'rgba(235, 87, 87, 0.1)', // Red background with low opacity
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.error,
        marginTop: 8,
        width: '100%', // Full width
    },
    failReasonText: {
        ...typography.p4,
        color: colors.white,
        textAlign: 'left', // Left align
    },
    summarySection: {
        gap: 16,
        paddingHorizontal: 24,
    },
    summaryTitle: {
        ...typography.h6, // 20px Bold
        color: colors.black2,
    },
    actionsSection: {
        gap: 24,
        marginTop: 16,
    },
    actionLinks: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
    },
    actionLink: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    actionLinkText: {
        ...typography.p4,
        color: colors.textGrey,
    },
});

export default StemAssessmentReportView;
