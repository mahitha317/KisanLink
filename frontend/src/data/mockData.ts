import type { Product, Benefit, Step, NavItem } from '../types';

export const navItems: NavItem[] = [
  { label: 'Home', path: '/' },
  { label: 'Products', path: '/products' },
  { label: 'About', path: '/about' },
  { label: 'How It Works', path: '/how-it-works' },
  { label: 'Login', path: '/login' },
];

export const featuredProducts: Product[] = [
  {
    id: '1',
    name: 'Fresh Tomatoes',
    price: 45,
    unit: 'kg',
    location: 'Punjab, India',
    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&h=300&fit=crop',
    farmerName: 'Rajesh Kumar',
  },
  {
    id: '2',
    name: 'Organic Wheat',
    price: 32,
    unit: 'kg',
    location: 'Haryana, India',
    image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&h=300&fit=crop',
    farmerName: 'Sunita Devi',
  },
  {
    id: '3',
    name: 'Fresh Mangoes',
    price: 120,
    unit: 'kg',
    location: 'Maharashtra, India',
    image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&h=300&fit=crop',
    farmerName: 'Amit Patel',
  },
  {
    id: '4',
    name: 'Green Vegetables Mix',
    price: 60,
    unit: 'kg',
    location: 'Karnataka, India',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&h=300&fit=crop',
    farmerName: 'Lakshmi Nair',
  },
  {
    id: '5',
    name: 'Basmati Rice',
    price: 85,
    unit: 'kg',
    location: 'Uttar Pradesh, India',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=300&fit=crop',
    farmerName: 'Vikram Singh',
  },
  {
    id: '6',
    name: 'Fresh Strawberries',
    price: 150,
    unit: 'kg',
    location: 'Himachal Pradesh, India',
    image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&h=300&fit=crop',
    farmerName: 'Priya Sharma',
  },
];

export const benefits: Benefit[] = [
  {
    id: '1',
    title: 'No Middlemen',
    description: 'Connect directly with buyers and keep more of your earnings without intermediaries taking cuts.',
    icon: 'HandshakeIcon',
  },
  {
    id: '2',
    title: 'Better Prices',
    description: 'Set your own prices and negotiate directly with buyers for fair compensation for your hard work.',
    icon: 'TrendingUpIcon',
  },
  {
    id: '3',
    title: 'Direct Buyer Access',
    description: 'Reach thousands of potential buyers across the country who are looking for fresh produce.',
    icon: 'UsersIcon',
  },
  {
    id: '4',
    title: 'Transparent Payments',
    description: 'Secure and transparent payment system ensures you get paid on time, every time.',
    icon: 'ShieldCheckIcon',
  },
];

export const howItWorksSteps: Step[] = [
  {
    id: '1',
    number: 1,
    title: 'List Your Produce',
    description: 'Create a listing with photos, quantity, and price. It takes just minutes to showcase your harvest.',
    icon: 'ClipboardListIcon',
  },
  {
    id: '2',
    number: 2,
    title: 'Get Matched',
    description: 'Our platform connects you with interested buyers who are searching for exactly what you offer.',
    icon: 'ArrowRightLeftIcon',
  },
  {
    id: '3',
    number: 3,
    title: 'Earn More',
    description: 'Complete the sale directly with buyers and receive payment securely through our platform.',
    icon: 'WalletIcon',
  },
];
