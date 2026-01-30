import React from 'react';
import BaseCard from '../../../components/common/BaseCard';

interface AbortedAssessmentCardProps {
    subtitle?: string; // "TEST" label
    title: string; // "STEM Assessment"
    description?: string; // Description text
    level?: string; // e.g., "Beginner"
    duration?: string; // e.g., "3 hours"
    reattemptDays?: number; // Days until reattempt
    buttonLabel?: string;
    onViewReport: () => void;
    iconUrl?: string | number | React.ComponentType<any>;
}

/**
 * AbortedAssessmentCard Component
 * Displays assessment card when test is aborted/failed
 * Now uses BaseCard for consistency with all other cards
 */
const AbortedAssessmentCard: React.FC<AbortedAssessmentCardProps> = ({
    subtitle,
    title,
    description,
    level,
    duration,
    buttonLabel,
    onViewReport,
    iconUrl,
}) => {
    // Fallback: If iconUrl is missing and title involves Automotive/Engineering, use local asset
    const internalIconUrl = iconUrl || ((title?.toLowerCase().includes('automotive') || title?.toLowerCase().includes('engineering')) ? require('../../../../assets/assesmentLogoSpace.png') : undefined);

    return (
        <BaseCard
            variant="assessment"
            iconUrl={internalIconUrl}
            subtitle={subtitle || 'TEST'}
            title={title || 'STEM Assessment'}
            // Use specific icon if provided, otherwise default to generic assessment logo
            useAssessmentLogo={!internalIconUrl}
            // Buttons logic for Aborted state
            primaryButtonLabel={buttonLabel || 'Locked'}
            onPrimaryButtonPress={undefined} // Disabled button logic handled by BaseCard (if onPress is undefined/null it disables)

            secondaryButtonLabel="View Report"
            onSecondaryButtonPress={onViewReport}
            // Always use top icon position for assessments
            iconPosition="top"
        />
    );
};

export default AbortedAssessmentCard;

