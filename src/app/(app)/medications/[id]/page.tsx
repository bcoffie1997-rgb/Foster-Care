import { MedicationDetail } from "./detail";

export default async function MedicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MedicationDetail id={id} />;
}
