import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createProduct, getCurrentUser, ApiError } from "@/lib/api";

export function SellProduce() {
  const navigate = useNavigate();

  const [farmerName, setFarmerName] = useState("");
  const [farmerEmail, setFarmerEmail] = useState("");

  const [productName, setProductName] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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

    setFarmerName(user.name);
    setFarmerEmail(user.email);
    setLocation(user.location);
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!productName || !price || !quantity || !location) {
      alert("Please fill all required fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      await createProduct({
        name: productName,
        price: Number(price),
        unit: "kg",
        location,
        quantity: Number(quantity),
        description,
      });

      alert("Your produce has been listed successfully! 🌾");

      setProductName("");
      setPrice("");
      setQuantity("");
      setDescription("");

      navigate("/farmer-dashboard");
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
      alert(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
  <div className="min-h-screen bg-background py-10 px-6">
    <div className="max-w-2xl mx-auto">

     <button
  type="button"
  onClick={() => navigate("/farmer-dashboard", { replace: true })}
  className="mb-6 flex items-center gap-2 text-gray-600 hover:text-green-600 font-semibold"
>
  ← Back
</button>

      <h1 className="text-4xl font-bold mb-3">
        Sell Your Produce 🌾
      </h1>

      <p className="text-lg text-gray-600 mb-8">
        List your agricultural products directly for buyers.
      </p>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-lg p-8"
        >

          {/* Farmer */}
          <div className="mb-6">
            <label className="block font-semibold mb-2">
              Farmer
            </label>

            <input
              type="text"
              value={farmerName}
              readOnly
              className="w-full border rounded-lg p-3 bg-gray-100"
            />

            <p className="text-sm text-gray-500 mt-1">
              Logged in farmer
            </p>
          </div>

          {/* Email */}
          <div className="mb-6">
            <label className="block font-semibold mb-2">
              Farmer Email
            </label>

            <input
              type="email"
              value={farmerEmail}
              readOnly
              className="w-full border rounded-lg p-3 bg-gray-100"
            />
          </div>

          {/* Product */}
          <div className="mb-5">
            <label className="block font-semibold mb-2">
              Product Name *
            </label>

            <input
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="Example: Tomatoes"
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* Price + Quantity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div>
              <label className="block font-semibold mb-2">
                Price (₹ / kg) *
              </label>

              <input
                type="number"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Example: 45"
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block font-semibold mb-2">
                Quantity (kg) *
              </label>

              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Example: 100"
                className="w-full border rounded-lg p-3"
              />
            </div>

          </div>

          {/* Location */}
          <div className="mt-5 mb-5">
            <label className="block font-semibold mb-2">
              Location *
            </label>

            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, State"
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* Description */}
          <div className="mb-6">
            <label className="block font-semibold mb-2">
              Product Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your product..."
              rows={4}
              className="w-full border rounded-lg p-3"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-60"
          >
            {isSubmitting ? "Listing..." : "List My Produce"}
          </button>

        </form>

      </div>
    </div>
  );
}
