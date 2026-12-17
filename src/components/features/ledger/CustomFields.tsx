import { Input } from "@/components/ui/Input";
import { columnType } from "@/domain/ledger/ColumnType";
import type { LedgerColumn } from "@/domain/ledger/LedgerColumn";

type CustomFieldsProps = {
  columns: LedgerColumn[];
  saved?: Record<string, string>;
};

/** One input per extra sheet column, named "custom:<column id>". */
export function CustomFields({ columns, saved = {} }: CustomFieldsProps) {
  return columns.map((column) => {
    const name = `custom:${column.id}`;
    const mode = columnType(column.type).inputMode;
    return (
      <Input
        key={column.id}
        label={`${column.name} (optional)`}
        name={name}
        type={mode === "date" ? "date" : "text"}
        inputMode={mode === "decimal" ? "decimal" : undefined}
        defaultValue={saved[name]}
        autoComplete="off"
      />
    );
  });
}
