import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import AppShell from "../components/ui/AppShell";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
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
        if (!ignore) {
          setError(err.response?.data?.message || "Failed to load webhook.");
        }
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
      setMessage("Webhook updated successfully.");
      setTimeout(() => navigate("/dashboard"), 700);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update webhook.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AppShell>
        <div className="flex min-h-[60vh] items-center justify-center">
          <Spinner className="h-8 w-8 text-[#0a84ff]" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#6e6e73]">Webhook settings</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.06em] text-[#1d1d1f]">Edit webhook</h1>
        </div>

        <Card className="p-6 sm:p-8">
          {error && <p className="mb-4 text-sm text-[#a32727]">{error}</p>}
          {message && <p className="mb-4 text-sm text-[#1f7a3a]">{message}</p>}

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Webhook name"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <Input
              label="Destination URL"
              id="url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
            />

            <div>
              <label htmlFor="method" className="mb-2 block text-sm font-medium text-[#1d1d1f]">
                HTTP method
              </label>
              <select
                id="method"
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full rounded-2xl border border-[#d2d2d7] bg-[#f5f5f7] px-3.5 py-3 text-[15px] text-[#1d1d1f] transition focus:border-[#0a84ff] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#dfeeff]"
              >
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="PATCH">PATCH</option>
                <option value="GET">GET</option>
                <option value="DELETE">DELETE</option>
              </select>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-[#e5e5ea] bg-[#f5f5f7] px-4 py-3">
              <input
                id="isActive"
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-[#0a84ff]"
              />
              <label htmlFor="isActive" className="text-sm text-[#1d1d1f]">
                Active webhook
              </label>
            </div>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Button type="submit" disabled={saving} className="sm:w-auto">
                {saving ? "Saving..." : "Save changes"}
              </Button>
              <Button type="button" variant="secondary" onClick={() => navigate("/dashboard")} className="sm:w-auto">
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}
