import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

export default function CreateWebhook() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [method, setMethod] = useState("POST");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      setCreating(true);
      const response = await api.post("/webhooks", { name, url, method });
      setMessage("Webhook created successfully");
      setName("");
      setUrl("");
      setMethod("POST");
      setTimeout(() => navigate("/dashboard"), 600);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create webhook");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <Card className="p-6">
          <header className="mb-4">
            <h1 className="text-lg font-semibold text-gray-900">Create Webhook</h1>
            <p className="text-sm text-gray-500">Add a new webhook destination for events.</p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Webhook name" id="name" value={name} onChange={(e) => setName(e.target.value)} required />

            <Input label="Webhook URL" id="url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/webhook" required />

            <div>
              <label htmlFor="method" className="block text-sm text-gray-700 mb-1">HTTP Method</label>
              <select id="method" value={method} onChange={(e) => setMethod(e.target.value)} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-200">
                <option>POST</option>
                <option>PUT</option>
                <option>PATCH</option>
                <option>GET</option>
                <option>DELETE</option>
              </select>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}
            {message && <p className="text-sm text-green-600">{message}</p>}

            <div className="flex items-center gap-3">
              <Button type="submit" disabled={creating}>{creating ? "Creating..." : "Create webhook"}</Button>
              <button type="button" onClick={() => navigate("/dashboard")} className="text-sm text-gray-600 hover:underline">Cancel</button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
