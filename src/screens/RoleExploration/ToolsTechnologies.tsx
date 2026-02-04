import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { colors, typography } from '../../styles/theme';
import { SvgUri } from 'react-native-svg';

interface ToolsTechnologiesProps {
    data: any;
}

const ToolsTechnologies: React.FC<ToolsTechnologiesProps> = ({ data }) => {
    // According to user: Data shape is { "display": { "Essesntial Tools": [...], "Core Technology": [...] } }
    const displayData = data?.display || {};
    const categories = Object.keys(displayData);

    if (categories.length === 0) return null;

    const ToolIcon = ({ uri, name }: { uri: string; name: string }) => {
        if (!uri) {
            return (
                <View style={styles.placeholderIcon}>
                    <Text style={styles.placeholderText}>{name?.charAt(0).toUpperCase()}</Text>
                </View>
            );
        }

        const isSvg = uri.toLowerCase().includes('.svg');

        if (isSvg) {
            return (
                <View style={styles.iconImageContainer}>
                    <SvgUri
                        uri={uri}
                        width="100%"
                        height="100%"
                    />
                </View>
            );
        }

        return (
            <Image
                source={{ uri }}
                style={styles.iconImage}
                resizeMode="contain"
            />
        );
    };

    const ToolItem = ({ item }: { item: any }) => {
        const itemName = item.title || item.name || 'Tool';
        // Use Logo or Icon for the image
        const itemLogo = item.logo || item.icon || item.imageUrl || '';
        // In the provided JSON, description is the full text, we might want to trim it for the summary if it's too long
        // but Figma shows a title and a sub-description. 
        // For ADAS AI/ML Engineer, description in JSON is long. 
        // We'll use the title and a short snippet or full description depending on the design preference.
        const itemDesc = item.description || '';

        return (
            <View style={styles.toolItem}>
                <View style={styles.iconWrapper}>
                    <ToolIcon uri={itemLogo} name={itemName} />
                </View>
                <View style={styles.itemContent}>
                    <Text style={styles.itemTitle}>{itemName}</Text>
                    <Text style={styles.itemDesc} numberOfLines={2}>{itemDesc}</Text>
                </View>
            </View>
        );
    };

    const Section = ({ title, items }: any) => {
        // According to Figma Node 17060:45109
        const sectionDesc = title.toLowerCase().includes('essential')
            ? "Tools you’ll be using for development and testing."
            : "Technologies integral to ADAS systems";

        return (
            <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>{title}</Text>
                <Text style={styles.sectionDesc}>{items[0]?.categorySubtitle || sectionDesc}</Text>
                <View style={styles.itemsList}>
                    {items.map((item: any, index: number) => (
                        <ToolItem key={index} item={item} />
                    ))}
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.mainTitle}>Tools and Technologies</Text>
                <Text style={styles.mainDesc}>
                    Tools used for development and testing technologies integral to ADAS systems.
                </Text>
            </View>

            {categories.map((cat, index) => (
                <View key={index} style={styles.sectionWrapper}>
                    <Section
                        title={cat}
                        items={displayData[cat]}
                    />
                </View>
            ))}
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
    mainTitle: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
        fontSize: 16,
        lineHeight: 23,
        marginBottom: 8,
    },
    mainDesc: {
        ...typography.p4,
        color: colors.textGrey,
        lineHeight: 20,
        width: '100%',
    },
    sectionWrapper: {
        marginBottom: 18,
    },
    sectionCard: {
        backgroundColor: '#f9fcff', // Figma bg
        borderWidth: 1,
        borderColor: colors.lightGrey,
        borderRadius: 12,
        padding: 20,
    },
    sectionTitle: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
        fontSize: 16,
        marginBottom: 6,
    },
    sectionDesc: {
        ...typography.p4,
        color: colors.textGrey,
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 16,
    },
    itemsList: {
        gap: 16,
    },
    toolItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
    },
    iconWrapper: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 2,
    },
    iconImageContainer: {
        width: 32,
        height: 32,
    },
    iconImage: {
        width: 32,
        height: 32,
    },
    placeholderIcon: {
        width: 32,
        height: 32,
        backgroundColor: '#cbdcf7',
        borderRadius: 4,
        alignItems: 'center',
        justifyContent: 'center',
    },
    placeholderText: {
        color: colors.primaryBlue,
        fontSize: 14,
        fontWeight: 'bold',
    },
    itemContent: {
        flex: 1,
    },
    itemTitle: {
        ...typography.p4SemiBold, // Inter Semi Bold 14px
        color: colors.primaryDarkBlue,
        lineHeight: 20,
    },
    itemDesc: {
        ...typography.p4,
        color: colors.textGrey,
        fontSize: 12,
        lineHeight: 16,
    },
});

export default ToolsTechnologies;
