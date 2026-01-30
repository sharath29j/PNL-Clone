# State & Nationality Dropdown Fix

## Summary
Fixed the dropdown options for State and Nationality in the Edit Personal Details screen to properly display all Indian states and restrict nationality to India only.

---

## Changes Made

### 1. **New Constants File Created**
**File:** `src/constants/dropdownOptions.ts`

Contains:
- ✅ **All 28 Indian States** (alphabetically sorted)
- ✅ **All 8 Union Territories**
- ✅ **Nationality fixed to India only**

#### Indian States List (36 total):
```typescript
export const INDIAN_STATES = [
    'Andhra Pradesh',
    'Arunachal Pradesh',
    'Assam',
    'Bihar',
    'Chhattisgarh',
    'Goa',
    'Gujarat',
    'Haryana',
    'Himachal Pradesh',
    'Jharkhand',
    'Karnataka',
    'Kerala',
    'Madhya Pradesh',
    'Maharashtra',
    'Manipur',
    'Meghalaya',
    'Mizoram',
    'Nagaland',
    'Odisha',
    'Punjab',
    'Rajasthan',
    'Sikkim',
    'Tamil Nadu',
    'Telangana',
    'Tripura',
    'Uttar Pradesh',
    'Uttarakhand',
    'West Bengal',
    // Union Territories
    'Andaman and Nicobar Islands',
    'Chandigarh',
    'Dadra and Nagar Haveli and Daman and Diu',
    'Delhi',
    'Jammu and Kashmir',
    'Ladakh',
    'Lakshadweep',
    'Puducherry',
];
```

#### Nationality Option:
```typescript
export const NATIONALITY_OPTIONS = ['India'];
```

---

### 2. **Updated EditPersonalDetailsScreen**
**File:** `src/features/profile/EditPersonalDetailsScreen.tsx`

#### Changes:
1. ✅ Imported `INDIAN_STATES` and `NATIONALITY_OPTIONS` constants
2. ✅ Replaced hardcoded nationality options (was 5 countries, now India only)
3. ✅ Replaced hardcoded state options (was 5 states, now all 36)
4. ✅ Fixed TypeScript lint errors (added type annotations)

#### Before:
```typescript
const nationalityOptions = ['India', 'United States', 'United Kingdom', 'Australia', 'Canada'];
const stateOptions = ['Maharashtra', 'Karnataka', 'Tamil Nadu', 'Delhi', 'Gujarat'];
```

#### After:
```typescript
const nationalityOptions = NATIONALITY_OPTIONS; // India only
const stateOptions = INDIAN_STATES; // All Indian states (36)
```

---

## Complete List of Indian States & UTs

### States (28):
1. Andhra Pradesh
2. Arunachal Pradesh
3. Assam
4. Bihar
5. Chhattisgarh
6. Goa
7. Gujarat
8. Haryana
9. Himachal Pradesh
10. Jharkhand
11. Karnataka
12. Kerala
13. Madhya Pradesh
14. Maharashtra
15. Manipur
16. Meghalaya
17. Mizoram
18. Nagaland
19. Odisha
20. Punjab
21. Rajasthan
22. Sikkim
23. Tamil Nadu
24. Telangana
25. Tripura
26. Uttar Pradesh
27. Uttarakhand
28. West Bengal

### Union Territories (8):
1. Andaman and Nicobar Islands
2. Chandigarh
3. Dadra and Nagar Haveli and Daman and Diu
4. Delhi
5. Jammu and Kashmir
6. Ladakh
7. Lakshadweep
8. Puducherry

---

## Benefits

### ✅ **Complete Coverage**
- All 28 states included
- All 8 union territories included
- No missing locations for Indian users

### ✅ **Simplified Nationality**
- Fixed to "India" only (as requested)
- Removes unnecessary country options
- Cleaner UX for Indian-focused app

### ✅ **Maintainability**
- Centralized dropdown options in constants file
- Easy to update in future if needed
- Reusable across components

### ✅ **User Experience**
- Users can now find their actual state
- No confusion with limited options
- Alphabetically sorted for easy navigation

---

## Files Modified

1. **Created:** `src/constants/dropdownOptions.ts`
   - Indian states constant
   - Nationality constant

2. **Updated:** `src/features/profile/EditPersonalDetailsScreen.tsx`
   - Imported constants
   - Replaced hardcoded options
   - Fixed TypeScript errors

---

## Testing Checklist

- [ ] Verify State dropdown shows all 36 options
- [ ] Verify states are alphabetically sorted
- [ ] Verify Nationality dropdown shows only "India"
- [ ] Verify user can select any Indian state
- [ ] Verify selected state saves correctly
- [ ] Verify nationality saves as "India"
- [ ] Check that pincode API still auto-fills state correctly

---

## Future Enhancements

If internationalization is needed in the future:
1. Expand `NATIONALITY_OPTIONS` to include more countries
2. Add conditional state lists based on selected nationality
3. Create separate constants for other countries' states/regions

---

**Status:** ✅ Complete  
**State Dropdown:** 36 options (28 states + 8 UTs)  
**Nationality Dropdown:** 1 option (India only)  
**Date:** 2026-01-20
