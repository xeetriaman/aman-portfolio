"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

// Wide enough to stay sharp when pinched on a phone.
const RENDER_WIDTH = 1640;

/** Shows a one-page PDF inside the site, so the home-screen app always has a way back. */
export function ResumeViewer({ src, title, backHref }: { src: string; title: string; backHref: string }) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [file, setFile] = React.useState<File>();
  const [status, setStatus] = React.useState<"loading" | "ready" | "failed">("loading");

  React.useEffect(() => {
    let cancelled = false;
    async function render() {
      const [pdfjs, response] = await Promise.all([import("pdfjs-dist/legacy/build/pdf.mjs"), fetch(src)]);
      if (!response.ok) throw new Error(`${src} returned ${response.status}`);
      const blob = await response.blob();
      if (cancelled) return;
      setFile(new File([blob], src.slice(1), { type: "application/pdf" }));

      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
      const pdf = await pdfjs.getDocument({ data: await blob.arrayBuffer() }).promise;
      const page = await pdf.getPage(1);
      if (cancelled || !canvas.current) return;
      const viewport = page.getViewport({ scale: RENDER_WIDTH / page.getViewport({ scale: 1 }).width });
      canvas.current.width = viewport.width;
      canvas.current.height = viewport.height;
      await page.render({ canvas: canvas.current, viewport }).promise;
      if (!cancelled) setStatus("ready");
    }
    render().catch(() => !cancelled && setStatus("failed"));
    return () => {
      cancelled = true;
    };
  }, [src]);

  // An iPhone home-screen app opens a download full screen with no way back, so it gets the share sheet (Save to Files) instead.
  function download(event: React.MouseEvent) {
    const isIosApp = "standalone" in navigator && navigator.standalone === true;
    if (!isIosApp || !file || !navigator.canShare?.({ files: [file] })) return;
    event.preventDefault();
    navigator.share({ files: [file] }).catch(() => {}); // Closing the share sheet rejects.
  }

  return (
    <main className="container max-w-4xl py-6 sm:py-10">
      <div className="flex items-center justify-between gap-3">
        <Button asChild variant="outline">
          <Link href={backHref}>
            <ArrowLeft /> Back
          </Link>
        </Button>
        <Button asChild>
          <a href={src} download onClick={download}>
            <Download /> Download PDF
          </a>
        </Button>
      </div>
      <h1 className="sr-only">{title}</h1>
      {status === "failed" ? (
        <p className="mt-8 text-muted-foreground">The preview could not load. You can still download the PDF.</p>
      ) : (
        <canvas ref={canvas} role="img" aria-label={title} aria-busy={status === "loading"} className="mt-6 aspect-[210/297] w-full border bg-white" />
      )}
    </main>
  );
}
