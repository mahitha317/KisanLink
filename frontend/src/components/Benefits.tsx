import { SectionHeading } from './SectionHeading';
import { benefits } from '../data/mockData';
import type { Benefit } from '../types';
import { HandshakeIcon, TrendingUpIcon, UsersIcon, ShieldCheckIcon } from 'lucide-react';

const iconMap: Record<string, React.ElementType> = {
  HandshakeIcon: HandshakeIcon,
  TrendingUpIcon: TrendingUpIcon,
  UsersIcon: UsersIcon,
  ShieldCheckIcon: ShieldCheckIcon,
};

interface BenefitsProps {
  items?: Benefit[];
}

export function Benefits({ items = benefits }: BenefitsProps) {
  return (
    <section data-cmp="Benefits" className="py-16 bg-secondary">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <SectionHeading
              title="Why Farmers Choose KisanLink"
              subtitle="Join thousands of farmers who are earning more and building direct relationships with buyers"
              align="left"
            />
            
            <div className="space-y-6">
              {items.map((benefit) => {
                const IconComponent = iconMap[benefit.icon];
                return (
                  <div key={benefit.id} className="flex gap-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                      {IconComponent && <IconComponent size={24} className="text-white" />}
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                        {benefit.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div className="hidden lg:block">
            <img
              src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=600&h=500&fit=crop"
              alt="Farmer in field"
              className="rounded-xl shadow-custom w-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
