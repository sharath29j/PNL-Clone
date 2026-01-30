/**
 * Comprehensive validation utilities for registration and profile forms
 */

export interface ValidationResult {
    isValid: boolean;
    error?: string;
}

/**
 * Validates email format
 * Must be a valid email address
 */
export const validateEmail = (email: string): ValidationResult => {
    if (!email || email.trim().length === 0) {
        return { isValid: false, error: 'Email is required' };
    }

    // Standard email regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return { isValid: false, error: 'Please enter a valid email address' };
    }

    return { isValid: true };
};

/**
 * Validates phone number
 * Must be exactly 10 digits
 */
export const validatePhoneNumber = (phone: string): ValidationResult => {
    if (!phone || phone.trim().length === 0) {
        return { isValid: false, error: 'Phone number is required' };
    }

    // Remove any non-digit characters
    const digitsOnly = phone.replace(/\D/g, '');

    if (digitsOnly.length !== 10) {
        return { isValid: false, error: 'Phone number must be exactly 10 digits' };
    }

    // Check if it starts with valid Indian mobile prefix (6-9)
    const firstDigit = digitsOnly.charAt(0);
    if (!['6', '7', '8', '9'].includes(firstDigit)) {
        return { isValid: false, error: 'Phone number must start with 6, 7, 8, or 9' };
    }

    return { isValid: true };
};

/**
 * Validates either email OR phone number
 * Useful for login screens that accept both identity types
 */
export const validateEmailOrPhone = (input: string): ValidationResult => {
    if (!input || input.trim().length === 0) {
        return { isValid: false, error: 'Email ID or Mobile Number is required' };
    }

    const digitsOnly = input.replace(/\D/g, '');

    // If input starts with a digit, treat as phone number validation
    if (/^\d/.test(input)) {
        if (digitsOnly.length !== 10) {
            return { isValid: false, error: 'Enter proper 10-digit mobile number' };
        }
        // Check prefix
        if (!['6', '7', '8', '9'].includes(digitsOnly.charAt(0))) {
            return { isValid: false, error: 'Enter valid mobile number' };
        }
        return { isValid: true };
    }

    // Otherwise treat as email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (emailRegex.test(input)) {
        return { isValid: true };
    }

    return { isValid: false, error: 'Must be a valid email address or a 10-digit phone number' };
};

/**
 * Validates password
 * Requirements:
 * - Minimum 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 * - At least one special character
 */
export const validatePassword = (password: string): ValidationResult => {
    if (!password || password.trim().length === 0) {
        return { isValid: false, error: 'Password is required' };
    }

    if (password.length < 8) {
        return { isValid: false, error: 'Password must be at least 8 characters long' };
    }

    // Check for uppercase letter
    if (!/[A-Z]/.test(password)) {
        return { isValid: false, error: 'Password must contain at least one uppercase letter' };
    }

    // Check for lowercase letter
    if (!/[a-z]/.test(password)) {
        return { isValid: false, error: 'Password must contain at least one lowercase letter' };
    }

    // Check for number
    if (!/[0-9]/.test(password)) {
        return { isValid: false, error: 'Password must contain at least one number' };
    }

    // Check for special character
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        return { isValid: false, error: 'Password must contain at least one special character (!@#$%^&*(),.?":{}|<>)' };
    }

    return { isValid: true };
};

/**
 * Validates first name or last name
 * Requirements:
 * - Not empty
 * - Minimum 2 characters
 * - Maximum 50 characters
 * - Only letters, spaces, hyphens, and apostrophes
 */
export const validateName = (name: string, fieldName: string = 'Name'): ValidationResult => {
    if (!name || name.trim().length === 0) {
        return { isValid: false, error: `${fieldName} is required` };
    }

    const trimmedName = name.trim();

    if (trimmedName.length < 2) {
        return { isValid: false, error: `${fieldName} must be at least 2 characters` };
    }

    if (trimmedName.length > 50) {
        return { isValid: false, error: `${fieldName} must not exceed 50 characters` };
    }

    // Only allow letters, spaces, hyphens, and apostrophes
    const nameRegex = /^[a-zA-Z\s'-]+$/;
    if (!nameRegex.test(trimmedName)) {
        return { isValid: false, error: `${fieldName} can only contain letters, spaces, hyphens, and apostrophes` };
    }

    return { isValid: true };
};

/**
 * Validates date selection
 * Ensures date is not in the future and is within reasonable range
 */
export const validateDate = (date: Date | null, fieldName: string = 'Date', allowFuture: boolean = false): ValidationResult => {
    if (!date) {
        return { isValid: false, error: `${fieldName} is required` };
    }

    const now = new Date();

    if (!allowFuture && date > now) {
        return { isValid: false, error: `${fieldName} cannot be in the future` };
    }

    // Check if date is reasonable (not too far in the past)
    const hundredYearsAgo = new Date();
    hundredYearsAgo.setFullYear(hundredYearsAgo.getFullYear() - 100);

    if (date < hundredYearsAgo) {
        return { isValid: false, error: `${fieldName} is too far in the past` };
    }

    return { isValid: true };
};

/**
 * Validates date range (start date and end date)
 */
export const validateDateRange = (startDate: Date | null, endDate: Date | null, minYears: number = 0): ValidationResult => {
    if (!startDate) {
        return { isValid: false, error: 'Start date is required' };
    }

    if (!endDate) {
        return { isValid: false, error: 'End date is required' };
    }

    if (endDate <= startDate) {
        return { isValid: false, error: 'End date must be after start date' };
    }

    if (minYears > 0) {
        const diffInMilliseconds = endDate.getTime() - startDate.getTime();
        // Average year length (365.25 days) in milliseconds
        const millisecondsPerYear = 1000 * 60 * 60 * 24 * 365.25;
        const yearsDiff = diffInMilliseconds / millisecondsPerYear;

        if (yearsDiff < minYears) {
            return { isValid: false, error: `Course duration must be at least ${minYears} years` };
        }
    }

    return { isValid: true };
};

/**
 * Get password strength indicator
 */
export const getPasswordStrength = (password: string): { strength: 'weak' | 'medium' | 'strong'; feedback: string } => {
    if (!password) {
        return { strength: 'weak', feedback: 'Password is required' };
    }

    let score = 0;

    // Length check
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;

    // Character variety
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++;

    if (score <= 2) {
        return { strength: 'weak', feedback: 'Weak password' };
    } else if (score <= 4) {
        return { strength: 'medium', feedback: 'Medium strength password' };
    } else {
        return { strength: 'strong', feedback: 'Strong password' };
    }
};

/**
 * Sanitize input (trim whitespace, remove special characters if needed)
 */
export const sanitizeInput = (input: string, allowSpecialChars: boolean = true): string => {
    let sanitized = input.trim();

    if (!allowSpecialChars) {
        // Remove special characters except spaces, hyphens, and apostrophes
        sanitized = sanitized.replace(/[^a-zA-Z\s'-]/g, '');
    }

    return sanitized;
};

/**
 * Validates college course selection
 */
export const validateCourseSelection = (course: string): ValidationResult => {
    if (!course || course.trim().length === 0) {
        return { isValid: false, error: 'Please select a course' };
    }

    return { isValid: true };
};

/**
 * Validates specialization selection
 */
export const validateSpecialization = (specialization: string): ValidationResult => {
    if (!specialization || specialization.trim().length === 0) {
        return { isValid: false, error: 'Please select a specialization' };
    }

    return { isValid: true };
};

/**
 * Validates different types of URLs
 * Types: 'linkedin', 'github', 'website', 'general'
 */
export const validateUrl = (url: string, type: 'linkedin' | 'github' | 'website' | 'general' = 'general'): ValidationResult => {
    // Empty value is valid (optional field logic matches form behavior usually)
    // If required, parent should check empty first.
    if (!url || url.trim().length === 0) {
        return { isValid: true };
    }

    const trimmedUrl = url.trim();

    // Regex Patterns
    const patterns = {
        // LinkedIn: Must start with https://(www.)linkedin.com/(in|company)/...
        // Note: Allowing relaxed match to capture valid profile path structures
        linkedin: /^https?:\/\/(www\.)?linkedin\.com\/(in|company)\/[a-zA-Z0-9\-_%\u00C0-\u00FF]+\/?.*$/,

        // GitHub: https://(www.)github.com/username...
        github: /^https?:\/\/(www\.)?github\.com\/[a-zA-Z0-9\-_.]+\/?.*$/,

        // Website/Portfolio: Generic domain structure
        website: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/,

        // General: Just check for http/https protocol
        general: /^https?:\/\/[^\s/$.?#].[^\s]*$/
    };

    // Protocol Check (UX rule: must start with https:// or http://)
    if (!/^https?:\/\//i.test(trimmedUrl)) {
        return { isValid: false, error: 'URL must start with https://' };
    }

    // Pattern Check
    const regex = patterns[type] || patterns.general;
    if (!regex.test(trimmedUrl)) {
        switch (type) {
            case 'linkedin':
                return { isValid: false, error: 'Enter a valid LinkedIn URL (e.g. https://linkedin.com/in/name)' };
            case 'github':
                return { isValid: false, error: 'Enter a valid GitHub URL (e.g. https://github.com/username)' };
            case 'website':
                return { isValid: false, error: 'Enter a valid website URL' };
            default:
                return { isValid: false, error: 'Enter a valid URL' };
        }
    }

    return { isValid: true };
};

/**
 * Helper to auto-fix URL format
 * Prepends https:// if missing
 */
export const fixUrlFormat = (url: string): string => {
    if (!url) return '';
    let fixed = url.trim();
    if (fixed && !/^https?:\/\//i.test(fixed)) {
        return `https://${fixed}`;
    }
    return fixed;
};

/**
 * Validates minimum age
 */
export const validateAge = (dateOfBirth: Date | null, minAge: number): ValidationResult => {
    if (!dateOfBirth) {
        return { isValid: false, error: 'Date of Birth is required' };
    }

    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();

    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    if (age < minAge) {
        return { isValid: false, error: `You must be at least ${minAge} years old` };
    }

    return { isValid: true };
};
