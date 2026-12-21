export const source = 'https://developers.stellar.org/docs/data/apis/horizon/api-reference/structure/pagination/page-arguments';
export function demo(mode) {
  if (!['repeat','double'].includes(mode)) throw new Error('DEMO_MODE');
  const issuer = 'GDS3XDJAA4VY6MJYASIGSIMPHZ7AQNZ54RKLWT7MWCOU5YKYEVCNLVS3';
  const to = 'GAMKXMT23OMMOFJMZIHT5T3C65JI5YGAOHJMDYBBS4JJBB3X2CVLT3GO';
  const id = '113725249324908545', scope = {network:'Test SDF Network ; September 2015',account:to};
  const asset = {asset_type:'credit_alphanum4',asset_code:'TFC',asset_issuer:issuer};
  const r = {id,type:'payment',transaction_successful:true,...asset,to,
    from:'GBVI7F7QBE3ZEHP7HUAXAEKENITQKCXR5CML5JMOCHJN6EOQXLTSJYJI',
    transaction_hash:'36907ac7f802a079fa1d7e7fddeb31decbed1218b47924243daaa508af8b1bbe',amount:'0.0380000'};
  const posting = postingId => ({postingId,operationId:id,amount:r.amount,...asset});
  return {version:1,...scope,exports:[{...scope,records:[{...r}]},{...scope,records:[{...r}]}],
    journal:{...scope,complete:true,postings:(mode === 'repeat' ? ['sim-A'] : ['sim-A','sim-B']).map(posting)}};
}
