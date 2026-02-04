import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, typography } from '../../styles/theme';
import BeepBeepVehicleCar from '../../../assets/Beep Beep Medium Vehicle Car.svg';

interface BeginADASJourneyProps {
    roleName: string;
}

const BeginADASJourney: React.FC<BeginADASJourneyProps> = ({ roleName }) => {
    return (
        <View style={styles.container}>
            <View style={styles.illustrations}>
                <View style={styles.carSmall}>
                    {BeepBeepVehicleCar ? <BeepBeepVehicleCar width={61} height={36} /> : <View style={{ width: 61, height: 36 }} />}
                </View>
                <View style={styles.carMedium}>
                    {BeepBeepVehicleCar ? <BeepBeepVehicleCar width={79} height={47} /> : <View style={{ width: 79, height: 47 }} />}
                </View>
                <View style={styles.carLarge}>
                    {BeepBeepVehicleCar ? <BeepBeepVehicleCar width={94} height={56} /> : <View style={{ width: 94, height: 56 }} />}
                </View>
            </View>

            <View style={styles.content}>
                <Text style={styles.title}>Begin Your {roleName} Adventure</Text>
                <Text style={styles.description}>
                    Discover our tailored learning course designed specifically for aspiring {roleName}s. Gain the skills and knowledge needed to excel in this dynamic field.
                </Text>

                <TouchableOpacity style={styles.button}>
                    <Text style={styles.buttonText}>Explore Learning Journey</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#d7f4ff',
        paddingHorizontal: 16,
        paddingVertical: 24,
    },
    illustrations: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 16,
        marginBottom: 18,
    },
    carSmall: {
        width: 61,
        height: 36,
    },
    carMedium: {
        width: 79,
        height: 47,
    },
    carLarge: {
        width: 94,
        height: 56,
    },
    content: {
        gap: 12,
    },
    title: {
        ...typography.p3Bold,
        color: colors.primaryDarkBlue,
    },
    description: {
        ...typography.p4,
        color: colors.textGrey,
        lineHeight: 20,
    },
    button: {
        backgroundColor: colors.primaryBlue,
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
        marginTop: 24,
    },
    buttonText: {
        ...typography.p4SemiBold,
        color: colors.white,
    },
});

export default BeginADASJourney;
