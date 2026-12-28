declare module 'lucide-react-native' {
  import type { ComponentType } from 'react';
  import type { SvgProps } from 'react-native-svg';

  export interface LucideProps extends SvgProps {
    size?: number | string;
    color?: any;
    strokeWidth?: number | string;
    absoluteStrokeWidth?: boolean;
  }

  export type LucideIcon = ComponentType<LucideProps>;

  export const Dumbbell: LucideIcon;
  export const Flame: LucideIcon;
  export const Home: LucideIcon;
  export const BarChart2: LucideIcon;
  export const BookOpen: LucideIcon;
  export const MapPin: LucideIcon;
  export const SlidersHorizontal: LucideIcon;
  export const Check: LucideIcon;
  export const ChevronRight: LucideIcon;
  export const ChevronDown: LucideIcon;
  export const ChevronUp: LucideIcon;
  export const ArrowLeft: LucideIcon;
  export const ArrowLeftRight: LucideIcon;
  export const Play: LucideIcon;
  export const Plus: LucideIcon;
  export const Minus: LucideIcon;
  export const Search: LucideIcon;
  export const Star: LucideIcon;
  export const Calculator: LucideIcon;
  export const Feather: LucideIcon;
  export const Zap: LucideIcon;
  export const Award: LucideIcon;
  export const Activity: LucideIcon;
  export const Settings: LucideIcon;
  export const RefreshCw: LucideIcon;
  export const Share2: LucideIcon;
  export const X: LucideIcon;
  export const Clock: LucideIcon;
  export const Calendar: LucideIcon;
  export const Ruler: LucideIcon;
  export const Lock: LucideIcon;
  export const Trophy: LucideIcon;
  export const Pin: LucideIcon;
  export const Camera: LucideIcon;
  export const Pause: LucideIcon;
  export const SkipForward: LucideIcon;
  export const MessageCircle: LucideIcon;
  export const Bookmark: LucideIcon;
  export const Palette: LucideIcon;
  export const User: LucideIcon;
  export const Users: LucideIcon;
  export const Target: LucideIcon;
  export const ArrowUp: LucideIcon;
  export const ArrowDown: LucideIcon;
  export const Eye: LucideIcon;
  export const EyeOff: LucideIcon;
  export const RotateCcw: LucideIcon;
  export const Utensils: LucideIcon;
  export const CheckCircle2: LucideIcon;
  export const Sparkles: LucideIcon;
  export const Heart: LucideIcon;
  export const Shield: LucideIcon;
}
