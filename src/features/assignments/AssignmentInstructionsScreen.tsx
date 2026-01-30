import React from 'react';
import { useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useInstructionScreenController } from '../assessments/hooks/useInstructionScreenController';
import InstructionScreenLayout from '../assessments/components/InstructionScreenLayout';

type NavigationProp = StackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, 'AssignmentInstructions'>;

const AssignmentInstructionsScreen: React.FC = () => {
    const route = useRoute<RouteProps>();

    const controller = useInstructionScreenController({
        lessonId: route.params?.lessonId || route.params?.assignmentId,
        moodleCourseId: route.params?.moodleCourseId,
        type: 'assignment',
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

export default AssignmentInstructionsScreen;
