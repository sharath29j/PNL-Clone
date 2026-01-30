import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, FlatList, TouchableWithoutFeedback } from 'react-native';
import BaseInput from './BaseInput';
import { PhoneInputProps } from './types';
import { colors, typography } from '../../../../styles/theme';
import DownwardArrow from '../../common/DownwardArrow';
import LoaderIcon from '../../common/LoaderIcon';
import GreenTick from '../../common/GreenTick';

const countries = [
    { code: '+91', flag: '🇮🇳', country: 'India' },
    { code: '+1', flag: '🇺🇸', country: 'USA' },
    { code: '+44', flag: '🇬🇧', country: 'UK' },
    { code: '+61', flag: '🇦🇺', country: 'Australia' },
    { code: '+971', flag: '🇦🇪', country: 'UAE' },
];

const PhoneInput: React.FC<PhoneInputProps> = ({
    countryCode = '+91',
    onCountryCodeChange,
    onVerify,
    isVerified,
    isVerifying,
    value,
    onChangeText,
    ...props
}) => {
    const [pickerVisible, setPickerVisible] = useState(false);

    const handleSelectCountry = (code: string) => {
        if (onCountryCodeChange) {
            onCountryCodeChange(code);
        }
        setPickerVisible(false);
    };

    const renderCountryButton = () => (
        <TouchableOpacity
            onPress={() => setPickerVisible(true)}
            style={styles.countryButton}
        >
            <Text style={styles.countryCodeText}>{countryCode}</Text>
            <DownwardArrow size={16} style={{ marginLeft: 4 }} />
            <View style={styles.separator} />
        </TouchableOpacity>
    );

    const renderVerifyAction = () => {
        if (isVerifying) {
            return <LoaderIcon size={20} color={colors.primaryBlue} />;
        }
        if (isVerified) {
            return <GreenTick size={20} />;
        }
        if (onVerify && value && value.length >= 10) {
            return (
                <TouchableOpacity onPress={onVerify}>
                    <Text style={styles.verifyText}>Verify</Text>
                </TouchableOpacity>
            );
        }
        return null; // Empty if not verifiable yet
    };

    return (
        <View style={styles.container}>
            <BaseInput
                required={true}
                maxLength={10}
                {...props}
                value={value}
                onChangeText={(text) => {
                    const numericText = text.replace(/[^0-9]/g, '');
                    if (numericText.length <= 10 && onChangeText) {
                        onChangeText(numericText);
                    }
                }}
                keyboardType="phone-pad"
                leftIcon={renderCountryButton()}
                rightIcon={renderVerifyAction()}
            />

            <Modal
                visible={pickerVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setPickerVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setPickerVisible(false)}>
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <Text style={styles.modalTitle}>Select Country Code</Text>
                            <FlatList
                                data={countries}
                                keyExtractor={(item) => item.code}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={styles.countryItem}
                                        onPress={() => handleSelectCountry(item.code)}
                                    >
                                        <Text style={styles.flag}>{item.flag}</Text>
                                        <Text style={styles.countryName}>{item.country}</Text>
                                        <Text style={styles.countryCode}>{item.code}</Text>
                                    </TouchableOpacity>
                                )}
                            />
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
    },
    countryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 8,
    },
    countryCodeText: {
        ...typography.p4,
        color: colors.textGrey,
    },
    separator: {
        width: 1,
        height: 20,
        backgroundColor: colors.lightGrey,
        marginLeft: 8,
    },
    verifyText: {
        ...typography.s2SemiBold,
        color: colors.primaryBlue,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 16,
        maxHeight: '50%',
    },
    modalTitle: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
        marginBottom: 16,
        textAlign: 'center',
    },
    countryItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.lightGrey,
    },
    flag: {
        fontSize: 20,
        marginRight: 12,
    },
    countryName: {
        ...typography.p4,
        color: colors.textGrey,
        flex: 1,
    },
    countryCode: {
        ...typography.p4SemiBold,
        color: colors.primaryDarkBlue,
    },
});

export default PhoneInput;
