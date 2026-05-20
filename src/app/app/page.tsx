import { DashboardView } from "@/components/DashboardView";
import { IconChart, PageHeader } from "@/components/concert-ui";

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Your spending, fun scores, and patterns at a glance."
        icon={<IconChart className="h-6 w-6" />}
      />
      <DashboardView />
    </>
  );
}
