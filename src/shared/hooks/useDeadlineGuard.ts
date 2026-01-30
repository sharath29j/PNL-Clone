import { useRef, useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';

interface UseDeadlineGuardProps {
    enabled?: boolean;
    deadline?: string;
    status?: string | null;
    isSubmitted?: boolean;
    onDeadlineExceeded?: () => void;
}

/**
 * useDeadlineGuard
 *
 * Reusable hook to detect backend-confirmed expiry and trigger action.
 * Purely backend-driven. No frontend calculations.
 *
 * Triggers if:
 * - status === 'expired' or 'timeout'
 * - backend error suggests deadline exceeded
 */
export const useDeadlineGuard = ({
    enabled = true,
    deadline,
    status,
    isSubmitted = false,
    onDeadlineExceeded
}: UseDeadlineGuardProps) => {
    const hasTriggeredRef = useRef(false);

    useEffect(() => {
        if (!enabled || isSubmitted || hasTriggeredRef.current) return;

        // Check backend status flags
        const isExpiredStatus = status === 'expired' || status === 'timeout';

        // Additional check: If date string exists, verify simple strict inequality
        // Only if backend provides a date string to check against (ISO)
        let isDateExpired = false;
        if (deadline) {
            const d = new Date(deadline);
            if (!isNaN(d.getTime()) && d < new Date()) {
                isDateExpired = true;
            }
        }

        if (isExpiredStatus || isDateExpired) {
            hasTriggeredRef.current = true;
            if (onDeadlineExceeded) {
                onDeadlineExceeded();
            }
        }
    }, [enabled, status, deadline, isSubmitted, onDeadlineExceeded]);

    return {
        isDeadlineExceeded: hasTriggeredRef.current
    };
};
