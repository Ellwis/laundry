export function tomanToRial(amount: number): number {
  if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error('Invalid payment amount');
  const rial = amount * 10;
  if (!Number.isSafeInteger(rial)) throw new Error('Invalid payment amount');
  return rial;
}
export function getZarinpalUrls(sandbox: boolean) {
  const base = sandbox ? 'https://sandbox.zarinpal.com' : 'https://api.zarinpal.com';
  return { request: `${base}/pg/v4/payment/request.json`, verify: `${base}/pg/v4/payment/verify.json`, startPay: sandbox ? 'https://sandbox.zarinpal.com/pg/StartPay/' : 'https://www.zarinpal.com/pg/StartPay/' };
}
export function isZarinpalVerifySuccess(code: number): boolean { return code === 100 || code === 101; }
type GatewayResponse<T> = { data?: T; errors?: Array<{ code?: number; message?: string }> };
function getConfig() {
  const merchantId = process.env.ZARINPAL_MERCHANT_ID;
  if (!merchantId) throw new Error('ZARINPAL_MERCHANT_ID is not configured');
  const sandbox = process.env.ZARINPAL_SANDBOX === undefined
    ? process.env.NODE_ENV !== 'production'
    : process.env.ZARINPAL_SANDBOX === 'true';
  return { merchantId, sandbox };
}
async function postGateway<T>(url: string, payload: Record<string, unknown>): Promise<T> {
  const response = await fetch(url, { method: 'POST', headers: { accept: 'application/json', 'content-type': 'application/json' }, body: JSON.stringify(payload), signal: AbortSignal.timeout(12_000), cache: 'no-store' });
  if (!response.ok) throw new Error(`Zarinpal HTTP error: ${response.status}`);
  const body = await response.json() as GatewayResponse<T>;
  if (body.errors?.length) throw new Error(body.errors[0]?.message ?? 'Zarinpal request failed');
  if (!body.data) throw new Error('Invalid Zarinpal response');
  return body.data;
}
export async function requestZarinpalPayment(input: { amountToman: number; callbackUrl: string; description: string; mobile?: string }) {
  const config = getConfig(); const urls = getZarinpalUrls(config.sandbox);
  const data = await postGateway<{ code: number; authority?: string }>(urls.request, {
    merchant_id: config.merchantId, amount: tomanToRial(input.amountToman), callback_url: input.callbackUrl,
    description: input.description.slice(0, 250), metadata: input.mobile ? { mobile: input.mobile } : {},
  });
  if (data.code !== 100 || !data.authority) throw new Error('Zarinpal did not create a payment authority');
  return { authority: data.authority, redirectUrl: `${urls.startPay}${encodeURIComponent(data.authority)}` };
}
export async function verifyZarinpalPayment(authority: string, amountToman: number) {
  const config = getConfig(); const urls = getZarinpalUrls(config.sandbox);
  return postGateway<{ code: number; ref_id?: number; message?: string }>(urls.verify, {
    merchant_id: config.merchantId, amount: tomanToRial(amountToman), authority,
  });
}
