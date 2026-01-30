import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { colors, typography } from '../../styles/theme';
import { useNavigation } from '@react-navigation/native';

interface InstructionHeaderProps {
    title: string;
    onBack?: () => void;
}

const InstructionHeader: React.FC<InstructionHeaderProps> = ({ title, onBack }) => {
    const navigation = useNavigation();

    const handleBack = () => {
        if (onBack) onBack();
        else navigation.goBack();
    };

    return (
        <View style={styles.header}>
            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                <ArrowLeft size={24} color={colors.primaryDarkBlue} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{title}</Text>
            <View style={{ width: 24 }} />
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.lightGrey,
        backgroundColor: colors.white,
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        ...typography.h6,
        color: colors.primaryDarkBlue,
    },
});

export default InstructionHeader;
