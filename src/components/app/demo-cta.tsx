"use client";

import { useRouter } from "next/navigation";
import { useStore } from "@/lib/mock/provider";
import { Button } from "@/components/ui/button";

export function DemoCtaButton({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const router = useRouter();
  const { reset } = useStore();

  function handleClick() {
    // Make sure the demo seed is loaded regardless of prior state.
    reset();
    router.push("/today");
  }

  return (
    <Button
      size="lg"
      variant="outline"
      onClick={handleClick}
      className={className}
    >
      {children}
    </Button>
  );
}
