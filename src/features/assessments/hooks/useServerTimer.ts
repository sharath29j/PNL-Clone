import { useState, useEffect, useRef, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';

interface UseServerTimerProps {
    attemptStartTime?: number; // Timestamp (ms)
    durationSeconds: number;
    onTimeExpire?: () => void;
}

export const useServerTimer = ({ attemptStartTime, durationSeconds, onTimeExpire }: UseServerTimerProps) => {
    const [secondsRemaining, setSecondsRemaining] = useState(durationSeconds);
    const expireCallbackRef = useRef(onTimeExpire);

    // Update ref if callback changes
    useEffect(() => {
        expireCallbackRef.current = onTimeExpire;
    }, [onTimeExpire]);

    useEffect(() => {
        if (!attemptStartTime || durationSeconds <= 0) return;

        const calculateTime = () => {
            const now = Date.now();
            const elapsedSeconds = Math.floor((now - attemptStartTime) / 1000);
            const remaining = Math.max(0, durationSeconds - elapsedSeconds);

            setSecondsRemaining(remaining);

            if (remaining <= 0) {
                if (expireCallbackRef.current) expireCallbackRef.current();
            }
            return remaining;
        };

        // Initial check
        calculateTime();

        const interval = setInterval(() => {
            const rem = calculateTime();
            if (rem <= 0) clearInterval(interval);
        }, 1000);

        return () => clearInterval(interval);
    }, [attemptStartTime, durationSeconds]);

    const formatTime = (totalSeconds: number) => {
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        if (hours > 0) {
            return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    };

    const progress = Math.min(100, Math.max(0, ((durationSeconds - secondsRemaining) / durationSeconds) * 100));

    return {
        secondsRemaining,
        timeFormatted: formatTime(secondsRemaining),
        progress
    };
};
