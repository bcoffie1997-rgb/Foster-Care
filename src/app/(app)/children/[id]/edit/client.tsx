"use client";

import { notFound } from "next/navigation";
import { ChildForm } from "@/components/app/child-form";
import { PageHeader } from "@/components/app/page-header";
import { useStore } from "@/lib/mock/provider";

export function EditChildClient({ id }: { id: string }) {
  const { children } = useStore();
  const child = children.find((c) => c.id === id);
  if (!child) return notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        backHref={`/children/${id}`}
        backLabel={child.first_name}
        title={`Edit ${child.first_name}`}
      />
      <ChildForm child={child} />
    </div>
  );
}
