import { HomeCard } from "./Atlas";
import { config, sites } from "./product";

export default function HomeAtlas() {
  const featured = sites.find((site) => site.id === config.featured);
  if (!featured) return null;
  return (
    <HomeCard
      config={config}
      sites={[featured]}
      href={`/demo?pin=${featured.id}&view=3d`}
    />
  );
}
