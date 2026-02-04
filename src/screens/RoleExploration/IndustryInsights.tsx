import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { colors, typography } from '../../styles/theme';
import QuoteIcon from '../../../assets/mdi_comma.svg';
import { SvgUri } from 'react-native-svg';

interface IndustryInsightsProps {
    data: any;
}

const IndustryInsights: React.FC<IndustryInsightsProps> = ({ data }) => {
    // According to user: Data shape is { "Quotes": [ { "quote": "...", "company": "...", "companyLogo": "...", "author": { "name": "...", "picture": "...", "designation": "..." } } ] }
    const quotes = data?.Quotes || [];

    if (quotes.length === 0) return null;

    const CompanyLogo = ({ uri, name }: { uri: any; name: string }) => {
        if (!uri || typeof uri !== 'string' || uri === 'null') {
            return (
                <View style={styles.placeholderLogo}>
                    <Text style={styles.placeholderLogoText}>{name || 'Company'}</Text>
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
                        onError={() => console.warn('SvgUri Load error in CompanyLogo')}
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

    const AuthorPicture = ({ uri }: { uri: any }) => {
        if (!uri || typeof uri !== 'string' || uri === 'null' || uri === '') {
            return <View style={styles.avatarPlaceholder} />;
        }
        return (
            <Image
                source={{ uri }}
                style={styles.avatarImage}
                resizeMode="cover"
            />
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Views from Industry Leaders</Text>
                <Text style={styles.description}>
                    Insights from professionals in the field.
                </Text>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.insightsContainer}
            >
                {quotes.map((item: any, index: number) => (
                    <View key={index} style={styles.card}>
                        <View style={styles.cardHeader}>
                            <View style={styles.logoSpace}>
                                <CompanyLogo
                                    uri={item.companyLogo}
                                    name={item.company}
                                />
                            </View>
                            <View style={styles.quoteIconWrapper}>
                                {QuoteIcon ? <QuoteIcon width={32} height={32} fill="#94b8ff" /> : null}
                            </View>
                        </View>

                        <Text style={styles.quoteText} numberOfLines={6}>{item.quote}</Text>

                        <View style={styles.authorSection}>
                            <View style={styles.avatarSpace}>
                                <AuthorPicture uri={item.author?.picture} />
                            </View>
                            <View style={styles.authorInfo}>
                                <Text style={styles.authorName} numberOfLines={1}>
                                    {item.author?.name || 'Anonymous'}
                                </Text>
                                <Text style={styles.authorDesignation} numberOfLines={2}>
                                    {item.author?.designation || item.company || ''}
                                </Text>
                            </View>
                        </View>
                    </View>
                ))}
            </ScrollView>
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
        marginBottom: 20,
    },
    title: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
        marginBottom: 6,
    },
    description: {
        ...typography.p4,
        color: colors.textGrey,
    },
    insightsContainer: {
        gap: 16,
        paddingRight: 16,
    },
    card: {
        width: 297,
        minHeight: 320,
        backgroundColor: '#f9fdff',
        borderWidth: 0.4,
        borderColor: colors.lightGrey,
        borderRadius: 12,
        padding: 16,
        justifyContent: 'space-between',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 20,
    },
    logoSpace: {
        height: 24,
        width: 100,
    },
    logoImageContainer: {
        width: 100,
        height: 24,
    },
    logoImage: {
        width: 100,
        height: 24,
    },
    placeholderLogo: {
        backgroundColor: '#eef4f9',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    placeholderLogoText: {
        fontSize: 10,
        color: colors.primaryBlue,
        fontWeight: 'bold',
    },
    quoteIconWrapper: {
        width: 24,
        height: 24,
        opacity: 0.3,
    },
    quoteText: {
        ...typography.p4,
        color: colors.primaryDarkBlue,
        lineHeight: 20,
        marginBottom: 20,
        flex: 1,
    },
    authorSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        borderTopWidth: 1,
        borderTopColor: '#f0f4f7',
        paddingTop: 16,
    },
    avatarSpace: {
        width: 44,
        height: 44,
        borderRadius: 22,
        overflow: 'hidden',
        backgroundColor: '#e2ebf3',
    },
    avatarPlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: '#e2ebf3',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
    },
    authorInfo: {
        flex: 1,
    },
    authorName: {
        ...typography.p4SemiBold,
        color: colors.primaryDarkBlue,
    },
    authorDesignation: {
        ...typography.s1Regular,
        color: colors.textGrey,
        fontSize: 11,
    },
});

export default IndustryInsights;
