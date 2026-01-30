import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Clock } from 'lucide-react-native';
import { colors, typography } from '../../../styles/theme';
import NonGradedSvg from '../../../../assets/nonGraded.svg';
import GradedSvg from '../../../../assets/gradedIcon.svg';
import QuestionTagSvg from '../../../../assets/questionTag.svg';
const AssessmentLogoSpace = require('../../../../assets/assesmentLogoSpace.png');

interface AssessmentHeroCardProps {
    title: string;
    description: string;
    questions?: string | number;
    iconUrl?: string | number;
    isGraded?: boolean;
    onStart?: () => void;
    loading?: boolean;
    showStartButton?: boolean;
    type?: 'assessment' | 'assignment' | 'survey';
    duration?: string;
    section?: string;
    variant?: 'card' | 'banner';
    isStem?: boolean;
    partsCount?: number;
}

/**
 * AssessmentHeroCard
 * Implementation of node-id=7381-69592 & 7381-69727 (Assessment) & Custom Assignment UI
 * Updated for node-id=4559-36988 (STEM/Engineering Variant)
 */
const AssessmentHeroCard: React.FC<AssessmentHeroCardProps> = ({
    title,
    description,
    questions,
    iconUrl,
    isGraded = false,
    onStart,
    loading = false,
    showStartButton = false,
    type = 'assessment',
    duration,
    section,
    variant = 'card',
    isStem = false,
    partsCount = 0
}) => {
    const isBanner = variant === 'banner';

    return (
        <View style={[styles.card, isBanner && styles.banner]}>

            {/* Card Content */}
            <View style={[styles.content, isBanner && styles.contentBanner]}>
                {/* Illustration Section */}
                <View style={styles.illustrationContainer}>
                    <View style={styles.illustrationCircle}>
                        {iconUrl ? (
                            <Image
                                source={typeof iconUrl === 'string' ? { uri: iconUrl } : iconUrl}
                                style={styles.icon}
                                resizeMode="contain"
                            />
                        ) : (
                            <Image
                                source={AssessmentLogoSpace}
                                style={styles.logoImage}
                                resizeMode="contain"
                            />
                        )}
                    </View>
                </View>

                {/* Text Content */}
                <View style={styles.textContent}>
                    <Text style={styles.assignmentLabel}>
                        {type.toUpperCase()}
                    </Text>

                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.description}>{description}</Text>

                    {/* Info Tags */}
                    <View style={styles.infoTags}>
                        {type === 'assignment' ? (
                            <View style={styles.infoTag}>
                                <Clock size={16} color={colors.white} />
                                <Text style={styles.infoTagText}>{duration || '7 days'}</Text>
                            </View>
                        ) : isStem ? (
                            /* STEM / Engineering Specific Layout (Text Only) */
                            /* Figma: 4 Parts • 10 Questions per part • 2 Hours */
                            <>
                                {(section || partsCount > 0) && (
                                    <>
                                        <Text style={styles.stemInfoText}>
                                            {section ? (String(section).toLowerCase().includes('part') ? section : `${section} Parts`) : `${partsCount} Parts`}
                                        </Text>
                                        <Text style={styles.bulletText}>•</Text>
                                    </>
                                )}

                                {questions && (
                                    <>
                                        <Text style={styles.stemInfoText}>
                                            {String(questions).toLowerCase().includes('question')
                                                ? questions
                                                : `${questions} Questions`}
                                            {(!String(questions).toLowerCase().includes('per part') && (partsCount > 1 || (section && parseInt(String(section)) > 1)))
                                                ? ' per part'
                                                : ''}
                                        </Text>
                                        {duration && <Text style={styles.bulletText}>•</Text>}
                                    </>
                                )}

                                {duration && (
                                    <Text style={styles.stemInfoText}>{duration}</Text>
                                )}
                            </>
                        ) : (
                            /* Automotive / Standard Layout (Icons) */
                            <>
                                {/* Always show Graded/Non-Graded status for Assessments (Banner or Card) */}
                                <View style={styles.infoTag}>
                                    {isGraded ? (
                                        <GradedSvg width={20} height={20} />
                                    ) : (
                                        <NonGradedSvg width={20} height={20} />
                                    )}
                                    <Text style={styles.infoTagText}>
                                        {isGraded ? 'Graded' : 'Non-Graded'}
                                    </Text>
                                </View>

                                {questions && (
                                    <View style={styles.infoTag}>
                                        <QuestionTagSvg width={20} height={20} />
                                        <Text style={styles.infoTagText}>
                                            {questions}
                                            {typeof questions === 'number' || !String(questions).toLowerCase().includes('question') ? ' Questions' : ''}
                                        </Text>
                                    </View>
                                )}
                            </>
                        )}
                    </View>
                </View>
            </View>

            {/* Start Quiz Button (Conditionally Rendered) */}
            {showStartButton && onStart && (
                <TouchableOpacity
                    style={[styles.startButton, isBanner && { marginTop: 24 }]}
                    onPress={onStart}
                    disabled={loading}
                    activeOpacity={0.8}
                >
                    <Text style={styles.startButtonText}>
                        {loading ? 'Starting...' : 'Start The Quiz'}
                    </Text>
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#0049b5', // Figma Blue
        borderRadius: 8,
        padding: 24,
        overflow: 'hidden',
        position: 'relative',
        width: '100%',
        marginVertical: 16,
    },
    banner: {
        borderRadius: 0,
        marginVertical: 0,
        paddingTop: 16,
        paddingBottom: 24,
        backgroundColor: '#0049b5',
    },
    content: {
        gap: 20,
        marginBottom: 32,
    },
    contentBanner: {
        marginBottom: 0,
    },
    illustrationContainer: {
        width: 70,
        height: 70,
        justifyContent: 'center',
        alignItems: 'center',
    },
    illustrationCircle: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    icon: {
        width: 44,
        height: 44,
    },
    logoImage: {
        width: 50,
        height: 50,
    },
    textContent: {
        gap: 8,
    },
    assignmentLabel: {
        ...typography.s2SemiBold,
        color: 'rgba(255,255,255,0.7)',
        textTransform: 'uppercase',
        fontSize: 12,
        letterSpacing: 1,
    },
    title: {
        ...typography.h6,
        color: colors.white,
        lineHeight: 24,
        fontWeight: '700',
    },
    description: {
        ...typography.p3Regular,
        color: colors.white,
        lineHeight: 25,
        fontSize: 14,
    },
    infoTags: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 4,
    },
    infoTag: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    infoTagText: {
        ...typography.p4,
        color: colors.white,
        fontWeight: '500',
        fontSize: 13,
    },
    bulletText: {
        ...typography.p4,
        color: 'rgba(255,255,255,0.6)',
        fontSize: 16,
        marginHorizontal: 2,
    },
    startButton: {
        backgroundColor: colors.white,
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
    },
    startButtonText: {
        ...typography.p4SemiBold,
        color: colors.primaryBlue,
        fontWeight: '600',
    },
    stemInfoText: {
        ...typography.p4,
        color: '#e2ebf3', // Figma color for STEM text
        fontWeight: '400',
        fontSize: 14,
    },
});

export default AssessmentHeroCard;
