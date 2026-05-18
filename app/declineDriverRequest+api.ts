import { ref, update } from 'firebase/database';
import { database } from '@/config/firebase';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { orderId, driverId } = body;

    if (!orderId || !driverId) {
      return new Response(
        JSON.stringify({ error: 'Missing orderId or driverId' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Update the trip request status to 'rejected' in RTDB
    const tripRef = ref(database, `driver_trip_requests/${driverId}/${orderId}`);
    await update(tripRef, {
      status: 'rejected',
      rejectedAt: Date.now(),
    });

    return new Response(
      JSON.stringify({ success: true, status: 'rejected' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('[API] Error declining request:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to decline request' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
