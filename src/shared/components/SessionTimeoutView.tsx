import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography } from '../../styles/theme';
import PrimaryButton from '../../components/SignUp/PrimaryButton';
import ErrorLampRobot from '../../../assets/Error Lamp Robot.svg';

interface SessionTimeoutViewProps {
    onLogin: () => void;
}

const SessionTimeoutView: React.FC<SessionTimeoutViewProps> = ({ onLogin }) => {
    return (
        <View style={styles.container}>
            {/* Illustration */}
            <View style={styles.illustrationContainer}>
                <ErrorLampRobot width={200} height={200} />
            </View>

            {/* Content */}
            <View style={styles.textContainer}>
                <Text style={styles.title}>Session Timed Out</Text>
                <Text style={styles.description}>
                    For your security, your session has expired. Please log in again to continue.
                </Text>
            </View>

            {/* Action */}
            <View style={styles.buttonContainer}>
                <PrimaryButton
                    label="Log In"
                    onPress={onLogin}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        gap: 24,
        width: '100%',
    },
    illustrationContainer: {
        marginTop: 16,
        marginBottom: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    textContainer: {
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 16,
    },
    title: {
        ...typography.p2Bold,
        color: colors.primaryDarkBlue,
        textAlign: 'center',
    },
    description: {
        ...typography.p4,
        color: colors.textGrey,
        textAlign: 'center',
        lineHeight: 20,
    },
    buttonContainer: {
        width: '100%',
        marginTop: 8,
    }
});

export default SessionTimeoutView;
