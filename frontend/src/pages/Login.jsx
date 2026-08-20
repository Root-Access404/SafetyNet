import { useState } from "react";
import { useAuth } from "../context/useAuth";
import { GoogleLogin } from "@react-oauth/google";

function Login() {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await login(email, password);

      console.log("Login successful:", response);

     
      window.location.href = "/dashboard";
    } catch (error) {
      console.error("Login failed:", error);
      alert("Login failed. Please check your credentials.");
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-slate-950 px-4 py-8 antialiased">
      
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />

      
      <div className="relative w-full max-w-sm">
        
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

          <h2 className="text-2xl font-bold tracking-tight text-white">
            Welcome back
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Log in to your SafetyNet dashboard
          </p>
        </div>

        
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl shadow-xl p-6 ring-1 ring-white/5">
          <form onSubmit={handleLogin} className="space-y-4">
            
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
            </div>

            <button
              type="submit"
              className="w-full mt-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 px-4 rounded-lg text-sm transition duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900"
            >
              Sign in
            </button>
          </form>

          
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-slate-800" />
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              OR
            </span>
            <div className="flex-1 h-px bg-slate-800" />
          </div>

          
          <div className="w-full flex justify-center overflow-hidden rounded-lg">
            <GoogleLogin
    theme="filled_black"
    shape="rectangular"
    size="large"
    width="334"
    onSuccess={async (credentialResponse) => {
      try {
        console.log("Google Login Success");

        const response = await fetch(
          "http://localhost:5000/api/v1/users/google-login",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              idToken: credentialResponse.credential,
            }),
          }
        );

        const data = await response.json();

        console.log("Backend Response:", data);

        if (data.success) {
          localStorage.setItem("token", data.token);

          window.location.href = "/dashboard";
        }
      } catch (error) {
        console.error("Google Login Error:", error);
      }
    }}
    onError={() => {
      console.log("Google Login Failed");
    }}
  />
</div>
        </div>

        
        <p className="text-center text-xs text-slate-400 mt-5">
          Don't have an account?{" "}
          <a
            href="/register"
            className="font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            Create an account
          </a>
        </p>
      </div>
    </div>
  );
}

export default Login;