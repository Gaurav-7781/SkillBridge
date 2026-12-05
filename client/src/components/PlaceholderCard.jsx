/**
 * Restrained editorial placeholder section for upcoming-phase modules.
 */
export default function PlaceholderCard({ title, description, phase, icon: Icon }) {
  return (
    <div className="rounded-lg border border-[#E7E5E0] bg-white p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          {Icon && (
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#E7E5E0] bg-[#FAF9F6] text-[#4B5563]">
              <Icon className="h-4 w-4" strokeWidth={1.75} />
            </div>
          )}
          <div>
            <h3 className="text-sm font-semibold text-[#111827]">{title}</h3>
            {description && (
              <p className="mt-1 text-[13px] leading-relaxed text-[#6B7280]">{description}</p>
            )}
          </div>
        </div>
        {phase && (
          <span className="inline-flex shrink-0 items-center rounded border border-[#E7E5E0] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#4B5563]">
            {phase}
          </span>
        )}
      </div>
      <div className="mt-5 flex min-h-24 items-center justify-center rounded-md border border-dashed border-[#E2DFD9] bg-[#FAF9F6]/70 px-4 py-5 text-center">
        <p className="text-xs text-[#9CA3AF]">
          Module structure ready — data and interactive logic will be connected in {phase || 'a later phase'}.
        </p>
      </div>
    </div>
  );
}
