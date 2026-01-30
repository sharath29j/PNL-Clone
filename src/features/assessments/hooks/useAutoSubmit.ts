import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';

interface UseAutoSubmitProps {
    submitFunction: () => void | Promise<void>;
    isEnabled: boolean;
    attemptId?: string;
}

export const useAutoSubmit = ({ submitFunction, isEnabled, attemptId }: UseAutoSubmitProps) => {
    const appState = useRef(AppState.currentState);
    const submitRef = useRef(submitFunction);

    useEffect(() => {
        submitRef.current = submitFunction;
    }, [submitFunction]);

    useEffect(() => {
        if (!isEnabled || !attemptId) return;

        // 1. App State (Background/Inactive)
        const handleAppStateChange = (nextAppState: AppStateStatus) => {
            if (
                appState.current.match(/inactive|background/) &&
                nextAppState === 'active'
            ) {
                // Return to foreground
            } else if (
                appState.current === 'active' &&
                nextAppState.match(/inactive|background/)
            ) {
                submitRef.current();
            }
            appState.current = nextAppState;
        };

        const appStateSub = AppState.addEventListener('change', handleAppStateChange);

        return () => {
            appStateSub.remove();
        };
    }, [isEnabled, attemptId]);

    // 2. Navigation & Unmount
    // We need access to navigation object. Assuming the component using this hook provides it or we use useNavigation.
    // However, hooks rules prevent conditional useNavigation. We'll rely on the caller to handle navigation events usually, 
    // but strictly, we should try to capture unmount.

    useEffect(() => {
        return () => {
            // On unmount if still enabled (and not just disabled by successful submit)
            // We try to submit. Note: Async calls on unmount are flaky in RN but better than nothing.
            if (isEnabled) {
                submitRef.current();
            }
        };
    }, [isEnabled]); // Dependency on isEnabled is tricky; if isEnabled becomes false (submitted), we don't want to submit again.

    // Note: 'beforeRemove' must be implemented in the screen component itself usually 
    // because blocking navigation requires navigation.dispatch access, 
    // but we can try to fire submit here.
};
