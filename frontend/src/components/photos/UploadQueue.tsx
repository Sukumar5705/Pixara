import React from "react";
import { X, RotateCcw, CheckCircle2, AlertCircle, Image } from "lucide-react";
import type { UploadItem } from "../../types/photo";

interface UploadQueueProps {
  items: UploadItem[];
  onRetry: (item: UploadItem) => void;
  onRemove: (id: string) => void;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const formatBytes = (bytes: number): string => {
  if (bytes === 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const statusLabel: Record<UploadItem["status"], string> = {
  pending: "Waiting",
  uploading: "Uploading",
  complete: "Complete",
  failed: "Failed",
};

const statusColor: Record<UploadItem["status"], string> = {
  pending: "text-ink-muted",
  uploading: "text-primary",
  complete: "text-success",
  failed: "text-danger",
};

// ── Row ───────────────────────────────────────────────────────────────────────

const UploadRow: React.FC<{
  item: UploadItem;
  onRetry: (item: UploadItem) => void;
  onRemove: (id: string) => void;
}> = ({ item, onRetry, onRemove }) => {
  return (
    <div className="flex items-center gap-3 rounded-sm border border-line bg-surface p-2.5">
      {/* Thumbnail */}
      <div className="shrink-0 h-[40px] w-[40px] rounded-sm overflow-hidden bg-line flex items-center justify-center">
        {item.thumbnail ? (
          <img
            src={item.thumbnail}
            alt={item.file.name}
            className="h-full w-full object-cover"
            draggable={false}
          />
        ) : (
          <Image size={16} className="text-ink-muted" />
        )}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[12.5px] font-semibold text-ink leading-tight">
            {item.file.name}
          </p>
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Status icon */}
            {item.status === "complete" && (
              <CheckCircle2 size={14} className="text-success" />
            )}
            {item.status === "failed" && (
              <AlertCircle size={14} className="text-danger" />
            )}
            {/* Status text */}
            <span className={`text-[11px] font-semibold ${statusColor[item.status]}`}>
              {item.status === "uploading"
                ? `${item.progress}%`
                : statusLabel[item.status]}
            </span>
          </div>
        </div>

        {/* Size */}
        <p className="text-[10.5px] text-ink-muted mt-0.5">
          {formatBytes(item.file.size)}
        </p>

        {/* Progress bar */}
        {(item.status === "uploading" || item.status === "complete") && (
          <div className="mt-1.5 h-1 w-full rounded-full bg-line overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                item.status === "complete"
                  ? "bg-success"
                  : "bg-primary"
              }`}
              style={{ width: `${item.status === "complete" ? 100 : item.progress}%` }}
            />
          </div>
        )}

        {/* Error message */}
        {item.status === "failed" && item.error && (
          <p className="text-[10.5px] text-danger mt-0.5 truncate" title={item.error}>
            {item.error}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0">
        {item.status === "failed" && (
          <button
            onClick={() => onRetry(item)}
            aria-label="Retry upload"
            className="flex h-7 w-7 items-center justify-center rounded-sm text-primary hover:bg-primary-soft transition-colors"
          >
            <RotateCcw size={13} />
          </button>
        )}
        {(item.status === "complete" || item.status === "failed" || item.status === "pending") && (
          <button
            onClick={() => onRemove(item.id)}
            aria-label="Remove from queue"
            className="flex h-7 w-7 items-center justify-center rounded-sm text-ink-muted hover:bg-gridcell hover:text-ink-secondary transition-colors"
          >
            <X size={13} />
          </button>
        )}
      </div>
    </div>
  );
};

// ── Queue list ────────────────────────────────────────────────────────────────

export const UploadQueue: React.FC<UploadQueueProps> = ({
  items,
  onRetry,
  onRemove,
}) => {
  const total = items.length;
  const done = items.filter((i) => i.status === "complete").length;
  const failed = items.filter((i) => i.status === "failed").length;
  const active = items.filter((i) => i.status === "uploading").length;

  return (
    <div className="rounded-sm border border-line bg-canvas overflow-hidden">
      {/* Queue header */}
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-line bg-surface">
        <p className="text-[12.5px] font-semibold text-ink">
          Upload Queue
          {active > 0 && (
            <span className="ml-2 rounded-sm bg-primary-soft px-2 py-0.5 text-[10.5px] text-primary">
              {active} uploading
            </span>
          )}
        </p>
        <p className="text-[11.5px] text-ink-muted font-semibold">
          {done}/{total} done
          {failed > 0 && (
            <span className="ml-2 text-danger">{failed} failed</span>
          )}
        </p>
      </div>

      {/* Rows */}
      <div className="p-2.5 space-y-2 max-h-[260px] overflow-y-auto">
        {items.map((item) => (
          <UploadRow
            key={item.id}
            item={item}
            onRetry={onRetry}
            onRemove={onRemove}
          />
        ))}
      </div>
    </div>
  );
};
