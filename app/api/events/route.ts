import { connection } from "next/server";
import { startVolumesWatcher } from "@/lib/watcher/volumes";
import { getBus, type OrbitEvent } from "@/lib/watcher/bus";

export async function GET(request: Request) {
  await connection();
  await startVolumesWatcher();

  const encoder = new TextEncoder();
  const bus = getBus();

  const stream = new ReadableStream({
    start(controller) {
      const send = (event: OrbitEvent) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      // Flush immediately so the client (and any intermediate buffering
      // proxy, including Next's dev server) sees headers + first bytes
      // right away instead of waiting for the first real event.
      controller.enqueue(encoder.encode(`: connected\n\n`));

      // Keep the connection from being closed as idle by intermediate proxies.
      const heartbeat = setInterval(() => {
        controller.enqueue(encoder.encode(`: ping\n\n`));
      }, 15000);

      bus.on("event", send);

      request.signal.addEventListener("abort", () => {
        clearInterval(heartbeat);
        bus.off("event", send);
        try {
          controller.close();
        } catch {
          // already closed
        }
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
