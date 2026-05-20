import { EditChildClient } from "./client";

export default async function EditChildPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditChildClient id={id} />;
}
