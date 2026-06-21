// All SVG icons. Size default 20px. Stroke 2px, round caps/joins.
// NO emoji — every icon is a proper SVG.

type IconProps = { size?: number; className?: string; style?: React.CSSProperties };

const svg = (size: number) => ({
  width: size, height: size, viewBox: "0 0 24 24",
  fill: "none", stroke: "currentColor",
  strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const,
});

export function EditIcon({ size = 20 }: IconProps) {
  return <svg {...svg(size)}><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>;
}
export function DocIcon({ size = 20 }: IconProps) {
  return <svg {...svg(size)}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>;
}
export function BookIcon({ size = 20 }: IconProps) {
  return <svg {...svg(size)}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>;
}
export function StarIcon({ size = 20 }: IconProps) {
  return <svg {...svg(size)}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>;
}
export function ListIcon({ size = 20 }: IconProps) {
  return <svg {...svg(size)}><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>;
}
export function UsersIcon({ size = 20 }: IconProps) {
  return <svg {...svg(size)}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
}
export function ClockIcon({ size = 20 }: IconProps) {
  return <svg {...svg(size)}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
}
export function SearchIcon({ size = 20 }: IconProps) {
  return <svg {...svg(size)}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
}
export function ClipboardIcon({ size = 20 }: IconProps) {
  return <svg {...svg(size)}><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>;
}
export function ChartIcon({ size = 20 }: IconProps) {
  return <svg {...svg(size)}><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>;
}
export function PuzzleIcon({ size = 20 }: IconProps) {
  return <svg {...svg(size)}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>;
}
export function TypeIcon({ size = 20 }: IconProps) {
  return <svg {...svg(size)}><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>;
}
export function MessageIcon({ size = 20 }: IconProps) {
  return <svg {...svg(size)}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
}
export function PlusIcon({ size = 20 }: IconProps) {
  return <svg {...svg(size)}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
}
export function LockIcon({ size = 20 }: IconProps) {
  return <svg {...svg(size)}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
}
export function CheckIcon({ size = 20 }: IconProps) {
  return <svg {...svg(size)}><polyline points="20 6 9 17 4 12"/></svg>;
}
export function XIcon({ size = 20 }: IconProps) {
  return <svg {...svg(size)}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
}
export function ChevronRight({ size = 16 }: IconProps) {
  return <svg {...svg(size)}><polyline points="9 18 15 12 9 6"/></svg>;
}
export function ChevronLeft({ size = 16 }: IconProps) {
  return <svg {...svg(size)}><polyline points="15 18 9 12 15 6"/></svg>;
}
export function SunIcon({ size = 16 }: IconProps) {
  return <svg {...svg(size)}><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>;
}
export function MoonIcon({ size = 16 }: IconProps) {
  return <svg {...svg(size)}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>;
}

// Icon picker by name — renders the right SVG for a given icon key
export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  switch (name) {
    case "edit": return <EditIcon size={size} />;
    case "doc": return <DocIcon size={size} />;
    case "book": return <BookIcon size={size} />;
    case "star": return <StarIcon size={size} />;
    case "list": return <ListIcon size={size} />;
    case "users": return <UsersIcon size={size} />;
    case "clock": return <ClockIcon size={size} />;
    case "search": return <SearchIcon size={size} />;
    case "clipboard": return <ClipboardIcon size={size} />;
    case "chart": return <ChartIcon size={size} />;
    case "puzzle": return <PuzzleIcon size={size} />;
    case "type": return <TypeIcon size={size} />;
    case "message": return <MessageIcon size={size} />;
    case "plus": return <PlusIcon size={size} />;
    case "lock": return <LockIcon size={size} />;
    case "check": return <CheckIcon size={size} />;
    case "x": return <XIcon size={size} />;
    default: return <EditIcon size={size} />;
  }
}
