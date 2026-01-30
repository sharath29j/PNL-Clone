# CreamCollar App - Codebase Structure & Flow

This document provides a comprehensive overview of the CreamCollar app codebase (`/src`), detailing the architecture, key component calling flows, and data management strategies.

## 1. High-Level Architecture
The application is built using **React Native (Expo)** with **TypeScript**. It follows a **Feature-First (Domain-Driven)** directory structure, meaning code is organized by business feature rather than file type (e.g., `features/assessments` rather than `screens/assessments`).

### Core Directories (`/src`)
*   **`api/`**: Centralized Axios API services. Each file corresponds to a backend domain (e.g., `assessment.ts`, `auth.ts`).
*   **`components/`**: Shared "dumb" UI components (e.g., Buttons, Loaders, Icons).
*   **`features/`**: The core business logic. Contains screens, local hooks, and feature-specific components.
*   **`hooks/`**: Global reusable hooks (e.g., `useProfileGating`).
*   **`navigation/`**: Application routing configuration.
*   **`store/`**: Global state management (likely Zustand or Redux).
*   **`styles/`**: Centralized design tokens (Colors, Typography).
*   **`utils/`**: Helper functions (validators, storage wrappers).

---

## 2. End-to-End Navigation Flow

The **`AppNavigator.tsx`** is the detailed map of the application. It uses a Stack Navigator.

### A. Authentication & Onboarding
*   **Flow:** `Login` $\rightarrow$ `Home` (for existing users)
*   **Flow:** `Register` $\rightarrow$ `VerificationOTP` $\rightarrow$ `PersonalDetails` $\rightarrow$ `CollegeCourseDetails` $\rightarrow$ `AccountCreatedSuccess` $\rightarrow$ `Login`

### B. The Home Hub (`HomeScreen.tsx`)
The `HomeScreen` is the central dispatcher. It fetches the user's enrolled courses and decides where to route them.

*   **Data Source:** `useProfileStore` calls `initializeHome()` to fetch:
    *   `enrolledCourses`: List of active/completed cards.
    *   `profilePercentage`: Used for gating.
*   **Gating Logic (`useProfileGating.tsx`):**
    *   Before entering most assessments, the app checks if the user's profile is >80% complete.
    *   **Exception:** STEM Assessments and certain courses bypass this check.
*   **Routing Logic:**
    1.  **STEM Assessment:** `handleCardStart` $\rightarrow$ `StemAssessmentInstructions`
    2.  **Assignment:** `handleCardStart` $\rightarrow$ `AssignmentInstructions`
    3.  **Survey/Engineering:** `handleCardStart` $\rightarrow$ `EngineeringAssessmentInstructions`
    4.  **Learning Content:** Opens Moodle webview.

---

## 3. Feature Deep Dives

### Feature 1: STEM Assessment
**Goal:** Take a multi-section timed quiz (Numerical, Verbal, etc.).

**Key Files:**
*   `src/features/assessments/stem/StemAssessmentInstructionsScreen.tsx`
*   `src/features/assessments/stem/StemAssessmentTestScreen.tsx`
*   `src/features/assessments/hooks/useStemAssessmentEngine.ts`

**Flow:**
1.  **Instructions:** User clicks "Start Test". params: `{ lessonId, moodleCourseId }`.
2.  **Test Engine Initialization (`useStemAssessmentEngine`):**
    *   Calls `AssessmentService.attemptQuiz({ page: 'start' })`.
    *   **Parsing:** Converts raw backend response into strictly typed `Section[]` objects (Numerical, Verbal).
    *   **Timer Sync:** Sets `sectionStartTime` based on backend timestamp to handle resumed attempts.
3.  **Taking the Test:**
    *   **Rendering:** `StemAssessmentTestScreen` maps `engine.currentSection` questions to UI.
    *   **Answering:** User taps option $\rightarrow$ `engine.saveQuestion` (Optimistic UI update + Background API call).
4.  **Submission:**
    *   **Section:** click Next Section $\rightarrow$ `engine.submitSection()` (API: `page: 'section-submit'`).
    *   **Final:** click Submit $\rightarrow$ `engine.submitQuiz()` (API: `page: 'quiz-submit'` + `page: 'score'`).
5.  **Result:**
    *   Engine returns `scoreResponse`.
    *   Screen navigates to `StemAssessmentReportScreen`.

### Feature 2: Assignments
**Goal:** Upload a file or write text for a subjective assignment.

**Key Files:**
*   `src/features/assignments/AssignmentAttemptScreen.tsx`
*   `src/features/assignments/components/AssignmentSubmissionPanel.tsx`
*   `src/api/assignment.ts`

**Flow:**
1.  **Check Status:** On mount, calls `AssignmentService.startAssignment(moodleCourseId)`.
    *   *Critical:* Uses `moodleCourseId` as the `lessonId` in API payload.
    *   Determines state: `not_started`, `draft`, `submitted`.
2.  **Draft Mode:**
    *   User types text / selects file.
    *   **Upload:** `AssignmentService.uploadAssignFile`. Returns `fileId`.
    *   **Save:** `AssignmentService.saveDraft` sends `{ text, fileId, page: 'draft' }`.
3.  **Submit Mode:**
    *   User clicks "Submit".
    *   Calls `AssignmentService.submitAssignment`.
    *   Navigates to `AssignmentSubmittedSuccessScreen`.

### Feature 3: Profile System
**Goal:** Manage user data and calculate "readiness" percentage.

**Key Files:**
*   `src/store/useProfileStore.ts`
*   `src/hooks/useProfileGating.ts`

**Data Flow:**
1.  `ProfileService.fetchProfileData()`: Basic info (Name, Email).
2.  `ProfileService.fetchProfileDetails()`: Deep info (Education, Work).
3.  `ProfileService.fetchProfilePercentage()`: Returns `{ overallPercentage, sectionPercentages }`.
4.  **UI:** `CompleteProfileWidget` on Home uses this store data to show the progress ring.

---

## 4. Shared API Layer (`src/api/`)

The app uses a singleton pattern for API services, wrapping a global Axios instance (`GlobalAxiosConfig.ts`).

| Service | File | Key Functions |
| :--- | :--- | :--- |
| **Assessment** | `assessment.ts` | `attemptQuiz` (Polymorphic: handles start, save, submit, score) |
| **Assignment** | `assignment.ts` | `startAssignment`, `uploadAssignFile`, `submitAssignment` |
| **Auth** | `auth.ts` | `login`, `register`, `verifyOtp` |
| **Home** | `home.ts` | `getEnrollCourse` (Dashboard data) |
| **Profile** | `profile.ts` | `fetchProfileData`, `updateProfile` |

---

## 5. UI System & Design Tokens
**File:** `src/styles/theme.ts`

The app strictly follows Figma tokens.
*   **Colors:** `colors.primaryBlue`, `colors.textGrey`, etc.
*   **Typography:** `typography.h6`, `typography.p1Bold` (Pre-defined font styles).
*   **Inputs:** `inputVariants` (Defines strict styles for `default`, `focused`, `error`, `disabled` states).

**Reusable Components:**
*   `UnifiedTimer.tsx`: Standard SVG-based circular timer.
*   `UnifiedQuestionTag.tsx`: Question palette number button (Active/Answered/Review states).
*   `PrimaryButton.tsx`: Standard app button.

---

## 6. Key Data Objects (Models)

### `Section` (Assessment)
```typescript
interface Section {
    id: string;
    title: string;       // "Numerical Ability"
    timeLimit: number;   // Seconds (e.g., 900)
    questions: Question[];
    status: 'locked' | 'active' | 'completed';
}
```

### `AssignmentAttemptInfo`
```typescript
interface AssignmentAttemptInfo {
    status: 'not_started' | 'in_progress' | 'submitted' | 'evaluated';
    deadline: string;
    file?: string | null;  // URL or Filename
    is_draft: boolean;
    submissionText?: string;
}
```

---

## 7. Developer Cheatsheet (Quick lookup)

*   **Where is the router?** `src/navigation/AppNavigator.tsx`
*   **Where are the API calls?** `src/api/`
*   **Where are the colors?** `src/styles/theme.ts`
*   **How does the timer work?** See `useStemAssessmentEngine.ts` (custom hook managing `setInterval`).
*   **Where is the Home logic?** `src/features/home/HomeScreen.tsx` + `src/store/useProfileStore.ts`.
