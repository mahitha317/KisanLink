import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchMyOrders, getCurrentUser, logout } from "@/lib/api";

export function BuyerDashboard() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("Buyer");

  useEffect(() => {
    const user = getCurrentUser();

    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role !== "buyer") {
      navigate("/login");
      return;
    }

    setUserName(user.name);
  }, [navigate]);

  const { data: orders = [] } = useQuery({
    queryKey: ["myOrders"],
    queryFn: fetchMyOrders,
  });

  const totalSpent = orders.reduce((total, order) => total + Number(order.totalPrice || 0), 0);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-background py-10 px-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-10">
          <div>
            <h1 className="text-4xl font-bold">
              Welcome, {userName} 🛒
            </h1>

            <p className="text-gray-600 mt-2">
              Find fresh produce directly from farmers.
            </p>
          </div>

          <div className="flex gap-3">

            <Link
              to="/products"
              className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700"
            >
              Browse Products
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="border border-red-500 text-red-500 px-6 py-3 rounded-lg font-semibold hover:bg-red-50"
            >
              Logout
            </button>

          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">

          <div className="bg-white rounded-2xl shadow-md p-6">
            <p className="text-gray-500">
              My Orders
            </p>

            <h2 className="text-3xl font-bold mt-2 text-blue-600">
              {orders.length}
            </h2>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6">
            <p className="text-gray-500">
              Total Spent
            </p>

            <h2 className="text-3xl font-bold mt-2 text-green-600">
              ₹{totalSpent}
            </h2>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6">
            <p className="text-gray-500">
              Direct Farmer Connection
            </p>

            <h2 className="text-3xl font-bold mt-2 text-orange-600">
              ✓
            </h2>
          </div>

        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl shadow-md p-8 mb-10">

          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-3 mb-6">
            <div>
              <h2 className="text-2xl font-bold">
                My Recent Orders 📦
              </h2>

              <p className="text-gray-600 mt-1">
                Track the products you have ordered.
              </p>
            </div>

            <Link
              to="/orders"
              className="text-green-600 font-semibold"
            >
              View All Orders
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-10 border rounded-xl">

              <div className="text-5xl mb-4">
                🛒
              </div>

              <h3 className="text-xl font-semibold mb-2">
                No orders yet
              </h3>

              <p className="text-gray-600 mb-5">
                Browse the marketplace and place your first order.
              </p>

              <Link
                to="/products"
                className="inline-block bg-green-600 text-white px-6 py-3 rounded-lg font-semibold"
              >
                Browse Products
              </Link>

            </div>
          ) : (
            <div className="space-y-4">

              {orders.slice(0, 5).map((order) => (
                <div
                  key={order.id}
                  className="border rounded-xl p-5"
                >
                  <div className="flex flex-col md:flex-row md:justify-between gap-4">

                    <div>
                      <h3 className="text-xl font-bold">
                        {order.productName}
                      </h3>

                      <p className="text-gray-600 mt-2">
                        👨‍🌾 Farmer: {order.farmerName}
                      </p>

                      <p className="text-gray-600">
                        📦 Quantity: {order.quantity} kg
                      </p>
                    </div>

                    <div className="md:text-right">

                      <p className="text-xl font-bold text-green-600">
                        ₹{order.totalPrice}
                      </p>

                      <span className="inline-block mt-2 bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-semibold">
                        {order.status}
                      </span>

                    </div>

                  </div>
                </div>
              ))}

            </div>
          )}

        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl shadow-md p-8">

          <h2 className="text-2xl font-bold mb-6">
            Quick Actions
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

            <Link
              to="/products"
              className="border rounded-xl p-6 hover:shadow-md transition"
            >
              <div className="text-3xl mb-3">
                🌾
              </div>

              <h3 className="text-xl font-semibold">
                Browse Products
              </h3>

              <p className="text-gray-600 mt-2">
                Find fresh produce from farmers.
              </p>
            </Link>

            <Link
              to="/orders"
              className="border rounded-xl p-6 hover:shadow-md transition"
            >
              <div className="text-3xl mb-3">
                📦
              </div>

              <h3 className="text-xl font-semibold">
                My Orders
              </h3>

              <p className="text-gray-600 mt-2">
                Track your purchases.
              </p>
            </Link>

            <Link
              to="/products"
              className="border rounded-xl p-6 hover:shadow-md transition"
            >
              <div className="text-3xl mb-3">
                👨‍🌾
              </div>

              <h3 className="text-xl font-semibold">
                Contact Farmers
              </h3>

              <p className="text-gray-600 mt-2">
                Connect directly with farmers.
              </p>
            </Link>

          </div>

        </div>

      </div>
    </div>
  );
}
