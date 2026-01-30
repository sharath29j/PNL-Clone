import { useState, useEffect } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

export const useNetworkStatus = () => {
    const [isConnected, setIsConnected] = useState<boolean | null>(true);
    const [isInternetReachable, setIsInternetReachable] = useState<boolean | null>(true);
    const [type, setType] = useState<string | null>(null);

    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
            setIsConnected(state.isConnected);
            setIsInternetReachable(state.isInternetReachable);
            setType(state.type);
        });

        // Initial check
        NetInfo.fetch().then(state => {
            setIsConnected(state.isConnected);
            setIsInternetReachable(state.isInternetReachable);
            setType(state.type);
        });

        return () => {
            unsubscribe();
        };
    }, []);

    const checkConnection = async () => {
        const state = await NetInfo.refresh();
        setIsConnected(state.isConnected);
        setIsInternetReachable(state.isInternetReachable);
        setType(state.type);
        return state;
    };

    return {
        isConnected,
        isInternetReachable,
        type,
        checkConnection // Manual re-check logic
    };
};

export default useNetworkStatus;
