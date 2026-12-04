import { cn } from "./utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-accent animate-pulse rounded-md", className)}
      {...props}
    />
  );
}

function LoadingSkeleton({ label }: { label: string }) {
  return (
    <div role="status" className="space-y-3 p-4">
      <span className="sr-only">{label}</span>
      {["w-2/3", "w-full", "w-4/5"].map(width => (
        <Skeleton key={width} aria-hidden="true" className={cn("h-4 motion-reduce:animate-none", width)} />
      ))}
    </div>
  );
}

export { Skeleton, LoadingSkeleton };
