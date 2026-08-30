import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchProduct, createOrder, sendContactRequest, getCurrentUser, ApiError } from "@/lib/api";

export function ProductDetails() {
  const { id } = useParams();
  const currentUser = getCurrentUser();

  const [showContactForm, setShowContactForm] = useState(false);
  const [showBuyForm, setShowBuyForm] = useState(false);

  const [buyerName, setBuyerName] = useState(currentUser?.name || "");
  const [buyerEmail, setBuyerEmail] = useState(currentUser?.email || "");
  const [message, setMessage] = useState("");

  const [quantity, setQuantity] = useState("");
  const [address, setAddress] = useState("");

  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  const {
    data: product,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["product", id],
    queryFn: () => fetchProduct(id as string),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading product...</p>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">
            Product Not Found
          </h1>

          <Link
            to="/products"
            className="text-green-600 underline"
          >
            ← Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const handleContact = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!buyerName || !buyerEmail || !message) {
      alert("Please fill all the fields.");
      return;
    }

    setIsSubmittingContact(true);

    try {
      await sendContactRequest({
        productId: product.id,
        buyerName,
        buyerEmail,
        message,
      });

      alert(`Your message has been sent to ${product.farmerName}! 🌾`);

      setMessage("");
      setShowContactForm(false);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
      alert(msg);
    } finally {
      setIsSubmittingContact(false);
    }
  };

  const handleBuy = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentUser || currentUser.role !== "buyer") {
      alert("Please log in as a buyer to place an order.");
      return;
    }

    if (!buyerName || !buyerEmail || !quantity || !address) {
      alert("Please fill all the order details.");
      return;
    }

    setIsSubmittingOrder(true);

    try {
      const order = await createOrder({
        productId: product.id,
        quantity: Number(quantity),
        address,
        buyerName,
        buyerEmail,
      });

      alert(`Order placed successfully! Total: ₹${order.totalPrice}`);

      setQuantity("");
      setAddress("");
      setShowBuyForm(false);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
      alert(msg);
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-10">
      <div className="max-w-5xl mx-auto">

        {/* Back */}
        <Link
          to="/products"
          className="text-green-600 font-medium"
        >
          ← Back to Products
        </Link>

        {/* Product */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mt-6 grid md:grid-cols-2">

          {/* Image */}
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full min-h-[400px] object-cover"
          />

          {/* Details */}
          <div className="p-8">

            <h1 className="text-4xl font-bold mb-4">
              {product.name}
            </h1>

            <p className="text-3xl font-bold text-green-600 mb-6">
              ₹{product.price} / {product.unit}
            </p>

            <div className="space-y-4 text-lg">

              <p>
                📍 <strong>Location:</strong> {product.location}
              </p>

              <p>
                👨‍🌾 <strong>Farmer:</strong> {product.farmerName}
              </p>

              <p>
                🌱 <strong>Quality:</strong> Fresh & Farm Direct
              </p>

              {product.description && (
                <p className="text-gray-600">
                  {product.description}
                </p>
              )}

            </div>

            {/* Buy button */}
            <button
              type="button"
              onClick={() => setShowBuyForm(true)}
              className="w-full mt-8 bg-green-600 text-white py-4 rounded-xl text-lg font-semibold hover:bg-green-700"
            >
              🛒 Buy Now
            </button>

            {/* Contact button */}
            <button
              type="button"
              onClick={() => setShowContactForm(true)}
              className="w-full mt-3 border-2 border-green-600 text-green-600 py-4 rounded-xl text-lg font-semibold hover:bg-green-50"
            >
              💬 Contact Farmer
            </button>

          </div>
        </div>

        {/* Buy Form */}
        {showBuyForm && (
          <div className="bg-white rounded-2xl shadow-lg mt-8 p-8">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">
                Place Order
              </h2>

              <button
                type="button"
                onClick={() => setShowBuyForm(false)}
                className="text-gray-500 text-xl"
              >
                ✕
              </button>
            </div>

            <p className="text-gray-600 mb-6">
              Buying <strong>{product.name}</strong> from <strong>{product.farmerName}</strong>.
            </p>

            <form onSubmit={handleBuy}>

              <div className="mb-5">
                <label className="block font-semibold mb-2">
                  Buyer Name
                </label>

                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full border rounded-lg p-3"
                />
              </div>

              <div className="mb-5">
                <label className="block font-semibold mb-2">
                  Email
                </label>

                <input
                  type="email"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full border rounded-lg p-3"
                />
              </div>

              <div className="mb-5">
                <label className="block font-semibold mb-2">
                  Quantity ({product.unit})
                </label>

                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="Enter quantity"
                  className="w-full border rounded-lg p-3"
                />
              </div>

              <div className="mb-6">
                <label className="block font-semibold mb-2">
                  Delivery Address
                </label>

                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter delivery address"
                  rows={4}
                  className="w-full border rounded-lg p-3"
                />
              </div>

              {quantity && (
                <p className="text-lg font-semibold mb-5">
                  Estimated Total: ₹{Number(quantity) * Number(product.price)}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmittingOrder}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-60"
              >
                {isSubmittingOrder ? "Placing order..." : "Confirm Order"}
              </button>

            </form>
          </div>
        )}

        {/* Contact Form */}
        {showContactForm && (
          <div className="bg-white rounded-2xl shadow-lg mt-8 p-8">

            <div className="flex justify-between items-center mb-6">

              <h2 className="text-2xl font-bold">
                Contact Farmer
              </h2>

              <button
                type="button"
                onClick={() => setShowContactForm(false)}
                className="text-gray-500 text-xl"
              >
                ✕
              </button>

            </div>

            <p className="text-gray-600 mb-6">
              Send a message to <strong>{product.farmerName}</strong>.
            </p>

            <form onSubmit={handleContact}>

              <div className="mb-5">
                <label className="block font-semibold mb-2">
                  Your Name
                </label>

                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full border rounded-lg p-3"
                />
              </div>

              <div className="mb-5">
                <label className="block font-semibold mb-2">
                  Email
                </label>

                <input
                  type="email"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full border rounded-lg p-3"
                />
              </div>

              <div className="mb-6">
                <label className="block font-semibold mb-2">
                  Message
                </label>

                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Example: I would like to buy 50 kg."
                  rows={5}
                  className="w-full border rounded-lg p-3"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmittingContact}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-60"
              >
                {isSubmittingContact ? "Sending..." : "Send Message"}
              </button>

            </form>
          </div>
        )}

      </div>
    </div>
  );
}
