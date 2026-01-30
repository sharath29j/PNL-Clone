# Replace Dropdowns with Calendar for Dates

## Summary
Replacing month/year dropdown selectors with calendar date pickers in Work/Internship and Education Details screens using the existing `DateField` component.

---

## Current State

Both screens currently use:
- **Month Dropdown** (January, February, etc.)
- **Year Dropdown** (2024, 2023, etc.)

This is cumbersome for users and doesn't match modern UX standards.

---

## Target State

Replace with `DateField` component (calendar picker) that:
- ✅ Shows a visual calendar
- ✅ Allows easy date selection
- ✅ Better UX than dropdowns
- ✅ Returns a `Date` object

---

## Files to Modify

### 1. **EditWorkInternshipDetailsScreen.tsx**
- Replace start date dropdowns (lines 357-379)
- Replace end date dropdowns (lines 381-405)

### 2. **EditEducationDetailsScreen.tsx**  
- Replace start date dropdowns (lines 277-298)
- Replace end date dropdowns (lines 300-331)

---

## Implementation Plan

### Step 1: Add DateField Import
```typescript
import DateField from '../../components/SignUp/DateField';
```

### Step 2: Change State from Month/Year to Date
```typescript
// Before
const [startMonth, setStartMonth] = useState('');
const [startYear, setStartYear] = useState('');

// After  
const [startDate, setStartDate] = useState<Date | null>(null);
```

### Step 3: Parse Existing Dates
```typescript
// Parse from API format "YYYY-MM" to Date object
const parseAPIDate = (dateStr: string): Date | null => {
    if (!dateStr || dateStr.length !== 7) return null;
    const [year, month] = dateStr.split('-');
    return new Date(parseInt(year), parseInt(month) - 1, 1);
};

const startDate = parseAPIDate(workData.workStartDate);
```

### Step 4: Replace Dropdown UI with Calendar
```typescript
// Before
<View style={styles.dateSection}>
    <Text style={styles.dateSectionLabel}>Start Date</Text>
    <View style={styles.dateFields}>
        <View style={styles.dateField}>
            <DropdownField
                value={startMonth}
                onValueChange={setStartMonth}
                placeholder="Select Month*"
                options={monthOptions}
            />
        </View>
        <View style={styles.dateField}>
            <DropdownField
                value={startYear}
                onValueChange={setStartYear}
                placeholder="Select Year*"
                options={yearOptions}
            />
        </View>
    </View>
</View>

// After
<View style={styles.dateSection}>
    <Text style={styles.dateSectionLabel}>Start Date*</Text>
    <DateField
        value={startDate}
        onValueChange={setStartDate}
        placeholder="Select start date"
    />
</View>
```

### Step 5: Format for API Submission
```typescript
// Convert Date object back to "YYYY-MM" format for API
const formatDateForAPI = (date: Date | null): string | null => {
    if (!date) return null;
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
};

const formattedStartDate = formatDateForAPI(startDate);
```

---

## Benefits

### ✅ Better UX
- Visual calendar instead of multiple dropdowns
- Faster date selection
- Less clicks required

### ✅ Modern Design
- Matches registration flow (already using DateField)
- Consistent across the app
- More intuitive

### ✅ Less Code
- Remove month/year dropdown options arrays
- Simpler state management
- Cleaner code

###✅ Fewer Errors
- No need to validate month/year separately
- Built-in date validation
- Can't select invalid dates

---

## Validation

Current validation:
```typescript
if (!startYear || !startMonth) {
    Alert.alert('Error', 'Please select start date');
}
```

New validation:
```typescript
if (!startDate) {
    Alert.alert('Error', 'Please select start date');
}
```

---

## Edge Cases to Handle

1. **Currently Working/Pursuing**
   - Disable end date when checkbox is checked
   - Clear end date value when toggled

2. **Date Range Validation**
   - End date must be after start date
   - Dates can't be in future (for completed experiences)

3. **Existing Data Migration**
   - Parse existing "YYYY-MM" format correctly
   - Handle missing/null dates gracefully

---

## Testing Checklist

- [ ] Start date calendar opens and closes
- [ ] End date calendar opens and closes
- [ ] Selected date displays correctly
- [ ] "Currently Working" disables end date
- [ ] Date validation works (end > start)
- [ ] Existing data loads correctly
- [ ] Saves to API in correct format ("YYYY-MM")
- [ ] Empty/null dates handled properly
- [ ] Calendar shows correct month/year initially
- [ ] Works on both Work/Internship and Education screens

---

**Status:** Ready to implement 
**Impact:** High (Better UX, Modern Design)  
**Date:** 2026-01-20
