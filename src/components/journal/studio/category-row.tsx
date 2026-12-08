"use client";

import { useState } from "react";

import { Td } from "@/components/admin/admin-page";
import { Button } from "@/components/ui/button";
import {
  CategoryForm,
  DeleteCategoryButton,
} from "@/components/journal/studio/forms";
import type { JournalCategoryRow } from "@/types/database";

export function CategoryRow({ category }: { category: JournalCategoryRow }) {
  const [editing, setEditing] = useState(false);

  return (
    <>
      <tr>
        <Td className="font-medium">{category.name}</Td>
        <Td>
          <span className="font-mono">{category.slug}</span>
        </Td>
        <Td>
          {category.description || (
            <span className="text-[var(--color-text-muted)]">
              No description
            </span>
          )}
        </Td>
        <Td>{category.sort_order}</Td>
        <Td>
          <div className="flex flex-wrap items-center gap-[var(--space-s)]">
            <Button
              type="button"
              variant="text"
              aria-label={`${editing ? "Cancel editing" : "Edit"} ${category.name}`}
              aria-expanded={editing}
              onClick={() => setEditing((current) => !current)}
            >
              {editing ? "Cancel" : "Edit"}
            </Button>
            <DeleteCategoryButton id={category.id} name={category.name} />
          </div>
        </Td>
      </tr>
      {editing && (
        <tr>
          <td
            colSpan={5}
            className="border-b border-[var(--color-border)] bg-[var(--color-surface)] p-[var(--space-m)]"
          >
            <div className="max-w-[48rem]">
              <CategoryForm category={category} />
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
