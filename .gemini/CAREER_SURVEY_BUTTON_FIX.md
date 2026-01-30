# Career Survey Button Text Fix

## Summary
Fixed the career survey to show "Start Survey" instead of "Start Assessment" and properly render content from API.

---

## Issues Fixed

### ❌ **Problem 1: Wrong Button Text**
When clicking "Start Survey" for career survey, the instruction page was showing "Start Assessment" button instead of "Start Survey".

**Root cause:**
- Line 337 in `EngineeringAssessmentInstructionsScreen.tsx` had hard coded `buttonLabel="Start Assessment"`
- Did not check if it was a survey vs assessment

### ❌ **Problem 2: Not Using API Content**
The instruction page was not using the `content` field from the API response to render instructions.

**Root cause:**
- Only checking for `html` field, not `content` field
- Not using route params for title/description properly

---

## ✅ **Fixes Applied**

### **1. Dynamic Button Label**
```typescript
// Before
buttonLabel="Start Assessment"

// After
buttonLabel={quizData.btntext || (isSurvey ? 'Start Survey' : 'Start Assessment')}
```

**Now checks:**
1. First: API response `btntext` field
2. Fallback: If survey → "Start Survey", else → "Start Assessment"

---

### **2. Use Content Field from API**
```typescript
// Added support for 'content' field
} else if (responseData.content) {
    // Use content field if html is not available
    const parsed = parseInstructionsFromHTML(responseData.content);
    const descriptionItems = quizData.description ? [{ text: quizData.description }] : [];
    setAboutItems(descriptionItems.length > 0 ? descriptionItems : (parsed.aboutItems || []));
    setInstructions(parsed.instructions || []);
    setProcedureItems(parsed.procedureItems || []);
}
```

**Now parses:**
- `html` field (original)
- `content` field (new support)

---

### **3. Use Route Params for Survey**
```typescript
// Use route params for title and description
const defaultQuizData: QuizData = {
    shortName: 'Survey',
    title: route.params?.title || 'Career Survey',
    description: route.params?.description || 'The Career Survey collects information about your interests, goals, and preferences to identify your strengths and areas of interest.',
    duration: 'No time limit',
    btntext: routeAttemptId ? 'Resume Survey' : 'Start Survey',
    questions: '80',
};
```

**Now uses:**
- Title from route params (from enrolled courses API)
- Description from route params (from enrolled courses API)
- Fallback to defaults if not provided

---

### **4. Default Button Text from API**
```typescript
btntext: responseData.btntext || 
         responseData.btn_text || 
         responseData.buttonText || 
         (isSurvey ? 'Start Survey' : 'Start Assessment'),
```

**Priority:**
1. `btntext` from API
2. `btn_text` from API
3. `buttonText` from API
4. Fallback based on type (Survey/Assessment)

---

## 🔍 **How It Determines Survey vs Assessment**

```typescript
const isSurvey = lessonId?.includes('LID-A-0022') ||
    lessonId?.includes('LID-2278') ||
    lessonId?.toLowerCase().includes('survey') ||
    route.params?.title?.toLowerCase().includes('survey') ||
    route.params?.title?.toLowerCase().includes('career') ||
    route.params?.contentType?.toLowerCase().includes('survey') ||
    route.params?.contentType === 'survey';
```

**Checks multiple sources:**
- Lesson ID patterns
- Title contains "survey" or "career"
- Content type is "survey"

---

## 📊 **Flow**

### **From Home Screen**
```
User clicks "Start Survey"
    ↓
HomeScreen detects it's a survey (lines 1006-1012)
    ↓
Navigates to EngineeringAssessmentInstructions with:
- lessonId (moodleCourseId)
- title (from course)
- description (from course)
- contentType (from course)
```

### **In Instruction Screen**
```
EngineeringAssessmentInstructions loads
    ↓
Determines it's a survey (lines 54-60)
    ↓
Fetches lesson content from API
    ↓
Parses html or content field
    ↓
Shows button: "Start Survey" (not "Start Assessment")
    ↓
User clicks → Navigates to SurveyAssessmentQuestions
```

---

## ✅ **Testing Checklist**

- [ ] Career survey shows "Start Survey" button
- [ ] Assessment shows "Start Assessment" button
- [ ] Resume survey shows "Resume Survey" button
- [ ] API `btntext` is used when available
- [ ] `content` field is parsed if `html` is not available
- [ ] Title from route params is displayed
- [ ] Description from route params is displayed
- [ ] Instructions render correctly from API
- [ ] Fallback defaults work when API fails

---

## 📁 **Files Modified**

### `src/features/assessments/engineering/EngineeringAssessmentInstructionsScreen.tsx`

**Changes:**
1. ✅ Dynamic button label based on survey vs assessment
2. ✅ Support for `content` field from API
3. ✅ Use route params for title/description
4. ✅ Proper fallback for button text

---

## 🎯 **Expected Behavior**

### **For Career Survey:**
- Button shows: "Start Survey"
- Title: From API or "Career Survey"
- Instructions: Parsed from API `content` or `html` field
- Subtitle: "SURVEY"

### **For Assessment:**
- Button shows: "Start Assessment"
- Title: From API
- Instructions: Parsed from API `content` or `html` field
- Subtitle: "ASSESSMENT" or "TEST"

### **For In-Progress Survey:**
- Button shows: "Resume Survey"
- Previous answers loaded
- Can continue from where they left off

---

**Status:** ✅ Complete  
**Issue:** Career survey showing "Start Assessment" instead of "Start Survey"  
**Fix:** Dynamic button text + API content parsing  
**Date:** 2026-01-20
