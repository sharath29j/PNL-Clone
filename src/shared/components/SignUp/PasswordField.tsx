import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import TextInputField from './TextInputField';
import EyeIcon from '../common/EyeIcon';
import EyeOffIcon from '../common/EyeOffIcon';
import { colors } from '../../../../styles/theme';

interface PasswordFieldProps {
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
    error?: string;
    disabled?: boolean;
}

const PasswordField: React.FC<PasswordFieldProps> = ({
    value,
    onChangeText,
    placeholder = "Password",
    error,
    disabled = false
}) => {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    return (
        <TextInputField
            placeholder={placeholder}
            value={value}
            onChangeText={onChangeText}
            error={error}
            disabled={disabled}
            secureTextEntry={!isPasswordVisible}
            autoCapitalize="none"
            autoCorrect={false}
            rightIcon={
                <TouchableOpacity
                    onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                    style={styles.iconButton}
                    activeOpacity={0.7}
                >
                    {isPasswordVisible ? (
                        <EyeOffIcon size={24} color={colors.textGrey} />
                    ) : (
                        <EyeIcon size={24} color={colors.textGrey} />
                    )}
                </TouchableOpacity>
            }
        />
    );
};

const styles = StyleSheet.create({
    iconButton: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 4,
    }
});

export default PasswordField;
