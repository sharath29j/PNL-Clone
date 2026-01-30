import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView, Text, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors, typography } from '../../styles/theme';
import { AssignmentAttemptScreenSkeleton } from '../../components/common/SkeletonLoaders';
import Header from '../home/components/Header';
import BreadcrumbBar from '../assessments/components/BreadcrumbBar';
import HeaderCard from '../../components/common/HeaderCard';
import AssignmentSubmissionPanel from './components/AssignmentSubmissionPanel';
import AssignmentViewSubmission from './components/AssignmentViewSubmission';
import DeadlineExceededModal from './components/DeadlineExceededModal';
import AssignmentService, {
    AssignmentAttemptData,
    AssignmentAttemptInfo,
} from '../../api/assignment';
import PrimaryButton from '../../components/SignUp/PrimaryButton';
import Storage from '../../utils/storage';
import { RootStackParamList } from '../../navigation/AppNavigator';

type NavigationProp = StackNavigationProp<RootStackParamList>;
type RouteProp = {
    key: string;
    name: string;
    params?: {
        moodleCourseId?: string;
        assignData?: AssignmentAttemptData;
        attemptData?: AssignmentAttemptInfo;
    };
};

/**
 * AssignmentAttemptScreen
 * 
 * Clean, simple, production-ready assignment submission screen.
 * Handles API response defensively and renders progressively.
 */
const AssignmentAttemptScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute<RouteProp>();

    // Extract route params - SINGLE source of truth
    const moodleCourseId = route.params?.moodleCourseId || '';
    const assignData = route.params?.assignData;
    const initialAttemptData = route.params?.attemptData;

    console.log('[AssignmentAttemptScreen] Mounted Params:', { moodleCourseId, assignData, initialAttemptData });

    // Local State for Data Managment (supports updates without navigation)
    // Extend type to include fileUrl as it effectively exists in runtime but might be missing in type def
    const [currentAttemptData, setCurrentAttemptData] = useState<(AssignmentAttemptInfo & { fileUrl?: string }) | undefined>(initialAttemptData);
    const [isLoading, setIsLoading] = useState(!initialAttemptData);
    const [isEditing, setIsEditing] = useState(false);

    // State for assignment content (instructions, brief, etc.) to allow updates from API
    const [assignmentContent, setAssignmentContent] = useState({
        title: assignData?.title || 'Assignment',
        description: assignData?.description || '',
        brief: assignData?.brief || '',
        instructions: assignData?.instructions || assignData?.html || '',
    });

    // Simple state - NO unnecessary derived states
    const [uploadedFileId, setUploadedFileId] = useState<string | undefined>(undefined);
    const [showDeadlineExceededModal, setShowDeadlineExceededModal] = useState(false);
    const lastBackendResponse = useRef<any>(null);
    const scrollViewRef = useRef<ScrollView>(null);

    // Simple guard - if no assignData, can't render
    if (!assignData) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <Header
                    onProfilePress={() => navigation.navigate('Profile')}
                    onNotificationPress={() => { }}
                    onLogoPress={() => navigation.navigate('Home')}
                />
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>Assignment configuration not found</Text>
                    <Text style={styles.errorSubtext}>Please try again from the home screen</Text>
                </View>
            </SafeAreaView>
        );
    }

    // Extract assignment metadata from state
    const { title, description, brief, instructions } = assignmentContent;
    const maxCharacters = assignData.maxCharacters || 5000;
    const allowedFileTypes = assignData.allowedFileTypes || ['.pdf', '.doc', '.docx'];
    const maxFileSize = assignData.maxFileSize || 10;

    // Extract attempt data from LOCAL STATE
    const deadline = currentAttemptData?.deadline || '';
    const isSubmitted = currentAttemptData?.status === 'submitted' || currentAttemptData?.status === 'evaluated';
    const isEvaluated = currentAttemptData?.evaluated || false;
    const isDraft = currentAttemptData?.is_draft || false;
    const initialText = currentAttemptData?.submissionText || '';
    const initialFileName = currentAttemptData?.uploadedFileName || '';
    const initialFileUrl = (currentAttemptData as any)?.fileUrl || '';
    const fileStatus = currentAttemptData?.fileStatus;
    const fileIds = currentAttemptData?.fileIds || [];

    // Derived View Mode based on API State
    const showReviewMode = isSubmitted || (isDraft && !isEditing);

    // Check deadline - defensive parsing
    const isDeadlineExceeded = useMemo(() => {
        if (!deadline) return false;
        try {
            const deadlineDate = deadline.includes('T') || deadline.includes('Z')
                ? new Date(deadline)
                : new Date(deadline.replace(/(\d+)(st|nd|rd|th)/g, '$1'));
            return deadlineDate < new Date();
        } catch {
            return false;
        }
    }, [deadline]);

    // Show deadline modal on mount if needed
    useEffect(() => {
        if (isDeadlineExceeded && !isSubmitted && !isLoading) {
            setShowDeadlineExceededModal(true);
        }
    }, [isDeadlineExceeded, isSubmitted, isLoading]);

    // Initial fetch to establish backend context
    useEffect(() => {
        const fetchInitialContext = async () => {
            if (!initialAttemptData) setIsLoading(true);
            try {
                const response = await AssignmentService.startAssignment(moodleCourseId);
                lastBackendResponse.current = response;

                // Update assignment content from fresh API response
                if (response) {
                    const freshInstructions = response.assign_data?.assign_data?.html || response.assign_data?.assign_data?.assignmentDetails || '';
                    const freshTitle = response.assign_data?.assign_data?.title || assignmentContent.title;
                    // Prioritize 'breif' (API typo) for localized description display as per user request
                    const freshBrief = response.breif || response.assign_data?.assign_data?.assignmentDetails || '';
                    const freshDescription = response.breif || response.assign_data?.assign_data?.description || assignmentContent.description;

                    setAssignmentContent(prev => ({
                        ...prev,
                        title: freshTitle,
                        description: freshDescription,
                        brief: freshBrief,
                        instructions: freshInstructions
                    }));

                    // Update attempt data if available in response
                    if (response.status) {
                        setCurrentAttemptData(prev => ({
                            ...(prev || {}),
                            id: response.id,
                            status: response.status as any,
                            deadline: response.deadline || prev?.deadline || '',
                            is_draft: response.is_draft || false,
                            evaluated: response.evaluated || false,
                            submittedDate: response.endTime || response.lastAccess || undefined, // Ensure not null
                            submissionText: response.text || undefined,
                            // Only update file details if they exist in response to avoid wiping local optimistic updates if we were to support them (though we shouldn't)
                            // Safe extraction of filename and URL if response.file is object
                            uploadedFileName: (typeof response.file === 'object' && response.file !== null)
                                ? ((response.file as any).fileName || (response.file as any).name || (response.file as any).fileUrl || '')
                                : (response.file || prev?.uploadedFileName),
                            fileUrl: (typeof response.file === 'object' && response.file !== null)
                                ? ((response.file as any).fileUrl || (response.file as any).url || '')
                                : ((response.url) || prev?.fileUrl),
                            fileStatus: response.fileStatus as any || prev?.fileStatus,
                        }));
                    }

                    // User Requirement: Automotive drafts should land in Edit Mode. 
                    // However, if it's already SUBMITTED, we must show the review page.
                    const isNowSubmitted = response.status === 'submitted' || response.status === 'evaluated';
                    if (freshTitle?.toLowerCase().includes('automotive') && !isNowSubmitted && (response.is_draft || !response.status || response.status === 'not_started')) {
                        setIsEditing(true);
                    }
                }

            } catch (err) {
                Alert.alert('Error', 'Failed to load assignment data. Please check your connection.');
            } finally {
                setIsLoading(false);
            }
        };
        if (moodleCourseId) {
            fetchInitialContext();
        }
    }, [moodleCourseId]);

    // Immediate file upload
    const handleImmediateFileUpload = useCallback(async (file: any) => {
        // Optimistically update uploadedFileName to show it immediately if needed (optional)

        const response = await AssignmentService.uploadAssignFile(file);
        if (response.data?.fileId) {
            setUploadedFileId(response.data.fileId);
            // We don't update currentAttemptData here yet; wait for Save Draft
        } else {
            throw new Error('Upload successful but backend did not return fileId');
        }
    }, []);

    // Save draft
    const handleSaveDraft = useCallback(async (text: string, file?: { name: string; uri: string } | null) => {
        try {
            const userId = await Storage.getItem('userId');
            if (!userId) throw new Error('User ID not found');

            let attemptId = lastBackendResponse.current?.attempt?.id || lastBackendResponse.current?.id || currentAttemptData?.id;

            // Create attempt if needed
            if (!attemptId) {
                const initResponse = await AssignmentService.updateAttempt({
                    lessonId: moodleCourseId,
                    page: 'start',
                    userId
                });
                lastBackendResponse.current = initResponse;
                attemptId = initResponse.attempt?.id || initResponse.id;
            }

            if (!attemptId) throw new Error('Failed to retrieve Attempt ID');

            // Build payload
            const payload: any = {
                attemptId,
                page: 'draft',
                text,
            };

            if (file?.uri && uploadedFileId) {
                payload.fileId = [uploadedFileId];
            }

            const response = await AssignmentService.updateAttempt(payload);
            lastBackendResponse.current = response;

            // Success: Update local state and switch to Review Mode
            // We constructed the update based on input since API result structure varies
            setCurrentAttemptData(prev => ({
                ...(prev || {}),
                submissionText: text,
                // If we uploaded a file, update the display name. If not, keep old one.
                uploadedFileName: file?.name || prev?.uploadedFileName,
                fileUrl: file?.uri || prev?.fileUrl, // Provisional, mostly for display
                is_draft: true,
                status: 'not_started', // Moodle draft is technically not submitted
            } as AssignmentAttemptInfo));

            Alert.alert('Success', 'Draft saved successfully');
            setIsEditing(false); // Switch to Review Screen

        } catch (error: any) {
            Alert.alert('Error', error?.response?.data?.message || 'Failed to save draft');
        }
    }, [moodleCourseId, currentAttemptData, uploadedFileId]);

    // Submit assignment
    const handleSubmit = useCallback(async (text?: string) => {
        if (isDeadlineExceeded) {
            setShowDeadlineExceededModal(true);
            return;
        }

        const submissionText = text || currentAttemptData?.submissionText || '';

        try {
            const userId = await Storage.getItem('userId');
            if (!userId) throw new Error('User ID not found');

            let attemptId = lastBackendResponse.current?.attempt?.id || lastBackendResponse.current?.id || currentAttemptData?.id || lastBackendResponse.current?.attempt_id;

            // Fallback: check if response itself has an ID field that might be the attempt ID (common in some backends)
            if (!attemptId && lastBackendResponse.current && typeof lastBackendResponse.current === 'object') {
                if ('attemptId' in lastBackendResponse.current) attemptId = lastBackendResponse.current.attemptId;
            }

            if (!attemptId) {
                // If retrieval fails but we are attempting to submit, try to initialize again or alert
                console.warn('[AssignmentAttempt] No attemptId found for submission');

                // Should exist if we are in review mode, but defensive check
                const initResponse = await AssignmentService.updateAttempt({
                    lessonId: moodleCourseId,
                    page: 'start',
                    userId
                });
                lastBackendResponse.current = initResponse;
                attemptId = initResponse.attempt?.id || initResponse.id;
            }

            if (!attemptId) throw new Error('Failed to retrieve Attempt ID for submission');

            const payload: any = {
                attemptId,
                page: 'submit',
                text: submissionText,
            };

            // If there's a pending uploaded file ID that hasn't been finalized in a draft save
            if (uploadedFileId) {
                payload.fileId = [uploadedFileId];
            }

            const response = await AssignmentService.updateAttempt(payload);
            lastBackendResponse.current = response;

            setIsEditing(false); // Implied by status update usually, but safe to set

            console.log('[AssignmentAttempt] Submission successful, navigating to Success Screen');
            navigation.navigate('AssignmentSubmittedSuccess', {
                startTime: response.startTime || currentAttemptData?.startTime || new Date().toISOString(),
                submissionTime: response.endTime || response.lastAccess || new Date().toISOString(),
                duration: response.duration,
            });
        } catch (error: any) {
            if (error?.response?.data?.message?.toLowerCase().includes('deadline')) {
                setShowDeadlineExceededModal(true);
            } else {
                Alert.alert('Submission Failed', error?.message || 'Failed to submit');
            }
        }
    }, [moodleCourseId, isDeadlineExceeded, currentAttemptData, navigation, uploadedFileId]);
    console.log('hello');
    // Handlers
    const handleViewSubmission = useCallback(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
    }, []);

    const handleDeadlineExceededOkay = useCallback(() => {
        setShowDeadlineExceededModal(false);
        navigation.navigate('Home');
    }, [navigation]);

    if (isLoading) {
        return <AssignmentAttemptScreenSkeleton />;
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <Header
                onProfilePress={() => navigation.navigate('Profile')}
                onNotificationPress={() => { }}
                onLogoPress={() => navigation.navigate('Home')}
            />

            <BreadcrumbBar items={['Your Learning Journey', title]} />

            <ScrollView
                ref={scrollViewRef}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={{ paddingHorizontal: 0, marginTop: 0, marginBottom: 0 }}>
                    <HeaderCard
                        variant="assignment"
                        title={title}
                        description={description}
                        deadline={deadline}
                        iconUrl={assignData?.icon || assignData?.iconUrl}
                        status={isSubmitted ? 'completed' : undefined}
                        submittedDate={currentAttemptData?.submittedDate ? new Date(currentAttemptData.submittedDate as string).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : undefined}
                        // Show My Submission button only in Review/Draft mode, NOT in Submitted View
                        actionButton={showReviewMode && !isSubmitted ? (
                            <PrimaryButton
                                label="My Submission"
                                onPress={() => { scrollViewRef.current?.scrollToEnd({ animated: true }); }}
                                disabled={false}
                            />
                        ) : undefined}
                    />
                </View>

                <View style={styles.panelContainer}>
                    {/* Render based on Derived Mode */}
                    {showReviewMode ? (
                        <AssignmentViewSubmission
                            instructions={instructions}
                            brief={brief}
                            attemptData={{
                                ...currentAttemptData || {},
                                fileUrl: initialFileUrl,
                                uploadedFileName: initialFileName
                            }}
                            assignData={{
                                title,
                                description
                            }}
                            isDraft={!isSubmitted}
                            isSubmitted={isSubmitted}
                            onEdit={!isSubmitted ? () => setIsEditing(true) : undefined}
                            onSubmit={!isSubmitted ? () => handleSubmit() : undefined}
                        />
                    ) : (
                        <AssignmentSubmissionPanel
                            instructions={instructions}
                            brief={brief}
                            title={title}
                            maxCharacters={maxCharacters}
                            allowedFileTypes={allowedFileTypes}
                            maxFileSize={maxFileSize}
                            initialText={initialText}
                            initialFileName={initialFileName}
                            initialFileUrl={initialFileUrl}
                            fileStatus={fileStatus}
                            fileIds={fileIds}
                            isDraft={isDraft}
                            isSubmitted={isSubmitted}
                            isEvaluated={isEvaluated}
                            isDeadlineExceeded={isDeadlineExceeded}
                            submittedDate={currentAttemptData?.submittedDate}
                            onSaveDraft={handleSaveDraft}
                            onSubmit={(text) => handleSubmit(text)}
                            onFileUpload={handleImmediateFileUpload}
                        />
                    )}
                </View>
            </ScrollView>

            <DeadlineExceededModal
                visible={showDeadlineExceededModal}
                onOkay={handleDeadlineExceededOkay}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.mainBgGrey,
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 32,
    },
    panelContainer: {
        paddingHorizontal: 0,
        paddingTop: 0,
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    errorText: {
        ...typography.p3Bold,
        color: colors.error || '#FF0000',
        textAlign: 'center',
        marginBottom: 8,
    },
    errorSubtext: {
        ...typography.p4,
        color: colors.textGrey,
        textAlign: 'center',
    },
});

export default AssignmentAttemptScreen;
