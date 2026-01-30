import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, borderRadius } from '../../../styles/theme';

export interface AssignmentInstructionsProps {
    instructionsHtml: string;
    howToSubmitHtml?: string;
}

const parseHtmlToBulletPoints = (html: string): string[] => {
    if (!html) return [];

    const items: string[] = [];
    const liRegex = /<li[^>]*>(.*?)<\/li>/gs;
    let match;

    while ((match = liRegex.exec(html)) !== null) {
        let text = match[1];
        text = text
            .replace(/<[^>]*>/g, '')
            .replace(/&nbsp;/g, ' ')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'")
            .trim();

        if (text.length > 0) {
            items.push(text);
        }
    }

    return items;
};

const splitInstructionsHtml = (html: string): { instructions: string; howToSubmit: string } => {
    if (!html) return { instructions: '', howToSubmit: '' };

    const howToSubmitIndex = html.indexOf('How To Submit');

    if (howToSubmitIndex === -1) {
        return { instructions: html, howToSubmit: '' };
    }

    const instructionsEnd = html.lastIndexOf('<hr', howToSubmitIndex);
    const instructions = instructionsEnd !== -1
        ? html.substring(0, instructionsEnd)
        : html.substring(0, howToSubmitIndex);

    const howToSubmitStart = html.indexOf('<ul', howToSubmitIndex);
    const howToSubmit = howToSubmitStart !== -1
        ? html.substring(howToSubmitStart)
        : '';

    return {
        instructions: instructions.trim(),
        howToSubmit: howToSubmit.trim(),
    };
};

const AssignmentInstructions: React.FC<AssignmentInstructionsProps> = ({
    instructionsHtml,
    howToSubmitHtml,
}) => {
    const { instructions: instructionsSection, howToSubmit: howToSubmitSection } =
        howToSubmitHtml ? { instructions: instructionsHtml, howToSubmit: howToSubmitHtml }
            : splitInstructionsHtml(instructionsHtml);

    const instructions = parseHtmlToBulletPoints(instructionsSection);
    const howToSubmit = parseHtmlToBulletPoints(howToSubmitSection);

    return (
        <View style={styles.container}>
            {/* Instructions Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Instructions</Text>
                <View style={styles.bulletList}>
                    {instructions.map((instruction, index) => (
                        <View key={index} style={styles.bulletItem}>
                            <View style={styles.bulletDot} />
                            <Text style={styles.bulletText}>{instruction}</Text>
                        </View>
                    ))}
                </View>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* How To Submit Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>How To Submit</Text>
                <View style={styles.bulletList}>
                    {howToSubmit.map((item, index) => (
                        <View key={index} style={styles.bulletItem}>
                            <View style={styles.bulletDot} />
                            <Text style={styles.bulletText}>{item}</Text>
                        </View>
                    ))}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        borderRadius: borderRadius.card,
        padding: 24,
        flexDirection: 'column',
        gap: 24,
        width: '100%',
    },
    section: {
        flexDirection: 'column',
        gap: 16,
        width: '100%',
    },
    sectionTitle: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
        fontSize: 16,
        fontWeight: '700',
    },
    bulletList: {
        flexDirection: 'column',
        gap: 12,
        width: '100%',
    },
    bulletItem: {
        flexDirection: 'row',
        gap: 12,
        alignItems: 'flex-start',
        width: '100%',
    },
    bulletDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: colors.textGrey,
        flexShrink: 0,
        marginTop: 7, // Alignment for typo.p3Regular line height
    },
    bulletText: {
        ...typography.p3Regular,
        color: colors.textGrey,
        flex: 1,
        // Enforce a consistent line height if needed
        lineHeight: 22,
    },
    divider: {
        height: 1,
        width: '100%',
        backgroundColor: colors.lightGrey,
        marginVertical: 4,
    },
    // Removed legacy terms styles
});

export default AssignmentInstructions;
