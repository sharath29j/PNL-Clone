import React from 'react';
import { View, Text, StyleSheet, Modal } from 'react-native';
import { colors, typography, borderRadius } from '../../../styles/theme';
import PrimaryButton from '../../../components/SignUp/PrimaryButton';
import SecondaryButton from '../../../components/SignUp/SecondaryButton';
import ErrorNaughtyCat from '../../../components/common/ErrorNaughtyCat';

interface SubmitSurveyConfirmationModalProps {
    visible: boolean;
    onSubmit: () => void;
    onBack: () => void;
    isSubmitting?: boolean;
}

const SubmitSurveyConfirmationModal: React.FC<SubmitSurveyConfirmationModalProps> = ({
    visible,
    onSubmit,
    onBack,
    isSubmitting = false,
}) => {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onBack}
        >
            <View style={styles.overlay}>
                <View style={styles.modal}>
                    {/* Naughty Cat Illustration */}
                    <View style={styles.illustrationContainer}>
                        <ErrorNaughtyCat width={200} height={120} />
                    </View>

                    {/* Title */}
                    <Text style={styles.title}>Submit Survey?</Text>

                    {/* Description */}
                    <Text style={styles.description}>
                        Once submitted you won't be allowed to edit your submission
                    </Text>

                    {/* Buttons */}
                    <View style={styles.buttonsContainer}>
                        <PrimaryButton
                            label="Submit"
                            onPress={onSubmit}
                            disabled={isSubmitting}
                        />
                        <SecondaryButton
                            label="Back"
                            onPress={onBack}
                            disabled={isSubmitting}
                        />
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modal: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        paddingBottom: 32,
        alignItems: 'center',
        shadowColor: '#092C4C',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    illustrationContainer: {
        marginBottom: 24,
        alignItems: 'center',
    },
    illustration: {
        width: 200,
        height: 120,
    },
    title: {
        ...typography.p2Bold,
        color: colors.primaryDarkBlue,
        marginBottom: 8,
        textAlign: 'center',
    },
    description: {
        ...typography.s1Regular,
        color: colors.textGrey,
        marginBottom: 24,
        textAlign: 'center',
        lineHeight: 18,
    },
    buttonsContainer: {
        width: '100%',
        gap: 12,
    },
});

export default SubmitSurveyConfirmationModal;
