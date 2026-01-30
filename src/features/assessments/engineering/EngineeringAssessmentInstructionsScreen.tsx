import React from 'react';
import { useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { useInstructionScreenController } from '../hooks/useInstructionScreenController';
import InstructionScreenLayout from '../components/InstructionScreenLayout';

type NavigationProp = StackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, 'EngineeringAssessmentInstructions'>;

const EngineeringAssessmentInstructionsScreen: React.FC = () => {
    const route = useRoute<RouteProps>();

    const controller = useInstructionScreenController({
        lessonId: route.params?.lessonId,
        moodleCourseId: route.params?.moodleCourseId,
        type: 'engineering',
        routeParams: route.params
    });

    return (
        <InstructionScreenLayout
            loading={controller.loading}
            error={controller.error}
            data={controller.data}
            starting={controller.starting}
            agreementChecked={controller.agreementChecked}
            setAgreementChecked={controller.setAgreementChecked}
            onStart={controller.handleStart}
        />
    );
};

export default EngineeringAssessmentInstructionsScreen;
