interface AvatarProps {
  name: string;
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return "?";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

export function Avatar({ name }: AvatarProps) {
  return (
    <div
      title={name}
      className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-[#202024] text-xs font-normal text-foreground"
    >
      {getInitials(name)}
    </div>
  );
}