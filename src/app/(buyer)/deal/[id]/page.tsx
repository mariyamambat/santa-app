import { notFound } from 'next/navigation';
import { fetchDealById } from '@/lib/santaApi';
import { DealDetailCheckout } from '@/components/buyer/DealDetailCheckout';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

interface DealPageProps {
  params: Promise<{ id: string }>;
}

export default async function DealDetailPage({ params }: DealPageProps) {
  const { id } = await params;
  const drop = await fetchDealById(id);

  if (!drop) {
    notFound();
  }

  return <DealDetailCheckout drop={drop} />;
}
