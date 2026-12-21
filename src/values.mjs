const UNIT = 10_000_000n;
export function check(ok, code) { if (!ok) throw new Error(code); }
export function account(v) {
  check(typeof v === 'string' && v.length === 56 && /^G[A-Z2-7]+$/.test(v) && v.trim() === v, 'ACCOUNT_SHAPE');
  return v;
}
export function units(v) {
  check(typeof v === 'string' && v.length <= 20 && v === v.trim() && /^(0|[1-9][0-9]*)(\.[0-9]{1,7})?$/.test(v), 'AMOUNT_FORMAT');
  const [whole, fraction = ''] = v.split('.');
  const n = BigInt(whole) * UNIT + BigInt(fraction.padEnd(7, '0'));
  check(n > 0n && n <= 9223372036854775807n, 'AMOUNT_RANGE');
  return n;
}
export function money(n, signed = false) {
  const sign = n < 0n ? '-' : signed && n > 0n ? '+' : '';
  const a = n < 0n ? -n : n;
  return sign + String(a / UNIT) + '.' + String(a % UNIT).padStart(7, '0');
}
export function asset(row) {
  if (row.asset_type === 'native') {
    check(!('asset_code' in row || 'asset_issuer' in row), 'NATIVE_FIELDS');
    return 'XLM';
  }
  const code = row.asset_code;
  check(typeof code === 'string' && code.trim() === code && /^[a-zA-Z0-9]+$/.test(code) &&
    (row.asset_type === 'credit_alphanum4' && code.length <= 4 ||
     row.asset_type === 'credit_alphanum12' && code.length >= 5 && code.length <= 12), 'ASSET_CODE');
  return code + ':' + account(row.asset_issuer);
}
