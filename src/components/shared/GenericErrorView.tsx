import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Laptop01 from '../../../assets/Laptop-01.svg';
import { colors, typography } from '../../styles/theme';

interface GenericErrorViewProps {
    title?: string;
    description?: string;
}

const GenericErrorView: React.FC<GenericErrorViewProps> = ({
    title = "Oops! Something went wrong",
    description = "We're experiencing a temporary issue. Please refresh the page or try again shortly.",
}) => {
    return (
        <View style={styles.container}>
            {/* Error Illustration */}
            <View style={styles.illustrationContainer}>
                <Laptop01 width={300} height={220} />
            </View>

            {/* Title */}
            <Text style={styles.title}>{title}</Text>

            {/* Description */}
            <Text style={styles.description}>{description}</Text>
        </View>
    );
};

// Re-using styles from existing component but removing placeholder styles

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
        gap: 16,
    },
    illustrationContainer: {
        marginBottom: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        ...typography.h6,
        color: colors.primaryDarkBlue,
        textAlign: 'center',
    },
    description: {
        ...typography.p4,
        color: colors.textGrey,
        textAlign: 'center',
        lineHeight: 20,
        maxWidth: 320,
    },
});

export default GenericErrorView;
