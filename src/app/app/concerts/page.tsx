import { MyConcertsView } from "@/components/MyConcertsView";
import { IconList, PageHeader } from "@/components/concert-ui";

export default function MyConcertsPage() {
  return (
    <>
      <PageHeader
        title="My Concerts"
        description="Every show you've logged, with costs, fun scores, and takeaways."
        icon={<IconList className="h-6 w-6" />}
      />
      <MyConcertsView />
    </>
  );
}
