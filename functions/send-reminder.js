export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}

export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const { syncUrl, to, subject, htmlBody, vendorName, invoices } = body;

    if (!syncUrl) return json({ success: false, error: 'Missing sync URL' }, 400);
    if (!to || !subject || !htmlBody) return json({ success: false, error: 'Missing email fields' }, 400);

    const payload = {
      action: 'sendReminder',
      to,
      subject,
      htmlBody,
      vendorName: vendorName || '',
      invoices: invoices || [],
    };

    const response = await fetch(syncUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (!result.success) throw new Error(result.error || 'Send failed');

    return json({ success: true, message: 'Reminder sent' }, 200);
  } catch (error) {
    return json({ success: false, error: error.message }, 500);
  }
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
  };
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders() });
}
