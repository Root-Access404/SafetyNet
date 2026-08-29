import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import AppShell from "../components/ui/AppShell";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";

export default function CreateWebhook() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [method, setMethod] = useState("POST");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      setCreating(true);
      await api.post("/webhooks", { name, url, method });
      setSuccess("Webhook created successfully.");
      setTimeout(() => navigate("/dashboard"), 700);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create webhook.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <AppShell active="create webhook">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#6e6e73]">Webhook setup</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.06em] text-[#1d1d1f]">Create a webhook</h1>
          </div>
        </div>

        <Card className="p-6 sm:p-8">
          <p className="mb-6 text-sm leading-6 text-[#6e6e73]">
            Connect SafetyNet to the service that should receive your events.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Webhook name"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Production webhook"
              required
            />

            <Input
              label="Destination URL"
              id="url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/webhook"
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

            {error && <p className="text-sm text-[#a32727]">{error}</p>}
            {success && <p className="text-sm text-[#1f7a3a]">{success}</p>}

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Button type="submit" disabled={creating} className="sm:w-auto">
                {creating ? "Creating..." : "Create webhook"}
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
