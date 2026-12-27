import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

async function getServerSupabase(authHeader?: string | null) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    '';

  if (!url || (!serviceRoleKey && !anonKey)) return null;

  // Prefer server-side admin client when SUPABASE_SERVICE_ROLE_KEY is set
  // so RLS never blocks reading/updating orders after signature verification.
  if (serviceRoleKey) {
    return createClient(url, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  // Fallback: forward Authorization header or session access token from cookies
  let bearer = authHeader ?? '';
  if (!bearer) {
    const cookieStore = await cookies();
    const authCookie = cookieStore
      .getAll()
      .find((c) => c.name.endsWith('-auth-token'));
    if (authCookie?.value) {
      try {
        const parsed = JSON.parse(authCookie.value) as
          | { access_token?: string }
          | [string, ...string[]];
        const token = Array.isArray(parsed)
          ? parsed[0]
          : parsed.access_token;
        if (token) bearer = `Bearer ${token}`;
      } catch {
        // Ignore malformed cookie
      }
    }
  }

  return createClient(url, anonKey, {
    global: bearer ? { headers: { Authorization: bearer } } : undefined,
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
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

    const supabase = await getServerSupabase(
      request.headers.get('authorization'),
    );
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

    // Look up the pending order by dbOrderId or razorpay_order_id
    const orderQuery = dbOrderId
      ? supabase.from('orders').select('*').eq('id', dbOrderId).maybeSingle()
      : supabase
          .from('orders')
          .select('*')
          .eq('razorpay_order_id', razorpay_order_id)
          .maybeSingle();

    const { data: existingOrder, error: fetchError } = await orderQuery;

    if (fetchError || !existingOrder) {
      return NextResponse.json(
        {
          error:
            fetchError?.message ??
            'Matching order not found. Ensure SUPABASE_SERVICE_ROLE_KEY is set in .env.local if RLS restricts public.orders.',
        },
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
