import Button from "./Button";

export default function ConfirmDialog({ open, title, description, onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1d1d1f]/35 px-4 backdrop-blur-[2px]">
      <div className="w-full max-w-md rounded-[28px] border border-[#e5e5ea] bg-white p-6 shadow-[0_24px_80px_rgba(0,0,0,0.16)]">
        <h3 className="text-xl font-semibold text-[#1d1d1f]">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-[#6e6e73]">{description}</p>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onCancel} className="w-full sm:w-auto">
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} className="w-full sm:w-auto">
            Delete webhook
          </Button>
        </div>
      </div>
    </div>
  );
}
