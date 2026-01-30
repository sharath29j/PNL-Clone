import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors, typography, spacing, borderRadius, sizes } from '../../../styles/theme';
import PrimaryButton from '../../../components/SignUp/PrimaryButton';
import CreamCollarLogo from '../../../components/common/CreamCollarLogo';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import SuccessGreenTick from '../../../../assets/successGreenTick.svg';

type ForgotPasswordSuccessScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ForgotPasswordSuccess'>;

const ForgotPasswordSuccessScreen: React.FC = () => {
    const navigation = useNavigation<ForgotPasswordSuccessScreenNavigationProp>();

    const handleGoToLogin = () => {
        navigation.navigate('Login');
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* CC Logo */}
                <View style={styles.logoContainer}>
                    <CreamCollarLogo width={149} height={32} />
                </View>

                {/* Main Card */}
                <View style={styles.cardContainer}>
                    <View style={styles.card}>

                        {/* Success Icon */}
                        <View style={styles.iconContainer}>
                            <SuccessGreenTick width={120} height={120} />
                        </View>

                        {/* Title */}
                        <View style={styles.textContainer}>
                            <Text style={styles.title}>
                                Password reset link sent to your email successfully. Check your inbox.
                            </Text>
                        </View>

                        {/* Button */}
                        <View style={styles.buttonSection}>
                            <PrimaryButton
                                label="Go To Login"
                                onPress={handleGoToLogin}
                            />
                        </View>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.mainBgGrey,
    },
    scrollContent: {
        flexGrow: 1,
        alignItems: 'center',
        paddingTop: 40,
        paddingBottom: 32,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 0,
    },
    cardContainer: {
        width: '100%',
        maxWidth: 328, // Matches other auth cards
        paddingHorizontal: 16,
    },
    card: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        borderRadius: borderRadius.card,
        paddingHorizontal: 16,
        paddingVertical: 32,
        alignItems: 'center',
        marginBottom: 12,
    },
    iconContainer: {
        marginBottom: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    textContainer: {
        marginBottom: 32,
        alignItems: 'center',
        width: '100%',
    },
    title: {
        ...typography.p2Bold,
        fontSize: 16, // Explicitly smaller than h6 (20px) and p2Bold default (18px) as requested "bit less"
        color: colors.primaryDarkBlue,
        textAlign: 'center',
    },
    buttonSection: {
        width: '100%',
    },
});

export default ForgotPasswordSuccessScreen;
