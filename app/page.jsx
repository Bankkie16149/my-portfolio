import { getPortfolioData } from "@/utils/portfolio/getPortfolioData";
import PortfolioClient from "@/app/components/PortfolioClient";

export const dynamic = "force-dynamic";

export default async function Home() {
  const data = await getPortfolioData();
  return <PortfolioClient data={data} />;
}
