import {
  Anchor,
  BedDouble,
  Bus,
  CarFront,
  Compass,
  FileCheck2,
  MoonStar,
  Plane,
  Ship,
  Smartphone,
  Sparkles,
  TrainFront,
} from "lucide-react";

const ICONS = {
  bed: BedDouble,
  plane: Plane,
  compass: Compass,
  car: CarFront,
  visa: FileCheck2,
  umrah: MoonStar,
  ship: Ship,
  esim: Smartphone,
  anchor: Anchor,
  bus: Bus,
  train: TrainFront,
  sparkles: Sparkles,
};

export function ModuleIcon({ icon, className }) {
  const Icon = ICONS[icon] || Compass;
  return <Icon aria-hidden="true" className={className} />;
}
