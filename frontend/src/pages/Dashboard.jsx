import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import api from "../services/api";
import AppShell from "../components/ui/AppShell";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import ConfirmDialog from "../components/ui/ConfirmDialog";

function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [webhooks, setWebhooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [webhookError, setWebhookError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [retryingId, setRetryingId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  useEffect(() => {
    let ignore = false;

    const loadDashboard = async () => {
      try {
        const [eventsResponse, webhooksResponse] = await Promise.all([
          api.get("/events"),
          api.get("/webhooks"),
        ]);

        if (!ignore) {
          setEvents(eventsResponse.data.events || []);
          setWebhooks(webhooksResponse.data.webhooks || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.response?.data?.message || "Failed to load dashboard data.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadDashboard();
    return () => {
      ignore = true;
    };
  }, []);

  const stats = useMemo(() => {
    const total = events.length;
    const successful = events.filter((event) => event.status === "SUCCESS").length;
    const pending = events.filter((event) => event.status === "PENDING").length;
    const failed = events.filter((event) => event.status === "FAILED").length;
    const dlq = events.filter((event) => event.status === "DLQ").length;
    const successRate = total > 0 ? ((successful / total) * 100).toFixed(1) : "0.0";

    return { total, successful, pending, failed, dlq, successRate };
  }, [events]);

  const formatNumber = (value) => new Intl.NumberFormat("en-US").format(value);

  const getWebhookEventCount = (webhookId) =>
    events.filter((event) => String(event.webhook) === String(webhookId)).length;

  const recentActivity = [...events]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 4);

  const friendlyTime = (dateString) => {
    if (!dateString) return "Recently";
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const statusLabel = (status) => {
    if (status === "SUCCESS") return "Delivered";
    if (status === "PENDING") return "Retrying";
    if (status === "FAILED") return "Failed";
    if (status === "DLQ") return "Requires attention";
    if (status === "PROCESSING") return "Processing";
    return status;
  };

  const handleDeleteWebhook = (webhookId) => {
    setConfirmTarget(webhookId);
    setConfirmOpen(true);
  };

  const confirmDelete = async () => {
    const webhookId = confirmTarget;
    setConfirmOpen(false);

    try {
      setDeletingId(webhookId);
      setWebhookError("");
      await api.delete(`/webhooks/${webhookId}`);
      setWebhooks((prev) => prev.filter((webhook) => webhook._id !== webhookId));
    } catch (err) {
      setWebhookError(err.response?.data?.message || "Failed to delete webhook.");
    } finally {
      setDeletingId(null);
      setConfirmTarget(null);
    }
  };

  const cancelDelete = () => {
    setConfirmOpen(false);
    setConfirmTarget(null);
  };

  const handleRetry = async (eventId) => {
    try {
      setRetryingId(eventId);
      setError("");
      await api.post(`/events/${eventId}/retry`);
      const response = await api.get("/events");
      setEvents(response.data.events || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to retry event.");
    } finally {
      setRetryingId(null);
    }
  };

  const greetingName = user?.email ? user.email.split("@")[0] : "Developer";

  return (
    <AppShell active="dashboard">
      <div className="page-shell space-y-8">
        <section className="panel-card p-6 sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="page-header__eyebrow">Create → Deliver → Retry → Recover</p>
              <h1 className="page-header__title mt-3 text-4xl sm:text-5xl">Good evening, {greetingName}</h1>
              <p className="page-header__subtitle mt-3 max-w-xl">
                Monitor your webhook deliveries and system health.
              </p>
            </div>

            <Button onClick={() => navigate("/webhooks/create")} className="w-full lg:w-auto">
              + Create Webhook
            </Button>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <Card className="border border-[#e7e7ea] bg-[#f9fafb] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#6c757d]">Total Webhooks</p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.07em]">{formatNumber(webhooks.length)}</p>
              <div className="mt-4 flex items-center gap-2 text-sm text-[#4b5563]">
                <span className="status-dot status-dot--info" />
                Active endpoints
              </div>
            </Card>

            <Card className="border border-[#dff5e6] bg-[#f2fbf5] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#6c757d]">Successful Deliveries</p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.07em]">{formatNumber(stats.successful)}</p>
              <div className="mt-4 flex items-center gap-2 text-sm text-[#1f7a3a]">
                <span className="status-dot status-dot--success" />
                {stats.successRate}% success rate
              </div>
            </Card>

            <Card className="border border-[#fde7e7] bg-[#fff6f6] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#6c757d]">Failed Deliveries</p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.07em]">{formatNumber(stats.failed + stats.dlq)}</p>
              <div className="mt-4 flex items-center gap-2 text-sm text-[#c93d3d]">
                <span className="status-dot status-dot--danger" />
                {stats.dlq} in DLQ
              </div>
            </Card>

            <Card className="border border-[#fff0df] bg-[#fffaf2] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#6c757d]">Pending Retries</p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.07em]">{formatNumber(stats.pending)}</p>
              <div className="mt-4 flex items-center gap-2 text-sm text-[#b76800]">
                <span className="status-dot status-dot--warning" />
                Waiting to recover
              </div>
            </Card>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.25fr_0.95fr]">
          <div className="space-y-4">
            <div className="page-header">
              <div>
                <h2 className="text-2xl font-semibold tracking-[-0.06em]">Webhooks</h2>
              </div>
            </div>

            {webhookError && <p className="text-sm text-[#a32727]">{webhookError}</p>}

            {!loading && webhooks.length === 0 ? (
              <Card className="p-6 text-center">
                <p className="text-lg font-medium">No webhooks yet.</p>
                <p className="mt-2 text-sm text-[#6e6e73]">
                  Create your first webhook endpoint to start receiving events.
                </p>
                <Button onClick={() => navigate("/webhooks/create")} className="mt-5">
                  Create webhook
                </Button>
              </Card>
            ) : (
              <div className="space-y-4">
                {webhooks.map((webhook) => {
                  const eventCount = getWebhookEventCount(webhook._id);
                  return (
                    <Card
                      key={webhook._id}
                      className="p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(0,0,0,0.04)]"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`status-dot ${webhook.isActive ? "status-dot--success" : "status-dot--neutral"}`} />
                            <p className="text-base font-medium">{webhook.name}</p>
                          </div>
                          <p className="mt-3 break-all text-sm text-[#6e6e73]">{webhook.url}</p>
                        </div>

                        <Badge variant={webhook.isActive ? "success" : "neutral"} className="self-start">
                          {webhook.isActive ? "Operational" : "Inactive"}
                        </Badge>
                      </div>

                      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2 text-xs text-[#6e6e73]">
                          <Badge variant="info">{webhook.method || "POST"}</Badge>
                          <span>{eventCount} event{eventCount === 1 ? "" : "s"}</span>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button type="button" onClick={() => navigate(`/webhooks/${webhook._id}`)} className="rounded-full border border-[#d2d2d7] bg-white px-3 py-1.5 text-sm font-medium text-[#1d1d1f] transition hover:bg-[#f5f5f7]">
                            View
                          </button>
                          <button type="button" onClick={() => navigate(`/webhooks/${webhook._id}/edit`)} className="rounded-full border border-[#d2d2d7] bg-white px-3 py-1.5 text-sm font-medium text-[#1d1d1f] transition hover:bg-[#f5f5f7]">
                            Edit
                          </button>
                          <button type="button" onClick={() => handleDeleteWebhook(webhook._id)} disabled={deletingId === webhook._id} className="rounded-full border border-[#efc7c7] bg-[#fff4f4] px-3 py-1.5 text-sm font-medium text-[#a32727] transition hover:bg-[#faecec] disabled:opacity-50">
                            {deletingId === webhook._id ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="page-header">
              <div>
                <h2 className="text-2xl font-semibold tracking-[-0.06em]">Recent activity</h2>
              </div>
            </div>

            {error && <p className="text-sm text-[#a32727]">{error}</p>}

            {!loading && events.length === 0 ? (
              <Card className="p-6 text-center">
                <p className="text-lg font-medium">No events yet.</p>
                <p className="mt-2 text-sm text-[#6e6e73]">Events will appear here as they are processed by your queue.</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {recentActivity.map((event) => {
                  const webhookName =
                    webhooks.find((webhook) => String(webhook._id) === String(event.webhook))?.name || "Webhook";

                  return (
                    <Card key={event._id} className="p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(0,0,0,0.04)]">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`status-dot ${
                                event.status === "SUCCESS"
                                  ? "status-dot--success"
                                  : event.status === "PENDING"
                                    ? "status-dot--warning"
                                    : event.status === "FAILED"
                                      ? "status-dot--danger"
                                      : "status-dot--info"
                              }`}
                            />
                            <span className="text-sm font-medium">{webhookName}</span>
                          </div>
                          <p className="mt-2 text-sm text-[#6e6e73]">{statusLabel(event.status)}</p>
                        </div>
                        <span className="text-[11px] uppercase tracking-[0.12em] text-[#8e8e93]">
                          {friendlyTime(event.createdAt)}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-3">
                        <div className="text-xs text-[#6e6e73]">Attempts: {event.attempts || 0}</div>
                        {(event.status === "FAILED" || event.status === "DLQ") && (
                          <button
                            type="button"
                            onClick={() => handleRetry(event._id)}
                            disabled={retryingId === event._id}
                            className="rounded-full border border-[#d2d2d7] bg-white px-3 py-1.5 text-xs font-medium text-[#1d1d1f] transition hover:bg-[#f5f5f7] disabled:opacity-50"
                          >
                            {retryingId === event._id ? "Retrying..." : "Retry"}
                          </button>
                        )}
                      </div>

                      {event.lastError && <p className="mt-3 text-xs text-[#a32727]">{event.lastError}</p>}
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this webhook?"
        description="This action cannot be undone. Future events will no longer be delivered to this destination."
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
    </AppShell>
  );
}

export default Dashboard;
