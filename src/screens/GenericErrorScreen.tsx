import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../styles/theme';
import Header from '../features/home/components/Header';
import GenericErrorView from '../components/shared/GenericErrorView';
import PrimaryButton from '../components/SignUp/PrimaryButton';

const GenericErrorScreen: React.FC = () => {
    const navigation = useNavigation<any>();

    const handleGoHome = () => {
        // Reset navigation to Home to clear potentially corrupted stack state
        navigation.reset({
            index: 0,
            routes: [{ name: 'Home' }],
        });
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <Header onProfilePress={() => { }} />

            {/* Content */}
            <View style={styles.content}>
                <GenericErrorView />
            </View>

            {/* Footer with Home Button */}
            <View style={styles.footer}>
                <PrimaryButton
                    label="Go to homepage"
                    onPress={handleGoHome}
                />
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.mainBgGrey,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    footer: {
        paddingHorizontal: 16,
        paddingBottom: 24,
    },
});

export default GenericErrorScreen;
