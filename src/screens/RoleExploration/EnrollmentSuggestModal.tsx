import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { colors, typography } from '../../styles/theme';
import WavyBuddiesSvg from '../../../assets/Wavy Buddies Out of Stock.svg';
import CloseIcon from '../../../assets/x.svg';

interface EnrollmentSuggestModalProps {
    visible: boolean;
    onClose: () => void;
    onExplore: () => void;
    onEnroll: () => void;
}

const { width } = Dimensions.get('window');

const EnrollmentSuggestModal: React.FC<EnrollmentSuggestModalProps> = ({
    visible,
    onClose,
    onExplore,
    onEnroll
}) => {
    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="slide"
            onRequestClose={onClose}
        >
            <TouchableOpacity
                style={styles.overlay}
                activeOpacity={1}
                onPress={onClose}
            >
                <View style={styles.modalContainer}>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        {CloseIcon ? <CloseIcon width={24} height={24} fill={colors.textGrey} /> : <Text style={styles.closeFallback}>✕</Text>}
                    </TouchableOpacity>

                    <View style={styles.illustrationContainer}>
                        {WavyBuddiesSvg ? (
                            <WavyBuddiesSvg width={130} height={101} />
                        ) : (
                            <View style={styles.illustrationPlaceholder} />
                        )}
                    </View>

                    <View style={styles.textContainer}>
                        <Text style={styles.title}>Explore Learning Journey First?</Text>
                        <Text style={styles.description}>
                            We suggest exploring the Learning Journey before enrolling to ensure the best fit for goals.
                        </Text>
                    </View>

                    <View style={styles.footer}>
                        <TouchableOpacity
                            style={[styles.button, styles.primaryButton]}
                            onPress={onExplore}
                        >
                            <Text style={styles.primaryButtonText}>Explore Learning Journey</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.button, styles.secondaryButton]}
                            onPress={onEnroll}
                        >
                            <Text style={styles.secondaryButtonText}>Enroll now</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableOpacity>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 33, 61, 0.4)',
        justifyContent: 'flex-end',
    },
    modalContainer: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
        paddingHorizontal: 16,
        paddingTop: 24,
        paddingBottom: 24,
        width: width,
        alignItems: 'center',
        shadowColor: '#092C4C',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.08,
        shadowRadius: 40,
        elevation: 8,
    },
    closeButton: {
        position: 'absolute',
        top: 12,
        right: 16,
        padding: 4,
        zIndex: 10,
    },
    closeFallback: {
        fontSize: 20,
        color: colors.textGrey,
    },
    illustrationContainer: {
        width: 130,
        height: 101,
        marginBottom: 26,
        alignItems: 'center',
        justifyContent: 'center',
    },
    illustrationPlaceholder: {
        width: 130,
        height: 101,
        backgroundColor: colors.lightGrey,
        borderRadius: 8,
    },
    textContainer: {
        alignItems: 'center',
        width: '100%',
        marginBottom: 26,
    },
    title: {
        ...typography.p2Bold,
        color: colors.primaryDarkBlue,
        textAlign: 'center',
        fontSize: 18,
        lineHeight: 25,
        marginBottom: 4,
    },
    description: {
        ...typography.p4,
        color: colors.textGrey,
        textAlign: 'center',
        lineHeight: 20,
        paddingHorizontal: 10,
    },
    footer: {
        width: '100%',
        gap: 10,
    },
    button: {
        width: '100%',
        height: 44,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    primaryButton: {
        backgroundColor: colors.primaryBlue,
    },
    secondaryButton: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.primaryBlue,
    },
    primaryButtonText: {
        ...typography.p4SemiBold,
        color: colors.white,
    },
    secondaryButtonText: {
        ...typography.p4SemiBold,
        color: colors.primaryBlue,
    },
});

export default EnrollmentSuggestModal;
