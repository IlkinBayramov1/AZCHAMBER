// Site icons: Lucide (lucide.dev, ISC licence) — one consistent, professionally drawn set.
// Pages refer to icons by these short names, so the set can be swapped here without touching them.
import {
  ArrowRight, BookOpen, Eye, EyeOff, Info, Lock, Paperclip, Trash2, Upload, Phone, Clock, MapPin, BriefcaseBusiness, Building2, CalendarDays, ChartColumn, Check, ChevronLeft,
  ChevronRight, Cpu, Download, Factory, FileText, Globe, Handshake, Leaf, Lightbulb, Link, Mail, Map, Network,
  Plus, Scale, Search, ShieldCheck, Ship, Truck, Users, Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const ICONS = {
  network: Network,
  globe: Globe,
  chart: ChartColumn,
  handshake: Handshake,
  briefcase: BriefcaseBusiness,
  ship: Ship,
  factory: Factory,
  leaf: Leaf,
  bolt: Zap,
  cpu: Cpu,
  building: Building2,
  book: BookOpen,
  calendar: CalendarDays,
  users: Users,
  shield: ShieldCheck,
  map: Map,
  doc: FileText,
  spark: Lightbulb,
  search: Search,
  truck: Truck,
  scale: Scale,
  mail: Mail,
  link: Link,
  clock: Clock,
  pin: MapPin,
  phone: Phone,
  eye: Eye,
  eyeOff: EyeOff,
  lock: Lock,
  info: Info,
  clip: Paperclip,
  trash: Trash2,
  upload: Upload,
  arrow: ArrowRight,
  check: Check,
  plus: Plus,
  download: Download,
  prev: ChevronLeft,
  next: ChevronRight,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

export default function Icon({ name, size = 24, className = "" }: { name: IconName; size?: number; className?: string }) {
  const Svg = ICONS[name];
  return <Svg className={`icon ${className}`} size={size} strokeWidth={1.75} aria-hidden="true" focusable="false" />;
}
