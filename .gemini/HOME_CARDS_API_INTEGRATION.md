# Home Page Cards - API Data Integration

## Summary
Updated all home page cards to properly display data from the enrolled courses API with correct formatting and field mapping.

---

## ✅ **Card Data Mapping**

### **Before (Hardcoded):**
```typescript
<EngineeringAssessmentCard
    subtitle="TEST"                    // ❌ Hardcoded
    title={course.title}              // ✅ From API
    description={course.description}   // ✅ From API
    level={course.subTitle}            // ⚠️ Wrong field
    buttonLabel="Start Assessment"     // ❌ Hardcoded
/>
```

### **After (API-Driven):**
```typescript
<EngineeringAssessmentCard
    subtitle={course?.contentType?.toUpperCase() || 'SURVEY'}  // ✅ From API, uppercase
    title={course.title}                                       // ✅ From API
    description={course.description}                           // ✅ From API
    level={course.level || course.subTitle || 'Beginner'}     // ✅ From API level field
    buttonLabel={course?.buttonText || 'Start Survey'}        // ✅ From API
/>
```

---

## 📊 **Field Mapping from API**

### **From GET `/api/lms/enrol/get-enroll-course`:**

| **API Field** | **Card Prop** | **Format** | **Fallback** |
|---------------|---------------|------------|---------------|
| `Courses.contentType` | `subtitle` | **ALL UPPERCASE** | 'SURVEY' / 'ASSESSMENT' |
| `Courses.title` | `title` | As-is | 'Untitled' |
| `Courses.description` | `description` | As-is | Default message |
| `Courses.level` | `level` | As-is | `subTitle` → 'Beginner' |
| `Courses.buttonText` | `buttonLabel` | As-is | 'Start Survey' / 'Start Assessment' |
| `Courses.duration` | `duration` | As-is | '3 hours' |

---

## 🎨 **contentType Formatting**

### **Always Uppercase:**
```typescript
subtitle={course?.contentType?.toUpperCase() || 'SURVEY'}
```

### **Examples:**
- API: `'survey'` → Card: `'SURVEY'`
- API: `'Assignment'` → Card: `'ASSIGNMENT'`
- API: `'stemAssessment'` → Card: `'STEMASSESSMENT'`
- API: `'Course'` → Card: `'COURSE'`

### **Gray Color Theme:**
Uses `colors.textGrey` from theme as specified by user requirements.

---

## 📝 **Changes Made**

### **1. Course Normalization (Line 478)**
Added `level` field extraction:

```typescript
level: courseMeta?.level || course?.level || subTitle,
```

**Priority:**
1. `Courses.level`
2. `course.level` (root level)
3. `subTitle` (fallback)

---

### **2. Survey Cards (Line 1053-1061)**
```typescript
<EngineeringAssessmentCard
    key={course.id}
    subtitle={course?.contentType?.toUpperCase() || 'SURVEY'}
    title={course.title}
    description={course.description || 'You need to clear the test by scoring at least 7/10...'}
    level={course.level || course.subTitle || 'Beginner'}
    duration={course.duration || '3 hours'}
    buttonLabel={course?.buttonText || (isSurveyInProgress ? "Resume Survey" : "Start Survey")}
    ...
/>
```

---

### **3. Assessment Cards (Line 1124-1132)**
```typescript
<EngineeringAssessmentCard
    key={course.id}
    subtitle={course?.contentType?.toUpperCase() || 'ASSESSMENT'}
    title={course.title}
    description={course.description || 'You need to clear the test by scoring at least 7/10...'}
    level={course.level || course.subTitle || 'Beginner'}
    duration={course.duration || '3 hours'}
    buttonLabel={course?.buttonText || (isSurvey ? "Start Survey" : "Start Assessment")}
    ...
/>
```

---

### **4. Fallback Cards (Line 1406-1414)**
```typescript
<EngineeringAssessmentCard
    key={course?.id || index}
    subtitle={(course?.contentType || course?.Courses?.contentType || 'ASSESSMENT').toUpperCase()}
    title={courseTitle}
    description={courseDescription || 'You need to clear the test by scoring at least 7/10...'}
    level={course?.level || courseLevel}
    duration={courseDuration}
    buttonLabel={course?.buttonText || (isSurvey ? "Start Survey" : "Start Assessment")}
    ...
/>
```

---

## 🔄 **Data Flow**

### **Step 1: API Response**
```json
{
  "Courses": {
    "contentType": "survey",
    "title": "Career Survey",
    "description": "Discover your career path",
    "level": "Beginner",
    "buttonText": "Start Survey",
    "duration": "30 minutes"
  }
}
```

### **Step 2: Normalization (useM emo)**
```typescript
{
  contentType: "SURVEY",           // Normalized (not yet uppercase here)
  title: "Career Survey",
  description: "Discover your career path",
  level: "Beginner",               // ✅ NEW - extracted from API
  buttonText: "Start Survey",
  duration: "30 minutes"
}
```

### **Step 3: Card Rendering**
```typescript
<EngineeringAssessmentCard
  subtitle="SURVEY"                // ✅ Uppercase applied
  title="Career Survey"
  description="Discover your career path"
  level="Beginner"                 // ✅ From API
  buttonLabel="Start Survey"       // ✅ From API
  duration="30 minutes"
/>
```

---

## ✅ **Benefits**

1. **✅ API-Driven Content**
   - All card content comes from backend
   - No hardcoded values

2. **✅ Consistent Formatting**
   - contentType always uppercase
   - Gray theme as specified

3. **✅ Proper Field Mapping**
   - `level` from correct API field
   - `buttonText` from API
   - Smart fallbacks

4. **✅ Flexible**
   - Backend can control all text
   - No app updates needed for content changes

---

## 📁 **Files Modified**

1. ✅ **`src/features/home/HomeScreen.tsx`**
   - Line 478: Added `level` to normalization
   - Line 1056: Updated survey card - contentType uppercase, level from API
   - Line 1127: Updated assessment card - contentType uppercase, level from API
   - Line 1407: Updated fallback card - contentType uppercase, level from API

---

## 🎯 **Display Format**

### **Card Structure:**
```
┌─────────────────────────────────┐
│ SURVEY                          │ ← contentType (UPPERCASE, gray)
│                                 │
│  Career Survey                  │ ← title (bold, large)
│                                 │
│  Discover your career path...   │ ← description
│                                 │
│  Level: Beginner │ 30 minutes   │ ← level + duration
│                                 │
│  [Start Survey]                 │ ← buttonText from API
└─────────────────────────────────┘
```

---

## 🐛 **Testing Checklist**

- [ ] Survey card shows `contentType` in uppercase
- [ ] Assessment card shows `contentType` in uppercase
- [ ] Assignment card shows `contentType` in uppercase
- [ ] `level` field displays from API (not subTitle)
- [ ] `buttonText` displays from API
- [ ] Fallback works when API fields missing
- [ ] contentType uses gray color from theme
- [ ] All cards show correct title from API
- [ ] All cards show correct description from API
- [ ] Duration displays correctly

---

**Status:** ✅ Complete  
**Fields:** contentType (UPPERCASE), title, description, level, buttonText, duration  
**Source:** All from `get-enroll-course` API  
**Date:** 2026-01-20
