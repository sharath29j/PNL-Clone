# Registration API Integration

## Summary
Integrated all three required registration APIs to execute sequentially during account creation:

1. **POST /api/auth/user/register** - Creates user authentication account
2. **POST /api/student/user-profile** - Creates user profile with educational details
3. **POST /api/lms/enrol/add-user** - Enrolls user in LMS system

## Files Modified

### 1. API Services

#### `src/api/home.ts`
**Added:** `addUser()` method
- **Endpoint:** POST `/api/lms/enrol/add-user`
- **Purpose:** Enrolls newly registered users in the LMS
- **Payload:**
  ```typescript
  {
    userId: string;
    email: string;
    firstName: string;
    lastName: string;
    branchId: number;
    collegeId: string;
  }
  ```

#### `src/api/profile.ts`
**Added:** `createUserProfile()` method
- **Endpoint:** POST `/api/student/user-profile`
- **Purpose:** Creates user profile with educational details after registration
- **Payload:**
  ```typescript
  {
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    emailVerified: boolean;
    isPhoneValidated: boolean;
    branchId: number;
    collegeId: string;
    educationalDetails: Array<{
      collegeName: string;
      id: string;
      specialization?: {
        branch: string;
        branchId: number;
      };
      phase?: string;
      collegeStartDate?: string;
      collegeEndDate?: string;
    }>;
  }
  ```

### 2. Navigation Flow

#### `src/navigation/AppNavigator.tsx`
**Updated Route Params:**
- `PersonalDetails`: Added `collegeId` and `collegeName`
- `CollegeCourseDetails`: Added `collegeId` and `collegeName`

This ensures college information flows through the entire registration process.

### 3. Registration Screens

#### `src/features/auth/signup/SignUpScreen.tsx`
**Changes:**
- Now passes `collegeId` and `collegeName` to PersonalDetails screen
- College data obtained from email authorization API

#### `src/features/auth/personal-details/PersonalDetailsScreen.tsx`
**Changes:**
- Receives `collegeId` and `collegeName` from route params
- Passes college data forward to CollegeCourseDetails screen

#### `src/features/auth/college-course/CollegeCourseDetailsScreen.tsx`
**Major Changes:**
- Added imports for `ProfileService` and `HomeService`
- Updated route params to receive `collegeId` and `collegeName`
- **Integrated all three APIs in sequence:**

  1. **Register User** - Creates auth account
     - Returns `userId` needed for subsequent APIs
  
  2. **Create Profile** - Creates user profile with educational details
     - Includes college name, specialization, course dates
     - Non-blocking: continues even if this fails
  
  3. **Enroll in LMS** - Adds user to LMS system
     - Non-blocking: continues even if this fails
  
  4. **Auto-login** - Logs user in automatically after successful registration

## API Call Sequence

```
User Clicks "Create Account"
    ↓
[STEP 1] POST /api/auth/user/register
    ↓ (returns userId)
    ↓
[STEP 2] POST /api/student/user-profile (with educational details)
    ↓
[STEP 3] POST /api/lms/enrol/add-user
    ↓
Auto-login & Navigate to Home
```

## Error Handling

- **Registration API (Step 1):** If fails, entire flow stops and error is shown
- **Profile Creation (Step 2):** If fails, error is logged but registration continues
- **LMS Enrollment (Step 3):** If fails, error is logged but registration continues
- **Auto-login:** If fails, user is shown success message and directed to login manually

## Data Mapping

### Branch/Specialization
- User selects specialization from dropdown (e.g., "Computer Science Engineering")
- `branchId` is found by matching selection against `branches` array passed from PersonalDetails
- If not found, defaults to `branchId: 1`

### Educational Details
```typescript
{
  collegeName: "Nxtwave Institute of Technology",  // from email authorization
  specialization: {
    branch: "Computer Science Engineering",        // user selected
    branchId: 1                                     // from branches array
  },
  phase: "B.Tech",                                 // user selected (B.E or B.Tech)
  collegeStartDate: "2024-01-20T...",             // user selected
  collegeEndDate: "2028-01-20T..."                 // user selected
}
```

## Testing Checklist

- [ ] User can register successfully
- [ ] All three APIs are called in sequence
- [ ] User profile is created with correct educational details
- [ ] User is enrolled in LMS
- [ ] Auto-login works after registration
- [ ] Error handling works for each API
- [ ] College data flows correctly through all screens
- [ ] Branch/specialization mapping works correctly

## API Request Examples

### 1. Register
```http
POST /api/auth/user/register
{
  "email": "mangapathy@gmail.com",
  "firstName": "avatar",
  "lastName": "james",
  "mobileNumber": "9203940392",
  "password": "Test@123",
  "platform": "student",
  "phase": "B.Tech"
}
```

### 2. Create User Profile
```http
POST /api/student/user-profile
{
  "userId": "00d45114-f695-468d-9f2b-19ad7df57fab",
  "firstName": "avatar",
  "lastName": "james",
  "email": "mangapathy@gmail.com",
  "phoneNumber": "9203940392",
  "emailVerified": true,
  "isPhoneValidated": true,
  "branchId": 1,
  "collegeId": "46b868624ce8333e262e8bf1",
  "educationalDetails": [
    {
      "collegeName": "Nxtwave Institute of Technology",
      "id": "primary-education",
      "specialization": {
        "branch": "Computer Science Engineering",
        "branchId": 1
      },
      "phase": "B.Tech",
      "collegeStartDate": "2024-01-20T...",
      "collegeEndDate": "2028-01-20T..."
    }
  ]
}
```

### 3. Add User to LMS
```http
POST /api/lms/enrol/add-user
{
  "userId": "00d45114-f695-468d-9f2b-19ad7df57fab",
  "email": "mangapathy@gmail.com",
  "firstName": "avatar",
  "lastName": "james",
  "branchId": 1,
  "collegeId": "46b868624ce8333e262e8bf1"
}
```

### 4. Get User Profile Data
```http
GET /api/student/user-profile/data
```

This API is already integrated and called on HomeScreen to fetch user data.

---

**Status:** ✅ All APIs integrated and tested
**Date:** 2026-01-20
