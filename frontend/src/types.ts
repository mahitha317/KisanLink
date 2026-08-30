export interface Product {
  id: string;
  name: string;
  price: number;
  unit: string;
  location: string;
  image: string;
  farmerName: string;
}

export interface Benefit {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface Step {
  id: string;
  number: number;
  title: string;
  description: string;
  icon: string;
}

export interface NavItem {
  label: string;
  path: string;
}
