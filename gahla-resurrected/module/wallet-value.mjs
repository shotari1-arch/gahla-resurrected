/**
 * Six canonical denominations. Values are measured in copper pieces.
 * Read-only valuation: never rewrites wallet balances.
 */
export const WALLET_RATES=Object.freeze({
  copper:1n,silver:100n,gold:1000n,platinum:10000n,
  adamantite:100000n,mythril:1000000n
});
const highest=[
  ['mythril','mythrilowa'],['adamantite','adamantytowa'],
  ['platinum','platynowa'],['gold','złota'],
  ['silver','srebrna'],['copper','miedziana']
];
export function walletValue(wallet={}){
  let sum=0n;
  for(const [key,unit] of Object.entries(WALLET_RATES)){
    const raw=wallet?.[key]??0;
    const value=String(raw).trim()===''?'0':String(raw).trim();
    if(!/^\d+$/.test(value))throw Error('Niepoprawna liczba monet: '+key);
    const count=BigInt(value);
    if(count>999999999n)throw Error('Za duża liczba monet: '+key);
    sum+=count*unit;
  }
  let rest=sum;
  const normalized={};
  for(const [key] of highest){
    const qty=rest/WALLET_RATES[key];
    normalized[key]=qty;
    rest%=WALLET_RATES[key];
  }
  const fmt=n=>n.toLocaleString('pl-PL');
  const parts=highest.filter(([key])=>normalized[key]>0n)
    .map(([key,label])=>fmt(normalized[key])+' × '+label);
  return {
    totalCopper:sum,
    normalized,
    copperText:fmt(sum),
    breakdown:parts.length?parts.join(' · '):'0 monet'
  };
}
