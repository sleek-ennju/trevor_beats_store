import { Search } from "lucide-react";

type NoResultsProps = {
  onClear: () => void;
};

export function NoResults({ onClear }: NoResultsProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full border border-border">
        <Search className="h-7 w-7 text-foreground" />
      </div>

      <h2 className="text-xl font-semibold text-foreground">
        No Results
      </h2>

      <p className="mt-3 max-w-md text-sm text-muted-foreground">
        Please try searching for something else or try removing some filters to see more results.
      </p>

      <button
        type="button"
        onClick={onClear}
        className="mt-6 rounded-lg bg-primary px-5 py-2 font-medium text-white transition-colors hover:bg-primary-hover"
      >
        Clear filters
      </button>
    </div>
  );
}