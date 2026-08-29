import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import AppShell from "../components/ui/AppShell";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Spinner from "../components/ui/Spinner";

export default function WebhookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [webhook, setWebhook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let ignore = false;
    const fetchWebhook = async () => {
      try {
        const response = await api.get(`/webhooks/${id}`);
        if (!ignore) setWebhook(response.data.webhook);
      } catch (err) {
        if (!ignore) setError(err.response?.data?.message || "Failed to load webhook.");
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchWebhook();
    return () => { ignore = true; };
  }, [id]);

  const handleDelete = async () => {
    setConfirmOpen(false);
    setDeleting(true);
    try {
      await api.delete(`/webhooks/${id}`);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete webhook.");
    } finally {
      setDeleting(false);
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

  if (error) {
    return (
      <AppShell>
        <div className="mx-auto max-w-xl">
          <Card className="p-6 text-center">
            <p className="text-[#a32727]">{error}</p>
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="mt-4 text-sm font-medium text-[#0a84ff] hover:text-[#0077ed]"
            >
              Back to dashboard
            </button>
          </Card>
        </div>
      </AppShell>
    );
  }

  if (!webhook) {
    return (
      <AppShell>
        <div className="mx-auto max-w-xl">
          <Card className="p-6 text-center">Webhook not found.</Card>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <button type="button" onClick={() => navigate("/dashboard")} className="text-sm font-medium text-[#6e6e73] hover:text-[#1d1d1f]">
            ← Back to webhooks
          </button>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => navigate(`/webhooks/${id}/edit`)}>Edit</Button>
            <Button variant="danger" onClick={() => setConfirmOpen(true)} disabled={deleting}>
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </div>

        <Card className="p-6 sm:p-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#6e6e73]">Webhook</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.06em] text-[#1d1d1f]">{webhook.name}</h1>
            </div>
            <Badge variant={webhook.isActive ? "success" : "neutral"} className="self-start">
              {webhook.isActive ? "Active" : "Inactive"}
            </Badge>
          </div>

          <div className="mt-8 grid gap-5 border-t border-[#e5e5ea] pt-6 md:grid-cols-2">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#6e6e73]">Destination</p>
              <p className="mt-2 break-all text-base text-[#1d1d1f]">{webhook.url}</p>
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#6e6e73]">Method</p>
              <p className="mt-2 text-base text-[#1d1d1f]">{webhook.method}</p>
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#6e6e73]">Created</p>
              <p className="mt-2 text-base text-[#1d1d1f]">{new Date(webhook.createdAt).toLocaleString()}</p>
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#6e6e73]">Updated</p>
              <p className="mt-2 text-base text-[#1d1d1f]">{new Date(webhook.updatedAt).toLocaleString()}</p>
            </div>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this webhook?"
        description="This action cannot be undone. Future events will no longer be delivered to this destination."
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </AppShell>
  );
}
