import { useEffect, useState } from "react";
import AppShell from "../components/ui/AppShell";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import api from "../services/api";

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get("/events");
        setEvents(response.data.events || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load events.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const statusVariant = (status) => {
    if (status === "SUCCESS") return "success";
    if (status === "FAILED" || status === "DLQ") return "danger";
    if (status === "PENDING") return "warning";
    return "info";
  };

  return (
    <AppShell active="events">
      <div className="page-shell space-y-6">
        <div className="page-header">
          <div>
            <p className="page-header__eyebrow">Activity stream</p>
            <h1 className="page-header__title">Events</h1>
            <p className="page-header__subtitle">Review webhook delivery events and outcomes.</p>
          </div>
        </div>

        {error && <p className="text-sm text-[#a32727]">{error}</p>}

        {loading ? (
          <Card className="p-8 text-center text-sm text-[#6e6e73]">Loading events...</Card>
        ) : !events.length ? (
          <Card className="p-8 text-center">
            <p className="text-xl font-semibold">No events yet</p>
            <p className="mt-2 text-sm text-[#6e6e73]">Event activity will appear here once your webhooks receive traffic.</p>
          </Card>
        ) : (
          <div className="overflow-hidden rounded-[28px] border border-[#e7e7ea] bg-white shadow-[0_16px_50px_rgba(0,0,0,0.04)]">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[#e7e7ea] text-left">
                <thead className="bg-[#f7f7f8] text-sm text-[#5f636a]">
                  <tr>
                    <th className="px-5 py-4 font-medium">Event</th>
                    <th className="px-5 py-4 font-medium">Webhook</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 font-medium">Attempts</th>
                    <th className="px-5 py-4 font-medium">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf0f2] bg-white">
                  {events.map((event) => (
                    <tr key={event._id} className="hover:bg-[#fafafb]">
                      <td className="px-5 py-4 text-sm font-medium text-[#1b1b1f]">{event._id.slice(-8)}</td>
                      <td className="px-5 py-4 text-sm text-[#5f636a]">{event.webhook?.name || "Webhook"}</td>
                      <td className="px-5 py-4">
                        <Badge variant={statusVariant(event.status)}>{event.status}</Badge>
                      </td>
                      <td className="px-5 py-4 text-sm text-[#5f636a]">{event.attempts || 0}</td>
                      <td className="px-5 py-4 text-sm text-[#5f636a]">
                        {event.createdAt ? new Date(event.createdAt).toLocaleString() : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
