import { SectionHeading } from './SectionHeading';
import { howItWorksSteps } from '../data/mockData';
import type { Step } from '../types';
import { ClipboardListIcon, ArrowRightLeftIcon, WalletIcon } from 'lucide-react';

const iconMap: Record<string, React.ElementType> = {
  ClipboardListIcon: ClipboardListIcon,
  ArrowRightLeftIcon: ArrowRightLeftIcon,
  WalletIcon: WalletIcon,
};

interface HowItWorksProps {
  steps?: Step[];
}

export function HowItWorks({ steps = howItWorksSteps }: HowItWorksProps) {
  return (
    <section data-cmp="HowItWorks" className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <SectionHeading
          title="How KisanLink Works"
          subtitle="Get started in three simple steps and start selling directly to buyers"
        />
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step) => {
            const IconComponent = iconMap[step.icon];
            return (
              <div key={step.id} className="bg-secondary rounded-xl p-8 text-center">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="text-white font-display text-2xl font-bold">
                    {step.number}
                  </span>
                </div>
                
                {IconComponent && (
                  <div className="mb-4 flex justify-center">
                    <IconComponent size={32} className="text-primary" />
                  </div>
                )}
                
                <h3 className="font-display text-xl font-semibold text-foreground mb-3">
                  {step.title}
                </h3>
                
                <p className="text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
