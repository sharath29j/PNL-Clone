import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography } from '../../../styles/theme';

interface InstructionBulletListProps {
    items: Array<{ text: string; subItems?: string[] }>;
}

/**
 * Reusable bullet list component for instructions
 * Matches Figma design exactly
 * Supports nested sub-items (for "There are following sections in the test:")
 */
const InstructionBulletList: React.FC<InstructionBulletListProps> = ({ items }) => {
    return (
        <View style={styles.container}>
            {items.map((item, index) => (
                <View key={index} style={styles.itemContainer}>
                    {item.subItems ? (
                        // Item with sub-items (nested structure)
                        <View style={styles.itemWithSub}>
                            <View style={styles.bulletDotContainer}>
                                <View style={styles.bulletDot} />
                            </View>
                            <View style={styles.itemContent}>
                                <Text style={styles.itemText}>{item.text}</Text>
                                {item.subItems.length > 0 && (
                                    <View style={styles.subItemsContainer}>
                                        {item.subItems.map((subItem, subIndex) => (
                                            <View key={subIndex} style={styles.subItemRow}>
                                                <View style={styles.subItemBullet} />
                                                <Text style={styles.subItemText}>
                                                    {subItem}
                                                </Text>
                                            </View>
                                        ))}
                                    </View>
                                )}
                            </View>
                        </View>
                    ) : (
                        // Regular bullet item
                        <View style={styles.item}>
                            <View style={styles.bulletDot} />
                            <Text style={styles.itemText}>{item.text}</Text>
                        </View>
                    )}
                </View>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'column',
        gap: 8,
        width: '100%',
    },
    itemContainer: {
        width: '100%',
    },
    item: {
        flexDirection: 'row',
        gap: 12,
        alignItems: 'flex-start', // Top align bullet
        width: '100%',
    },
    itemWithSub: {
        flexDirection: 'row',
        gap: 12,
        alignItems: 'flex-start',
        width: '100%',
    },
    bulletDotContainer: {
        width: 6,
        height: 24, // Match approx line height
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 2, // Fine tune alignment
    },
    bulletDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: colors.textGrey,
        flexShrink: 0,
    },
    itemContent: {
        flex: 1,
        flexDirection: 'column',
        gap: 8,
    },
    itemText: {
        ...typography.p3Regular,
        color: colors.textGrey,
        flex: 1,
        lineHeight: 24, // Enforce line height for alignment
    },
    subItemsContainer: {
        paddingLeft: 4,
        flexDirection: 'column',
        gap: 6,
    },
    subItemRow: {
        flexDirection: 'row',
        gap: 8,
        alignItems: 'flex-start',
    },
    subItemBullet: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: colors.textGrey,
        marginTop: 10, // Align with text
    },
    subItemText: {
        ...typography.p3Regular,
        color: colors.textGrey,
        fontSize: 14,
        lineHeight: 22,
        flex: 1,
    },
});

export default InstructionBulletList;




