import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  className?: string;
}

export function Logo({ size = "md", showText = true, className }: LogoProps) {
  const iconSize = {
    sm: "h-7 w-7",
    md: "h-9 w-9",
    lg: "h-14 w-14",
  }[size];

  const textSize = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-3xl",
  }[size];

  const stripSize = {
    sm: "h-1 w-3",
    md: "h-1.5 w-4",
    lg: "h-2 w-6",
  }[size];

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      {/* Icon mark */}
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 shadow-md",
          iconSize
        )}
      >
        {/* M letter */}
        <svg
          viewBox="0 0 36 36"
          fill="none"
          className="h-[62%] w-[62%]"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Stylised M with a cross/plus accent for medical feel */}
          <path
            d="M4 28V8L12 20L18 10L24 20L32 8V28"
            stroke="white"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Small medical cross dot at top */}
          <circle cx="18" cy="6" r="2.5" fill="#93C5FD" />
        </svg>

        {/* Shine overlay */}
        <div className="absolute inset-0 rounded-xl bg-white/10" />
      </div>

      {/* Wordmark */}
      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              "font-extrabold tracking-tight text-foreground",
              textSize
            )}
          >
            Mdcat
            <span className="text-blue-600">Strip</span>
          </span>
          {size !== "sm" && (
            <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              MDCAT Prep
            </span>
          )}
        </div>
      )}
    </div>
  );
}
