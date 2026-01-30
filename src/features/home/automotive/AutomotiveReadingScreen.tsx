import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    useWindowDimensions,
    Alert,
    Linking,
    Platform,
    Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import RenderHtml from 'react-native-render-html';
import { WebView } from 'react-native-webview';
import { Video, ResizeMode, AVPlaybackStatus, AVPlaybackStatusSuccess, VideoFullscreenUpdate } from 'expo-av';
import * as ScreenOrientation from 'expo-screen-orientation';
import {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Download,
    Check,
    Star,
    Flag,
    Lock,
    X,
    Play,
    Pause,
    Maximize,
    Volume2,
    FileText,
    PlayCircle,
    MoreVertical,
    RotateCcw,
    RotateCw,
    VolumeX
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { RootStackParamList } from '../../../navigation/AppNavigator';
import { colors, typography, inputBaseStyles } from '../../../styles/theme';
import Header from '../components/Header';
import BreadcrumbBar from '../../assessments/components/BreadcrumbBar';
import CourseDetailsModuleWidget from '../../../components/course-details/CourseDetailsModuleWidget';
import AutomotiveHamburgerMenu, { ModuleSection } from '../../../components/course-details/AutomotiveHamburgerMenu';
import useCourseStore from '../../../store/useCourseStore';
import { transformCourseDataToMenuSections } from '../../../utils/courseDataTransform';
import HomeService from '../../../api/home';
import AssessmentService from '../../../api/assessment';
import Storage from '../../../utils/storage';
import { BaseSkeleton } from '../../../shared/components/common/ExpoSkeletonLoaders';
import LockedLessonAlert from '../../../components/common/LockedLessonAlert';

const LessonSkeleton = () => (
    <View style={{ flex: 1, backgroundColor: colors.white, paddingTop: 60 }}>
        {/* Video Placeholder */}
        <BaseSkeleton>
            <View style={{ width: '100%', aspectRatio: 16 / 9, backgroundColor: colors.lightGrey }} />
        </BaseSkeleton>

        {/* Title */}
        <View style={{ padding: 16, gap: 12 }}>
            <BaseSkeleton>
                <View style={{ width: '80%', height: 24, borderRadius: 4, backgroundColor: colors.lightGrey }} />
            </BaseSkeleton>
            <BaseSkeleton>
                <View style={{ width: '40%', height: 16, borderRadius: 4, backgroundColor: colors.lightGrey }} />
            </BaseSkeleton>
        </View>

        {/* Tabs */}
        <View style={{ flexDirection: 'row', paddingHorizontal: 16, marginBottom: 24, gap: 24 }}>
            {[1, 2, 3].map(i => (
                <BaseSkeleton key={i}>
                    <View style={{ width: 80, height: 20, borderRadius: 4, backgroundColor: colors.lightGrey }} />
                </BaseSkeleton>
            ))}
        </View>

        {/* Content Paragraphs */}
        <View style={{ paddingHorizontal: 16, gap: 16 }}>
            {[1, 2, 3, 4, 5].map(i => (
                <BaseSkeleton key={i}>
                    <View style={{ width: '100%', height: 16, borderRadius: 4, backgroundColor: colors.lightGrey }} />
                </BaseSkeleton>
            ))}
        </View>
    </View>
);

type ReadingScreenRouteProp = RouteProp<RootStackParamList, 'ReadDifferentPlayers'> & {
    params: {
        courseId: string;
        lessonId: string;
        viewOnly?: boolean;
        title?: string;
        duration?: string;
        lessonType?: string;
    };
};

interface LessonContent {
    name?: string;
    html?: string;
    content?: string;
    videoUrl?: string;
    videoPageId?: string;
    videoThumbnailKey?: string;
    visibleTabs?: {
        is_key_points?: boolean;
        is_supplementary_resources?: boolean;
        is_transcript?: boolean;
        is_code_examples?: boolean;
        is_discussion?: boolean;
        enableCompletionTracking?: boolean;
    };
    lastTimeStamp?: number | string;
    supplementaryResources?: string | Array<{
        fileName?: string;
        fileType?: string;
        fileUrl?: string;
        readTime?: string;
    }> | null;
    keyPoints?: string;
    keypointsData?: string;
    transcript?: string;
    codeSample?: string | null;
    completionStatus?: string;
}

const formatTime = (millis: number) => {
    if (!millis) return '0:00';
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};

const AutomotiveReadingScreen: React.FC = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<ReadingScreenRouteProp>();
    const { courseId, lessonId, viewOnly, rewatchMode, title: paramTitle, duration: paramDuration, lessonType: paramLessonType } = route.params || {};
    const isRewatch = rewatchMode || false;
    const { width } = useWindowDimensions();

    const [loading, setLoading] = useState(true);
    const [content, setContent] = useState<LessonContent | null>(null);
    const [isMuted, setIsMuted] = useState(false);

    // Memoize HTML Sources to prevent TRenderEngineProvider re-renders
    const transcriptHtmlSource = useMemo(() => ({
        html: (route.params?.lessonId && !route.params?.viewOnly) ? // slight logic to depend on content
            (content?.transcript || 'Hello, and welcome to the course...') : 'Hello, and welcome to the course...'
    }), [content?.transcript, route.params]);

    // Simplified for robustness, using content directly:
    const safeTranscriptSource = useMemo(() => ({
        html: content?.transcript || '<p>Transcript not available.</p>'
    }), [content?.transcript]);

    const keyPointsSource = useMemo(() => ({
        html: content?.keypointsData || content?.keyPoints || ''
    }), [content?.keypointsData, content?.keyPoints]);

    const codeSource = useMemo(() => ({
        html: typeof content?.codeSample === 'string' ? content.codeSample : ''
    }), [content?.codeSample]);

    const resourcesHtmlString = typeof content?.supplementaryResources === 'string' ? content.supplementaryResources : '';
    const resourcesSource = useMemo(() => ({
        html: resourcesHtmlString
    }), [resourcesHtmlString]);

    const mainContentSource = useMemo(() => ({
        html: content?.content || content?.html || ''
    }), [content?.content, content?.html]);

    const memoizedTagsStyles = useMemo(() => ({
        h1: styles.h1, h2: styles.h2, h3: styles.h3, p: styles.p, img: styles.img, figcaption: styles.figcaption,
        ul: styles.ul, li: styles.li, strong: styles.strong
    }), []);
    const [videoSource, setVideoSource] = useState<{ type: 'iframe' | 'direct' | 'html', uri?: string, html?: string } | null>(null);
    const [isMenuVisible, setIsMenuVisible] = useState(false);
    const [courseSections, setCourseSections] = useState<ModuleSection[]>([]);
    const [currentLessonIndex, setCurrentLessonIndex] = useState<number>(0);
    const [activeTab, setActiveTab] = useState<string>('transcript');
    const [showLockedAlert, setShowLockedAlert] = useState(false);

    // Video State
    const videoRef = useRef<Video>(null);
    const [lastPosition, setLastPosition] = useState<number>(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [videoStatus, setVideoStatus] = useState<AVPlaybackStatusSuccess | null>(null);
    const [showControls, setShowControls] = useState(true);

    const { courseData, fetchCourseView } = useCourseStore();

    // Debounce Progress Updates
    const progressUpdateTimer = useRef<NodeJS.Timeout | null>(null);
    const lastSavedTimeRef = useRef<number>(0);

    useEffect(() => {
        if (courseId) {
            fetchCourseView(courseId);
        }
    }, [courseId, fetchCourseView]);

    useEffect(() => {
        if (courseData) {
            const sections = transformCourseDataToMenuSections(courseData, lessonId);
            setCourseSections(sections);
        }
    }, [courseData, lessonId]);

    // Clean up timer on unmount
    useEffect(() => {
        return () => {
            if (progressUpdateTimer.current) clearTimeout(progressUpdateTimer.current);
        };
    }, []);

    useEffect(() => {
        const fetchContent = async () => {
            console.log('[AutomotiveReadingScreen] Mounted & Fetching:', { lessonId, courseId, viewOnly });
            if (!lessonId) return;

            // RESET STATE ON LESSON CHANGE (Important!)
            setContent(null);
            setVideoSource(null);
            setLastPosition(0);
            lastSavedTimeRef.current = 0;
            setIsPlaying(false);
            setVideoStatus(null);

            try {
                setLoading(true);
                const response = await HomeService.getLessonContent(lessonId);
                console.log('[AutomotiveReadingScreen] API Response:', JSON.stringify(response));
                const data = response?.quiz_data || response?.data || response;

                setContent(data);

                if (data?.videoUrl) {
                    const srcMatch = data.videoUrl.match(/src="([^"]+)"/);
                    if (srcMatch && srcMatch[1]) {
                        const extractedUri = srcMatch[1];
                        const isDirectVideo = /\.(mp4|m3u8|mov)(\?|$)/i.test(extractedUri);
                        if (isDirectVideo) {
                            setVideoSource({ type: 'direct', uri: extractedUri });
                        } else {
                            setVideoSource({ type: 'iframe', uri: extractedUri });
                        }
                    } else if (data.videoUrl.trim().startsWith('http')) {
                        setVideoSource({ type: 'direct', uri: data.videoUrl });
                    } else if (data.videoUrl.includes('<iframe')) {
                        setVideoSource({ type: 'html', html: data.videoUrl });
                    }
                }

                if (data?.visibleTabs) {
                    // Find first enabled tab
                    const vt = data.visibleTabs;
                    if (vt.is_transcript) setActiveTab('transcript');
                    else if (vt.is_code_examples) setActiveTab('code');
                    else if (vt.is_key_points) setActiveTab('key_points');
                    else if (vt.is_supplementary_resources) setActiveTab('resources');
                }

                if (data?.lastTimeStamp) {
                    const ts = Number(data.lastTimeStamp);
                    if (!isNaN(ts)) {
                        setLastPosition(ts);
                        lastSavedTimeRef.current = ts;
                    }
                }

                setLoading(false);
            } catch (err) {
                console.error('[AutomotiveReadingScreen] Error fetching content:', err);
                setLoading(false);
            }
        };
        fetchContent();
    }, [lessonId]);

    // STRICT PROGRESS SYNC ENGINE
    const saveProgress = async (position: number) => {
        if (!lessonId || viewOnly) return; // Disable saves in "Rewatch/ViewOnly" mode

        // Throttle/Debounce Rule: Only save if > 10s difference since last save OR strictly every 10s
        // Here we use debounce to prevent flooding during scrubbing, 
        // but we also want periodic updates during playback.

        const now = Date.now();
        // Clear pending
        if (progressUpdateTimer.current) clearTimeout(progressUpdateTimer.current);

        progressUpdateTimer.current = setTimeout(async () => {
            // Validate timestamp forward progress (ignore rewinds for completion, but save "resume" point)
            // Actually, usually we save "last watched position".
            if (Math.abs(position - lastSavedTimeRef.current) > 5) {
                try {
                    const userId = await Storage.getItem('userId');
                    if (userId && AssessmentService.updateLessonProgress) {
                        await AssessmentService.updateLessonProgress({
                            lessonId,
                            userId,
                            lastTimeStamp: Math.floor(position)
                        });
                        lastSavedTimeRef.current = position;
                    }
                } catch (e) {
                    console.warn('[AutomotiveReadingScreen] Failed to save progress', e);
                }
            }
        }, 2000); // 2-second debounce for seeking events
    };

    const handlePlaybackStatusUpdate = (status: AVPlaybackStatus) => {
        if (status.isLoaded) {
            setVideoStatus(status as AVPlaybackStatusSuccess);
            if (status.isPlaying) {
                const currentPos = status.positionMillis / 1000;
                // Periodic save check (every ~10 seconds of playback)
                if (Math.abs(currentPos - lastSavedTimeRef.current) > 10) {
                    saveProgress(currentPos);
                }
            }
        }
    };

    useEffect(() => {
        if (courseData?.module && lessonId) {
            let idx = 0;
            let found = false;
            for (const module of courseData.module) {
                for (const lesson of module.lessons || []) {
                    if (lesson.lessonId === lessonId) {
                        setCurrentLessonIndex(idx);
                        found = true;
                        break;
                    }
                    idx++;
                }
                if (found) break;
            }
        }
    }, [courseData, lessonId]);

    const tabs = useMemo(() => {
        const vt = content?.visibleTabs;
        const t = [];
        if (!vt) {
            // Default tabs if structure is missing (for backward compatibility)
            return [
                { id: 'transcript', label: 'Transcript' },
                { id: 'code', label: 'Code Examples' },
                { id: 'key_points', label: 'Key points' },
            ];
        }

        if (vt.is_transcript) t.push({ id: 'transcript', label: 'Transcript' });
        if (vt.is_code_examples) t.push({ id: 'code', label: 'Code Examples' });
        if (vt.is_key_points) t.push({ id: 'key_points', label: 'Key points' });
        if (vt.is_supplementary_resources) t.push({ id: 'resources', label: 'Resources' });

        return t;
    }, [content]);

    const togglePlay = async () => {
        if (!videoRef.current) return;
        if (videoStatus?.isPlaying) {
            await videoRef.current.pauseAsync();
        } else {
            await videoRef.current.playAsync();
        }
    };

    const seekForward = async () => {
        if (!videoRef.current || !videoStatus) return;
        const newPosition = Math.min(videoStatus.positionMillis + 10000, videoStatus.durationMillis || 0);
        await videoRef.current.setPositionAsync(newPosition);
    };

    const seekBackward = async () => {
        if (!videoRef.current || !videoStatus) return;
        const newPosition = Math.max(videoStatus.positionMillis - 10000, 0);
        await videoRef.current.setPositionAsync(newPosition);
    };

    const toggleFullscreen = async () => {
        if (!videoRef.current) return;
        await videoRef.current.presentFullscreenPlayer();
    };

    const handlePrevious = () => {
        let prevLesson = null;
        let lastLesson = null;
        if (courseData?.module) {
            for (const module of courseData.module) {
                for (const lesson of module.lessons || []) {
                    if (lesson.lessonId === lessonId) {
                        prevLesson = lastLesson;
                        break;
                    }
                    lastLesson = lesson;
                }
                if (prevLesson) break;
            }
        }

        if (prevLesson) {
            const type = prevLesson.lessonType || 'read';
            const navParams = {
                courseId,
                lessonId: prevLesson.lessonId,
                lessonType: type,
                viewOnly,
                title: prevLesson.name || prevLesson.title,
                duration: prevLesson.duration
            };
            if (type === 'quiz' || type === 'graded' || type === 'nongraded') {
                navigation.navigate('AutomotiveQuizInstructions', navParams);
            } else {
                navigation.navigate('ReadDifferentPlayers', navParams);
            }
        }
    };

    const handleNextPress = async () => {
        // Only update progress if NOT in viewOnly or rewatch mode
        if (lessonId && AssessmentService.updateLJProgress && !viewOnly && !isRewatch) {
            try {
                await AssessmentService.updateLJProgress(lessonId);
            } catch (e) {
                console.warn('Failed to update LJ progress', e);
            }
        }

        let foundCurrent = false;
        let nextLesson = null;
        if (courseData?.module) {
            for (const module of courseData.module) {
                for (const lesson of module.lessons || []) {
                    if (foundCurrent) {
                        nextLesson = lesson;
                        break;
                    }
                    if (lesson.lessonId === lessonId) foundCurrent = true;
                }
                if (nextLesson) break;
            }
        }

        if (nextLesson) {
            // STRICT LOCK CHECK (Backend is Truth)
            if (nextLesson.isLocked) {
                // Safest to always block locked content.
                setShowLockedAlert(true);
                return;
            }

            const type = nextLesson.lessonType || 'read';
            const navParams = {
                courseId,
                lessonId: nextLesson.lessonId,
                lessonType: type,
                viewOnly,
                title: nextLesson.name || nextLesson.title,
                duration: nextLesson.duration
            };

            if (type === 'quiz' || type === 'graded' || type === 'nongraded') {
                navigation.navigate('AutomotiveQuizInstructions', navParams);
            } else {
                navigation.navigate('ReadDifferentPlayers', navParams);
            }
        } else {
            navigation.navigate('ReadingCompletion', { courseId, lessonId, viewOnly });
        }
    };


    const renderVideoPlayer = () => {
        if (!videoSource) return null;
        const playerHeight = width * (9 / 16);

        if (!isPlaying) {
            return (
                <TouchableOpacity
                    style={{ width: '100%', height: playerHeight, backgroundColor: '#0f172a', justifyContent: 'center', alignItems: 'center' }}
                    activeOpacity={0.9}
                    onPress={() => setIsPlaying(true)}
                >
                    {content?.videoThumbnailKey ? (
                        <>
                            <Image
                                source={{ uri: content.videoThumbnailKey }}
                                style={{ width: '100%', height: '100%', position: 'absolute' }}
                                resizeMode="cover"
                            />
                            <View style={{ ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' }} />
                        </>
                    ) : null}
                    <PlayCircle size={64} color="white" fill="rgba(255,255,255,0.2)" />
                </TouchableOpacity>
            );
        }

        if (videoSource.type === 'iframe' || videoSource.type === 'html') {
            const htmlContent = videoSource.type === 'iframe'
                ? `<iframe src="${videoSource.uri}" width="100%" height="100%" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`
                : videoSource.html;

            return (
                <View style={{ width: '100%', height: playerHeight, backgroundColor: 'black', overflow: 'hidden' }}>
                    <WebView
                        source={{
                            html: `
                            <html>
                            <head>
                                <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
                                <style>
                                    * { margin: 0; padding: 0; box-sizing: border-box; }
                                    body { margin: 0; padding: 0; background: black; display: flex; justify-content: center; align-items: center; height: 100vh; width: 100vw; overflow: hidden; }
                                    iframe { width: 100%; height: 100%; border: 0; }
                                </style>
                            </head>
                            <body>${htmlContent}</body>
                            </html>
                        `}}
                        style={{ flex: 1, backgroundColor: 'black' }}
                        allowsFullscreenVideo={true}
                        javaScriptEnabled={true}
                        domStorageEnabled={true}
                        allowsInlineMediaPlayback={true}
                        mediaPlaybackRequiresUserAction={false}
                        scalesPageToFit={true}
                        scrollEnabled={false}
                    />
                </View>
            );
        }

        if (videoSource.type === 'direct' && videoSource.uri) {
            return (
                <View style={{ width: '100%', height: playerHeight, backgroundColor: 'black' }}>
                    <TouchableOpacity
                        activeOpacity={1}
                        style={{ flex: 1 }}
                        onPress={() => setShowControls(prev => !prev)}
                    >
                        <Video
                            ref={videoRef}
                            key={`${lessonId}-${videoSource.uri}`} // Force re-render on lesson change
                            style={{ width: '100%', height: '100%' }}
                            source={{ uri: videoSource.uri }}
                            useNativeControls={false}
                            resizeMode={ResizeMode.CONTAIN}
                            shouldPlay={true}
                            isMuted={isMuted}
                            onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
                            onFullscreenUpdate={async ({ fullscreenUpdate }) => {
                                if (fullscreenUpdate === VideoFullscreenUpdate.PLAYER_DID_PRESENT) {
                                    await ScreenOrientation.unlockAsync();
                                } else if (fullscreenUpdate === VideoFullscreenUpdate.PLAYER_DID_DISMISS) {
                                    await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
                                }
                            }}
                            onLoad={(status) => {
                                if (lastPosition > 0 && videoRef.current) {
                                    videoRef.current.setStatusAsync({ positionMillis: lastPosition * 1000 });
                                }
                            }}
                        />
                        {showControls && (
                            <View style={StyleSheet.absoluteFillObject} pointerEvents="box-none">
                                <LinearGradient
                                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                                    style={{ position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 16, paddingBottom: 12, paddingTop: 40 }}
                                >
                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                                        <View style={{ flex: 1, height: 4, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 2 }}>
                                            <View style={{
                                                width: `${videoStatus?.durationMillis ? (videoStatus.positionMillis / (videoStatus.durationMillis)) * 100 : 0}%`,
                                                height: '100%',
                                                backgroundColor: colors.primaryBlue,
                                                borderRadius: 2
                                            }} />
                                        </View>
                                    </View>

                                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                                            <TouchableOpacity onPress={seekBackward}>
                                                <RotateCcw size={24} color="white" />
                                            </TouchableOpacity>
                                            <TouchableOpacity onPress={togglePlay}>
                                                {videoStatus?.isPlaying ? <Pause size={28} color="white" fill="white" /> : <Play size={28} color="white" fill="white" />}
                                            </TouchableOpacity>
                                            <TouchableOpacity onPress={seekForward}>
                                                <RotateCw size={24} color="white" />
                                            </TouchableOpacity>
                                            <Text style={{ ...typography.p4, color: 'white', fontWeight: '500' }}>
                                                {formatTime(videoStatus?.positionMillis || 0)} / {formatTime(videoStatus?.durationMillis || 0)}
                                            </Text>
                                        </View>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
                                            <TouchableOpacity onPress={() => setIsMuted(prev => !prev)}>
                                                {isMuted ? <VolumeX size={24} color="white" /> : <Volume2 size={24} color="white" />}
                                            </TouchableOpacity>
                                            <TouchableOpacity onPress={toggleFullscreen}><Maximize size={24} color="white" /></TouchableOpacity>
                                            <TouchableOpacity><MoreVertical size={24} color="white" /></TouchableOpacity>
                                        </View>
                                    </View>
                                </LinearGradient>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
            );
        }
        return null;
    };

    const renderTranscript = () => {
        if (!content?.transcript && !content?.html) return <Text style={styles.emptyText}>Transcript not available.</Text>;

        return (
            <View style={styles.transcriptContainer}>
                <View style={styles.transcriptItem}>
                    {/* Removed hardcoded timestamp '00:00' as we don't have granular timestamps from API yet */}
                    <View style={{ flex: 1 }}>
                        <RenderHtml
                            contentWidth={width - 32}
                            source={safeTranscriptSource}
                            baseStyle={styles.transcriptText}
                            tagsStyles={memoizedTagsStyles}
                        />
                    </View>
                </View>
            </View>
        );
    };

    const renderResourceItem = (file: { fileName?: string; fileType?: string; fileUrl?: string; readTime?: string; }, idx: number) => (
        <TouchableOpacity
            key={file.fileUrl || idx}
            style={styles.resourceItem}
            onPress={() => file.fileUrl && Linking.openURL(file.fileUrl)}
        >
            <View style={styles.resourceInfo}>
                <Text style={styles.resourceName} numberOfLines={1}>{file.fileName || 'Untitled Resource'}</Text>
                <Text style={styles.resourceMeta}>{file.fileType || 'PDF'} • {file.readTime || '2 min read'}</Text>
            </View>
            <Download size={18} color={colors.textGrey} />
        </TouchableOpacity>
    );

    const renderTabContent = () => {
        switch (activeTab) {
            case 'transcript': return renderTranscript();
            case 'key_points':
                return (
                    <View style={styles.tabPadding}>
                        <RenderHtml contentWidth={width - 32} source={keyPointsSource} baseStyle={styles.htmlBase} />
                    </View>
                );
            case 'code':
                return (
                    <View style={styles.tabPadding}>
                        {typeof content?.codeSample === 'string' ? (
                            <RenderHtml contentWidth={width - 32} source={codeSource} baseStyle={styles.htmlBase} />
                        ) : (
                            <Text style={styles.emptyText}>Code examples coming soon.</Text>
                        )}
                    </View>
                );
            case 'resources':
                return (
                    <View style={styles.tabPadding}>
                        {typeof content?.supplementaryResources === 'string' ? (
                            <RenderHtml contentWidth={width - 32} source={resourcesSource} baseStyle={styles.htmlBase} />
                        ) : Array.isArray(content?.supplementaryResources) && content.supplementaryResources.length > 0 ? (
                            <View style={{ gap: 12 }}>
                                {content.supplementaryResources.map((file, idx) => renderResourceItem(file, idx))}
                            </View>
                        ) : (
                            <Text style={styles.emptyText}>Resources coming soon.</Text>
                        )}
                    </View>
                );
            default: return null;
        }
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <Header onProfilePress={() => navigation.navigate('Profile')} onLogoPress={() => navigation.navigate('Home')} />
                <LessonSkeleton />
            </SafeAreaView>
        );
    }

    const handleMenuNavigation = (sectionId: string, itemId: string) => {
        setIsMenuVisible(false); // Close menu first

        // Find the lesson in courseData
        let targetLesson = null;
        if (courseData?.module) {
            for (const module of courseData.module) {
                // Check if this module matches the section
                // However, HamburgerMenu usage uses sectionId which comes from transform utils.
                // We should search purely by lessonId (itemId) across all modules as it's unique enough usually.

                const found = module.lessons?.find(l => l.lessonId === itemId);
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
            const navParams = {
                courseId,
                lessonId: itemId,
                lessonType: type,
                viewOnly,
                title: targetLesson.name || targetLesson.title,
                duration: targetLesson.duration
            };

            if (type === 'quiz' || type === 'graded' || type === 'nongraded') {
                navigation.navigate('AutomotiveQuizInstructions', navParams);
            } else if (type === 'assignment') {
                navigation.navigate('AutomotiveAssignmentInstructions', navParams);
            } else {
                navigation.navigate('ReadDifferentPlayers', navParams);
            }
        }
    };

    const isCompleted = content?.completionStatus === 'completed';

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <LockedLessonAlert visible={showLockedAlert} onClose={() => setShowLockedAlert(false)} />
            <Header onProfilePress={() => navigation.navigate('Profile')} onLogoPress={() => navigation.navigate('Home')} />
            <BreadcrumbBar items={['Your Learning Journey', courseData?.name || 'Awareness On Automotive Industry']} />

            <CourseDetailsModuleWidget
                title={courseData?.name || 'Awareness On Automotive Industry'}
                subtitle={content?.name || 'Automotive Industry Value Chain'}
                onHamburgerPress={() => setIsMenuVisible(true)}
            />

            {/* Status Bar */}
            <View style={styles.statusBar}>
                {isCompleted ? (
                    <View style={styles.statusBadge}>
                        <Text style={styles.statusBadgeText}>Completed</Text>
                    </View>
                ) : (
                    <View style={styles.statusBadgeInProgress}>
                        <Text style={styles.statusBadgeTextInProgress}>In Progress</Text>
                    </View>
                )}

                <View style={styles.navArrows}>
                    <TouchableOpacity
                        style={styles.arrowBtn}
                        onPress={handlePrevious}
                        disabled={currentLessonIndex === 0}
                    >
                        <ChevronLeft size={20} color={colors.textGrey} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.arrowBtn, styles.arrowBtnActive]}
                        onPress={handleNextPress}
                    >
                        <ChevronRight size={20} color={colors.white} />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Lesson Title */}
                <View style={styles.articleHeader}>
                    <Text style={styles.mainTitle}>
                        {paramTitle || content?.name}
                    </Text>
                    {((paramLessonType === 'video' || videoSource) && paramDuration) ? (
                        <Text style={styles.durationText}>{paramDuration}</Text>
                    ) : null}
                </View>

                {/* Video Player */}
                {videoSource && (
                    <View style={styles.playerContainer}>
                        {renderVideoPlayer()}
                    </View>
                )}

                {/* Conditional Content: Tabs for Video, Direct for Article */}
                {videoSource ? (
                    <View>
                        {tabs.length > 0 && (
                            <View style={styles.tabsWrapper}>
                                <View style={styles.tabsContainer}>
                                    {tabs.map(tab => (
                                        <TouchableOpacity
                                            key={tab.id}
                                            style={[styles.tabItem, activeTab === tab.id && styles.tabItemActive]}
                                            onPress={() => setActiveTab(tab.id)}
                                        >
                                            <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>
                                                {tab.label}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        )}
                        <View style={styles.contentArea}>
                            {renderTabContent()}
                        </View>
                    </View>
                ) : (
                    <View style={styles.contentArea}>
                        <RenderHtml
                            contentWidth={width - 32}
                            source={mainContentSource}
                            baseStyle={styles.htmlBase}
                            tagsStyles={memoizedTagsStyles}
                        />

                        {/* Dynamic Tabs Section for Articles (e.g. Key Points) */}
                        {tabs.length > 0 && (
                            <View style={{ marginTop: 32 }}>
                                <View style={styles.tabsWrapper}>
                                    <View style={styles.tabsContainer}>
                                        {tabs.map(tab => (
                                            <TouchableOpacity
                                                key={tab.id}
                                                style={[styles.tabItem, activeTab === tab.id && styles.tabItemActive]}
                                                onPress={() => setActiveTab(tab.id)}
                                            >
                                                <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>
                                                    {tab.label}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </View>
                                <View>
                                    {renderTabContent()}
                                </View>
                            </View>
                        )}

                        {/* Fallback Resources (Only if not in tabs) */}
                        {(!tabs.find(t => t.id === 'resources') && Array.isArray(content?.supplementaryResources) && content.supplementaryResources.length > 0) && (
                            <View style={{ marginTop: 32, marginBottom: 8, paddingHorizontal: 0 }}>
                                <Text style={[styles.resourceName, { fontSize: 18, marginBottom: 12 }]}>Resources</Text>
                                {content.supplementaryResources.map((file, idx) => renderResourceItem(file, idx))}
                            </View>
                        )}
                        <View style={styles.bottomActionContainer}>
                            <TouchableOpacity style={styles.completedButton} onPress={handleNextPress}>
                                <Check size={20} color={colors.successGreen} />
                                <Text style={styles.completedButtonText}>Completed</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* Footer Links */}
                <View style={styles.footerLinks}>
                    <TouchableOpacity style={styles.footerLinkItem}>
                        <Star size={18} color={colors.textGrey} />
                        <Text style={styles.footerLinkText}>Give Us Feedback</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.footerLinkItem}>
                        <Flag size={18} color={colors.textGrey} />
                        <Text style={styles.footerLinkText}>Report An Issue</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            <AutomotiveHamburgerMenu
                visible={isMenuVisible}
                onClose={() => setIsMenuVisible(false)}
                title={courseData?.name}
                subtitle=''
                sections={courseSections}
                onItemPress={handleMenuNavigation}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white
    },
    statusBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 14,
        backgroundColor: colors.white,
        borderBottomWidth: 1,
        borderBottomColor: colors.lightGrey,
    },
    statusBadge: {
        backgroundColor: 'rgba(39, 174, 96, 1)',
        borderRadius: 4,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    statusBadgeText: {
        ...typography.s2SemiBold,
        color: colors.white,
        fontSize: 12,
        textTransform: 'capitalize',
    },
    statusBadgeInProgress: {
        backgroundColor: colors.primaryBlue,
        borderRadius: 4,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    statusBadgeTextInProgress: {
        ...typography.s2SemiBold,
        color: colors.white,
        fontSize: 12,
        textTransform: 'capitalize',
    },
    navArrows: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    arrowBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    arrowBtnActive: {
        backgroundColor: colors.primaryBlue,
    },
    resourcesTab: {
        flex: 1,
    },
    resourceItem: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: '#E2E8F0', // Neutral Gray (from input variants look)
        borderRadius: 8,
        padding: 12,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    resourceIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    resourceInfo: {
        flex: 1,
        marginRight: 8,
    },
    resourceName: {
        ...typography.p4SemiBold,
        color: colors.primaryDarkBlue,
        marginBottom: 2,
    },
    resourceMeta: {
        ...typography.s1Regular,
        color: colors.textGrey,
    },
    scrollView: {
        flex: 1
    },
    scrollContent: {
        paddingBottom: 40
    },
    articleHeader: {
        paddingHorizontal: 16,
        paddingVertical: 24,
    },
    mainTitle: {
        ...typography.h5, // Use H5 for large article title
        color: colors.primaryDarkBlue,
        fontWeight: '700',
    },
    playerContainer: {
        width: '100%',
        backgroundColor: '#000',
        marginBottom: 24
    },
    contentArea: {
        paddingHorizontal: 16
    },
    htmlBase: {
        fontSize: 14,
        color: colors.textGrey,
        lineHeight: 22
    },
    h1: { marginBottom: 16, marginTop: 24, fontSize: 24, color: colors.primaryDarkBlue, fontWeight: '700' },
    h2: { marginBottom: 12, marginTop: 20, fontSize: 20, color: colors.primaryDarkBlue, fontWeight: '700' },
    h3: { marginBottom: 8, marginTop: 16, fontSize: 18, color: colors.primaryDarkBlue, fontWeight: '600' },
    p: { marginBottom: 16, lineHeight: 25, color: colors.textGrey, fontSize: 16 },
    ul: { paddingLeft: 20, marginBottom: 16 },
    li: { marginBottom: 12, lineHeight: 24, color: colors.textGrey, fontSize: 16 },
    strong: { color: colors.primaryDarkBlue, fontWeight: '700' },
    img: { borderRadius: 12, marginTop: 16, width: '100%' },
    figcaption: { textAlign: 'center', fontSize: 14, color: colors.textGrey, marginTop: 8, fontStyle: 'italic' },

    bottomActionContainer: {
        paddingHorizontal: 16,
        marginTop: 40,
        marginBottom: 24,
    },
    completedButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(39, 174, 96, 0.05)',
        borderWidth: 1,
        borderColor: 'rgba(39, 174, 96, 1)',
        borderRadius: 8,
        paddingVertical: 14,
        width: '100%',
        gap: 8,
    },
    completedButtonText: {
        ...typography.p4SemiBold,
        color: 'rgba(39, 174, 96, 1)',
        fontSize: 16,
    },
    footerLinks: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
        marginTop: 8,
        paddingBottom: 20,
    },
    footerLinkItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    footerLinkText: {
        ...typography.s1Regular,
        color: colors.textGrey,
        fontSize: 12,
    },

    tabsWrapper: {
        borderBottomWidth: 1,
        borderBottomColor: '#EAECF0',
        marginBottom: 24,
    },
    tabsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 0,
    },
    tabItem: {
        flex: 1,
        paddingVertical: 14,
        alignItems: 'center',
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    tabItemActive: {
        borderBottomColor: colors.primaryBlue,
    },
    tabText: {
        ...typography.p4,
        color: '#667085',
        fontSize: 14,
    },
    tabTextActive: {
        color: colors.primaryBlue,
        fontWeight: '600',
    },
    transcriptContainer: {
        paddingTop: 8,
    },
    transcriptItem: {
        flexDirection: 'row',
        gap: 20,
        marginBottom: 32,
    },
    timestamp: {
        ...typography.s1Regular,
        color: '#667085',
        width: 45,
        marginTop: 2,
    },
    transcriptText: {
        ...typography.p3Regular,
        color: '#475467',
        fontSize: 14,
        lineHeight: 22,
    },
    tabPadding: {
        paddingTop: 8,
    },
    emptyText: {
        ...typography.p4,
        color: colors.textGrey,
        fontStyle: 'italic',
        textAlign: 'center',
        marginTop: 20,
    },
    durationText: {
        ...typography.s1Regular,
        color: colors.textGrey,
        marginTop: 4,
    },
});

export default AutomotiveReadingScreen;
