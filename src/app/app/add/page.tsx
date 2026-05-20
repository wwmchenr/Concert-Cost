import { ConcertForm } from "@/components/ConcertForm";
import { IconTicket, PageHeader } from "@/components/concert-ui";

export default function AddConcertPage() {
  return (
    <>
      <PageHeader
        title="Add Concert"
        description="Log the details and costs from a show you attended — we'll calculate the rest."
        icon={<IconTicket className="h-6 w-6" />}
      />
      <ConcertForm />
    </>
  );
}
