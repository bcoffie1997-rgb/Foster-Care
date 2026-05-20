import { ChildDetail } from "./detail";

export default async function ChildDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ChildDetail id={id} />;
}
