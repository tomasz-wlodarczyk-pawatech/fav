# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- `npm i` - Install dependencies
- `npm run dev` - Start development server (runs on http://localhost:3000, will auto-find next available port if 3000 is taken)
- `npm run build` - Build for production

## Project Architecture

This is a React 18 + TypeScript betting application built with Vite, featuring a sports betting interface with modular components and real-time features.

### Core Architecture Patterns

**Main App Structure:**
- `src/App.tsx` - Main router component with React Router v6, manages all page routes and global state
- `src/main.tsx` - Application entry point using React 18's `createRoot`
- Single-page application with client-side routing

**State Management:**
- Global state managed through React Context (`NavDrawerContext`)
- Local state management with custom stores (`favoritesStore`, `searchResultsStore`)
- Persistent state stored in localStorage with custom event-driven updates

**Component Architecture:**
- **Page Components:** `Home`, `Sports`, `Casino`, `Favorites`, `MyBets`, `Apps`, `Help` (main route components)
- **Layout Components:** `Header`, `BottomNavigation`, `ProductQuickBar` (persistent UI elements)
- **Drawer Components:** Various modal/drawer components for account, help, filters, leagues, betslip
- **UI System:** Complete shadcn/ui component library in `src/components/ui/`
- **Domain Components:** Sport-specific and betting-related components

**Key Features:**
- **Modular Homepage:** Drag-and-drop customizable widgets system with localStorage persistence
- **Sports Data:** Mock data generation system in `SportsMatchData.tsx` for different sports types
- **Favorites System:** Real-time favorite toggles with cross-component synchronization
- **Navigation:** Multi-level navigation with drawer overlays and bottom tab navigation
- **Responsive Design:** Mobile-first approach with Tailwind CSS

### Asset Management

**Figma Integration:**
- Assets use `figma:asset/[hash].png` imports resolved via Vite aliases
- All Figma assets are pre-configured in `vite.config.ts` with path aliases
- Images stored in `src/assets/` directory

### Prop Patterns

**Common Props Pattern:**
Page components typically receive these standardized props:
- `activeItem: string` - Current navigation state
- `onAccountClick`, `onHelpClick`, `onBetslipClick` - Drawer toggle handlers
- `isLoggedIn: boolean`, `setIsLoggedIn: (value: boolean) => void` - Auth state
- `selectedLeagues: string[]` - Filter state
- Navigation and search handlers

### Data Flow

**Favorites Management:**
- `favoritesStore` provides reactive localStorage-based favorites with event-driven updates
- Components subscribe to changes and automatically re-render when favorites change
- Uses custom events for cross-component communication

**Navigation State:**
- `NavDrawerContext` provides global drawer state management
- Automatically closes drawers on route changes and ESC key
- Centralized navigation state prevents conflicts between multiple drawers

### Development Notes

**Modular Homepage System:**
- Homepage widgets are dynamically generated and can be reordered via drag-and-drop
- Widget configuration persisted in localStorage as `homepageModules`
- New widgets added through `createModuleComponent()` function

**TypeScript Patterns:**
- Extensive use of union types for component variants and states
- Interface definitions for complex prop objects and data structures
- Type-safe routing and navigation patterns

**Performance Considerations:**
- Memoized callbacks and handlers to prevent unnecessary re-renders
- Intersection Observer API for scroll-based UI changes (ProductQuickBar visibility)
- Efficient re-rendering patterns for large lists and dynamic content