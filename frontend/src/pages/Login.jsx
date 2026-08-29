import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/useAuth";
import api from "../services/api";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError("");
    try {
      setLoading(true);
      const response = await api.post("/users/google-login", {
        idToken: credentialResponse.credential,
      });

      if (response.data?.token) {
        localStorage.setItem("token", response.data.token);
        navigate("/dashboard");
      } else {
        setError("Google login failed.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Google login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f5f7] px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0a84ff] text-xl font-semibold text-white shadow-[0_18px_40px_rgba(10,132,255,0.25)]">
            S
          </div>
          <h1 className="mt-6 text-3xl font-semibold tracking-[-0.06em] text-[#1d1d1f]">
            Reliable webhook delivery.
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#6e6e73]">
            Monitor, retry, and recover failed webhook events with confidence.
          </p>
        </div>

        <Card className="p-6 sm:p-7">
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Email"
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />

            <Input
              label="Password"
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />

            {error && <p className="text-sm text-[#a32727]">{error}</p>}

            <Button type="submit" className="mt-2 w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#e5e5ea]" />
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8e8e93]">or</span>
            <div className="h-px flex-1 bg-[#e5e5ea]" />
          </div>

          <div className="flex justify-center">
            <GoogleLogin onSuccess={handleGoogleSuccess} onError={() => setError("Google login failed.")} />
          </div>

          <p className="mt-6 text-center text-sm text-[#6e6e73]">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-medium text-[#0a84ff] hover:text-[#0077ed]">
              Create account
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
