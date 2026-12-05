import { MessageSquare } from "lucide-react";

export default function AdminComplaintsPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="rounded-xl border bg-white p-12 shadow-sm text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-50">
          <MessageSquare className="h-7 w-7 text-amber-500" />
        </div>
        <p className="font-semibold text-foreground">No complaints yet</p>
        <p className="mt-2 text-sm text-muted-foreground max-w-sm mx-auto">
          Once you add a contact or feedback form to the website, submissions will appear here.
        </p>
      </div>
    </div>
  );
}
