import { useEffect, useState } from "react";
import api from "../services/api";
import AppShell from "../components/ui/AppShell";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";

export default function FailedDeliveriesPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryingId, setRetryingId] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get("/events");
        const failed = (response.data.events || []).filter(
          (event) => event.status === "FAILED" || event.status === "DLQ"
        );
        setEvents(failed);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load failed deliveries.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const handleRetry = async (eventId) => {
    try {
      setRetryingId(eventId);
      await api.post(`/events/${eventId}/retry`);
      const response = await api.get("/events");
      const failed = (response.data.events || []).filter(
        (event) => event.status === "FAILED" || event.status === "DLQ"
      );
      setEvents(failed);
    } catch (err) {
      setError(err.response?.data?.message || "Retry failed.");
    } finally {
      setRetryingId("");
    }
  };

  return (
    <AppShell active="failed deliveries">
      <div className="page-shell space-y-6">
        <div className="page-header">
          <div>
            <p className="page-header__eyebrow">Recovery queue</p>
            <h1 className="page-header__title">Failed Deliveries</h1>
            <p className="page-header__subtitle">Review requests that need attention after delivery attempts.</p>
          </div>
        </div>

        {error && <p className="text-sm text-[#a32727]">{error}</p>}

        {loading ? (
          <Card className="p-8 text-center text-sm text-[#6e6e73]">Loading failed deliveries...</Card>
        ) : !events.length ? (
          <Card className="p-8 text-center">
            <p className="text-xl font-semibold">No failed deliveries</p>
            <p className="mt-2 text-sm text-[#6e6e73]">Your webhook system is healthy.</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {events.map((event) => (
              <Card key={event._id} className="p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="status-dot status-dot--danger" />
                      <p className="text-base font-semibold">{event.webhook?.name || "Webhook"}</p>
                    </div>
                    <p className="mt-2 text-sm text-[#6e6e73]">{event.lastError || "Delivery failed without a recorded error."}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={event.status === "DLQ" ? "danger" : "warning"}>{event.status}</Badge>
                    <Badge variant="info">Attempts: {event.attempts || 0}</Badge>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf0f2] pt-4">
                  <div className="text-xs text-[#5f636a]">
                    {event.createdAt ? new Date(event.createdAt).toLocaleString() : "—"}
                  </div>
                  <Button onClick={() => handleRetry(event._id)} className="px-4 py-2 text-xs" disabled={retryingId === event._id}>
                    {retryingId === event._id ? "Retrying..." : "Retry"}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
