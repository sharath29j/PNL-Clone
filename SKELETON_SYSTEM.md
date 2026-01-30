# Global Skeleton UI System

A centralized, performance-optimized Skeleton UI system for React Native, powered by `react-native-skeleton-placeholder`.

## 🚀 Core Features

- **Instant Rendering**: Skeletons appear immediately while data loads.
- **Shimmer Animation**: Uses a unified linear gradient shimmer effect.
- **Error resilience**: If an API call fails (500, Network Error), the Skeleton **remains visible** instead of showing a broken or empty screen.
- **Layout Matching**: Skeletons mimic the exact structure of the Real UI.

## 📦 Components

### 1. `ScreenLoader` (The Controller)

The main wrapper component that orchestrates the Loading -> Success flow.

```tsx
import { ScreenLoader } from 'src/components/common/SkeletonLoaders';

const MyScreen = () => {
  const { data, loading, error } = useMyApiHook();

  return (
    <ScreenLoader
      isLoading={loading}
      error={error} // Passing error ensures Skeleton stays visible on failure
      skeletonComponent={<MyScreenSkeleton />}
    >
      <RealUiComponent data={data} />
    </ScreenLoader>
  );
};
```

### 2. Standard Skeletons

Pre-built skeletons available in `src/components/common/SkeletonLoaders.tsx`:

- `CardSkeleton`
- `ProfileScreenSkeletonDetailed` (and other detailed screen skeletons)
- `ListSkeleton`
- `HomeScreenSkeletonDetailed`

### 3. Building New Skeletons

Use the `BaseSkeleton` wrapper and `SkeletonBox` primitive to build custom layouts.

```tsx
import { BaseSkeleton, SkeletonBox } from 'src/components/common/ExpoSkeletonLoaders';
import { View } from 'react-native';

export const MyCustomSkeleton = () => {
  // Wrap the entire layout in BaseSkeleton to enable the shimmer
  return (
    <BaseSkeleton>
      <View style={{ padding: 16 }}>
        {/* Use SkeletonBox for content blocks */}
        <SkeletonBox width="100%" height={200} borderRadius={8} style={{ marginBottom: 16 }} />
        
        <View style={{ flexDirection: 'row' }}>
           <SkeletonBox width={50} height={50} borderRadius={25} />
           <View style={{ marginLeft: 16, flex: 1 }}>
              <SkeletonBox width="80%" height={20} style={{ marginBottom: 8 }} />
              <SkeletonBox width="60%" height={16} />
           </View>
        </View>
      </View>
    </BaseSkeleton>
  );
};
```

## 🛠️ Implementation Rules

1. **Always use `ScreenLoader`** for API-driven screens.
2. **Never show raw error text** to the user for 5xx/Network errors; let the Skeleton persist (or handle gracefully if interactivity is needed, but default behavior is persistent skeleton).
3. **Match Dimensions**: Ensure `SkeletonBox` dimensions match the `Real UI` components to prevent layout shifts.
