import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, typography } from '../../styles/theme';
import DownwardArrow from '../../../assets/downwardArrow.svg';

interface FAQItem {
    question: string;
    answer: string;
}

const RoleExplorationFAQs: React.FC<{ data: any }> = ({ data }) => {
    // According to user: Data shape is { "faqs": [ { "question": "...", "answer": "..." } ] }
    const faqs = data?.faqs || [];
    const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

    const toggleExpand = (index: number) => {
        setExpandedIndex(expandedIndex === index ? null : index);
    };

    if (faqs.length === 0) return null;

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Frequently Asked Questions</Text>

            <View style={styles.list}>
                {faqs.map((faq: FAQItem, index: number) => (
                    <View key={index} style={styles.itemWrapper}>
                        <TouchableOpacity
                            style={styles.itemHeader}
                            onPress={() => toggleExpand(index)}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.questionText}>{faq.question}</Text>
                            <View style={[styles.iconWrapper, expandedIndex === index && styles.iconRotated]}>
                                {DownwardArrow ? <DownwardArrow width={24} height={24} fill={colors.textGrey} /> : null}
                            </View>
                        </TouchableOpacity>

                        {expandedIndex === index && (
                            <View style={styles.answerWrapper}>
                                <Text style={styles.answerText}>{faq.answer}</Text>
                            </View>
                        )}
                        <View style={styles.line} />
                    </View>
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.white,
        paddingHorizontal: 16,
        paddingVertical: 24,
    },
    title: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
        marginBottom: 32,
    },
    list: {
        gap: 28,
    },
    itemWrapper: {
        width: '100%',
    },
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 40,
    },
    questionText: {
        flex: 1,
        ...typography.p4SemiBold,
        color: colors.primaryDarkBlue,
        fontSize: 16,
        lineHeight: 23,
    },
    iconWrapper: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconRotated: {
        transform: [{ rotate: '180deg' }],
    },
    answerWrapper: {
        marginTop: 16,
    },
    answerText: {
        ...typography.p4,
        color: colors.textGrey,
        lineHeight: 20,
    },
    line: {
        height: 1,
        backgroundColor: colors.lightGrey,
        marginTop: 24,
    },
});

export default RoleExplorationFAQs;
