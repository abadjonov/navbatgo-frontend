import { cn } from "@/shared/lib/cn";

const AVATAR_PALETTE = [
  "bg-sky-100 text-sky-800",
  "bg-indigo-100 text-indigo-800",
  "bg-teal-100 text-teal-800",
  "bg-violet-100 text-violet-800",
  "bg-amber-100 text-amber-800",
  "bg-rose-100 text-rose-800",
] as const;

const SIZE_CLASSES = {
  sm: "size-9 text-sm",
  md: "size-12 text-base",
  lg: "size-16 text-xl",
} as const;

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return "?";
  }
  const first = words[0]?.charAt(0) ?? "";
  const second = words.length > 1 ? (words[1]?.charAt(0) ?? "") : (words[0]?.charAt(1) ?? "");
  return `${first}${second}`.toUpperCase();
}

// Rang nomdan hisoblanadi — bir xil biznes har safar bir xil rangda ko'rinsin
function getAvatarColor(name: string): string {
  let hash = 0;
  for (const char of name) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length] ?? AVATAR_PALETTE[0];
}

type Props = {
  name: string;
  size?: keyof typeof SIZE_CLASSES;
  className?: string;
};

export function InitialsAvatar({ name, size = "md", className }: Props) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "font-heading flex shrink-0 items-center justify-center rounded-xl font-bold",
        SIZE_CLASSES[size],
        getAvatarColor(name),
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}
