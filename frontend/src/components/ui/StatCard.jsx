import Card from "./Card";

export default function StatCard({ label, value, detail, tone = "neutral" }) {
  const tones = {
    neutral: "border-[#e5e5ea] bg-white",
    success: "border-[#cfe9d6] bg-[#f4fbf5]",
    warning: "border-[#f4d68a] bg-[#fffaf0]",
    danger: "border-[#efc7c7] bg-[#fff4f4]",
    purple: "border-[#ddd0ff] bg-[#f7f3ff]",
  };

  return (
    <Card className={`p-5 ${tones[tone] || tones.neutral}`}>
      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#6e6e73]">{label}</p>
      <div className="mt-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-3xl font-semibold tracking-[-0.06em] text-[#1d1d1f]">{value}</p>
        </div>
      </div>
      {detail && <p className="mt-2 text-xs text-[#6e6e73]">{detail}</p>}
    </Card>
  );
}
