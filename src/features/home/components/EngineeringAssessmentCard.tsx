import React from 'react';
import BaseCard, { CardVariant } from '../../../components/common/BaseCard';

interface EngineeringAssessmentCardProps {
    subtitle?: string; // "TEST" label
    title: string; // "Engineering Systems Assessment"
    description: string;
    level?: string; // "Beginner"
    duration?: string; // "3 hours"
    buttonLabel?: string; // "Test Details"
    onButtonPress?: () => void;
    iconUrl?: string | number | React.ComponentType<any>;
}

/**
 * EngineeringAssessmentCard - Wrapper around BaseCard for assessment cards
 * Maintains existing API while using unified BaseCard component
 */
const EngineeringAssessmentCard: React.FC<EngineeringAssessmentCardProps> = ({
    subtitle = 'TEST',
    title = '',
    description = '',
    level = 'Beginner',
    duration = '3 hours',
    buttonLabel = 'Start Assessment',
    onButtonPress,
    iconUrl,
}) => {
    // Ensure component always renders with valid data
    const displayTitle = title || 'Assessment';
    const displayDescription = description || 'This engineering assessment tests your understanding of core concepts.';

    // Fallback: If iconUrl is missing and title involves Automotive/Engineering, use local asset
    const internalIconUrl = iconUrl || ((title?.toLowerCase().includes('automotive') || title?.toLowerCase().includes('engineering')) ? require('../../../../assets/assesmentLogoSpace.png') : undefined);

    return (
        <BaseCard
            variant="assessment"
            iconUrl={internalIconUrl}
            subtitle={subtitle}
            title={displayTitle}
            description={displayDescription}
            level={level}
            duration={duration}
            primaryButtonLabel={buttonLabel}
            onPrimaryButtonPress={onButtonPress}
            // Use specific icon if provided, otherwise default to generic assessment logo
            useAssessmentLogo={!internalIconUrl}
            // Always use top icon position for assessments
            iconPosition="top"
        />
    );
};

export default EngineeringAssessmentCard;
