import { Logo } from './Logo';
import { Button } from './Button';
import { navItems } from '../data/mockData';
import type { NavItem } from '../types';
import { Link } from 'react-router-dom';

interface HeaderProps {
  items?: NavItem[];
}

export function Header({ items = navItems }: HeaderProps) {
  return (
    <header data-cmp="Header" className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Logo size="medium" />
        
        <nav className="hidden md:flex items-center gap-8">
          {items.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="text-foreground hover:text-primary font-medium transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Button variant="primary" size="small">
          Get Started
        </Button>
      </div>
    </header>
  );
}
