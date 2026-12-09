import { Suspense } from "react";
import { AtelierShowcase } from "@/components/shell/AtelierShowcase";

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F4F3EF] text-[#111111] font-mono text-xs uppercase tracking-widest">
          Loading ATELIER // 05...
        </div>
      }
    >
      <AtelierShowcase />
    </Suspense>
  );
}
