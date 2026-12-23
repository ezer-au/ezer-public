/* Lesson 4: Where does my data go?
   Pick your tools, match each to what it does out of the box, choose the fix, then sort. index.html calls W4.draw and W4.click.
   Facts checked 23 December 2026. To update one, change its tool below and CHECKED. */
{
const CHECKED="23 December 2026";
/* d = default (a key in DEF) · fix = the right answer in round 2 · pile = where a personal account ends up · church = the work version */
const T=[
 {id:"chatgpt",n:"ChatGPT",d:"on",fix:"Turn off \"Improve the model for everyone\" in Settings > Data controls",
  why:"New chats stay out of training. Your saved chats are still there until you delete them.",pile:"a",
  keep:"Until you delete them, then up to 30 days",church:"ChatGPT Business",
  src:[["OpenAI, Data Controls FAQ","https://help.openai.com/en/articles/7730893"],["Defaults and Business plan: published guides quoting OpenAI"]]},
 {id:"claude",n:"Claude",d:"ask",fix:"Turn off \"Help improve Claude\" in Settings > Privacy",
  why:"You chose this at sign-up, so it's worth checking what you picked. New chats then stay out of training, apart from feedback you send and chats flagged for safety.",pile:"a",
  keep:"Until you delete them, then about 30 days. Up to 5 years if you allow training",church:"Claude Team",
  src:[["Anthropic, consumer terms update","https://www.anthropic.com/news/updates-to-our-consumer-terms"],["Anthropic, model improvement settings","https://privacy.anthropic.com/en/articles/12109829-how-do-i-change-my-model-improvement-privacy-settings"]]},
 {id:"copilot",n:"Copilot",d:"no",fix:"Update to the new Copilot app (August 2026 or later)",
  why:"Microsoft says the new app doesn't train on your chats. The older app did, unless you switched it off.",pile:"a",
  keep:"Microsoft gives no time limit for the new app. The older app kept them 18 months",church:"Copilot with a Microsoft 365 work account",
  src:[["Microsoft, Copilot activity history","https://support.microsoft.com/en-us/privacy/microsoft-copilot/activity-history"],["Microsoft, privacy controls for the older app","https://support.microsoft.com/en-us/microsoft-copilot/microsoft-copilot-privacy-controls"]]},
 {id:"deepseek",n:"DeepSeek",d:"china",fix:null,
  why:"You can turn training off, but your data is still kept in China. No setting changes that, so our view is to choose another tool for church work.",pile:"r",
  keep:"No fixed limit. Stored in China",church:null,
  src:[["DeepSeek Privacy Policy, 10 February 2026, as reported by several published guides"]]},
 {id:"gemini",n:"Gemini",d:"on",fix:"Untick \"Chat content\" in Settings > History",
  why:"This is new since November 2026. You can now keep your chat history and still say no to training. Some accounts may still show the older \"Keep Activity\" switch.",pile:"a",
  keep:"18 months unless you change it. About 2 months with history off",church:"Gemini with a church Google Workspace account",
  src:[["Google, Gemini Apps Privacy Hub","https://support.google.com/gemini/answer/13594961"],["Default and menu steps: published guides quoting Google's help page"]]},
 {id:"grok",n:"Grok",d:"on",fix:"Turn off \"Improve the model\" in Settings > Data Controls",
  why:"New chats stay out of training. If you use Grok inside X, there's a separate switch in X's privacy settings.",pile:"a",
  keep:"Until you delete them, then up to 30 days",church:null,
  src:[["Grok consumer FAQ","https://spacexsi.com/legal/faq"],["X Help, About Grok","https://help.x.com/using-x/about-grok"]]},
 {id:"meta",n:"Meta AI",d:"stuck",fix:null,
  why:"We found no simple switch for Australians using Meta AI inside Facebook, Instagram or WhatsApp. Muse, Meta's separate AI agent, does have one: Settings > Data controls.",pile:"r",
  keep:"No time limit stated",church:null,
  src:[["AI Safety Hub (Australia), Meta AI privacy","https://aisafetyhub.au/walkthroughs/meta-ai-privacy"],["Second-hand source. We're still confirming this one with Meta's own pages."]]},
 {id:"perplexity",n:"Perplexity",d:"on",fix:"Turn off \"AI data retention\" in Settings > Preferences",
  why:"The name sounds like storage, but this is the training switch. It only covers searches from now on.",pile:"a",
  keep:"Saved to your history. We found no stated time limit",church:"Perplexity Enterprise",
  src:[["Perplexity, data collection","https://www.perplexity.ai/help-center/en/articles/11564572-data-collection-at-perplexity"]]}
];
const DEF=[
 ["on","Uses your chats for training until you switch it off"],
 ["ask","Asks you to choose about training when you sign up"],
 ["no","Says it doesn't use your chats for training"],
 ["stuck","Can train on your chats, with no simple off switch in Australia"],
 ["china","Keeps your data in China, and trains on chats until you switch it off"]
];
const DEFWHY={on:"It's on from day one, so most people have never seen the switch.",ask:"Many people tap straight past that question, so it's worth another look.",no:"That's the new app, from August 2026. The older one worked differently.",stuck:"It's built into apps your church already uses, which makes it easy to forget.",china:"Two things to know here: where it's kept, and what it's used for."};
const BAD={
 polite:["Start each chat with \"please keep this private\"","Asking nicely doesn't change a setting. The AI can't alter how the company handles your chats."],
 del:["Delete each chat when you finish","A tidy habit, but it isn't the training switch. Turn that off first."],
 none:["No setting fixes this. Use another tool","There is a fix for this one. Have another look."]
};
const PILES={g:["Church account","Not trained on by default"],a:["Check it first","Personal account, one thing to fix"],r:["Choose another tool","Can't be fixed, or we'd avoid it"]};
const MAX=4,by=id=>T.find(t=>t.id===id);
const esc=s=>s.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const blank=()=>({step:0,tools:[],hit:[],slip:[],cur:null,msg:null,i:0,tried:[],ok:false,fixSlip:[],deck:[],ans:[]});
const st=S=>S.w4||(S.w4=blank());
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const btn=(act,v,label,cls="btn",x="")=>`<button class="${cls}" data-w4="${act}" data-v="${v}" ${x}>${label}</button>`;
const head=(t,p)=>`<div class="lesson-head"><h2>${t}</h2><p>${p}</p></div>`;
const steps=n=>`<div class="steps">${["Match","Fix","Sort"].map((l,i)=>i+1===n?`<b aria-current="step">Round ${i+1}: ${l}</b>`:`<span>Round ${i+1}: ${l}</span>`).join("")}</div>`;
const fb=(good,h,p)=>`<div class="fb" role="status"><h4 class="${good?"ok":"no"}">${h}</h4><p style="margin:0">${p}</p></div>`;

/* Round 2 choices, in a fixed order per tool so they don't jump around between taps */
const fixOpts=t=>{
 const real=t.fix||(t.id==="deepseek"?"Turn off \"Improve the model for everyone\"":"Turn on a private profile"),
  o=[["real",real],...Object.entries(BAD).map(([k,v])=>[k,v[0]])],n=T.indexOf(t)%4;
 return [...o.slice(n),...o.slice(0,n)];
};
const rightFix=t=>t.fix?"real":"none";
const fixNo=(t,k)=>k!=="real"?BAD[k][1]:t.id==="deepseek"?"That stops the training, but not where your data is kept.":"That changes who sees your posts. It doesn't change what you type to Meta AI.";

const cards=ids=>mix(ids.flatMap(id=>{const t=by(id);return t.church?[id+":p",id+":c"]:[id+":p"]}));
const card=c=>{const [id,k]=c.split(":"),t=by(id);
 return k==="c"?{t:t.church,s:"Set up and paid for by the church",p:"g",w:"Work accounts like this aren't trained on by default, and the church is in charge of the account, not one person."}
  :{t:t.n+", on a personal account",s:t.pile==="r"?"The everyday version, signed in as yourself":"Nobody has checked it yet",p:t.pile,w:t.pile==="a"?"The fix: "+esc(t.fix)+".":esc(t.why)}};

function pick(s){
 return head("Where does my data go?","When you press send, your words land on a company's computers. What happens next depends on the tool, and even more on the account.")
 +`<h3>Which of these does your church use?</h3><p>Pick up to ${MAX}. You'll see all eight at the end.</p>
 <div class="tools">${T.map(t=>{const on=s.tools.includes(t.id);return btn("tool",t.id,t.n,"",`aria-pressed="${on}" ${!on&&s.tools.length>=MAX?"disabled":""}`)}).join("")}</div>
 <div class="nextrow">${btn("start","",s.tools.length?"Start round 1":"Pick at least one","btn",s.tools.length?"":"disabled")}</div>`;
}
function match(s){
 const left=s.tools.filter(id=>!s.hit.includes(id)),done=!left.length;
 return steps(1)+head("What does it do out of the box?","This is a personal account where nobody has touched the settings. Pick a tool, then tap the line that fits. A line can fit more than one tool, or none.")
 +`<div class="tools">${s.tools.map(id=>btn("cur",id,by(id).n+(s.hit.includes(id)?" ✓":""),"",`aria-pressed="${!done&&s.cur===id}" ${s.hit.includes(id)?"disabled":""}`)).join("")}</div>
 ${s.msg||""}
 ${done?`<div class="nextrow">${btn("round2","","Start round 2")}</div>`:`<h3>${by(s.cur).n}…</h3>`}
 <div class="opts"${done?' style="margin-top:22px"':""}>${DEF.map(([k,l])=>{const got=s.tools.filter(id=>s.hit.includes(id)&&by(id).d===k);return btn("def",k,l+(got.length?`<span class="got">${got.map(id=>by(id).n).join(", ")}</span>`:""),got.length?"hit":"",done?"disabled":"")}).join("")}</div>`;
}
function fix(s){
 const t=by(s.tools[s.i]),last=s.i===s.tools.length-1;
 return steps(2)+head("What makes it safer?",`Tool ${s.i+1} of ${s.tools.length}. Someone on your team uses this for church work on a personal account. What should they do?`)
 +`<div class="card" style="min-height:0"><p style="margin:0">${t.n}</p></div>
 <div class="opts" style="margin-top:14px">${fixOpts(t).map(([k,l])=>btn("fix",k,esc(l),s.ok&&k===rightFix(t)?"hit":s.tried.includes(k)?"miss1":"",s.ok||s.tried.includes(k)?"disabled":"")).join("")}</div>
 ${s.ok?fb(1,"That's the one.",esc(t.why))+`<div class="nextrow">${btn("nextfix","",last?"Start round 3":"Next tool")}</div>`:s.tried.length?fb(0,"Not quite. Try again.",fixNo(t,s.tried[s.tried.length-1])):""}`;
}
function sort(s){
 const c=card(s.deck[s.i]),a=s.ans[s.i],last=s.i===s.deck.length-1;
 return steps(3)+head("Where does each one end up?","Sort each account into a pile, just as it is on the card.")
 +`<div class="score"><span>Card <b>${s.i+1}</b> of ${s.deck.length}</span></div>
 <div class="card"><p style="margin:0 0 8px">${c.t}</p><div class="n">${c.s}</div></div>
 <div class="piles">${["g","a","r"].map(p=>btn("pile",p,`${PILES[p][0]}<small>${PILES[p][1]}</small>`,`pile ${p}${a===p?" pick":""}`,a?"disabled":"")).join("")}</div>
 ${a?fb(a===c.p,a===c.p?"That's right.":`Not quite. This one goes in "${PILES[c.p][0]}".`,c.w)+`<div class="nextrow">${btn("nextcard","",last?"See the full table":"Next")}</div>`:""}`;
}
function end(s){
 const first=s.tools.length-s.slip.length,fx=s.tools.length-s.fixSlip.length,so=s.ans.filter((a,i)=>a===card(s.deck[i]).p).length,mine=[...T].sort((x,y)=>s.tools.includes(y.id)-s.tools.includes(x.id));
 return head("The account matters more than the brand","A church account isn't trained on by default. A personal account needs checking. That holds for nearly every tool here.")
 +`<div class="score"><span>Matched first try <b>${first} of ${s.tools.length}</b></span><span>Fixed first try <b>${fx} of ${s.tools.length}</b></span><span>Sorted <b>${so} of ${s.deck.length}</b></span></div>
 <h3>Do this today</h3><ol class="steps3"><li><span>Open the AI tool you use most and see whose account you're signed in with.</span></li><li><span>If it's a personal account, make the change in the table below.</span></li><li><span>Ask your church whether a church account would suit the whole team better.</span></li></ol>
 <div class="tip">Every tool here keeps your chats on a company's computers, even with training off. So red still never goes in: health, pastoral care, money tied to people, children, passwords and banking.</div>
 <h3>All eight, side by side</h3>
 <table class="keep"><thead><tr><th>Tool</th><th>Personal account</th><th>What to change</th><th>How long chats are kept</th><th>Church version</th></tr></thead><tbody>${mine.map(t=>`<tr><td>${t.n}</td><td data-l="Personal account"><span class="dot ${t.pile}">${PILES[t.pile][0]}</span></td><td data-l="What to change">${t.fix?esc(t.fix):"No setting fixes this"}</td><td data-l="How long chats are kept">${t.keep}</td><td data-l="Church version">${t.church||"None we'd suggest yet"}</td></tr>`).join("")}</tbody></table>
 <p class="src">Checked ${CHECKED}. Companies move these settings often, so if a menu looks different, search the tool's help page for "training".</p>
 <details><summary>Where these facts come from</summary><ul class="srcs">${T.map(t=>`<li><b>${t.n}:</b> ${t.src.map(([l,u])=>u?`<a href="${u}">${l}</a>`:l).join("; ")}</li>`).join("")}<li><b>Church versions:</b> <a href="https://learn.microsoft.com/en-us/copilot/plan/enterprise-data-protection">Microsoft</a>, Google's Generative AI in Workspace Privacy Hub, Anthropic's Privacy Center, OpenAI and Perplexity. Check that your Google plan includes Gemini.</li></ul></details>
 <div class="nextrow"><button class="btn" data-l="4">Start lesson 5</button>${btn("reset","","Try different tools","btn ghostbtn")}</div>`;
}

window.W4={
 draw(app,S){const s=st(S);app.innerHTML=`<div class="w4"${s.step===4?' style="max-width:none"':""}>${[pick,match,fix,sort,end][s.step](s)}</div>`},
 /* returns true when the page should go back to the top */
 click(act,v,S){
  const s=st(S);
  if(act==="tool"){if(s.tools.includes(v))s.tools=s.tools.filter(x=>x!==v);else if(s.tools.length<MAX)s.tools=[...s.tools,v];}
  else if(act==="start"){s.step=1;s.cur=s.tools[0];return true}
  else if(act==="cur"){s.cur=v;s.msg=null}
  else if(act==="def"){const t=by(s.cur);
   if(t.d===v){s.hit=[...s.hit,t.id];s.msg=fb(1,`Yes, that's ${t.n}.`,DEFWHY[v]);s.cur=s.tools.find(id=>!s.hit.includes(id))||null}
   else{if(!s.slip.includes(t.id))s.slip=[...s.slip,t.id];s.msg=fb(0,`Not ${t.n}. Try another line.`,t.d==="china"&&v==="on"?"That's true, but there's more to it. Think about where your words are kept.":"Have a guess. Most people haven't been told this.")}}
  else if(act==="round2"){s.step=2;s.i=0;s.tried=[];s.ok=false;return true}
  else if(act==="fix"){const t=by(s.tools[s.i]);if(v===rightFix(t))s.ok=true;else{s.tried=[...s.tried,v];if(!s.fixSlip.includes(t.id))s.fixSlip=[...s.fixSlip,t.id]}}
  else if(act==="nextfix"){s.tried=[];s.ok=false;if(++s.i>=s.tools.length){s.step=3;s.i=0;s.deck=cards(s.tools);s.ans=[]}return true}
  else if(act==="pile"){s.ans[s.i]=v}
  else if(act==="nextcard"){if(++s.i>=s.deck.length){s.step=4;if(!S.done.includes(3))S.done.push(3)}return true}
  else if(act==="reset"){S.w4=blank();return true}
  return false;
 }
};
}
