import { cn } from "@/lib/utils";

/**
 * Utility for touch-friendly component classes
 */
export function useTouchFriendly() {
  return {
    button: cn(
      "min-h-[44px] min-w-[44px]", // Apple HIG minimum tap target
      "active:scale-95 transition-transform",
      "touch-manipulation" // Prevents zoom on double-tap
    ),
    input: cn(
      "h-12 text-base", // Prevents iOS zoom on focus
      "touch-manipulation"
    ),
    card: cn(
      "p-4 sm:p-6", // More padding on desktop
      "active:scale-[0.98] transition-transform"
    ),
    spacing: cn(
      "space-y-4 sm:space-y-6" // More vertical space on desktop
    ),
    grid: {
      // Common responsive grid patterns
      cols2: "grid grid-cols-1 sm:grid-cols-2 gap-4",
      cols3: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
      cols4: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4",
      auto: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4",
    },
  };
}

/**
 * Container with safe area padding for devices with notch
 */
export function useSafeArea() {
  return {
    top: "pt-[env(safe-area-inset-top)]",
    bottom: "pb-[env(safe-area-inset-bottom)]",
    left: "pl-[env(safe-area-inset-left)]",
    right: "pr-[env(safe-area-inset-right)]",
    all: "p-[env(safe-area-inset-top)]_[env(safe-area-inset-right)]_[env(safe-area-inset-bottom)]_[env(safe-area-inset-left)]",
  };
}

/**
 * Mobile-optimized container padding
 */
export function useMobileContainer() {
  return cn("px-4 sm:px-6 lg:px-8 py-6 sm:py-8");
}

/**
 * Responsive typography classes
 */
export function useResponsiveText() {
  return {
    h1: "text-2xl sm:text-3xl lg:text-4xl font-bold",
    h2: "text-xl sm:text-2xl lg:text-3xl font-semibold",
    h3: "text-lg sm:text-xl lg:text-2xl font-semibold",
    h4: "text-base sm:text-lg lg:text-xl font-medium",
    body: "text-sm sm:text-base",
    small: "text-xs sm:text-sm",
  };
}
