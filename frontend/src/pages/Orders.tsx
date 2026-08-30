import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchMyOrders, fetchReceivedOrders, getCurrentUser } from "@/lib/api";

export function Orders() {
  const navigate = useNavigate();
  const [role, setRole] = useState<"farmer" | "buyer" | null>(null);

  useEffect(() => {
    const user = getCurrentUser();

    if (!user) {
      navigate("/login");
      return;
    }

    setRole(user.role);
  }, [navigate]);

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["orders", role],
    queryFn: () => (role === "farmer" ? fetchReceivedOrders() : fetchMyOrders()),
    enabled: !!role,
  });

  return (
    <div className="min-h-screen bg-background py-10 px-6">
      <div className="max-w-5xl mx-auto">

        <div className="mb-8">
          <Link
            to="/products"
            className="text-green-600 font-medium"
          >
            ← Back to Products
          </Link>

          <h1 className="text-4xl font-bold mt-4">
            {role === "farmer" ? "Orders Received" : "My Orders"}
          </h1>

          <p className="text-gray-600 mt-2">
            {role === "farmer"
              ? "View the orders buyers have placed on your products."
              : "View the agricultural products you have ordered."}
          </p>
        </div>

        {isLoading ? (
          <div className="bg-white rounded-2xl shadow-md p-10 text-center text-gray-600">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-md p-10 text-center">
            <div className="text-5xl mb-4">🛒</div>

            <h2 className="text-2xl font-bold mb-3">
              No orders yet
            </h2>

            <p className="text-gray-600 mb-6">
              {role === "farmer"
                ? "New buyer orders will appear here."
                : "Browse fresh products and place your first order."}
            </p>

            {role !== "farmer" && (
              <Link
                to="/products"
                className="inline-block bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700"
              >
                Browse Products
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl shadow-md border p-6"
              >
                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">

                  <div>
                    <h2 className="text-2xl font-bold">
                      {order.productName}
                    </h2>

                    {role === "farmer" ? (
                      <p className="text-gray-600 mt-2">
                        🛒 Buyer: {order.buyerName}
                      </p>
                    ) : (
                      <p className="text-gray-600 mt-2">
                        👨‍🌾 Farmer: {order.farmerName}
                      </p>
                    )}

                    <p className="text-gray-600">
                      📦 Quantity: {order.quantity} kg
                    </p>

                    <p className="text-gray-600">
                      💰 Price: ₹{order.pricePerKg} / kg
                    </p>
                  </div>

                  <div className="md:text-right">
                    <span className="inline-block bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full font-semibold">
                      {order.status}
                    </span>

                    <p className="text-2xl font-bold text-green-600 mt-3">
                      ₹{order.totalPrice}
                    </p>
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
