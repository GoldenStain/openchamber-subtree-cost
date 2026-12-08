(()=>{var k="openchamber.sdk",R=1;var Tt=`
:root {
  /* Quiet at rest like the app's own thumbs; hover gives a clear grab target. */
  --oc-scrollbar-thumb: color-mix(in srgb, var(--oc-muted, currentColor) 18%, transparent);
  --oc-scrollbar-thumb-hover: color-mix(in srgb, var(--oc-muted, currentColor) 36%, transparent);
  scrollbar-gutter: stable;
}
* {
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
}
:hover, [data-oc-scrolling] {
  scrollbar-color: var(--oc-scrollbar-thumb) transparent;
}
/* Chromium's standard scrollbar properties otherwise override its pseudo-elements. */
@supports selector(::-webkit-scrollbar) {
  *, :hover, [data-oc-scrolling] { scrollbar-width: auto; scrollbar-color: auto; }
  ::-webkit-scrollbar { width: 6px; height: 6px; background: transparent; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background: transparent;
    border-radius: 999px;
    min-width: 24px;
    min-height: 24px;
  }
  :hover::-webkit-scrollbar-thumb, [data-oc-scrolling]::-webkit-scrollbar-thumb { background: var(--oc-scrollbar-thumb); }
  ::-webkit-scrollbar-thumb:hover { background: var(--oc-scrollbar-thumb-hover); }
  ::-webkit-scrollbar-corner { background: transparent; }
  ::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
}
@media (forced-colors: active) {
  *, :hover, [data-oc-scrolling] { scrollbar-color: auto; }
  ::-webkit-scrollbar-thumb, ::-webkit-scrollbar-thumb:hover { background: CanvasText; }
}
`;function ac(o){let c=o.documentElement;if(c.hasAttribute("data-oc-scrollbar-activity"))return;c.setAttribute("data-oc-scrollbar-activity","");let _=new WeakMap;o.addEventListener("scroll",(E)=>{let T=E.target===o?c:E.target;if(!(T instanceof Element))return;if(!T.hasAttribute("data-oc-scrolling"))T.setAttribute("data-oc-scrolling","");let f=_.get(T);if(f!==void 0)clearTimeout(f);_.set(T,setTimeout(()=>{_.delete(T),T.removeAttribute("data-oc-scrolling")},1000))},{capture:!0,passive:!0})}var ar=`(${ac.toString()})(document);`;var Et=128,St=65536;var Po=128;var Lo=65536;var dt=8000,it=192000,at=120000;var Ac=(o)=>{let c=[],_=0,E=0;return{push:(T)=>{c.push(T),E+=T.length;while(E-_>o&&c.length>1){let f=c.shift();E-=f?.length??0,_=0}},pull:(T)=>{let f=0;while(f<T.length&&c.length>0){let d=c[0],A=Math.min(T.length-f,d.length-_);if(T.set(d.subarray(_,_+A),f),f+=A,_+=A,_>=d.length)c.shift(),E-=d.length,_=0}T.fill(0,f)},clear:()=>{c.length=0,_=0,E=0},get size(){return E-_}}};var pc=/^[a-z][a-z0-9-]{0,39}$/;var sc=(o)=>Object(o)===o&&!Array.isArray(o),At=(o,c)=>Object.keys(o).every((_)=>c.includes(_)),fc=(o)=>String(o)===o&&o.length>=1&&o.length<=60,Oc=(o)=>String(o)===o&&o.length>=1&&o.length<=80,kc=(o)=>{if(!Array.isArray(o)||o.length>4)return!1;let c=new Set;for(let _ of o){if(!sc(_)||!pc.test(_.id)||!fc(_.label))return!1;if(_.disabled!==void 0&&_.disabled!==!0&&_.disabled!==!1)return!1;if(c.has(_.id))return!1;if(c.add(_.id),_.kind==="button"){if(!At(_,["kind","id","label","disabled"]))return!1;continue}if(_.kind!=="select"||!At(_,["kind","id","label","value","options","disabled"]))return!1;if(!Oc(_.value)||!Array.isArray(_.options)||_.options.length<1||_.options.length>16)return!1;let E=new Set;for(let T of _.options){if(!sc(T)||!At(T,["value","label"])||!Oc(T.value)||!fc(T.label)||E.has(T.value))return!1;E.add(T.value)}if(!E.has(_.value))return!1}return!0};var Rc=["{id}","{segment}","{segments+}"];var __=new Set(Rc);var Uc=["turn-finished","turn-failed","permission-asked","question-asked","turn-started","session-created","session-archived","session-deleted"];var d_=new Set(Uc);var Xo=20000000,Vo=256;var st=(o)=>("bytes"in o)?o.bytes.byteLength:o.content.length,xc=(o,c)=>{if(o.path!==c.path||o.readOnly!==c.readOnly)return!1;if(o.encoding==="text"||c.encoding==="text")return o.encoding==="text"&&c.encoding==="text"&&o.content===c.content;if(o.bytes.byteLength!==c.bytes.byteLength)return!1;for(let _=0;_<o.bytes.byteLength;_+=1)if(o.bytes[_]!==c.bytes[_])return!1;return!0};var Ic=/^[A-Za-z0-9_-]{1,80}$/;var Mc=["left","right","top","bottom"];var bc=(o,c=0,_={remaining:16000})=>{if(--_.remaining<0||c>=32)return!1;if(o===null)return!0;let E=Array.isArray(o)?o:Object(o)===o?Object.values(o):[];for(let T of E)if(!bc(T,c+1,_))return!1;return!0},ft=(o)=>{if(o===null||o===!0||o===!1)return!0;if(Array.isArray(o))return Object.keys(o).every((c)=>/^(0|[1-9]\d*)$/.test(c)&&Number(c)<o.length)&&o.every(ft);if(Object(o)===o){let c=Object.getPrototypeOf(o);return(c===null||c===Object.prototype)&&Object.values(o).every(ft)}return String(o)===o||Number.isFinite(o)},Ot=(o)=>{try{if(String(o.id)!==o.id||!Ic.test(o.id)||!Number.isFinite(o.anchor.x)||Math.abs(o.anchor.x)>1e5||!Number.isFinite(o.anchor.y)||Math.abs(o.anchor.y)>1e5||!Number.isFinite(o.anchor.width)||!Number.isFinite(o.anchor.height)||o.anchor.width<=0||o.anchor.height<=0||o.anchor.width>1e5||o.anchor.height>1e5||!Number.isInteger(o.width)||o.width<160||o.width>640||!Number.isInteger(o.height)||o.height<48||o.height>480||o.side!==void 0&&!Mc.includes(o.side)||o.focus!==void 0&&o.focus!==!0&&o.focus!==!1||!bc(o.data)||!ft(o.data))return!1;return JSON.stringify(o.data).length<=16000}catch{return!1}};var Cc=/^[0-9a-f]{7,64}$/i,ec=(o)=>Cc.test(o),pt=255,lc=(o,c,_)=>({openSurface:(E,T)=>o({channel:k,v:R,type:"open-surface",id:c(),payload:T===void 0?{surfaceId:E}:{surfaceId:E,options:T}}),openCommit:(E)=>ec(E)?o({channel:k,v:R,type:"open-commit",id:c(),payload:{sha:E}}):_("Commit id must be 7 to 64 hex characters."),openWalkthrough:({base:E})=>{let T=E.trim();if(!T||T.length>pt)return _(`Base must contain 1 to ${pt} characters.`);return o({channel:k,v:R,type:"open-walkthrough",id:c(),payload:{base:T}})}});var Rt=2000;var Nc=["file","directory","other","missing"],Ut=(o)=>Boolean(o&&"sessionId"in o),xt=(o)=>Boolean(o&&"sent"in o&&!("sessionId"in o));var Do=500,mo=32000,$c=16000,gc=128,Gc=200,uo=2000,Pc=16000,Lc=80,Xc=200,Vc=16000;var Dc=2000;var It=20000,wo=1024,Wo=2000000;var yo=64000,Bo=8000,Mt=4000;var bt=960000;var mc=999,uc=1e4,eo=500,wc=["HOST_UNAVAILABLE","HOST_TIMEOUT","HOST_REJECTED","DISCONNECTED","DISABLED","BAD_PATH","NO_INTEGRATION","NO_SERVICE","SERVICE_FAILED","REQUEST_FAILED","RESPONSE_TOO_LARGE","NO_SESSION","SESSION_BUSY","NOT_GRANTED","NO_DIRECTORY","NOT_FOUND","FILE_TOO_LARGE","DENIED","NO_MODEL","MODEL_FAILED","UNSUPPORTED"],Wc=["stopped","starting","ready","failed"],Ir=new Set(wc),yc=(o)=>Ir.has(o),Bc=(o)=>o&&yc(o)?o:"HOST_REJECTED",ao=(o)=>{if(o===void 0)return!1;if(o===null||o===!0||o===!1)return!0;if(String(o)===o)return!0;if(Number(o)===o)return Number.isFinite(o);if(Array.isArray(o))return o.every(ao);if(Object(o)===o)return Object.values(o).every(ao);return!1},Kc=(o)=>ao(o)&&JSON.stringify(o).length<=Vc,hc=(o)=>o?.trim().slice(0,Xc)??"",to=(o)=>{let c=o.id.trim().slice(0,gc),_=o.title.trim().slice(0,Gc),E=o.url.trim().slice(0,uo),T=o.text?.trim().slice(0,Pc),f=o.author?.trim().slice(0,Lc),d=o.kind==="pull"?"pull":"issue",A={providerId:o.providerId.trim(),id:c,title:_||c,url:E,kind:d};if(T)A.text=T;if(f)A.author=f;if(d==="pull"){let $=hc(o.branches?.head),m=hc(o.branches?.base);if($&&m)A.branches={head:$,base:m}}if(Kc(o.data))A.data=o.data;return A},Ct=(o)=>{let c=to(o);if(o.projectId)c.projectId=o.projectId;if(o.navigation)c.navigation=o.navigation;if(o.worktree)c.worktree=o.worktree;return c},et=(o)=>{let c={text:o.text.trim().slice(0,$c)};if(o.send)c.send=!0;return c},lt=(o)=>{if(o===null||!Number.isFinite(o))return null;return Math.min(mc,Math.max(0,Math.round(o)))},ht=(o)=>{if(!Number.isFinite(o))return 0;return Math.min(uc,Math.max(0,Math.ceil(o)))};var Ao=(o)=>o.length>0&&o.length<=wo&&!o.includes("\x00")&&!o.includes("\\");var Ko=(o)=>{if(!o.startsWith("/")||o.includes("\x00")||o.includes("\\")||o.includes("://"))return!1;if(o.length>Dc)return!1;return!o.split("/").some((_)=>_==="."||_==="..")},Mr=new Set(Wc),Nt=(o)=>Boolean(o&&"status"in o&&Mr.has(String(o.status))&&!("body"in o)),Fo=(o)=>Boolean(o&&"status"in o&&"body"in o&&Number.isInteger(o.status)),$t=(o)=>Boolean(o&&"content"in o&&String(o.content)===o.content),gt=(o)=>Boolean(o&&"written"in o&&o.written===!0),Gt=(o)=>Boolean(o&&"entries"in o&&Array.isArray(o.entries)),br=new Set(Nc),Pt=(o)=>Boolean(o&&"kind"in o&&"size"in o&&br.has(String(o.kind))&&Number.isFinite(o.size)),Lt=(o)=>Boolean(o&&"text"in o&&String(o.text)===o.text&&!("status"in o)),Cr=new Set(["workspace","shells","ready","directory","session","connection","settings","session-lifecycle","item","resolve","action","service-event","status-control-event","popover-closed","file-open","file-snapshot","file-saved","generate-late","microphone-audio","microphone-ended"]),er=(o)=>Object(o)===o?o:null,kt=(o)=>String(o)===o&&o.length>0,lr=(o)=>{if(!kt(o.id))return null;if(o.ok===!0){let c={channel:k,v:R,type:"result",id:o.id,ok:!0};if(Object(o.payload)===o.payload)c.payload=o.payload;return c}if(o.ok===!1&&kt(o.error))return{channel:k,v:R,type:"result",id:o.id,ok:!1,error:o.error,code:Bc(kt(o.code)?o.code:void 0)};return null},Xt=(o)=>{let c=er(o);if(!c||c.channel!==k||c.v!==R)return null;if(c.type==="result")return lr(c);if(!Cr.has(String(c.type))||Object(c.payload)!==c.payload)return null;return c};var Fc=(o,c,_,E)=>{let T={channel:k,v:R},f=(A)=>A!==void 0&&(!A.trim()||A.length>1024),d=()=>_("UNSUPPORTED","This OpenChamber cannot target a session or remove a link.");return{sessionLink:(A)=>{if(f(A.sessionId))return _("HOST_REJECTED","Identity must contain 1 to 1024 characters.");if(A.sessionId!==void 0&&!E())return d();return o({...T,type:"session-link",id:c(),payload:{...to(A),sessionId:A.sessionId}})},sessionUnlink:({url:A,sessionId:$})=>{if(f($))return _("HOST_REJECTED","Identity must contain 1 to 1024 characters.");if(!E())return d();let m=A.trim().slice(0,uo);if(!m)return _("BAD_PATH","A link URL is required.");return o({...T,type:"session-unlink",id:c(),payload:{url:m,sessionId:$}})}}};var Hc=(o)=>{if(!o||Object(o)!==o)return!1;let c=o;if(c.kind==="image"){let _=String(c.mime),E=String(c.dataUrl),T=c.background===null?null:String(c.background);return _===c.mime&&_.length>0&&E===c.dataUrl&&E.startsWith("data:")&&(T===null||T===c.background)}if(c.kind==="symbol"){let _=String(c.symbol),E=c.color===null?null:String(c.color);return _===c.symbol&&_.length>0&&(E===null||E===c.color)}return!1};var zc=(o,c,_,E)=>{let T={channel:k,v:R},f=async(d)=>{if(d.kind!=="projects")_(d.projectId);let A=await o({...T,type:"workspace-read",id:c(),payload:d});if(!A||!("kind"in A)||!("state"in A)||A.kind!==d.kind)return E("Host did not return workspace data.");return A};return{listProjects:async()=>{let d=await f({kind:"projects"});if(d.kind!=="projects")return E("Expected projects.");return d},getProjectIcon:async(d)=>{_(d);let A=await o({...T,type:"project-icon",id:c(),payload:{projectId:d}});if(!Hc(A))return E("Host did not return a project icon.");return A},listWorktrees:async(d)=>{let A=await f({kind:"worktrees",projectId:d});if(A.kind!=="worktrees")return E("Expected worktrees.");return A},listSessions:async(d)=>{let A=await f({kind:"sessions",projectId:d});if(A.kind!=="sessions")return E("Expected sessions.");return A}}};var Yc=(o)=>("key"in o)&&("metaKey"in o)&&("ctrlKey"in o),hr=(o)=>(o.metaKey||o.ctrlKey)&&!o.altKey&&!o.shiftKey&&o.key.toLowerCase()==="s";class a extends Error{code;constructor(o,c){super(c);this.name="HostRequestError",this.code=o}}var jc=()=>Promise.reject(new a("BAD_PATH",'Request path must start with "/" and stay on the declared origin.')),Ho=()=>Promise.reject(new a("BAD_PATH",`File path must be 1 to ${wo} characters without NUL or backslash.`)),zo=(o)=>{if(o===void 0)return;if(Object(o)!==o||Array.isArray(o)||o.scope!==void 0&&o.scope!=="instance"&&o.scope!=="device")throw new a("HOST_REJECTED",'Storage scope must be "instance" or "device".');return o.scope==="device"?"device":void 0},p=(o)=>{return o.value+=1,`oc-${o.value}`},Vt=(o={})=>{let c=o.target??("window"in globalThis?window:null);if(!c)throw new a("HOST_UNAVAILABLE","No window. connectHost runs in a browser frame.");let _=o.acceptSource??((t)=>t===c.parent),E=o.requestTimeoutMs??It,T=new Set,f=new Set,d=new Set,A=new Set,$=new Set,m=new Set,Z=new Set,q=new Set,v=new Set,u=new Set,oo=new Set,no=new Set,tt=[],Uo=null,xo=null,ho=new Set,No=new Set,Io=null,Mo=null,ct=!1,To=new Map,Eo=new Map,So=new Map,F=!1,O={value:0},s=null,Y=null,bo=!1,Co=!1,vt=null,w=null,oc=(t)=>{if(!t)return null;return{sessionId:t.id,phase:t.busy?"started":"completed"}},L=(t)=>{c.parent.postMessage(t,"*")},tc=()=>{if(F||c.parent===c||no.size===0||s?.features?.lateGenerateResults!==!0)return;L({channel:k,v:R,type:"generate-late-listen"})},I=(t,r)=>{for(let i of t)try{i(r)}catch(S){console.error(S)}},cc=(t)=>{if(!(t instanceof MessageEvent))return;if(!_(t.source))return;let r=Xt(t.data);if(!r)return;if(r.type==="workspace"){let S=Eo.get(r.payload.subscriptionId);if(S)I([S],r.payload.snapshot);return}if(r.type==="shells"){let S=So.get(r.payload.subscriptionId);if(S)I([S],r.payload.snapshot);return}if(r.type==="microphone-audio"){w?.queue.push(r.payload.samples);return}if(r.type==="microphone-ended"){let S=w;if(!S)return;w=null,S.release(),I(S.endedListeners,r.payload.reason);return}if(r.type==="ready"){if(s=r.payload,Y=oc(r.payload.session),I(T,r.payload),I(f,r.payload.directory),I(d,r.payload.session),Y)I(A,Y);if(I($,r.payload.connection),I(m,r.payload.settings),I(Z,r.payload.item),r.payload.block)I(q,r.payload.block);tc();return}if(r.type==="service-event"){I(v,r.payload);return}if(r.type==="generate-late"){if(no.size===0)tt.push(r.payload);else I(no,r.payload);return}if(r.type==="directory"){if(s)s={...s,directory:r.payload.directory};I(f,r.payload.directory);return}if(r.type==="session"){if(s)s={...s,session:r.payload.session};if(!r.payload.session)Y=null;else if(Y?.sessionId!==r.payload.session.id)Y=oc(r.payload.session);I(d,r.payload.session);return}if(r.type==="session-lifecycle"){Y=r.payload,I(A,r.payload);return}if(r.type==="connection"){if(s)s={...s,connection:r.payload.connection};I($,r.payload.connection);return}if(r.type==="settings"){if(s)s={...s,settings:r.payload.settings};I(m,r.payload.settings);return}if(r.type==="item"){if(s)s={...s,item:r.payload.item};I(Z,r.payload.item);let S=t.ports[0];S?.postMessage(null),S?.close();return}if(r.type==="status-control-event"){I(u,r.payload);return}if(r.type==="popover-closed"){I(oo,r.payload);return}if(r.type==="action"){let S=(x)=>{if(!F)L({channel:k,v:R,type:"action-result",id:r.id,payload:x})},U=xo;if(!U){S({ok:!1,error:"This extension does not handle background actions."});return}Promise.resolve().then(()=>U(r.payload)).then(()=>S({ok:!0}),(x)=>{let M=(x instanceof Error?x.message:String(x)).trim();S({ok:!1,error:(M||"Action failed.").slice(0,eo)})});return}if(r.type==="file-open"){let S=r.payload;if(Mo&&xc(Mo,S))return;Mo=S,I(ho,r.payload);return}if(r.type==="file-saved"){I(No,r.payload.version);return}if(r.type==="file-snapshot"){let S=(M)=>{if(!F)L({channel:k,v:R,type:"file-snapshot-result",id:r.id,payload:M})},U=(M)=>S({error:(M.trim()||"Could not read the edited file.").slice(0,eo)}),x=Io;if(!x){U("This extension does not edit files.");return}Promise.resolve().then(()=>x(r.payload.purpose)).then((M)=>{if(st(M)>Xo){U(`The file is over ${Xo} ${"bytes"in M?"bytes":"characters"}.`);return}if(M.version.length>Vo){U(`The snapshot version is over ${Vo} characters.`);return}S({snapshot:"bytes"in M?{bytes:M.bytes,version:M.version}:{content:M.content,version:M.version}})},(M)=>U(M instanceof Error?M.message:String(M)));return}if(r.type==="resolve"){let S=(x)=>{L({channel:k,v:R,type:"resolve-result",id:r.id,payload:x})},U=Uo;if(!U){S({error:"This extension does not resolve commands."});return}Promise.resolve().then(()=>U(r.payload)).then((x)=>S({item:x?to(x):null}),(x)=>{let M=(x instanceof Error?x.message:String(x)).trim();S({error:(M||"Command failed.").slice(0,eo)})});return}let i=To.get(r.id);if(!i)return;if(clearTimeout(i.timer),To.delete(r.id),r.ok){i.resolve(r.payload);return}i.reject(new a(r.code,r.error))};c.addEventListener("message",cc),L({channel:k,v:R,type:"hello"});let g=(t,r=E)=>{if(F||c.parent===c)return Promise.reject(new a("HOST_UNAVAILABLE","No host frame. This page is not in an iframe."));return new Promise((i,S)=>{let U=setTimeout(()=>{To.delete(t.id),S(new a("HOST_TIMEOUT","Host did not answer in time."))},r);To.set(t.id,{resolve:i,reject:S,timer:U}),L(t)})},h=(t)=>g(t).then(()=>{return}),l={channel:k,v:R},rt=(t)=>{if(!F&&c.parent!==c)L(t)},rc=()=>rt({...l,type:"file-save"}),_t=()=>{if(!F&&c.parent!==c)L({...l,type:"microphone-close",id:p(O)})},dr=async()=>{if(w)throw new a("HOST_REJECTED","The microphone is already open in this frame.");if(s?.features?.microphone!==!0)throw new a("UNSUPPORTED","This OpenChamber cannot share the microphone with extensions.");let t=globalThis.AudioContext;if(typeof t!=="function")throw new a("UNSUPPORTED","This frame has no Web Audio.");let r=new t;if(r.sampleRate<dt||r.sampleRate>it)throw r.close().catch(()=>{return}),new a("UNSUPPORTED",`Audio at ${r.sampleRate} Hz is not supported.`);let i=r.state==="suspended"?r.resume().catch(()=>{return}):void 0,S=Ac(Math.round(r.sampleRate/4)),U=r.createScriptProcessor(1024,1,1);U.onaudioprocess=(B)=>S.pull(B.outputBuffer.getChannelData(0));let x=r.createMediaStreamDestination();U.connect(x);let M=new Set,io={queue:S,endedListeners:M,release:()=>{U.onaudioprocess=null,U.disconnect(),S.clear();for(let B of x.stream.getTracks())B.stop();r.close().catch(()=>{return})}};w=io;try{let B=await g({...l,type:"microphone-open",id:p(O),payload:{sampleRate:r.sampleRate}},at);if(!B||!("opened"in B)||B.opened!==!0)throw new a("HOST_REJECTED","Host did not open the microphone.");if(await i,w!==io)throw new a("DISCONNECTED","The microphone closed while it was opening.")}catch(B){if(w===io)w=null;throw io.release(),_t(),B}return{stream:x.stream,close:()=>{if(w!==io)return;w=null,io.release(),_t()},onEnded:(B)=>{return M.add(B),()=>{M.delete(B)}}}},_c=(t)=>{if(!Yc(t)||!hr(t))return;t.preventDefault(),rc()},nc=(t)=>{if(!Yc(t)||t.key!=="Escape"||s?.surface!=="popover"||!s.popover)return;t.preventDefault(),dc(s.popover.id,"escape").catch(()=>{return})},$o=()=>{let t=s?.surface==="popover"?s.popover:void 0;if(!t)return;let r=bo||Co;if(vt===r)return;vt=r,ic(t.id,r).catch(()=>{return})},go=()=>{if(s?.surface!=="popover"||bo)return;bo=!0,$o()},Tc=(t)=>{if(s?.surface!=="popover"||t.relatedTarget!==null||!bo)return;bo=!1,$o()},Ec=()=>{if(s?.surface!=="popover"||Co)return;Co=!0,$o()},Sc=()=>{if(s?.surface!=="popover"||!Co)return;Co=!1,$o()},H=(t,r=1024)=>{if(!t.trim()||t.length>r)throw new a("HOST_REJECTED",`Identity must contain 1 to ${r} characters.`)},nt=async(t,r)=>{if(t.kind!=="projects")H(t.projectId);let i=p(O);Eo.set(i,r);try{await h({...l,type:"workspace-subscribe",id:p(O),payload:{subscriptionId:i,query:t}})}catch(S){if(Eo.delete(i),!F)L({...l,type:"workspace-unsubscribe",id:p(O),payload:{subscriptionId:i}});throw S}return()=>{if(!Eo.delete(i)||F)return;L({...l,type:"workspace-unsubscribe",id:p(O),payload:{subscriptionId:i}})}},ir=async(t,r)=>{if(t.kind==="session")H(t.sessionId);if(t.kind==="project")H(t.projectId);let i=p(O);So.set(i,r);try{await h({...l,type:"shells-subscribe",id:p(O),payload:{subscriptionId:i,scope:t}})}catch(S){if(So.delete(i),!F)L({...l,type:"shells-unsubscribe",id:p(O),payload:{subscriptionId:i}});throw S}return()=>{if(!So.delete(i)||F)return;L({...l,type:"shells-unsubscribe",id:p(O),payload:{subscriptionId:i}})}},Go=async(t)=>{if("key"in t&&(t.key.length===0||t.key.length>Et))throw new a("HOST_REJECTED","Storage key must contain 1 to 128 characters.");if(t.op==="set"&&!ao(t.value))throw new a("HOST_REJECTED","Storage values must be JSON.");if(t.op==="set"&&new TextEncoder().encode(JSON.stringify(t.value)).length>St)throw new a("HOST_REJECTED","Storage value exceeds 64 KiB.");if(t.scope==="device"&&s?.features?.deviceStorage!==!0)throw new a("UNSUPPORTED","This host does not support device storage.");let r=await g({...l,type:"storage",id:p(O),payload:t});if(!r||!("storage"in r)||r.op!==t.op)throw new a("HOST_REJECTED","Host did not return storage data.");return r},dc=(t,r)=>s?.features?.popovers!==!0&&!(s?.surface==="popover"&&s.popover?.id===t)?Promise.reject(new a("UNSUPPORTED","This host does not support popovers.")):h({...l,type:"popover-close",id:p(O),payload:r?{id:t,reason:r}:{id:t}}),ic=(t,r)=>s?.features?.popovers!==!0&&!(s?.surface==="popover"&&s.popover?.id===t)?Promise.reject(new a("UNSUPPORTED","This host does not support popovers.")):h({...l,type:"popover-anchor",id:p(O),payload:{id:t,active:r}});return c.addEventListener("keydown",nc,!0),c.addEventListener("pointerover",go),c.addEventListener("pointermove",go),c.addEventListener("pointerout",Tc),c.addEventListener("focus",Ec),c.addEventListener("blur",Sc),{onAction:(t)=>{return xo=t,()=>{if(xo===t)xo=null}},...zc(g,()=>p(O),H,(t)=>Promise.reject(new a("HOST_REJECTED",t))),onProjects:(t)=>nt({kind:"projects"},(r)=>{if(r.kind==="projects")t(r)}),onWorktrees:(t,r)=>nt({kind:"worktrees",projectId:t},(i)=>{if(i.kind==="worktrees")r(i)}),onSessions:(t,r)=>nt({kind:"sessions",projectId:t},(i)=>{if(i.kind==="sessions")r(i)}),onRunningShells:(t,r)=>ir(t,r),readShellOutput:async(t,r)=>{H(t,Po);let i=r?.cursor;if(i!==void 0&&(!Number.isInteger(i)||i<0))throw new a("HOST_REJECTED","Shell output cursor must be a non-negative integer.");let S=r?.tailBytes;if(S!==void 0&&(!Number.isInteger(S)||S<1||S>Lo))throw new a("HOST_REJECTED",`Shell output tailBytes must be an integer between 1 and ${Lo}.`);let x=await g({...l,type:"shell-output",id:p(O),payload:{shellId:t,cursor:i,tailBytes:S}});if(!x||typeof x.output!=="string"||!Number.isFinite(x.cursor))throw new a("HOST_REJECTED","Host did not return shell output.");return x},stopShell:async(t)=>{if(H(t,Po),(await g({...l,type:"shell-stop",id:p(O),payload:{shellId:t}}))?.stopped!==!0)throw new a("HOST_REJECTED","Host did not stop the shell.");return{stopped:!0}},openSession:async(t,r)=>{H(t),await h({...l,type:"open-session",id:p(O),payload:{sessionId:t,messageId:r?.messageId}})},storage:{get:async(t,r)=>{let i=zo(r),S={op:"get",key:t};if(i)S.scope=i;let U=await Go(S);return U.op==="get"&&U.found?U.value:void 0},set:async(t,r,i)=>{let S=zo(i),U={op:"set",key:t,value:r};if(S)U.scope=S;await Go(U)},delete:async(t,r)=>{let i=zo(r),S={op:"delete",key:t};if(i)S.scope=i;await Go(S)},keys:async(t)=>{let r=zo(t),i={op:"keys"};if(r)i.scope=r;let S=await Go(i);if(S.op!=="keys")throw new a("HOST_REJECTED","Expected storage keys.");return S.keys}},onReady:(t)=>{if(T.add(t),s)t(s);return()=>{T.delete(t)}},onDirectory:(t)=>{if(f.add(t),s)t(s.directory);return()=>{f.delete(t)}},onSession:(t)=>{if(d.add(t),s)t(s.session);return()=>{d.delete(t)}},onSessionLifecycle:(t)=>{if(A.add(t),Y)t(Y);return()=>{A.delete(t)}},onConnection:(t)=>{if($.add(t),s)t(s.connection);return()=>{$.delete(t)}},onSettings:(t)=>{if(m.add(t),s)t(s.settings);return()=>{m.delete(t)}},onItem:(t)=>{if(Z.add(t),s)t(s.item);return()=>{Z.delete(t)}},onBlock:(t)=>{if(q.add(t),s?.block)t(s.block);return()=>{q.delete(t)}},onServiceEvent:(t)=>{return v.add(t),()=>{v.delete(t)}},onStatusControl:(t)=>{return u.add(t),()=>{u.delete(t)}},onPopoverClosed:(t)=>{return oo.add(t),()=>{oo.delete(t)}},setStatusControls:(t)=>{if(s?.features?.statusControls!==!0)return Promise.reject(new a("UNSUPPORTED","This host does not support status controls."));if(!kc(t))return Promise.reject(new a("HOST_REJECTED","Status controls must have unique bounded ids and valid selected options."));return h({...l,type:"status-controls",id:p(O),payload:{controls:t}})},openPopover:(t)=>{if(s?.features?.popovers!==!0)return Promise.reject(new a("UNSUPPORTED","This host does not support popovers."));if(!Ot(t))return Promise.reject(new a("HOST_REJECTED","Popover requests need bounded geometry and JSON data."));return h({...l,type:"popover-open",id:p(O),payload:t})},closePopover:dc,setPopoverAnchorActive:ic,onResolve:(t)=>{return Uo=t,()=>{if(Uo===t)Uo=null}},toast:(t)=>{let r=t.message.trim();if(!r||r.length>Do)return Promise.reject(new a("HOST_REJECTED",`Toast message must contain 1 to ${Do} characters.`));if(t.copy&&t.copy!==!0&&(!t.copy.text.length||t.copy.text.length>mo))return Promise.reject(new a("HOST_REJECTED",`Toast copy text must contain 1 to ${mo} characters.`));return h({channel:k,v:R,type:"toast",id:p(O),payload:{...t,message:r}})},openUrl:(t)=>h({channel:k,v:R,type:"open-url",id:p(O),payload:{url:t}}),...lc(h,()=>p(O),(t)=>Promise.reject(new a("HOST_REJECTED",t))),answerBlock:(t)=>h({channel:k,v:R,type:"block-answer",id:p(O),payload:{text:t.trim().slice(0,Rt)}}),writeClipboard:(t)=>h({channel:k,v:R,type:"clipboard-write",id:p(O),payload:{text:t}}),compose:(t)=>h({channel:k,v:R,type:"compose",id:p(O),payload:t}),attach:(t)=>h({channel:k,v:R,type:"attach",id:p(O),payload:to(t)}),startSession:async(t)=>{if(t.projectId!==void 0)H(t.projectId);let r=t.worktree;if(r&&r!==!0)if(r.kind==="existing")H(r.directory);else{if(r.name!==void 0)H(r.name,200);if(r.baseBranch!==void 0)H(r.baseBranch,200)}let i=await g({channel:k,v:R,type:"start-session",id:p(O),payload:Ct(t)},o.requestTimeoutMs??180000);if(!Ut(i))throw new a("HOST_REJECTED","Host did not return a session.");return i},prompt:(t)=>g({channel:k,v:R,type:"prompt",id:p(O),payload:et(t)}).then((r)=>{if(!xt(r))throw new a("HOST_REJECTED","Host did not return a prompt result.");return r}),...Fc(h,()=>p(O),(t,r)=>Promise.reject(new a(t,r)),()=>s?.features?.sessionLinks===!0),close:()=>h({channel:k,v:R,type:"close",id:p(O)}),oauthStart:()=>h({channel:k,v:R,type:"oauth-start",id:p(O)}),oauthDisconnect:()=>h({channel:k,v:R,type:"oauth-disconnect",id:p(O)}),request:(t)=>(Ko(t.path)?g({channel:k,v:R,type:"request",id:p(O),payload:t}):jc()).then((r)=>{if(!Fo(r))throw new a("HOST_REJECTED","Host request result was empty.");return r}),serviceRequest:(t)=>(Ko(t.path)?g({channel:k,v:R,type:"service-request",id:p(O),payload:t}):jc()).then((r)=>{if(!Fo(r))throw new a("HOST_REJECTED","Host service request result was empty.");return r}),serviceStatus:()=>g({channel:k,v:R,type:"service-status",id:p(O)}).then((t)=>{if(!Nt(t))throw new a("HOST_REJECTED","Host did not return service status.");return t}),readFile:(t)=>(Ao(t)?g({channel:k,v:R,type:"file-read",id:p(O),payload:{path:t}}):Ho()).then((r)=>{if(!$t(r))throw new a("HOST_REJECTED","Host did not return file content.");return r}),writeFile:(t,r)=>{if(!Ao(t))return Ho();if(r.length>Wo)return Promise.reject(new a("FILE_TOO_LARGE",`Content is over ${Wo} characters.`));return g({channel:k,v:R,type:"file-write",id:p(O),payload:{path:t,content:r}}).then((i)=>{if(!gt(i))throw new a("HOST_REJECTED","Host did not confirm the write.");return i})},listDir:(t)=>(Ao(t)?g({channel:k,v:R,type:"file-list",id:p(O),payload:{path:t}}):Ho()).then((r)=>{if(!Gt(r))throw new a("HOST_REJECTED","Host did not return directory entries.");return r}),stat:(t)=>(Ao(t)?g({channel:k,v:R,type:"file-stat",id:p(O),payload:{path:t}}):Ho()).then((r)=>{if(!Pt(r))throw new a("HOST_REJECTED","Host did not return file status.");return r}),generate:(t)=>{let r=t.prompt.trim(),i=t.system?.trim();if(r.length===0||r.length>yo)return Promise.reject(new a("HOST_REJECTED",`Prompt must be 1 to ${yo} characters.`));if(i!==void 0&&(i.length===0||i.length>Bo))return Promise.reject(new a("HOST_REJECTED",`System prompt must be 1 to ${Bo} characters.`));let S=t.maxOutputTokens===void 0?void 0:Math.min(Mt,Math.max(1,Math.floor(t.maxOutputTokens)));if(S!==void 0&&!Number.isFinite(S))return Promise.reject(new a("HOST_REJECTED","maxOutputTokens must be a number."));let U={prompt:r};if(i!==void 0)U.system=i;if(S!==void 0)U.maxOutputTokens=S;return g({channel:k,v:R,type:"generate",id:p(O),payload:U},o.requestTimeoutMs??bt).then((x)=>{if(!Lt(x))throw new a("HOST_REJECTED","Host did not return generated text.");return x})},onLateGenerateResult:(t)=>{no.add(t);for(let r of tt.splice(0))I([t],r);return tc(),()=>{no.delete(t)}},openMicrophone:dr,setBadge:(t)=>h({channel:k,v:R,type:"badge",id:p(O),payload:{count:lt(t)}}),setHeight:(t)=>h({channel:k,v:R,type:"resize",id:p(O),payload:{height:ht(t)}}),onFileOpen:(t)=>{if(ho.add(t),!ct)ct=!0,c.addEventListener("keydown",_c,!0);if(Mo)t(Mo);return()=>{ho.delete(t)}},onFileSnapshot:(t)=>{return Io=t,()=>{if(Io===t)Io=null}},onFileSaved:(t)=>{return No.add(t),()=>{No.delete(t)}},reportFileChange:(t)=>rt({...l,type:"file-change",payload:{dirty:t.dirty,edited:t.edited}}),requestFileSave:rc,reportFileUnsupported:()=>rt({...l,type:"file-unsupported"}),dispose:()=>{for(let t of Eo.keys())L({...l,type:"workspace-unsubscribe",id:p(O),payload:{subscriptionId:t}});Eo.clear();for(let t of So.keys())L({...l,type:"shells-unsubscribe",id:p(O),payload:{subscriptionId:t}});if(So.clear(),w)_t(),w.release(),w=null;if(F=!0,Uo=null,xo=null,Io=null,ho.clear(),No.clear(),ct)c.removeEventListener("keydown",_c,!0);c.removeEventListener("message",cc),c.removeEventListener("keydown",nc,!0),c.removeEventListener("pointerover",go),c.removeEventListener("pointermove",go),c.removeEventListener("pointerout",Tc),c.removeEventListener("focus",Ec),c.removeEventListener("blur",Sc);for(let t of To.values())clearTimeout(t.timer),t.reject(new a("HOST_UNAVAILABLE","Host client was disposed."));To.clear(),T.clear(),f.clear(),d.clear(),A.clear(),$.clear(),m.clear(),Z.clear(),q.clear(),v.clear(),u.clear(),oo.clear(),no.clear(),tt.length=0}}};var Qc=["browser.open","browser.snapshot","browser.click","browser.type","browser.select","browser.scroll","browser.back","browser.forward","browser.inspect","browser.capture","browser.resize","browser.close"];var u_=new Set(Qc);var Jc=["none","agent","user"];var W_=new Set(Jc);var Nr=[["--oc-bg","background"],["--oc-elevated","elevated"],["--oc-fg","foreground"],["--oc-muted","muted"],["--oc-subtle","subtle"],["--oc-border","border"],["--oc-hover","hover"],["--oc-selection","selection"],["--oc-focus","focus"],["--oc-primary","primary"],["--oc-muted-surface","mutedSurface"],["--oc-elevated-fg","elevatedForeground"],["--oc-active","active"],["--oc-selection-fg","selectionForeground"],["--oc-primary-fg","primaryForeground"],["--oc-primary-text","primaryText"],["--oc-success-text","successText"],["--oc-warning-text","warningText"],["--oc-error-text","errorText"],["--oc-info-text","infoText"],["--oc-success","success"],["--oc-warning","warning"],["--oc-error","error"],["--oc-info","info"],["--oc-font","font"],["--oc-mono","mono"],["--oc-radius","radius"],["--surface-background","background"],["--surface-elevated","elevated"],["--surface-foreground","foreground"],["--surface-muted-foreground","muted"],["--surface-subtle","subtle"],["--interactive-border","border"],["--interactive-hover","hover"],["--interactive-selection","selection"],["--interactive-focus-ring","focus"],["--primary","primary"],["--surface-muted","mutedSurface"],["--surface-elevated-foreground","elevatedForeground"],["--interactive-active","active"],["--interactive-selection-foreground","selectionForeground"],["--primary-foreground","primaryForeground"],["--primary-text","primaryText"],["--success-text","successText"],["--warning-text","warningText"],["--error-text","errorText"],["--info-text","infoText"],["--status-success","success"],["--status-warning","warning"],["--status-error","error"],["--status-info","info"],["--font-sans","font"],["--font-mono","mono"],["--radius","radius"]],$r=[["--oc-syntax-keyword","--syntax-keyword","syntaxKeyword"],["--oc-syntax-string","--syntax-string","syntaxString"],["--oc-syntax-number","--syntax-number","syntaxNumber"],["--oc-syntax-function","--syntax-function","syntaxFunction"],["--oc-syntax-type","--syntax-type","syntaxType"],["--oc-syntax-comment","--syntax-comment","syntaxComment"],["--oc-syntax-variable","--syntax-variable","syntaxVariable"],["--oc-syntax-operator","--syntax-operator","syntaxOperator"]],Zc=(o,c)=>{c.style.colorScheme=o.mode;for(let[_,E]of Nr)c.style.setProperty(_,o.tokens[E]);for(let[_,E,T]of $r){let f=o.tokens[T]??"";c.style.setProperty(_,f),c.style.setProperty(E,f)}c.style.setProperty("font-family",o.tokens.font),c.style.setProperty("font-size",o.tokens.fontSize??"0.875rem"),c.style.setProperty("line-height","1.45"),c.style.setProperty("color",o.tokens.foreground)},Dt=(o,c)=>{if(Zc(o.theme,c),c.dataset)c.dataset.ocSurface=o.surface,c.dataset.ocTheme=o.theme.mode};var gr={"surface-background":"bg","surface-elevated":"elevated","surface-elevated-foreground":"elevated-fg","surface-foreground":"fg","surface-muted-foreground":"muted","surface-muted":"muted-surface","surface-subtle":"subtle","interactive-border":"border","interactive-hover":"hover","interactive-active":"active","interactive-selection":"selection","interactive-selection-foreground":"selection-fg","interactive-focus-ring":"focus",primary:"primary","primary-foreground":"primary-fg","primary-text":"primary-text","success-text":"success-text","warning-text":"warning-text","error-text":"error-text","info-text":"info-text","status-success":"success","status-warning":"warning","status-error":"error","status-info":"info","font-sans":"font","font-mono":"mono",radius:"radius"},b=(o,c)=>`var(--${o}, var(--oc-${gr[o]}, ${c}))`,Q=b("surface-background","transparent"),jo=b("surface-elevated","transparent"),so=b("surface-elevated-foreground","inherit"),W=b("surface-foreground","inherit"),C=b("surface-muted-foreground","gray"),Gr=b("surface-muted","transparent"),co=b("interactive-border","currentColor"),X=b("interactive-hover","transparent"),ro=b("interactive-active","transparent"),mt=b("interactive-selection","transparent"),ut=b("interactive-selection-foreground","inherit"),j=b("primary","currentColor"),wt=b("primary-text","inherit"),Wt=b("error-text","inherit"),Pr=b("font-sans","inherit"),yt=b("font-mono","monospace"),tr=b("radius","9px"),Bt=`calc(${tr} - 2px)`,qc=`calc(${tr} - 4px)`,e=(o,c,_="transparent")=>`color-mix(in srgb, ${o} ${c}%, ${_})`,vc=`background-image: linear-gradient(${X}, ${X});`,Kt=(o,c="0.5px")=>`box-shadow: inset 0 0 0 ${c} ${o}, var(--oc-sdk-field-lift);`,Ft="border-color: var(--oc-sdk-edge); box-shadow: var(--oc-sdk-raised-lift);",or="box-shadow: var(--oc-sdk-lit);",Ht=`inset 0 0.5px 0 0 ${e(W,8)}, 0 1px 2px 0 rgb(0 0 0 / 0.4)`,Lr=`
:root {
  --oc-sdk-edge: ${e(W,16)};
  --oc-sdk-field-bg: ${jo};
  --oc-sdk-raised-bg: ${Q};
  --oc-sdk-field-lift: inset 0 1px 2px 0 rgb(0 0 0 / 0.04);
  --oc-sdk-raised-lift: 0 1px 1.5px 0 rgb(0 0 0 / 0.08);
  --oc-sdk-lit: inset 0 1px 0 0 rgb(255 255 255 / 0.2), 0 1px 1.5px 0 rgb(0 0 0 / 0.1);
  --oc-sdk-float-edge: rgb(0 0 0 / 0.14);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.7), 0 1px 2px -0.5px rgb(0 0 0 / 0.06), 0 4px 8px -2px rgb(0 0 0 / 0.08), 0 12px 20px -4px rgb(0 0 0 / 0.06);
}
:root[data-oc-theme="dark"] {
  --oc-sdk-edge: ${e(W,14)};
  --oc-sdk-field-bg: ${e(Q,50,jo)};
  --oc-sdk-raised-bg: ${jo};
  --oc-sdk-field-lift: ${Ht};
  --oc-sdk-raised-lift: ${Ht};
  --oc-sdk-lit: ${Ht};
  --oc-sdk-float-edge: rgb(0 0 0 / 0.55);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.04), inset 0 0 0 0.5px rgb(255 255 255 / 0.08), 0 8px 16px 0 rgb(0 0 0 / 0.25), 0 4px 8px 0 rgb(0 0 0 / 0.25);
}`,Yo=(o)=>{let c=b(`status-${o}`,"currentColor");return`
.oc-sdk[data-tone="${o}"], .oc-sdk [data-tone="${o}"] { --oc-sdk-tone: ${c}; --oc-sdk-tone-text: ${b(`${o}-text`,"inherit")}; }`},n=(o)=>`calc(${o}rem / 14)`,Xr=`
.oc-sdk { box-sizing: border-box; font-size: 0.875rem; line-height: 1.45; }
.oc-sdk *, .oc-sdk *::before, .oc-sdk *::after { box-sizing: border-box; }
/* :where() keeps the reset at zero specificity so every primitive class below overrides it. */
:where(.oc-sdk) :where(button, input, textarea), :where(button.oc-sdk, input.oc-sdk, textarea.oc-sdk) { font: inherit; color: inherit; margin: 0; }
:where(.oc-sdk) :where(button), :where(button.oc-sdk) { cursor: pointer; background: none; border: 0; padding: 0; }
.oc-sdk button:disabled, button.oc-sdk:disabled, .oc-sdk[aria-disabled="true"], .oc-sdk [aria-disabled="true"] { opacity: .5; pointer-events: none; }

.oc-sdk-btn { display: inline-flex; align-items: center; justify-content: center; gap: ${n(8)}; height: ${n(32)}; padding: 0 ${n(12)}; border: 1px solid transparent; font-size: 0.875rem; font-weight: 500; line-height: 1; white-space: nowrap; }
.oc-sdk-btn[data-size="sm"] { gap: ${n(6)}; height: ${n(28)}; padding: 0 ${n(10)}; font-size: 0.8125rem; }
.oc-sdk-btn[data-size="xs"] { gap: ${n(4)}; height: ${n(24)}; padding: 0 ${n(8)}; font-size: 0.75rem; }
.oc-sdk-btn[data-loading="true"] { opacity: .5; pointer-events: none; }
.oc-sdk-btn > .oc-sdk-spinner-ring { width: ${n(14)}; height: ${n(14)}; }

.oc-sdk-field { display: flex; flex-direction: column; gap: ${n(4)}; min-width: 0; }
.oc-sdk-field-label { font-size: 0.8125rem; font-weight: 500; }
.oc-sdk-field-note { font-size: 0.75rem; }
.oc-sdk-input { display: block; width: 100%; min-width: 0; height: ${n(32)}; padding: 0 ${n(10)}; border: 0; font-size: 0.875rem; line-height: 1.45; appearance: none; }
textarea.oc-sdk-input { height: auto; padding: ${n(8)} ${n(10)}; resize: vertical; }

.oc-sdk-search { position: relative; min-width: 0; }
.oc-sdk-search .oc-sdk-input { padding-left: ${n(34)}; padding-right: ${n(34)}; }
.oc-sdk-search-icon { position: absolute; left: ${n(11)}; top: 50%; transform: translateY(-50%); pointer-events: none; }
.oc-sdk-search-clear { position: absolute; right: ${n(6)}; top: 50%; transform: translateY(-50%); display: none; align-items: center; justify-content: center; width: ${n(24)}; height: ${n(24)}; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-clear { display: inline-flex; }

.oc-sdk-select { position: relative; display: flex; flex-direction: column; gap: ${n(4)}; min-width: 0; }
.oc-sdk-trigger { display: inline-flex; align-items: center; gap: ${n(6)}; align-self: flex-start; width: auto; max-width: 100%; min-width: 0; height: ${n(28)}; padding: 0 ${n(10)}; border: 1px solid transparent; font-size: 0.8125rem; text-align: left; }
.oc-sdk-trigger-value { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-trigger-chevron { flex: 0 0 auto; }
.oc-sdk-popup { position: fixed; z-index: 50; display: flex; flex-direction: column; gap: ${n(2)}; min-width: ${n(160)}; max-width: calc(100vw - ${n(16)}); max-height: min(${n(320)}, calc(100vh - ${n(16)})); overflow: auto; padding: ${n(4)}; border: 1px solid transparent; }
.oc-sdk-popup-search { flex: 0 0 auto; padding: ${n(2)} ${n(2)} ${n(4)}; }
.oc-sdk-popup-search .oc-sdk-input { height: ${n(28)}; font-size: 0.8125rem; }
.oc-sdk-option { display: flex; align-items: center; gap: ${n(8)}; width: 100%; padding: ${n(6)} ${n(8)}; font-size: 0.8125rem; text-align: left; }
.oc-sdk-option-label { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-option-hint { flex: 0 0 auto; font-size: 0.75rem; }
.oc-sdk-option-check { flex: 0 0 auto; display: inline-flex; width: ${n(14)}; visibility: hidden; }
.oc-sdk-option[aria-selected="true"] > .oc-sdk-option-check { visibility: visible; }
.oc-sdk-popup-empty { padding: ${n(8)}; font-size: 0.8125rem; }

.oc-sdk-check { display: inline-flex; align-items: flex-start; gap: ${n(8)}; width: 100%; text-align: left; }
.oc-sdk-check-box { flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; width: ${n(14)}; height: ${n(14)}; margin-top: ${n(3)}; border: 1px solid transparent; }
.oc-sdk-check-box > svg { display: none; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box > svg { display: block; }
.oc-sdk-check-thumb { flex: 0 0 auto; position: relative; width: ${n(36)}; height: ${n(20)}; --oc-sdk-thumb-travel: ${n(16)}; }
.oc-sdk-check-thumb::after { content: ""; position: absolute; top: ${n(2)}; left: ${n(2)}; width: ${n(16)}; height: ${n(16)}; }
.oc-sdk-check-text { display: flex; flex-direction: column; min-width: 0; }
.oc-sdk-check-label { font-size: 0.875rem; }
.oc-sdk-check-desc { font-size: 0.75rem; }

.oc-sdk-tabs { display: inline-flex; gap: ${n(2)}; padding: ${n(2)}; max-width: 100%; overflow: auto; }
.oc-sdk-tab { display: inline-flex; align-items: center; gap: ${n(6)}; height: ${n(28)}; padding: 0 ${n(10)}; border: 1px solid transparent; font-size: 0.8125rem; font-weight: 500; white-space: nowrap; }
.oc-sdk-tab-count { font-size: 0.75rem; font-variant-numeric: tabular-nums; }

.oc-sdk-badge { display: inline-flex; align-items: center; padding: ${n(1)} ${n(6)}; font-size: ${n(11)}; font-weight: 500; line-height: ${n(16)}; white-space: nowrap; }

.oc-sdk-list { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.oc-sdk-row { display: flex; align-items: center; gap: ${n(8)}; width: 100%; padding: ${n(6)} ${n(8)}; text-align: left; }
.oc-sdk-row-lead { flex: 0 0 auto; width: ${n(64)}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.75rem; }
.oc-sdk-row-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; }
.oc-sdk-row-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-row-sub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.75rem; }
.oc-sdk-row-meta { flex: 0 0 auto; font-size: 0.75rem; font-variant-numeric: tabular-nums; }
.oc-sdk-list-empty { padding: ${n(16)} ${n(8)}; text-align: center; font-size: 0.8125rem; }

.oc-sdk-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${n(4)}; padding: ${n(40)} ${n(16)}; text-align: center; }
.oc-sdk-empty-title { margin: 0; font-size: 0.8125rem; font-weight: 600; }
.oc-sdk-empty-body { margin: 0; max-width: 32rem; font-size: 0.8125rem; }
.oc-sdk-empty-action { margin-top: ${n(12)}; }

@keyframes oc-sdk-spin { to { transform: rotate(360deg); } }
.oc-sdk-spinner { display: inline-flex; align-items: center; gap: ${n(8)}; font-size: 0.8125rem; }
.oc-sdk-spinner-ring { width: ${n(16)}; height: ${n(16)}; border: 2px solid transparent; animation: oc-sdk-spin .8s linear infinite; }
.oc-sdk-spinner[data-size="sm"] .oc-sdk-spinner-ring { width: ${n(12)}; height: ${n(12)}; }

.oc-sdk-banner { display: flex; align-items: flex-start; gap: ${n(12)}; padding: ${n(8)} ${n(12)}; border: 1px solid transparent; }
.oc-sdk-banner-text { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: ${n(2)}; }
.oc-sdk-banner-title { font-size: 0.8125rem; font-weight: 500; }
.oc-sdk-banner-body { font-size: 0.8125rem; }
.oc-sdk-banner-action { flex: 0 0 auto; }

.oc-sdk-separator { display: flex; align-items: center; gap: ${n(8)}; width: 100%; margin: ${n(8)} 0; font-size: 0.75rem; }
.oc-sdk-separator::before, .oc-sdk-separator::after { content: ""; flex: 1 1 auto; height: 1px; }
.oc-sdk-separator[data-labeled="false"]::after { display: none; }
.oc-sdk-popup > .oc-sdk-separator { margin: ${n(4)} 0; }

.oc-sdk-progress { display: flex; flex-direction: column; gap: ${n(4)}; min-width: 0; }
.oc-sdk-progress-label { display: flex; justify-content: space-between; font-size: 0.75rem; font-variant-numeric: tabular-nums; }
.oc-sdk-progress-track { height: ${n(6)}; overflow: hidden; }
.oc-sdk-progress-fill { height: 100%; transform-origin: left; transition: transform 200ms ease-out; }
.oc-sdk-progress-value { display: inline-flex; align-items: center; gap: ${n(2)}; }
.oc-sdk-progress[data-done="true"] .oc-sdk-progress-value { font-weight: 600; }

.oc-sdk-menu { position: relative; display: inline-flex; }

.oc-sdk-text { white-space: pre-wrap; overflow-wrap: anywhere; }
.oc-sdk-text img { display: block; max-width: 100%; margin: ${n(8)} 0; }

/* Under a finger the controls reach the app's touch sizes: rows and options 44px like its sheets, every other
   control at least 36px. Inputs keep 16px text, below which iOS zooms the page on focus. */
@media (pointer: coarse) {
  .oc-sdk-btn, .oc-sdk-input { height: ${n(40)}; }
  .oc-sdk-btn[data-size="sm"], .oc-sdk-btn[data-size="xs"], .oc-sdk-trigger, .oc-sdk-tab, .oc-sdk-popup-search .oc-sdk-input { height: ${n(36)}; }
  .oc-sdk-input, .oc-sdk-popup-search .oc-sdk-input { font-size: max(16px, 0.875rem); }
  .oc-sdk-search-clear { width: ${n(36)}; height: ${n(36)}; right: 0; }
  .oc-sdk-row, .oc-sdk-option { min-height: ${n(44)}; }
  .oc-sdk-check { min-height: ${n(36)}; padding: ${n(8)} 0; }
}
`,cr=`${Lr}
.oc-sdk { color: ${W}; font-family: ${Pr}; }
.oc-sdk :focus-visible, .oc-sdk:focus-visible { outline: none; }
.oc-sdk :where(button, a[href], [role="button"], [role="tab"], [role="option"]):focus-visible, button.oc-sdk:focus-visible { ${vc} }
.oc-sdk-mono { font-family: ${yt}; }
.oc-sdk-muted { color: ${C}; }
${Yo("success")}${Yo("warning")}${Yo("error")}${Yo("info")}
.oc-sdk[data-tone="primary"], .oc-sdk [data-tone="primary"] { --oc-sdk-tone: ${j}; --oc-sdk-tone-text: ${wt}; }

.oc-sdk-btn { border-radius: ${Bt}; transition: background 150ms ease-out, color 150ms ease-out; }
.oc-sdk-btn[data-size="xs"] { border-radius: ${qc}; }
.oc-sdk-btn[data-variant="default"] { color: ${wt}; background: ${e(j,10,Q)}; border-color: ${e(j,12)}; ${or} }
.oc-sdk-btn[data-variant="default"]:hover { background: ${e(j,16,Q)}; }
.oc-sdk-btn[data-variant="default"]:active { background: ${e(j,22,Q)}; box-shadow: none; }
.oc-sdk-btn[data-variant="secondary"] { background: ${Gr}; color: var(--oc-fg); }
.oc-sdk-btn[data-variant="secondary"]:hover { background-image: linear-gradient(${X}, ${X}); }
.oc-sdk-btn[data-variant="secondary"]:active { background-image: linear-gradient(${ro}, ${ro}); }
.oc-sdk-btn[data-variant="outline"] { background: var(--oc-sdk-raised-bg); color: ${so}; ${Ft} }
.oc-sdk-btn[data-variant="outline"]:hover { background-image: linear-gradient(${X}, ${X}); }
.oc-sdk-btn[data-variant="outline"]:active { background-image: linear-gradient(${ro}, ${ro}); box-shadow: none; }
.oc-sdk-btn[data-variant="ghost"] { background: transparent; }
.oc-sdk-btn[data-variant="ghost"]:hover { background: ${X}; }
.oc-sdk-btn[data-variant="ghost"]:active { background: ${ro}; }
.oc-sdk-btn[data-variant="destructive"] { --oc-sdk-tone: ${b("status-error","red")}; color: ${Wt}; background: ${e("var(--oc-sdk-tone)",7,Q)}; border-color: ${e("var(--oc-sdk-tone)",12)}; ${or} }
.oc-sdk-btn[data-variant="destructive"]:hover { background: ${e("var(--oc-sdk-tone)",9,Q)}; }
.oc-sdk-btn[data-variant="destructive"]:active { background: ${e("var(--oc-sdk-tone)",11,Q)}; box-shadow: none; }

.oc-sdk-field-note { color: ${C}; }
.oc-sdk-field[data-invalid="true"] .oc-sdk-field-note { color: ${Wt}; }
.oc-sdk-input { border-radius: ${Bt}; background: var(--oc-sdk-field-bg); color: ${so}; ${Kt("var(--oc-sdk-edge)")} transition: background 150ms ease-out; }
.oc-sdk-input::placeholder { color: ${C}; }
.oc-sdk-input:hover:not(:focus) { background-image: linear-gradient(${X}, ${X}); }
.oc-sdk-input:focus, .oc-sdk-input:focus-visible { ${Kt(e(W,26),"1px")} }
.oc-sdk-field[data-invalid="true"] .oc-sdk-input, .oc-sdk-field[data-invalid="true"] .oc-sdk-input:focus { ${Kt(b("status-error","red"),"1px")} }
.oc-sdk-input[data-mono="true"] { font-family: ${yt}; }

.oc-sdk-search-icon { color: ${C}; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-icon { color: ${j}; }
.oc-sdk-search-clear { border-radius: ${qc}; color: ${C}; }
.oc-sdk-search-clear:hover { background: ${X}; color: ${W}; }

.oc-sdk-trigger { border-radius: ${Bt}; background: var(--oc-sdk-raised-bg); color: ${so}; ${Ft} transition: background 150ms ease-out; }
.oc-sdk-trigger:hover { background-image: linear-gradient(${X}, ${X}); }
.oc-sdk-trigger[aria-expanded="true"] { background-image: linear-gradient(${ro}, ${ro}); }
.oc-sdk-trigger-value[data-empty="true"] { color: ${C}; }
.oc-sdk-trigger-chevron { color: ${C}; }
/* The app's floating level: the glass edge (a hairline ring and a lit top line, dark outside and light inside in dark themes) over soft shadows. The outer ring is the border, over the page like the app's. */
.oc-sdk-popup { --surface-foreground: ${so}; border-color: var(--oc-sdk-float-edge); border-radius: 12px; background: ${jo}; background-clip: padding-box; color: ${so}; box-shadow: var(--oc-sdk-float); }
.oc-sdk-option { border-radius: 8px; }
.oc-sdk-option[data-active="true"] { background: ${X}; }
/* A selected option shows a check mark in the text colour, like the app's own pickers. Options without the mark come
   from bundles built before it existed and keep the selection fill as their only sign of the choice. */
.oc-sdk-option[aria-selected="true"]:not([data-mark]) { background: ${mt}; color: ${ut}; }
.oc-sdk-option-check { color: ${W}; }
.oc-sdk-option[data-destructive="true"] { color: ${Wt}; }
.oc-sdk-option[data-destructive="true"][data-active="true"] { background: ${e(b("status-error","red"),10)}; }
.oc-sdk-option-hint { color: ${C}; }
.oc-sdk-popup-empty { color: ${C}; }

/* Checked stays neutral: the mark carries the state, and the primary colour stays with primary actions. */
.oc-sdk-check-box { border-color: ${co}; border-radius: 4px; color: ${W}; transition: border-color 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box { border-color: ${e(W,60,co)}; }
.oc-sdk-check-thumb { border-radius: 9999px; background: ${co}; transition: background 150ms ease-out; }
.oc-sdk-check-thumb::after { border-radius: 9999px; background: ${Q}; transition: transform 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb { background: ${j}; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb::after { transform: translateX(var(--oc-sdk-thumb-travel, 16px)); }
.oc-sdk-check:focus-visible { box-shadow: none; }
.oc-sdk-check:focus-visible .oc-sdk-check-box, .oc-sdk-check:focus-visible .oc-sdk-check-thumb { ${vc} }
.oc-sdk-check-desc { color: ${C}; }

.oc-sdk-tabs { border-radius: 10px; }
.oc-sdk-tabs[data-track="true"] { background: ${e(W,4)}; box-shadow: inset 0 1px 2px 0 rgb(0 0 0 / 0.16); }
.oc-sdk-tab { border-radius: 8px; color: ${C}; transition: color 150ms ease-out, background 150ms ease-out; }
.oc-sdk-tab:hover { color: ${W}; }
.oc-sdk-tab[aria-selected="true"] { color: ${ut}; background: ${mt}; border-color: ${co}; }
.oc-sdk-tabs[data-track="true"] .oc-sdk-tab[aria-selected="true"] { color: ${so}; background: var(--oc-sdk-raised-bg); ${Ft} }
.oc-sdk-tab-count { color: ${C}; }

/* The app's neutral badge: a step of the text colour, the same in every theme. */
.oc-sdk-badge { border-radius: 9999px; background: ${e(W,6)}; color: ${C}; }
.oc-sdk-badge[data-tone] { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); background: ${e("var(--oc-sdk-tone)",15)}; }

.oc-sdk-row { border-radius: 6px; transition: background 120ms ease-out; }
.oc-sdk-row:hover, .oc-sdk-row[data-active="true"] { background: ${X}; }
.oc-sdk-row[aria-selected="true"] { background: ${mt}; color: ${ut}; }
.oc-sdk-row-lead { font-family: ${yt}; color: ${C}; }
.oc-sdk-row-sub { color: ${C}; }
.oc-sdk-row-meta { color: ${C}; }
.oc-sdk-row[aria-selected="true"] .oc-sdk-row-lead, .oc-sdk-row[aria-selected="true"] .oc-sdk-row-sub, .oc-sdk-row[aria-selected="true"] .oc-sdk-row-meta { color: inherit; opacity: .75; }
.oc-sdk-list-empty { color: ${C}; }

.oc-sdk-empty-body { color: ${C}; }

.oc-sdk-spinner { color: ${C}; }
.oc-sdk-spinner-ring { border-color: ${co}; border-top-color: ${j}; border-radius: 9999px; }

/* Set apart by its tint alone, like the app's banners. */
.oc-sdk-banner { border-color: transparent; border-radius: 8px; background: ${e("var(--oc-sdk-tone)",10)}; }
.oc-sdk-banner-title { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); }
.oc-sdk-banner-body { color: ${C}; }

.oc-sdk-separator { color: ${C}; }
.oc-sdk-separator::before, .oc-sdk-separator::after { background: ${e(co,40)}; }

.oc-sdk-progress-label { color: ${C}; }
/* The app's progress: a groove a step of the text colour, green once done. Older bundles mark done only through aria-valuenow. */
.oc-sdk-progress-track { border-radius: 9999px; background: ${e(W,6)}; }
.oc-sdk-progress-fill { border-radius: 9999px; background: var(--oc-sdk-tone, ${j}); }
.oc-sdk-progress-track[aria-valuenow="100"] > .oc-sdk-progress-fill:not([data-tone]) { background: ${b("status-success","currentColor")}; }
.oc-sdk-progress[data-done="true"] .oc-sdk-progress-value { color: ${b("success-text","inherit")}; }

.oc-sdk-text a { color: ${wt}; text-decoration: underline; text-underline-offset: 2px; }
.oc-sdk-text img { border-radius: 8px; border: 1px solid ${e(co,60)}; }
`,G=`
${Tt}
${Xr}
${cr}`;var wr=440,Wr=48,nr=336,yr=1e4,Br={dollar:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.0049 22.0027C6.48204 22.0027 2.00488 17.5256 2.00488 12.0027C2.00488 6.4799 6.48204 2.00275 12.0049 2.00275C17.5277 2.00275 22.0049 6.4799 22.0049 12.0027C22.0049 17.5256 17.5277 22.0027 12.0049 22.0027ZM12.0049 20.0027C16.4232 20.0027 20.0049 16.421 20.0049 12.0027C20.0049 7.58447 16.4232 4.00275 12.0049 4.00275C7.5866 4.00275 4.00488 7.58447 4.00488 12.0027C4.00488 16.421 7.5866 20.0027 12.0049 20.0027ZM8.50488 14.0027H14.0049C14.281 14.0027 14.5049 13.7789 14.5049 13.5027C14.5049 13.2266 14.281 13.0027 14.0049 13.0027H10.0049C8.62417 13.0027 7.50488 11.8835 7.50488 10.5027C7.50488 9.12203 8.62417 8.00275 10.0049 8.00275H11.0049V6.00275H13.0049V8.00275H15.5049V10.0027H10.0049C9.72874 10.0027 9.50488 10.2266 9.50488 10.5027C9.50488 10.7789 9.72874 11.0027 10.0049 11.0027H14.0049C15.3856 11.0027 16.5049 12.122 16.5049 13.5027C16.5049 14.8835 15.3856 16.0027 14.0049 16.0027H13.0049V18.0027H11.0049V16.0027H8.50488V14.0027Z" fill="currentColor"/></svg>',chat:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.76282 17H20V5H4V18.3851L5.76282 17ZM6.45455 19L2 22.5V4C2 3.44772 2.44772 3 3 3H21C21.5523 3 22 3.44772 22 4V18C22 18.5523 21.5523 19 21 19H6.45455Z" fill="currentColor"/></svg>',robot:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 4.05493C17.5 4.55237 21 8.36745 21 13V22H3V13C3 8.36745 6.50005 4.55237 11 4.05493V1H13V4.05493ZM19 20V13C19 9.13401 15.866 6 12 6C8.13401 6 5 9.13401 5 13V20H19ZM12 18C9.23858 18 7 15.7614 7 13C7 10.2386 9.23858 8 12 8C14.7614 8 17 10.2386 17 13C17 15.7614 14.7614 18 12 18ZM12 16C13.6569 16 15 14.6569 15 13C15 11.3431 13.6569 10 12 10C10.3431 10 9 11.3431 9 13C9 14.6569 10.3431 16 12 16ZM12 14C11.4477 14 11 13.5523 11 13C11 12.4477 11.4477 12 12 12C12.5523 12 13 12.4477 13 13C13 13.5523 12.5523 14 12 14Z" fill="currentColor"/></svg>',branch:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.10508 15.2101C8.21506 15.6501 9 16.7334 9 18C9 19.6569 7.65685 21 6 21C4.34315 21 3 19.6569 3 18C3 16.6938 3.83481 15.5825 5 15.1707V8.82929C3.83481 8.41746 3 7.30622 3 6C3 4.34315 4.34315 3 6 3C7.65685 3 9 4.34315 9 6C9 7.30622 8.16519 8.41746 7 8.82929V11.9996C7.83566 11.3719 8.87439 11 10 11H14C15.3835 11 16.5482 10.0635 16.8949 8.78991C15.7849 8.34988 15 7.26661 15 6C15 4.34315 16.3431 3 18 3C19.6569 3 21 4.34315 21 6C21 7.3332 20.1303 8.46329 18.9274 8.85392C18.5222 11.2085 16.4703 13 14 13H10C8.61653 13 7.45179 13.9365 7.10508 15.2101ZM6 17C5.44772 17 5 17.4477 5 18C5 18.5523 5.44772 19 6 19C6.55228 19 7 18.5523 7 18C7 17.4477 6.55228 17 6 17ZM6 5C5.44772 5 5 5.44772 5 6C5 6.55228 5.44772 7 6 7C6.55228 7 7 6.55228 7 6C7 5.44772 6.55228 5 6 5ZM18 5C17.4477 5 17 5.44772 17 6C17 6.55228 17.4477 7 18 7C18.5523 7 19 6.55228 19 6C19 5.44772 18.5523 5 18 5Z" fill="currentColor"/></svg>'},Kr=`
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    height: 100%;
    overflow: hidden;
    background: transparent;
    color: var(--oc-muted, #8e8e93);
    font-family: var(--oc-font, system-ui, sans-serif);
    font-size: 13px;
    line-height: 1.35;
  }
  #root {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
  }
  .summary {
    flex: 0 0 auto;
    display: flex;
    flex-direction: column;
  }
  .divider {
    flex: 0 0 auto;
    height: 1px;
    margin: 3px 4px;
    background: color-mix(in srgb, var(--oc-border, currentColor) 60%, transparent);
  }
  .list {
    flex: 1 1 auto;
    min-height: 0;
    max-height: ${nr}px;
    overflow-y: auto;
    overflow-x: hidden;
    display: flex;
    flex-direction: column;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 26px;
    width: 100%;
    padding: 0 4px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--oc-muted, inherit);
    font: inherit;
    text-align: start;
  }
  .row-btn {
    cursor: pointer;
    transition: background-color 120ms ease, color 120ms ease;
  }
  .row-btn:hover {
    background: var(--oc-hover, rgba(128, 128, 128, 0.12));
    color: var(--oc-fg, inherit);
  }
  .row-btn:focus-visible {
    outline: none;
    box-shadow: inset 0 0 0 1px var(--oc-focus, var(--oc-primary, currentColor));
  }
  .row.archived .label {
    opacity: 0.72;
  }
  .icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 13px;
    height: 13px;
    flex: 0 0 auto;
    color: var(--oc-muted, currentColor);
  }
  .icon svg {
    width: 13px;
    height: 13px;
    display: block;
  }
  .dot {
    width: 6px;
    height: 6px;
    border-radius: 999px;
    flex: 0 0 auto;
    background: var(--oc-primary, currentColor);
  }
  .dot.muted {
    background: var(--oc-muted, currentColor);
    opacity: 0.55;
  }
  .label {
    min-width: 0;
    flex: 1 1 auto;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .row.subagent .label {
    color: var(--oc-fg, inherit);
  }
  .row.subagent.archived .label {
    color: var(--oc-muted, inherit);
  }
  .pill {
    flex: 0 0 auto;
    border-radius: 999px;
    padding: 1px 6px;
    font-size: 11px;
    line-height: 16px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    background: var(--oc-hover, rgba(128, 128, 128, 0.14));
    color: var(--oc-muted, inherit);
  }
  .pill.info {
    background: color-mix(in srgb, var(--oc-info, #3b82f6) 18%, transparent);
    color: var(--oc-info-text, var(--oc-info, inherit));
  }
  .value {
    flex: 0 0 auto;
    font-variant-numeric: tabular-nums;
    color: var(--oc-fg, inherit);
  }
  .value.accent {
    color: var(--oc-primary-text, var(--oc-primary, inherit));
    font-weight: 500;
  }
  .value.muted {
    color: var(--oc-muted, inherit);
  }
  .note {
    margin: 0;
    padding: 4px;
    font-size: 12px;
    line-height: 1.4;
    color: var(--oc-muted, inherit);
  }
  .note.warning {
    margin: 2px 4px;
    padding: 6px 8px;
    border-radius: 6px;
    color: var(--oc-warning-text, var(--oc-warning, inherit));
    background: color-mix(in srgb, var(--oc-warning, #f59e0b) 14%, transparent);
  }
  .note.error {
    margin: 2px 4px;
    padding: 6px 8px;
    border-radius: 6px;
    color: var(--oc-error-text, var(--oc-error, inherit));
    background: color-mix(in srgb, var(--oc-error, #ef4444) 14%, transparent);
  }
`,Fr=(o)=>o.includes(".")?o.replace(/0+$/,"").replace(/\.$/,""):o,Oo=(o)=>{let c=Number.isFinite(o)&&o>0?o:0;return`$${Fr(c.toFixed(4))}`},Jt=(o)=>o.toLowerCase().startsWith("zh"),N=(o,c,_)=>{let E=document.createElement(o);if(c)E.className=c;if(_!==void 0)E.textContent=_;return E},Tr=(o)=>{let c=N("span","icon");return c.innerHTML=Br[o],c},y=Vt(),K=document.querySelector("#root");if(!K)throw Error("Missing #root");var Er=document.createElement("style");Er.textContent=Kr;document.head.append(Er);var ko="en",z=null,Sr=!1,rr=null,_r=0,P=null,_o=null,Yt=!1,jt=!1,vo=null,ot=0,Hr=()=>{if(!Sr)return;let o=Jt(ko)?"刷新":"Refresh";if(rr===o)return;rr=o,y.setStatusControls([{kind:"button",id:"refresh",label:o}]).catch(()=>{return})},po=(o,c,_)=>{let E=o?o.offsetHeight:0,T=c&&c.previousElementSibling?.classList.contains("divider")?7:0,f=c?Math.min(nr,c.scrollHeight):0,d=_?_.offsetHeight:0,A=E+T+f+d+2,$=Math.min(wr,Math.max(Wr,Math.ceil(A)));if($===_r)return;_r=$,y.setHeight($).catch(()=>{return})},Qt=(o)=>{let c=N("div","row");if(o.tooltip)c.title=o.tooltip;c.append(Tr(o.icon));let _=N("span","label",o.label);if(_.dir="auto",c.append(_),o.badge)c.append(N("span",o.badge.info?"pill info":"pill",o.badge.text));let E=N("span",`value${o.valueClass?` ${o.valueClass}`:""}`,o.value);return E.dir="ltr",c.append(E),c},Zt=()=>{let o=Jt(ko),c=K.querySelector(".list")?.scrollTop??0;K.replaceChildren();let _=null,E=null,T=null;if(_o){T=N("p","note error",_o),T.dir="auto",K.append(T),po(_,E,T);return}if(!P){T=N("p","note",o?"正在加载子树开销…":"Loading subtree cost…"),T.dir="auto",K.append(T),po(_,E,T);return}if(!P.hasOpenCodeUrl){T=N("p","note warning",o?"未注入 OPENCHAMBER_OPENCODE_URL，请在 Settings → Extensions 中授予 OpenCode 只读权限。":"OPENCHAMBER_OPENCODE_URL is missing. Grant OpenCode read access in Settings → Extensions."),T.dir="auto",K.append(T),po(_,E,T);return}if(!z){T=N("p","note",o?"选择或开始一个会话以查看精确子树开销。":"Select or start a session to inspect subtree cost."),T.dir="auto",K.append(T),po(_,E,T);return}if(!P.root){T=N("p",P.syncError?"note error":"note",P.syncError?o?`读取 OpenCode 会话失败：${P.syncError}`:`Failed to query OpenCode sessions: ${P.syncError}`:o?`在 OpenCode 中未找到会话 ${z}。`:`Session ${z} was not found in OpenCode.`),T.dir="auto",K.append(T),po(_,E,T);return}let f=P.root;if(_=N("div","summary"),_.append(Qt({icon:"dollar",label:o?"总开销":"Total",value:Oo(f.totalCost),valueClass:f.totalCost>0?"accent":"muted",badge:f.subagentCount>0?{text:o?`${f.subagentCount} 个子会话`:`${f.subagentCount} sub`,info:!0}:void 0,tooltip:o?"来自 OpenCode /api/session 的精确汇总：当前会话 + 所有后代子会话":"Authoritative rollup from OpenCode /api/session: current session plus all descendants"}),Qt({icon:"chat",label:o?"当前会话":"Session",value:Oo(f.ownCost),valueClass:f.ownCost>0?"":"muted",tooltip:`${f.title} (${f.id})`}),Qt({icon:"robot",label:o?"子智能体汇总":"Subagents",value:Oo(f.subagentCost),valueClass:f.subagentCost>0?"":"muted",badge:f.subagentCount>0?{text:String(f.subagentCount)}:void 0,tooltip:o?`全部后代子会话共 ${f.subagentCount} 个（点击下方任意条目可跳转查看）`:`${f.subagentCount} total descendant sessions (click any row below to open)`})),K.append(_),P.items.length>0){K.append(N("div","divider")),E=N("div","list");for(let d of P.items){let A=N("button",`row row-btn subagent${d.archived?" archived":""}`);if(A.type="button",d.depth>0)A.style.paddingInlineStart=`${4+Math.min(d.depth,5)*14}px`;let $=d.descendantCount>0?o?` · 含 ${d.descendantCount} 孙会话 (自身 ${Oo(d.ownCost)})`:` · +${d.descendantCount} nested (own ${Oo(d.ownCost)})`:"",m=d.archived?o?" · 已归档":" · archived":"";A.title=`${d.title} (${d.id})${$}${m}`,A.addEventListener("click",()=>{y.openSession(d.id).catch((u)=>{let oo=u instanceof a?u.code:"";if(oo==="NOT_GRANTED"){y.toast({kind:"error",message:o?"请在 Settings → Extensions 中授予此扩展「sessions」权限以跳转会话。":'Grant the "sessions" capability in Settings → Extensions to open child sessions.'}).catch(()=>{return});return}if(oo==="NO_SESSION"){y.toast({kind:"info",message:o?`该子会话（${d.id}）当前未加载到 OpenChamber 客户端缓存中，无法直接跳转。`:`Child session ${d.id} is not loaded in OpenChamber client memory yet.`,copy:{text:d.id}}).catch(()=>{return});return}y.toast({kind:"error",message:o?`无法打开会话 ${d.id}：${u instanceof Error?u.message:String(u)}`:`Could not open session ${d.id}: ${u instanceof Error?u.message:String(u)}`}).catch(()=>{return})})});let Z=N("span",d.subtreeCost>0?"dot":"dot muted"),q=N("span","label",d.title);if(q.dir="auto",A.append(Z,Tr("branch"),q),d.archived)A.append(N("span","pill",o?"归档":"archived"));if(d.descendantCount>0)A.append(N("span","pill",`+${d.descendantCount}`));let v=N("span",`value${d.subtreeCost>0?"":" muted"}`,Oo(d.subtreeCost));v.dir="ltr",A.append(v),E.append(A)}if(K.append(E),c>0)E.scrollTop=c}if(P.syncError)T=N("p","note warning",o?`后台刷新异常（显示缓存）：${P.syncError}`:`Background sync error (cached): ${P.syncError}`),T.dir="auto",K.append(T);po(_,E,T)},Ro=async()=>{if(Yt){jt=!0;return}Yt=!0;let o=++ot;try{let c={locale:ko};if(z)c.sessionId=z;let _=await y.serviceRequest({method:"GET",path:"/rollup",query:c});if(o!==ot)return;if(_.status<200||_.status>=300)throw Error(`HTTP ${_.status}`);P=JSON.parse(_.body),_o=null}catch(c){if(o!==ot)return;let _=Jt(ko);if(c instanceof a&&c.code==="NO_SERVICE")_o=_?"请在 Settings → Extensions 中允许此扩展的本地服务与 OpenCode 访问权限。":"Allow the local service and OpenCode permissions in Settings → Extensions.";else if(c instanceof a&&c.code==="DISABLED")_o=_?"扩展当前已被停用。":"Extension is currently paused.";else _o=_?`无法读取本地服务：${c instanceof Error?c.message:String(c)}`:`Failed to reach subtree-cost service: ${c instanceof Error?c.message:String(c)}`}finally{if(Yt=!1,Zt(),jt)jt=!1,Ro()}},qt=(o=150)=>{if(vo!==null)window.clearTimeout(vo);vo=window.setTimeout(()=>{vo=null,Ro()},o)},zr=async()=>{try{let o={locale:ko};if(z)o.sessionId=z;await y.serviceRequest({method:"POST",path:"/rollup",query:o,body:JSON.stringify({id:"refresh"})})}catch{}await Ro()};y.onReady((o)=>{Dt(o,document.documentElement),ko=o.locale||"en",z=o.session?.id??null,Sr=Boolean(o.features?.statusControls),Hr(),Zt(),Ro()});y.onSession((o)=>{let c=o?.id??null;if(c===z)return;z=c,ot+=1,P=null,_o=null,Zt(),Ro()});y.onSessionLifecycle(()=>{qt(150)});y.onServiceEvent((o)=>{if(o.topic==="tree-updated")qt(150)});y.onStatusControl((o)=>{if(o.id==="refresh")zr()});document.addEventListener("visibilitychange",()=>{if(!document.hidden)qt(50)});window.setInterval(()=>{if(!document.hidden)Ro()},yr);})();
