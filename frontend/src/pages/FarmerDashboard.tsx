import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchMyProducts,
  fetchReceivedOrders,
  fetchReceivedContactRequests,
  updateOrderStatus,
  deleteProduct,
  getCurrentUser,
  logout,
  Order,
  ApiError,
} from "@/lib/api";

export function FarmerDashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [userName, setUserName] = useState("Farmer");

  useEffect(() => {
    const user = getCurrentUser();

    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role !== "farmer") {
      navigate("/login");
      return;
    }

    setUserName(user.name);
  }, [navigate]);

  const { data: products = [] } = useQuery({
    queryKey: ["myProducts"],
    queryFn: fetchMyProducts,
  });

  const { data: orders = [] } = useQuery({
    queryKey: ["receivedOrders"],
    queryFn: fetchReceivedOrders,
  });
  const { data: contactRequests = [] } = useQuery({
  queryKey: ["receivedContactRequests"],
  queryFn: fetchReceivedContactRequests,
});

  const totalEarnings = orders
    .filter((order) => order.status === "Accepted" || order.status === "Completed")
    .reduce((total, order) => total + Number(order.totalPrice || 0), 0);

  const handleOrderStatus = async (orderId: string, newStatus: Order["status"]) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      queryClient.invalidateQueries({ queryKey: ["receivedOrders"] });
      alert(`Order ${newStatus.toLowerCase()} successfully.`);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Something went wrong.";
      alert(msg);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    const confirmed = window.confirm("Are you sure you want to delete this product?");
    if (!confirmed) return;

    try {
      await deleteProduct(productId);
      queryClient.invalidateQueries({ queryKey: ["myProducts"] });
      queryClient.invalidateQueries({ queryKey: ["receivedOrders"] });
      alert("Product deleted successfully.");
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Something went wrong.";
      alert(msg);
    }
  };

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
              Welcome, {userName} 👨‍🌾
            </h1>

            <p className="text-gray-600 mt-2">
              Manage your produce and track buyer orders.
            </p>
          </div>

         <div className="flex gap-3 flex-wrap">
  <Link
    to="/sell"
    className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700"
  >
    + Add Produce
  </Link>

  <Link
    to="/price-prediction"
    className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700"
  >
    🤖 AI Fair Price Predictor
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
              My Products
            </p>

            <h2 className="text-3xl font-bold mt-2 text-green-600">
              {products.length}
            </h2>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6">
            <p className="text-gray-500">
              Orders Received
            </p>

            <h2 className="text-3xl font-bold mt-2 text-blue-600">
              {orders.length}
            </h2>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6">
            <p className="text-gray-500">
              Accepted Earnings
            </p>

            <h2 className="text-3xl font-bold mt-2 text-orange-600">
              ₹{totalEarnings}
            </h2>
          </div>

        </div>

        {/* My Products */}
        <div className="bg-white rounded-2xl shadow-md p-8 mb-10">

          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-3 mb-6">
            <div>
              <h2 className="text-2xl font-bold">
                My Products 🌾
              </h2>

              <p className="text-gray-600 mt-1">
                Manage the products you have listed.
              </p>
            </div>

            <Link
              to="/sell"
              className="text-green-600 font-semibold"
            >
              + Add New Product
            </Link>
          </div>

          {products.length === 0 ? (
            <div className="text-center py-10 border rounded-xl">
              <div className="text-5xl mb-4">
                🌱
              </div>

              <h3 className="text-xl font-semibold mb-2">
                No products listed yet
              </h3>

              <p className="text-gray-600 mb-5">
                Start selling by adding your first product.
              </p>

              <Link
                to="/sell"
                className="inline-block bg-green-600 text-white px-6 py-3 rounded-lg font-semibold"
              >
                Add Produce
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

              {products.map((product) => (
                <div
                  key={product.id}
                  className="border rounded-xl overflow-hidden"
                >

                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-40 object-cover"
                  />

                  <div className="p-5">

                    <h3 className="text-xl font-bold">
                      {product.name}
                    </h3>

                    <p className="text-green-600 font-semibold mt-2">
                      ₹{product.price} / {product.unit}
                    </p>

                    <p className="text-gray-600 mt-2">
                      📦 Quantity: {product.quantity !== null ? String(product.quantity) : "Not specified"} kg
                    </p>

                    <p className="text-gray-600 mt-1">
                      📍 {product.location}
                    </p>

                    <div className="flex gap-3 mt-5">

                      <Link
                        to={`/products/${product.id}`}
                        className="flex-1 text-center border border-green-600 text-green-600 py-2 rounded-lg font-semibold hover:bg-green-50"
                      >
                        View
                      </Link>

                      <Link
                        to={`/edit-product/${product.id}`}
                        className="flex-1 text-center border border-blue-600 text-blue-600 py-2 rounded-lg font-semibold hover:bg-blue-50"
                      >
                        Edit
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(product.id)}
                        className="flex-1 border border-red-500 text-red-500 py-2 rounded-lg font-semibold hover:bg-red-50"
                      >
                        Delete
                      </button>

                    </div>

                  </div>
                </div>
              ))}

            </div>
          )}

        </div>
        {/* Contact Requests */}
<div className="bg-white rounded-2xl shadow-md p-8 mb-10">

  <h2 className="text-2xl font-bold mb-6">
    Buyer Inquiries 💬
  </h2>

  {contactRequests.length === 0 ? (
    <div className="text-center py-8 border rounded-xl">
      <div className="text-4xl mb-3">📭</div>

      <h3 className="text-lg font-semibold">
        No buyer inquiries yet
      </h3>

      <p className="text-gray-600 mt-2">
        Messages from buyers interested in your products will appear here.
      </p>
    </div>
  ) : (
    <div className="space-y-5">

      {contactRequests.map((request) => (
        <div
          key={request.id}
          className="border rounded-xl p-6"
        >

          <div className="flex flex-col md:flex-row md:justify-between gap-4">

            <div>
              <h3 className="text-xl font-bold">
                {request.productName}
              </h3>

              <p className="text-gray-600 mt-2">
                🛒 Buyer: {request.buyerName}
              </p>

              <p className="text-gray-600">
                📧 {request.buyerEmail}
              </p>

              <p className="text-gray-700 mt-3">
                💬 {request.message}
              </p>
            </div>

            <div className="text-gray-500 text-sm">
              {new Date(request.createdAt).toLocaleString()}
            </div>

          </div>

        </div>
      ))}

    </div>
  )}

</div>

        {/* Orders Received */}
        <div className="bg-white rounded-2xl shadow-md p-8 mb-10">

          <h2 className="text-2xl font-bold mb-6">
            Orders Received 📦
          </h2>

          {orders.length === 0 ? (
            <div className="text-center py-10 border rounded-xl">
              <div className="text-5xl mb-4">
                📭
              </div>

              <h3 className="text-xl font-semibold">
                No orders received yet
              </h3>

              <p className="text-gray-600 mt-2">
                New buyer orders will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-5">

              {orders.map((order) => (
                <div
                  key={order.id}
                  className="border rounded-xl p-6"
                >

                  <div className="flex flex-col md:flex-row md:justify-between gap-4">

                    <div>
                      <h3 className="text-xl font-bold">
                        {order.productName}
                      </h3>

                      <p className="text-gray-600 mt-2">
                        🛒 Buyer: {order.buyerName}
                      </p>

                      <p className="text-gray-600">
                        📧 {order.buyerEmail}
                      </p>

                      <p className="text-gray-600">
                        📦 Quantity: {order.quantity} kg
                      </p>

                      <p className="text-gray-600">
                        🚚 Address: {order.address}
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

                  {/* Order actions */}
                  {order.status === "Pending" && (
                    <div className="flex flex-col sm:flex-row gap-3 mt-5">

                      <button
                        type="button"
                        onClick={() => handleOrderStatus(order.id, "Accepted")}
                        className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700"
                      >
                        ✓ Accept Order
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOrderStatus(order.id, "Rejected")}
                        className="flex-1 border border-red-500 text-red-500 py-3 rounded-lg font-semibold hover:bg-red-50"
                      >
                        ✕ Reject Order
                      </button>

                    </div>
                  )}

                  {order.status === "Accepted" && (
                    <button
                      type="button"
                      onClick={() => handleOrderStatus(order.id, "Completed")}
                      className="w-full mt-5 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700"
                    >
                      ✓ Mark as Completed
                    </button>
                  )}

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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">

            <Link
              to="/sell"
              className="border rounded-xl p-6 hover:shadow-md transition"
            >
              <div className="text-3xl mb-3">
                🌾
              </div>

              <h3 className="text-xl font-semibold">
                Add Produce
              </h3>

              <p className="text-gray-600 mt-2">
                List your agricultural products.
              </p>
            </Link>

            <Link
              to="/products"
              className="border rounded-xl p-6 hover:shadow-md transition"
            >
              <div className="text-3xl mb-3">
                📦
              </div>

              <h3 className="text-xl font-semibold">
                Marketplace
              </h3>

              <p className="text-gray-600 mt-2">
                View products available to buyers.
              </p>
            </Link>

            <Link
              to="/orders"
              className="border rounded-xl p-6 hover:shadow-md transition"
            >
              <div className="text-3xl mb-3">
                🛒
              </div>

              <h3 className="text-xl font-semibold">
                Orders
              </h3>

              <p className="text-gray-600 mt-2">
                View your orders.
              </p>
            </Link>
<Link
  to="/price-prediction"
  className="border border-blue-200 rounded-xl p-6 hover:shadow-md hover:border-blue-400 transition"
>
  <div className="text-3xl mb-3">
    🤖
  </div>

  <h3 className="text-xl font-semibold">
    AI Fair Price Predictor
  </h3>

  <p className="text-gray-600 mt-2">
    Get an estimated fair market price for your crop.
  </p>
</Link>
          </div>
        </div>

      </div>
    </div>
  );
}
