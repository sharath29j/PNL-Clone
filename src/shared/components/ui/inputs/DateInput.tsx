import React, { useState } from 'react';
import { View, TouchableOpacity, Platform, StyleSheet } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import BaseInput from './BaseInput';
import { DateInputProps } from './types';
import CalendarIcon from '../../common/CalendarIcon';
import { colors } from '../../../../styles/theme';

const DateInput: React.FC<DateInputProps> = ({
    value,
    onChange,
    label,
    placeholder,
    error,
    disabled = false,
    isLoading = false,
    containerStyle,
    ...rest
}) => {
    const [showPicker, setShowPicker] = useState(false);

    const handleDateChange = (event: any, selectedDate?: Date) => {
        if (Platform.OS === 'android') {
            setShowPicker(false);
        }
        if (selectedDate) {
            onChange(selectedDate);
        }
    };

    const handleOpen = () => {
        if (!disabled && !isLoading) {
            setShowPicker(true);
        }
    };

    const formatDate = (date: Date | null): string => {
        if (!date) return '';
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    return (
        <View style={[styles.container, containerStyle]}>
            <TouchableOpacity onPress={handleOpen} activeOpacity={0.8}>
                <View pointerEvents="none">
                    <BaseInput
                        {...rest}
                        value={formatDate(value)}
                        label={label}
                        placeholder={placeholder || label}
                        error={error}
                        editable={false}
                        disabled={disabled}
                        isLoading={isLoading}
                        onChangeText={() => { }}
                        rightIcon={
                            <View style={styles.iconContainer}>
                                <CalendarIcon size={24} />
                            </View>
                        }
                    />
                </View>
            </TouchableOpacity>

            {showPicker && (
                <DateTimePicker
                    value={value || new Date()}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleDateChange}
                    maximumDate={new Date()} // Optional: usually DOB is past
                />
            )}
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
});

export default DateInput;
