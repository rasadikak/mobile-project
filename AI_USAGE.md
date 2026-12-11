# AI Usage Disclosure

This project (`Orbit`, IN3210 Assignment 2, Index `234177J`) was developed with assistance from Antigravity (AI coding assistant). Every file, type definition, Redux thunk, and test was reviewed, verified against `tsc`, `eslint`, and `jest`, and adapted to match React Native 0.89.0 and the assignment specification.

## What AI Was Used For

- **Project Scaffolding & Native Configuration:** Initializing the React Native CLI TypeScript template, configuring `Feather.ttf` font linking in `android/app/build.gradle` and `ios/Orbit/Info.plist`, and adding the `react-native-screens` `onCreate(null)` guard in `MainActivity.kt`.
- **Feature-Based Architecture & State Management:** Designing the modular `src/features/{auth,articles,favourites}` structure, typed React Navigation param lists, Redux Toolkit slices and `createAsyncThunk` flows, and centralized light/dark theme tokens.
- **API & Storage Integration:** Writing typed clients for DummyJSON (`/auth/login`, `/users/add`, `/auth/me`) and Spaceflight News API v4 (`/v4/articles/`), `react-native-keychain` token storage, and `AsyncStorage` persistence for favourites and dark mode.
- **Testing & Quality Verification:** Writing Jest unit tests for Zod validation, infinite-scroll deduplication, and Redux slices, plus fixing TypeScript and ESLint issues.

## Cases Where Output Was Corrected or Changed

1. **Android Kotlin Package Directory Created by RN CLI:**  
   Initializing with `--package-name "com.orbit.space"` placed `MainActivity.kt` and `MainApplication.kt` under `android/app/src/main/java/com/com.orbit.space/`. This was corrected by moving those files to the proper nested directory `android/app/src/main/java/com/orbit/space/`.
2. **React Native 0.89 TypeScript Compatibility Fixes:**  
   Initial code used `<StatusBar backgroundColor={...} />` in `RootNavigator.tsx` and passed `handleSubmit(onSubmit)` directly to `TouchableOpacity`'s `onPress` in `LoginScreen.tsx` and `RegisterScreen.tsx`. Running `npx tsc --noEmit` revealed that RN 0.89 removed `backgroundColor` from `StatusBarProps` and tightened `GestureResponderEvent` types; `backgroundColor` was removed from `StatusBar` and `handleSubmit(onSubmit)` was wrapped in `() => { handleSubmit(onSubmit)(); }`.
3. **ESLint `react-native/no-inline-styles` Cleanup:**  
   Running `npm run lint` flagged 14 inline style warnings across form, card, and screen components. Static style properties (`fontWeight`, `borderWidth`, `opacity`, `paddingVertical`) were moved into `StyleSheet.create(...)` blocks so `npm run lint` passes with zero errors and zero warnings.
4. **Jest Mock Compatibility with Installed Package Versions:**  
   The initial `jest.setup.js` referenced `@react-native-async-storage/async-storage/jest/async-storage-mock` (unavailable in the installed AsyncStorage version) and omitted `compatibilityFlags` / `ScreenStackItem` from the `react-native-screens` mock, causing 3 suites and `App.test.tsx` to fail. Replaced it with an explicit in-memory `Map`-backed AsyncStorage mock, added `/* eslint-env jest */`, and added `compatibilityFlags`, `featureFlags`, and `ScreenStackItem` to the `react-native-screens` mock so all 6 test suites (23 tests) pass.
