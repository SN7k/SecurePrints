interface BadgeProps {
  children: React.ReactNode;
  color?: "blue" | "green" | "red" | "orange" | "gray";
}

const colorMap = {
  blue: "bg-blue-100 text-blue-700",
  green: "bg-green-100 text-green-700",
  red: "bg-red-100 text-red-700",
  orange: "bg-orange-100 text-orange-700",
  gray: "bg-black/5 text-black/50",
};

export function Badge({ children, color = "gray" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide ${colorMap[color]}`}
    >
      {children}
    </span>
  );
}
