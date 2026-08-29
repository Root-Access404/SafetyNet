import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import AppShell from "../components/ui/AppShell";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";

export default function WebhooksPage() {
  const navigate = useNavigate();
  const [webhooks, setWebhooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get("/webhooks");
        setWebhooks(response.data.webhooks || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load webhooks.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) {
    return (
      <AppShell active="webhooks">
        <div className="page-shell flex min-h-[50vh] items-center justify-center">
          <div className="text-sm text-[#6e6e73]">Loading webhooks...</div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell active="webhooks">
      <div className="page-shell space-y-6">
        <div className="page-header">
          <div>
            <p className="page-header__eyebrow">Connected endpoints</p>
            <h1 className="page-header__title">Webhooks</h1>
            <p className="page-header__subtitle">Manage your webhook endpoints.</p>
          </div>
          <Button onClick={() => navigate("/webhooks/create")}>+ Create Webhook</Button>
        </div>

        {error && <p className="text-sm text-[#a32727]">{error}</p>}

        {!webhooks.length ? (
          <Card className="p-8 text-center">
            <p className="text-xl font-semibold">No webhooks yet</p>
            <p className="mt-2 text-sm text-[#6e6e73]">Create your first webhook endpoint to start receiving events.</p>
            <Button onClick={() => navigate("/webhooks/create")} className="mt-5">
              Create Webhook
            </Button>
          </Card>
        ) : (
          <div className="grid gap-4">
            {webhooks.map((webhook) => (
              <Card key={webhook._id} className="p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(0,0,0,0.04)]">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`status-dot ${webhook.isActive ? "status-dot--success" : "status-dot--neutral"}`} />
                      <p className="text-lg font-semibold">{webhook.name}</p>
                    </div>
                    <p className="mt-2 break-all text-sm text-[#6e6e73]">{webhook.url}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={webhook.isActive ? "success" : "neutral"}>
                      {webhook.isActive ? "Active" : "Inactive"}
                    </Badge>
                    <Badge variant="info">{webhook.method || "POST"}</Badge>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  <button type="button" onClick={() => navigate(`/webhooks/${webhook._id}`)} className="rounded-full border border-[#d2d2d7] bg-white px-3 py-1.5 text-sm font-medium text-[#1d1d1f] transition hover:bg-[#f5f5f7]">
                    View
                  </button>
                  <button type="button" onClick={() => navigate(`/webhooks/${webhook._id}/edit`)} className="rounded-full border border-[#d2d2d7] bg-white px-3 py-1.5 text-sm font-medium text-[#1d1d1f] transition hover:bg-[#f5f5f7]">
                    Edit
                  </button>
                  <button type="button" onClick={() => navigate(`/webhooks/${webhook._id}`)} className="rounded-full border border-[#d2d2d7] bg-white px-3 py-1.5 text-sm font-medium text-[#1d1d1f] transition hover:bg-[#f5f5f7]">
                    Test
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
