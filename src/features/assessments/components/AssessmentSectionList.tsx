import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { colors, typography } from '../../../styles/theme';

export interface AssessmentSection {
    id?: string | number;
    section_no?: string | number;
    section_name?: string;
    name?: string;
    questions?: number | string;
    duration?: number | string;
}

interface AssessmentSectionListProps {
    sections: AssessmentSection[];
    variant?: 'stem' | 'engineering' | 'quiz';
}

/**
 * Reusable component to render assessment sections dynamically
 * Matches Figma design for "There are following sections in the test:"
 */
const AssessmentSectionList: React.FC<AssessmentSectionListProps> = ({
    sections,
    variant = 'stem'
}) => {
    if (!sections || sections.length === 0) return null;

    return (
        <View style={styles.container}>
            <Text style={styles.introText}>There are following sections in the test:</Text>
            <View style={styles.list}>
                {sections.map((section, index) => {
                    const sectionNo = section.section_no || section.id || (index + 1);
                    const sectionName = section.section_name || section.name;
                    const questions = section.questions;

                    return (
                        <View key={index} style={styles.itemRow}>
                            <View style={styles.bullet} />
                            <Text style={styles.itemText}>
                                Section {sectionNo} {sectionName ? `(${sectionName})` : ''} – {questions} questions {section.duration ? `(${section.duration} mins)` : ''}
                            </Text>
                        </View>
                    );
                })}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        marginTop: 4,
    },
    introText: {
        ...typography.p3Regular,
        color: colors.textGrey,
        lineHeight: 24,
        marginBottom: 8,
    },
    list: {
        flexDirection: 'column',
        gap: 8,
        paddingLeft: 4,
    },
    itemRow: {
        flexDirection: 'row',
        gap: 12,
        alignItems: 'flex-start',
    },
    bullet: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: colors.textGrey,
        marginTop: 10,
    },
    itemText: {
        ...typography.p3Regular,
        color: colors.textGrey,
        fontSize: 14,
        lineHeight: 22,
        flex: 1,
    },
});

export default AssessmentSectionList;
