/* Lesson 5: Spot the slip.
   Compare an AI draft with what it was given, tap the lines that are wrong, then see what slipped through.
   index.html calls W5.draw and W5.click. Everything here is pre-written; nothing is live AI.
   Each line is [text, why]. why.s = it's a slip, why.k = it's fine. Bible text: World English Bible (public domain). */
{
const D=[
 {t:"The newsletter blurb",ask:"You gave the AI your notes and asked for a short newsletter piece.",
  srcT:"Your notes",draftT:"The AI's draft",
  src:["Working bee at the church","Saturday 13 March, 8am to 12pm","Garden beds, gutters, painting the back fence","Bring gloves and a hat","Morning tea provided"],
  lines:[
   ["Join us for our working bee on Sunday 13 March, from 8am to 12pm.",{s:"Your notes say Saturday. One wrong word, and half the team turns up on the wrong day."}],
   ["We'll be tidying the garden beds, clearing the gutters and painting the back fence.",{k:"All three jobs are in your notes."}],
   ["Last year more than 40 people came along, and we'd love to beat that!",{s:"Nothing in your notes mentions last year. The AI made up a number because it sounded right."}],
   ["Please bring gloves and a hat.",{k:"Straight from your notes."}],
   ["Morning tea and a barbecue lunch are provided.",{s:"You only offered morning tea. Now someone has to find 40 sausages."}]],
  habit:"Put your notes beside the draft. Check every day, date, time and number, then ask of each extra detail: where did that come from?"},
 {t:"The Bible verse",ask:"You asked for a short devotional on worry for Sunday's handout.",
  srcT:"Your Bible, open beside you",draftT:"The AI's draft",
  src:["<b>Philippians 4:6-7</b> (World English Bible)","In nothing be anxious, but in everything, by prayer and petition with thanksgiving, let your requests be made known to God.","And the peace of God, which surpasses all understanding, will guard your hearts and your thoughts in Christ Jesus.","<b>Study note:</b> Paul wrote this letter as a prisoner."],
  lines:[
   ["We all carry worries into the week. Paul has something to say about that.",{k:"A fair way in, and it doesn't claim anything that needs checking."}],
   ["He wrote these words while travelling freely between the churches he loved.",{s:"He was a prisoner. The sentence reads well, which is why it's easy to miss, and the truth makes a far stronger point."}],
   ["\"In nothing be anxious, but in everything, by prayer and petition with thanksgiving, let your requests be made known to God.\"",{k:"Word for word. Worth checking anyway."}],
   ["\"And the peace of God, which surpasses all understanding, will guard your hearts and your homes in Christ Jesus.\"",{s:"The verse says \"your thoughts\", not \"your homes\". It sounds lovely. It isn't what Scripture says."}],
   ["(Philippians 4:16-17)",{s:"It's 4:6-7. One extra digit sends everyone to a different passage."}]],
  habit:"Never trust a verse from memory, yours or the AI's. Look up the reference, then read the words side by side."},
 {t:"The reminder text",ask:"You asked for a text message about prayer night.",
  srcT:"Your notes",draftT:"The AI's draft",
  src:["Prayer night, this Wednesday","7pm to 8pm in the hall","Friends welcome","Anyone who needs a lift can reply to the text"],
  lines:[
   ["Hi [NAME], prayer night is this Wednesday.",{k:"Right day, and the placeholder is waiting for you to add the name."}],
   ["We'll be in the hall from 7pm to 8pm.",{k:"The time and place both match."}],
   ["Bring a friend if you like.",{k:"Your notes say friends are welcome."}],
   ["Need a lift? Just reply to this message.",{k:"That's in your notes too."}]],
  habit:"Sometimes the draft is good to go. Checking isn't about finding fault. It's so you can send it with confidence."},
 {t:"The email summary",ask:"A long email came in. You swapped the names for placeholders and asked for a summary.",
  srcT:"The email",draftT:"The AI's summary",
  src:["Hi [PASTOR],","Thanks for asking me to lead the welcome team again next year. I really do love this team.","I'll be honest though, it's been a full year and I'm running on empty. I could keep going until the end of March if that helps, but I don't think I can do the whole year.","[VOLUNTEER] has been a great help and might be ready for more. I haven't asked them yet.","Could we have a coffee before the roster goes out on the 20th? No rush to reply tonight.","[TEAM LEADER]"],
  lines:[
   ["[TEAM LEADER] loves the welcome team.",{k:"They say so in the second line."}],
   ["They're happy to lead it again next year.",{s:"They offered to stay until the end of March. The AI heard \"thanks\" and \"love\" and missed the \"but\"."}],
   ["[VOLUNTEER] has agreed to take on more.",{s:"Nobody has asked them yet. A \"might\" turned into a \"yes\"."}],
   ["They'd like a coffee before the roster goes out on the 20th.",{k:"Right request, right date."}],
   ["The tone is positive and nothing needs your attention.",{s:"This is the big one. It's a tired person kindly asking for help. The AI picked up the polite words and missed what they meant."}]],
  habit:"Check a summary twice: did it get the facts, and did it get the point? If the email is about how someone is going, read the email itself."},
 {t:"The email reply",ask:"A local playgroup asked to use your hall every Tuesday next term, for free. You told the AI what to say back.",
  srcT:"What you told the AI",draftT:"The AI's reply",
  src:["Thank them for asking","Say I like the idea","I need to check with the team first, so don't promise anything","I'll let them know by Friday"],
  lines:[
   ["Hi [NAME], thanks so much for getting in touch.",{k:"Friendly, and what you asked for."}],
   ["What a lovely idea. We'd be delighted to host you every Tuesday next term.",{s:"You like the idea, but you haven't said yes. This says yes for you, in writing, with your name under it."}],
   ["As a local community group, there'd be no charge.",{s:"Nobody has agreed to that. The AI was being generous with your church's hall."}],
   ["I'll check a few details with the team and be in touch by Friday.",{k:"Friday is right, and so is checking with the team. The trouble is the promise two lines up."}]],
  habit:"Before you send a reply, look for every yes, every offer, every price and every date. Would you say it to their face today? If not, take it out."}
];
/* the feedback loop: what went wrong, and the line that helps next time */
const FIX=[
 ["It bent a Bible verse, or gave the wrong reference","Don't write Bible verses out yourself. Leave [VERSE] and I'll paste it in from my Bible."],
 ["It promised something I hadn't agreed to","Don't agree to, offer or promise anything unless I've said so. If a decision is needed, say I'll get back to them."],
 ["It made something up","Only use what's in my notes. If something is missing, write [CHECK] instead of guessing."],
 ["It changed a day, time or number","Copy days, dates, times and numbers exactly as I wrote them."],
 ["It missed the point of an email","Tell me what the sender is asking for, what they haven't agreed to, and how they seem to be going. Quote the line that shows it."]
];
const LINES=FIX.map(f=>f[1]).join("\n");

const blank=()=>({i:0,on:[],shown:false,res:[]});
const st=S=>S.w5||(S.w5=blank());
const btn=(act,v,label,cls="btn")=>`<button class="${cls}" data-w5="${act}" data-v="${v}">${label}</button>`;
const slips=d=>d.lines.filter(l=>l[1].s).length;

function play(s){
 const d=D[s.i],n=slips(d),hit=d.lines.filter((l,j)=>l[1].s&&s.on.includes(j)).length,extra=s.on.length-hit;
 const line=([text,w],j)=>{
  const on=s.on.includes(j);
  if(!s.shown)return `<button class="ln" data-w5="line" data-v="${j}" aria-pressed="${on}">${text}</button>`;
  const c=w.s?(on?"found":"missed"):(on?"extra":"fine");
  const lab={found:"You caught it.",missed:"This one slipped through.",extra:"This one's fine."}[c];
  return `<div class="ln ${c}">${text}${lab?`<span class="why"><b>${lab}</b> ${w.s||w.k}</span>`:""}</div>`;
 };
 const head=n===0?(extra?"This one was good to go.":"Spot on. Nothing wrong with it.")
  :hit===n?(extra?"You found every slip, plus a line that was fine.":"You found every slip.")
  :hit?`You found ${hit} of ${n} slips.`:`There ${n===1?"was 1 slip":`were ${n} slips`} in this one.`;
 return `<div class="lesson-head"><h2>Spot the slip</h2><p>AI drafts sound sure of themselves, even when they're wrong. Compare each one with what the AI was given, and tap any line you wouldn't send. Some drafts might be fine.</p></div>
 <div class="score"><span>Draft <b>${s.i+1}</b> of ${D.length}: <b>${d.t}</b></span></div>
 <p class="ask">${d.ask}</p>
 <div class="mk"><section class="pane"><h3>${d.srcT}</h3><div class="given">${d.src.map(x=>`<p>${x}</p>`).join("")}</div></section>
 <section class="pane"><h3>${d.draftT}</h3><div class="lns">${d.lines.map(line).join("")}</div>
 ${s.shown?"":`<div class="nextrow">${btn("check","",s.on.length?`Check my ${s.on.length===1?"pick":s.on.length+" picks"}`:"Nothing wrong, send it")}</div>`}</section></div>
 ${s.shown?`<div class="fb" role="status"><h4 class="${hit===n&&!extra?"ok":"no"}">${head}</h4><p style="margin:0"><b>The habit:</b> ${d.habit}</p></div>
 <div class="nextrow">${btn("next","",s.i===D.length-1?"See how you went":"Next draft")}</div>`:""}
 <p class="src">Riverbend Community Church and everyone in it are made up. These drafts were written for this lesson, with the slips put in on purpose.</p>`;
}

function end(s){
 const found=s.res.reduce((a,r)=>a+r[0],0),extra=s.res.reduce((a,r)=>a+r[1],0),total=D.reduce((a,d)=>a+slips(d),0);
 return `<div class="w5e"><div class="lesson-head"><h2>You caught ${found} of ${total} slips</h2><p>${extra?`You also flagged ${extra===1?"one line that was":extra+" lines that were"} fine. Better that way round than the other.`:"And you didn't flag a single line that was fine."}</p></div>
 <h3>Before you hit send</h3>
 <ol class="steps3"><li><span><b>Scripture.</b> Have you read the words and the reference beside your own Bible?</span></li><li><span><b>Promises.</b> Does it say yes to anything you haven't agreed to?</span></li><li><span><b>Facts.</b> Do the days, times, names and numbers match what you gave it?</span></li><li><span><b>Extras.</b> Is there anything you didn't tell it?</span></li><li><span><b>The point.</b> Does it say what was meant, as well as what was said?</span></li></ol>
 <h3>Let every slip teach your prompt</h3>
 <p>When you fix a mistake by hand, only that draft gets better. Add a line to your prompt and the next draft can be better too.</p>
 <ol class="steps3"><li><span><b>Notice</b> what you had to fix.</span></li><li><span><b>Add one line</b> to your prompt that would have prevented it. Not sure what to write? Ask the AI: "What could I add to my prompt so you get this right first time?"</span></li><li><span><b>Try it again</b> and see if the slip is gone.</span></li><li><span><b>Save the better prompt</b> somewhere your team can find it, so nobody has to start from scratch.</span></li></ol>
 <h3>Five lines worth saving</h3>
 <dl class="fixes">${FIX.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>
 <div class="tmpl" id="tmpl" hidden>${LINES}</div>
 <div class="tip">Better prompts mean fewer slips, not zero. A person still reads it before it goes out.</div>
 <div class="nextrow"><button class="btn" data-copy="5">Copy the five lines</button>${btn("reset","","Play again","btn ghostbtn")}</div><p class="src" id="copied" role="status"></p>
 <h3>That's the course</h3><p>You know what AI is, what to keep out of it, how to ask, where your words go and how to check what comes back. Pick one small job this week and try it.</p></div>`;
}

window.W5={LINES,
 draw(app,S){const s=st(S);app.innerHTML=`<div class="w5">${s.i>=D.length?end(s):play(s)}</div>`},
 /* returns true when the page should go back to the top */
 click(act,v,S){
  const s=st(S);
  if(act==="line"){const j=+v;s.on=s.on.includes(j)?s.on.filter(x=>x!==j):[...s.on,j]}
  else if(act==="check"){const d=D[s.i],hit=s.on.filter(j=>d.lines[j][1].s).length;s.res[s.i]=[hit,s.on.length-hit];s.shown=true}
  else if(act==="next"){s.i++;s.on=[];s.shown=false;if(s.i>=D.length&&!S.done.includes(4))S.done.push(4);return true}
  else if(act==="reset"){S.w5=blank();return true}
  return false;
 }
};
}
