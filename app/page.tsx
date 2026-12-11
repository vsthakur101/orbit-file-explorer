import os from "node:os";
import { Shell } from "@/components/layout/Shell";

export default function Home() {
  return (
    <main className="flex-1 h-screen">
      <Shell initialPath={os.homedir()} />
    </main>
  );
}
