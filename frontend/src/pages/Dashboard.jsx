import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import api from "../services/api";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import Spinner from "../components/ui/Spinner";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import "./Dashboard.css";

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [webhooks, setWebhooks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [webhooksLoading, setWebhooksLoading] = useState(true);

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
      } catch (error) {
        console.error("DASHBOARD ERROR:", error);

        if (!ignore) {
          setError(
            error.response?.data?.message ||
              "Failed to load dashboard data"
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
          setWebhooksLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      ignore = true;
    };
  }, []);

  const handleDeleteWebhook = async (webhookId) => {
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

      setWebhooks((previousWebhooks) =>
        previousWebhooks.filter((webhook) => webhook._id !== webhookId)
      );
    } catch (error) {
      setWebhookError(
        error.response?.data?.message || "Failed to delete webhook"
      );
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
    } catch (error) {
      console.error("RETRY EVENT ERROR:", error);

      setError(
        error.response?.data?.message ||
          "Failed to retry event"
      );
    } finally {
      setRetryingId(null);
    }
  };

  return (
    <main className="dashboard">
      <header className="flex items-center justify-between py-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">SafetyNet Dashboard</h1>
          <p className="text-sm text-gray-600">Logged in as: {user?.email}</p>
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={() => navigate("/webhooks/create")}>Create Webhook</Button>
          <button
            onClick={logout}
            className="text-sm text-gray-600 hover:text-gray-800"
          >
            Sign out
          </button>
        </div>
      </header>

      <section className="webhooks-section">
        <h2>Webhooks</h2>

        {webhookError && <p className="error">{webhookError}</p>}

        {webhooksLoading && <p>Loading webhooks...</p>}

        {!webhooksLoading && webhooks.length === 0 && (
          <p className="empty-state">No webhooks found.</p>
        )}

        {!webhooksLoading &&
          webhooks.map((webhook) => (
            <article className="webhook-card" key={webhook._id}>
              <p>
                <strong>Name:</strong>{" "}
                {webhook.name}
              </p>

              <p>
                <strong>URL:</strong>{" "}
                {webhook.url}
              </p>

              <p>
                <strong>Method:</strong>{" "}
                {webhook.method}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                <Badge variant={webhook.isActive ? "success" : "danger"} className="ml-2">
                  {webhook.isActive ? "Active" : "Inactive"}
                </Badge>
              </p>

              <div className="card-actions flex gap-2 mt-2">
                 <button
                   onClick={() => navigate(`/webhooks/${webhook._id}`)}
                   className="px-3 py-1 rounded bg-gray-100 hover:bg-gray-200 text-sm"
                 >
                   Details
                 </button>

                 <button
                   onClick={() => navigate(`/webhooks/${webhook._id}/edit`)}
                   className="px-3 py-1 rounded bg-gray-100 hover:bg-gray-200 text-sm"
                 >
                   Edit
                 </button>

                 <Button
                   onClick={() => handleDeleteWebhook(webhook._id)}
                   disabled={deletingId === webhook._id}
                   className="bg-red-600 hover:bg-red-700"
                 >
                   {deletingId === webhook._id ? "Deleting..." : "Delete"}
                 </Button>
              </div>
            </article>
          ))}
      </section>

      <section>
        <h2>Overview</h2>

        <div className="overview">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Card className="text-center">
              <h3 className="text-sm text-gray-500">Total Events</h3>
              <p className="text-xl font-bold">{events.length}</p>
            </Card>

            <Card className="text-center">
              <h3 className="text-sm text-gray-500">Successful</h3>
              <p className="text-xl font-bold text-green-600">{events.filter((event) => event.status === "SUCCESS").length}</p>
            </Card>

            <Card className="text-center">
              <h3 className="text-sm text-gray-500">Pending</h3>
              <p className="text-xl font-bold text-yellow-500">{events.filter((event) => event.status === "PENDING").length}</p>
            </Card>

            <Card className="text-center">
              <h3 className="text-sm text-gray-500">Failed</h3>
              <p className="text-xl font-bold text-red-600">{events.filter((event) => event.status === "FAILED").length}</p>
            </Card>

            <Card className="text-center">
              <h3 className="text-sm text-gray-500">DLQ</h3>
              <p className="text-xl font-bold text-red-800">{events.filter((event) => event.status === "DLQ").length}</p>
            </Card>
          </div>
        </div>
      </section>

      <section className="events-section">
        <h2>Events</h2>

        {loading && <p>Loading events...</p>}

        {error && <p className="error">{error}</p>}

        {!loading && events.length === 0 && (
          <p className="empty-state">No events found.</p>
        )}

        {!loading &&
          events.map((event) => (
            <article className="event-card" key={event._id}>

            <p>
              <strong>Webhook:</strong>{" "}
              {event.webhook?.name || "Unknown"}
            </p>

            <p>
              <strong>Status:</strong>{" "}
              <span className={`event-status status-${event.status.toLowerCase()}`}>
                {event.status}
              </span>
            </p>

            <p>
              <strong>Attempts:</strong>{" "}
              {event.attempts}
            </p>

            <p>
              <strong>Error:</strong>{" "}
              {event.lastError || "None"}
            </p>

            <p>
              <strong>Created:</strong>{" "}
              {new Date(
                event.createdAt
              ).toLocaleString()}
            </p>

            {(event.status === "FAILED" ||
              event.status === "DLQ") && (
              <button
                className="retry-btn"
                onClick={() =>
                  handleRetry(event._id)
                }
                disabled={
                  retryingId === event._id
                }
              >
                {retryingId === event._id
                  ? "Retrying..."
                  : "Retry"}
              </button>
            )}
            </article>
          ))}
      </section>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete webhook"
        description="Are you sure you want to delete this webhook? This action cannot be undone."
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
    </main>
  );
}

export default Dashboard;