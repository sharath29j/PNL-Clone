# Career Survey Console Logging - API Debugging

## Summary
Added comprehensive console logging to the Career Survey flow to help debug API integration and track the survey lifecycle.

---

## Console Logs Added

### 📋 **Survey Initialization**
When the survey screen loads:

```javascript
📋 [SURVEY] Fetching questions for lessonId: <id>
📋 [SURVEY] Route attemptId: <id or undefined>
📋 [SURVEY] Route questionData: Provided / None
```

**What to check:**
- ✅ LessonId should be present
- ✅ AttemptId may be undefined on first load
- ✅ QuestionData shows if questions were passed via route

---

### 📤 **API Request**
When calling the getSurveyQuestions API:

```javascript
📤 [SURVEY API] Calling getSurveyQuestions with lessonId: <id>
```

**What to check:**
- ✅ Verify lessonId is correct
- ✅ Check network tab for actual API call

---

### 📥 **API Response**
When receiving questions from API:

```javascript
📥 [SURVEY API] Response: {
  "attemptId": "...",
  "questionData": [...],
  "timeLimit": 60
}
```

**What to check:**
- ✅ Response structure is correct
- ✅ `questionData` array exists and has questions
- ✅ `attemptId` is present
- ✅ `timeLimit` is set (optional)

---

### ✅ **Questions Loaded**
After questions are processed:

```javascript
✅ [SURVEY] Loaded <count> questions from API
✅ [SURVEY] AttemptId: <id>
```

**OR** (if loaded from route):

```javascript
✅ [SURVEY] Loaded from route questionData: <count> questions
✅ [SURVEY] AttemptId: <id>
```

**What to check:**
- ✅ Question count is correct
- ✅ AttemptId is set
- ✅ Questions render on screen

---

### ❌ **Errors**
If something goes wrong:

```javascript
❌ [SURVEY] No questions found in response
```

OR

```javascript
❌ [SURVEY] Error fetching questions: <error message>
```

**What to check:**
- 🔍 Check API response structure
- 🔍 Verify lessonId is valid
- 🔍 Check network errors
- 🔍 Verify backend is responding

---

### ✅ **Answer Submission**
When user clicks "Next" after answering:

```javascript
✅ [SURVEY] Answer submitted for question: <questionId>
Answer: ["2"]
Status: submitted
```

**What to check:**
- ✅ QuestionId matches current question
- ✅ Answer is correct (1-based index)
- ✅ Status is appropriate:
  - `submitted` (answered, not marked)
  - `toReview` (answered and marked for review)
  - `notSubmitted` (not answered)

---

### ✅ **Mark for Review**
When user marks a question for review:

```javascript
✅ [SURVEY] Question marked for review: <questionId>
Status: toReview
```

**What to check:**
- ✅ QuestionId is correct
- ✅ Status reflects review state

---

### ✅ **Final Submission**
When user submits the entire survey:

```javascript
✅ [SURVEY] Survey submitted successfully with <count> questions
📊 [SURVEY] Final submission data: [
  {
    "questionId": "...",
    "chosenAnswer": ["2"],
    "status": "submitted"
  },
  ...
]
```

**What to check:**
- ✅ All questions included in submission
- ✅ Answers are correct
- ✅ Statuses are appropriate
- ✅ No undefined values in chosenAnswer arrays

---

## How to Debug with Console Logs

### 1. **Open Developer Console**
- Chrome DevTools (F12)
- React Native Debugger
- Expo logs

### 2. **Filter Logs**
Search for: `[SURVEY]` to see only survey-related logs

### 3. **Check Flow**
Expected console flow:

```
📋 [SURVEY] Fetching questions for lessonId: 123
📤 [SURVEY API] Calling getSurveyQuestions...
📥 [SURVEY API] Response: {...}
✅ [SURVEY] Loaded 10 questions from API
✅ [SURVEY] AttemptId: abc123

(User answers questions)
✅ [SURVEY] Answer submitted for question: q1, Answer: ["1"], Status: submitted
✅ [SURVEY] Answer submitted for question: q2, Answer: ["3"], Status: submitted

(User submits survey)
✅ [SURVEY] Survey submitted successfully with 10 questions
📊 [SURVEY] Final submission data: [...]
```

---

## Common Issues to Look For

### ❌ **No Questions Loaded**
**Console shows:**
```
❌ [SURVEY] No questions found in response
```

**Fix:**
- Check API response structure
- Verify `response.questionData` exists
- Check backend is returning correct format

---

### ❌ **Missing AttemptId**
**Console shows:**
```
✅ [SURVEY] AttemptId: null
```

**Fix:**
- Check if `response.attemptId` exists in API response
- Verify backend is creating an attempt
- Check enrollment API is working

---

### ❌ **Answer Not Submitting**
**Console shows no answer logs when clicking Next**

**Fix:**
- Check if `attemptId` and `lessonId` are present
- Look for Alert errors
- Check network tab for failed requests

---

### ❌ **Final Submission Failing**
**Console shows submission data but navigation doesn't happen**

**Fix:**
- Check for API errors in catch block
- Verify response is successful
- Check navigation path is correct

---

## Testing Checklist

- [ ] Console shows lessonId on load
- [ ] Console shows API request
- [ ] Console shows API response with data
- [ ] Console shows question count
- [ ] Console shows attemptId
- [ ] Console shows answer submissions when clicking Next
- [ ] Console shows marked for review when toggled
- [ ] Console shows final submission data
- [ ] Console shows success message on completion
- [ ] No error logs appear during normal flow

---

## Files Modified

- `src/features/assessments/survey/SurveyAssessmentQuestions.tsx`
  - Added logging to `fetchQuestions` function
  - Added logging to answer submission
  - Added logging to mark for review
  - Added logging to final submission

---

**Status:** ✅ Console logging added for full survey debugging  
**Date:** 2026-01-20
