import {
  Zap,
  Droplets,
  Wind,
  Hammer,
  GlassWater,
  Sparkles,
  Paintbrush,
  ShieldCheck,
  Wrench,
} from "lucide-react";

export function CategoryIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case "zap":
      return <Zap className={className} />;
    case "droplets":
      return <Droplets className={className} />;
    case "wind":
      return <Wind className={className} />;
    case "hammer":
      return <Hammer className={className} />;
    case "glass-water":
      return <GlassWater className={className} />;
    case "sparkles":
      return <Sparkles className={className} />;
    case "paintbrush":
      return <Paintbrush className={className} />;
    case "shield-check":
      return <ShieldCheck className={className} />;
    default:
      return <Wrench className={className} />;
  }
}
