import React, { useEffect, useState } from 'react';
import { DeviceEventEmitter } from 'react-native';
import { useNavigation, CommonActions } from '@react-navigation/native';
import BottomSlideModal from './BottomSlideModal';
import SessionTimeoutView from './SessionTimeoutView';
import Storage from '../../utils/storage';

const EVENT_SESSION_EXPIRED = 'SESSION_EXPIRED_EVENT';

export const sessionManager = {
    triggerSessionExpired: () => {
        DeviceEventEmitter.emit(EVENT_SESSION_EXPIRED);
    }
};

/**
 * Global component to handle session timeout modal
 * Should be placed at the root of the app (in AppNavigator or similar)
 */
const SessionTimeoutManager: React.FC = () => {
    const [visible, setVisible] = useState(false);
    const navigation = useNavigation();

    useEffect(() => {
        const subscription = DeviceEventEmitter.addListener(EVENT_SESSION_EXPIRED, () => {
            setVisible(true);
        });

        return () => {
            subscription.remove();
        };
    }, []);

    const handleLogin = async () => {
        setVisible(false);
        // Clear all auth data
        await Storage.clear();

        // Reset navigation to Login
        navigation.dispatch(
            CommonActions.reset({
                index: 0,
                routes: [{ name: 'Login' }],
            })
        );
    };

    if (!visible) return null;

    return (
        <BottomSlideModal
            visible={visible}
            onClose={() => { }} // Non-dismissible by tap background
            dismissible={false}
        >
            <SessionTimeoutView onLogin={handleLogin} />
        </BottomSlideModal>
    );
};

export default SessionTimeoutManager;
