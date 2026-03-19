import { motion } from "framer-motion";
import { Sun, Moon, Laptop } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ThemeToggleProps {
  collapsed?: boolean;
  className?: string;
}

export default function ThemeToggle({ collapsed = false, className }: ThemeToggleProps) {
  const { theme, toggle } = useTheme();

  const Icon = theme === "dark" ? Moon : Sun;
  const themeLabel = theme === "dark" ? "Dark Mode" : "Light Mode";
  const nextTheme = theme === "dark" ? "Light" : "Dark";

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggle}
            className={cn(
              "relative flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-all",
              "hover:bg-accent hover:text-accent-foreground",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              collapsed && "justify-center px-3",
              className
            )}
          >
            {/* Animated Background */}
            <motion.div
              layoutId="theme-background"
              className="absolute inset-0 rounded-lg bg-gradient-to-r from-primary/10 to-accent/10"
              initial={false}
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />

            {/* Icon Container */}
            <motion.div
              className="relative z-10 flex items-center justify-center"
              initial={false}
              animate={{
                rotate: theme === "dark" ? 180 : 0,
              }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            >
              <Icon className="h-5 w-5" />
            </motion.div>

            {/* Label */}
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="relative z-10 flex flex-col min-w-0"
              >
                <span className="text-left truncate">{themeLabel}</span>
                <span className="text-xs text-muted-foreground truncate">
                  Switch to {nextTheme}
                </span>
              </motion.div>
            )}

            {/* Glow Effect */}
            <motion.div
              className="absolute inset-0 rounded-lg opacity-0"
              animate={{
                opacity: [0, 0.5, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                repeatType: "loop",
              }}
              style={{
                background:
                  theme === "dark"
                    ? "radial-gradient(circle, rgba(147, 51, 234, 0.3) 0%, transparent 70%)"
                    : "radial-gradient(circle, rgba(251, 191, 36, 0.3) 0%, transparent 70%)",
              }}
            />
          </motion.button>
        </TooltipTrigger>
        <TooltipContent side="right">
          <p>Toggle {nextTheme.toLowerCase()} mode</p>
          <p className="text-xs text-muted-foreground mt-1">Current: {themeLabel}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// Compact version for header
export function ThemeToggleCompact() {
  const { theme, toggle } = useTheme();
  const Icon = theme === "dark" ? Moon : Sun;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggle}
            className={cn(
              "relative flex h-9 w-9 items-center justify-center rounded-lg",
              "hover:bg-accent hover:text-accent-foreground",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            )}
          >
            <motion.div
              initial={false}
              animate={{
                rotate: theme === "dark" ? 360 : 0,
                scale: [1, 1.2, 1],
              }}
              transition={{ duration: 0.5 }}
            >
              <Icon className="h-5 w-5" />
            </motion.div>

            {/* Subtle glow */}
            <motion.div
              className="absolute inset-0 rounded-lg"
              animate={{
                boxShadow:
                  theme === "dark"
                    ? [
                        "0 0 0px rgba(147, 51, 234, 0)",
                        "0 0 20px rgba(147, 51, 234, 0.3)",
                        "0 0 0px rgba(147, 51, 234, 0)",
                      ]
                    : [
                        "0 0 0px rgba(251, 191, 36, 0)",
                        "0 0 20px rgba(251, 191, 36, 0.3)",
                        "0 0 0px rgba(251, 191, 36, 0)",
                      ],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                repeatType: "loop",
              }}
            />
          </motion.button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
