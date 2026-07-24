interface AvatarProps {
  name: string;
  color: string;
  size?: "sm" | "md";
}

export function Avatar({ name, color, size = "sm" }: AvatarProps) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const dims = size === "sm" ? "h-6 w-6 text-[10px]" : "h-8 w-8 text-xs";

  return (
    <div
      className={`flex ${dims} shrink-0 items-center justify-center rounded-full font-display font-semibold text-ink ring-2 ring-surface`}
      style={{ backgroundColor: color }}
      title={name}
    >
      {initials || "?"}
    </div>
  );
}
