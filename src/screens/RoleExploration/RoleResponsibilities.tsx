import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, typography } from '../../styles/theme';
import DownwardArrowSvg from '../../../assets/downwardArrow.svg';

interface RoleResponsibilitiesProps {
    data: any;
}

const RoleResponsibilities: React.FC<RoleResponsibilitiesProps> = ({ data }) => {
    // According to user: Data shape is { "display": [ { "responsibility": "...", "description": "..." } ] }
    const responsibilities = data?.display || [];
    const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

    const toggleExpand = (index: number) => {
        setExpandedIndex(expandedIndex === index ? null : index);
    };

    if (responsibilities.length === 0) return null;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Responsibilities</Text>
                <Text style={styles.description}>
                    Key duties and expectations for this role.
                </Text>
            </View>

            <View style={styles.listContainer}>
                {responsibilities.map((item: any, index: number) => {
                    const isExpanded = expandedIndex === index;
                    return (
                        <View key={index} style={styles.itemWrapper}>
                            <TouchableOpacity
                                style={styles.itemHeader}
                                activeOpacity={0.7}
                                onPress={() => toggleExpand(index)}
                            >
                                <Text style={styles.itemTitle}>{item.responsibility}</Text>
                                <View style={[styles.iconWrapper, isExpanded && styles.iconRotated]}>
                                    {DownwardArrowSvg ? <DownwardArrowSvg width={18} height={18} /> : null}
                                </View>
                            </TouchableOpacity>
                            {isExpanded && (
                                <Text style={styles.itemDescription}>{item.description}</Text>
                            )}
                        </View>
                    );
                })}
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
        marginBottom: 16,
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
    listContainer: {
        gap: 16,
    },
    itemWrapper: {
        backgroundColor: '#fbfbfb',
        borderWidth: 1,
        borderColor: '#f2f4f8',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
    },
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    iconWrapper: {
        width: 18,
        height: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconRotated: {
        transform: [{ rotate: '180deg' }],
    },
    itemTitle: {
        ...typography.p4SemiBold,
        color: colors.primaryDarkBlue,
        flex: 1,
        marginRight: 8,
    },
    itemDescription: {
        ...typography.p4,
        color: colors.textGrey,
        lineHeight: 20,
        marginTop: 12,
    },
});

export default RoleResponsibilities;
