import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { colors, typography } from '../../styles/theme';
import { Video, ResizeMode } from 'expo-av';
import { WebView } from 'react-native-webview';
import PlayCircleSvg from '../../../assets/rightsideArrow.svg'; // Using rightside arrow specifically for play button
import VideoThumbnailSvg from '../../../assets/Frame 16385.svg';

interface DayInLifeVideoProps {
    data: any;
}

const DayInLifeVideo: React.FC<DayInLifeVideoProps> = ({ data }) => {
    const [isPlaying, setIsPlaying] = useState(false);

    // According to user: Data shape is { "videoUrl": "...", "title": "...", "description": "..." }
    const videoUrl = data?.videoUrl || '';
    const title = data?.title || 'Day in the Life of an ADAS AI/ ML Engineer';
    const description = data?.description || 'Discover what a typical day looks like for an ADAS Engineer, who works at the forefront of automotive technology to design, develop, and test advanced driver assistance systems.';

    if (!videoUrl) return null;

    const isYoutube = videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be');

    const renderPlayer = () => {
        if (isYoutube) {
            let embedUrl = videoUrl;
            if (videoUrl.includes('watch?v=')) {
                embedUrl = videoUrl.replace('watch?v=', 'embed/');
            }
            return (
                <WebView
                    style={styles.fullVideo}
                    javaScriptEnabled={true}
                    domStorageEnabled={true}
                    source={{ uri: embedUrl }}
                />
            );
        }

        return (
            <Video
                source={{ uri: videoUrl }}
                rate={1.0}
                volume={1.0}
                isMuted={false}
                resizeMode={ResizeMode.CONTAIN}
                shouldPlay
                useNativeControls
                style={styles.fullVideo}
            />
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.description}>
                    {description}
                </Text>
            </View>

            <View style={styles.videoContainer}>
                {isPlaying ? (
                    renderPlayer()
                ) : (
                    <TouchableOpacity
                        style={styles.thumbnailWrapper}
                        activeOpacity={0.9}
                        onPress={() => setIsPlaying(true)}
                    >
                        {VideoThumbnailSvg ? (
                            <VideoThumbnailSvg width="100%" height="100%" />
                        ) : (
                            <View style={styles.videoPlaceholder} />
                        )}
                        <View style={styles.overlay} />
                        <View style={styles.playButtonOverlay}>
                            <View style={styles.playCircle}>
                                {PlayCircleSvg ? <PlayCircleSvg width={24} height={24} fill={colors.white} /> : null}
                            </View>
                        </View>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.white,
        paddingHorizontal: 16,
        paddingVertical: 24,
        borderWidth: 1,
        borderColor: colors.lightGrey,
    },
    header: {
        marginBottom: 16,
    },
    title: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
        lineHeight: 23,
        marginBottom: 6,
    },
    description: {
        ...typography.p4,
        color: colors.textGrey,
        lineHeight: 20,
    },
    videoContainer: {
        width: '100%',
        height: 171,
        borderRadius: 8,
        overflow: 'hidden',
        position: 'relative',
        backgroundColor: '#00213d',
    },
    thumbnailWrapper: {
        flex: 1,
    },
    videoPlaceholder: {
        flex: 1,
        backgroundColor: '#00213d',
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.2)',
    },
    playButtonOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
    },
    playCircle: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 3,
    },
    fullVideo: {
        width: '100%',
        height: '100%',
    },
});

export default DayInLifeVideo;
