import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { colors, typography } from '../../styles/theme';
import { Clock, HelpCircle, FileText } from 'lucide-react-native';

interface InstructionCardProps {
    title: string;
    duration?: string;
    questionCount?: string;
    instructions: string[];
}

const InstructionCard: React.FC<InstructionCardProps> = ({
    title,
    duration,
    questionCount,
    instructions
}) => {
    return (
        <View style={styles.container}>
            {/* Header info */}
            <View style={styles.headerInfo}>
                <Text style={styles.title}>{title}</Text>

                <View style={styles.metaRow}>
                    {questionCount && (
                        <View style={styles.metaItem}>
                            <HelpCircle size={16} color={colors.textGrey} />
                            <Text style={styles.metaText}>{questionCount}</Text>
                        </View>
                    )}
                    {duration && (
                        <View style={styles.metaItem}>
                            <Clock size={16} color={colors.textGrey} />
                            <Text style={styles.metaText}>{duration}</Text>
                        </View>
                    )}
                </View>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Instructions List */}
            <View style={styles.instructionsContainer}>
                <Text style={styles.sectionTitle}>Instructions</Text>
                {instructions.map((instruction, index) => (
                    <View key={index} style={styles.instructionItem}>
                        <Text style={styles.bulletPoint}>•</Text>
                        <Text style={styles.instructionText}>{instruction}</Text>
                    </View>
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.lightGrey,
    },
    headerInfo: {
        marginBottom: 16,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.primaryDarkBlue,
        marginBottom: 8,
    },
    metaRow: {
        flexDirection: 'row',
        gap: 16,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    metaText: {
        ...typography.p3Regular, // Assuming p3Regular exists now or use style
        fontSize: 14,
        color: colors.textGrey,
    },
    divider: {
        height: 1,
        backgroundColor: colors.lightGrey,
        marginVertical: 16,
    },
    instructionsContainer: {
        gap: 12,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.primaryDarkBlue,
        marginBottom: 4,
    },
    instructionItem: {
        flexDirection: 'row',
        gap: 8,
        paddingRight: 8,
    },
    bulletPoint: {
        fontSize: 14,
        color: colors.textGrey,
        marginTop: 2,
    },
    instructionText: {
        fontSize: 14,
        color: colors.textGrey,
        lineHeight: 22,
        flex: 1,
    },
});

export default InstructionCard;
