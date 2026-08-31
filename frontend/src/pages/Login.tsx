import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, ApiError } from "@/lib/api";

export function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"farmer" | "buyer">("farmer");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Please enter your email and password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const user = await loginUser({ email, password, role });

      alert(`Welcome to KisanLink, ${user.name}! 🌾`);

      if (user.role === "farmer") {
        navigate("/farmer-dashboard");
      } else {
        navigate("/buyer-dashboard");
      }
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
      alert(message);
    } finally {
      setIsSubmitting(false);
    }
  };

   return (
  <div className="min-h-screen bg-background flex items-center justify-center px-6 py-10">
    <button
      type="button"
      onClick={() => navigate("/")}
      className="fixed top-6 left-6 inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-2.5 font-semibold text-gray-700 shadow-sm transition hover:border-green-500 hover:text-green-600"
    >
      ← Back to Home
    </button>
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">
            Login to KisanLink
          </h1>

          <p className="text-gray-600 mt-2">
            Welcome back to KisanLink.
          </p>
        </div>

        {/* Role Selection */}
        <div className="mb-6">
          <label className="block font-semibold mb-3">
            Login as
          </label>

          <div className="grid grid-cols-2 gap-4">

            <button
              type="button"
              onClick={() => setRole("farmer")}
              className={`p-4 rounded-xl border-2 ${
                role === "farmer"
                  ? "border-green-600 bg-green-50"
                  : "border-gray-200"
              }`}
            >
              <div className="text-3xl mb-2">👨‍🌾</div>
              <div className="font-semibold">Farmer</div>
            </button>

            <button
              type="button"
              onClick={() => setRole("buyer")}
              className={`p-4 rounded-xl border-2 ${
                role === "buyer"
                  ? "border-green-600 bg-green-50"
                  : "border-gray-200"
              }`}
            >
              <div className="text-3xl mb-2">🛒</div>
              <div className="font-semibold">Buyer</div>
            </button>

          </div>
        </div>

        <form onSubmit={handleLogin}>

          <div className="mb-5">
            <label className="block font-semibold mb-2">
              Email
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div className="mb-6">
            <label className="block font-semibold mb-2">
              Password
            </label>

           <div className="relative">
  <input
    type={showPassword ? "text" : "password"}
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    placeholder="Enter your password"
    className="w-full border rounded-lg p-3 pr-12"
  />

  <button
    type="button"
    onClick={() => setShowPassword(!showPassword)}
    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-green-600"
    aria-label={showPassword ? "Hide password" : "Show password"}
  >
    {showPassword ? "🙈" : "👁️"}
  </button>
</div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-60"
          >
            {isSubmitting ? "Logging in..." : `Login as ${role === "farmer" ? "Farmer" : "Buyer"}`}
          </button>

        </form>

        <p className="text-center text-gray-600 mt-6">
          Don't have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/register")}
            className="text-green-600 font-semibold"
          >
            Register
          </button>
        </p>

      </div>
    </div>
  );
}
