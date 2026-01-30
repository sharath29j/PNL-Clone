import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography } from '../../../styles/theme';
import TimerProgress from './TimerProgress';

interface SurveyHeaderProps {
    title?: string;
    subtitle?: string;
    timeRemaining?: string;
    timeRemainingSeconds?: number;
    totalDurationSeconds?: number;
}

const SurveyHeader: React.FC<SurveyHeaderProps> = ({
    title = 'Questions',
    subtitle = 'ASSESSMENT',
    timeRemaining,
    timeRemainingSeconds = 0,
    totalDurationSeconds = 0,
}) => {
    return (
        <View style={styles.timerSection}>
            {totalDurationSeconds > 0 ? (
                <TimerProgress
                    totalSeconds={totalDurationSeconds}
                    remainingSeconds={timeRemainingSeconds}
                    timeLabel="TIME REMAINING: PART 1"
                />
            ) : (
                <View style={styles.titleContainer}>
                    <Text style={styles.subtitle}>{subtitle}</Text>
                    <Text style={styles.title}>{title}</Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    timerSection: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 12,
        gap: 16,
    },
    titleContainer: {
        gap: 4,
    },
    subtitle: {
        ...typography.s1Regular,
        color: colors.textGrey,
    },
    title: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
    },
});

export default SurveyHeader;
