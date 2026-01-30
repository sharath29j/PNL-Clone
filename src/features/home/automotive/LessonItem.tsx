import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { colors, typography } from '../../../styles/theme';
import { PlayCircle, FileText, CheckCircle, HelpCircle, Lock } from 'lucide-react-native';

interface LessonItemProps {
    lesson: {
        id: string;
        title: string;
        duration?: string;
        type: string;
        isCompleted?: boolean;
        isLocked?: boolean;
    };
    onPress: (lessonId: string, type: string) => void;
}

const LessonItem: React.FC<LessonItemProps> = ({ lesson, onPress }) => {
    const handlePress = () => {
        // GLOBAL ROUTING GUARD
        // Enforce lock status locally at the interaction point
        if (lesson.isLocked) {
            Alert.alert("Locked Content", "Please complete the previous lessons to unlock this content.");
            return;
        }
        onPress(lesson.id, lesson.type);
    };


    return (
        <TouchableOpacity
            style={[styles.container, lesson.isLocked && styles.containerLocked]}
            onPress={handlePress}
            activeOpacity={lesson.isLocked ? 1 : 0.7}
        >
            {lesson.isLocked && (
                <View style={styles.iconCol}>
                    <Lock size={20} color={colors.placeholderGrey} />
                </View>
            )}
            <View style={styles.infoCol}>
                <Text style={[styles.title, lesson.isLocked && styles.titleLocked]}>
                    {lesson.title}
                </Text>
                <Text style={styles.meta}>
                    {lesson.type && (lesson.type.charAt(0).toUpperCase() + lesson.type.slice(1))} • {lesson.duration || '5 min'}
                </Text>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        paddingVertical: 12,
        alignItems: 'flex-start',
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
    },
    containerLocked: {
        opacity: 0.6,
    },
    iconCol: {
        marginRight: 12,
        paddingTop: 2,
        width: 24,
        alignItems: 'center',
    },
    infoCol: {
        flex: 1,
    },
    title: {
        ...typography.p4,
        color: colors.primaryDarkBlue,
        marginBottom: 4,
    },
    titleLocked: {
        color: colors.textGrey,
    },
    meta: {
        ...typography.s1Regular,
        color: colors.textGrey,
    },
});

export default LessonItem;
