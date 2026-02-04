import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { colors, typography } from '../../styles/theme';

const RoleTabs: React.FC = () => {
    // These remain as UI anchors for internal navigation/filtering
    const tabs = ['About', 'Outcomes', 'Trajectory', 'Responsibilities', 'Insights'];
    const [activeTab, setActiveTab] = useState('About');

    return (
        <View style={styles.container}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {tabs.map((tab) => (
                    <TouchableOpacity
                        key={tab}
                        style={styles.tab}
                        onPress={() => setActiveTab(tab)}
                    >
                        <Text style={[
                            styles.tabText,
                            activeTab === tab ? styles.activeTabText : styles.inactiveTabText
                        ]}>
                            {tab}
                        </Text>
                        {activeTab === tab && (
                            <View style={styles.activeIndicator} />
                        )}
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.white,
        paddingHorizontal: 16,
        paddingTop: 6,
        borderBottomWidth: 1,
        borderBottomColor: colors.lightGrey,
    },
    scrollContent: {
        flexDirection: 'row',
        gap: 28,
    },
    tab: {
        paddingBottom: 12,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    tabText: {
        fontSize: 14,
        lineHeight: 20,
    },
    activeTabText: {
        ...typography.p4SemiBold,
        color: colors.primaryBlue,
    },
    inactiveTabText: {
        ...typography.p4,
        color: colors.textGrey,
    },
    activeIndicator: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 2,
        backgroundColor: colors.primaryBlue,
    },
});

export default RoleTabs;
