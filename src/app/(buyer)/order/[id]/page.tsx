import { PickupPassView } from '@/components/buyer/PickupPassView';

interface OrderPassPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderPassPage({ params }: OrderPassPageProps) {
  const { id } = await params;
  return <PickupPassView orderId={id} />;
}
