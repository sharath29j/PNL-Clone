# Notification System Flow

This document outlines the architecture and data flow for the newly implemented Notification System.

## 1. Architecture Overview

The notification system follows a **Store-First Architecture** where `useProfileStore` acts as the single source of truth for notification data and badge counts.

### Key Components:
- **Header Bell**: `src/components/shared/NotificationBell.tsx`
- **Screen**: `src/screens/NotificationScreen.tsx`
- **Item Row**: `src/components/shared/NotificationItem.tsx`
- **Store**: `src/store/useProfileStore.ts`
- **API Service**: `src/api/notification.ts`

## 2. Detailed Data Flow

### A. Initialization (Data Fetching)
1. User logs in / App Starts.
2. `HomeScreen` mounts and calls `useProfileStore.initializeHome()`.
3. **Step 4** of `initializeHome` executes `NotificationService.getNotifications()`.
4. **API Call**: `GET /api/student/notification/{userId}`
   - `userId` is retrieved dynamically from Secure Storage.
5. **State Update**:
   - `notifications` object (grouped by `today`, `yesterday`, `older`) is saved to Store.
   - `badgeCount` is calculated by summing all unread items across these groups.

### B. Displaying Notifications
1. **Header**: 
   - `Header.tsx` subscribes to `badgeCount`.
   - Passes count to `NotificationBell`.
   - If `badgeCount > 0`, a red badge is displayed.
2. **Notification Screen**:
   - Accessed via Bell Icon tap.
   - Subscribes to `notifications` state.
   - Renders a `SectionList` with 3 persistent groups: "Today", "Last 7 days", "Older".
   - **Empty States**: If a group has no items, it renders a placeholder with "No new notifications".

### C. Interaction: Marking as Read
1. User taps a notification item.
2. `NotificationScreen` calls `markNotificationAsRead(id)` action in `useProfileStore`.
3. **Optimistic Update**:
   - Store immediately finds the item in the relevant group (`today`, `yesterday`, or `older`).
   - Updates `isRead` to `true`.
   - Recalculates `badgeCount` instantly (removing the unread count).
4. **Background API Sync**:
   - Store silently calls `NotificationService.markAsRead(id)`.
   - **API Call**: `PUT /api/student/notification/read/{id}`.
   - If API fails, the local state remains read (non-blocking UX).

## 3. Assets & Styling
- **Icons**: 
  - `bell-2.svg` (Notification items)
  - `arrow_outward.svg` (Navigation indicator)
  - `CrossIcon.svg` (Empty state)
  - `NotificationIcon.svg` (Header Bell)
- **Typography**: Follows Figma `Inter` styles (`s1Regular`, `p4SemiBold`).
- **Colors**: Uses theme colors (`colors.textGrey`, `colors.lightGrey`).

## 4. Error Handling
- **API Failures**: Handled gracefully; returns null, allowing the app to continue without notifications.
- **Empty Data**: Handled via "No new notifications" placeholders.
