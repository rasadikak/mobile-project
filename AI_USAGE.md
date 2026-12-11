# AI Usage Disclosure

During the development of **Orbit** (IN3210 Assignment 2, Index `234177J`), an AI coding assistant was used as a productivity aid for specific parts of the codebase, while overall app design, API selection, testing, and final code review were completed manually.

## What AI Was Used For

- **Validation & State Boilerplate:** Drafting initial `zod` schemas in `src/features/auth/validation.ts` and Redux Toolkit slice/thunk boilerplate for paginated infinite scroll (`src/features/articles/articlesSlice.ts`) and favourites persistence (`src/features/favourites/favouritesSlice.ts`).
- **Unit Test Scaffolding:** Generating initial Jest test cases for pagination deduplication (`__tests__/paginationUtils.test.ts`), form validation (`__tests__/validation.test.ts`), and Redux reducer transitions.
- **TypeScript & Lint Troubleshooting:** Suggesting fixes for React Native 0.89 `StatusBar` prop type changes and ESLint `react-native/no-inline-styles` warnings.

## Cases Where AI Output Was Corrected or Changed

1. **Jest Mock Setup Compatibility:**  
   The initial `jest.setup.js` suggestion imported `@react-native-async-storage/async-storage/jest/async-storage-mock`, which does not exist in the installed AsyncStorage version, and omitted `compatibilityFlags` and `ScreenStackItem` from the `react-native-screens` mock—causing multiple test suites to fail. I replaced the AsyncStorage mock with a lightweight in-memory `Map` implementation, added `/* eslint-env jest */` for ESLint, and added the missing `react-native-screens` exports (`compatibilityFlags`, `featureFlags`, `ScreenStackItem`) so all 6 test suites pass cleanly.
2. **React Native 0.89 Form & StatusBar Typing:**  
   AI-suggested snippets initially passed `react-hook-form`'s `handleSubmit(onSubmit)` directly to `TouchableOpacity`'s `onPress` and included `backgroundColor` on `<StatusBar />`. Because React Native 0.89 tightened `GestureResponderEvent` and removed `backgroundColor` from `StatusBarProps`, I wrapped `handleSubmit(onSubmit)()` inside an explicit arrow function and removed the deprecated `StatusBar` prop so `tsc --noEmit` passes with zero errors.
