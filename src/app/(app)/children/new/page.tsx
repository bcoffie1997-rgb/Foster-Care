import { ChildForm } from "@/components/app/child-form";
import { PageHeader } from "@/components/app/page-header";

export default function NewChildPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        backHref="/children"
        backLabel="Children"
        title="Add a child"
        subtitle="Add a child profile to start tracking meds, logs, and reports."
      />
      <ChildForm />
    </div>
  );
}
