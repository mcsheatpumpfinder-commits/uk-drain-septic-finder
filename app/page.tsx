import { AreaIndex } from "@/components/HomeSections";
import { DirectoryBrowser } from "@/components/DirectoryBrowser";
import { getDirectory } from "@/lib/companies";

export default function HomePage() {
  const directory = getDirectory();

  return (
    <>
      <DirectoryBrowser companies={directory.companies} stats={directory.stats} />
      <AreaIndex groups={directory.groups} otherAreas={directory.otherAreas} />
    </>
  );
}
