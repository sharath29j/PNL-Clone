import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors, typography, spacing, borderRadius, inputBaseStyles, inputVariants, getInputVariant, InputVariant } from '../../styles/theme';
import PlusIcon from '../../components/common/PlusIcon';
import Header from '../home/components/Header';
import BreadcrumbBar from '../assessments/components/BreadcrumbBar';
import FormInputWithLabel from './components/FormInputWithLabel';
import DropdownWithLabel from './components/DropdownWithLabel';
import LanguageEntry from './components/LanguageEntry';
import DateInput from '../../components/common/DateInput';
import PhoneInputField from '../../components/SignUp/PhoneInputField';
import VerifyPhoneNumberModal from './components/VerifyPhoneNumberModal';
import { RootStackParamList } from '../../navigation/AppNavigator';
import useProfileStore from '../../store/useProfileStore';
import ProfileService from '../../api/profile';
import { InlineLoaderSkeleton } from '../../components/common/SkeletonLoaders';
import { INDIAN_STATES, NATIONALITY_OPTIONS } from '../../constants/dropdownOptions';
import { validateUrl, fixUrlFormat, validateAge } from '../../utils/validation';

// Icons removed - will be added later

type NavigationProp = StackNavigationProp<RootStackParamList>;

interface LanguageData {
    id: string;
    language: string;
    proficiency: string;
    canRead: boolean;
    canWrite: boolean;
    canSpeak: boolean;
}

const EditPersonalDetailsScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const { profileData, profileDetails, initializeHome } = useProfileStore();
    const [saving, setSaving] = useState(false);
    const [showVerifyModal, setShowVerifyModal] = useState(false);

    // Extract existing data from store
    const userData = profileDetails || profileData || {};

    // Form state - initialized from store data
    const [aboutYou, setAboutYou] = useState(userData.aboutYou || userData.about_you || '');
    const [firstName, setFirstName] = useState(userData.firstName || userData.first_name || '');
    const [lastName, setLastName] = useState(userData.lastName || userData.last_name || '');
    const [gender, setGender] = useState(userData.gender || '');
    const [dateOfBirth, setDateOfBirth] = useState<Date | null>(
        userData.dateOfBirth || userData.dob ? new Date(userData.dateOfBirth || userData.dob) : null
    );
    const [emailId, setEmailId] = useState(userData.email || userData.emailId || '');
    const [regionCode, setRegionCode] = useState(userData.regionCode || '+91');
    const [phoneNumber, setPhoneNumber] = useState(userData.phoneNumber || userData.phone_number || '');
    const [nationality, setNationality] = useState(userData.nationality || '');
    const [state, setState] = useState(userData.state || '');
    const [city, setCity] = useState(userData.city || '');
    const [district, setDistrict] = useState(userData.district || '');
    const [locality, setLocality] = useState(userData.locality || '');
    const [permanentAddress, setPermanentAddress] = useState(userData.permanentAddress || userData.address || '');
    const [pinCode, setPinCode] = useState(userData.pinCode || userData.pin_code || '');
    const [linkedinUrl, setLinkedinUrl] = useState(userData.linkedinUrl || userData.linkedin_url || '');
    const [linkedinError, setLinkedinError] = useState('');
    const [dateError, setDateError] = useState('');

    // Pincode API states
    const [localityOptions, setLocalityOptions] = useState<string[]>([]);
    const [loadingPincode, setLoadingPincode] = useState(false);
    const [locationUnlocked, setLocationUnlocked] = useState(false);

    // Languages state - initialized from store data
    const [languages, setLanguages] = useState<LanguageData[]>(() => {
        const storedLanguages = userData.languages;
        if (Array.isArray(storedLanguages) && storedLanguages.length > 0) {
            return storedLanguages.map((lang: any, index: number) => ({
                id: String(index + 1),
                language: lang.language || '',
                proficiency: lang.proficiency || '',
                canRead: lang.canRead || false,
                canWrite: lang.canWrite || false,
                canSpeak: lang.canSpeak || false,
            }));
        }
        return [
            { id: '1', language: '', proficiency: '', canRead: false, canWrite: false, canSpeak: false },
        ];
    });

    // Update form when store data changes
    useEffect(() => {
        const data = profileDetails || profileData || {};
        if (data.firstName || data.first_name) setFirstName(data.firstName || data.first_name || '');
        if (data.lastName || data.last_name) setLastName(data.lastName || data.last_name || '');
        if (data.aboutYou || data.about_you) setAboutYou(data.aboutYou || data.about_you || '');
        if (data.gender) setGender(data.gender || '');
        if (data.email || data.emailId) setEmailId(data.email || data.emailId || '');
        if (data.phoneNumber || data.phone_number) setPhoneNumber(data.phoneNumber || data.phone_number || '');
        // Force Nationality to 'India' if not set, and lock it down (handled in render)
        setNationality('India');
        if (data.state) setState(data.state || '');
        if (data.city) setCity(data.city || '');
        if (data.district) setDistrict(data.district || '');
        if (data.locality) setLocality(data.locality || '');
        if (data.permanentAddress || data.address) setPermanentAddress(data.permanentAddress || data.address || '');
        if (data.pinCode || data.pin_code) {
            setPinCode(data.pinCode || data.pin_code || '');
            // If Pincode exists from backend, we assume it's valid and unlock
            // Or should we verify it again? Better to assume valid if saved.
            if ((data.pinCode || data.pin_code).length === 6) {
                setLocationUnlocked(true);
            }
        }
        if (data.linkedinUrl || data.linkedin_url) setLinkedinUrl(data.linkedinUrl || data.linkedin_url || '');
    }, [profileData, profileDetails]);

    // Fetch pincode data when pincode changes (debounced)
    useEffect(() => {
        const fetchPincodeData = async () => {
            if (pinCode && pinCode.length === 6 && /^\d+$/.test(pinCode)) {
                setLoadingPincode(true);
                try {
                    const pincodeData = await ProfileService.fetchPincodeData(pinCode);

                    // Auto-update state and district
                    if (pincodeData.state) {
                        setState(pincodeData.state);
                    }
                    if (pincodeData.district) {
                        setDistrict(pincodeData.district);
                        // Also update city with district if city is empty
                        setCity((prevCity: string) => prevCity || pincodeData.district);
                    }
                    // Update locality options
                    if (Array.isArray(pincodeData.locality) && pincodeData.locality.length > 0) {
                        setLocalityOptions(pincodeData.locality);
                        // Auto-select first locality if none selected
                        setLocality((prevLocality: string) => prevLocality || pincodeData.locality[0]);
                    } else {
                        setLocalityOptions([]);
                    }

                    // Unlock fields on success
                    setLocationUnlocked(true);

                } catch (error: any) {
                    // Clear state/district/locality if pincode is invalid
                    setState('');
                    setDistrict('');
                    setLocalityOptions([]);
                    setLocality('');
                    setLocationUnlocked(false);
                } finally {
                    setLoadingPincode(false);
                }
            } else {
                // Clear data if pincode is not 6 digits or is empty
                if (pinCode.length < 6) {
                    setLocalityOptions([]);
                    // setLocality(''); // Keep user input if they are typing? No, strict rule.
                    // Clear state and district if pincode is cleared
                    // Lock fields
                    setLocationUnlocked(false);

                    // Only clear if user is actively editing (length < 6 is true)
                    // But if we want strict "Disabled... Empty" default state:
                    // We should clear them when locked.
                    // However, we don't want to wipe existing data immediately on 1 char delete? 
                    // "Default State: ... Empty". 
                    // Let's clear them to be safe and strict.
                    setState('');
                    setDistrict('');
                    setCity('');
                    setLocality('');
                }
            }
        };

        // Debounce API call - wait 500ms after user stops typing
        const timeoutId = setTimeout(() => {
            fetchPincodeData();
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [pinCode]);

    // Dropdown options
    const genderOptions = ['Male', 'Female', 'Other', 'Prefer not to say'];
    const regionCodeOptions = ['+91', '+1', '+44', '+61', '+86'];
    const nationalityOptions = ['India']; // Restricted to India as per rule
    const stateOptions = INDIAN_STATES; // All Indian states
    const cityOptions = ['Mumbai', 'Pune', 'Bangalore', 'Chennai', 'Delhi', ...(city ? [city] : [])]; // Ensure dynamically set city is option
    const languageOptions = ['Bengali', 'English', 'Gujarati', 'Hindi', 'Kannada', 'Malayalam', 'Marathi', 'Odia', 'Tamil', 'Telugu', 'Urdu'];
    const proficiencyOptions = ['Basic', 'Intermediate', 'Fluent', 'Native'];




    const handleProfilePress = () => {
        navigation.navigate('Profile');
    };

    const handleVerifyPhone = () => {
        // Disabled
    };

    const handleVerifySuccess = () => {
        // Disabled
    };

    const handleAddLanguage = () => {
        const newLanguage: LanguageData = {
            id: Date.now().toString(),
            language: '',
            proficiency: '',
            canRead: false,
            canWrite: false,
            canSpeak: false,
        };
        setLanguages([...languages, newLanguage]);
    };

    const handleDeleteLanguage = (id: string) => {
        setLanguages(languages.filter(lang => lang.id !== id));
    };

    const updateLanguage = (id: string, field: keyof LanguageData, value: string | boolean) => {
        setLanguages(languages.map(lang =>
            lang.id === id ? { ...lang, [field]: value } : lang
        ));
    };

    const handleSaveChanges = async () => {
        setSaving(true);
        try {
            // Build profile update data, only including fields that have values
            const profileUpdateData: any = {};

            // Add fields only if they have values (to avoid sending empty strings)
            // Note: email is handled by ProfileService.updateProfileDetails (from storage)
            if (aboutYou) profileUpdateData.aboutYou = aboutYou;
            if (firstName) profileUpdateData.firstName = firstName;
            if (lastName) profileUpdateData.lastName = lastName;
            if (gender) profileUpdateData.gender = gender;
            if (dateOfBirth) profileUpdateData.dob = dateOfBirth.toISOString().split('T')[0];

            // IMMUTABLE FIELDS: Do NOT send these in payload if they are backend-controlled
            // PhoneNumber, Email, Nationality
            // But if the backend expects them to confirm? 
            // "Must not accept programmatic value change except from backend state"
            // So we just send what we have (which is backend state), or don't send at all.
            // Sending them is safer to avoid clearing them if backend logic is replace-all.
            if (nationality) profileUpdateData.nationality = nationality;

            // Phone/Email handled by service/merged logic usually.

            if (state) profileUpdateData.state = state;
            if (city) profileUpdateData.city = city;
            if (district) profileUpdateData.district = district;
            if (locality) profileUpdateData.locality = locality;
            if (permanentAddress) profileUpdateData.permanentAddress = permanentAddress;
            if (pinCode) profileUpdateData.pinCode = pinCode;

            // Validate and fix LinkedIn URL
            // Validate LinkedIn URL
            if (linkedinUrl) {
                // Auto-fix format before validating
                const fixedUrl = fixUrlFormat(linkedinUrl);

                // Use global validation
                const urlValidation = validateUrl(fixedUrl, 'linkedin');
                if (!urlValidation.isValid) {
                    setLinkedinUrl(fixedUrl); // Update to fixed format so user sees it
                    setLinkedinError(urlValidation.error || 'Invalid LinkedIn URL');
                    Alert.alert('Validation Error', urlValidation.error || 'Please enter a valid LinkedIn URL');
                    setSaving(false);
                    return;
                }

                profileUpdateData.linkedinLink = fixedUrl;
            }

            // Languages array - always include if there are any languages
            if (languages.length > 0) {
                profileUpdateData.languages = languages
                    .filter(lang => lang.language) // Only include languages with a name
                    .map(lang => ({
                        language: lang.language,
                        proficiency: lang.proficiency,
                        canRead: lang.canRead,
                        canWrite: lang.canWrite,
                        canSpeak: lang.canSpeak,
                    }));
            }

            // Get existing profile data to merge with update
            const existingData = profileDetails || profileData || {};

            const response = await ProfileService.updateProfileDetails(profileUpdateData, existingData);

            // Refresh profile data after successful update
            await initializeHome();

            // Show success message from backend if available
            const successMessage = response?.message || 'Profile updated successfully';
            Alert.alert('Success', successMessage);
            navigation.goBack();
        } catch (error: any) {
            const errorMessage = error?.response?.data?.message ||
                error?.response?.data?.error ||
                error?.message ||
                'Failed to update profile. Please try again.';
            Alert.alert('Error', errorMessage);
        } finally {
            setSaving(false);
        }
    };

    const handleDiscardChanges = () => {
        navigation.goBack();
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <Header onProfilePress={handleProfilePress} onLogoPress={() => navigation.navigate('Home')} />

            {/* Breadcrumb Bar */}
            <BreadcrumbBar items={['Your Profile', 'Edit Personal Details']} />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Form Card */}
                <View style={styles.formCard}>
                    {/* Title */}
                    <Text style={styles.title}>Personal Details</Text>

                    {/* Input Fields Container - gap: 28px between fields (Figma) */}
                    <View style={styles.inputFieldsContainer}>
                        {/* About You */}
                        <FormInputWithLabel
                            label="About You"
                            value={aboutYou}
                            onChangeText={setAboutYou}
                            placeholder="Tell us about yourself..."
                            multiline
                            maxLength={500}
                            showCharCount
                        />

                        {/* First Name */}
                        <FormInputWithLabel
                            label="First Name"
                            value={firstName}
                            onChangeText={setFirstName}
                            placeholder="Enter first name"
                        />

                        {/* Last Name */}
                        <FormInputWithLabel
                            label="Last Name"
                            value={lastName}
                            onChangeText={setLastName}
                            placeholder="Enter last name"
                        />

                        {/* Gender */}
                        <DropdownWithLabel
                            label="Gender"
                            value={gender}
                            onValueChange={setGender}
                            placeholder="Select gender"
                            options={genderOptions}
                            required
                        />

                        {/* Date of Birth */}
                        <View style={styles.fieldContainer}>
                            <DateInput
                                label="Date Of Birth"
                                value={dateOfBirth}
                                onChange={(date) => {
                                    setDateOfBirth(date);
                                    if (date) {
                                        const ageValidation = validateAge(date, 12);
                                        if (!ageValidation.isValid) {
                                            setDateError(ageValidation.error || 'You must be at least 12 years old');
                                        } else {
                                            setDateError('');
                                        }
                                    } else {
                                        setDateError('');
                                    }
                                }}
                                error={dateError}
                            />
                        </View>

                        {/* Email ID - IMMUTABLE */}
                        <FormInputWithLabel
                            label="Email ID"
                            value={emailId}
                            onChangeText={() => { }} // Read-only logic logic
                            placeholder="Enter email address"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            required
                            disabled={true} // Strict Backend Control
                        />

                        {/* Region Code - Disabled if Phone is disabled? Usually phone is bound to region. */}
                        <DropdownWithLabel
                            label="Region Code"
                            value={regionCode}
                            onValueChange={setRegionCode}
                            placeholder="Select region code"
                            options={regionCodeOptions}
                            disabled={true} // Lock with phone
                        />

                        {/* Phone Number - IMMUTABLE */}
                        <View style={styles.fieldContainer}>
                            <View style={styles.phoneRow}>
                                <View style={styles.phoneInputWrapper}>
                                    <PhoneInputField
                                        value={phoneNumber}
                                        onChangeText={() => { }} // Read-only
                                        countryCode={regionCode}
                                        disabled={true} // Strict Backend Control
                                    />
                                </View>
                                {/* Verify button removed or disabled as per immutable rule */}
                                <TouchableOpacity
                                    style={[styles.verifyButton, { opacity: 0.5, backgroundColor: '#f0f0f0' }]}
                                    activeOpacity={1}
                                    disabled={true}
                                >
                                    <Text style={[styles.verifyButtonText, { color: colors.textGrey }]}>Verified</Text>
                                </TouchableOpacity>
                            </View>
                            <Text style={styles.helperText}>
                                Phone number is verified and cannot be changed.
                            </Text>
                        </View>

                        {/* Nationality - IMMUTABLE (Backend Value) */}
                        <DropdownWithLabel
                            label="Nationality"
                            value={nationality}
                            onValueChange={() => { }}
                            placeholder="Select nationality"
                            options={[nationality]}
                            required
                            disabled={true} // Strict Backend Control
                        />

                        {/* Pin Code - Gates Location Fields */}
                        <View style={styles.pincodeContainer}>
                            <FormInputWithLabel
                                label="Pin Code"
                                value={pinCode}
                                onChangeText={setPinCode}
                                placeholder="Enter pin code"
                                keyboardType="numeric"
                                maxLength={6}
                                required
                            />
                            {loadingPincode && (
                                <View style={styles.pincodeLoader}>
                                    <InlineLoaderSkeleton />
                                </View>
                            )}
                        </View>

                        {/* State - Locked until Pincode Verified */}
                        <DropdownWithLabel
                            label="State"
                            value={state}
                            onValueChange={setState}
                            placeholder="Select state"
                            options={stateOptions}
                            required
                            disabled={!locationUnlocked}
                        />

                        {/* City - Locked until Pincode Verified */}
                        <DropdownWithLabel
                            label="City"
                            value={city}
                            onValueChange={setCity}
                            placeholder="Select city"
                            options={cityOptions}
                            disabled={!locationUnlocked}
                        />

                        {/* District - Locked until Pincode Verified */}
                        <FormInputWithLabel
                            label="District"
                            value={district}
                            onChangeText={setDistrict}
                            placeholder="District"
                            disabled={!locationUnlocked}
                        />

                        {/* Locality - Locked until Pincode Verified */}
                        <DropdownWithLabel
                            label="Locality"
                            value={locality}
                            onValueChange={setLocality}
                            placeholder="Select locality"
                            options={localityOptions}
                            disabled={!locationUnlocked}
                        />

                        {/* Permanent Address */}
                        <FormInputWithLabel
                            label="Permanent Address"
                            value={permanentAddress}
                            onChangeText={setPermanentAddress}
                            placeholder="Enter permanent address"
                            required
                        />


                        {/* Linkedin Profile URL */}
                        {/* Linkedin Profile URL */}
                        <FormInputWithLabel
                            label="Linkedin Profile URL"
                            value={linkedinUrl}
                            onChangeText={(text) => {
                                setLinkedinUrl(text);
                                if (linkedinError) setLinkedinError(''); // Clear error on type
                            }}
                            placeholder="Enter LinkedIn profile URL"
                            autoCapitalize="none"
                            error={linkedinError}
                            onBlur={() => {
                                const fixed = fixUrlFormat(linkedinUrl);
                                setLinkedinUrl(fixed); // Auto format on blur
                                const validation = validateUrl(fixed, 'linkedin');
                                if (!validation.isValid && fixed) {
                                    setLinkedinError(validation.error || 'Invalid URL');
                                }
                            }}
                        />
                    </View>

                    {/* Languages Section */}
                    <View style={styles.languagesSection}>
                        <Text style={styles.sectionTitle}>Languages</Text>

                        <View style={styles.languagesEntriesContainer}>
                            {languages.map((lang) => (
                                <LanguageEntry
                                    key={lang.id}
                                    language={lang.language}
                                    proficiency={lang.proficiency}
                                    canRead={lang.canRead}
                                    canWrite={lang.canWrite}
                                    canSpeak={lang.canSpeak}
                                    onLanguageChange={(value) => updateLanguage(lang.id, 'language', value)}
                                    onProficiencyChange={(value) => updateLanguage(lang.id, 'proficiency', value)}
                                    onReadChange={(value) => updateLanguage(lang.id, 'canRead', value)}
                                    onWriteChange={(value) => updateLanguage(lang.id, 'canWrite', value)}
                                    onSpeakChange={(value) => updateLanguage(lang.id, 'canSpeak', value)}
                                    onDelete={() => handleDeleteLanguage(lang.id)}
                                    languageOptions={languageOptions}
                                    proficiencyOptions={proficiencyOptions}
                                />
                            ))}

                            {/* Add Language Button */}
                            <TouchableOpacity
                                style={styles.addLanguageButton}
                                onPress={handleAddLanguage}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.addLanguageText}>Add Language</Text>
                                <PlusIcon size={16} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Bottom Buttons - Exact Figma styling */}
                    <View style={styles.buttonRow}>
                        <TouchableOpacity
                            style={[styles.saveButton, (saving || !!dateError) && styles.saveButtonDisabled]}
                            onPress={handleSaveChanges}
                            activeOpacity={0.7}
                            disabled={saving || !!dateError}
                        >
                            <Text style={styles.saveButtonText}>
                                {saving ? 'Saving...' : 'Save Changes'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.discardButton}
                            onPress={handleDiscardChanges}
                            activeOpacity={0.7}
                            disabled={saving}
                        >
                            <Text style={styles.discardButtonText}>Discard Changes</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>

            {/* Verify Phone Number Modal */}
            <VerifyPhoneNumberModal
                visible={showVerifyModal}
                phoneNumber={`${regionCode} ${phoneNumber}`}
                onClose={() => setShowVerifyModal(false)}
                onVerifySuccess={handleVerifySuccess}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.mainBgGrey,
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 32,
    },
    formCard: {
        backgroundColor: colors.white, // Figma: bg-[var(--white,white)]
        paddingHorizontal: 16, // Figma: px-[16px]
        paddingVertical: 32, // Figma: py-[32px]
        gap: 32, // Figma: gap-[32px] between main sections
        width: '100%',
    },
    inputFieldsContainer: {
        width: '100%',
        gap: 28, // Figma: gap-[28px] between input fields
    },
    title: {
        ...typography.p2Bold,
        color: '#000000',
    },
    fieldContainer: {
        width: '100%',
    },
    label: {
        ...inputBaseStyles.label,
    },
    required: {
        ...inputBaseStyles.required,
    },
    phoneRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
    },
    phoneInputWrapper: {
        flex: 1,
    },
    verifyButton: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.primaryBlue,
        borderRadius: borderRadius.input,
        paddingHorizontal: 24,
        paddingVertical: 12,
    },
    verifyButtonText: {
        ...typography.p4SemiBold,
        color: colors.primaryBlue,
    },
    helperText: {
        ...inputBaseStyles.helperText,
    },
    languagesSection: {
        width: '100%',
        gap: 20, // Figma: gap-[20px] for languages section (from Frame 16108 structure)
    },
    languagesEntriesContainer: {
        width: '100%',
        gap: 32, // Figma: gap-[32px] between language entries
    },
    sectionTitle: {
        ...typography.p2Bold, // Figma: Desktop/P2 Bold: 18px, weight 700, lineHeight 25
        color: '#000000', // Figma: text-black (exact match)
    },
    addLanguageButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    addLanguageText: {
        ...typography.p4SemiBold,
        color: colors.primaryBlue,
    },
    buttonRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 24, // Figma: gap-[24px] between buttons (Frame 16014)
        width: '100%', // Full width within padding (328px effective width on 360px screen)
        maxWidth: 328, // Figma: w-[328px] exact width constraint
    },
    saveButton: {
        backgroundColor: colors.primaryBlue, // Figma: bg-[var(--primary-blue,#0b6aea)]
        borderRadius: borderRadius.input, // Figma: rounded-[8px]
        paddingHorizontal: 24, // Figma: px-[24px]
        paddingVertical: 12, // Figma: py-[12px]
        minHeight: 44, // Figma: h-[44px]
        flex: 1, // Figma: flex-[1_0_0]
        minWidth: 140, // Figma: min-w-[140px]
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveButtonDisabled: {
        opacity: 0.7,
    },
    saveButtonText: {
        ...typography.p4SemiBold, // Figma: Desktop/P4 SemiBold: 14px, weight 600, lineHeight 20
        color: colors.white, // Figma: text-[color:var(--white,white)]
    },
    discardButton: {
        flex: 1, // Figma: flex-[1_0_0]
        paddingHorizontal: 0, // Text only, no padding
        paddingVertical: 12, // Align with save button
    },
    discardButtonText: {
        ...typography.p4SemiBold, // Figma: Desktop/P4 SemiBold: 14px, weight 600, lineHeight 20
        color: colors.primaryBlue, // Figma: text-[color:var(--primary-blue,#0b6aea)]
    },
    pincodeContainer: {
        width: '100%',
        position: 'relative',
    },
    pincodeLoader: {
        position: 'absolute',
        right: 20,
        top: 40, // Position below the label
        zIndex: 1,
    },
});

export default EditPersonalDetailsScreen;
