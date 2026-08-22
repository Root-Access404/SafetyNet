import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";

export default function EditWebhook() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [method, setMethod] = useState("POST");
  const [isActive, setIsActive] = useState(true);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;
    const loadWebhook = async () => {
      try {
        const response = await api.get(`/webhooks/${id}`);
        if (!ignore) {
          const webhook = response.data.webhook || {};
          setName(webhook.name || "");
          setUrl(webhook.url || "");
          setMethod(webhook.method || "POST");
          setIsActive(webhook.isActive ?? true);
        }
      } catch (err) {
        if (!ignore) setError(err.response?.data?.message || "Failed to load webhook");
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadWebhook();
    return () => { ignore = true; };
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      setSaving(true);
      await api.put(`/webhooks/${id}`, { name, url, method, isActive });
      setMessage("Webhook updated successfully");
      setTimeout(() => navigate("/dashboard"), 700);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update webhook");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner className="h-8 w-8 text-green-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <Card className="p-6">
          <header className="mb-4">
            <h1 className="text-lg font-semibold text-gray-900">Edit Webhook</h1>
            <p className="text-sm text-gray-500">Update webhook settings and status.</p>
          </header>

          {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
          {message && <p className="text-sm text-green-600 mb-2">{message}</p>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Webhook name" id="name" value={name} onChange={(e) => setName(e.target.value)} required />

            <Input label="Webhook URL" id="url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} required />

            <div>
              <label htmlFor="method" className="block text-sm text-gray-700 mb-1">HTTP Method</label>
              <select id="method" value={method} onChange={(e) => setMethod(e.target.value)} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-200">
                <option>POST</option>
                <option>PUT</option>
                <option>GET</option>
                <option>PATCH</option>
                <option>DELETE</option>
              </select>
            </div>

            <div className="flex items-center gap-3">
              <input id="isActive" type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-4 w-4" />
              <label htmlFor="isActive" className="text-sm text-gray-700">Active</label>
            </div>

            <div className="flex items-center gap-3">
              <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button>
              <button type="button" onClick={() => navigate("/dashboard")} className="text-sm text-gray-600 hover:underline">Cancel</button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
