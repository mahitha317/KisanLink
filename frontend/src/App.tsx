import { EditProduct } from "./pages/EditProduct";
import { SellProduce } from "./pages/SellProduce";
import { ProductDetails } from "./pages/ProductDetails";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { Orders } from "./pages/Orders";
import { FarmerDashboard } from "./pages/FarmerDashboard";
import { BuyerDashboard } from "./pages/BuyerDashboard";
import { Register } from "./pages/Register";
import { PricePrediction } from "./pages/PricePrediction";

import { Home } from "./pages/Home";
import { Products } from "./pages/Products";
import { About } from "./pages/About";
import { HowItWorks } from "./pages/HowItWorks";
import { Login } from "./pages/Login";

const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/login" element={<Login />} />
          <Route path="/sell" element={<SellProduce />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/farmer-dashboard" element={<FarmerDashboard />} />
          <Route path="/register" element={<Register />} />
          <Route
  path="/buyer-dashboard"
  element={<BuyerDashboard />}
  
          
/>
<Route
  path="/price-prediction"
  element={<PricePrediction />}
/>
<Route
  path="/edit-product/:id"
  element={<EditProduct />}
  
/>
        </Routes>

        <Toaster />
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;