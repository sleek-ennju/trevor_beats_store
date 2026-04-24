import Image from "next/image";
import { MessageCircle, Plus } from "lucide-react";
import { cn } from "@/lib/utils/utils";
import type { Comment } from "@/types/comment";

type CommentsCardProps = {
  comments: Comment[];
  onAddComment?: () => void;
  className?: string;
};

export function CommentsCard({
  comments,
  onAddComment,
  className,
}: CommentsCardProps) {
  const hasComments = comments.length > 0;

  return (
    <section
      className={cn(
        "overflow-hidden rounded-(--radius-4) border border-border bg-card/80",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-border bg-card px-5 py-4">
        <h2 className="font-heading text-2xl font-semibold text-foreground">
          Comments
        </h2>

        <button
          type="button"
          onClick={onAddComment}
          aria-label="Add comment"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white transition-all duration-200 hover:bg-primary-hover active:scale-95"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>

      <div className="px-5 py-5">
        {hasComments ? (
          <div className="max-h-112 space-y-5 overflow-y-auto pr-1">
            {comments.map((comment) => (
              <article
                key={comment.id}
                className="flex items-start gap-4 rounded-(--radius-3) border border-border/70 bg-background/40 p-4"
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
                  <Image
                    src={comment.avatar}
                    alt={`${comment.name} avatar`}
                    fill
                    className="object-cover"
                    sizes="48px"
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-foreground">
                      {comment.name}
                    </h3>

                    <span className="text-xs text-muted-foreground">•</span>

                    <span className="text-xs text-muted-foreground">
                      {comment.createdAtLabel}
                    </span>
                  </div>

                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {comment.message}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="flex min-h-44 flex-col items-center justify-center text-center">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full border border-border bg-background">
              <MessageCircle className="h-5 w-5 text-muted-foreground" />
            </div>

            <h3 className="text-base font-semibold text-foreground">
              No comments yet
            </h3>

            <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
              This beat does not have any comments yet. Be the first to share
              your thoughts.
            </p>

            <button
              type="button"
              onClick={onAddComment}
              className="mt-5 rounded-lg border border-primary px-4 py-2 text-sm font-medium text-primary transition-all duration-200 hover:bg-primary/10 active:scale-95"
            >
              Add Comment
            </button>
          </div>
        )}
      </div>
    </section>
  );
}