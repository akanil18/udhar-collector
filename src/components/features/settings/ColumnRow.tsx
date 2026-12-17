"use client";

import { useActionState } from "react";
import {
  changeColumn,
  renameColumn,
} from "@/app/(app)/settings/columns/actions";
import { FormError } from "@/components/features/auth/FormError";
import { columnType } from "@/domain/ledger/ColumnType";
import type { LedgerColumn } from "@/domain/ledger/LedgerColumn";

type ColumnRowProps = { column: LedgerColumn; first: boolean; last: boolean };

const small =
  "min-h-10 rounded-lg border-2 border-mist px-3 text-sm font-semibold hover:bg-mist-soft disabled:opacity-40";

export function ColumnRow({ column, first, last }: ColumnRowProps) {
  const [changeState, change, changing] = useActionState(changeColumn, {});
  const [renameState, rename, renaming] = useActionState(renameColumn, {});

  return (
    <li className="flex flex-col gap-3 px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>
          <span className="text-lg font-semibold">{column.name}</span>{" "}
          <span className="text-sm text-ink/70">
            {columnType(column.type).label}
            {column.hidden ? ", hidden" : ""}
          </span>
        </p>
        <form action={change} className="flex flex-wrap gap-2">
          <input type="hidden" name="id" value={column.id} />
          <button
            name="change"
            value="up"
            disabled={first || changing}
            className={small}
            aria-label={`Move ${column.name} left`}
          >
            Move left
          </button>
          <button
            name="change"
            value="down"
            disabled={last || changing}
            className={small}
            aria-label={`Move ${column.name} right`}
          >
            Move right
          </button>
          <button
            name="change"
            value={column.hidden ? "show" : "hide"}
            disabled={changing}
            className={small}
            aria-label={`${column.hidden ? "Show" : "Hide"} ${column.name}`}
          >
            {column.hidden ? "Show" : "Hide"}
          </button>
        </form>
      </div>
      <FormError message={changeState.error ?? renameState.error} />
      <details>
        <summary className="cursor-pointer text-sm font-semibold text-brand-dark">
          Rename
        </summary>
        <form action={rename} className="mt-2 flex flex-wrap items-end gap-2">
          <input type="hidden" name="id" value={column.id} />
          <label className="flex flex-col gap-1 text-sm font-semibold">
            New name for {column.name}
            <input
              name="name"
              defaultValue={column.name}
              maxLength={30}
              required
              className="min-h-10 rounded-lg border-2 border-mist px-3 font-normal"
            />
          </label>
          <button type="submit" disabled={renaming} className={small}>
            Save name
          </button>
        </form>
      </details>
    </li>
  );
}
