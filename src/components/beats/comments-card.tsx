import Image from "next/image";
import { Plus } from "lucide-react";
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
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white transition-colors hover:bg-primary-hover"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>

      <div className="px-5 py-5">
        {hasComments ? (
          <div className="space-y-6">
            {comments.map((comment) => (
              <article key={comment.id} className="flex items-start gap-4">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full">
                  <Image
                    src={comment.avatar}
                    alt={`${comment.name} avatar`}
                    fill
                    className="object-cover"
                    sizes="56px"
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xl font-semibold text-foreground">
                      {comment.name}
                    </h3>
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-sm text-muted-foreground">
                      {comment.createdAtLabel}
                    </span>
                  </div>

                  <p className="mt-2 text-[1.125rem] leading-8 text-muted-foreground">
                    {comment.message}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="flex min-h-40 items-center justify-center text-center">
            <p className="max-w-xs text-sm text-muted-foreground">
              This beat does not have any comments yet
            </p>
          </div>
        )}
      </div>
    </section>
  );
}