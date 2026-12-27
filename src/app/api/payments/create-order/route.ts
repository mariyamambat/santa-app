import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { createClient } from '@supabase/supabase-js';

function getServerSupabase(authHeader?: string | null) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    '';

  if (!url || !key) return null;

  return createClient(url, key, {
    global: authHeader ? { headers: { Authorization: authHeader } } : undefined,
  });
}

export async function POST(request: Request) {
  try {
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        {
          error:
            'Razorpay keys missing. Add NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.local.',
        },
        { status: 500 },
      );
    }

    const supabase = getServerSupabase(request.headers.get('authorization'));
    if (!supabase) {
      return NextResponse.json(
        { error: 'Supabase is not configured.' },
        { status: 500 },
      );
    }

    const body = (await request.json()) as {
      dealId?: string;
      quantity?: number;
      buyerId?: string;
    };

    const dealId = body.dealId?.trim();
    const quantity = Math.max(1, Math.floor(Number(body.quantity) || 1));

    if (!dealId) {
      return NextResponse.json(
        { error: 'dealId is required.' },
        { status: 400 },
      );
    }

    // Read authoritative deal price and stock from Supabase on the server
    const { data: deal, error: dealError } = await supabase
      .from('deals')
      .select('id, shop_id, title, flash_price, quantity_left, is_active')
      .eq('id', dealId)
      .single();

    if (dealError || !deal) {
      return NextResponse.json(
        { error: 'Deal not found in Supabase.' },
        { status: 404 },
      );
    }

    if (!deal.is_active || deal.quantity_left < quantity) {
      return NextResponse.json(
        { error: 'Not enough stock remaining for this Flash Drop.' },
        { status: 409 },
      );
    }

    const totalInr = Number(deal.flash_price) * quantity;
    const amountPaise = totalInr * 100;

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const rzpOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: `santa_${deal.id.slice(0, 8)}_${Date.now()}`,
      notes: {
        dealId: deal.id,
        shopId: deal.shop_id,
        quantity: String(quantity),
      },
    });

    const pickupPin = String(Math.floor(1000 + Math.random() * 9000));

    const { data: dbOrder, error: orderError } = await supabase
      .from('orders')
      .insert({
        deal_id: deal.id,
        shop_id: deal.shop_id,
        ...(body.buyerId ? { buyer_id: body.buyerId } : {}),
        quantity,
        total_price: totalInr,
        pickup_pin: pickupPin,
        status: 'pending',
        razorpay_order_id: rzpOrder.id,
      })
      .select('id')
      .single();

    if (orderError || !dbOrder) {
      return NextResponse.json(
        { error: orderError?.message ?? 'Failed to save pending order.' },
        { status: 500 },
      );
    }

    return NextResponse.json({
      orderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      dbOrderId: dbOrder.id,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to create Razorpay order.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
