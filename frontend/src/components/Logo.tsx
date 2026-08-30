import { LeafIcon } from 'lucide-react';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
}

export function Logo({ size = 'medium' }: LogoProps) {
  const sizeClasses = {
    small: 'text-lg',
    medium: 'text-xl',
    large: 'text-2xl',
  };

  const iconSizes = {
    small: 20,
    medium: 24,
    large: 28,
  };

  return (
    <div data-cmp="Logo" className={`flex items-center gap-2 font-display font-bold text-primary ${sizeClasses[size]}`}>
      <LeafIcon size={iconSizes[size]} />
      <span>KisanLink</span>
    </div>
  );
}
