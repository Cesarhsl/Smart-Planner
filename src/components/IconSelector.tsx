import React from 'react';
import { LucideIcon } from 'lucide-react';
import { 
  Briefcase, 
  Book, 
  Code, 
  Calendar, 
  Dumbbell, 
  Home, 
  ShoppingCart, 
  Wallet, 
  Coffee, 
  Music,
  Heart,
  Star,
  Zap,
  Target,
  Trophy,
  Users,
  Phone,
  Mail,
  MessageSquare,
  Camera,
  Plane,
  Car,
  Utensils,
  Pill,
  Stethoscope,
  GraduationCap,
  Laptop,
  Monitor,
  Gamepad2,
  Palette,
  PenTool,
  Scissors,
  Wrench,
  Hammer,
  Trees,
  Sun,
  Moon,
  CloudRain,
  Umbrella,
  Gift,
  PartyPopper,
  Cake,
  Baby,
  Dog,
  Cat
} from 'lucide-react';
import { cn } from '@/lib/utils';

export const TASK_ICONS: Record<string, { icon: LucideIcon; category: string }> = {
  // Trabalho
  briefcase: { icon: Briefcase, category: 'Trabalho' },
  laptop: { icon: Laptop, category: 'Trabalho' },
  monitor: { icon: Monitor, category: 'Trabalho' },
  phone: { icon: Phone, category: 'Trabalho' },
  mail: { icon: Mail, category: 'Trabalho' },
  users: { icon: Users, category: 'Trabalho' },
  
  // Estudos
  book: { icon: Book, category: 'Estudos' },
  'graduation-cap': { icon: GraduationCap, category: 'Estudos' },
  'pen-tool': { icon: PenTool, category: 'Estudos' },
  
  // Desenvolvimento
  code: { icon: Code, category: 'Desenvolvimento' },
  zap: { icon: Zap, category: 'Desenvolvimento' },
  target: { icon: Target, category: 'Desenvolvimento' },
  
  // Saúde
  dumbbell: { icon: Dumbbell, category: 'Saúde' },
  heart: { icon: Heart, category: 'Saúde' },
  pill: { icon: Pill, category: 'Saúde' },
  stethoscope: { icon: Stethoscope, category: 'Saúde' },
  
  // Casa
  home: { icon: Home, category: 'Casa' },
  wrench: { icon: Wrench, category: 'Casa' },
  hammer: { icon: Hammer, category: 'Casa' },
  scissors: { icon: Scissors, category: 'Casa' },
  
  // Finanças
  wallet: { icon: Wallet, category: 'Finanças' },
  'shopping-cart': { icon: ShoppingCart, category: 'Finanças' },
  
  // Lazer
  coffee: { icon: Coffee, category: 'Lazer' },
  music: { icon: Music, category: 'Lazer' },
  gamepad: { icon: Gamepad2, category: 'Lazer' },
  palette: { icon: Palette, category: 'Lazer' },
  camera: { icon: Camera, category: 'Lazer' },
  
  // Viagem
  plane: { icon: Plane, category: 'Viagem' },
  car: { icon: Car, category: 'Viagem' },
  umbrella: { icon: Umbrella, category: 'Viagem' },
  
  // Alimentação
  utensils: { icon: Utensils, category: 'Alimentação' },
  
  // Natureza
  trees: { icon: Trees, category: 'Natureza' },
  sun: { icon: Sun, category: 'Natureza' },
  moon: { icon: Moon, category: 'Natureza' },
  'cloud-rain': { icon: CloudRain, category: 'Natureza' },
  
  // Social
  'message-square': { icon: MessageSquare, category: 'Social' },
  gift: { icon: Gift, category: 'Social' },
  'party-popper': { icon: PartyPopper, category: 'Social' },
  cake: { icon: Cake, category: 'Social' },
  
  // Família
  baby: { icon: Baby, category: 'Família' },
  dog: { icon: Dog, category: 'Família' },
  cat: { icon: Cat, category: 'Família' },
  
  // Geral
  calendar: { icon: Calendar, category: 'Geral' },
  star: { icon: Star, category: 'Geral' },
  trophy: { icon: Trophy, category: 'Geral' },
};

interface IconSelectorProps {
  value: string;
  onChange: (icon: string) => void;
}

export function IconSelector({ value, onChange }: IconSelectorProps) {
  const categories = [...new Set(Object.values(TASK_ICONS).map(i => i.category))];
  
  return (
    <div className="space-y-3">
      {categories.map(category => {
        const icons = Object.entries(TASK_ICONS).filter(([_, v]) => v.category === category);
        
        return (
          <div key={category}>
            <span className="text-xs font-medium text-muted-foreground mb-1.5 block">
              {category}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {icons.map(([key, { icon: Icon }]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChange(key)}
                  className={cn(
                    'p-2 rounded-lg transition-all',
                    value === key
                      ? 'bg-primary text-primary-foreground shadow-md'
                      : 'bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function TaskIcon({ icon, className }: { icon: string; className?: string }) {
  const iconData = TASK_ICONS[icon];
  if (!iconData) return null;
  
  const Icon = iconData.icon;
  return <Icon className={cn('w-4 h-4', className)} />;
}
