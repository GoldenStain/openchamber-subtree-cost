(()=>{var k="openchamber.sdk",R=1;var Et=`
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
`;function ar(o){let r=o.documentElement;if(r.hasAttribute("data-oc-scrollbar-activity"))return;r.setAttribute("data-oc-scrollbar-activity","");let _=new WeakMap;o.addEventListener("scroll",(T)=>{let E=T.target===o?r:T.target;if(!(E instanceof Element))return;if(!E.hasAttribute("data-oc-scrolling"))E.setAttribute("data-oc-scrolling","");let f=_.get(E);if(f!==void 0)clearTimeout(f);_.set(E,setTimeout(()=>{_.delete(E),E.removeAttribute("data-oc-scrolling")},1000))},{capture:!0,passive:!0})}var ac=`(${ar.toString()})(document);`;var Tt=128,St=65536;var Po=128;var Lo=65536;var dt=8000,it=192000,at=120000;var Ar=(o)=>{let r=[],_=0,T=0;return{push:(E)=>{r.push(E),T+=E.length;while(T-_>o&&r.length>1){let f=r.shift();T-=f?.length??0,_=0}},pull:(E)=>{let f=0;while(f<E.length&&r.length>0){let a=r[0],A=Math.min(E.length-f,a.length-_);if(E.set(a.subarray(_,_+A),f),f+=A,_+=A,_>=a.length)r.shift(),T-=a.length,_=0}E.fill(0,f)},clear:()=>{r.length=0,_=0,T=0},get size(){return T-_}}};var pr=/^[a-z][a-z0-9-]{0,39}$/;var sr=(o)=>Object(o)===o&&!Array.isArray(o),At=(o,r)=>Object.keys(o).every((_)=>r.includes(_)),fr=(o)=>String(o)===o&&o.length>=1&&o.length<=60,Or=(o)=>String(o)===o&&o.length>=1&&o.length<=80,kr=(o)=>{if(!Array.isArray(o)||o.length>4)return!1;let r=new Set;for(let _ of o){if(!sr(_)||!pr.test(_.id)||!fr(_.label))return!1;if(_.disabled!==void 0&&_.disabled!==!0&&_.disabled!==!1)return!1;if(r.has(_.id))return!1;if(r.add(_.id),_.kind==="button"){if(!At(_,["kind","id","label","disabled"]))return!1;continue}if(_.kind!=="select"||!At(_,["kind","id","label","value","options","disabled"]))return!1;if(!Or(_.value)||!Array.isArray(_.options)||_.options.length<1||_.options.length>16)return!1;let T=new Set;for(let E of _.options){if(!sr(E)||!At(E,["value","label"])||!Or(E.value)||!fr(E.label)||T.has(E.value))return!1;T.add(E.value)}if(!T.has(_.value))return!1}return!0};var Rr=["{id}","{segment}","{segments+}"];var __=new Set(Rr);var Ur=["turn-finished","turn-failed","permission-asked","question-asked","turn-started","session-created","session-archived","session-deleted"];var d_=new Set(Ur);var Xo=20000000,Vo=256;var st=(o)=>("bytes"in o)?o.bytes.byteLength:o.content.length,xr=(o,r)=>{if(o.path!==r.path||o.readOnly!==r.readOnly)return!1;if(o.encoding==="text"||r.encoding==="text")return o.encoding==="text"&&r.encoding==="text"&&o.content===r.content;if(o.bytes.byteLength!==r.bytes.byteLength)return!1;for(let _=0;_<o.bytes.byteLength;_+=1)if(o.bytes[_]!==r.bytes[_])return!1;return!0};var Ir=/^[A-Za-z0-9_-]{1,80}$/;var Mr=["left","right","top","bottom"];var br=(o,r=0,_={remaining:16000})=>{if(--_.remaining<0||r>=32)return!1;if(o===null)return!0;let T=Array.isArray(o)?o:Object(o)===o?Object.values(o):[];for(let E of T)if(!br(E,r+1,_))return!1;return!0},ft=(o)=>{if(o===null||o===!0||o===!1)return!0;if(Array.isArray(o))return Object.keys(o).every((r)=>/^(0|[1-9]\d*)$/.test(r)&&Number(r)<o.length)&&o.every(ft);if(Object(o)===o){let r=Object.getPrototypeOf(o);return(r===null||r===Object.prototype)&&Object.values(o).every(ft)}return String(o)===o||Number.isFinite(o)},Ot=(o)=>{try{if(String(o.id)!==o.id||!Ir.test(o.id)||!Number.isFinite(o.anchor.x)||Math.abs(o.anchor.x)>1e5||!Number.isFinite(o.anchor.y)||Math.abs(o.anchor.y)>1e5||!Number.isFinite(o.anchor.width)||!Number.isFinite(o.anchor.height)||o.anchor.width<=0||o.anchor.height<=0||o.anchor.width>1e5||o.anchor.height>1e5||!Number.isInteger(o.width)||o.width<160||o.width>640||!Number.isInteger(o.height)||o.height<48||o.height>480||o.side!==void 0&&!Mr.includes(o.side)||o.focus!==void 0&&o.focus!==!0&&o.focus!==!1||!br(o.data)||!ft(o.data))return!1;return JSON.stringify(o.data).length<=16000}catch{return!1}};var Cr=/^[0-9a-f]{7,64}$/i,er=(o)=>Cr.test(o),pt=255,lr=(o,r,_)=>({openSurface:(T,E)=>o({channel:k,v:R,type:"open-surface",id:r(),payload:E===void 0?{surfaceId:T}:{surfaceId:T,options:E}}),openCommit:(T)=>er(T)?o({channel:k,v:R,type:"open-commit",id:r(),payload:{sha:T}}):_("Commit id must be 7 to 64 hex characters."),openWalkthrough:({base:T})=>{let E=T.trim();if(!E||E.length>pt)return _(`Base must contain 1 to ${pt} characters.`);return o({channel:k,v:R,type:"open-walkthrough",id:r(),payload:{base:E}})}});var Rt=2000;var Nr=["file","directory","other","missing"],Ut=(o)=>Boolean(o&&"sessionId"in o),xt=(o)=>Boolean(o&&"sent"in o&&!("sessionId"in o));var Do=500,mo=32000,$r=16000,gr=128,Gr=200,uo=2000,Pr=16000,Lr=80,Xr=200,Vr=16000;var Dr=2000;var It=20000,wo=1024,Wo=2000000;var yo=64000,Bo=8000,Mt=4000;var bt=960000;var mr=999,ur=1e4,bo=500,wr=["HOST_UNAVAILABLE","HOST_TIMEOUT","HOST_REJECTED","DISCONNECTED","DISABLED","BAD_PATH","NO_INTEGRATION","NO_SERVICE","SERVICE_FAILED","REQUEST_FAILED","RESPONSE_TOO_LARGE","NO_SESSION","SESSION_BUSY","NOT_GRANTED","NO_DIRECTORY","NOT_FOUND","FILE_TOO_LARGE","DENIED","NO_MODEL","MODEL_FAILED","UNSUPPORTED"],Wr=["stopped","starting","ready","failed"],Ic=new Set(wr),yr=(o)=>Ic.has(o),Br=(o)=>o&&yr(o)?o:"HOST_REJECTED",So=(o)=>{if(o===void 0)return!1;if(o===null||o===!0||o===!1)return!0;if(String(o)===o)return!0;if(Number(o)===o)return Number.isFinite(o);if(Array.isArray(o))return o.every(So);if(Object(o)===o)return Object.values(o).every(So);return!1},Kr=(o)=>So(o)&&JSON.stringify(o).length<=Vr,hr=(o)=>o?.trim().slice(0,Xr)??"",v=(o)=>{let r=o.id.trim().slice(0,gr),_=o.title.trim().slice(0,Gr),T=o.url.trim().slice(0,uo),E=o.text?.trim().slice(0,Pr),f=o.author?.trim().slice(0,Lr),a=o.kind==="pull"?"pull":"issue",A={providerId:o.providerId.trim(),id:r,title:_||r,url:T,kind:a};if(E)A.text=E;if(f)A.author=f;if(a==="pull"){let $=hr(o.branches?.head),m=hr(o.branches?.base);if($&&m)A.branches={head:$,base:m}}if(Kr(o.data))A.data=o.data;return A},Ct=(o)=>{let r=v(o);if(o.projectId)r.projectId=o.projectId;if(o.navigation)r.navigation=o.navigation;if(o.worktree)r.worktree=o.worktree;return r},et=(o)=>{let r={text:o.text.trim().slice(0,$r)};if(o.send)r.send=!0;return r},lt=(o)=>{if(o===null||!Number.isFinite(o))return null;return Math.min(mr,Math.max(0,Math.round(o)))},ht=(o)=>{if(!Number.isFinite(o))return 0;return Math.min(ur,Math.max(0,Math.ceil(o)))};var io=(o)=>o.length>0&&o.length<=wo&&!o.includes("\x00")&&!o.includes("\\");var Ko=(o)=>{if(!o.startsWith("/")||o.includes("\x00")||o.includes("\\")||o.includes("://"))return!1;if(o.length>Dr)return!1;return!o.split("/").some((_)=>_==="."||_==="..")},Mc=new Set(Wr),Nt=(o)=>Boolean(o&&"status"in o&&Mc.has(String(o.status))&&!("body"in o)),Fo=(o)=>Boolean(o&&"status"in o&&"body"in o&&Number.isInteger(o.status)),$t=(o)=>Boolean(o&&"content"in o&&String(o.content)===o.content),gt=(o)=>Boolean(o&&"written"in o&&o.written===!0),Gt=(o)=>Boolean(o&&"entries"in o&&Array.isArray(o.entries)),bc=new Set(Nr),Pt=(o)=>Boolean(o&&"kind"in o&&"size"in o&&bc.has(String(o.kind))&&Number.isFinite(o.size)),Lt=(o)=>Boolean(o&&"text"in o&&String(o.text)===o.text&&!("status"in o)),Cc=new Set(["workspace","shells","ready","directory","session","connection","settings","session-lifecycle","item","resolve","action","service-event","status-control-event","popover-closed","file-open","file-snapshot","file-saved","generate-late","microphone-audio","microphone-ended"]),ec=(o)=>Object(o)===o?o:null,kt=(o)=>String(o)===o&&o.length>0,lc=(o)=>{if(!kt(o.id))return null;if(o.ok===!0){let r={channel:k,v:R,type:"result",id:o.id,ok:!0};if(Object(o.payload)===o.payload)r.payload=o.payload;return r}if(o.ok===!1&&kt(o.error))return{channel:k,v:R,type:"result",id:o.id,ok:!1,error:o.error,code:Br(kt(o.code)?o.code:void 0)};return null},Xt=(o)=>{let r=ec(o);if(!r||r.channel!==k||r.v!==R)return null;if(r.type==="result")return lc(r);if(!Cc.has(String(r.type))||Object(r.payload)!==r.payload)return null;return r};var Fr=(o,r,_,T)=>{let E={channel:k,v:R},f=(A)=>A!==void 0&&(!A.trim()||A.length>1024),a=()=>_("UNSUPPORTED","This OpenChamber cannot target a session or remove a link.");return{sessionLink:(A)=>{if(f(A.sessionId))return _("HOST_REJECTED","Identity must contain 1 to 1024 characters.");if(A.sessionId!==void 0&&!T())return a();return o({...E,type:"session-link",id:r(),payload:{...v(A),sessionId:A.sessionId}})},sessionUnlink:({url:A,sessionId:$})=>{if(f($))return _("HOST_REJECTED","Identity must contain 1 to 1024 characters.");if(!T())return a();let m=A.trim().slice(0,uo);if(!m)return _("BAD_PATH","A link URL is required.");return o({...E,type:"session-unlink",id:r(),payload:{url:m,sessionId:$}})}}};var zr=(o)=>{if(!o||Object(o)!==o)return!1;let r=o;if(r.kind==="image"){let _=String(r.mime),T=String(r.dataUrl),E=r.background===null?null:String(r.background);return _===r.mime&&_.length>0&&T===r.dataUrl&&T.startsWith("data:")&&(E===null||E===r.background)}if(r.kind==="symbol"){let _=String(r.symbol),T=r.color===null?null:String(r.color);return _===r.symbol&&_.length>0&&(T===null||T===r.color)}return!1};var Hr=(o,r,_,T)=>{let E={channel:k,v:R},f=async(a)=>{if(a.kind!=="projects")_(a.projectId);let A=await o({...E,type:"workspace-read",id:r(),payload:a});if(!A||!("kind"in A)||!("state"in A)||A.kind!==a.kind)return T("Host did not return workspace data.");return A};return{listProjects:async()=>{let a=await f({kind:"projects"});if(a.kind!=="projects")return T("Expected projects.");return a},getProjectIcon:async(a)=>{_(a);let A=await o({...E,type:"project-icon",id:r(),payload:{projectId:a}});if(!zr(A))return T("Host did not return a project icon.");return A},listWorktrees:async(a)=>{let A=await f({kind:"worktrees",projectId:a});if(A.kind!=="worktrees")return T("Expected worktrees.");return A},listSessions:async(a)=>{let A=await f({kind:"sessions",projectId:a});if(A.kind!=="sessions")return T("Expected sessions.");return A}}};var Yr=(o)=>("key"in o)&&("metaKey"in o)&&("ctrlKey"in o),hc=(o)=>(o.metaKey||o.ctrlKey)&&!o.altKey&&!o.shiftKey&&o.key.toLowerCase()==="s";class i extends Error{code;constructor(o,r){super(r);this.name="HostRequestError",this.code=o}}var jr=()=>Promise.reject(new i("BAD_PATH",'Request path must start with "/" and stay on the declared origin.')),zo=()=>Promise.reject(new i("BAD_PATH",`File path must be 1 to ${wo} characters without NUL or backslash.`)),Ho=(o)=>{if(o===void 0)return;if(Object(o)!==o||Array.isArray(o)||o.scope!==void 0&&o.scope!=="instance"&&o.scope!=="device")throw new i("HOST_REJECTED",'Storage scope must be "instance" or "device".');return o.scope==="device"?"device":void 0},p=(o)=>{return o.value+=1,`oc-${o.value}`},Vt=(o={})=>{let r=o.target??("window"in globalThis?window:null);if(!r)throw new i("HOST_UNAVAILABLE","No window. connectHost runs in a browser frame.");let _=o.acceptSource??((t)=>t===r.parent),T=o.requestTimeoutMs??It,E=new Set,f=new Set,a=new Set,A=new Set,$=new Set,m=new Set,J=new Set,Z=new Set,q=new Set,eo=new Set,lo=new Set,co=new Set,tt=[],ko=null,Ro=null,ho=new Set,No=new Set,Uo=null,xo=null,rt=!1,_o=new Map,no=new Map,Eo=new Map,B=!1,O={value:0},s=null,H=null,Io=!1,Mo=!1,vt=null,u=null,or=(t)=>{if(!t)return null;return{sessionId:t.id,phase:t.busy?"started":"completed"}},L=(t)=>{r.parent.postMessage(t,"*")},tr=()=>{if(B||r.parent===r||co.size===0||s?.features?.lateGenerateResults!==!0)return;L({channel:k,v:R,type:"generate-late-listen"})},I=(t,c)=>{for(let d of t)try{d(c)}catch(S){console.error(S)}},rr=(t)=>{if(!(t instanceof MessageEvent))return;if(!_(t.source))return;let c=Xt(t.data);if(!c)return;if(c.type==="workspace"){let S=no.get(c.payload.subscriptionId);if(S)I([S],c.payload.snapshot);return}if(c.type==="shells"){let S=Eo.get(c.payload.subscriptionId);if(S)I([S],c.payload.snapshot);return}if(c.type==="microphone-audio"){u?.queue.push(c.payload.samples);return}if(c.type==="microphone-ended"){let S=u;if(!S)return;u=null,S.release(),I(S.endedListeners,c.payload.reason);return}if(c.type==="ready"){if(s=c.payload,H=or(c.payload.session),I(E,c.payload),I(f,c.payload.directory),I(a,c.payload.session),H)I(A,H);if(I($,c.payload.connection),I(m,c.payload.settings),I(J,c.payload.item),c.payload.block)I(Z,c.payload.block);tr();return}if(c.type==="service-event"){I(q,c.payload);return}if(c.type==="generate-late"){if(co.size===0)tt.push(c.payload);else I(co,c.payload);return}if(c.type==="directory"){if(s)s={...s,directory:c.payload.directory};I(f,c.payload.directory);return}if(c.type==="session"){if(s)s={...s,session:c.payload.session};if(!c.payload.session)H=null;else if(H?.sessionId!==c.payload.session.id)H=or(c.payload.session);I(a,c.payload.session);return}if(c.type==="session-lifecycle"){H=c.payload,I(A,c.payload);return}if(c.type==="connection"){if(s)s={...s,connection:c.payload.connection};I($,c.payload.connection);return}if(c.type==="settings"){if(s)s={...s,settings:c.payload.settings};I(m,c.payload.settings);return}if(c.type==="item"){if(s)s={...s,item:c.payload.item};I(J,c.payload.item);let S=t.ports[0];S?.postMessage(null),S?.close();return}if(c.type==="status-control-event"){I(eo,c.payload);return}if(c.type==="popover-closed"){I(lo,c.payload);return}if(c.type==="action"){let S=(x)=>{if(!B)L({channel:k,v:R,type:"action-result",id:c.id,payload:x})},U=Ro;if(!U){S({ok:!1,error:"This extension does not handle background actions."});return}Promise.resolve().then(()=>U(c.payload)).then(()=>S({ok:!0}),(x)=>{let M=(x instanceof Error?x.message:String(x)).trim();S({ok:!1,error:(M||"Action failed.").slice(0,bo)})});return}if(c.type==="file-open"){let S=c.payload;if(xo&&xr(xo,S))return;xo=S,I(ho,c.payload);return}if(c.type==="file-saved"){I(No,c.payload.version);return}if(c.type==="file-snapshot"){let S=(M)=>{if(!B)L({channel:k,v:R,type:"file-snapshot-result",id:c.id,payload:M})},U=(M)=>S({error:(M.trim()||"Could not read the edited file.").slice(0,bo)}),x=Uo;if(!x){U("This extension does not edit files.");return}Promise.resolve().then(()=>x(c.payload.purpose)).then((M)=>{if(st(M)>Xo){U(`The file is over ${Xo} ${"bytes"in M?"bytes":"characters"}.`);return}if(M.version.length>Vo){U(`The snapshot version is over ${Vo} characters.`);return}S({snapshot:"bytes"in M?{bytes:M.bytes,version:M.version}:{content:M.content,version:M.version}})},(M)=>U(M instanceof Error?M.message:String(M)));return}if(c.type==="resolve"){let S=(x)=>{L({channel:k,v:R,type:"resolve-result",id:c.id,payload:x})},U=ko;if(!U){S({error:"This extension does not resolve commands."});return}Promise.resolve().then(()=>U(c.payload)).then((x)=>S({item:x?v(x):null}),(x)=>{let M=(x instanceof Error?x.message:String(x)).trim();S({error:(M||"Command failed.").slice(0,bo)})});return}let d=_o.get(c.id);if(!d)return;if(clearTimeout(d.timer),_o.delete(c.id),c.ok){d.resolve(c.payload);return}d.reject(new i(c.code,c.error))};r.addEventListener("message",rr),L({channel:k,v:R,type:"hello"});let g=(t,c=T)=>{if(B||r.parent===r)return Promise.reject(new i("HOST_UNAVAILABLE","No host frame. This page is not in an iframe."));return new Promise((d,S)=>{let U=setTimeout(()=>{_o.delete(t.id),S(new i("HOST_TIMEOUT","Host did not answer in time."))},c);_o.set(t.id,{resolve:d,reject:S,timer:U}),L(t)})},h=(t)=>g(t).then(()=>{return}),l={channel:k,v:R},ct=(t)=>{if(!B&&r.parent!==r)L(t)},cr=()=>ct({...l,type:"file-save"}),_t=()=>{if(!B&&r.parent!==r)L({...l,type:"microphone-close",id:p(O)})},dc=async()=>{if(u)throw new i("HOST_REJECTED","The microphone is already open in this frame.");if(s?.features?.microphone!==!0)throw new i("UNSUPPORTED","This OpenChamber cannot share the microphone with extensions.");let t=globalThis.AudioContext;if(typeof t!=="function")throw new i("UNSUPPORTED","This frame has no Web Audio.");let c=new t;if(c.sampleRate<dt||c.sampleRate>it)throw c.close().catch(()=>{return}),new i("UNSUPPORTED",`Audio at ${c.sampleRate} Hz is not supported.`);let d=c.state==="suspended"?c.resume().catch(()=>{return}):void 0,S=Ar(Math.round(c.sampleRate/4)),U=c.createScriptProcessor(1024,1,1);U.onaudioprocess=(W)=>S.pull(W.outputBuffer.getChannelData(0));let x=c.createMediaStreamDestination();U.connect(x);let M=new Set,To={queue:S,endedListeners:M,release:()=>{U.onaudioprocess=null,U.disconnect(),S.clear();for(let W of x.stream.getTracks())W.stop();c.close().catch(()=>{return})}};u=To;try{let W=await g({...l,type:"microphone-open",id:p(O),payload:{sampleRate:c.sampleRate}},at);if(!W||!("opened"in W)||W.opened!==!0)throw new i("HOST_REJECTED","Host did not open the microphone.");if(await d,u!==To)throw new i("DISCONNECTED","The microphone closed while it was opening.")}catch(W){if(u===To)u=null;throw To.release(),_t(),W}return{stream:x.stream,close:()=>{if(u!==To)return;u=null,To.release(),_t()},onEnded:(W)=>{return M.add(W),()=>{M.delete(W)}}}},_r=(t)=>{if(!Yr(t)||!hc(t))return;t.preventDefault(),cr()},nr=(t)=>{if(!Yr(t)||t.key!=="Escape"||s?.surface!=="popover"||!s.popover)return;t.preventDefault(),dr(s.popover.id,"escape").catch(()=>{return})},$o=()=>{let t=s?.surface==="popover"?s.popover:void 0;if(!t)return;let c=Io||Mo;if(vt===c)return;vt=c,ir(t.id,c).catch(()=>{return})},go=()=>{if(s?.surface!=="popover"||Io)return;Io=!0,$o()},Er=(t)=>{if(s?.surface!=="popover"||t.relatedTarget!==null||!Io)return;Io=!1,$o()},Tr=()=>{if(s?.surface!=="popover"||Mo)return;Mo=!0,$o()},Sr=()=>{if(s?.surface!=="popover"||!Mo)return;Mo=!1,$o()},K=(t,c=1024)=>{if(!t.trim()||t.length>c)throw new i("HOST_REJECTED",`Identity must contain 1 to ${c} characters.`)},nt=async(t,c)=>{if(t.kind!=="projects")K(t.projectId);let d=p(O);no.set(d,c);try{await h({...l,type:"workspace-subscribe",id:p(O),payload:{subscriptionId:d,query:t}})}catch(S){if(no.delete(d),!B)L({...l,type:"workspace-unsubscribe",id:p(O),payload:{subscriptionId:d}});throw S}return()=>{if(!no.delete(d)||B)return;L({...l,type:"workspace-unsubscribe",id:p(O),payload:{subscriptionId:d}})}},ic=async(t,c)=>{if(t.kind==="session")K(t.sessionId);if(t.kind==="project")K(t.projectId);let d=p(O);Eo.set(d,c);try{await h({...l,type:"shells-subscribe",id:p(O),payload:{subscriptionId:d,scope:t}})}catch(S){if(Eo.delete(d),!B)L({...l,type:"shells-unsubscribe",id:p(O),payload:{subscriptionId:d}});throw S}return()=>{if(!Eo.delete(d)||B)return;L({...l,type:"shells-unsubscribe",id:p(O),payload:{subscriptionId:d}})}},Go=async(t)=>{if("key"in t&&(t.key.length===0||t.key.length>Tt))throw new i("HOST_REJECTED","Storage key must contain 1 to 128 characters.");if(t.op==="set"&&!So(t.value))throw new i("HOST_REJECTED","Storage values must be JSON.");if(t.op==="set"&&new TextEncoder().encode(JSON.stringify(t.value)).length>St)throw new i("HOST_REJECTED","Storage value exceeds 64 KiB.");if(t.scope==="device"&&s?.features?.deviceStorage!==!0)throw new i("UNSUPPORTED","This host does not support device storage.");let c=await g({...l,type:"storage",id:p(O),payload:t});if(!c||!("storage"in c)||c.op!==t.op)throw new i("HOST_REJECTED","Host did not return storage data.");return c},dr=(t,c)=>s?.features?.popovers!==!0&&!(s?.surface==="popover"&&s.popover?.id===t)?Promise.reject(new i("UNSUPPORTED","This host does not support popovers.")):h({...l,type:"popover-close",id:p(O),payload:c?{id:t,reason:c}:{id:t}}),ir=(t,c)=>s?.features?.popovers!==!0&&!(s?.surface==="popover"&&s.popover?.id===t)?Promise.reject(new i("UNSUPPORTED","This host does not support popovers.")):h({...l,type:"popover-anchor",id:p(O),payload:{id:t,active:c}});return r.addEventListener("keydown",nr,!0),r.addEventListener("pointerover",go),r.addEventListener("pointermove",go),r.addEventListener("pointerout",Er),r.addEventListener("focus",Tr),r.addEventListener("blur",Sr),{onAction:(t)=>{return Ro=t,()=>{if(Ro===t)Ro=null}},...Hr(g,()=>p(O),K,(t)=>Promise.reject(new i("HOST_REJECTED",t))),onProjects:(t)=>nt({kind:"projects"},(c)=>{if(c.kind==="projects")t(c)}),onWorktrees:(t,c)=>nt({kind:"worktrees",projectId:t},(d)=>{if(d.kind==="worktrees")c(d)}),onSessions:(t,c)=>nt({kind:"sessions",projectId:t},(d)=>{if(d.kind==="sessions")c(d)}),onRunningShells:(t,c)=>ic(t,c),readShellOutput:async(t,c)=>{K(t,Po);let d=c?.cursor;if(d!==void 0&&(!Number.isInteger(d)||d<0))throw new i("HOST_REJECTED","Shell output cursor must be a non-negative integer.");let S=c?.tailBytes;if(S!==void 0&&(!Number.isInteger(S)||S<1||S>Lo))throw new i("HOST_REJECTED",`Shell output tailBytes must be an integer between 1 and ${Lo}.`);let x=await g({...l,type:"shell-output",id:p(O),payload:{shellId:t,cursor:d,tailBytes:S}});if(!x||typeof x.output!=="string"||!Number.isFinite(x.cursor))throw new i("HOST_REJECTED","Host did not return shell output.");return x},stopShell:async(t)=>{if(K(t,Po),(await g({...l,type:"shell-stop",id:p(O),payload:{shellId:t}}))?.stopped!==!0)throw new i("HOST_REJECTED","Host did not stop the shell.");return{stopped:!0}},openSession:async(t,c)=>{K(t),await h({...l,type:"open-session",id:p(O),payload:{sessionId:t,messageId:c?.messageId}})},storage:{get:async(t,c)=>{let d=Ho(c),S={op:"get",key:t};if(d)S.scope=d;let U=await Go(S);return U.op==="get"&&U.found?U.value:void 0},set:async(t,c,d)=>{let S=Ho(d),U={op:"set",key:t,value:c};if(S)U.scope=S;await Go(U)},delete:async(t,c)=>{let d=Ho(c),S={op:"delete",key:t};if(d)S.scope=d;await Go(S)},keys:async(t)=>{let c=Ho(t),d={op:"keys"};if(c)d.scope=c;let S=await Go(d);if(S.op!=="keys")throw new i("HOST_REJECTED","Expected storage keys.");return S.keys}},onReady:(t)=>{if(E.add(t),s)t(s);return()=>{E.delete(t)}},onDirectory:(t)=>{if(f.add(t),s)t(s.directory);return()=>{f.delete(t)}},onSession:(t)=>{if(a.add(t),s)t(s.session);return()=>{a.delete(t)}},onSessionLifecycle:(t)=>{if(A.add(t),H)t(H);return()=>{A.delete(t)}},onConnection:(t)=>{if($.add(t),s)t(s.connection);return()=>{$.delete(t)}},onSettings:(t)=>{if(m.add(t),s)t(s.settings);return()=>{m.delete(t)}},onItem:(t)=>{if(J.add(t),s)t(s.item);return()=>{J.delete(t)}},onBlock:(t)=>{if(Z.add(t),s?.block)t(s.block);return()=>{Z.delete(t)}},onServiceEvent:(t)=>{return q.add(t),()=>{q.delete(t)}},onStatusControl:(t)=>{return eo.add(t),()=>{eo.delete(t)}},onPopoverClosed:(t)=>{return lo.add(t),()=>{lo.delete(t)}},setStatusControls:(t)=>{if(s?.features?.statusControls!==!0)return Promise.reject(new i("UNSUPPORTED","This host does not support status controls."));if(!kr(t))return Promise.reject(new i("HOST_REJECTED","Status controls must have unique bounded ids and valid selected options."));return h({...l,type:"status-controls",id:p(O),payload:{controls:t}})},openPopover:(t)=>{if(s?.features?.popovers!==!0)return Promise.reject(new i("UNSUPPORTED","This host does not support popovers."));if(!Ot(t))return Promise.reject(new i("HOST_REJECTED","Popover requests need bounded geometry and JSON data."));return h({...l,type:"popover-open",id:p(O),payload:t})},closePopover:dr,setPopoverAnchorActive:ir,onResolve:(t)=>{return ko=t,()=>{if(ko===t)ko=null}},toast:(t)=>{let c=t.message.trim();if(!c||c.length>Do)return Promise.reject(new i("HOST_REJECTED",`Toast message must contain 1 to ${Do} characters.`));if(t.copy&&t.copy!==!0&&(!t.copy.text.length||t.copy.text.length>mo))return Promise.reject(new i("HOST_REJECTED",`Toast copy text must contain 1 to ${mo} characters.`));return h({channel:k,v:R,type:"toast",id:p(O),payload:{...t,message:c}})},openUrl:(t)=>h({channel:k,v:R,type:"open-url",id:p(O),payload:{url:t}}),...lr(h,()=>p(O),(t)=>Promise.reject(new i("HOST_REJECTED",t))),answerBlock:(t)=>h({channel:k,v:R,type:"block-answer",id:p(O),payload:{text:t.trim().slice(0,Rt)}}),writeClipboard:(t)=>h({channel:k,v:R,type:"clipboard-write",id:p(O),payload:{text:t}}),compose:(t)=>h({channel:k,v:R,type:"compose",id:p(O),payload:t}),attach:(t)=>h({channel:k,v:R,type:"attach",id:p(O),payload:v(t)}),startSession:async(t)=>{if(t.projectId!==void 0)K(t.projectId);let c=t.worktree;if(c&&c!==!0)if(c.kind==="existing")K(c.directory);else{if(c.name!==void 0)K(c.name,200);if(c.baseBranch!==void 0)K(c.baseBranch,200)}let d=await g({channel:k,v:R,type:"start-session",id:p(O),payload:Ct(t)},o.requestTimeoutMs??180000);if(!Ut(d))throw new i("HOST_REJECTED","Host did not return a session.");return d},prompt:(t)=>g({channel:k,v:R,type:"prompt",id:p(O),payload:et(t)}).then((c)=>{if(!xt(c))throw new i("HOST_REJECTED","Host did not return a prompt result.");return c}),...Fr(h,()=>p(O),(t,c)=>Promise.reject(new i(t,c)),()=>s?.features?.sessionLinks===!0),close:()=>h({channel:k,v:R,type:"close",id:p(O)}),oauthStart:()=>h({channel:k,v:R,type:"oauth-start",id:p(O)}),oauthDisconnect:()=>h({channel:k,v:R,type:"oauth-disconnect",id:p(O)}),request:(t)=>(Ko(t.path)?g({channel:k,v:R,type:"request",id:p(O),payload:t}):jr()).then((c)=>{if(!Fo(c))throw new i("HOST_REJECTED","Host request result was empty.");return c}),serviceRequest:(t)=>(Ko(t.path)?g({channel:k,v:R,type:"service-request",id:p(O),payload:t}):jr()).then((c)=>{if(!Fo(c))throw new i("HOST_REJECTED","Host service request result was empty.");return c}),serviceStatus:()=>g({channel:k,v:R,type:"service-status",id:p(O)}).then((t)=>{if(!Nt(t))throw new i("HOST_REJECTED","Host did not return service status.");return t}),readFile:(t)=>(io(t)?g({channel:k,v:R,type:"file-read",id:p(O),payload:{path:t}}):zo()).then((c)=>{if(!$t(c))throw new i("HOST_REJECTED","Host did not return file content.");return c}),writeFile:(t,c)=>{if(!io(t))return zo();if(c.length>Wo)return Promise.reject(new i("FILE_TOO_LARGE",`Content is over ${Wo} characters.`));return g({channel:k,v:R,type:"file-write",id:p(O),payload:{path:t,content:c}}).then((d)=>{if(!gt(d))throw new i("HOST_REJECTED","Host did not confirm the write.");return d})},listDir:(t)=>(io(t)?g({channel:k,v:R,type:"file-list",id:p(O),payload:{path:t}}):zo()).then((c)=>{if(!Gt(c))throw new i("HOST_REJECTED","Host did not return directory entries.");return c}),stat:(t)=>(io(t)?g({channel:k,v:R,type:"file-stat",id:p(O),payload:{path:t}}):zo()).then((c)=>{if(!Pt(c))throw new i("HOST_REJECTED","Host did not return file status.");return c}),generate:(t)=>{let c=t.prompt.trim(),d=t.system?.trim();if(c.length===0||c.length>yo)return Promise.reject(new i("HOST_REJECTED",`Prompt must be 1 to ${yo} characters.`));if(d!==void 0&&(d.length===0||d.length>Bo))return Promise.reject(new i("HOST_REJECTED",`System prompt must be 1 to ${Bo} characters.`));let S=t.maxOutputTokens===void 0?void 0:Math.min(Mt,Math.max(1,Math.floor(t.maxOutputTokens)));if(S!==void 0&&!Number.isFinite(S))return Promise.reject(new i("HOST_REJECTED","maxOutputTokens must be a number."));let U={prompt:c};if(d!==void 0)U.system=d;if(S!==void 0)U.maxOutputTokens=S;return g({channel:k,v:R,type:"generate",id:p(O),payload:U},o.requestTimeoutMs??bt).then((x)=>{if(!Lt(x))throw new i("HOST_REJECTED","Host did not return generated text.");return x})},onLateGenerateResult:(t)=>{co.add(t);for(let c of tt.splice(0))I([t],c);return tr(),()=>{co.delete(t)}},openMicrophone:dc,setBadge:(t)=>h({channel:k,v:R,type:"badge",id:p(O),payload:{count:lt(t)}}),setHeight:(t)=>h({channel:k,v:R,type:"resize",id:p(O),payload:{height:ht(t)}}),onFileOpen:(t)=>{if(ho.add(t),!rt)rt=!0,r.addEventListener("keydown",_r,!0);if(xo)t(xo);return()=>{ho.delete(t)}},onFileSnapshot:(t)=>{return Uo=t,()=>{if(Uo===t)Uo=null}},onFileSaved:(t)=>{return No.add(t),()=>{No.delete(t)}},reportFileChange:(t)=>ct({...l,type:"file-change",payload:{dirty:t.dirty,edited:t.edited}}),requestFileSave:cr,reportFileUnsupported:()=>ct({...l,type:"file-unsupported"}),dispose:()=>{for(let t of no.keys())L({...l,type:"workspace-unsubscribe",id:p(O),payload:{subscriptionId:t}});no.clear();for(let t of Eo.keys())L({...l,type:"shells-unsubscribe",id:p(O),payload:{subscriptionId:t}});if(Eo.clear(),u)_t(),u.release(),u=null;if(B=!0,ko=null,Ro=null,Uo=null,ho.clear(),No.clear(),rt)r.removeEventListener("keydown",_r,!0);r.removeEventListener("message",rr),r.removeEventListener("keydown",nr,!0),r.removeEventListener("pointerover",go),r.removeEventListener("pointermove",go),r.removeEventListener("pointerout",Er),r.removeEventListener("focus",Tr),r.removeEventListener("blur",Sr);for(let t of _o.values())clearTimeout(t.timer),t.reject(new i("HOST_UNAVAILABLE","Host client was disposed."));_o.clear(),E.clear(),f.clear(),a.clear(),A.clear(),$.clear(),m.clear(),J.clear(),Z.clear(),q.clear(),eo.clear(),lo.clear(),co.clear(),tt.length=0}}};var Qr=["browser.open","browser.snapshot","browser.click","browser.type","browser.select","browser.scroll","browser.back","browser.forward","browser.inspect","browser.capture","browser.resize","browser.close"];var u_=new Set(Qr);var Jr=["none","agent","user"];var W_=new Set(Jr);var Nc=[["--oc-bg","background"],["--oc-elevated","elevated"],["--oc-fg","foreground"],["--oc-muted","muted"],["--oc-subtle","subtle"],["--oc-border","border"],["--oc-hover","hover"],["--oc-selection","selection"],["--oc-focus","focus"],["--oc-primary","primary"],["--oc-muted-surface","mutedSurface"],["--oc-elevated-fg","elevatedForeground"],["--oc-active","active"],["--oc-selection-fg","selectionForeground"],["--oc-primary-fg","primaryForeground"],["--oc-primary-text","primaryText"],["--oc-success-text","successText"],["--oc-warning-text","warningText"],["--oc-error-text","errorText"],["--oc-info-text","infoText"],["--oc-success","success"],["--oc-warning","warning"],["--oc-error","error"],["--oc-info","info"],["--oc-font","font"],["--oc-mono","mono"],["--oc-radius","radius"],["--surface-background","background"],["--surface-elevated","elevated"],["--surface-foreground","foreground"],["--surface-muted-foreground","muted"],["--surface-subtle","subtle"],["--interactive-border","border"],["--interactive-hover","hover"],["--interactive-selection","selection"],["--interactive-focus-ring","focus"],["--primary","primary"],["--surface-muted","mutedSurface"],["--surface-elevated-foreground","elevatedForeground"],["--interactive-active","active"],["--interactive-selection-foreground","selectionForeground"],["--primary-foreground","primaryForeground"],["--primary-text","primaryText"],["--success-text","successText"],["--warning-text","warningText"],["--error-text","errorText"],["--info-text","infoText"],["--status-success","success"],["--status-warning","warning"],["--status-error","error"],["--status-info","info"],["--font-sans","font"],["--font-mono","mono"],["--radius","radius"]],$c=[["--oc-syntax-keyword","--syntax-keyword","syntaxKeyword"],["--oc-syntax-string","--syntax-string","syntaxString"],["--oc-syntax-number","--syntax-number","syntaxNumber"],["--oc-syntax-function","--syntax-function","syntaxFunction"],["--oc-syntax-type","--syntax-type","syntaxType"],["--oc-syntax-comment","--syntax-comment","syntaxComment"],["--oc-syntax-variable","--syntax-variable","syntaxVariable"],["--oc-syntax-operator","--syntax-operator","syntaxOperator"]],Zr=(o,r)=>{r.style.colorScheme=o.mode;for(let[_,T]of Nc)r.style.setProperty(_,o.tokens[T]);for(let[_,T,E]of $c){let f=o.tokens[E]??"";r.style.setProperty(_,f),r.style.setProperty(T,f)}r.style.setProperty("font-family",o.tokens.font),r.style.setProperty("font-size",o.tokens.fontSize??"0.875rem"),r.style.setProperty("line-height","1.45"),r.style.setProperty("color",o.tokens.foreground)},Dt=(o,r)=>{if(Zr(o.theme,r),r.dataset)r.dataset.ocSurface=o.surface,r.dataset.ocTheme=o.theme.mode};var gc={"surface-background":"bg","surface-elevated":"elevated","surface-elevated-foreground":"elevated-fg","surface-foreground":"fg","surface-muted-foreground":"muted","surface-muted":"muted-surface","surface-subtle":"subtle","interactive-border":"border","interactive-hover":"hover","interactive-active":"active","interactive-selection":"selection","interactive-selection-foreground":"selection-fg","interactive-focus-ring":"focus",primary:"primary","primary-foreground":"primary-fg","primary-text":"primary-text","success-text":"success-text","warning-text":"warning-text","error-text":"error-text","info-text":"info-text","status-success":"success","status-warning":"warning","status-error":"error","status-info":"info","font-sans":"font","font-mono":"mono",radius:"radius"},b=(o,r)=>`var(--${o}, var(--oc-${gc[o]}, ${r}))`,j=b("surface-background","transparent"),jo=b("surface-elevated","transparent"),ao=b("surface-elevated-foreground","inherit"),w=b("surface-foreground","inherit"),C=b("surface-muted-foreground","gray"),Gc=b("surface-muted","transparent"),oo=b("interactive-border","currentColor"),X=b("interactive-hover","transparent"),to=b("interactive-active","transparent"),mt=b("interactive-selection","transparent"),ut=b("interactive-selection-foreground","inherit"),Y=b("primary","currentColor"),wt=b("primary-text","inherit"),Wt=b("error-text","inherit"),Pc=b("font-sans","inherit"),yt=b("font-mono","monospace"),tc=b("radius","9px"),Bt=`calc(${tc} - 2px)`,qr=`calc(${tc} - 4px)`,e=(o,r,_="transparent")=>`color-mix(in srgb, ${o} ${r}%, ${_})`,vr=`background-image: linear-gradient(${X}, ${X});`,Kt=(o,r="0.5px")=>`box-shadow: inset 0 0 0 ${r} ${o}, var(--oc-sdk-field-lift);`,Ft="border-color: var(--oc-sdk-edge); box-shadow: var(--oc-sdk-raised-lift);",oc="box-shadow: var(--oc-sdk-lit);",zt=`inset 0 0.5px 0 0 ${e(w,8)}, 0 1px 2px 0 rgb(0 0 0 / 0.4)`,Lc=`
:root {
  --oc-sdk-edge: ${e(w,16)};
  --oc-sdk-field-bg: ${jo};
  --oc-sdk-raised-bg: ${j};
  --oc-sdk-field-lift: inset 0 1px 2px 0 rgb(0 0 0 / 0.04);
  --oc-sdk-raised-lift: 0 1px 1.5px 0 rgb(0 0 0 / 0.08);
  --oc-sdk-lit: inset 0 1px 0 0 rgb(255 255 255 / 0.2), 0 1px 1.5px 0 rgb(0 0 0 / 0.1);
  --oc-sdk-float-edge: rgb(0 0 0 / 0.14);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.7), 0 1px 2px -0.5px rgb(0 0 0 / 0.06), 0 4px 8px -2px rgb(0 0 0 / 0.08), 0 12px 20px -4px rgb(0 0 0 / 0.06);
}
:root[data-oc-theme="dark"] {
  --oc-sdk-edge: ${e(w,14)};
  --oc-sdk-field-bg: ${e(j,50,jo)};
  --oc-sdk-raised-bg: ${jo};
  --oc-sdk-field-lift: ${zt};
  --oc-sdk-raised-lift: ${zt};
  --oc-sdk-lit: ${zt};
  --oc-sdk-float-edge: rgb(0 0 0 / 0.55);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.04), inset 0 0 0 0.5px rgb(255 255 255 / 0.08), 0 8px 16px 0 rgb(0 0 0 / 0.25), 0 4px 8px 0 rgb(0 0 0 / 0.25);
}`,Yo=(o)=>{let r=b(`status-${o}`,"currentColor");return`
.oc-sdk[data-tone="${o}"], .oc-sdk [data-tone="${o}"] { --oc-sdk-tone: ${r}; --oc-sdk-tone-text: ${b(`${o}-text`,"inherit")}; }`},n=(o)=>`calc(${o}rem / 14)`,Xc=`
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
`,rc=`${Lc}
.oc-sdk { color: ${w}; font-family: ${Pc}; }
.oc-sdk :focus-visible, .oc-sdk:focus-visible { outline: none; }
.oc-sdk :where(button, a[href], [role="button"], [role="tab"], [role="option"]):focus-visible, button.oc-sdk:focus-visible { ${vr} }
.oc-sdk-mono { font-family: ${yt}; }
.oc-sdk-muted { color: ${C}; }
${Yo("success")}${Yo("warning")}${Yo("error")}${Yo("info")}
.oc-sdk[data-tone="primary"], .oc-sdk [data-tone="primary"] { --oc-sdk-tone: ${Y}; --oc-sdk-tone-text: ${wt}; }

.oc-sdk-btn { border-radius: ${Bt}; transition: background 150ms ease-out, color 150ms ease-out; }
.oc-sdk-btn[data-size="xs"] { border-radius: ${qr}; }
.oc-sdk-btn[data-variant="default"] { color: ${wt}; background: ${e(Y,10,j)}; border-color: ${e(Y,12)}; ${oc} }
.oc-sdk-btn[data-variant="default"]:hover { background: ${e(Y,16,j)}; }
.oc-sdk-btn[data-variant="default"]:active { background: ${e(Y,22,j)}; box-shadow: none; }
.oc-sdk-btn[data-variant="secondary"] { background: ${Gc}; color: var(--oc-fg); }
.oc-sdk-btn[data-variant="secondary"]:hover { background-image: linear-gradient(${X}, ${X}); }
.oc-sdk-btn[data-variant="secondary"]:active { background-image: linear-gradient(${to}, ${to}); }
.oc-sdk-btn[data-variant="outline"] { background: var(--oc-sdk-raised-bg); color: ${ao}; ${Ft} }
.oc-sdk-btn[data-variant="outline"]:hover { background-image: linear-gradient(${X}, ${X}); }
.oc-sdk-btn[data-variant="outline"]:active { background-image: linear-gradient(${to}, ${to}); box-shadow: none; }
.oc-sdk-btn[data-variant="ghost"] { background: transparent; }
.oc-sdk-btn[data-variant="ghost"]:hover { background: ${X}; }
.oc-sdk-btn[data-variant="ghost"]:active { background: ${to}; }
.oc-sdk-btn[data-variant="destructive"] { --oc-sdk-tone: ${b("status-error","red")}; color: ${Wt}; background: ${e("var(--oc-sdk-tone)",7,j)}; border-color: ${e("var(--oc-sdk-tone)",12)}; ${oc} }
.oc-sdk-btn[data-variant="destructive"]:hover { background: ${e("var(--oc-sdk-tone)",9,j)}; }
.oc-sdk-btn[data-variant="destructive"]:active { background: ${e("var(--oc-sdk-tone)",11,j)}; box-shadow: none; }

.oc-sdk-field-note { color: ${C}; }
.oc-sdk-field[data-invalid="true"] .oc-sdk-field-note { color: ${Wt}; }
.oc-sdk-input { border-radius: ${Bt}; background: var(--oc-sdk-field-bg); color: ${ao}; ${Kt("var(--oc-sdk-edge)")} transition: background 150ms ease-out; }
.oc-sdk-input::placeholder { color: ${C}; }
.oc-sdk-input:hover:not(:focus) { background-image: linear-gradient(${X}, ${X}); }
.oc-sdk-input:focus, .oc-sdk-input:focus-visible { ${Kt(e(w,26),"1px")} }
.oc-sdk-field[data-invalid="true"] .oc-sdk-input, .oc-sdk-field[data-invalid="true"] .oc-sdk-input:focus { ${Kt(b("status-error","red"),"1px")} }
.oc-sdk-input[data-mono="true"] { font-family: ${yt}; }

.oc-sdk-search-icon { color: ${C}; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-icon { color: ${Y}; }
.oc-sdk-search-clear { border-radius: ${qr}; color: ${C}; }
.oc-sdk-search-clear:hover { background: ${X}; color: ${w}; }

.oc-sdk-trigger { border-radius: ${Bt}; background: var(--oc-sdk-raised-bg); color: ${ao}; ${Ft} transition: background 150ms ease-out; }
.oc-sdk-trigger:hover { background-image: linear-gradient(${X}, ${X}); }
.oc-sdk-trigger[aria-expanded="true"] { background-image: linear-gradient(${to}, ${to}); }
.oc-sdk-trigger-value[data-empty="true"] { color: ${C}; }
.oc-sdk-trigger-chevron { color: ${C}; }
/* The app's floating level: the glass edge (a hairline ring and a lit top line, dark outside and light inside in dark themes) over soft shadows. The outer ring is the border, over the page like the app's. */
.oc-sdk-popup { --surface-foreground: ${ao}; border-color: var(--oc-sdk-float-edge); border-radius: 12px; background: ${jo}; background-clip: padding-box; color: ${ao}; box-shadow: var(--oc-sdk-float); }
.oc-sdk-option { border-radius: 8px; }
.oc-sdk-option[data-active="true"] { background: ${X}; }
/* A selected option shows a check mark in the text colour, like the app's own pickers. Options without the mark come
   from bundles built before it existed and keep the selection fill as their only sign of the choice. */
.oc-sdk-option[aria-selected="true"]:not([data-mark]) { background: ${mt}; color: ${ut}; }
.oc-sdk-option-check { color: ${w}; }
.oc-sdk-option[data-destructive="true"] { color: ${Wt}; }
.oc-sdk-option[data-destructive="true"][data-active="true"] { background: ${e(b("status-error","red"),10)}; }
.oc-sdk-option-hint { color: ${C}; }
.oc-sdk-popup-empty { color: ${C}; }

/* Checked stays neutral: the mark carries the state, and the primary colour stays with primary actions. */
.oc-sdk-check-box { border-color: ${oo}; border-radius: 4px; color: ${w}; transition: border-color 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box { border-color: ${e(w,60,oo)}; }
.oc-sdk-check-thumb { border-radius: 9999px; background: ${oo}; transition: background 150ms ease-out; }
.oc-sdk-check-thumb::after { border-radius: 9999px; background: ${j}; transition: transform 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb { background: ${Y}; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb::after { transform: translateX(var(--oc-sdk-thumb-travel, 16px)); }
.oc-sdk-check:focus-visible { box-shadow: none; }
.oc-sdk-check:focus-visible .oc-sdk-check-box, .oc-sdk-check:focus-visible .oc-sdk-check-thumb { ${vr} }
.oc-sdk-check-desc { color: ${C}; }

.oc-sdk-tabs { border-radius: 10px; }
.oc-sdk-tabs[data-track="true"] { background: ${e(w,4)}; box-shadow: inset 0 1px 2px 0 rgb(0 0 0 / 0.16); }
.oc-sdk-tab { border-radius: 8px; color: ${C}; transition: color 150ms ease-out, background 150ms ease-out; }
.oc-sdk-tab:hover { color: ${w}; }
.oc-sdk-tab[aria-selected="true"] { color: ${ut}; background: ${mt}; border-color: ${oo}; }
.oc-sdk-tabs[data-track="true"] .oc-sdk-tab[aria-selected="true"] { color: ${ao}; background: var(--oc-sdk-raised-bg); ${Ft} }
.oc-sdk-tab-count { color: ${C}; }

/* The app's neutral badge: a step of the text colour, the same in every theme. */
.oc-sdk-badge { border-radius: 9999px; background: ${e(w,6)}; color: ${C}; }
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
.oc-sdk-spinner-ring { border-color: ${oo}; border-top-color: ${Y}; border-radius: 9999px; }

/* Set apart by its tint alone, like the app's banners. */
.oc-sdk-banner { border-color: transparent; border-radius: 8px; background: ${e("var(--oc-sdk-tone)",10)}; }
.oc-sdk-banner-title { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); }
.oc-sdk-banner-body { color: ${C}; }

.oc-sdk-separator { color: ${C}; }
.oc-sdk-separator::before, .oc-sdk-separator::after { background: ${e(oo,40)}; }

.oc-sdk-progress-label { color: ${C}; }
/* The app's progress: a groove a step of the text colour, green once done. Older bundles mark done only through aria-valuenow. */
.oc-sdk-progress-track { border-radius: 9999px; background: ${e(w,6)}; }
.oc-sdk-progress-fill { border-radius: 9999px; background: var(--oc-sdk-tone, ${Y}); }
.oc-sdk-progress-track[aria-valuenow="100"] > .oc-sdk-progress-fill:not([data-tone]) { background: ${b("status-success","currentColor")}; }
.oc-sdk-progress[data-done="true"] .oc-sdk-progress-value { color: ${b("success-text","inherit")}; }

.oc-sdk-text a { color: ${wt}; text-decoration: underline; text-underline-offset: 2px; }
.oc-sdk-text img { border-radius: 8px; border: 1px solid ${e(oo,60)}; }
`,G=`
${Et}
${Xc}
${rc}`;var wc=440,Wc=48,nc=336,yc=1e4,Bc={dollar:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.0049 22.0027C6.48204 22.0027 2.00488 17.5256 2.00488 12.0027C2.00488 6.4799 6.48204 2.00275 12.0049 2.00275C17.5277 2.00275 22.0049 6.4799 22.0049 12.0027C22.0049 17.5256 17.5277 22.0027 12.0049 22.0027ZM12.0049 20.0027C16.4232 20.0027 20.0049 16.421 20.0049 12.0027C20.0049 7.58447 16.4232 4.00275 12.0049 4.00275C7.5866 4.00275 4.00488 7.58447 4.00488 12.0027C4.00488 16.421 7.5866 20.0027 12.0049 20.0027ZM8.50488 14.0027H14.0049C14.281 14.0027 14.5049 13.7789 14.5049 13.5027C14.5049 13.2266 14.281 13.0027 14.0049 13.0027H10.0049C8.62417 13.0027 7.50488 11.8835 7.50488 10.5027C7.50488 9.12203 8.62417 8.00275 10.0049 8.00275H11.0049V6.00275H13.0049V8.00275H15.5049V10.0027H10.0049C9.72874 10.0027 9.50488 10.2266 9.50488 10.5027C9.50488 10.7789 9.72874 11.0027 10.0049 11.0027H14.0049C15.3856 11.0027 16.5049 12.122 16.5049 13.5027C16.5049 14.8835 15.3856 16.0027 14.0049 16.0027H13.0049V18.0027H11.0049V16.0027H8.50488V14.0027Z" fill="currentColor"/></svg>',chat:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.76282 17H20V5H4V18.3851L5.76282 17ZM6.45455 19L2 22.5V4C2 3.44772 2.44772 3 3 3H21C21.5523 3 22 3.44772 22 4V18C22 18.5523 21.5523 19 21 19H6.45455Z" fill="currentColor"/></svg>',robot:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 4.05493C17.5 4.55237 21 8.36745 21 13V22H3V13C3 8.36745 6.50005 4.55237 11 4.05493V1H13V4.05493ZM19 20V13C19 9.13401 15.866 6 12 6C8.13401 6 5 9.13401 5 13V20H19ZM12 18C9.23858 18 7 15.7614 7 13C7 10.2386 9.23858 8 12 8C14.7614 8 17 10.2386 17 13C17 15.7614 14.7614 18 12 18ZM12 16C13.6569 16 15 14.6569 15 13C15 11.3431 13.6569 10 12 10C10.3431 10 9 11.3431 9 13C9 14.6569 10.3431 16 12 16ZM12 14C11.4477 14 11 13.5523 11 13C11 12.4477 11.4477 12 12 12C12.5523 12 13 12.4477 13 13C13 13.5523 12.5523 14 12 14Z" fill="currentColor"/></svg>',branch:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.10508 15.2101C8.21506 15.6501 9 16.7334 9 18C9 19.6569 7.65685 21 6 21C4.34315 21 3 19.6569 3 18C3 16.6938 3.83481 15.5825 5 15.1707V8.82929C3.83481 8.41746 3 7.30622 3 6C3 4.34315 4.34315 3 6 3C7.65685 3 9 4.34315 9 6C9 7.30622 8.16519 8.41746 7 8.82929V11.9996C7.83566 11.3719 8.87439 11 10 11H14C15.3835 11 16.5482 10.0635 16.8949 8.78991C15.7849 8.34988 15 7.26661 15 6C15 4.34315 16.3431 3 18 3C19.6569 3 21 4.34315 21 6C21 7.3332 20.1303 8.46329 18.9274 8.85392C18.5222 11.2085 16.4703 13 14 13H10C8.61653 13 7.45179 13.9365 7.10508 15.2101ZM6 17C5.44772 17 5 17.4477 5 18C5 18.5523 5.44772 19 6 19C6.55228 19 7 18.5523 7 18C7 17.4477 6.55228 17 6 17ZM6 5C5.44772 5 5 5.44772 5 6C5 6.55228 5.44772 7 6 7C6.55228 7 7 6.55228 7 6C7 5.44772 6.55228 5 6 5ZM18 5C17.4477 5 17 5.44772 17 6C17 6.55228 17.4477 7 18 7C18.5523 7 19 6.55228 19 6C19 5.44772 18.5523 5 18 5Z" fill="currentColor"/></svg>'},Kc=`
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
    max-height: ${nc}px;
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
`,Fc=(o)=>o.includes(".")?o.replace(/0+$/,"").replace(/\.$/,""):o,so=(o)=>{let r=Number.isFinite(o)&&o>0?o:0;return`$${Fc(r.toFixed(4))}`},Jt=(o)=>o.toLowerCase().startsWith("zh"),N=(o,r,_)=>{let T=document.createElement(o);if(r)T.className=r;if(_!==void 0)T.textContent=_;return T},Ec=(o)=>{let r=N("span","icon");return r.innerHTML=Bc[o],r},z=Vt(),y=document.querySelector("#root");if(!y)throw Error("Missing #root");var Tc=document.createElement("style");Tc.textContent=Kc;document.head.append(Tc);var Oo="en",F=null,Sc=!1,cc=null,_c=0,P=null,ro=null,Yt=!1,jt=!1,vo=null,ot=0,zc=()=>{if(!Sc)return;let o=Jt(Oo)?"刷新":"Refresh";if(cc===o)return;cc=o,z.setStatusControls([{kind:"button",id:"refresh",label:o}]).catch(()=>{return})},fo=(o,r,_)=>{let T=o?o.offsetHeight:0,E=r&&r.previousElementSibling?.classList.contains("divider")?7:0,f=r?Math.min(nc,r.scrollHeight):0,a=_?_.offsetHeight:0,A=T+E+f+a+2,$=Math.min(wc,Math.max(Wc,Math.ceil(A)));if($===_c)return;_c=$,z.setHeight($).catch(()=>{return})},Qt=(o)=>{let r=N("div","row");if(o.tooltip)r.title=o.tooltip;r.append(Ec(o.icon));let _=N("span","label",o.label);if(_.dir="auto",r.append(_),o.badge)r.append(N("span",o.badge.info?"pill info":"pill",o.badge.text));let T=N("span",`value${o.valueClass?` ${o.valueClass}`:""}`,o.value);return T.dir="ltr",r.append(T),r},Zt=()=>{let o=Jt(Oo),r=y.querySelector(".list")?.scrollTop??0;y.replaceChildren();let _=null,T=null,E=null;if(ro){E=N("p","note error",ro),E.dir="auto",y.append(E),fo(_,T,E);return}if(!P){E=N("p","note",o?"正在加载子树开销…":"Loading subtree cost…"),E.dir="auto",y.append(E),fo(_,T,E);return}if(!P.hasOpenCodeUrl){E=N("p","note warning",o?"未注入 OPENCHAMBER_OPENCODE_URL，请在 Settings → Extensions 中授予 OpenCode 只读权限。":"OPENCHAMBER_OPENCODE_URL is missing. Grant OpenCode read access in Settings → Extensions."),E.dir="auto",y.append(E),fo(_,T,E);return}if(!F){E=N("p","note",o?"选择或开始一个会话以查看精确子树开销。":"Select or start a session to inspect subtree cost."),E.dir="auto",y.append(E),fo(_,T,E);return}if(!P.root){E=N("p",P.syncError?"note error":"note",P.syncError?o?`读取 OpenCode 会话失败：${P.syncError}`:`Failed to query OpenCode sessions: ${P.syncError}`:o?`在 OpenCode 中未找到会话 ${F}。`:`Session ${F} was not found in OpenCode.`),E.dir="auto",y.append(E),fo(_,T,E);return}let f=P.root;if(_=N("div","summary"),_.append(Qt({icon:"dollar",label:o?"总开销":"Total",value:so(f.totalCost),valueClass:f.totalCost>0?"accent":"muted",badge:f.subagentCount>0?{text:o?`${f.subagentCount} 个子会话`:`${f.subagentCount} sub`,info:!0}:void 0,tooltip:o?"来自 OpenCode /api/session 的精确汇总：当前会话 + 所有后代子会话":"Authoritative rollup from OpenCode /api/session: current session plus all descendants"}),Qt({icon:"chat",label:o?"当前会话":"Session",value:so(f.ownCost),valueClass:f.ownCost>0?"":"muted",tooltip:`${f.title} (${f.id})`}),Qt({icon:"robot",label:o?"子智能体汇总":"Subagents",value:so(f.subagentCost),valueClass:f.subagentCost>0?"":"muted",badge:f.subagentCount>0?{text:String(f.subagentCount)}:void 0,tooltip:o?`全部后代子会话共 ${f.subagentCount} 个（点击下方任意条目可跳转查看）`:`${f.subagentCount} total descendant sessions (click any row below to open)`})),y.append(_),P.items.length>0){y.append(N("div","divider")),T=N("div","list");for(let a of P.items){let A=N("button",`row row-btn subagent${a.archived?" archived":""}`);if(A.type="button",a.depth>0)A.style.paddingInlineStart=`${4+Math.min(a.depth,5)*14}px`;let $=a.descendantCount>0?o?` · 含 ${a.descendantCount} 孙会话 (自身 ${so(a.ownCost)})`:` · +${a.descendantCount} nested (own ${so(a.ownCost)})`:"",m=a.archived?o?" · 已归档":" · archived":"";A.title=`${a.title} (${a.id})${$}${m}`,A.addEventListener("click",()=>{z.openSession(a.id).catch(()=>{return})});let J=N("span",a.subtreeCost>0?"dot":"dot muted"),Z=N("span","label",a.title);if(Z.dir="auto",A.append(J,Ec("branch"),Z),a.archived)A.append(N("span","pill",o?"归档":"archived"));if(a.descendantCount>0)A.append(N("span","pill",`+${a.descendantCount}`));let q=N("span",`value${a.subtreeCost>0?"":" muted"}`,so(a.subtreeCost));q.dir="ltr",A.append(q),T.append(A)}if(y.append(T),r>0)T.scrollTop=r}if(P.syncError)E=N("p","note warning",o?`后台刷新异常（显示缓存）：${P.syncError}`:`Background sync error (cached): ${P.syncError}`),E.dir="auto",y.append(E);fo(_,T,E)},po=async()=>{if(Yt){jt=!0;return}Yt=!0;let o=++ot;try{let r={locale:Oo};if(F)r.sessionId=F;let _=await z.serviceRequest({method:"GET",path:"/rollup",query:r});if(o!==ot)return;if(_.status<200||_.status>=300)throw Error(`HTTP ${_.status}`);P=JSON.parse(_.body),ro=null}catch(r){if(o!==ot)return;let _=Jt(Oo);if(r instanceof i&&r.code==="NO_SERVICE")ro=_?"请在 Settings → Extensions 中允许此扩展的本地服务与 OpenCode 访问权限。":"Allow the local service and OpenCode permissions in Settings → Extensions.";else if(r instanceof i&&r.code==="DISABLED")ro=_?"扩展当前已被停用。":"Extension is currently paused.";else ro=_?`无法读取本地服务：${r instanceof Error?r.message:String(r)}`:`Failed to reach subtree-cost service: ${r instanceof Error?r.message:String(r)}`}finally{if(Yt=!1,Zt(),jt)jt=!1,po()}},qt=(o=150)=>{if(vo!==null)window.clearTimeout(vo);vo=window.setTimeout(()=>{vo=null,po()},o)},Hc=async()=>{try{let o={locale:Oo};if(F)o.sessionId=F;await z.serviceRequest({method:"POST",path:"/rollup",query:o,body:JSON.stringify({id:"refresh"})})}catch{}await po()};z.onReady((o)=>{Dt(o,document.documentElement),Oo=o.locale||"en",F=o.session?.id??null,Sc=Boolean(o.features?.statusControls),zc(),Zt(),po()});z.onSession((o)=>{let r=o?.id??null;if(r===F)return;F=r,ot+=1,P=null,ro=null,Zt(),po()});z.onSessionLifecycle(()=>{qt(150)});z.onServiceEvent((o)=>{if(o.topic==="tree-updated")qt(150)});z.onStatusControl((o)=>{if(o.id==="refresh")Hc()});document.addEventListener("visibilitychange",()=>{if(!document.hidden)qt(50)});window.setInterval(()=>{if(!document.hidden)po()},yc);})();
