import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { fetchProduct, updateProduct, getCurrentUser, Product, ApiError } from "@/lib/api";

export function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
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

    if (!id) return;

    fetchProduct(id)
      .then((found) => {
        if (found.farmerEmail !== user.email) {
          alert("Product not found.");
          navigate("/farmer-dashboard");
          return;
        }

        setProduct(found);
        setName(found.name);
        setPrice(String(found.price));
        setQuantity(found.quantity !== null ? String(found.quantity) : "");
        setLocation(found.location);
        setDescription(found.description || "");
      })
      .catch(() => {
        alert("Product not found.");
        navigate("/farmer-dashboard");
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!product || !name || !price || !quantity || !location) {
      alert("Please fill all required fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      await updateProduct(product.id, {
        name,
        price: Number(price),
        quantity: Number(quantity),
        location,
        description,
      });

      alert("Product updated successfully! ✅");
      navigate("/farmer-dashboard");
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
      alert(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading product...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-10 px-6">
      <div className="max-w-2xl mx-auto">

        <button
          type="button"
          onClick={() => navigate("/farmer-dashboard")}
          className="text-green-600 font-semibold mb-6"
        >
          ← Back to Dashboard
        </button>

        <div className="bg-white rounded-2xl shadow-lg p-8">

          <h1 className="text-3xl font-bold mb-3">
            Edit Product ✏️
          </h1>

          <p className="text-gray-600 mb-8">
            Update the details of your listed product.
          </p>

          <form onSubmit={handleSubmit}>

            <div className="mb-5">
              <label className="block font-semibold mb-2">
                Product Name *
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border rounded-lg p-3"
              />
            </div>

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
                  className="w-full border rounded-lg p-3"
                />
              </div>

            </div>

            <div className="mt-5 mb-5">
              <label className="block font-semibold mb-2">
                Location *
              </label>

              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div className="mb-6">
              <label className="block font-semibold mb-2">
                Description
              </label>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div className="flex gap-3">

              <button
                type="button"
                onClick={() => navigate("/farmer-dashboard")}
                className="flex-1 border rounded-lg py-3 font-semibold"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-green-600 text-white rounded-lg py-3 font-semibold hover:bg-green-700 disabled:opacity-60"
              >
                {isSubmitting ? "Saving..." : "Save Changes"}
              </button>

            </div>

          </form>
        </div>
      </div>
    </div>
  );
}
