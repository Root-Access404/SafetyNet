import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Spinner from "../components/ui/Spinner";

export default function WebhookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [webhook, setWebhook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    let ignore = false;
    const fetchWebhook = async () => {
      try {
        const response = await api.get(`/webhooks/${id}`);
        if (!ignore) setWebhook(response.data.webhook);
      } catch (err) {
        if (!ignore) setError(err.response?.data?.message || "Failed to load webhook");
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
      setError(err.response?.data?.message || "Failed to delete webhook");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner className="h-8 w-8 text-green-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <Card className="p-6 max-w-lg w-full text-center">
          <p className="text-red-600">{error}</p>
          <div className="mt-4">
            <button onClick={() => navigate("/dashboard")} className="text-sm text-gray-600 hover:underline">Back to Dashboard</button>
          </div>
        </Card>
      </div>
    );
  }

  if (!webhook) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-6">Webhook not found</Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <Card className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">{webhook.name}</h1>
              <p className="text-sm text-gray-500">{webhook.url}</p>
              <p className="mt-2 text-sm text-gray-600">Method: {webhook.method}</p>
              <p className="mt-1 text-sm text-gray-600">Created: {new Date(webhook.createdAt).toLocaleString()}</p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <Badge variant={webhook.isActive ? "success" : "danger"}>{webhook.isActive ? "Active" : "Inactive"}</Badge>

              <div className="flex gap-2 mt-2">
                <Button onClick={() => navigate(`/webhooks/${id}/edit`)}>Edit</Button>
                <Button className="bg-red-600 hover:bg-red-700" onClick={() => setConfirmOpen(true)} disabled={deleting}>{deleting ? "Deleting..." : "Delete"}</Button>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <ConfirmDialog open={confirmOpen} title="Delete webhook" description="Are you sure you want to delete this webhook? This action cannot be undone." onConfirm={handleDelete} onCancel={() => setConfirmOpen(false)} />
    </div>
  );
}
