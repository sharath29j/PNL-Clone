import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Check } from 'lucide-react-native';
import { colors, typography, spacing, borderRadius, sizes } from '../../styles/theme';

interface ProgressStepsProps {
    currentStep: number;
    totalSteps?: number;
    completedSteps?: number[];
}

// Simplified Step Circle (No Pulse Animation)
const StepCircle = ({ isActive, isCompleted, isInactive, children }: any) => {
    return (
        <View
            style={[
                styles.stepCircle,
                isCompleted && styles.stepCircleCompleted,
                isActive && styles.stepCircleActive,
                isInactive && styles.stepCircleInactive,
            ]}
        >
            {children}
        </View>
    );
};

// Animated Connector (Fills up like a progress bar)
const AnimatedConnector = ({ filled }: { filled: boolean }) => {
    const widthAnim = useRef(new Animated.Value(filled ? 1 : 0)).current;

    useEffect(() => {
        Animated.timing(widthAnim, {
            toValue: filled ? 1 : 0,
            duration: 400,
            useNativeDriver: false, // Animating layout property (width)
        }).start();
    }, [filled]);

    return (
        <View style={styles.connectorContainer}>
            <Animated.View
                style={[
                    styles.connectorFill,
                    {
                        width: widthAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['0%', '100%']
                        })
                    }
                ]}
            />
        </View>
    );
};

const ProgressSteps: React.FC<ProgressStepsProps> = ({
    currentStep,
    totalSteps = 4,
    completedSteps = []
}) => {
    return (
        <View style={styles.container}>
            {Array.from({ length: totalSteps }, (_, index) => {
                const stepNumber = index + 1;
                const isActive = stepNumber === currentStep;
                const isCompleted = completedSteps.includes(stepNumber);
                const isInactive = !isActive && !isCompleted;

                // Logic for connector: It connects Step N to Step N+1.
                // It should be filled if Step N is completed (or effectively passed).
                // Existing logic: (isCompleted || (isActive && stepNumber === currentStep - 1))
                // Note: stepNumber here is for the CIRCLE. The connector follows it.
                // So if we are at Step 1 (stepNumber=1), the connector after it should be empty.
                // If we are at Step 2, the connector after Step 1 should be full.
                // completedSteps usually includes previous steps.
                const shouldFillConnector = completedSteps.includes(stepNumber) || (isActive && stepNumber < currentStep);
                // Wait, if stepNumber is currentStep, say 2. We want connector AFTER 2 to be empty.
                // If stepNumber is 1. We want connector AFTER 1 to be full (since we are at 2).
                // So: isCompleted (Step 1 is done) -> True.

                // Let's stick to the simpler boolean derived from previous logic or standard logic
                const isConnectorFilled = completedSteps.includes(stepNumber);

                return (
                    <React.Fragment key={stepNumber}>
                        <StepCircle
                            isActive={isActive}
                            isCompleted={isCompleted}
                            isInactive={isInactive}
                        >
                            {isCompleted ? (
                                <Check size={16} color={colors.white} />
                            ) : (
                                <Text style={[
                                    styles.stepText,
                                    isActive ? styles.stepTextActive : styles.stepTextInactive
                                ]}>
                                    {stepNumber}
                                </Text>
                            )}
                        </StepCircle>
                        {stepNumber < totalSteps && (
                            <AnimatedConnector filled={isConnectorFilled} />
                        )}
                    </React.Fragment>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.stepGap,
        width: '100%',
        maxWidth: 362,
    },
    stepCircle: {
        width: sizes.stepCircle,
        height: sizes.stepCircle,
        borderRadius: borderRadius.stepCircle,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        backgroundColor: colors.white,
        borderColor: colors.lightGrey,
    },
    stepCircleCompleted: {
        backgroundColor: colors.primaryBlue,
        borderColor: colors.primaryBlue,
        borderWidth: 0,
    },
    stepCircleActive: {
        backgroundColor: colors.primaryBlue,
        borderColor: colors.primaryBlue,
        borderWidth: 0,
    },
    stepCircleInactive: {
        backgroundColor: colors.white,
        borderColor: colors.lightGrey,
        borderWidth: 1,
    },
    stepText: {
        ...typography.s2SemiBold,
        textAlign: 'center',
    },
    stepTextActive: {
        color: colors.white,
    },
    stepTextInactive: {
        color: '#000000',
    },
    // Connector Styles
    connectorContainer: {
        flex: 1,
        height: sizes.connectorLineHeight || 4, // Ensure fallback
        backgroundColor: colors.lightGrey,
        borderRadius: borderRadius.connectorLine,
        overflow: 'hidden', // Essential for the fill to respect border radius
    },
    connectorFill: {
        height: '100%',
        backgroundColor: colors.primaryBlue,
        borderRadius: borderRadius.connectorLine,
    },
});

export default ProgressSteps;

