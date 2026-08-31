import { Header } from '../components/Header';
import { Hero } from '../components/Hero';
import { FeaturedProducts } from '../components/FeaturedProducts';
import { Benefits } from '../components/Benefits';
import { HowItWorks } from '../components/HowItWorks';
import { Footer } from '../components/Footer';

export function Home() {
  return (
    <div data-cmp="Home" className="min-h-screen bg-background">
      <Header />
      
      <main>
        <Hero />
        
        <section className="py-8 bg-white">
          <div className="max-w-7xl mx-auto px-6">
          </div>
        </section>
        
        <FeaturedProducts />
        
        <Benefits />
        
        <HowItWorks />
      </main>
      
      <Footer />
    </div>
  );
}
