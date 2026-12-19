import type { Metadata } from "next";
import { CertificateView } from "@/components/CertificateView";

export const metadata: Metadata = { title: "Sertifikat · SeduhSetara" };

export default function CertificatePage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="no-print text-3xl font-bold">
        <span aria-hidden="true">🎓 </span>Sertifikat
      </h1>
      <CertificateView />
    </div>
  );
}
