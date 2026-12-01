import { KiosShell } from "@/components/kios/kios-shell";

export default function KiosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <KiosShell>{children}</KiosShell>;
}
