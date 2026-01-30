import React, { useState, useEffect } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import type { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { CourseDetailsSection } from '../../../components/course-details';
import Header from '../components/Header';
import BreadcrumbBar from '../../assessments/components/BreadcrumbBar';
import { StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../../styles/theme';
import AutomotiveHamburgerMenu, {
    ModuleSection,
} from '../../../components/course-details/AutomotiveHamburgerMenu';
import useCourseStore from '../../../store/useCourseStore';
import { transformCourseDataToMenuSections, getCourseMenuTitle } from '../../../utils/courseDataTransform';
import { CardSkeleton } from '../../../components/common/SkeletonLoaders';
import { useCourseNavigation } from '../hooks/useCourseNavigation';

type NavigationProp = StackNavigationProp<RootStackParamList, 'CourseDetails'>;
type CourseDetailsRouteProp = RouteProp<RootStackParamList, 'CourseDetails'>;

/**
 * CourseDetailsScreen
 * Screen component that renders the course details page based on Figma design
 * Shows video player, tabs (Transcript, Code Examples, Key points, etc.), and content
 */
const CourseDetailsScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute<CourseDetailsRouteProp>();
    const { courseId, courseTitle, lessonId, parentCourseId } = route.params || {};
    const [isMenuVisible, setIsMenuVisible] = useState(false);
    const [courseSections, setCourseSections] = useState<ModuleSection[]>([]);
    const [menuTitle, setMenuTitle] = useState('Awareness On Automotive Industry');
    const [menuSubtitle, setMenuSubtitle] = useState('Automotive Industry Value Chain');

    // Use course store
    const { courseData, loading: courseLoading, error: courseError, fetchCourseView } = useCourseStore();

    // Fetch course data for hamburger menu if parentCourseId is available
    useEffect(() => {
        if (parentCourseId) {
            fetchCourseView(parentCourseId);
        }
    }, [parentCourseId, fetchCourseView]);

    // Update menu sections when course data changes
    useEffect(() => {
        if (courseData) {
            const sections = transformCourseDataToMenuSections(courseData, lessonId || courseId);
            setCourseSections(sections);

            const { title, subtitle } = getCourseMenuTitle(courseData);
            setMenuTitle(title);
            setMenuSubtitle(subtitle);
        }
    }, [courseData, lessonId, courseId]);

    // Use centralized navigation hook
    const { handleLessonNavigation } = useCourseNavigation({
        parentCourseId,
        courseSections
    });

    const handleProfilePress = () => {
        navigation.navigate('Profile');
    };

    const handleLogoPress = () => {
        navigation.navigate('Home');
    };

    const handleMenuClose = () => {
        setIsMenuVisible(false);
    };

    const handleMenuItemPress = (sectionId: string, itemId: string, status?: 'completed' | 'current' | 'locked') => {
        setIsMenuVisible(false);
        handleLessonNavigation(itemId, status);
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <Header
                onProfilePress={handleProfilePress}
                onLogoPress={handleLogoPress}
            />
            <BreadcrumbBar
                items={['Your Learning Journey', 'Awareness On Automotive Industry']}
            />
            <CourseDetailsSection
                courseId={courseId}
                courseTitle={courseTitle || 'Different Players In The Automotive Industry'}
                moduleTitle="Awareness On Automotive Industry"
                moduleSubtitle="Automotive Industry Value Chain"
                onHamburgerPress={() => setIsMenuVisible(true)}
            />

            {/* Hamburger Menu Modal */}
            <AutomotiveHamburgerMenu
                visible={isMenuVisible}
                onClose={handleMenuClose}
                title={menuTitle}
                subtitle={menuSubtitle}
                sections={courseSections}
                onItemPress={handleMenuItemPress}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.mainBgGrey,
    },
    content: {
        flex: 1,
        padding: 16,
    },
});

export default CourseDetailsScreen;

