import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, typography } from '../../../../styles/theme';
import { ArrowLeft, MoreVertical } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

interface LessonHeaderProps {
    title: string;
    type: string;
    onBack?: () => void;
    progress?: number;
}

const LessonHeader: React.FC<LessonHeaderProps> = ({ title, type, onBack, progress = 0 }) => {
    const navigation = useNavigation();

    const handleBack = () => {
        if (onBack) onBack();
        else navigation.goBack();
    };

    return (
        <View style={styles.container}>
            <View style={styles.topRow}>
                <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                    <ArrowLeft size={24} color={colors.primaryDarkBlue} />
                </TouchableOpacity>

                <View style={styles.titleContainer}>
                    <Text style={styles.typeLabel}>{type.toUpperCase()}</Text>
                    <Text style={styles.title} numberOfLines={1}>{title}</Text>
                </View>

                {/* Placeholder for menu or options */}
                <TouchableOpacity style={styles.menuButton}>
                    <MoreVertical size={24} color={colors.primaryDarkBlue} />
                </TouchableOpacity>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressContainer}>
                <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.white,
        paddingTop: 16, // Safe area handled by parent or SafeAreaView
        paddingBottom: 16,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: colors.lightGrey,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    backButton: {
        padding: 4,
    },
    titleContainer: {
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    typeLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.primaryBlue,
        marginBottom: 4,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.primaryDarkBlue,
    },
    menuButton: {
        padding: 4,
    },
    progressContainer: {
        height: 4,
        width: '100%',
    },
    progressBarBg: {
        height: 4,
        backgroundColor: '#E2EBF3',
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: colors.successGreen,
        borderRadius: 2,
    },
});

export default LessonHeader;
