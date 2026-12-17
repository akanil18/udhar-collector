type StatTileProps = {
  label: string;
  value: string;
  detail?: string;
  tone?: "due" | "plain";
};

export function StatTile({
  label,
  value,
  detail,
  tone = "plain",
}: StatTileProps) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-mist bg-white p-5">
      <dt className="text-sm font-semibold text-ink/70">{label}</dt>
      <dd
        className={`text-3xl font-extrabold tabular-nums ${tone === "due" ? "text-due-text" : ""}`}
      >
        {value}
      </dd>
      {detail && <dd className="text-sm text-ink/70">{detail}</dd>}
    </div>
  );
}
