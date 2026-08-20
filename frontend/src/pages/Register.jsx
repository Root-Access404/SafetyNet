import { useState } from "react";
import api from "../services/api";

import { GoogleLogin } from "@react-oauth/google";

function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      const response = await api.post("/users/register", {
        username,
        email,
        password,
      });

      console.log("Registration successful:", response.data);
      alert("Registration successful! Please log in.");
    } catch (error) {
      console.error("Registration failed:", error);
      alert("Registration failed. Please try again.");
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      console.log("Google Register Success");

      const response = await api.post("/users/google-login", {
        idToken: credentialResponse.credential,
      });

      console.log("Backend Response:", response.data);

      localStorage.setItem("token", response.data.token);

      alert("Google registration successful!");

      window.location.href = "/dashboard";
    } catch (error) {
      console.error("Google Register Error:", error);
      alert("Google registration failed. Please try again.");
    }
  };

  const handleGoogleError = () => {
    console.error("Google Register Error");
    alert("Google registration failed. Please try again.");
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-slate-950 px-4 py-12 antialiased">
      {/* Background Ambient Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Main Container */}
      <div className="relative w-full max-w-sm">
        {/* Shield Icon & Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-500/20 mb-3">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5 block"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white">
            Create an account
          </h1>

          <p className="mt-1 text-xs text-slate-400">
            Start securely managing your webhooks with SafetyNet
          </p>
        </div>
=
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl shadow-xl p-6 ring-1 ring-white/5">
          <form onSubmit={handleRegister} className="space-y-4">
            {/* Username Field */}
            <div>
              <label
                htmlFor="username"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Username
              </label>
              <input
                id="username"
                type="text"
                placeholder="johndoe"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-slate-950/70 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-500 outline-none transition duration-150 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-slate-950/70 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-500 outline-none transition duration-150 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>

         
            <div>
              <label
                htmlFor="password"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-slate-950/70 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-500 outline-none transition duration-150 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
              <p className="mt-1.5 text-[11px] text-slate-500">
                Use at least 8 characters with a mix of letters & numbers.
              </p>
            </div>

         
            <button
              type="submit"
              className="w-full mt-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 px-4 rounded-lg text-sm transition duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900"
            >
              Create account
            </button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-slate-800" />
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Or
            </span>
            <div className="flex-1 h-px bg-slate-800" />
          </div>

          <div className="w-full">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              theme="filled_blue"
              text="continue_with"
              shape="pill"
              width="100%"
            />
          </div>

          <p className="text-center text-xs text-slate-400 mt-5">
            Already have an account?{" "}
            <a
              href="/login"
              className="font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;