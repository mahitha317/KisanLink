import { Logo } from './Logo';
import { Link } from 'react-router-dom';

interface FooterProps {
  description?: string;
}

export function Footer({
  description = 'KisanLink connects farmers directly with buyers, eliminating middlemen and ensuring fair prices for fresh agricultural produce.',
}: FooterProps) {
  return (
    <footer data-cmp="Footer" className="bg-primary text-white py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-1">
            <Logo size="large" />
            <p className="mt-4 text-white/80 leading-relaxed">
              {description}
            </p>
          </div>
          
          <div>
            <h4 className="font-display font-semibold text-lg mb-4">Platform</h4>
            <ul className="space-y-2">
              <li><Link to="/" className="text-white/80 hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/products" className="text-white/80 hover:text-white transition-colors">Products</Link></li>
              <li><Link to="/about" className="text-white/80 hover:text-white transition-colors">About</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-display font-semibold text-lg mb-4">Resources</h4>
            <ul className="space-y-2">
              <li><Link to="/how-it-works" className="text-white/80 hover:text-white transition-colors">How It Works</Link></li>
              <li><Link to="/login" className="text-white/80 hover:text-white transition-colors">Login</Link></li>
              <li><a href="#" className="text-white/80 hover:text-white transition-colors">Support</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-display font-semibold text-lg mb-4">Contact</h4>
            <ul className="space-y-2 text-white/80">
              <li>Email: support@kisanlink.com</li>
              <li>Phone: +91 98765 43210</li>
              <li>Address: New Delhi, India</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-white/20 pt-8 text-center text-white/70">
          <p>&copy; 2024 KisanLink. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
