import AsyncStorage from '@react-native-async-storage/async-storage';

const Storage = {
    setItem: async (key: string, value: string | number | boolean | null | undefined) => {
        try {
            // Convert all values to strings to prevent type casting errors on Android
            let stringValue: string;
            
            if (value === null || value === undefined) {
                stringValue = '';
            } else if (typeof value === 'object') {
                stringValue = JSON.stringify(value);
            } else {
                stringValue = String(value);
            }
            
            if (stringValue === 'NaN' || stringValue === 'Infinity' || stringValue === '-Infinity') {
                stringValue = '';
            }
            
            await AsyncStorage.setItem(key, stringValue);
        } catch (error) {
            try {
                await AsyncStorage.removeItem(key);
            } catch (removeError) {
            }
        }
    },
    getItem: async (key: string) => {
        try {
            const value = await AsyncStorage.getItem(key);
            return value ?? null;
        } catch (error) {
            return null;
        }
    },
    removeItem: async (key: string) => {
        try {
            await AsyncStorage.removeItem(key);
        } catch (error) {
        }
    },
    clear: async () => {
        try {
            await AsyncStorage.clear();
        } catch (error) {
        }
    },
};

export default Storage;














