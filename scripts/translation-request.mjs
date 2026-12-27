// Shared bounded retry policy for public blog-text translation requests.
export class TranslationRequestError extends Error {
  constructor(status, attempts) {
    super(status === null
      ? `Translation API network/timeout failure (${attempts} attempts)`
      : status ? `Translation API HTTP ${status} (${attempts} attempts)`
      : `Translation API rejected request (${attempts} attempts)`);
    this.name = "TranslationRequestError";
    this.status = status;
  }
}
function retryAfterMs(response, now) {
  const value = response?.headers?.get?.("retry-after")?.trim();
  if (!value) return 0;
  if (/^\d+$/.test(value)) return Number(value) * 1000;
  const date = Date.parse(value);
  return Number.isFinite(date) ? Math.max(0,date-now()) : 0;
}
export async function requestTranslationJson(request, endpoint, options, {
  sleep = ms => new Promise(resolve => setTimeout(resolve,ms)),
  now = Date.now, random = Math.random,
} = {}) {
  const maxAttempts=4,maxDelay=60000;
  for(let attempt=1;attempt<=maxAttempts;attempt++){
    let error,retryable=false,retryAfter=0;
    try {
      const response=await request(endpoint,{...options,signal:AbortSignal.timeout(120000)});
      if(response.ok)return await response.json();
      const status=Number.isInteger(response.status)&&response.status>=100&&response.status<=599?response.status:0;
      error=new TranslationRequestError(status,attempt);
      retryable=status===408||status===429||(status>=500&&status<=599);
      retryAfter=retryAfterMs(response,now);
      try{await response.body?.cancel()}catch{/* discard, never log payload */}
    }catch(cause){
      if(cause instanceof SyntaxError)throw new Error("Invalid or incomplete API response");
      error=new TranslationRequestError(null,attempt); retryable=true;
    }
    if(!retryable||attempt===maxAttempts||retryAfter>maxDelay)throw error;
    await sleep(Math.min(maxDelay,Math.max(retryAfter,Math.round(1000*2**(attempt-1)*(1+random()*.25)))));
  }
}
