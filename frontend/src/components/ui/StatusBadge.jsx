import Badge from "./Badge";

export default function StatusBadge({ status }) {
  const map = {
    SUCCESS: "success",
    PENDING: "warning",
    FAILED: "danger",
    DLQ: "purple",
    ACTIVE: "success",
    INACTIVE: "neutral",
  };

  return <Badge variant={map[status] || "neutral"}>{status}</Badge>;
}
