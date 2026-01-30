import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography } from '../../styles/theme';
import ErrorTV404 from '../../../../assets/Error TV 404.svg';

interface NoConnectionViewProps {
    title?: string;
    description?: string;
}

const NoConnectionView: React.FC<NoConnectionViewProps> = ({
    title = "Oops! It seems you've lost connection.",
    description = "It looks like something went wrong, and we can't connect right now. Please check your network and try again.",
}) => {
    return (
        <View style={styles.container}>
            {/* Error Illustration */}
            <View style={styles.illustrationContainer}>
                <ErrorTV404 width={280} height={280} />
            </View>

            {/* Title */}
            <Text style={styles.title}>{title}</Text>

            {/* Description */}
            <Text style={styles.description}>{description}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
        gap: 24,
    },
    illustrationContainer: {
        marginBottom: 16,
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

export default NoConnectionView;
