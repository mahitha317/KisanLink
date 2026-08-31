import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser, ApiError } from "@/lib/api";

export function Register() {
  const navigate = useNavigate();

  const [role, setRole] = useState<"farmer" | "buyer">("farmer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !email || !phone || !location || !password) {
      alert("Please fill all the fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      await registerUser({ name, email, phone, location, password, role });

      alert("Registration successful! 🎉");

      setName("");
      setEmail("");
      setPhone("");
      setLocation("");
      setPassword("");

      navigate("/login");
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
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-8">

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">
            Create KisanLink Account
          </h1>

          <p className="text-gray-600 mt-2">
            Join farmers and buyers on KisanLink.
          </p>
        </div>

        {/* Role */}
        <div className="mb-6">
          <label className="block font-semibold mb-3">
            Register as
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

        <form onSubmit={handleRegister}>

          {/* Name */}
          <div className="mb-5">
            <label className="block font-semibold mb-2">
              Full Name
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* Email */}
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

          {/* Phone */}
          <div className="mb-5">
            <label className="block font-semibold mb-2">
              Phone Number
            </label>

            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your phone number"
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* Location */}
          <div className="mb-5">
            <label className="block font-semibold mb-2">
              Location
            </label>

            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, State"
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* Password */}
          <div className="mb-6">
            <label className="block font-semibold mb-2">
              Password
            </label>

            <div className="relative">
  <input
    type={showPassword ? "text" : "password"}
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    placeholder="Create a password (min. 6 characters)"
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
            {isSubmitting ? "Creating account..." : "Create Account"}
          </button>

        </form>

        <p className="text-center text-gray-600 mt-5">
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="text-green-600 font-semibold"
          >
            Login
          </button>
        </p>

      </div>
    </div>
  );
}
