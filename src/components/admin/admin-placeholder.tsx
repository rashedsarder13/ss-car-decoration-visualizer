import { Card } from "@/components/ui";

export default function AdminPlaceholderPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <Card>
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-sm text-[var(--color-ink-muted)]">{description}</p>
    </Card>
  );
}
