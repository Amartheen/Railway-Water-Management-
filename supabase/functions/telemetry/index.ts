import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Send SMS abstraction — supports Twilio and Fast2SMS (provider-agnostic)
async function sendSms(to: string, message: string) {
  const provider = Deno.env.get('SMS_PROVIDER') || '';
  const apiKey = Deno.env.get('SMS_API_KEY') || '';
  const sender = Deno.env.get('SMS_SENDER_ID') || '';

  if (!provider || !apiKey) {
    console.log('SMS not configured — rendered message:', { to, message });
    return { ok: false, reason: 'not_configured' };
  }

  try {
    if (provider.toLowerCase() === 'twilio') {
      // Twilio REST API (basic example)
      const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID') || '';
      const authToken = apiKey;
      const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
      const body = new URLSearchParams();
      body.append('From', sender);
      body.append('To', to);
      body.append('Body', message);

      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': 'Basic ' + btoa(`${accountSid}:${authToken}`),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
      });
      const data = await resp.text();
      console.log('Twilio response:', data);
      return { ok: resp.ok };
    } else if (provider.toLowerCase() === 'fast2sms') {
      const url = 'https://www.fast2sms.com/dev/bulkV2';
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'authorization': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ sender_id: sender || 'FSTSMS', message, route: 'v3', numbers: to.replace('+','') }),
      });
      const data = await resp.text();
      console.log('Fast2SMS response:', data);
      return { ok: resp.ok };
    }

    console.log('Unknown SMS_PROVIDER, logging message instead', { provider, to, message });
    return { ok: false, reason: 'unknown_provider' };
  } catch (e) {
    console.error('Failed to send SMS:', e);
    return { ok: false, reason: String(e) };
  }
}

// Template renderer
function renderTemplate(template: string, data: Record<string, any>): string {
  let result = template;
  for (const [key, value] of Object.entries(data)) {
    const regex = new RegExp(`{{${key}}}`, 'g');
    result = result.replace(regex, value?.toString() ?? 'N/A');
  }
  return result;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const payload = await req.json();
    console.log('Received telemetry:', JSON.stringify(payload));

    const { coachId, trainId, waterLevel, distanceDelta, speed, avgSpeed, timeOnTrack, fuelStatus, timestamp } = payload;

    // Insert telemetry (map incoming fields to telemetry table)
    const { error: telemetryError } = await supabase.from('telemetry').insert({
      coach_id: coachId,
      train_id: trainId,
      water_level: waterLevel,
      distance: distanceDelta || 0,
      speed: speed || 0,
      avg_speed: avgSpeed || 0,
      time_on_track: timeOnTrack || 0,
      fuel_status: fuelStatus || 'normal',
      timestamp: timestamp || new Date().toISOString(),
    });

    if (telemetryError) {
      console.error('Telemetry insert error:', telemetryError);
    }

    // Update coach water level
    if (coachId && waterLevel !== undefined) {
      await supabase.from('coaches').update({
        water_level: waterLevel,
        last_updated: new Date().toISOString(),
      }).eq('id', coachId);
    }

    // Check for alerts
    if (coachId && waterLevel !== undefined) {
      const { data: coach } = await supabase
        .from('coaches')
        .select('low_threshold, critical_threshold, mute_alerts, coach_number, phone')
        .eq('id', coachId)
        .single();

      if (coach && !coach.mute_alerts) {
        let alertType: string | null = null;
        let templateName: string | null = null;

        if (waterLevel <= (coach.critical_threshold || 10)) {
          alertType = 'CRITICAL_ALERT';
          templateName = 'critical_water_alert';
        } else if (waterLevel <= (coach.low_threshold || 20)) {
          alertType = 'LOW_ALERT';
          templateName = 'low_water_alert';
        }

        if (alertType && templateName) {
          // Get template
          const { data: template } = await supabase
            .from('message_templates')
            .select('template')
            .eq('name', templateName)
            .single();

          const templateData = {
            coachId: coach.coach_number,
            trainId,
            waterLevel,
            distance: distanceDelta || 0,
            speed: speed || 0,
            avgSpeed: avgSpeed || 0,
            timeOnTrack: timeOnTrack || 0,
            fuelStatus: fuelStatus || 'normal',
            timestamp: timestamp || new Date().toISOString(),
          };

          const message = template 
            ? renderTemplate(template.template, templateData)
            : `Water level alert: ${waterLevel}%`;

          // Create alert
          await supabase.from('alerts').insert({
            coach_id: coachId,
            train_id: trainId,
            alert_type: alertType,
            water_level: waterLevel,
            message,
          });

          // Create notification record
          await supabase.from('notifications').insert({
            type: 'both',
            recipient: 'system',
            message,
            template_used: templateName,
            status: 'pending',
          });

          console.log(`Alert created: ${alertType} for coach ${coachId}`);

          // Send SMS if configured and coach has phone
          try {
            if (coach?.phone) {
              const sms = await sendSms(coach.phone, message);
              console.log('SMS send result:', sms);
            } else {
              console.log('No coach phone configured, skipping SMS.');
            }
          } catch (e) {
            console.error('Error sending SMS:', e);
          }
        }
      }
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Error processing telemetry:', message);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
