import {
  Briefcase,
  Camera,
  Clapperboard,
  ClipboardList,
  Drama,
  Frame,
  MapPin,
  Mic,
  Package,
  Paintbrush,
  PenLine,
  Scissors,
  Shirt,
  UserSearch,
  Zap,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Actor: Drama,
  Director: Clapperboard,
  Producer: Briefcase,
  Writer: PenLine,
  Editor: Scissors,
  Cinematographer: Camera,
  "Sound Engineer": Mic,
  "Makeup Artist": Paintbrush,
  "Costume Designer": Shirt,
  "Location Scout": MapPin,
  "Equipment Rental": Package,
  "Production Manager": ClipboardList,
  "Stunt Coordinator": Zap,
  "Art Director": Frame,
  "Casting Director": UserSearch,
};

export function CategoryIcon({ category, className = "h-8 w-8" }: { category: string; className?: string }) {
  const Icon = ICONS[category] ?? Clapperboard;
  return (
    <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-400/10 text-amber-400 transition duration-300 group-hover:scale-110 group-hover:bg-amber-400/20">
      <Icon className={className} aria-hidden="true" />
    </span>
  );
}
