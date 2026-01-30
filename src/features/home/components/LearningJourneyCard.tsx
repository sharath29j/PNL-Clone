import React from 'react';
import BaseCard, { CardVariant } from '../../../components/common/BaseCard';

export interface LearningJourneyCardProps {
    type: 'completed' | 'inProgress' | 'comingSoon';
    iconUrl?: string | number; // Can be URI string or require() result (number)
    subtitle: string; // e.g., "COURSE"
    title: string;
    description: string;
    level?: string; // e.g., "Beginner"
    duration?: string; // e.g., "3 hours"
    contentType?: string; // Content type from API (deprecated - use subtitle)
    lockedOrUnlocked?: string; // "locked" or "unlocked" status from API
    retakeDays?: number | null; // Number of days until reattempt
    retakeExact?: string | null; // Exact retake time
    // For in-progress courses
    progressPercentage?: number; // 0-100
    completedModules?: number;
    totalModules?: number;
    // Button handlers
    onPrimaryButtonPress?: () => void;
    onSecondaryButtonPress?: () => void;
    primaryButtonLabel?: string; // e.g., "Resume Learning" or "Course Details"
    secondaryButtonLabel?: string; // e.g., "Course Details"
}

/**
 * LearningJourneyCard
 * Wrapper around BaseCard for course cards (Active, Completed, Coming Soon).
 * Refactored to use BaseCard for "minimal code, max output" as requested.
 */
const LearningJourneyCard: React.FC<LearningJourneyCardProps> = ({
    type,
    iconUrl,
    subtitle,
    title,
    description,
    level,
    duration,
    contentType,
    lockedOrUnlocked,
    progressPercentage,
    completedModules,
    totalModules,
    onPrimaryButtonPress,
    onSecondaryButtonPress,
    primaryButtonLabel,
    secondaryButtonLabel = 'Course Details',
}) => {
    // Map legacy type to BaseCard variant
    let variant: CardVariant = 'active';


    // Fallback: If iconUrl is missing and title involves Automotive/Engineering, use local asset
    const internalIconUrl = iconUrl || ((title?.toLowerCase().includes('automotive') || title?.toLowerCase().includes('engineering')) ? require('../../../../assets/assesmentLogoSpace.png') : undefined);

    // BaseCard variants mapping
    if (type === 'completed') variant = 'completed';
    else if (type === 'comingSoon') variant = 'comingSoon';
    else if (type === 'inProgress') variant = 'active';

    // Handle special subtitle logic for assessment logos
    const useAssessmentLogo =
        subtitle === 'ASSESSMENT' ||
        subtitle === 'TEST' ||
        subtitle === 'ASSESSMENT CLEARED';

    // Use contentType as subtitle if provided and subtitle is generic
    const displaySubtitle = contentType ? contentType.toUpperCase() : subtitle;

    // Handle coming soon tag
    const tagText = type === 'comingSoon' ? 'COMING SOON' : undefined;

    // Determine progress unit label
    const isSurveyOrAssessment =
        subtitle?.includes('SURVEY') ||
        title?.toLowerCase().includes('survey') ||
        subtitle?.includes('ASSESSMENT') ||
        subtitle?.includes('TEST');

    const progressUnitLabel = isSurveyOrAssessment ? 'Questions' : 'Modules';

    return (
        <BaseCard
            variant={variant}
            iconUrl={internalIconUrl}
            useAssessmentLogo={useAssessmentLogo}
            subtitle={displaySubtitle}
            title={title}
            description={description}
            level={level}
            duration={duration}
            progressPercentage={progressPercentage}
            completedModules={completedModules}
            totalModules={totalModules}
            progressUnitLabel={progressUnitLabel}
            tagText={tagText}
            primaryButtonLabel={primaryButtonLabel}
            secondaryButtonLabel={secondaryButtonLabel}
            onPrimaryButtonPress={onPrimaryButtonPress}
            onSecondaryButtonPress={onSecondaryButtonPress}
            // Always use top icon position to match Stem Assessment design ("Assessment Space")
            iconPosition="top"
        />
    );
};

export default LearningJourneyCard;








