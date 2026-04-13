import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const headers = new Headers({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      const sendEvent = (data: any) => {
        const message = `data: ${JSON.stringify(data)}\n\n`;
        controller.enqueue(encoder.encode(message));
      };

      // Keep-alive ping every 30 seconds
      const pingInterval = setInterval(() => {
        controller.enqueue(encoder.encode(': ping\n\n'));
      }, 30000);

      request.signal.addEventListener('abort', () => {
        clearInterval(pingInterval);
        controller.close();
      });

      // Store the sendEvent function for later use
      // In a real implementation, you'd store this in a global map
      // keyed by user ID to send targeted updates
      (global as any).sseClients = (global as any).sseClients || new Map();
      (global as any).sseClients.set('default', sendEvent);
    },
  });

  return new Response(stream, { headers });
}

// Helper function to broadcast events to all connected clients
export function broadcastSSEEvent(event: string, data: any) {
  const clients = (global as any).sseClients;
  if (clients) {
    clients.forEach((sendEvent: any) => {
      try {
        sendEvent({ event, data });
      } catch (error) {
        console.error('Error sending SSE event:', error);
      }
    });
  }
}
