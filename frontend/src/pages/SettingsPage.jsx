import { useAuth } from "../context/useAuth";
import AppShell from "../components/ui/AppShell";
import Card from "../components/ui/Card";

export default function SettingsPage() {
  const { user } = useAuth();
  const email = user?.email || "developer@safetynet.app";

  return (
    <AppShell active="settings">
      <div className="page-shell space-y-6">
        <div className="page-header">
          <div>
            <p className="page-header__eyebrow">Workspace</p>
            <h1 className="page-header__title">Settings</h1>
            <p className="page-header__subtitle">Manage your account, security, and default webhook behavior.</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#6c757d]">Account</p>
            <div className="mt-5 space-y-4">
              <div>
                <p className="text-sm text-[#6e6e73]">Email</p>
                <p className="mt-1 text-base font-medium">{email}</p>
              </div>
              <div>
                <p className="text-sm text-[#6e6e73]">Status</p>
                <p className="mt-1 text-base font-medium">Verified</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#6c757d]">Security</p>
            <div className="mt-5 space-y-4">
              <div>
                <p className="text-sm text-[#6e6e73]">Authentication</p>
                <p className="mt-1 text-base font-medium">JWT protected routes</p>
              </div>
              <div>
                <p className="text-sm text-[#6e6e73]">Delivery validation</p>
                <p className="mt-1 text-base font-medium">URL checks and SSRF protection</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#6c757d]">Webhook defaults</p>
            <div className="mt-5 space-y-4">
              <div>
                <p className="text-sm text-[#6e6e73]">Default method</p>
                <p className="mt-1 text-base font-medium">POST</p>
              </div>
              <div>
                <p className="text-sm text-[#6e6e73]">Retry policy</p>
                <p className="mt-1 text-base font-medium">Automatic retries with DLQ recovery</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#6c757d]">Notifications</p>
            <div className="mt-5 space-y-4">
              <div>
                <p className="text-sm text-[#6e6e73]">Delivery alerts</p>
                <p className="mt-1 text-base font-medium">Not configured</p>
              </div>
              <div>
                <p className="text-sm text-[#6e6e73]">Alerts route</p>
                <p className="mt-1 text-base font-medium">Available in future roadmap</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
