import React, { useEffect } from 'react';
import { View, Text, StyleSheet, SectionList, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors, typography } from '../../styles/theme';
import useProfileStore from '../../core/store/useProfileStore';
import Header from '../../features/home/components/Header';
import NotificationItem from '../components/NotificationItem';
import CrossIcon from '../../../assets/CrossIcon.svg';

const NotificationScreen: React.FC = () => {
    const navigation = useNavigation();
    const { notifications, loading, initializeHome, markNotificationAsRead } = useProfileStore();

    // Grouping logic for SectionList - Always show sections with placeholders if empty
    const sections = [
        {
            title: 'Today',
            data: (notifications?.today && notifications.today.length > 0)
                ? notifications.today
                : [{ id: 'empty-today', type: 'empty' }]
        },
        {
            title: 'Last 7 days',
            data: (notifications?.yesterday && notifications.yesterday.length > 0)
                ? notifications.yesterday
                : [{ id: 'empty-7days', type: 'empty' }]
        },
        {
            title: 'Older',
            data: (notifications?.older && notifications.older.length > 0)
                ? notifications.older
                : [{ id: 'empty-older', type: 'empty' }]
        },
    ];

    const handleRefresh = () => {
        initializeHome();
    };

    const handleItemPress = (item: any) => {
        // Mark as read
        if (!item.isRead) {
            markNotificationAsRead(item.id);
        }

        // Navigation could happen here if notification has a link
        // For now, it just marks as read
    };

    const handleGoBack = () => {
        navigation.goBack();
    };

    const renderSectionHeader = ({ section: { title } }: any) => (
        <View style={styles.sectionHeader}>
            <Text style={styles.sectionHeaderText}>{title}</Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <Header
                onLogoPress={() => navigation.navigate('Home' as never)}
                onProfilePress={() => navigation.navigate('Profile' as never)}
            />

            <View style={styles.content}>
                <Text style={styles.pageTitle}>Notifications</Text>

                <SectionList
                    sections={sections}
                    keyExtractor={(item, index) => item.id || index.toString()}
                    renderItem={({ item }) => {
                        if (item.type === 'empty') {
                            return (
                                <View style={styles.emptySectionContainer}>
                                    <Text style={styles.emptySectionText}>No new notifications</Text>
                                </View>
                            );
                        }

                        return (
                            <NotificationItem
                                id={item.id}
                                title={item.title}
                                description={item.message || item.description}
                                timestamp={item.time || '2 min ago'} // Fallback timestamp
                                isRead={item.isRead}
                                onPress={() => handleItemPress(item)}
                            />
                        );
                    }}
                    renderSectionHeader={renderSectionHeader}
                    contentContainerStyle={styles.listContent}
                    stickySectionHeadersEnabled={false}
                    refreshControl={
                        <RefreshControl refreshing={loading} onRefresh={handleRefresh} />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <CrossIcon width={48} height={48} color={colors.textGrey} style={{ marginBottom: 16 }} />
                            <Text style={styles.emptyText}>No new notifications</Text>
                        </View>
                    }
                />
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    content: {
        flex: 1,
        paddingHorizontal: 16,
    },
    pageTitle: {
        ...typography.h5,
        color: colors.primaryDarkBlue,
        marginVertical: 16,
    },
    listContent: {
        paddingBottom: 24,
    },
    sectionHeader: {
        backgroundColor: colors.white,
        paddingTop: 16,
        paddingBottom: 8,
    },
    sectionHeaderText: {
        ...typography.s1Regular, // Small text
        color: '#667085', // Grey text
        fontWeight: '500',
    },
    emptyContainer: {
        padding: 24,
        alignItems: 'center',
    },
    emptyText: {
        color: colors.textGrey,
    },
    emptySectionContainer: {
        paddingVertical: 12,
        paddingHorizontal: 4,
    },
    emptySectionText: {
        ...typography.s1Regular,
        color: colors.placeholderGrey,
        fontStyle: 'italic',
    },
});

export default NotificationScreen;
