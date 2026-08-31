import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchProducts } from "@/lib/api";
import { useNavigate, useSearchParams } from "react-router-dom";

export function Products() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const from = searchParams.get("from");

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All");
  const [maxPrice, setMaxPrice] = useState("");

  const { data: products = [], isLoading, isError } = useQuery({
    queryKey: ["products"],
    queryFn: () => fetchProducts(),
  });

  const locations = useMemo(() => {
    return [
      "All",
      ...Array.from(
        new Set(products.map((product) => product.location))
      ),
    ];
  }, [products]);

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      product.farmerName
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesLocation =
      location === "All" ||
      product.location === location;

    const matchesPrice =
      maxPrice === "" ||
      Number(product.price) <= Number(maxPrice);

    return (
      matchesSearch &&
      matchesLocation &&
      matchesPrice
    );
  });

  const handleBack = () => {
    if (from === "buyer") {
      navigate("/buyer-dashboard", { replace: true });
    } else {
      navigate("/farmer-dashboard", { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-background py-10 px-6">
      <div className="max-w-7xl mx-auto">

        {/* Back Button */}
        <button
          type="button"
          onClick={handleBack}
          className="mb-6 flex items-center gap-2 text-gray-600 hover:text-green-600 font-semibold"
        >
          ← Back to Dashboard
        </button>

        {/* Heading */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold">
            Fresh Products 🌾
          </h1>

          <p className="text-gray-600 mt-3">
            Buy fresh agricultural products directly from farmers.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl shadow-md p-6 mb-10">

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            {/* Search */}
            <div>
              <label className="block font-semibold mb-2">
                Search
              </label>

              <input
                type="text"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search tomato, wheat..."
                className="w-full border rounded-lg p-3"
              />
            </div>

            {/* Location */}
            <div>
              <label className="block font-semibold mb-2">
                Location
              </label>

              <select
                value={location}
                onChange={(e) =>
                  setLocation(e.target.value)
                }
                className="w-full border rounded-lg p-3 bg-white"
              >
                {locations.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Price */}
            <div>
              <label className="block font-semibold mb-2">
                Maximum Price (₹)
              </label>

              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) =>
                  setMaxPrice(e.target.value)
                }
                placeholder="Example: 50"
                className="w-full border rounded-lg p-3"
              />
            </div>

          </div>

          {/* Clear Filters */}
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setLocation("All");
              setMaxPrice("");
            }}
            className="mt-5 text-green-600 font-semibold"
          >
            Clear Filters
          </button>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="bg-white rounded-2xl shadow-md p-12 text-center text-gray-600">
            Loading products...
          </div>
        )}

        {/* Error */}
        {isError && (
          <div className="bg-white rounded-2xl shadow-md p-12 text-center text-red-600">
            Could not load products. Is the backend running?
          </div>
        )}

        {/* Products */}
        {!isLoading && !isError && (
          <>
            {/* Results */}
            <div className="mb-5">
              <p className="text-gray-600">
                Showing{" "}
                <strong>
                  {filteredProducts.length}
                </strong>{" "}
                product(s)
              </p>
            </div>

            {/* No Products */}
            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-md p-12 text-center">

                <div className="text-5xl mb-4">
                  🔍
                </div>

                <h2 className="text-2xl font-bold">
                  No products found
                </h2>

                <p className="text-gray-600 mt-2">
                  Try changing your search or filters.
                </p>

              </div>
            ) : (

              /* Product Cards */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white rounded-xl shadow-md overflow-hidden border hover:shadow-lg transition"
                  >

                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-48 object-cover"
                    />

                    <div className="p-5">

                      <h2 className="text-2xl font-bold">
                        {product.name}
                      </h2>

                      <p className="text-green-600 text-xl font-semibold mt-2">
                        ₹{product.price} / {product.unit}
                      </p>

                      <p className="text-gray-600 mt-2">
                        📍 {product.location}
                      </p>

                      <p className="text-gray-600 mt-1">
                        👨‍🌾 Farmer: {product.farmerName}
                      </p>

                      {product.quantity !== null &&
                        product.quantity !== undefined && (
                          <p className="text-gray-600 mt-1">
                            📦 Quantity:{" "}
                            {String(product.quantity)} kg
                          </p>
                        )}

                      <a
                        href={`/products/${product.id}`}
                        className="block w-full mt-5 bg-green-600 text-white py-3 rounded-lg text-center font-semibold hover:bg-green-700"
                      >
                        View Product
                      </a>

                    </div>
                  </div>
                ))}

              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}