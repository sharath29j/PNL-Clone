import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { colors, typography } from '../../styles/theme';
import EnrollmentSuggestModal from './EnrollmentSuggestModal';
import CalendarIconSvg from '../../../assets/CalendarIconSvg.svg';
import GlobeIconSvg from '../../../assets/India.svg';
import UsersIconSvg from '../../../assets/mdi_comma.svg';
import Image137Svg from '../../../assets/image 137.svg';

interface RoleHeaderProps {
    data: any;
    roleId?: string;
    onExploreJourney?: () => void;
}

const RoleHeader: React.FC<RoleHeaderProps> = ({ data, roleId, onExploreJourney }) => {
    const [showEnrollModal, setShowEnrollModal] = useState(false);

    const roleData = data?.roleResponse || {};

    // Safely extract fields based on user request schema
    const title = roleData.title || '';
    const description = roleData.description || '';
    const enrolCount = roleData.enrolCount ?? roleData.enrolledStudentsCount ?? 0;
    const lastDate = roleData.lastDate || roleData.lastDateToEnroll || '';
    const startDate = roleData.startDate || '';

    const handleEnrollClick = () => {
        setShowEnrollModal(true);
    };

    const handleConfirmEnroll = () => {
        console.log('Final Enrollment Triggered');
        setShowEnrollModal(false);
    };

    const handleExploreJourney = () => {
        setShowEnrollModal(false);
        if (onExploreJourney) {
            onExploreJourney();
        }
    };

    if (!roleData || Object.keys(roleData).length === 0) return null;

    return (
        <View style={styles.container}>
            <EnrollmentSuggestModal
                visible={showEnrollModal}
                onClose={() => setShowEnrollModal(false)}
                onExplore={handleExploreJourney}
                onEnroll={handleConfirmEnroll}
            />
            <View style={styles.content}>
                <View style={styles.imageContainer}>
                    {Image137Svg ? (
                        <Image137Svg width={140} height={120} />
                    ) : (
                        <View style={{ height: 120, width: 140, backgroundColor: '#cceeff' }} />
                    )}
                </View>

                <View style={styles.roleBadge}>
                    <Text style={styles.roleBadgeText}>ROLE</Text>
                </View>

                <Text style={styles.title}>{title}</Text>

                <Text style={styles.description}>
                    {description}
                </Text>

                <View style={styles.statsContainer}>
                    {lastDate ? (
                        <View style={styles.statItem}>
                            <View style={styles.iconWrapper}>
                                {CalendarIconSvg ? <CalendarIconSvg width={18} height={18} fill={colors.textGrey} /> : null}
                            </View>
                            <Text style={styles.statText}>Last date to enroll {lastDate}</Text>
                        </View>
                    ) : null}

                    <View style={[styles.statItem, { marginTop: 12 }]}>
                        <View style={styles.row}>
                            <View style={styles.statSubItem}>
                                <View style={styles.iconWrapper}>
                                    {GlobeIconSvg ? <GlobeIconSvg width={18} height={18} /> : null}
                                </View>
                                <Text style={styles.statText}>{roleData.roleLanguage || 'English'}</Text>
                            </View>

                            <View style={[styles.statSubItem, { marginLeft: 24 }]}>
                                <View style={styles.iconWrapper}>
                                    {UsersIconSvg ? <UsersIconSvg width={18} height={18} fill={colors.textGrey} /> : null}
                                </View>
                                <Text style={styles.statText}>{enrolCount?.toLocaleString() || '14,343'} students enrolled</Text>
                            </View>
                        </View>
                    </View>
                </View>

                <TouchableOpacity style={styles.primaryButton} onPress={handleExploreJourney}>
                    <Text style={styles.primaryButtonText}>Explore Learning Journey</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.secondaryButton} onPress={handleEnrollClick}>
                    <Text style={styles.secondaryButtonText}>Enroll Now</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#d7f4ff', // Exact background from Figma
        paddingHorizontal: 16,
        paddingVertical: 24,
    },
    content: {
        width: '100%',
    },
    imageContainer: {
        marginBottom: 20,
        height: 120,
        justifyContent: 'center',
    },
    roleBadge: {
        backgroundColor: '#beedff',
        paddingHorizontal: 8,
        paddingVertical: 6,
        borderRadius: 4,
        alignSelf: 'flex-start',
        marginBottom: 20,
    },
    roleBadgeText: {
        ...typography.s2SemiBold, // Inter Medium 12px roughly
        color: '#0b6aea',
        letterSpacing: 0.6,
        fontSize: 12,
    },
    title: {
        ...typography.h6, // Inter Bold 20px
        color: '#00213d',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 12,
    },
    description: {
        ...typography.p4, // Inter Regular 14px
        color: '#525252', // Darker grey for readability on light blue
        lineHeight: 20,
        marginBottom: 26,
    },
    statsContainer: {
        marginBottom: 32,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconWrapper: {
        width: 18,
        height: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statSubItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statText: {
        ...typography.p4,
        color: '#525252',
        marginLeft: 8,
    },
    primaryButton: {
        backgroundColor: '#0b6aea',
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
        marginBottom: 12,
    },
    primaryButtonText: {
        ...typography.p4SemiBold, // Inter SemiBold 14px
        color: colors.white,
    },
    secondaryButton: {
        backgroundColor: '#d7f4ff', // Matching container bg but it looks like it has a white/light tint in design
        borderWidth: 1,
        borderColor: '#0b6aea',
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
    },
    secondaryButtonText: {
        ...typography.p4SemiBold,
        color: '#0b6aea',
    },
});

export default RoleHeader;
