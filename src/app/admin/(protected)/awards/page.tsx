import { listAwards } from "./actions";
import AwardsEditor from "./AwardsEditor";

export default async function AwardsPage() {
  return <AwardsEditor awards={await listAwards()} />;
}
