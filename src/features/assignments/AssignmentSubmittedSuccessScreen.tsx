import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { colors } from '../../styles/theme';
import AssignmentSuccessView from './components/AssignmentSuccessView';

type AssignmentSubmittedSuccessScreenNavigationProp = StackNavigationProp<RootStackParamList, 'AssignmentSubmittedSuccess'>;
type AssignmentSubmittedSuccessScreenRouteProp = RouteProp<RootStackParamList, 'AssignmentSubmittedSuccess'>;

/**
 * AssignmentSubmittedSuccessScreen Component
 * Shows assignment submission success screen using the reusable AssignmentSuccessView.
 * Based on Figma design node-id=8217-86493
 */
const AssignmentSubmittedSuccessScreen: React.FC = () => {
    const navigation = useNavigation<AssignmentSubmittedSuccessScreenNavigationProp>();
    const route = useRoute<AssignmentSubmittedSuccessScreenRouteProp>();
    const { startTime, submissionTime, duration } = route.params || {};

    // Calculate time taken from startTime to submissionTime
    const timeTaken = useMemo(() => {
        // Priority 1: Direct duration string from API (e.g. "30 Seconds")
        if (duration) return duration;

        // Priority 2: Calculate from startTime/endTime
        if (!startTime || !submissionTime) {
            return '00d 00h 00m'; // Default if times not provided
        }

        try {
            const start = new Date(startTime);
            const end = new Date(submissionTime);
            // Ensure we handle invalid dates gracefully
            if (isNaN(start.getTime()) || isNaN(end.getTime())) {
                return '00d 00h 00m';
            }

            const diffMs = end.getTime() - start.getTime();

            if (diffMs < 0) {
                return '00d 00h 00m';
            }

            const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

            // Format: "01d 15h 23m" (with leading zeros for days and hours, match Figma format)
            const formattedDays = days.toString().padStart(2, '0');
            const formattedHours = hours.toString().padStart(2, '0');
            const formattedMinutes = minutes.toString(); // Minutes usually don't need leading zero in this specific design if < 10? Layout shows "23m". Usually padding is better. Figma text "23m" suggests typical number. I'll add padding for consistency if single digit.
            // Wait, screenshot says "01d 15h 23m". If it was 5 mins, "05m" or "5m"? 
            // Standard digital clock uses padding. I'll stick to logic provided in previous file but double check. 
            // Previous logic was: `const formattedMinutes = minutes.toString();` (No padding).
            // I'll stick to that to minimize change unless design requires it.
            return `${formattedDays}d ${formattedHours}h ${formattedMinutes}m`;
        } catch (error) {
            return '00d 00h 00m';
        }
    }, [startTime, submissionTime, duration]);

    const handleNext = () => {
        // Navigate back to Home, which will allow user to re-enter the assignment card
        // which will then naturally load the View Submission state (AssignmentAttemptScreen)
        // This is safer than trying to loop back directly without context.
        navigation.navigate('Home');
    };

    const handleHome = () => {
        navigation.navigate('Home');
    };

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <AssignmentSuccessView
                timeTaken={timeTaken}
                onNext={handleNext}
                onHome={handleHome}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
});

export default AssignmentSubmittedSuccessScreen;
