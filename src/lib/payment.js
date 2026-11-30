// DEMO PAYMENT: no money moves. Replace with a gateway (for example Razorpay):
// create the order on your server, open checkout here, verify the signature on the server.
export function payDemo(amount, method) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ ok: true, id: `DEMO${Date.now()}`, amount, method }), 1200);
  });
}
