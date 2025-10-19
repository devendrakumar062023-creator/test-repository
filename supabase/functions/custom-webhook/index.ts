import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface Session {
  flow_id: string;
  current_node: string;
  data: Record<string, any>;
}

const sessions = new Map<string, Session>();

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const url = new URL(req.url);
    const pathParts = url.pathname.split('/').filter(Boolean);

    // Expected format: /custom-webhook/:flow_id/:node_id
    // pathParts = ['custom-webhook', flow_id, node_id]
    if (pathParts.length < 3) {
      return new Response(
        JSON.stringify({
          error: 'Invalid URL format',
          expected: '/custom-webhook/:flow_id/:node_id',
          example: '/custom-webhook/abc123/node_456',
        }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const flowId = pathParts[1];
    const nodeId = pathParts[2];

    console.log(`📥 Incoming Custom Webhook → Flow: ${flowId}, Node: ${nodeId}`);

    // Parse request body
    let payload: Record<string, any> = {};
    try {
      const body = await req.text();
      if (body) {
        payload = JSON.parse(body);
      }
    } catch (err) {
      console.error('❌ Invalid JSON:', err);
      return new Response(
        JSON.stringify({ error: 'Invalid JSON format' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log('📦 Webhook Payload:', JSON.stringify(payload, null, 2));

    // Get flow from database
    const { data: flowData, error: flowError } = await supabase
      .from('flows')
      .select('*')
      .eq('id', flowId)
      .maybeSingle();

    if (flowError || !flowData) {
      console.error('❌ Flow not found:', flowId);
      return new Response(
        JSON.stringify({ error: `Flow '${flowId}' not found` }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Verify node exists and is a webhook node
    const node = flowData.config?.nodes?.[nodeId];
    if (!node) {
      console.error('❌ Node not found:', nodeId);
      return new Response(
        JSON.stringify({ error: `Node '${nodeId}' not found in flow` }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (node.type !== 'webhook' && node.type !== 'catch_webhook') {
      console.error('❌ Invalid node type:', node.type);
      return new Response(
        JSON.stringify({
          error: `Node '${nodeId}' is not a webhook node (type: ${node.type})`,
        }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Extract mobile number from payload
    const mobileField = node.config?.mobile_field || 'mobile';
    const possibleFields = [
      payload[mobileField],
      payload.whatsapp,
      payload.mobile,
      payload.phone,
      payload.phone_number,
      payload.to,
      payload.recipient,
    ];

    const mobileNumber = possibleFields.find((f) => f)?.toString().replace(/\D/g, '');

    if (!mobileNumber) {
      console.error('❌ No mobile number found in payload');
      return new Response(
        JSON.stringify({
          error: 'Missing mobile number in webhook data',
          hint: `Include a '${mobileField}' field or one of: mobile, phone, whatsapp, phone_number`,
          received_fields: Object.keys(payload),
        }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log(`📱 Mobile Number → ${mobileNumber}`);

    // Get user profile for WhatsApp credentials
    const { data: userProfile } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', flowData.user_id)
      .maybeSingle();

    if (!userProfile?.whatsapp_access_token) {
      console.error('❌ No WhatsApp credentials found');
      return new Response(
        JSON.stringify({ error: 'WhatsApp credentials not configured' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Create or update session
    let session = sessions.get(mobileNumber);
    if (!session) {
      session = {
        flow_id: flowId,
        current_node: nodeId,
        data: { USER_PHONE: mobileNumber, ...payload },
      };
      sessions.set(mobileNumber, session);

      // Save to database
      await supabase.from('flow_executions').insert({
        flow_id: flowId,
        user_phone: mobileNumber,
        current_node: nodeId,
        variables: session.data,
        status: 'running',
      });
    } else {
      // Update existing session
      session.flow_id = flowId;
      session.current_node = nodeId;
      session.data = { ...session.data, ...payload };

      await supabase
        .from('flow_executions')
        .update({ current_node: nodeId, variables: session.data })
        .eq('flow_id', flowId)
        .eq('user_phone', mobileNumber)
        .eq('status', 'running');
    }

    console.log('🧭 Session Created/Updated →', session);
    console.log('🛠️  Dynamic Fields:', Object.keys(payload).join(', '));

    // Move to next node if configured
    const nextNode = node.next;
    if (nextNode && flowData.config?.nodes?.[nextNode]) {
      session.current_node = nextNode;
      console.log(`🔀 Moving to Next Node → ${nextNode}`);

      await handleNode(
        nextNode,
        mobileNumber,
        session,
        flowData,
        userProfile,
        supabase
      );

      return new Response(
        JSON.stringify({
          status: 'Webhook processed successfully ✅',
          mobile: mobileNumber,
          flow_id: flowId,
          next_node: nextNode,
          session_data: session.data,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    } else {
      console.log('⚠️  No next node configured');
      return new Response(
        JSON.stringify({
          status: 'Webhook received but no next node configured',
          mobile: mobileNumber,
          flow_id: flowId,
          session_data: session.data,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }
  } catch (error) {
    console.error('❌ Webhook Error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal Server Error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

async function handleNode(
  nodeId: string,
  to: string,
  session: Session,
  flowData: any,
  userProfile: any,
  supabase: any
) {
  const node = flowData.config?.nodes?.[nodeId];
  if (!node) {
    console.error('Node not found:', nodeId);
    return;
  }

  console.log(`➡️ Executing node ${nodeId}, type: ${node.type}`);

  const phoneNumberId = userProfile.whatsapp_app_id;
  const accessToken = userProfile.whatsapp_access_token;

  if (!phoneNumberId || !accessToken) {
    console.error('❌ Missing WhatsApp credentials!');
    return;
  }

  switch (node.type) {
    case 'send_message':
      const messageText = node.config?.message || node.config?.answerText || '';
      await sendWhatsAppMessage(
        to,
        substitute(messageText, session.data),
        phoneNumberId,
        accessToken
      );

      if (node.next && flowData.config?.nodes?.[node.next]) {
        session.current_node = node.next;
        await handleNode(node.next, to, session, flowData, userProfile, supabase);
      }
      break;

    case 'ask_question':
      await sendWhatsAppMessage(
        to,
        substitute(node.config?.message || '', session.data),
        phoneNumberId,
        accessToken
      );
      session.current_node = nodeId;
      break;

    default:
      if (node.next) {
        session.current_node = node.next;
        await handleNode(node.next, to, session, flowData, userProfile, supabase);
      }
      break;
  }

  await supabase
    .from('flow_executions')
    .update({ current_node: session.current_node, variables: session.data })
    .eq('flow_id', session.flow_id)
    .eq('user_phone', to)
    .eq('status', 'running');
}

function substitute(template: string, data: Record<string, any>): string {
  if (!template) return '';
  return template.replace(/\{\{(.*?)\}\}/g, (_, key) => {
    const k = key.trim();
    return data[k] !== undefined ? String(data[k]) : '';
  });
}

async function sendWhatsAppMessage(
  to: string,
  message: string,
  phoneNumberId: string,
  accessToken: string
) {
  try {
    const payload = {
      messaging_product: 'whatsapp',
      to,
      type: 'text',
      text: { body: message },
    };

    const response = await fetch(
      `https://graph.facebook.com/v17.0/${phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      }
    );

    const result = await response.json();
    console.log('✅ Message sent:', result);
    return result;
  } catch (error) {
    console.error('❌ Error sending message:', error);
    throw error;
  }
}