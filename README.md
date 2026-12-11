# Orbit — Space & Science Discovery App

**Course:** IN3210 Mobile Applications Development — Assignment 2  
**Index Number:** `234177J`  
**Domain (Last digit `7`):** Space & Science — *"Orbit"*  
**Twist (2nd-last digit `7`):** Infinite Scroll (paginated loading, loading-more footer, pull-to-refresh, no duplicate items)  
**Bonus Feature:** Persisted Dark / Light Mode toggle (`AsyncStorage` + Redux Toolkit)

---

## Features Implemented

- **Authentication & Secure Token Storage**
  - Login and Registration screens built with `react-hook-form` + `zod` validation.
  - Authenticates against DummyJSON (`POST /auth/login`, `POST /users/add`, `GET /auth/me`).
  - Access tokens are stored strictly in the OS Keychain / Keystore using `react-native-keychain` (never in `AsyncStorage` or `MMKV`).
  - Logout clears the Keychain session and resets Redux auth state.
  - Authenticated user's full name is displayed in the Home header (`Hello, <Name>`).
- **Navigation (Typed)**
  - Separate `AuthNavigator` (`Login`, `Register`) and `MainNavigator` (bottom tabs: `Home` and `Favourites`, each with a stack leading to `ArticleDetails`).
  - Route params are strictly typed in `src/navigation/types.ts`; `ArticleDetailsScreen` receives only `{ articleId: number }` and fetches its own data.
- **Space & Science Feed + Infinite Scroll Twist**
  - Consumes Spaceflight News API v4 (`GET /v4/articles/?limit=12&offset=...` and `GET /v4/articles/{id}/`).
  - Handles initial loading, error (with Retry), and empty states.
  - Infinite scroll via `FlatList` (`onEndReached`), a bottom `InfiniteScrollFooter` loading indicator (with retry-more on page error and end-of-feed message), pull-to-refresh (`RefreshControl`), and ID-based deduplication.
- **Favourites Persistence**
  - Toggle bookmark from both article cards and the Details screen.
  - Favourites list persists across app restarts via `@react-native-async-storage/async-storage`.
- **UI, Theme Tokens & Responsiveness**
  - Centralized theme tokens (`colors`, `spacing`, `radii`, `typography`, `MIN_TOUCH_TARGET = 48`) in `src/theme/tokens.ts`.
  - Uses `Feather` icons (`react-native-vector-icons/Feather`) consistently across all screens.
  - Responsive 1-column (phone) / 2-column (tablet/wide screen) grid via `useWindowDimensions` and minimum 48 dp touch targets on interactive controls.

---

## Tech Stack

- **React Native CLI** (`0.89.0`, TypeScript)
- **Navigation:** `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`
- **State Management:** `@reduxjs/toolkit`, `react-redux`
- **Forms & Validation:** `react-hook-form`, `@hookform/resolvers`, `zod`
- **Secure Storage:** `react-native-keychain`
- **Local Persistence:** `@react-native-async-storage/async-storage`
- **Icons:** `react-native-vector-icons/Feather`
- **Testing & Quality:** Jest, TypeScript (`tsc --noEmit`), ESLint

---

## Setup & Running Locally

### Prerequisites

- Node.js `>= 22.11.0`
- Android Studio with Android SDK & an Emulator (or physical Android device with USB debugging)
- Java JDK configured for Android Gradle builds

### Installation

```bash
npm install
```

### Run on Android

```bash
npm start
# In a second terminal:
npm run android
```

### Run on iOS (macOS only)

```bash
bundle exec pod install --project-directory=ios
npm run ios
```

### Quality Checks & Tests

```bash
npm test            # Run all Jest unit tests
npx tsc --noEmit    # TypeScript type check
npm run lint        # ESLint check
```

### Demo Credentials

On the Login screen you can tap **"Use Demo Account (emilys)"** or enter:
- **Username:** `emilys`
- **Password:** `emilyspass`

You can also open **Create an account** to test simulated registration (`POST https://dummyjson.com/users/add`), which redirects back to Login with your username prefilled.

---

## Screenshots

> Add captured emulator screenshots to `docs/screenshots/` before final submission.

| Login | Home (Infinite Scroll) | Details | Favourites | Dark / Light Toggle |
| :---: | :---: | :---: | :---: | :---: |
| ![Login](docs/screenshots/login.png) | ![Home](docs/screenshots/home.png) | ![Details](docs/screenshots/details.png) | ![Favourites](docs/screenshots/favourites.png) | ![Theme](docs/screenshots/theme.png) |

---

## Architecture Overview

The codebase uses a **feature-based folder structure** under `src/` that keeps API calls, Redux state, validation, storage, and UI cleanly decoupled:

```text
src/
  app/
    AppProviders.tsx        # Redux Provider, SafeAreaProvider, startup hydration
    store.ts                # Configured Redux store + typed dispatch/selector hooks
  components/
    FormTextInput.tsx       # Shared input with Feather icons & password toggle
  features/
    auth/                   # DummyJSON auth API, Zod schemas, Keychain thunks, Login/Register
    articles/               # Spaceflight API, paginationUtils, articlesSlice, cards & screens
    favourites/             # Favourites slice + AsyncStorage persistence + FavouritesScreen
  navigation/               # Typed param lists, AuthNavigator, MainNavigator, RootNavigator
  services/                 # apiClient (fetch + timeout), secureStorage (Keychain), localStorage
  theme/                    # Centralized tokens (light & dark), themeSlice, useAppTheme
  utils/                    # Date formatting and responsive breakpoint helpers
```

---

## State Management Choice

I chose **Redux Toolkit with `createAsyncThunk`** (rather than RTK Query or Redux-Saga) because our Infinite Scroll twist requires explicit, predictable control over pagination offsets, pull-to-refresh resets, concurrent-fetch guards, and duplicate-ID filtering across shifting live news pages. `createAsyncThunk` provides a built-in `condition` callback to block overlapping `onEndReached` dispatches while keeping reducer transitions pure and straightforward to unit-test with Jest.

---

## Key Decisions

1. **Choosing Spaceflight News API v4 for Domain 7 + Twist 7:**  
   Spaceflight News API v4 provides native `limit` and `offset` query pagination along with `count` and `next` metadata, high-resolution article photography, and a dedicated `/v4/articles/{id}/` endpoint—without requiring API keys or hitting `DEMO_KEY` hourly rate limits like NASA APOD. That made it an ideal fit for both infinite scrolling and ID-driven Details loading.

2. **How the Infinite Scroll Twist Works Without Duplicates:**  
   Live news feeds shift as new articles are published, so fetching `offset=12` after `offset=0` can return items already seen at the bottom of page 1. To prevent duplicate keys and repeated cards in `FlatList`, `fetchMoreArticlesThunk` uses Redux Toolkit's `condition` option to ignore triggers while `loadingMore`, `refreshing`, or `!hasMore` is active, and `mergeUniqueArticles` in `src/features/articles/paginationUtils.ts` filters incoming pages against a `Set` of existing article IDs before appending.

3. **Strict Separation of Secure vs. Non-Secret Storage:**  
   Per security best practices, DummyJSON access tokens are stored exclusively via `react-native-keychain` (`src/services/secureStorage.ts`) with `WHEN_UNLOCKED_THIS_DEVICE_ONLY`, and validated on app launch via `/auth/me`. Non-sensitive user data—bookmarked articles and the Dark/Light mode preference—is persisted separately in `AsyncStorage` (`src/services/localStorage.ts`).

4. **Feature-Based Modularity & Centralized Design Tokens:**  
   Grouping files by domain (`auth`, `articles`, `favourites`) instead of flat `screens/` and `reducers/` folders makes each feature self-contained and easy to navigate. All colors, spacing, typography, radii, and the 48 dp minimum touch target constant live in `src/theme/tokens.ts`, allowing the bonus Dark Mode toggle to restyle every screen and navigator uniformly from one source of truth.
