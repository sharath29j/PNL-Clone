import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { colors, typography } from '../../styles/theme';
import BeepBeepMediumVehicle from '../../../assets/Beep Beep Medium Vehicle.svg';
import RightArrowIcon from '../../../assets/rightsideArrow.svg';
import LeftArrowIcon from '../../../assets/LeftArrowIcon.svg';

interface CareerTrajectoryProps {
    data: any;
}

const CareerTrajectory: React.FC<CareerTrajectoryProps> = ({ data }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    // According to user: Data is an array [ { "title": "...", "description": "...", "experience": 0 } ]
    const trajectoryItems = Array.isArray(data) ? data : [];

    if (trajectoryItems.length === 0) return null;

    const currentItem = trajectoryItems[currentIndex];

    const handleNext = () => {
        if (currentIndex < trajectoryItems.length - 1) {
            setCurrentIndex(currentIndex + 1);
        }
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
        }
    };

    // Experience driven label logic
    const experienceValue = currentItem.experience;
    const experienceLabel = typeof experienceValue === 'number' ? `${experienceValue} years` : (experienceValue || 'N/A');

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Career Trajectory</Text>
                <Text style={styles.description}>
                    Follow the progression and milestones of this career path.
                </Text>
            </View>

            <View style={styles.carouselContainer}>
                <View style={[styles.circle, styles.topCircle]}>
                    <Text style={styles.expTitle}>{experienceLabel}</Text>
                    <Text style={styles.expSub}>Minimum Experience</Text>
                </View>

                <View style={styles.connector} />

                <View style={[styles.circle, styles.mainCircle]}>
                    {/* Placeholder illustration as assets are not dynamic from API in this case */}
                    {currentItem.imageUrl ? (
                        <Image source={{ uri: currentItem.imageUrl }} style={styles.backendTrajectoryImage} />
                    ) : (
                        BeepBeepMediumVehicle ? <BeepBeepMediumVehicle width={100} height={80} /> : <View style={{ width: 100, height: 80 }} />
                    )}
                </View>

                <View style={styles.content}>
                    <Text style={styles.roleTitle}>{currentItem.title || currentItem.role}</Text>
                    <Text style={styles.roleDescription}>{currentItem.description}</Text>
                </View>

                <View style={styles.navigation}>
                    <TouchableOpacity
                        style={[styles.navButton, currentIndex === 0 && styles.disabledNav]}
                        onPress={handlePrev}
                        disabled={currentIndex === 0}
                    >
                        {LeftArrowIcon ? <LeftArrowIcon width={24} height={24} /> : null}
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.navButton, currentIndex === trajectoryItems.length - 1 && styles.disabledNav]}
                        onPress={handleNext}
                        disabled={currentIndex === trajectoryItems.length - 1}
                    >
                        {RightArrowIcon ? <RightArrowIcon width={24} height={24} /> : null}
                    </TouchableOpacity>
                </View>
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
        marginBottom: 32,
    },
    title: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
        marginBottom: 8,
    },
    description: {
        ...typography.p4,
        color: colors.textGrey,
    },
    carouselContainer: {
        alignItems: 'center',
    },
    circle: {
        borderRadius: 100,
        borderWidth: 1,
        borderColor: '#e8e8e8',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.white,
    },
    topCircle: {
        width: 120,
        height: 120,
        backgroundColor: '#f9fbff',
    },
    mainCircle: {
        width: 160,
        height: 160,
        marginTop: -10,
        zIndex: 2,
        overflow: 'hidden',
    },
    backendTrajectoryImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'contain',
    },
    connector: {
        width: 1,
        height: 40,
        backgroundColor: '#e8e8e8',
        marginTop: -20,
    },
    expTitle: {
        ...typography.s2SemiBold,
        color: colors.primaryDarkBlue,
        fontSize: 14,
    },
    expSub: {
        ...typography.s1Regular,
        color: colors.textGrey,
        fontSize: 10,
        textAlign: 'center',
    },
    content: {
        marginTop: 24,
        alignItems: 'center',
    },
    roleTitle: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
        marginBottom: 12,
        fontSize: 18,
    },
    roleDescription: {
        ...typography.p4,
        color: colors.textGrey,
        textAlign: 'center',
        paddingHorizontal: 20,
        lineHeight: 20,
    },
    navigation: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 24,
    },
    navButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: '#0f62fe',
        alignItems: 'center',
        justifyContent: 'center',
    },
    disabledNav: {
        borderColor: colors.lightGrey,
        opacity: 0.5,
    },
});

export default CareerTrajectory;
