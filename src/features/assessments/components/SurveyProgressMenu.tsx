import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Bookmark } from 'lucide-react-native';
import { colors, typography } from '../../../styles/theme';
import TestQuestionTag from './TestQuestionTag';

interface SurveyProgressMenuProps {
    title?: string;
    subtitle?: string;
    questions: any[];
    visitedStatus: Set<string>;
    answeredStatus: Record<string, string>;
    markedForReviewStatus: Set<string>;
    currentQuestionIndex: number;
    onQuestionSelect: (index: number) => void;
    onMarkForReview: () => void;
    isCurrentMarked: boolean;
}

const SurveyProgressMenu: React.FC<SurveyProgressMenuProps> = ({
    title = 'Questions',
    subtitle = 'ASSESSMENT',
    questions,
    visitedStatus,
    answeredStatus,
    markedForReviewStatus,
    currentQuestionIndex,
    onQuestionSelect,
    onMarkForReview,
    isCurrentMarked,
}) => {
    return (
        <View style={styles.menuWidget}>
            <TouchableOpacity style={styles.markForReviewButton} onPress={onMarkForReview}>
                <Bookmark size={24} color={colors.primaryBlue} fill={isCurrentMarked ? colors.primaryBlue : 'none'} />
                <Text style={styles.markForReviewText}>Mark For Review</Text>
            </TouchableOpacity>

            <View style={styles.assessmentInfo}>
                <Text style={styles.assessmentSubtitle}>{subtitle}</Text>
                <Text style={styles.assessmentTitle}>{title}</Text>
            </View>

            <ScrollView style={styles.tagsScrollView} nestedScrollEnabled={true}>
                <View style={styles.questionTagsContainer}>
                    {questions.map((q, index) => (
                        <TouchableOpacity key={q.questionId || index} onPress={() => onQuestionSelect(index)}>
                            <TestQuestionTag
                                index={index}
                                visited={visitedStatus.has(q.questionId)}
                                answered={!!answeredStatus[q.questionId]}
                                markedForReview={markedForReviewStatus.has(q.questionId)}
                                isCurrent={index === currentQuestionIndex}
                                size={36}
                            />
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    menuWidget: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.lightGrey, padding: 16, gap: 20 },
    markForReviewButton: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    markForReviewText: { ...typography.p4, color: colors.primaryBlue },
    assessmentInfo: { gap: 4 },
    assessmentSubtitle: { ...typography.s1Regular, color: colors.textGrey },
    assessmentTitle: { ...typography.p3Bold, color: colors.primaryDarkBlue },
    tagsScrollView: { maxHeight: 200 },
    questionTagsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
});

export default SurveyProgressMenu;
