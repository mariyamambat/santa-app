import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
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
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json(
        { error: 'RAZORPAY_KEY_SECRET is not configured.' },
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
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
      dbOrderId?: string;
    };

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      dbOrderId,
    } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: 'Missing Razorpay verification fields.' },
        { status: 400 },
      );
    }

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedSignature, 'utf8');
    const actualBuf = Buffer.from(razorpay_signature, 'utf8');

    const isValid =
      expectedBuf.length === actualBuf.length &&
      crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid Razorpay payment signature.' },
        { status: 400 },
      );
    }

    // Fetch the order so we know deal_id, quantity, and pickup_pin
    const orderQuery = dbOrderId
      ? supabase.from('orders').select('*').eq('id', dbOrderId).single()
      : supabase
          .from('orders')
          .select('*')
          .eq('razorpay_order_id', razorpay_order_id)
          .single();

    const { data: existingOrder, error: fetchError } = await orderQuery;

    if (fetchError || !existingOrder) {
      return NextResponse.json(
        { error: 'Matching order not found.' },
        { status: 404 },
      );
    }

    // Mark order as paid and store razorpay_payment_id
    const { error: updateError } = await supabase
      .from('orders')
      .update({
        status: 'paid',
        razorpay_payment_id,
      })
      .eq('id', existingOrder.id);

    if (updateError) {
      return NextResponse.json(
        { error: updateError.message },
        { status: 500 },
      );
    }

    // Decrement deal quantity_left once when transitioning from pending
    if (existingOrder.status === 'pending') {
      const { data: deal } = await supabase
        .from('deals')
        .select('quantity_left')
        .eq('id', existingOrder.deal_id)
        .single();

      if (deal) {
        const nextQtyLeft = Math.max(
          0,
          Number(deal.quantity_left) - Number(existingOrder.quantity),
        );
        await supabase
          .from('deals')
          .update({
            quantity_left: nextQtyLeft,
            is_active: nextQtyLeft > 0,
          })
          .eq('id', existingOrder.deal_id);
      }
    }

    return NextResponse.json({
      verified: true,
      dbOrderId: existingOrder.id,
      pickupPin: existingOrder.pickup_pin,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Payment verification failed.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
