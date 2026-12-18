// Generated from the game's name filter. Files starting with _ are not routes.
// Name filter. The same code runs in the game and in api/scores.js.
const NAME_SUBSTRINGS=['fuck','shit','bitch','cunt','nigg','fagg','whore','slut','bastard','asshole','pussy','penis','vagina','porn','nazi','hitler','jizz','wank','twat','bollock','blowjob','handjob','dickhead','bigdick','suckdick','cocksuck','dildo','retard','tranny','kkk','molest','pedo','cumshot','orgasm','erotic','masturbat','clitor','whack off','jerkoff','fck','fuk','sh1t','b1tch','cnut'];
const NAME_WORDS=['ass','arse','anal','anus','cum','tit','tits','sex','sexy','dick','cock','damn','hell','crap','piss','fag','kike','spic','coon','paki','tard','rape','rapist','nude','nsfw','milf','boob','boobs','balls','butt','boner','horny','slave','lynch','nig','chink','gook','wetback','dyke','homo','semen','sperm','vulva','penis','poo','turd','skank','hooker','slag','prick','knob','bellend','fart','kill','suicide','terrorist','isis','jihad'];
const LEET={'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','8':'b','9':'g','@':'a','$':'s','!':'i','+':'t','€':'e','£':'l','|':'i','(':'c'};
const stretch=w=>w.replace(/[^a-z]/g,'').split('').map(c=>c+'+').join('');
const SUB_RX=NAME_SUBSTRINGS.map(w=>new RegExp(stretch(w))),WORD_RX=NAME_WORDS.map(w=>new RegExp('^'+stretch(w)+'$'));
export function nameIsBad(raw){
  const base=String(raw||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[\u200b-\u200f\u00ad]/g,'');
  const leet=base.replace(/[01345789@$!+€£|(]/g,c=>LEET[c]);
  for(const text of [base,leet]){
    const joined=text.replace(/scunthorpe/g,'').replace(/[^a-z]/g,'');
    if(SUB_RX.some(r=>r.test(joined)))return true;
    // a whole word, even when letters are spaced or dotted out ("a s s", "f.u.c.k")
    if(WORD_RX.some(r=>r.test(joined)))return true;
    const toks=text.replace(/scunthorpe/g,'').split(/[^a-z]+/).filter(Boolean);
    if(toks.some(t=>WORD_RX.some(r=>r.test(t))))return true;
  }
  return false;
}
