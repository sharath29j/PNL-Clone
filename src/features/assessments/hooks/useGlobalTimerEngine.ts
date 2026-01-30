import { useState, useEffect, useRef, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';

interface UseGlobalTimerEngineProps {
    totalDuration: number; // Total allowed duration in seconds
    serverStartTime?: number; // Epoch timestamp (ms) when attempt started. If missing, defaults to now (assuming start just happened).
    onTimeout?: () => void;
    isActive?: boolean;
}

export const useGlobalTimerEngine = ({
    totalDuration,
    serverStartTime,
    onTimeout,
    isActive = true
}: UseGlobalTimerEngineProps) => {
    // Determine the absolute target end time
    // If serverStartTime is provided, use it. Otherwise, use Date.now() as the anchor.
    // We use a ref for targetTime so it doesn't trigger re-renders, but we recalculate if props change meaningfully.
    const targetTimeRef = useRef<number>(
        (serverStartTime || Date.now()) + totalDuration * 1000
    );

    const [timeRemaining, setTimeRemaining] = useState(totalDuration); // in seconds
    const appState = useRef(AppState.currentState);
    const timeoutTriggered = useRef(false);

    // Update target if serverStartTime or duration updates (e.g. section change)
    useEffect(() => {
        const start = serverStartTime || Date.now();
        targetTimeRef.current = start + totalDuration * 1000;
        timeoutTriggered.current = false;

        // Immediate update of remaining to prevent stale UI
        const remaining = Math.max(0, Math.ceil((targetTimeRef.current - Date.now()) / 1000));
        setTimeRemaining(remaining);
    }, [totalDuration, serverStartTime]);

    useEffect(() => {
        if (!isActive || totalDuration <= 0) return;

        const tick = () => {
            const now = Date.now();
            const delta = targetTimeRef.current - now;
            const remaining = Math.max(0, Math.ceil(delta / 1000));

            setTimeRemaining(remaining);

            if (remaining <= 0 && !timeoutTriggered.current) {
                timeoutTriggered.current = true;
                if (onTimeout) {
                    onTimeout();
                }
            }
        };

        // Tick immediately
        tick();

        const intervalId = setInterval(tick, 1000);

        // Handle App State (Background/Foreground) - strictly speaking setInterval works in background for short times, 
        // but for long backgrounding, the OS might throttle.
        // However, since we calculate based on `Date.now() - targetTime`, accurate resumption is guaranteed 
        // the moment the app wakes up or the next tick fires.

        const subscription = AppState.addEventListener('change', (nextAppState) => {
            if (
                appState.current.match(/inactive|background/) &&
                nextAppState === 'active'
            ) {
                // Determine immediate state on resume
                tick();
            }
            appState.current = nextAppState;
        });

        return () => {
            clearInterval(intervalId);
            subscription.remove();
        };
    }, [isActive, totalDuration, onTimeout]);

    const formatTime = useCallback((seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;

        if (h > 0) {
            return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
        }
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }, []);

    return {
        timeRemaining,
        formattedTime: formatTime(timeRemaining),
        progress: totalDuration > 0 ? timeRemaining / totalDuration : 0,
        isExpired: timeRemaining <= 0
    };
};
