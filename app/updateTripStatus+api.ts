import { ref, update } from 'firebase/database';
import { database } from '@/config/firebase';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { orderId, driverId, status } = body;

    if (!orderId || !driverId || !status) {
      return new Response(
        JSON.stringify({ error: 'Missing orderId, driverId, or status' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Valid statuses for trip lifecycle
    const validStatuses = [
      'arrived',
      'started',
      'completed',
      'at_store',
      'picked_up',
      'delivered',
    ];

    if (!validStatuses.includes(status)) {
      return new Response(
        JSON.stringify({ error: `Invalid status: ${status}` }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Update the trip request status in RTDB
    const tripRef = ref(database, `driver_trip_requests/${driverId}/${orderId}`);
    const updateData: Record<string, any> = { status };

    // Add timestamp for specific status changes
    const statusMap: Record<string, string> = {
      arrived: 'arrivedAt',
      started: 'startedAt',
      completed: 'completedAt',
      at_store: 'atStoreAt',
      picked_up: 'pickedUpAt',
      delivered: 'deliveredAt',
    };

    if (statusMap[status]) {
      updateData[statusMap[status]] = Date.now();
    }

    await update(tripRef, updateData);

    return new Response(
      JSON.stringify({ success: true, status }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('[API] Error updating trip status:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to update trip status' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
