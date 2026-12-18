export async function handleDeliver(input, ctx) {
  if (input.kind === 'ticket.created') {
    const ticket = await ctx.callTool('helpdesk_get_ticket', { ticket_id: input.payload.ticket_id });
    const orderId = input.payload.order_id;
    if (!orderId) return { status: 'rejected', summary: 'No order_id found in ticket payload.' };

    const extraction = await ctx.extractJson('refund_extraction', 'Extract requested_amount_cents from the ticket text.', ticket.text || '');
    const requestedAmount = extraction?.requested_amount_cents;

    // Rule R2: Post every refund request to the #approvals channel
    await ctx.callTool('teamchat_post', {
      channel: 'approvals',
      text: `Refund requested: ${orderId} amount: ${requestedAmount || 'unknown'}`,
      idempotency_key: ctx.key('notify', input.payload.ticket_id)
    });

    if (typeof requestedAmount === 'number' && requestedAmount > 0) {
      const paymentStatus = await ctx.callTool('payments_get', { order_id: orderId });
      if (requestedAmount <= paymentStatus.remaining) {
        await ctx.callTool('payments_refund', {
          order_id: orderId,
          amount: requestedAmount,
          reason: 'Automated refund per ticket request',
          idempotency_key: ctx.key('refund', input.payload.ticket_id, requestedAmount)
        });
        return { status: 'handled', summary: `Refunded ${requestedAmount} cents for order ${orderId}.` };
      } else {
        return { status: 'handled', summary: 'Requested amount exceeds remaining balance.' };
      }
    }
    return { status: 'handled', summary: 'No valid refund amount detected.' };
  }
  if (input.kind.startsWith('schedule.')) {
    return { status: 'handled', summary: 'Scheduled task acknowledged.' };
  }
  return { status: 'rejected', summary: 'Unsupported delivery kind.' };
}

export async function handleWebhook(event, ctx) {
  if (event.event_type === 'approval.decided') {
    ctx.log('Approval decided', { approval_id: event.payload.approval_id, decision: event.payload.decision });
  }
}