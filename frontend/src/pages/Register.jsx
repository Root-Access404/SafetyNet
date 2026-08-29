import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import api from "../services/api";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

export default function Register() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      setLoading(true);
      await api.post("/users/register", { username, email, password });
      setSuccess("Your account is ready. Redirecting to sign in...");
      setTimeout(() => navigate("/login"), 700);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError("");
    try {
      setLoading(true);
      const response = await api.post("/users/google-login", { idToken: credentialResponse.credential });

      if (response.data?.token) {
        localStorage.setItem("token", response.data.token);
        navigate("/dashboard");
      } else {
        setError("Google signup failed.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Google signup failed.");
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
            Create your SafetyNet account.
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#6e6e73]">
            Securely monitor and deliver event payloads to the services that matter most.
          </p>
        </div>

        <Card className="p-6 sm:p-7">
          <form onSubmit={handleRegister} className="space-y-4">
            <Input
              label="Username"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="jane_doe"
              required
            />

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
              placeholder="Create a password"
              required
            />

            {error && <p className="text-sm text-[#a32727]">{error}</p>}
            {success && <p className="text-sm text-[#1f7a3a]">{success}</p>}

            <Button type="submit" className="mt-2 w-full" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#e5e5ea]" />
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8e8e93]">or</span>
            <div className="h-px flex-1 bg-[#e5e5ea]" />
          </div>

          <div className="flex justify-center">
            <GoogleLogin onSuccess={handleGoogleSuccess} onError={() => setError("Google signup failed.")} />
          </div>

          <p className="mt-6 text-center text-sm text-[#6e6e73]">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-[#0a84ff] hover:text-[#0077ed]">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
