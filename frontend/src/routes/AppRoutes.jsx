import { Navigate, Route, Routes } from "react-router-dom";

import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";
import CreateWebhook from "../pages/CreateWebhook";
import ProtectedRoute from "./ProtectedRoute";
import EditWebhook from "../pages/EditWebhook";
import WebhookDetails from "../pages/webhookDetails";
import WebhooksPage from "../pages/WebhooksPage";
import EventsPage from "../pages/EventsPage";
import FailedDeliveriesPage from "../pages/FailedDeliveriesPage";
import SettingsPage from "../pages/SettingsPage";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/webhooks" element={<WebhooksPage />} />
        <Route path="/webhooks/create" element={<CreateWebhook />} />
        <Route path="/webhooks/:id/edit" element={<EditWebhook />} />
        <Route path="/webhooks/:id" element={<WebhookDetails />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/failed-deliveries" element={<FailedDeliveriesPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Login />} />
    </Routes>
  );
}

export default AppRoutes;