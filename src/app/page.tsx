import { getStorefrontData } from "@/lib/storefront";
import { StorefrontClient } from "@/components/StorefrontClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getStorefrontData();
  return <StorefrontClient data={data} />;
}
