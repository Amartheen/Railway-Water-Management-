import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

serve((_req) => {
  const smsProvider = Deno.env.get('SMS_PROVIDER') || '';
  const smsKey = Deno.env.get('SMS_API_KEY') || '';
  const configured = smsProvider !== '' && smsKey !== '';

  return new Response(JSON.stringify({ smsConfigured: configured }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
