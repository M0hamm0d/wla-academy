"use client";

import { ActionButton } from "@/components/journal/studio/action-button";
import { archiveAction, deleteArticleAction } from "@/features/journal/actions";

export function ArticleListActions({
  articleId,
  title,
  archived,
  everPublished,
}: {
  articleId: string;
  title: string;
  archived: boolean;
  everPublished: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-[var(--space-xl)]">
      <button className="text-[length:var(--text-small)] text-[var(--color-text-muted)] underline cursor-pointer]" onClick={() => {
        const url = new URL(window.location.href);
        url.pathname = `/editorial/articles/${articleId}`;
        window.location.href = url.toString();
      }}>Edit</button>
      <ActionButton
        action={archiveAction}
        fields={{ articleId, archive: archived ? 0 : 1 }}
        label={archived ? "Restore" : "Archive"}
        ariaLabel={
          archived ? `Restore ${title} from the archive` : `Archive ${title}`
        }
        confirm={
          archived
            ? undefined
            : {
                title: "Archive this article?",
                body: (
                  <p>
                    Archive “{title}”? It will disappear from the public
                    Journal, any schedule will be cancelled, and it will be
                    locked until restored. Nothing is deleted.
                  </p>
                ),
                confirmLabel: "Archive",
                destructive: true,
              }
        }
      />
      {!archived && !everPublished && (
        <ActionButton
          action={deleteArticleAction}
          fields={{ articleId }}
          label="Delete draft"
          ariaLabel={`Delete draft ${title}`}
          variant="text"
          confirm={{
            title: "Delete this draft for good?",
            body: (
              <p>
                Delete “{title}” and remove every version and comment? The
                record that it was deleted is kept. This can&rsquo;t be undone.
              </p>
            ),
            confirmLabel: "Delete",
            destructive: true,
          }}
        />
      )}
    </div>
  );
}
