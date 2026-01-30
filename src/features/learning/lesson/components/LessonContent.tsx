import React from 'react';
import { View, Text, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { colors, typography } from '../../../../styles/theme';
import RenderHtml from 'react-native-render-html'; // Assuming this package is used or similar

interface LessonContentProps {
    content: string; // HTML or text
    videoUrl?: string; // URL for video
    type: string;
}

const { width } = Dimensions.get('window');

const LessonContent: React.FC<LessonContentProps> = ({ content, videoUrl, type }) => {

    // Simple content renderer
    const renderContent = () => {
        if (type.toLowerCase().includes('video') && videoUrl) {
            return (
                <View style={styles.videoPlaceholder}>
                    <Text style={styles.placeholderText}>Video Player Placeholder</Text>
                    <Text style={styles.debugText}>{videoUrl}</Text>
                    {/* Integrate actual Video Player here */}
                </View>
            );
        }

        // Default to text/html
        return (
            <View style={styles.textContainer}>
                {/* Fallback simple text if HTML parser not setup fully or just render text */}
                {/* For MVP using Text, ideally RenderHtml */}
                <Text style={styles.textContent}>{content?.replace(/<[^>]*>?/gm, '') || 'No content available.'}</Text>
            </View>
        );
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
            {renderContent()}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 100, // Space for footer
    },
    videoPlaceholder: {
        width: '100%',
        height: 200,
        backgroundColor: colors.black2,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        borderRadius: 8,
    },
    placeholderText: {
        color: colors.white,
        ...typography.h6,
    },
    debugText: {
        color: colors.textGrey,
        marginTop: 8,
        fontSize: 12,
        fontWeight: '600',
    },
    textContainer: {
        paddingVertical: 16,
    },
    textContent: {
        ...typography.p3Regular,
        color: colors.primaryDarkBlue,
        lineHeight: 24,
    },
});

export default LessonContent;
