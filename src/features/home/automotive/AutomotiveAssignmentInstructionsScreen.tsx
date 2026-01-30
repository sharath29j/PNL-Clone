import React from 'react';
import { useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { useInstructionScreenController } from '../../assessments/hooks/useInstructionScreenController';
import InstructionScreenLayout from '../../assessments/components/InstructionScreenLayout';

type NavigationProp = StackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, 'AutomotiveAssignmentInstructions'>;

const AutomotiveAssignmentInstructionsScreen: React.FC = () => {
    const route = useRoute<RouteProps>();

    const controller = useInstructionScreenController({
        lessonId: route.params?.lessonId || route.params?.assignmentId,
        moodleCourseId: route.params?.moodleCourseId,
        type: 'assignment',
        routeParams: route.params
    });

    const lessonId = route.params?.lessonId || route.params?.assignmentId;
    const courseId = route.params?.courseId || '';
    const viewOnly = route.params?.viewOnly;

    const [isMenuVisible, setIsMenuVisible] = React.useState(false);
    const [courseSections, setCourseSections] = React.useState<{ title: string; data: any[]; }[]>([]);
    const { courseData, fetchCourseView } = require('../../../store/useCourseStore').default();
    const { transformCourseDataToMenuSections } = require('../../../utils/courseDataTransform');
    const AutomotiveHamburgerMenu = require('../../../components/course-details/AutomotiveHamburgerMenu').default;
    const CourseDetailsModuleWidget = require('../../../components/course-details/CourseDetailsModuleWidget').default;
    const LockedLessonAlert = require('../../../components/common/LockedLessonAlert').default;
    const [showLockedAlert, setShowLockedAlert] = React.useState(false);
    const navigation = require('@react-navigation/native').useNavigation();

    React.useEffect(() => {
        if (courseId) {
            fetchCourseView(courseId);
        }
    }, [courseId, fetchCourseView]);

    React.useEffect(() => {
        if (courseData) {
            const sections = transformCourseDataToMenuSections(courseData, lessonId);
            setCourseSections(sections);
        }
    }, [courseData, lessonId]);

    const handleMenuNavigation = (sectionId: string, itemId: string) => {
        setIsMenuVisible(false);
        // Logic to navigate to lesson (itemId)
        let targetLesson = null;
        if (courseData?.module) {
            for (const module of courseData.module) {
                const found = module.lessons?.find((l: any) => l.lessonId === itemId);
                if (found) {
                    targetLesson = found;
                    break;
                }
            }
        }

        if (targetLesson) {
            if (targetLesson.isLocked && !viewOnly) {
                setShowLockedAlert(true);
                return;
            }

            const type = targetLesson.lessonType || 'read';
            const navParams = { courseId: courseId || '', lessonId: itemId, lessonType: type, viewOnly };

            if (type === 'quiz' || type === 'graded' || type === 'nongraded') {
                navigation.navigate('AutomotiveQuizInstructions', navParams);
            } else if (type === 'assignment') {
                navigation.navigate('AutomotiveAssignmentInstructions', navParams);
            } else {
                navigation.navigate('ReadDifferentPlayers', navParams);
            }
        }
    };

    return (
        <>
            <LockedLessonAlert visible={showLockedAlert} onClose={() => setShowLockedAlert(false)} />
            <InstructionScreenLayout
                loading={controller.loading}
                error={controller.error}
                data={controller.data}
                starting={controller.starting}
                agreementChecked={controller.agreementChecked}
                setAgreementChecked={controller.setAgreementChecked}
                onStart={controller.handleStart}
                courseWidget={
                    <CourseDetailsModuleWidget
                        title={courseData?.name || 'Awareness On Automotive Industry'}
                        subtitle={controller.data?.title || 'Assignment'}
                        onHamburgerPress={() => setIsMenuVisible(true)}
                    />
                }
                bottomMenu={
                    <AutomotiveHamburgerMenu
                        visible={isMenuVisible}
                        onClose={() => setIsMenuVisible(false)}
                        title={courseData?.name}
                        subtitle=''
                        sections={courseSections}
                        onItemPress={handleMenuNavigation}
                    />
                }
            />
        </>
    );
};

export default AutomotiveAssignmentInstructionsScreen;
