import React from 'react';
import BaseCard, { CardVariant } from '../../../components/common/BaseCard';

interface ButtonConfig {
    label: string;
    onPress?: () => void;
    disabled?: boolean;
    showIcon?: boolean;
    iconUrl?: string;
}

interface JourneyBlockProps {
    type: 'active' | 'comingSoon' | 'reattempt';
    iconUrl?: string | number | React.ComponentType<any>; // Can be URI string, require() result (number), or SVG component
    subtitle: string;
    title: string;
    description: string;
    level?: string;
    duration?: string;
    buttonLabel?: string;
    onButtonPress?: () => void;
    onSecondaryButtonPress?: () => void; // For Course Details button
    buttons?: ButtonConfig[]; // For multiple buttons (reattempt state)
    // Progress bar props
    progressPercentage?: number; // 0-100
    completedModules?: number;
    totalModules?: number;
}

/**
 * JourneyBlock
 * Legacy component refactored to use BaseCard for design consistency.
 * Maps 'reattempt' type and 'buttons' array to BaseCard's assessment variant logic.
 */
const JourneyBlock: React.FC<JourneyBlockProps> = ({
    type,
    iconUrl,
    subtitle,
    title,
    description,
    level,
    duration,
    buttonLabel = 'Take The Test',
    onButtonPress,
    onSecondaryButtonPress,
    buttons,
    progressPercentage,
    completedModules,
    totalModules,
}) => {
    // Fallback: If iconUrl is missing and title involves Automotive/Engineering, use local asset
    const internalIconUrl = iconUrl || ((title?.toLowerCase().includes('automotive') || title?.toLowerCase().includes('engineering')) ? require('../../../../assets/assesmentLogoSpace.png') : undefined);

    // Map legacy types to BaseCard variants
    let variant: CardVariant = 'active';
    // Always use top icon position to match Stem Assessment design ("Assessment Space")
    let displayIconPosition: 'top' | 'left' = 'top';

    if (type === 'comingSoon') {
        variant = 'comingSoon';
    } else if (type === 'reattempt') {
        variant = 'assessment'; // Use assessment variant for reattempt to get button layout
        displayIconPosition = 'top'; // Reattempts/Assessments usually look best with top icon
    }

    // Check if it's an assessment based on subtitle (extra safety)
    if (
        subtitle === 'ASSESSMENT' ||
        subtitle === 'TEST' ||
        subtitle === 'ASSESSMENT CLEARED'
    ) {
        displayIconPosition = 'top';
    }

    // Map buttons logic
    // If buttons array provided (legacy reattempt logic), map to primary/secondary
    let finalPrimaryLabel = buttonLabel;
    let finalPrimaryPress = onButtonPress;
    let finalSecondaryLabel: string | undefined = undefined;
    let finalSecondaryPress = onSecondaryButtonPress;

    if (buttons && buttons.length > 0) {
        // Primary button (usually "Reattempt" or "Locked")
        const primary = buttons[0];
        finalPrimaryLabel = primary.label;
        // If disabled, pass undefined handler to disable button in BaseCard
        finalPrimaryPress = primary.disabled ? undefined : primary.onPress;

        // Secondary button (usually "Open Previous Report")
        if (buttons.length > 1) {
            const secondary = buttons[1];
            finalSecondaryLabel = secondary.label;
            finalSecondaryPress = secondary.onPress;
        }
    }

    return (
        <BaseCard
            variant={variant}
            iconUrl={internalIconUrl}
            iconPosition={displayIconPosition}
            subtitle={subtitle}
            title={title}
            description={description}
            level={level}
            duration={duration}
            progressPercentage={progressPercentage}
            completedModules={completedModules}
            totalModules={totalModules}
            tagText={type === 'comingSoon' ? 'COMING SOON' : undefined}
            primaryButtonLabel={finalPrimaryLabel}
            onPrimaryButtonPress={finalPrimaryPress}
            secondaryButtonLabel={finalSecondaryLabel}
            onSecondaryButtonPress={finalSecondaryPress}
            useAssessmentLogo={false} // JourneyBlock usually provides its own iconUrl
        />
    );
};

export default JourneyBlock;

