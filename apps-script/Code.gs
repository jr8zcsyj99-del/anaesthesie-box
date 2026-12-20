// Anästhesie BOX · Google Apps Script, V8
// Einmalig in Code.gs einfügen. Die Ordner-ID gehört nur ins persönliche Skript.
// Web-App zuerst mit Zugriff „Nur ich“ testen. Keine Freigaben werden verändert.
const ROOT_ID = 'ORDNER_ID';
function doGet() {
 return HtmlService.createHtmlOutput(PAGE_).setTitle('Anästhesie BOX')
 .addMetaTag('viewport','width=device-width, initial-scale=1')
 .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
function shared_(item) {
 const access=item.getSharingAccess();
 return access===DriveApp.Access.ANYONE_WITH_LINK || access===DriveApp.Access.ANYONE;
}
function room_(title){
 const rules=[[/davinci|da vinci|saal\s*1\b/i,'Da Vinci'],[/gef[aä]ß|gefaess/i,'Gefäßchirurgie'],[/vis[cz]eral/i,'Viszeralchirurgie'],[/trauma|unfall/i,'Unfallchirurgie'],[/neurochir/i,'Neurochirurgie'],[/plastisch/i,'Plastische Chirurgie'],[/\bhno\b/i,'HNO'],[/\bmkg\b/i,'MKG'],[/augen/i,'Augenchirurgie'],[/urolog|saal\s*10\b/i,'Urologie'],[/\bawr\b|aufwach/i,'Aufwachraum']];
 const found=rules.find(rule=>rule[0].test(title));
 return found?found[1]:'Weitere Saalstandards';
}
function getCatalog(){
 const root=DriveApp.getFolderById(ROOT_ID),rows=[];
 let errors=0;
 function scan(folder,group,label,depth){
   if(depth>8){errors++;return}
   const files=depth ? folder.getFilesByType(MimeType.PDF) : null;
   while(files && files.hasNext()){
     const f=files.next();
     try{
       if(f.isTrashed()||!shared_(f))continue;
       const title=f.getName().normalize('NFC').replace(/\.pdf$/i,'').trim();
       if(/^[_~.]/.test(title))continue;
       let name=group===1?room_(title):label, index=group;
       if(label==='Einarbeitung Pflege'){
         if(/pocket\s*guide.*einleitung/i.test(title)){name='Pocket Guide Einleitung';index=0}
         else if(/brosch.*erst.*tag/i.test(title)){name='Die ersten Tage';index=0}
       }
       rows.push({group:index,name,title,id:f.getId(),key:f.getResourceKey()||''});
     }catch(e){errors++}
   }
   const folders=folder.getFolders();
   while(folders.hasNext()){
    const sub=folders.next();
    try{
     const n=sub.getName().normalize('NFC').trim();
     if(sub.isTrashed()||/^[_~.]|^(archiv|entwürfe|privat)(\b|$)/i.test(n)||!shared_(sub))continue;
     const isRoom=group===1||(!depth&&/^saalstandards?\s*2027$/i.test(n));
     scan(sub,isRoom?1:2,depth?label+' › '+n:n,depth+1);
    }catch(e){errors++}
   }
 }
 scan(root,2,'Weitere Dokumente',0);
 rows.sort((a,b)=>a.group-b.group||a.name.localeCompare(b.name,'de')||a.title.localeCompare(b.title,'de',{numeric:true}));
 return {rows,errors};
}
const PAGE_ = `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#08494f"><title>Anästhesie BOX</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f4f8f8;color:#133841;font:17px/1.5 system-ui,sans-serif}main,header>div{max-width:980px;margin:auto;padding:20px}header{background:#08494f;color:white}header>div,.row,button,a{display:flex;align-items:center;gap:12px}header>div,.row{justify-content:space-between}h1,h2,p{margin:0}h1{font-size:clamp(21px,4vw,30px);letter-spacing:-.7px}h1 span{color:#8ce5cb}small{font-size:14px;color:#c5eae3}header button{border:1px solid #78b9b6;color:white;background:none;padding:10px 13px}input{width:100%;font:inherit;border:1px solid #bed3d4;border-radius:15px;padding:14px 18px;color:inherit;background:white}section{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px}h2{font-size:1.26rem;letter-spacing:-.45px;margin:26px 0 12px}button,a{appearance:none;cursor:pointer;font:inherit;font-weight:600;line-height:1.32;text-decoration:none;color:inherit;border:1px solid #dce8e7;border-radius:14px;padding:16px;background:white;text-align:left;overflow-wrap:anywhere;min-height:48px}section>*:after{content:'›';margin-left:auto;color:#337379;font-size:23px;font-weight:400}section>*:hover{border-color:teal;box-shadow:0 4px 12px #16374010}#start{grid-template-columns:1fr 1fr;margin-top:18px}#start button{background:#d6f1e9;border:none;min-height:98px;font-size:1.15rem}#start button+button{background:#e1ebfa;color:#233f69}a{background:#def1f1}footer{margin:30px 0;color:#52666e;font-size:15px}dialog{border:none;border-radius:22px;padding:24px;color:inherit;width:min(92vw,540px);max-height:85dvh}dialog::backdrop{background:#06272db3}dialog h2{margin:0}dialog p{margin:18px 0}dialog button{background:#08494f;color:white}li{margin:12px 0}button:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid #ce8c31}#empty{margin-top:20px}[hidden]{display:none!important}
@media(max-width:720px){section{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}main,header>div{padding:16px}section>*{font-size:1rem;padding:13px 10px;gap:4px;hyphens:auto}#start button{font-size:1.06rem}h2{font-size:1.17rem}}@media(max-width:355px){section,#start{grid-template-columns:1fr}#start button{min-height:62px}}
details{background:white;border:1px solid #dce8e7;border-radius:14px;min-width:0}summary{cursor:pointer;padding:15px;overflow-wrap:anywhere;font-weight:600}details[open]{grid-column:1/-1}details a{margin:8px;background:#f3f8f8;font-weight:500}section{align-items:start}section>details:after{display:none}#start a{background:#d6f1e9;min-height:84px}#start a+a{background:#e1ebfa}section>a{background:white}#topics>a{background:#def1f1}#status{font-size:15px;color:#365961}label{display:block;color:#08494f;font-weight:600}input[type=file]{font-size:15px;padding:10px;margin:6px 0}section:empty{display:none}#query{margin-bottom:10px}details[open] summary{color:#086c70}#start:empty{display:none}a:focus-visible,summary:focus-visible{outline:3px solid orange}#refresh{font-size:15px;padding:10px 14px}#status{flex:1}#state{display:flex;align-items:center;gap:8px}#rooms a{background:#fff}summary{min-height:54px}details a{font-size:1rem}#start a:first-child{background:#d6f1e9}#start a:nth-child(2){background:#e1ebfa}</style></head>
<body><header><div><div><h1>Anästhesie <span>BOX</span></h1><small>Anästhesiepflege</small></div><button id="size" aria-label="Größere Schrift" aria-pressed="false">Aa +</button></div></header>
<main><input id="query" type="search" aria-label="PDFs und Themen suchen" placeholder="PDF oder Fachbereich suchen">
<div id="state"><p id="status" role="status">PDFs werden geladen …</p><button id="refresh">Aktualisieren</button></div><div id="library"></div>
<p id="empty" hidden>Keine passenden Dokumente gefunden.</p><footer>Maßgeblich sind die freigegebenen SOPs im Curator.</footer></main>
<script>
const $=id=>document.getElementById(id);
const norm=s=>s.toLowerCase().normalize('NFC').replaceAll('ä','ae').replaceAll('ö','oe').replaceAll('ü','ue').replaceAll('ß','ss');
const titles=['','Saal- und Pflegestandards 2027','Medikamente & Fachwissen'];
let rows=[];
function link(name,url){let a=document.createElement('a');a.textContent=name;a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function show(){
 const q=norm($('query').value.trim()),root=$('library');root.replaceChildren();
 titles.forEach((title,g)=>{
 const s=document.createElement('section');s.id=['start','rooms','topics'][g];
 if(g===2&&norm('Medikamente Pharmakologie Narkose-Set').includes(q))s.append(link('Medikamente','https://fkt-anaesthesie-bwk-ulm.nessi1976.chatgpt.site'));
 const groups=new Map();
 for(const r of rows){
 if(r.group!==g||!norm([title,r.name,r.title,r.name==='Aufwachraum'?'AWR':''].join(' ')).includes(q))continue;
 if(!groups.has(r.name))groups.set(r.name,[]);groups.get(r.name).push(r)}
 for(const [name,docs] of groups){
 const pdf=(r,t)=>link(t,'https://drive.google.com/file/d/'+encodeURIComponent(r.id)+'/preview'+(r.key?'?resourcekey='+encodeURIComponent(r.key):''));
 if(docs.length===1){const r=docs[0];s.append(pdf(r,(q||g===2)&&name!==r.title?name+' · '+r.title:name));continue}
 const d=document.createElement('details'),head=document.createElement('summary');head.textContent=name+' ('+docs.length+')';d.append(head);d.open=!!q;
 for(const r of docs)d.append(pdf(r,r.title));s.append(d)}
 if(s.childElementCount){if(title){const h=document.createElement('h2');h.textContent=title;root.append(h)}root.append(s)}
 });$('empty').hidden=!!root.childElementCount
}
$('query').oninput=show;
document.querySelector('#size').onclick=function(){const big=this.getAttribute('aria-pressed')!=='true';this.setAttribute('aria-pressed',String(big));this.textContent=big?'Aa −':'Aa +';document.documentElement.style.fontSize=big?'125%':'';document.body.style.fontSize=big?'1rem':''};


function refresh(){
 $('refresh').disabled=true;$('status').textContent='PDFs werden geladen …';rows=[];show();
 google.script.run.withSuccessHandler(result=>{
 rows=result.rows;show();$('refresh').disabled=false;
 $('status').textContent=rows.length+' PDFs · '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+(result.errors?' · Einige Dateien oder Ordner konnten nicht geprüft werden.':'');
 }).withFailureHandler(()=>{$('refresh').disabled=false;$('status').textContent='Drive konnte nicht geladen werden. Bitte Zugang prüfen und erneut versuchen.'}).getCatalog()
}
$('refresh').onclick=refresh;refresh();
</script></body></html>`;
