import { useState, useEffect, useRef, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';

interface UseUnifiedTimerProps {
    attemptStartTime: number; // Timestamp (ms) when attempt started (from Backend)
    durationSeconds: number; // Total duration in seconds (from Backend)
    onTimeExpire?: () => void;
}

export const useUnifiedTimer = ({
    attemptStartTime,
    durationSeconds,
    onTimeExpire
}: UseUnifiedTimerProps) => {
    // Derived state, updated frequently
    const [secondsRemaining, setSecondsRemaining] = useState(durationSeconds);

    // Persist callback
    const onExpireRef = useRef(onTimeExpire);
    useEffect(() => {
        onExpireRef.current = onTimeExpire;
    }, [onTimeExpire]);

    const hasExpiredRef = useRef(false);

    const calculateRemaining = useCallback(() => {
        const now = Date.now();
        // Calculate elapsed time strictly from backend start time
        // remaining = duration - (now - startedAt)
        const elapsedSinceStartMs = now - attemptStartTime;
        const elapsedSeconds = Math.floor(elapsedSinceStartMs / 1000);

        const remaining = Math.max(0, durationSeconds - elapsedSeconds);
        return remaining;
    }, [attemptStartTime, durationSeconds]);

    // Timer Interval
    useEffect(() => {
        if (!attemptStartTime || durationSeconds <= 0) {
            setSecondsRemaining(0);
            return;
        }

        // Initial sync
        const initialRem = calculateRemaining();
        setSecondsRemaining(initialRem);

        if (initialRem <= 0 && !hasExpiredRef.current) {
            hasExpiredRef.current = true;
            if (onExpireRef.current) onExpireRef.current();
            return;
        }

        const interval = setInterval(() => {
            const rem = calculateRemaining();
            setSecondsRemaining(rem);

            // Auto Termination
            if (rem <= 0 && !hasExpiredRef.current) {
                hasExpiredRef.current = true;
                clearInterval(interval);
                if (onExpireRef.current) onExpireRef.current();
            }
        }, 1000); // Tick every second for UI updates

        return () => clearInterval(interval);
    }, [attemptStartTime, durationSeconds, calculateRemaining]);

    // Auto-Sync on App State Change (Background/Foreground)
    // Although the interval/calc logic inherently handles "drift" because it recalculates 
    // from fixed `attemptStartTime` every tick, strictly resizing on resume ensures immediate update.
    useEffect(() => {
        const handleAppStateChange = (nextAppState: AppStateStatus) => {
            if (nextAppState === 'active') {
                const rem = calculateRemaining();
                setSecondsRemaining(rem);
            }
        };

        const sub = AppState.addEventListener('change', handleAppStateChange);
        return () => sub.remove();
    }, [calculateRemaining]);

    // Formatting
    const formatTime = (totalSeconds: number) => {
        if (totalSeconds < 0) totalSeconds = 0;
        const h = Math.floor(totalSeconds / 3600);
        const m = Math.floor((totalSeconds % 3600) / 60);
        const s = totalSeconds % 60;

        // Format: HH:MM:SS or MM:SS depending on duration
        if (h > 0) {
            return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
        }
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    return {
        secondsRemaining,
        totalSeconds: durationSeconds,
        timeFormatted: formatTime(secondsRemaining),
        progress: durationSeconds > 0 ? (secondsRemaining / durationSeconds) : 0
    };
};
