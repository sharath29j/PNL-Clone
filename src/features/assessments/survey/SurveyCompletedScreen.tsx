import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors, typography } from '../../../styles/theme';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import PrimaryButton from '../../../components/SignUp/PrimaryButton';
import SuccessGreenTick from '../../../components/common/SuccessGreenTick';

type NavigationProp = StackNavigationProp<RootStackParamList>;

const SurveyCompletedScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();

    const handleViewInsights = () => {
        // TODO: Navigate to insights/roles screen
        navigation.navigate('Home');
    };

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <View style={styles.content}>
                {/* Success Tick Icon with Stars */}
                <View style={styles.iconContainer}>
                    <SuccessGreenTick width={222} height={160} />
                </View>

                {/* Title and Description */}
                <View style={styles.textContainer}>
                    <Text style={styles.title}>Survey Completed</Text>
                    <Text style={styles.description}>
                        We are now ready to recommend the role that suits you the best
                    </Text>
                </View>
            </View>

            {/* Bottom Button */}
            <View style={styles.bottomWidget}>
                <PrimaryButton
                    label="View Insights And Roles"
                    onPress={handleViewInsights}
                />
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    iconContainer: {
        marginBottom: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },
    textContainer: {
        alignItems: 'center',
        gap: 4,
        width: '100%',
        maxWidth: 328,
    },
    title: {
        ...typography.h6,
        fontSize: 20,
        fontWeight: '700',
        lineHeight: 24,
        color: colors.primaryDarkBlue,
        textAlign: 'center',
        marginBottom: 4,
    },
    description: {
        ...typography.p4,
        fontSize: 14,
        fontWeight: '400',
        lineHeight: 20,
        color: colors.textGrey,
        textAlign: 'center',
    },
    bottomWidget: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: colors.lightGrey,
        backgroundColor: colors.white,
    },
});

export default SurveyCompletedScreen;
