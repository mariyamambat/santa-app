import { fetchActiveDeals } from '@/lib/santaApi';
import { BuyerHomeFeed } from '@/components/buyer/BuyerHomeFeed';

export const dynamic = 'force-dynamic';

export default async function BuyerHomePage() {
  const drops = await fetchActiveDeals();
  return <BuyerHomeFeed drops={drops} />;
}
