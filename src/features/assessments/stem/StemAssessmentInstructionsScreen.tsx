import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { useInstructionScreenController } from '../hooks/useInstructionScreenController';
import InstructionScreenLayout from '../components/InstructionScreenLayout';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography } from '../../../styles/theme';
import Header from '../../home/components/Header';

type NavigationProp = StackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, 'StemAssessmentInstructions'>;

const StemAssessmentInstructionsScreen: React.FC = () => {
    const route = useRoute<RouteProps>();
    const navigation = useNavigation<NavigationProp>();

    // Strict guard: Log route params immediately
    useEffect(() => {
    }, [route.params]);

    // Safety guard: Prevent rendering without lessonId
    if (!route.params?.lessonId && !route.params?.moodleCourseId) {

        return (
            <SafeAreaView style={styles.errorContainer} edges={['top', 'bottom']}>
                <Header
                    onProfilePress={() => navigation.navigate('Profile')}
                    onLogoPress={() => navigation.navigate('Home')}
                    useAssessmentLogo={false}
                />
                <View style={styles.errorContent}>
                    <Text style={styles.errorTitle}>Unable to Load Assessment</Text>
                    <Text style={styles.errorMessage}>
                        Missing lesson information. Please return to home and try again.
                    </Text>
                    <Text
                        style={styles.errorLink}
                        onPress={() => {
                            navigation.navigate('Home');
                        }}
                    >
                        Return to Home
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    const controller = useInstructionScreenController({
        lessonId: route.params?.lessonId,
        moodleCourseId: route.params?.moodleCourseId,
        type: 'stem',
        routeParams: route.params
    });

    return (
        <InstructionScreenLayout
            loading={controller.loading}
            error={controller.error}
            data={controller.data}
            starting={controller.starting}
            agreementChecked={controller.agreementChecked}
            setAgreementChecked={controller.setAgreementChecked}
            onStart={controller.handleStart}
        />
    );
};

const styles = StyleSheet.create({
    errorContainer: {
        flex: 1,
        backgroundColor: '#f6f9fc',
    },
    errorContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    errorTitle: {
        ...typography.h5,
        color: colors.primaryDarkBlue,
        marginBottom: 16,
        textAlign: 'center',
    },
    errorMessage: {
        ...typography.p3Regular,
        color: colors.textGrey,
        textAlign: 'center',
        marginBottom: 24,
    },
    errorLink: {
        ...typography.p3Bold,
        color: colors.primaryBlue,
        textDecorationLine: 'underline',
    },
});

export default StemAssessmentInstructionsScreen;


