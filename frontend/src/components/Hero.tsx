interface HeroProps {
  title?: string;
  subtitle?: string;
}

export function Hero({
  title = 'Sell Directly. Earn Better.',
  subtitle = 'Connect directly with buyers and eliminate middlemen. Get fair prices for your hard work and fresh produce.',
}: HeroProps) {
  return (
    <section
      data-cmp="Hero"
      className="relative bg-gradient-to-br from-secondary via-white to-secondary py-24"
    >
      <div className="max-w-7xl mx-auto px-6 text-center">
        <h1 className="font-display text-5xl font-bold text-foreground mb-6 leading-tight">
          {title}
        </h1>

        <p className="text-xl text-muted-foreground mb-10 max-w-3xl mx-auto leading-relaxed">
          {subtitle}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="/login"
            className="inline-flex items-center justify-center bg-primary text-white px-6 py-3 rounded-lg font-medium"
          >
            Buy Produce
          </a>

          <a
            href="/sell"
            className="inline-flex items-center justify-center bg-primary text-white px-6 py-3 rounded-lg font-medium"
          >
            Sell Your Produce
          </a>
        </div>
      </div>
    </section>
  );
}