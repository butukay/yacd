import * as React from 'react';
import { useTranslation } from 'react-i18next';

import type { ConnectionColumn } from '~/modules/connections/utils';

const MAX_WIDTH = 4096;

function minWidth(column: ConnectionColumn) {
  if (column.id === 'destinationPort') return 36;
  return column.filterValues ? 56 : 44;
}

export function clampColumnWidth(column: ConnectionColumn, width: number) {
  return Math.max(minWidth(column), Math.min(MAX_WIDTH, Math.round(width)));
}

export type ColumnPreview = { id: string; width: number };

type Props = {
  column: ConnectionColumn;
  width: number;
  gap: number;
  onPreview: (preview: ColumnPreview | null) => void;
  onChange: (id: string, width?: number) => void;
};

export function ColumnResizeHandle({ column, width, gap, onPreview, onChange }: Props) {
  const { t } = useTranslation();
  const drag = React.useRef<{ pointerId: number; x: number; width: number } | null>(null);

  function cancel() {
    drag.current = null;
    onPreview(null);
  }

  function update(event: React.PointerEvent, commit: boolean) {
    const start = drag.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const next = clampColumnWidth(column, start.width + event.clientX - start.x);
    if (commit) {
      cancel();
      if (next !== Math.round(start.width)) onChange(column.id, next);
    } else {
      onPreview({ id: column.id, width: next });
    }
  }

  return (
    <span
      role="separator"
      aria-orientation="vertical"
      aria-label={t('resize_column', { column: t(column.labelKey) })}
      aria-valuemin={minWidth(column)}
      aria-valuemax={MAX_WIDTH}
      aria-valuenow={Math.round(width)}
      title={t('resize_column_hint')}
      tabIndex={0}
      className="yacd-column-resize"
      style={{ right: -gap / 2 }}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0 || drag.current) return;
        event.preventDefault();
        event.currentTarget.focus({ preventScroll: true });
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { pointerId: event.pointerId, x: event.clientX, width };
      }}
      onPointerMove={(event) => update(event, false)}
      onPointerUp={(event) => update(event, true)}
      onLostPointerCapture={(event) => {
        if (drag.current?.pointerId === event.pointerId) cancel();
      }}
      onDoubleClick={() => onChange(column.id)}
      onKeyDown={(event) => {
        if (drag.current) {
          if (event.key === 'Escape') {
            event.currentTarget.releasePointerCapture(drag.current.pointerId);
            cancel();
          }
          return;
        }
        if (event.key === 'Enter' || event.key === 'Home') {
          event.preventDefault();
          onChange(column.id);
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          const step = event.shiftKey ? 24 : 8;
          onChange(
            column.id,
            clampColumnWidth(column, width + (event.key === 'ArrowLeft' ? -step : step)),
          );
        }
      }}
    />
  );
}
