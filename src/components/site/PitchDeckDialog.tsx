import { ExternalLink, FileText, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";

export function PitchDeckDialog({
  open,
  onOpenChange,
  title,
  pitchDeck,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title?: string;
  pitchDeck?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay />
        <DialogContent className="max-h-[85vh] max-w-4xl overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-border px-5 py-3">
            <DialogTitle className="text-sm font-semibold">{title} — Pitch deck</DialogTitle>
            <button
              onClick={() => onOpenChange(false)}
              className="text-muted-foreground hover:text-foreground"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center justify-center bg-muted p-8">
            <div className="text-center">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-3 text-sm text-muted-foreground">
                Pitch deck preview would render here.
              </p>
              <p className="text-xs text-muted-foreground">
                In production, the PDF would be embedded via an iframe or PDF.js viewer.
              </p>
              {pitchDeck && (
                <a
                  href={pitchDeck}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Open in new tab
                </a>
              )}
            </div>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}
