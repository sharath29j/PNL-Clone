import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TriangleAlert } from 'lucide-react-native';
import { colors, typography, borderRadius } from '../../../styles/theme';
import BottomSlideModal from '../../../components/shared/BottomSlideModal';
import PrimaryButton from '../../../components/SignUp/PrimaryButton';
import DeadlineExceededSvg from '../../../../assets/Check IconDeadlineExceeded.svg';

/**
 * DeadlineExceededModal Component
 *
 * A reusable modal shown when assignment deadline has been exceeded.
 * Matches Figma design: node 7875-70876
 * Logic: Backend-driven only.
 */
export interface DeadlineExceededModalProps {
    visible: boolean;
    onOkay: () => void;
}

const DeadlineExceededModal: React.FC<DeadlineExceededModalProps> = ({
    visible,
    onOkay,
}) => {
    return (
        <BottomSlideModal
            visible={visible}
            onClose={onOkay}
            dismissible={false} // Force user to click Okay? Or allow dismiss. "onOkay" suggests required action.
        // Let's assume dismissible is fine or default.
        >
            <View style={styles.contentInner}>
                {/* Illustration - Toilet Paper Roll Icon */}
                <View style={styles.illustrationContainer}>
                    <DeadlineExceededSvg width={120} height={120} />
                </View>

                {/* Title */}
                <Text style={styles.title}>Deadline Exceeded</Text>

                {/* Warning Box */}
                <View style={styles.warningContainer}>
                    <View style={styles.warningIconWrapper}>
                        <TriangleAlert size={24} color={colors.error || '#DC2626'} />
                    </View>
                    <Text style={styles.warningText}>
                        The assignment deadline has been exceeded. You will not be able to submit the assignment anymore but, you can proceed to the next action item
                    </Text>
                </View>

                {/* Action Button */}
                <View style={styles.buttonContainer}>
                    <PrimaryButton
                        label="Okay"
                        onPress={onOkay}
                    />
                </View>
            </View>
        </BottomSlideModal>
    );
};

const styles = StyleSheet.create({
    contentInner: {
        width: '100%',
        alignItems: 'center',
        gap: 24,
    },
    illustrationContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    title: {
        ...typography.h5,
        color: colors.primaryDarkBlue,
        textAlign: 'center',
        fontSize: 20,
        fontWeight: '700',
    },
    warningContainer: {
        flexDirection: 'row',
        backgroundColor: '#FEF2F2', // Light Red
        borderColor: '#FECACA',    // Red Border
        borderWidth: 1,
        borderRadius: 8,
        padding: 16,
        gap: 12,
        width: '100%',
    },
    warningIconWrapper: {
        paddingTop: 2,
    },
    warningText: {
        ...typography.p4,
        color: '#DC2626', // Red Text
        flex: 1,
        lineHeight: 20,
        fontSize: 14,
    },
    buttonContainer: {
        width: '100%',
        marginTop: 8,
    },
});

export default DeadlineExceededModal;

