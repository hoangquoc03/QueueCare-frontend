import type { UserRole } from "@/lib/mock-data/users";

type UserAvatarProps = {
  name: string;
  role?: UserRole;
  size?: "sm" | "lg";
};

const avatarTones = [
  "bg-[#eef0ff] text-[#6478e8]",
  "bg-[#eaf7f0] text-[#299d6d]",
  "bg-[#fff6e5] text-[#b77d12]",
  "bg-[#f2efff] text-[#8573d8]",
];

export function getUserInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part.charAt(0).toLocaleUpperCase("vi"))
    .join("");
}

export function UserAvatar({ name, role, size = "sm" }: UserAvatarProps) {
  const toneIndex = name.length % avatarTones.length;
  const dimensions = size === "lg" ? "size-16 text-lg" : "size-10 text-xs";

  return (
    <span
      aria-label={`Ảnh đại diện ${name}`}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${dimensions} ${avatarTones[toneIndex]} ${
        role === "ROLE_ADMIN" ? "ring-2 ring-white shadow-sm" : ""
      }`}
    >
      {getUserInitials(name)}
    </span>
  );
}
