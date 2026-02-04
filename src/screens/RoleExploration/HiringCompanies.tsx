import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { colors, typography } from '../../styles/theme';
import { SvgUri } from 'react-native-svg';

interface HiringCompaniesProps {
    data: any;
}

const HiringCompanies: React.FC<HiringCompaniesProps> = ({ data }) => {
    // According to user request: traverse hiringResponse object keys dynamically
    const hiringResponse = data?.hiringResponse || {};
    const categories = Object.keys(hiringResponse);

    const [activeTab, setActiveTab] = useState(categories[0] || '');

    // Set initial active tab if categories change or initial load
    React.useEffect(() => {
        if (categories.length > 0 && (!activeTab || !hiringResponse[activeTab])) {
            setActiveTab(categories[0]);
        }
    }, [categories]);

    if (categories.length === 0) return null;

    const currentCompanies = hiringResponse[activeTab] || [];

    const CompanyLogo = ({ uri, name }: { uri: string; name: string }) => {
        if (!uri) {
            return (
                <View style={styles.logoPlaceholder}>
                    <Text style={styles.placeholderText}>{name}</Text>
                </View>
            );
        }

        const isSvg = uri.toLowerCase().includes('.svg');

        if (isSvg) {
            return (
                <View style={styles.logoImageContainer}>
                    <SvgUri
                        uri={uri}
                        width="100%"
                        height="100%"
                        onError={(err) => console.warn('SVG Load Error:', err)}
                    />
                </View>
            );
        }

        return (
            <Image
                source={{ uri }}
                style={styles.logoImage}
                resizeMode="contain"
            />
        );
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Top Companies Hiring</Text>

            <View style={styles.tabsWrapper}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.tabsContainer}
                >
                    {categories.map((cat) => (
                        <TouchableOpacity
                            key={cat}
                            style={styles.tab}
                            onPress={() => setActiveTab(cat)}
                        >
                            <Text style={[
                                styles.tabText,
                                activeTab === cat ? styles.activeTabText : styles.inactiveTabText
                            ]}>
                                {cat} ({hiringResponse[cat]?.length || 0})
                            </Text>
                            {activeTab === cat && <View style={styles.activeIndicator} />}
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            <View style={styles.logosGrid}>
                {currentCompanies.map((company: any, index: number) => (
                    <View key={index} style={styles.logoItem}>
                        <CompanyLogo
                            uri={company.company_logo}
                            name={company.company_name}
                        />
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
        marginBottom: 20,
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
        ...typography.p4,
        fontSize: 14,
    },
    activeTabText: {
        ...typography.p4SemiBold,
        color: colors.primaryBlue,
    },
    inactiveTabText: {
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
    logosGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 20,
        alignItems: 'center',
        justifyContent: 'flex-start',
    },
    logoItem: {
        width: 80,
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoImageContainer: {
        width: '100%',
        height: '100%',
    },
    logoImage: {
        width: '100%',
        height: '100%',
    },
    logoPlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: '#f5f5f5',
        borderRadius: 4,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 4,
    },
    placeholderText: {
        fontSize: 10,
        color: colors.textGrey,
        textAlign: 'center',
        fontWeight: 'bold',
    },
});

export default HiringCompanies;
