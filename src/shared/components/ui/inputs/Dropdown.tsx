import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    FlatList,
    SafeAreaView,
    TouchableWithoutFeedback
} from 'react-native';
import BaseInput from './BaseInput';
import { DropdownProps } from './types';
import DownwardArrow from '../../common/DownwardArrow';
import { colors, typography, spacing } from '../../../../styles/theme';

const Dropdown: React.FC<DropdownProps> = ({
    label,
    value,
    options,
    onSelect,
    placeholder,
    error,
    disabled = false,
    isLoading = false,
    containerStyle
}) => {
    const [visible, setVisible] = useState(false);

    const selectedOption = options.find((opt) => opt.value === value);
    const displayValue = selectedOption ? selectedOption.label : '';

    const handleOpen = () => {
        if (!disabled && !isLoading) {
            setVisible(true);
        }
    };

    const handleSelect = (val: string) => {
        onSelect(val);
        setVisible(false);
    };

    return (
        <View style={[styles.container, containerStyle]}>
            <TouchableOpacity onPress={handleOpen} activeOpacity={0.8}>
                <View pointerEvents="none">
                    <BaseInput
                        value={displayValue}
                        label={label}
                        placeholder={placeholder || label}
                        error={error}
                        editable={false} // Make input readonly
                        disabled={disabled}
                        isLoading={isLoading}
                        onChangeText={() => { }} // No-op
                        rightIcon={
                            <View style={styles.iconContainer}>
                                <DownwardArrow size={24} />
                            </View>
                        }
                    />
                </View>
            </TouchableOpacity>

            <Modal
                visible={visible}
                transparent
                animationType="fade"
                onRequestClose={() => setVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setVisible(false)}>
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <Text style={styles.modalTitle}>{label || 'Select Option'}</Text>
                            <FlatList
                                data={options}
                                keyExtractor={(item) => item.value}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={[
                                            styles.optionItem,
                                            item.value === value && styles.optionSelected
                                        ]}
                                        onPress={() => handleSelect(item.value)}
                                    >
                                        <Text
                                            style={[
                                                styles.optionText,
                                                item.value === value && styles.optionTextSelected
                                            ]}
                                        >
                                            {item.label}
                                        </Text>
                                    </TouchableOpacity>
                                )}
                                style={styles.list}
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
    iconContainer: {
        marginLeft: 8,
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
        maxHeight: '50%',
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    modalTitle: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
        marginBottom: 16,
        textAlign: 'center',
    },
    list: {
        width: '100%',
    },
    optionItem: {
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.lightGrey,
    },
    optionSelected: {
        backgroundColor: colors.highlightBlue,
        borderRadius: 8,
        paddingHorizontal: 8,
        borderBottomWidth: 0,
    },
    optionText: {
        ...typography.p4,
        color: colors.textGrey,
    },
    optionTextSelected: {
        color: colors.primaryBlue,
        fontWeight: '600',
    },
});

export default Dropdown;
