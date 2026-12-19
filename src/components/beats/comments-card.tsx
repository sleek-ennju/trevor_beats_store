"use client";

import Image from "@/components/ui/smart-image";
import { Loader2, MessageCircle, Plus, Send } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils/utils";
import type { BeatComment } from "@/lib/api/comments-api";

type CommentsCardProps = {
  comments: BeatComment[];
  loading: boolean;
  comment: string;
  submitting: boolean;
  isAuthenticated: boolean;
  hasMore: boolean;
  onCommentChange: (value: string) => void;
  onSubmitComment: () => void;
  onLoadMore: () => void;
  className?: string;
};

export function CommentsCard({
  comments,
  loading,
  comment,
  submitting,
  isAuthenticated,
  hasMore,
  onCommentChange,
  onSubmitComment,
  onLoadMore,
  className,
}: CommentsCardProps) {
  const t = useTranslations("CommentsCard");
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
          {t("title")}
        </h2>

        <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
          <MessageCircle className="h-5 w-5" />
        </div>
      </div>

      <div className="space-y-5 px-5 py-5">
        <div className="rounded-(--radius-3) border border-border/70 bg-background/40 p-4">
          <label
            htmlFor="beat-comment"
            className="mb-2 block text-sm font-medium text-foreground"
          >
            {t("leaveComment")}
          </label>

          <textarea
            id="beat-comment"
            value={comment}
            onChange={(event) => onCommentChange(event.target.value)}
            disabled={!isAuthenticated || submitting}
            placeholder={
              isAuthenticated
                ? t("commentPlaceholder")
                : t("signInPlaceholder")
            }
            rows={4}
            className={cn(
              "w-full resize-none rounded-xl border border-border bg-card px-3 py-3 text-sm text-foreground",
              "outline-none transition-colors placeholder:text-muted-foreground",
              "focus:border-primary/60 focus:ring-2 focus:ring-primary/20",
              (!isAuthenticated || submitting) &&
                "cursor-not-allowed opacity-70"
            )}
          />

          <button
            type="button"
            onClick={onSubmitComment}
            disabled={submitting}
            className={cn(
              "mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white",
              "transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-70"
            )}
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t("posting")}
              </>
            ) : isAuthenticated ? (
              <>
                <Send className="h-4 w-4" />
                {t("postComment")}
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                {t("signInToComment")}
              </>
            )}
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-44 flex-col items-center justify-center text-center">
            <Loader2 className="mb-4 h-6 w-6 animate-spin text-primary" />

            <p className="text-sm text-muted-foreground">
              {t("loading")}
            </p>
          </div>
        ) : hasComments ? (
          <>
            <div className="max-h-112 space-y-5 overflow-y-auto pr-1">
              {comments.map((commentItem) => (
                <article
                  key={commentItem.uuid}
                  className="flex items-start gap-4 rounded-(--radius-3) border border-border/70 bg-background/40 p-4"
                >
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-muted">
                    <Image
                      src={commentItem.user.avatar}
                      alt={t("avatarAlt", { name: commentItem.user.name })}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-foreground">
                        {commentItem.user.name}
                      </h3>

                      {commentItem.user.is_current_user && (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[0.65rem] font-medium text-primary">
                          {t("you")}
                        </span>
                      )}

                      <span className="text-xs text-muted-foreground">•</span>

                      <span className="text-xs text-muted-foreground">
                        {commentItem.time_ago}
                      </span>
                    </div>

                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {commentItem.comment}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            {hasMore && (
              <button
                type="button"
                onClick={onLoadMore}
                disabled={loading}
                className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-70"
              >
                {t("loadMore")}
              </button>
            )}
          </>
        ) : (
          <div className="flex min-h-44 flex-col items-center justify-center text-center">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full border border-border bg-background">
              <MessageCircle className="h-5 w-5 text-muted-foreground" />
            </div>

            <h3 className="text-base font-semibold text-foreground">
              {t("emptyTitle")}
            </h3>

            <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
              {t("emptyDescription")}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}