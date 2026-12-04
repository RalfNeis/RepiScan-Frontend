import { Card, CardContent, CardHeader } from "./card";
import { cn } from "./utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-slate-200 animate-pulse motion-reduce:animate-none rounded-md", className)}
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

function BlankCard({ children, className }: React.PropsWithChildren<{ className?: string }>) {
  return (
    <Card className={className}>
      <CardHeader><Skeleton className="h-5 w-2/5" /></CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function BlankTableRows({ label, widths }: { label: string; widths: string[] }) {
  return Array.from({ length: 5 }, (_, row) => (
    <tr key={row}>
      {widths.map((width, column) => (
        <td key={column} className="px-6 py-4">
          {row === 0 && column === 0 && <span role="status" className="sr-only">{label}</span>}
          <Skeleton aria-hidden="true" className={cn("h-4 max-w-full", width)} />
        </td>
      ))}
    </tr>
  ));
}

export { Skeleton, LoadingSkeleton, BlankCard, BlankTableRows };
