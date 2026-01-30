import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { colors } from '../../../styles/theme';
import { BaseSkeleton as ShimmerWrapper, SkeletonBox } from '../../../components/common/ExpoSkeletonLoaders';

/**
 * Base Skeleton Component with pulse animation
 */
/**
 * Base Skeleton Component Adapter
 */
const BaseSkeleton: React.FC<{
    width?: number | string;
    height?: number | string;
    borderRadius?: number;
    style?: any;
}> = ({ width = '100%', height = 20, borderRadius = 4, style }) => (
    <SkeletonBox style={[{ width, height, borderRadius }, style]} />
);

/**
 * Profile Screen Skeleton
 * Matches: ProfileScreen with all sections
 */
export const ProfileScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                {/* Breadcrumb */}
                <View style={styles.breadcrumbContainer}>
                    <BaseSkeleton width={150} height={16} />
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Avatar section */}
                    <View style={styles.avatarSection}>
                        <BaseSkeleton width={80} height={80} borderRadius={40} />
                        <View style={{ flex: 1, marginLeft: 16 }}>
                            <BaseSkeleton width="70%" height={20} style={{ marginBottom: 8 }} />
                            <BaseSkeleton width="50%" height={14} />
                        </View>
                    </View>

                    {/* Personal Details Section */}
                    <View style={styles.sectionCard}>
                        <View style={styles.sectionHeader}>
                            <BaseSkeleton width={150} height={18} />
                            <BaseSkeleton width={60} height={14} borderRadius={12} />
                        </View>
                        {[...Array(8)].map((_, i) => (
                            <View key={i} style={styles.fieldRow}>
                                <BaseSkeleton width={100} height={14} style={{ marginBottom: 4 }} />
                                <BaseSkeleton width="80%" height={16} />
                            </View>
                        ))}

                        {/* Languages table */}
                        <View style={styles.languagesSection}>
                            <BaseSkeleton width={100} height={16} style={{ marginBottom: 12 }} />
                            <View style={styles.tableHeader}>
                                <BaseSkeleton width={80} height={14} />
                                <BaseSkeleton width={80} height={14} />
                                <BaseSkeleton width={80} height={14} />
                            </View>
                            {[...Array(2)].map((_, i) => (
                                <View key={i} style={styles.tableRow}>
                                    <BaseSkeleton width={80} height={14} />
                                    <BaseSkeleton width={80} height={14} />
                                    <BaseSkeleton width={80} height={14} />
                                </View>
                            ))}
                        </View>
                    </View>

                    {/* Education Details Section */}
                    <View style={styles.sectionCard}>
                        <View style={styles.sectionHeader}>
                            <BaseSkeleton width={180} height={18} />
                            <BaseSkeleton width={60} height={14} borderRadius={12} />
                        </View>
                        {[...Array(2)].map((_, i) => (
                            <View key={i} style={styles.educationCard}>
                                <View style={styles.cardHeader}>
                                    <View style={{ flex: 1 }}>
                                        <BaseSkeleton width="80%" height={16} style={{ marginBottom: 8 }} />
                                        <BaseSkeleton width="60%" height={14} />
                                    </View>
                                    <View style={styles.cardActions}>
                                        <BaseSkeleton width={24} height={24} borderRadius={12} />
                                        <BaseSkeleton width={24} height={24} borderRadius={12} />
                                    </View>
                                </View>
                            </View>
                        ))}
                    </View>

                    {/* Work Experience Section */}
                    <View style={styles.sectionCard}>
                        <View style={styles.sectionHeader}>
                            <BaseSkeleton width={220} height={18} />
                            <BaseSkeleton width={60} height={14} borderRadius={12} />
                        </View>
                        {[...Array(2)].map((_, i) => (
                            <View key={i} style={styles.workCard}>
                                <View style={styles.cardHeader}>
                                    <View style={{ flex: 1 }}>
                                        <BaseSkeleton width="70%" height={16} style={{ marginBottom: 6 }} />
                                        <BaseSkeleton width="50%" height={14} style={{ marginBottom: 6 }} />
                                        <BaseSkeleton width="40%" height={12} />
                                    </View>
                                    <View style={styles.cardActions}>
                                        <BaseSkeleton width={24} height={24} borderRadius={12} />
                                        <BaseSkeleton width={24} height={24} borderRadius={12} />
                                    </View>
                                </View>
                            </View>
                        ))}
                    </View>

                    {/* Technical Competencies Section */}
                    <View style={styles.sectionCard}>
                        <View style={styles.sectionHeader}>
                            <BaseSkeleton width={200} height={18} />
                            <BaseSkeleton width={60} height={14} borderRadius={12} />
                        </View>
                        <View style={styles.skillsGrid}>
                            {[...Array(8)].map((_, i) => (
                                <BaseSkeleton key={i} width={90} height={32} borderRadius={16} />
                            ))}
                        </View>
                    </View>

                    {/* Certificates Section */}
                    <View style={styles.sectionCard}>
                        <View style={styles.sectionHeader}>
                            <BaseSkeleton width={120} height={18} />
                            <BaseSkeleton width={60} height={14} borderRadius={12} />
                        </View>
                        {[...Array(2)].map((_, i) => (
                            <View key={i} style={styles.certificateCard}>
                                <View style={styles.cardHeader}>
                                    <View style={{ flex: 1 }}>
                                        <BaseSkeleton width="75%" height={16} style={{ marginBottom: 6 }} />
                                        <BaseSkeleton width="55%" height={14} style={{ marginBottom: 6 }} />
                                        <BaseSkeleton width="35%" height={12} />
                                    </View>
                                    <View style={styles.cardActions}>
                                        <BaseSkeleton width={24} height={24} borderRadius={12} />
                                        <BaseSkeleton width={24} height={24} borderRadius={12} />
                                    </View>
                                </View>
                            </View>
                        ))}
                    </View>
                </ScrollView>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Edit Profile Screen Skeleton
 * Matches: EditPersonalDetailsScreen, EditEducationDetailsScreen, etc.
 */
export const EditProfileScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                {/* Breadcrumb */}
                <View style={styles.breadcrumbContainer}>
                    <BaseSkeleton width={180} height={16} />
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Form fields */}
                    {[...Array(6)].map((_, i) => (
                        <View key={i} style={styles.formField}>
                            <BaseSkeleton width={120} height={14} style={{ marginBottom: 8 }} />
                            <BaseSkeleton width="100%" height={48} borderRadius={8} />
                        </View>
                    ))}

                    {/* Save button */}
                    <View style={{ marginTop: 24 }}>
                        <BaseSkeleton width="100%" height={48} borderRadius={8} />
                    </View>
                </ScrollView>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Assignment Submitted Success Screen Skeleton
 * Matches: AssignmentSubmittedSuccessScreen
 */
export const AssignmentSubmittedSuccessScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                <View style={styles.centeredContent}>
                    {/* Success icon */}
                    <BaseSkeleton width={140} height={140} borderRadius={70} style={{ marginBottom: 24 }} />

                    {/* Title */}
                    <BaseSkeleton width={220} height={24} style={{ marginBottom: 12 }} />

                    {/* Description */}
                    <BaseSkeleton width="85%" height={16} style={{ marginBottom: 8 }} />
                    <BaseSkeleton width="75%" height={16} style={{ marginBottom: 32 }} />

                    {/* Info card */}
                    <View style={styles.infoCard}>
                        <BaseSkeleton width={120} height={16} style={{ marginBottom: 12 }} />
                        <BaseSkeleton width={180} height={20} />
                    </View>
                </View>

                {/* Bottom button */}
                <View style={styles.footer}>
                    <BaseSkeleton width="100%" height={44} borderRadius={8} />
                </View>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Login Screen Skeleton
 * Matches: LoginScreen
 */
export const LoginScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                <View style={styles.authContent}>
                    {/* Logo */}
                    <View style={styles.logoContainer}>
                        <BaseSkeleton width={120} height={80} borderRadius={8} />
                    </View>

                    {/* Title */}
                    <BaseSkeleton width={180} height={28} style={{ marginBottom: 12 }} />
                    <BaseSkeleton width="70%" height={16} style={{ marginBottom: 32 }} />

                    {/* Form fields */}
                    <View style={styles.formField}>
                        <BaseSkeleton width={100} height={14} style={{ marginBottom: 8 }} />
                        <BaseSkeleton width="100%" height={48} borderRadius={8} />
                    </View>
                    <View style={styles.formField}>
                        <BaseSkeleton width={100} height={14} style={{ marginBottom: 8 }} />
                        <BaseSkeleton width="100%" height={48} borderRadius={8} />
                    </View>

                    {/* Forgot password */}
                    <View style={{ alignSelf: 'flex-end', marginBottom: 24 }}>
                        <BaseSkeleton width={140} height={14} />
                    </View>

                    {/* Login button */}
                    <BaseSkeleton width="100%" height={48} borderRadius={8} style={{ marginBottom: 16 }} />

                    {/* Sign up link */}
                    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
                        <BaseSkeleton width={120} height={14} />
                        <BaseSkeleton width={60} height={14} />
                    </View>
                </View>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Sign Up Screen Skeleton
 * Matches: PersonalDetailsScreen, EducationDetailsScreen, etc.
 */
export const SignUpScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                <ScrollView contentContainerStyle={styles.authScrollContent}>
                    {/* Logo */}
                    <View style={styles.logoContainer}>
                        <BaseSkeleton width={100} height={70} borderRadius={8} />
                    </View>

                    {/* Title */}
                    <BaseSkeleton width={200} height={24} style={{ marginBottom: 32 }} />

                    {/* Form fields */}
                    {[...Array(5)].map((_, i) => (
                        <View key={i} style={styles.formField}>
                            <BaseSkeleton width={140} height={14} style={{ marginBottom: 8 }} />
                            <BaseSkeleton width="100%" height={48} borderRadius={8} />
                        </View>
                    ))}

                    {/* Submit button */}
                    <BaseSkeleton width="100%" height={48} borderRadius={8} style={{ marginTop: 24, marginBottom: 16 }} />

                    {/* Terms */}
                    <BaseSkeleton width="90%" height={12} style={{ alignSelf: 'center' }} />
                </ScrollView>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Verification OTP Screen Skeleton
 * Matches: VerificationOTPScreen
 */
export const VerificationOTPScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                <View style={styles.authContent}>
                    {/* Back button */}
                    <View style={{ alignSelf: 'flex-start', marginBottom: 24 }}>
                        <BaseSkeleton width={40} height={40} borderRadius={20} />
                    </View>

                    {/* Title */}
                    <BaseSkeleton width={200} height={28} style={{ marginBottom: 12 }} />
                    <BaseSkeleton width="80%" height={16} style={{ marginBottom: 8 }} />
                    <BaseSkeleton width="70%" height={16} style={{ marginBottom: 32 }} />

                    {/* OTP inputs */}
                    <View style={styles.otpContainer}>
                        {[...Array(4)].map((_, i) => (
                            <BaseSkeleton key={i} width={60} height={60} borderRadius={8} />
                        ))}
                    </View>

                    {/* Resend code */}
                    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 24, marginBottom: 32 }}>
                        <BaseSkeleton width={140} height={14} />
                        <BaseSkeleton width={80} height={14} />
                    </View>

                    {/* Verify button */}
                    <BaseSkeleton width="100%" height={48} borderRadius={8} />
                </View>
            </View>
        </ShimmerWrapper>
    );
};

/**
 * Account Created Success Screen Skeleton
 * Matches: AccountCreatedSuccessScreen
 */
export const AccountCreatedSuccessScreenSkeleton: React.FC = () => {
    return (
        <ShimmerWrapper>
            <View style={styles.container}>
                <View style={styles.centeredContent}>
                    {/* Success icon */}
                    <BaseSkeleton width={160} height={160} borderRadius={80} style={{ marginBottom: 32 }} />

                    {/* Title */}
                    <BaseSkeleton width={240} height={28} style={{ marginBottom: 16 }} />

                    {/* Description */}
                    <BaseSkeleton width="80%" height={16} style={{ marginBottom: 8 }} />
                    <BaseSkeleton width="70%" height={16} />
                </View>

                {/* Bottom button */}
                <View style={styles.footer}>
                    <BaseSkeleton width="100%" height={48} borderRadius={8} />
                </View>
            </View>
        </ShimmerWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.mainBgGrey,
    },
    scrollContent: {
        padding: 16,
        gap: 16,
    },
    breadcrumbContainer: {
        padding: 16,
        backgroundColor: colors.white,
        borderBottomWidth: 1,
        borderBottomColor: colors.lightGrey,
    },
    avatarSection: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: colors.white,
        borderRadius: 8,
    },
    sectionCard: {
        padding: 20,
        backgroundColor: colors.white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        gap: 16,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    fieldRow: {
        gap: 4,
    },
    languagesSection: {
        marginTop: 16,
    },
    tableHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: colors.lightGrey,
    },
    tableRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.lightGrey,
    },
    educationCard: {
        padding: 16,
        backgroundColor: colors.mainBgGrey,
        borderRadius: 8,
    },
    workCard: {
        padding: 16,
        backgroundColor: colors.mainBgGrey,
        borderRadius: 8,
    },
    certificateCard: {
        padding: 16,
        backgroundColor: colors.mainBgGrey,
        borderRadius: 8,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    cardActions: {
        flexDirection: 'row',
        gap: 12,
    },
    skillsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    formField: {
        marginBottom: 16,
    },
    footer: {
        padding: 16,
        backgroundColor: colors.white,
        borderTopWidth: 1,
        borderTopColor: colors.lightGrey,
    },
    centeredContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    infoCard: {
        padding: 20,
        backgroundColor: colors.white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.lightGrey,
        alignItems: 'center',
        width: '100%',
    },
    authContent: {
        flex: 1,
        padding: 24,
        justifyContent: 'center',
    },
    authScrollContent: {
        padding: 24,
        gap: 16,
    },
    logoContainer: {
        alignSelf: 'center',
        marginBottom: 32,
    },
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
    },
});
