import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { colors, typography } from '../../styles/theme';

interface RoleSkillsProps {
    data: any;
}

const RoleSkills: React.FC<RoleSkillsProps> = ({ data }) => {
    // According to user: Data shape is { "skillsResponse": { "skillsCategories": { "Technical Skills": [...], ... } } }
    const skillsCategories = data?.skillsResponse?.skillsCategories || {};
    const categories = Object.keys(skillsCategories);

    const [activeTab, setActiveTab] = useState(categories[0] || '');

    // Set initial active tab if categories exist
    React.useEffect(() => {
        if (categories.length > 0 && !activeTab) {
            setActiveTab(categories[0]);
        }
    }, [categories]);

    if (categories.length === 0) return null;

    const currentSkills = skillsCategories[activeTab] || [];

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Skills Required</Text>

            <View style={styles.tabsWrapper}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.tabsContainer}
                >
                    {categories.map((cat, index) => (
                        <TouchableOpacity
                            key={index}
                            style={styles.tab}
                            onPress={() => setActiveTab(cat)}
                        >
                            <Text style={[
                                styles.tabText,
                                activeTab === cat ? styles.activeTabText : styles.inactiveTabText
                            ]}>
                                {cat}
                            </Text>
                            {activeTab === cat && (
                                <View style={styles.activeIndicator} />
                            )}
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            <View style={styles.skillsGrid}>
                {currentSkills.map((skill: string, index: number) => (
                    <View key={index} style={styles.skillChip}>
                        <Text style={styles.skillText}>{skill}</Text>
                    </View>
                ))}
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
    title: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
        marginBottom: 16,
    },
    tabsWrapper: {
        borderBottomWidth: 1,
        borderBottomColor: colors.lightGrey,
        marginBottom: 24,
    },
    tabsContainer: {
        flexDirection: 'row',
        gap: 24,
    },
    tab: {
        paddingBottom: 12,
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
    skillsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    skillChip: {
        backgroundColor: '#e6f3ff',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 20,
    },
    skillText: {
        ...typography.p4,
        color: colors.textGrey,
    },
});

export default RoleSkills;
