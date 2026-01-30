import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../styles/theme';
import Header from '../features/home/components/Header';
import NoConnectionView from '../components/shared/NoConnectionView';
import PrimaryButton from '../components/SignUp/PrimaryButton';

import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { ToastAndroid, Platform, Alert } from 'react-native';

const NoConnectionScreen: React.FC = () => {
    const navigation = useNavigation<any>();
    const { checkConnection, isConnected, isInternetReachable } = useNetworkStatus();
    const [isChecking, setIsChecking] = React.useState(false);

    // Auto-resume when connection is restored
    React.useEffect(() => {
        if (isConnected && isInternetReachable) {
            if (navigation.canGoBack()) {
                navigation.goBack();
            } else {
                navigation.navigate('Home');
            }
        }
    }, [isConnected, isInternetReachable]);

    const handleRetry = async () => {
        setIsChecking(true);
        const state = await checkConnection();
        setIsChecking(false);

        if (state.isConnected && state.isInternetReachable) {
            // Check network and navigate back
            if (navigation.canGoBack()) {
                navigation.goBack();
            } else {
                navigation.navigate('Home');
            }
        } else {
            const msg = "Still no connection. Please check your settings.";
            if (Platform.OS === 'android') {
                ToastAndroid.show(msg, ToastAndroid.SHORT);
            } else {
                Alert.alert("Connection Error", msg);
            }
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <Header onProfilePress={() => { }} />

            {/* Content */}
            <View style={styles.content}>
                <NoConnectionView />
            </View>

            {/* Footer with Retry Button */}
            <View style={styles.footer}>
                <PrimaryButton
                    label="Reload Page"
                    onPress={handleRetry}
                    isLoading={isChecking}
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

export default NoConnectionScreen;
