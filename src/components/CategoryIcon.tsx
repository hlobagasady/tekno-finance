import React from 'react';
import {
  Utensils,
  Car,
  ShoppingBag,
  Receipt,
  Gamepad2,
  HeartPulse,
  CircleDollarSign,
  Briefcase,
  TrendingUp,
  Gift,
  ArrowLeftRight,
  ShieldCheck,
  Plane,
  Laptop,
  Home,
  Sparkles,
} from 'lucide-react';

export const CategoryIcon: React.FC<{ category: string; type?: string; className?: string }> = ({
  category,
  type,
  className = 'w-5 h-5',
}) => {
  if (type === 'transfer') return <ArrowLeftRight className={className} />;

  switch (category) {
    case 'Makan & Minum':
      return <Utensils className={className} />;
    case 'Transportasi':
      return <Car className={className} />;
    case 'Belanja':
      return <ShoppingBag className={className} />;
    case 'Tagihan & Kuota':
      return <Receipt className={className} />;
    case 'Hiburan':
      return <Gamepad2 className={className} />;
    case 'Kesehatan':
      return <HeartPulse className={className} />;
    case 'Gaji':
      return <Briefcase className={className} />;
    case 'Bonus & Freelance':
      return <TrendingUp className={className} />;
    case 'Usaha / Jualan':
      return <CircleDollarSign className={className} />;
    case 'Dividen & Bunga':
      return <TrendingUp className={className} />;
    case 'Hadiah / Lainnya':
      return <Gift className={className} />;
    default:
      return <CircleDollarSign className={className} />;
  }
};

export const GoalIcon: React.FC<{ icon: string; className?: string }> = ({
  icon,
  className = 'w-5 h-5',
}) => {
  switch (icon) {
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'plane':
      return <Plane className={className} />;
    case 'laptop':
      return <Laptop className={className} />;
    case 'home':
      return <Home className={className} />;
    case 'car':
      return <Car className={className} />;
    default:
      return <Sparkles className={className} />;
  }
};
