import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Target, Clock } from 'lucide-react-native';
import { colors, typography, borderRadius } from '../../../styles/theme';

interface QuizStatisticsProps {
    accuracy: string | number;
    timeTaken: string;
}

const QuizStatistics: React.FC<QuizStatisticsProps> = ({ accuracy, timeTaken }) => {
    // Format accuracy if it's a number
    const accuracyText = typeof accuracy === 'number' ? `${accuracy}%` : accuracy;

    return (
        <View style={styles.statisticsContainer}>
            {/* Learning Accuracy */}
            <View style={styles.statItem}>
                <Text style={styles.statLabel}>Learning Accuracy</Text>
                <View style={styles.statValueContainer}>
                    <Target size={24} color={colors.primaryBlue} />
                    <Text style={styles.statValue}>{accuracyText}</Text>
                </View>
            </View>

            {/* Time Taken */}
            <View style={[styles.statItem, styles.statItemLast]}>
                <Text style={styles.statLabel}>Time Taken</Text>
                <View style={styles.statValueContainer}>
                    <Clock size={24} color={colors.primaryBlue} />
                    <Text style={styles.statValue}>{timeTaken}</Text>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    statisticsContainer: {
        width: '100%',
        gap: 16,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 18,
        borderWidth: 2,
        borderColor: colors.lightGrey,
        borderRadius: borderRadius.input,
        backgroundColor: colors.white,
    },
    statItemLast: {
        backgroundColor: colors.white,
    },
    statLabel: {
        ...typography.p4,
        color: colors.textGrey,
        flex: 1,
    },
    statValueContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
    },
    statValue: {
        ...typography.p3Bold,
        color: colors.primaryBlue,
    },
});

export default QuizStatistics;
