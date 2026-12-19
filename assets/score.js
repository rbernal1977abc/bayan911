/* Bayan911 · Firebase live core + UI kit + Batangas map + charts */
window.B911=(function(){"use strict";
var SDK="https://www.gstatic.com/firebasejs/11.0.2/",CK="b911_cfg";
var COLS=["users","citizens","units","tickets","alerts","notes","audit","settings"];
var cfg,M,app,auth,fs,cache={},cs={},ss=[],ws=[],S={status:"boot",error:null,user:null,profile:null,kind:null};
COLS.forEach(function(c){cache[c]=[];cs[c]=[]});
function $(s,r){return (r||document).querySelector(s)}function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function I(n,c){return '<svg class="ic '+(c||"")+'"><use href="#i-'+n+'"/></svg>'}
function uid(p){return (p||"id")+"_"+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function cl(v,a,b){return Math.max(a,Math.min(b,v))}
function ini(n){return String(n||"?").trim().split(/\s+/).map(function(w){return w[0]}).slice(0,2).join("").toUpperCase()}
function ts(t){if(!t)return"—";try{return new Intl.DateTimeFormat("en-PH",{timeZone:"Asia/Manila",hour:"2-digit",minute:"2-digit",hour12:false}).format(t)}catch(e){return new Date(t).toTimeString().slice(0,5)}}
function rel(t){if(!t)return"—";var s=Math.max(0,(Date.now()-t)/1000);return s<60?Math.floor(s)+"s ago":s<3600?Math.floor(s/60)+"m ago":s<86400?Math.floor(s/3600)+"h ago":Math.floor(s/86400)+"d ago"}
/* geo */
var B={t:14.16,b:13.60,l:120.58,r:121.30};
function xy(lat,lng){return[(lng-B.l)/(B.r-B.l)*1000,(B.t-lat)/(B.t-B.b)*780]}
function geo(x,y){return{lat:+(B.t-y/780*(B.t-B.b)).toFixed(6),lng:+(B.l+x/1000*(B.r-B.l)).toFixed(6)}}
function km(a,b){var dy=(b.lat-a.lat)*111.32,dx=(b.lng-a.lng)*111.32*Math.cos((a.lat+b.lat)/2*Math.PI/180);return Math.sqrt(dx*dx+dy*dy)}
function brg(a,b){var y=Math.sin((b.lng-a.lng)*Math.PI/180)*Math.cos(b.lat*Math.PI/180),x=Math.cos(a.lat*Math.PI/180)*Math.sin(b.lat*Math.PI/180)-Math.sin(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.cos((b.lng-a.lng)*Math.PI/180);return(Math.atan2(y,x)*180/Math.PI+360)%360}
function card(d){return["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"][Math.round(((d%360)+360)%360/22.5)%16]}
function eta(k){return Math.max(1,Math.round(k/45*60))}
var PL=[["Santo Tomas",14.1079,121.1414,1],["Tanauan",14.0862,121.1497,1],["Malvar",14.0435,121.158],["Lipa",13.9411,121.1631,1],["Mataasnakahoy",13.964,121.108],["Balete",13.993,121.093],["Talisay",14.0022,121.0166],["San Nicolas",13.943,120.964],["Laurel",13.977,120.926],["Agoncillo",13.933,120.926],["Santa Teresita",13.888,120.966],["Alitagtag",13.964,121.018],["Cuenca",13.904,121.053],["San Jose",13.876,121.108],["Padre Garcia",13.883,121.19],["Rosario",13.846,121.206],["San Juan",13.828,121.193],["Lobo",13.746,121.24],["Taysan",13.783,121.183],["Ibaan",13.818,121.133],["Batangas City",13.7565,121.0583,1],["San Pascual",13.783,121.05],["Bauan",13.79,121.008],["Mabini",13.75,120.94],["Tingloy",13.664,120.872],["San Luis",13.85,120.87],["Lemery",13.879,120.911],["Taal",13.883,120.933],["Balayan",13.937,120.733],["Tuy",13.964,120.735],["Calaca",13.933,120.813],["Calatagan",13.833,120.633],["Lian",13.904,120.65],["Nasugbu",14.07,120.632]].map(function(p){return{name:p[0],lat:p[1],lng:p[2],city:!!p[3]}});
function near(lat,lng){var b=PL[20],d=1e9;PL.forEach(function(p){var q=km({lat:lat,lng:lng},p);if(q<d){d=q;b=p}});return b.name}
var TY={fire:{l:"Fire",i:"flame",c:"#FF4D2E"},flood:{l:"Flood",i:"waves",c:"#17C8E8"},medical:{l:"Medical",i:"cross",c:"#2FD98F"},accident:{l:"Road Accident",i:"car",c:"#FFC53D"},rescue:{l:"Rescue",i:"buoy",c:"#3D7DFF"},landslide:{l:"Landslide",i:"mountain",c:"#F45D9E"},electrical:{l:"Electrical",i:"bolt",c:"#FF8A1F"},structural:{l:"Structural",i:"home",c:"#A78BFA"},missing:{l:"Missing Person",i:"user",c:"#2DD4BF"},security:{l:"Security",i:"shield",c:"#94A3B8"},volcanic:{l:"Volcanic / Ashfall",i:"volcano",c:"#FF8163"}};
var SV={critical:{l:"CRITICAL",c:"#FF4D2E",r:4},high:{l:"HIGH",c:"#FF8A1F",r:3},moderate:{l:"MODERATE",c:"#FFC53D",r:2},low:{l:"LOW",c:"#17C8E8",r:1}};
var ST={new:{l:"NEW",c:"#17C8E8"},verified:{l:"VERIFIED",c:"#FFC53D"},dispatched:{l:"DISPATCHED",c:"#FF8A1F"},onscene:{l:"ON SCENE",c:"#3D7DFF"},resolved:{l:"RESOLVED",c:"#2FD98F"},dismissed:{l:"DISMISSED",c:"#6B829C"}};
var UT={fire:{l:"BFP Fire",i:"flame",c:"#FF4D2E"},police:{l:"PNP Police",i:"shield",c:"#3D7DFF"},medical:{l:"EMS / Red Cross",i:"cross",c:"#2FD98F"},rescue:{l:"PDRRMO Rescue",i:"buoy",c:"#FF8A1F"},coast:{l:"Coast Guard",i:"boat",c:"#17C8E8"},barangay:{l:"Barangay Tanod",i:"users",c:"#F45D9E"}};
var US={available:{l:"Available",c:"#2FD98F"},enroute:{l:"En Route",c:"#17C8E8"},onscene:{l:"On Scene",c:"#3D7DFF"},offline:{l:"Off Duty",c:"#6B829C"}};
/* icons */
function y(id,b){return '<symbol id="i-'+id+'" viewBox="0 0 24 24">'+b+'</symbol>'}
var SP='<svg width="0" height="0" style="position:absolute"><defs>'+
y("shield",'<path d="M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z"/>')+y("volcano",'<path d="m9 3 1.5 3h3L15 3"/><path d="M8 10h8l6 11H2L8 10z"/>')+
y("siren",'<path d="M7 18v-6a5 5 0 0 1 10 0v6"/><path d="M5 21h14"/><path d="M12 4V2"/><path d="m5.3 6.3-1.4-1.4"/><path d="m18.7 6.3 1.4-1.4"/>')+
y("flame",'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>')+
y("waves",'<path d="M2 6c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2"/><path d="M2 12c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2"/><path d="M2 18c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2"/>')+
y("cross",'<path d="M11 3h2v8h8v2h-8v8h-2v-8H3v-2h8z"/>')+y("car",'<path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11"/><path d="M3 11h18v6h-2"/><path d="M5 17H3v-6"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/>')+
y("mountain",'<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>')+y("bolt",'<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>')+
y("user",'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>')+y("users",'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/>')+
y("buoy",'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m4.93 4.93 4.24 4.24"/><path d="m14.83 14.83 4.24 4.24"/><path d="m14.83 9.17 4.24-4.24"/><path d="m4.93 19.07 4.24-4.24"/>')+
y("boat",'<path d="M2 20c2 1.4 4 1.4 6 0s4-1.4 6 0 4 1.4 6 0"/><path d="M4 17 3 12h18l-2 5"/><path d="M12 3v9"/><path d="m12 4 6 8H7"/>')+
y("radio",'<circle cx="12" cy="12" r="2"/><path d="M4.9 19.1a10 10 0 0 1 0-14.2"/><path d="M7.8 16.2a6 6 0 0 1 0-8.4"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4"/><path d="M19.1 4.9a10 10 0 0 1 0 14.2"/>')+
y("phone",'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"/>')+
y("chat",'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>')+
y("camera",'<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>')+
y("pin",'<path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>')+
y("truck",'<rect x="1" y="5" width="14" height="11" rx="1"/><path d="M15 8h4l4 4v4h-8V8z"/><circle cx="6" cy="18.5" r="2"/><circle cx="18" cy="18.5" r="2"/>')+
y("bell",'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>')+
y("vol",'<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9 9 0 0 1 0 14"/>')+y("volx",'<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/>')+
y("search",'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>')+y("plus",'<path d="M12 5v14"/><path d="M5 12h14"/>')+y("x",'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>')+y("check",'<path d="M20 6 9 17l-5-5"/>')+
y("cr",'<path d="m9 6 6 6-6 6"/>')+y("cd",'<path d="m6 9 6 6 6-6"/>')+y("cu",'<path d="m18 15-6-6-6 6"/>')+y("clock",'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>')+
y("signal",'<path d="M2 20h.01"/><path d="M7 20v-4"/><path d="M12 20v-8"/><path d="M17 20V8"/><path d="M22 20V4"/>')+
y("chart",'<path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/>')+y("dl",'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>')+
y("ul",'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>')+
y("edit",'<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>')+y("trash",'<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>')+
y("undo",'<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>')+y("grip",'<circle cx="9" cy="5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="5" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="19" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="19" r="1.2" fill="currentColor" stroke="none"/>')+
y("zin",'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6"/><path d="M8 11h6"/>')+y("zout",'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M8 11h6"/>')+
y("target",'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>')+y("xh",'<circle cx="12" cy="12" r="9"/><path d="M22 12h-4"/><path d="M6 12H2"/><path d="M12 6V2"/><path d="M12 22v-4"/>')+
y("send",'<path d="m22 2-7 20-4-9-9-4 20-7z"/><path d="M22 2 11 13"/>')+y("alert",'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>')+
y("eye",'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>')+y("menu",'<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>')+
y("info",'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>')+y("home",'<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>')+
y("mega",'<path d="m3 11 18-5v12L3 13v-2z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>')+y("act",'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>')+
y("bat",'<rect x="2" y="7" width="16" height="10" rx="2"/><path d="M22 11v2"/>')+y("bmk",'<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>')+
y("out",'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>')+
y("gps",'<circle cx="12" cy="12" r="3"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="M2 12h3"/><path d="M19 12h3"/><circle cx="12" cy="12" r="8"/>')+
y("list",'<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>')+
y("nav",'<path d="m3 11 19-9-9 19-2-8-8-2z"/>')+y("copy",'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>')+
y("mail",'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>')+y("lock",'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>')+
y("key",'<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.5 12.5 8-8"/><path d="m16 6 2 2"/><path d="m19 3 2 2"/>')+
y("refresh",'<path d="M21 2v6h-6"/><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M3 22v-6h6"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/>')+
y("cog",'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>')+
y("cloud",'<path d="M17.5 19a4.5 4.5 0 0 0 .5-9h-1.3A7 7 0 1 0 4 15.2"/><path d="M12 12v9"/><path d="m8 17 4 4 4-4"/>')+'</defs></svg>';
/* overlays */
function root(){if($("#b-ov"))return;document.body.insertAdjacentHTML("afterbegin",SP);var d=document.createElement("div");d.id="b-ov";
d.innerHTML='<div class="dsc" id="b-dsc"></div><aside class="drw" id="b-drw"></aside><div class="mr" id="b-mr"></div><div class="toasts" id="b-tst"></div><div class="ctip" id="b-ct"></div>';
document.body.appendChild(d);$("#b-dsc").onclick=closeDrawer;
document.addEventListener("keydown",function(e){if(e.key==="Escape"){if($("#b-mr").classList.contains("open"))closeModal();else closeDrawer()}});
document.addEventListener("click",function(e){if(e.target.classList&&e.target.classList.contains("msc"))closeModal();if(e.target.closest("[data-bx]"))closeModal()})}
var dFn=null;
function drawer(h,f){root();dFn=f||null;$("#b-drw").innerHTML=h;$("#b-drw").classList.add("open");$("#b-dsc").classList.add("open")}
function closeDrawer(){root();$("#b-drw").classList.remove("open");$("#b-dsc").classList.remove("open");dFn=null}
function redraw(){if(dFn&&$("#b-drw").classList.contains("open"))dFn()}
function modal(h,w){root();$("#b-mr").innerHTML='<div class="msc"></div><div class="mdl '+(w?"wide":"")+'">'+h+"</div>";$("#b-mr").classList.add("open")}
function closeModal(){root();$("#b-mr").classList.remove("open");$("#b-mr").innerHTML=""}
var tn=0,ta={};
function toast(t,m,k,a,d){root();k=k||"info";d=d||5000;var id="t"+(++tn);if(a)ta[id]=a.fn;
var e=document.createElement("div");e.className="tst t-"+k;e.id=id;e.style.setProperty("--td",d+"ms");
e.innerHTML=I({info:"info",success:"check",warn:"alert",danger:"alert"}[k])+'<div class="tx"><b>'+esc(t)+"</b>"+(m?"<span>"+esc(m)+"</span>":"")+"</div>"+(a?'<button class="btn xs" data-ta="'+id+'">'+I("undo","sm")+esc(a.label)+"</button>":"")+'<button data-tx="'+id+'" style="color:var(--t3)">'+I("x","sm")+"</button>";
$("#b-tst").appendChild(e);setTimeout(function(){kill(id)},d)}
function kill(id){var e=document.getElementById(id);if(!e)return;e.classList.add("out");setTimeout(function(){if(e.parentNode)e.remove()},240);delete ta[id]}
document.addEventListener("click",function(e){var x=e.target.closest("[data-tx]");if(x)return kill(x.dataset.tx);var a=e.target.closest("[data-ta]");if(a){var f=ta[a.dataset.ta];kill(a.dataset.ta);if(f)f()}});
/* sound */
var AF={ctx:null,on:true,unlock:function(){if(!this.ctx){try{this.ctx=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(this.ctx&&this.ctx.state==="suspended")this.ctx.resume()},
t:function(f,d,y,g,w){if(!this.on||!this.ctx||this.ctx.state!=="running")return;var t=this.ctx.currentTime+(w||0),o=this.ctx.createOscillator(),a=this.ctx.createGain();o.type=y||"sine";o.frequency.value=f;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g||.04,t+.012);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);a.connect(this.ctx.destination);o.start(t);o.stop(t+d+.05)},
p:function(n){if(!this.on)return;this.unlock();if(!this.ctx)return;if(n==="alert"){this.t(920,.14,"square",.04);this.t(680,.19,"square",.04,.16)}else if(n==="radio"){this.t(1450,.05,"square",.028);this.t(980,.07,"square",.028,.06)}else if(n==="ok"){this.t(680,.1,"sine",.04);this.t(1020,.16,"sine",.04,.1)}else this.t(1280,.07,"sine",.026)}};
document.addEventListener("pointerdown",function(){AF.unlock()},{once:true});
/* media */
function compress(f){return new Promise(function(res,rej){var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var s=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext("2d").drawImage(im,0,0,c.width,c.height);var q=.7,o=c.toDataURL("image/jpeg",q);while(o.length>165000&&q>.26){q-=.12;o=c.toDataURL("image/jpeg",q)}res({kind:"photo",url:o,name:f.name})};im.onerror=function(){rej(new Error("Bad image"))};im.src=fr.result};fr.onerror=function(){rej(new Error("Read failed"))};fr.readAsDataURL(f)})}
/* charts */
var DP=Math.min(devicePixelRatio||1,2);
function prep(cv,h){var w=cv.clientWidth||(cv.parentElement?cv.parentElement.clientWidth:300)||300;h=h||+cv.getAttribute("height")||200;cv.width=w*DP;cv.height=h*DP;cv.style.height=h+"px";var c=cv.getContext("2d");c.setTransform(DP,0,0,DP,0,0);return{c:c,w:w,h:h}}
function rr(c,x,y,w,h,r){r=Math.min(r,h/2,w/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function line(cv,cfg){if(!cv)return;var p=prep(cv,cfg.h),c=p.c,w=p.w,h=p.h,P={l:38,r:12,t:12,b:22};c.clearRect(0,0,w,h);
var pts=cfg.points||[];if(!pts.length){c.fillStyle="#6B829C";c.font="12px Inter";c.fillText("Awaiting live data",P.l,h/2);return}
var mn=Math.max(0,Math.min.apply(null,pts)-1),mx=Math.max.apply(null,pts)+1;if(mn===mx)mx=mn+1;
function X(i){return P.l+(w-P.l-P.r)*(pts.length<=1?0:i/(pts.length-1))}function Y(v){return P.t+(h-P.t-P.b)*(1-(v-mn)/(mx-mn))}
c.font="9.5px 'IBM Plex Mono'";c.textAlign="right";
for(var g=0;g<=4;g++){var v=mn+(mx-mn)*g/4,yy=Y(v);c.strokeStyle="rgba(34,54,76,.6)";c.beginPath();c.moveTo(P.l,yy);c.lineTo(w-P.r,yy);c.stroke();c.fillStyle="#6B829C";c.fillText(v.toFixed(0),P.l-6,yy+3)}
var gr=c.createLinearGradient(0,P.t,0,h-P.b);gr.addColorStop(0,cfg.color+"55");gr.addColorStop(1,cfg.color+"00");
c.beginPath();pts.forEach(function(v,i){i?c.lineTo(X(i),Y(v)):c.moveTo(X(0),Y(v))});c.lineTo(X(pts.length-1),h-P.b);c.lineTo(X(0),h-P.b);c.closePath();c.fillStyle=gr;c.fill();
c.strokeStyle=cfg.color;c.lineWidth=2;c.lineJoin="round";c.beginPath();pts.forEach(function(v,i){i?c.lineTo(X(i),Y(v)):c.moveTo(X(0),Y(v))});c.stroke();
c.fillStyle=cfg.color;c.beginPath();c.arc(X(pts.length-1),Y(pts[pts.length-1]),3,0,7);c.fill();
c.textAlign="center";c.fillStyle="#6B829C";(cfg.xt||[]).forEach(function(t){c.fillText(t[1],X(t[0]),h-6)})}
function bars(cv,cfg){if(!cv)return;var p=prep(cv,cfg.h),c=p.c,w=p.w,h=p.h;c.clearRect(0,0,w,h);
if(!cfg.items.length){c.fillStyle="#6B829C";c.font="12px Inter";c.fillText("Awaiting live data",12,h/2);return}
var lw=cfg.lw||104,P={l:lw,r:44,t:6,b:6},mx=Math.max.apply(null,cfg.items.map(function(i){return i.value}))*1.05||1,rh=(h-P.t-P.b)/cfg.items.length;
cfg.items.forEach(function(it,i){var yy=P.t+i*rh;c.fillStyle="#A2B6CB";c.textAlign="right";c.font="10.5px Inter";c.fillText(it.label,lw-8,yy+rh/2+3);
var bw=(w-P.l-P.r)*it.value/mx;c.fillStyle="rgba(34,54,76,.45)";rr(c,P.l,yy+rh/2-7,w-P.l-P.r,14,4);c.fill();
var g=c.createLinearGradient(P.l,0,P.l+bw,0);g.addColorStop(0,it.color+"99");g.addColorStop(1,it.color);c.fillStyle=g;rr(c,P.l,yy+rh/2-7,Math.max(3,bw),14,4);c.fill();
c.fillStyle=it.color;c.textAlign="left";c.font="10px 'IBM Plex Mono'";c.fillText(String(it.value),P.l+bw+6,yy+rh/2+3)})}
function donut(cv,items){if(!cv)return;var p=prep(cv,180),c=p.c,w=p.w,h=p.h;c.clearRect(0,0,w,h);
var cx=w/2,cy=h/2,r=Math.min(w,h)/2-13,tot=items.reduce(function(a,i){return a+i.value},0),a=-Math.PI/2;
if(!tot){c.strokeStyle="#22364C";c.lineWidth=21;c.beginPath();c.arc(cx,cy,r,0,7);c.stroke()}
else items.forEach(function(it){if(!it.value)return;var a2=a+it.value/tot*Math.PI*2;c.strokeStyle=it.color;c.lineWidth=21;c.beginPath();c.arc(cx,cy,r,a+.02,Math.max(a+.02,a2-.02));c.stroke();a=a2});
c.fillStyle="#EDF3F9";c.font="700 28px Rajdhani";c.textAlign="center";c.fillText(String(tot),cx,cy+2);c.fillStyle="#6B829C";c.font="9px 'IBM Plex Mono'";c.fillText("TOTAL",cx,cy+17)}
/* map */
var LAND="M 60 118 C 130 62 250 34 380 32 C 520 30 660 36 762 52 C 862 68 942 118 958 196 C 972 268 946 350 936 424 C 926 500 902 566 862 606 C 820 648 760 664 700 656 C 646 648 606 626 566 620 C 520 613 486 630 452 620 C 410 608 380 570 344 540 C 300 504 250 486 200 462 C 148 437 96 408 66 360 C 36 312 30 200 60 118 Z",
LAKE="M 486 150 C 512 118 566 108 610 122 C 654 136 682 172 686 214 C 690 258 668 300 632 318 C 596 336 546 336 512 316 C 478 296 462 258 466 218 C 469 190 476 166 486 150 Z",
BAY="M 540 616 C 596 604 664 610 720 628 C 776 646 806 682 800 716 C 794 750 748 768 686 770 C 616 772 546 758 512 730 C 484 707 490 668 512 644 C 522 632 530 622 540 616 Z";
function map(host,o){o=o||{};root();
host.innerHTML='<div class="mui tl"></div><div class="mui tr">'+(o.mini?"":'<div class="lvb"><span class="pd"></span>LIVE</div>')+'<button class="zb" data-z="in">'+I("zin","sm")+'</button><button class="zb" data-z="out">'+I("zout","sm")+'</button><button class="zb" data-z="re">'+I("xh","sm")+'</button></div><div class="mui bl"><div class="leg">'+(o.pick?'<span><i style="background:#17C8E8"></i>Your GPS</span><span><i style="background:#FF4D2E"></i>Incident pin</span><span>tap to pin · drag pin</span>':'<span><i style="background:#FF4D2E"></i>Critical</span><span><i style="background:#FF8A1F"></i>High</span><span><i style="background:#3D7DFF"></i>Responder</span><span><i class="d" style="background:#17C8E8"></i>Citizen GPS</span>')+'</div></div><div class="mtip"></div>';
var svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("class","map");svg.setAttribute("viewBox","0 0 1000 780");svg.setAttribute("preserveAspectRatio","xMidYMid meet");
var g="",x,yy;for(x=0;x<=1000;x+=100)g+='<line x1="'+x+'" y1="0" x2="'+x+'" y2="780" stroke="#101E2E"/>';for(yy=0;yy<=780;yy+=100)g+='<line x1="0" y1="'+yy+'" x2="1000" y2="'+yy+'" stroke="#101E2E"/>';
var mu="";PL.forEach(function(p){var q=xy(p.lat,p.lng);mu+='<circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="'+(p.city?3.2:2.1)+'" fill="'+(p.city?"#4E7096":"#31517D")+'"/><text x="'+(q[0]+6).toFixed(1)+'" y="'+(q[1]+3).toFixed(1)+'" font-size="9" fill="#6B829C" font-family="Inter,sans-serif">'+esc(p.name)+"</text>"});
svg.innerHTML='<defs><linearGradient id="lk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0F3550"/><stop offset="1" stop-color="#0A2438"/></linearGradient><linearGradient id="ld" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#101E2E"/><stop offset="1" stop-color="#0C1622"/></linearGradient><radialGradient id="vl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FF4D2E" stop-opacity=".6"/><stop offset="1" stop-color="#FF4D2E" stop-opacity="0"/></radialGradient></defs>'+g+
'<g class="wd"><path d="'+LAND+'" fill="url(#ld)" stroke="#2C4A68" stroke-width="1.5"/><path d="'+BAY+'" fill="url(#lk)" stroke="#1E5A80" stroke-width="1.2" opacity=".92"/><path d="'+LAKE+'" fill="url(#lk)" stroke="#1E6E90" stroke-width="1.5"/><ellipse cx="404" cy="692" rx="26" ry="16" fill="url(#ld)" stroke="#2C4A68" stroke-width="1.2"/><text x="574" y="238" font-size="13" letter-spacing="4" fill="#2E7EA0" font-family="Rajdhani" font-weight="600" text-anchor="middle">TAAL LAKE</text><text x="650" y="706" font-size="12" letter-spacing="4" fill="#2E7EA0" fill-opacity=".7" font-family="Rajdhani" font-weight="600" text-anchor="middle">BATANGAS BAY</text><circle cx="566" cy="228" r="27" fill="url(#vl)"/><path d="M555 236 l7 -13 h8 l7 13 Z" fill="#FF8163" stroke="#0A121C" stroke-width="1.2"/><text x="566" y="254" font-size="8" fill="#FF9C7C" text-anchor="middle" font-family="IBM Plex Mono">TAAL</text>'+mu+'<g class="lC"></g><g class="lT"></g><g class="lU"></g><g class="lX"></g></g>';
host.prepend(svg);
var wd=$(".wd",svg),lT=$(".lT",svg),lU=$(".lU",svg),lC=$(".lC",svg),lX=$(".lX",svg),tip=$(".mtip",host);
var M={k:o.zoom||1,tx:0,ty:0,tk:o.zoom||1,ttx:0,tty:0},alive=true,raf,mode,st;
if(o.center){M.ttx=500-o.center[0]*M.tk;M.tty=390-o.center[1]*M.tk;M.tx=M.ttx;M.ty=M.tty}
var lay={tickets:true,units:true,citizens:true},lcc={tickets:"#FF4D2E",units:"#3D7DFF",citizens:"#17C8E8"};
if(!o.mini&&!o.pick){$(".mui.tl",host).innerHTML=Object.keys(lay).map(function(l){return '<button class="lc act" data-l="'+l+'" style="--lcc:'+lcc[l]+'"><span class="sw"></span>'+l.toUpperCase()+"</button>"}).join("");
$$("[data-l]",host).forEach(function(b){b.onclick=function(){lay[b.dataset.l]=!lay[b.dataset.l];b.classList.toggle("act",lay[b.dataset.l]);ap()}})}
function ap(){lT.style.display=lay.tickets?"":"none";lU.style.display=lay.units?"":"none";lC.style.display=lay.citizens?"":"none"}
function met(){var r=svg.getBoundingClientRect(),s=Math.min(r.width/1000,r.height/780)||1;return{r:r,s:s,ox:(r.width-1000*s)/2,oy:(r.height-780*s)/2}}
function tw(cx,cy){var m=met();return[((cx-m.r.left-m.ox)/m.s-M.tx)/M.k,((cy-m.r.top-m.oy)/m.s-M.ty)/M.k]}
function za(cx,cy,f){var m=met(),px=(cx-m.r.left-m.ox)/m.s,py=(cy-m.r.top-m.oy)/m.s,k2=cl(M.tk*f,.5,7),wx=(px-M.ttx)/M.tk,wy=(py-M.tty)/M.tk;M.tk=k2;M.ttx=px-wx*k2;M.tty=py-wy*k2}
$$("[data-z]",host).forEach(function(b){b.onclick=function(){var r=svg.getBoundingClientRect();if(b.dataset.z==="re"){M.tk=o.zoom||1;M.ttx=o.center?500-o.center[0]*M.tk:0;M.tty=o.center?390-o.center[1]*M.tk:0}else za(r.left+r.width/2,r.top+r.height/2,b.dataset.z==="in"?1.45:1/1.45)}});
svg.addEventListener("wheel",function(e){e.preventDefault();za(e.clientX,e.clientY,Math.exp(-e.deltaY*.0013))},{passive:false});
svg.addEventListener("pointerdown",function(e){mode=e.target.closest("[data-drag]")?"pin":"pan";st={x:e.clientX,y:e.clientY,tx:M.ttx,ty:M.tty,m:0};try{svg.setPointerCapture(e.pointerId)}catch(x){}});
svg.addEventListener("pointermove",function(e){var t=e.target.closest("[data-tip]");
if(t){tip.innerHTML=t.getAttribute("data-tip");tip.classList.add("show");var r=host.getBoundingClientRect();tip.style.left=cl(e.clientX-r.left+14,4,Math.max(4,r.width-215))+"px";tip.style.top=cl(e.clientY-r.top+10,4,Math.max(4,r.height-64))+"px"}else tip.classList.remove("show");
if(!st)return;st.m=Math.max(st.m,Math.abs(e.clientX-st.x)+Math.abs(e.clientY-st.y));
if(mode==="pin"&&o.onPin){var p=tw(e.clientX,e.clientY);o.onPin(cl(p[0],0,1000),cl(p[1],0,780))}
else if(mode==="pan"){var m=met();M.ttx=st.tx+(e.clientX-st.x)/m.s;M.tty=st.ty+(e.clientY-st.y)/m.s;M.tx=M.ttx;M.ty=M.tty}});
svg.addEventListener("pointerup",function(e){if(st&&mode==="pan"&&st.m<7&&o.onPick){var p=tw(e.clientX,e.clientY);o.onPick(cl(p[0],0,1000),cl(p[1],0,780))}st=null;mode=null});
svg.addEventListener("pointercancel",function(){st=null;mode=null});svg.addEventListener("pointerleave",function(){tip.classList.remove("show")});
svg.addEventListener("click",function(e){var h=e.target.closest("[data-id]");if(h&&o.onSelect)o.onSelect(h.dataset.kind,h.dataset.id)});
function loop(){if(!alive)return;M.k+=(M.tk-M.k)*.18;M.tx+=(M.ttx-M.tx)*.18;M.ty+=(M.tty-M.ty)*.18;wd.setAttribute("transform","translate("+M.tx.toFixed(2)+" "+M.ty.toFixed(2)+") scale("+M.k.toFixed(3)+")");raf=requestAnimationFrame(loop)}loop();ap();
return{render:function(d){
lT.innerHTML=(d.tickets||[]).map(function(t){if(!t.location)return"";var p=xy(t.location.lat,t.location.lng),ty=TY[t.type]||TY.rescue,sv=SV[t.severity]||SV.low;
return '<g data-kind="ticket" data-id="'+t.id+'" transform="translate('+p[0].toFixed(1)+" "+p[1].toFixed(1)+')" style="cursor:pointer" data-tip="<b>'+esc(t.title)+"</b><span>"+esc(t.code)+" · "+esc(t.municipality)+" · "+sv.l+'</span>"><circle class="pls" r="11" fill="'+sv.c+'" opacity=".5"/><circle r="9.5" fill="'+sv.c+'" stroke="#070A10" stroke-width="2"/><g transform="translate(-5.5 -5.5) scale(.46)" stroke="#070A10" stroke-width="2.4" fill="none"><use href="#i-'+ty.i+'" width="24" height="24"/></g></g>'}).join("");
lU.innerHTML=(d.units||[]).map(function(u){if(u.lat==null)return"";var p=xy(u.lat,u.lng),ut=UT[u.type]||UT.rescue;
return '<g data-kind="unit" data-id="'+u.id+'" transform="translate('+p[0].toFixed(1)+" "+p[1].toFixed(1)+')" style="cursor:pointer" data-tip="<b>'+esc(u.callsign)+"</b><span>"+(US[u.status]||{}).l+" · ping "+rel(u.lastPing)+'</span>"><circle class="'+(u.status==="enroute"?"enr":"")+'" r="10.5" fill="none" stroke="'+ut.c+'" stroke-width="1.6"/><circle r="6.5" fill="'+ut.c+'" stroke="#070A10" stroke-width="1.8"/><text y="21" text-anchor="middle" font-size="8.5" fill="#A2B6CB" font-family="IBM Plex Mono">'+esc(u.callsign)+"</text></g>"}).join("");
lC.innerHTML=(d.citizens||[]).map(function(c){if(c.liveLat==null)return"";var p=xy(c.liveLat,c.liveLng);
return '<g transform="translate('+p[0].toFixed(1)+" "+p[1].toFixed(1)+')" data-tip="<b>'+esc(c.name)+' · GPS</b><span>±'+(c.liveAcc||"?")+" m · "+rel(c.liveAt)+'"><rect x="-6" y="-6" width="12" height="12" rx="3" transform="rotate(45)" fill="#17C8E8" stroke="#070A10" stroke-width="1.8"/></g>'}).join("");
var X="";
if(d.gps)X+='<g transform="translate('+d.gps[0]+" "+d.gps[1]+')"><circle class="pls" r="13" fill="#17C8E8" opacity=".4"/><circle r="'+(d.accR||10)+'" fill="#17C8E8" fill-opacity=".1" stroke="#17C8E8" stroke-opacity=".45" stroke-dasharray="3 3"/><circle r="6" fill="#17C8E8" stroke="#04121C" stroke-width="2"/><text y="-16" text-anchor="middle" font-size="9.5" fill="#17C8E8" font-family="Rajdhani" font-weight="700">YOU</text></g>';
if(d.pin){if(d.gps&&Math.hypot(d.gps[0]-d.pin[0],d.gps[1]-d.pin[1])>2)X+='<line x1="'+d.gps[0]+'" y1="'+d.gps[1]+'" x2="'+d.pin[0]+'" y2="'+d.pin[1]+'" stroke="#FFC53D" stroke-width="1.6" stroke-dasharray="5 4"/>';
X+='<g data-drag="1" transform="translate('+d.pin[0]+" "+d.pin[1]+')" style="cursor:grab"><circle class="pls" r="12" fill="#FF4D2E" opacity=".45"/><path d="M0 0 C -11 -14 -13 -22 -13 -27 A 13 13 0 1 1 13 -27 C 13 -22 11 -14 0 0 Z" fill="#FF4D2E" stroke="#070A10" stroke-width="2"/><circle cy="-27" r="5" fill="#070A10"/><text y="16" text-anchor="middle" font-size="9.5" fill="#FF8163" font-family="Rajdhani" font-weight="700">INCIDENT</text></g>'}
if(d.target)X+='<g transform="translate('+d.target[0]+" "+d.target[1]+')"><circle class="pls" r="13" fill="#FF4D2E" opacity=".45"/><path d="M0 0 C -11 -14 -13 -22 -13 -27 A 13 13 0 1 1 13 -27 C 13 -22 11 -14 0 0 Z" fill="#FF4D2E" stroke="#070A10" stroke-width="2"/><circle cy="-27" r="5" fill="#070A10"/><text y="16" text-anchor="middle" font-size="9.5" fill="#FF8163" font-family="Rajdhani" font-weight="700">SCENE</text></g>';
if(d.me){X+='<g transform="translate('+d.me[0]+" "+d.me[1]+')"><circle class="pls" r="12" fill="#FF8A1F" opacity=".4"/><circle r="7" fill="#FF8A1F" stroke="#04121C" stroke-width="2"/><text y="-14" text-anchor="middle" font-size="9.5" fill="#FF8A1F" font-family="Rajdhani" font-weight="700">'+esc(d.meLabel||"UNIT")+"</text></g>";
if(d.target)X+='<line x1="'+d.me[0]+'" y1="'+d.me[1]+'" x2="'+d.target[0]+'" y2="'+d.target[1]+'" stroke="#FF8A1F" stroke-width="1.6" stroke-dasharray="6 4"/>'}
lX.innerHTML=X},focus:function(x,y,k){M.tk=k||2.4;M.ttx=500-x*M.tk;M.tty=390-y*M.tk},destroy:function(){alive=false;cancelAnimationFrame(raf);host.innerHTML=""}}}
/* firebase */
function readCfg(){try{var s=localStorage.getItem(CK);if(s){var c=JSON.parse(s);if(c&&c.apiKey&&c.apiKey.indexOf("PASTE")!==0)return c}}catch(e){}
var w=window.B911_CONFIG;return w&&w.apiKey&&w.apiKey.indexOf("PASTE")!==0&&w.projectId&&w.projectId.indexOf("PASTE")!==0?w:null}
function saveCfg(c){try{localStorage.setItem(CK,JSON.stringify(c))}catch(e){}}
function clearCfg(){try{localStorage.removeItem(CK)}catch(e){}}
function prov(){var s=cache.settings.find(function(x){return x.id==="province"});return s||window.B911_PROVINCE||{name:"Batangas",agency:"PDRRMO",eoc:"EOC",hotline:"911"}}
function es(){ss.forEach(function(f){try{f(S)}catch(e){console.error(e)}})}
function ec(c){(cs[c]||[]).forEach(function(f){try{f(cache[c])}catch(e){console.error(e)}});if(c==="settings")es()}
function fe(e){var c=(e&&e.code)||"";
if(c.indexOf("email-already-in-use")>=0)return"That email is already registered.";
if(c.indexOf("invalid-credential")>=0||c.indexOf("wrong-password")>=0||c.indexOf("user-not-found")>=0)return"Incorrect email/username or password.";
if(c.indexOf("invalid-email")>=0)return"Enter a valid email address.";
if(c.indexOf("weak-password")>=0)return"Password must be at least 8 characters.";
if(c.indexOf("operation-not-allowed")>=0)return"Enable Email/Password in Firebase ▸ Authentication ▸ Sign-in method.";
if(c.indexOf("unauthorized-domain")>=0)return"Add this domain in Firebase ▸ Authentication ▸ Settings ▸ Authorized domains.";
if(c.indexOf("too-many")>=0)return"Too many attempts. Wait a minute.";
if(c.indexOf("permission-denied")>=0)return"Firestore rules blocked this. Publish firestore.rules.";
if(c.indexOf("failed-precondition")>=0)return"Create the Firestore database in the Firebase console.";
if(c.indexOf("unavailable")>=0)return"Network unavailable — retry when online.";
return(e&&e.message)||"Request failed."}
function stopW(){ws.forEach(function(u){try{u()}catch(e){}});ws=[];COLS.forEach(function(c){cache[c]=[];ec(c)})}
function watch(c,q){ws.push(M.fs.onSnapshot(q||M.fs.collection(fs,c),function(s){cache[c]=s.docs.map(function(d){var o=d.data();o.id=d.id;return o});ec(c)},function(e){toast("Live feed blocked",c+": "+fe(e),"warn",null,7000)}))}
function init(){cfg=readCfg();if(!cfg){S.status="setup";es();return Promise.resolve(false)}
S.status="connecting";es();
var to=new Promise(function(_,rj){setTimeout(function(){rj(new Error("Firebase SDK did not load in 15 s. Check network or content blockers."))},15000)});
return Promise.race([Promise.all([import(SDK+"firebase-app.js"),import(SDK+"firebase-auth.js"),import(SDK+"firebase-firestore.js")]),to])
.then(function(m){M={app:m[0],auth:m[1],fs:m[2]};app=M.app.initializeApp(cfg);auth=M.auth.getAuth(app);fs=M.fs.getFirestore(app);S.status="ready";S.error=null;es();M.auth.onAuthStateChanged(auth,onAuth);return true})
.catch(function(e){S.status="error";S.error=e;es();return false})}
function onAuth(u){stopW();if(!u){S.user=null;S.profile=null;S.kind=null;es();return}
S.user=u;
M.fs.getDoc(M.fs.doc(fs,"users",u.uid)).then(function(s){
if(s.exists()){S.profile=Object.assign({id:u.uid},s.data());S.kind="staff";return after()}
return M.fs.getDoc(M.fs.doc(fs,"citizens",u.uid)).then(function(c){if(c.exists()){S.profile=Object.assign({id:u.uid},c.data());S.kind="citizen";return after()}S.profile=null;S.kind=null;es()})
}).catch(function(e){toast("Profile load failed",fe(e),"danger",null,7000);S.profile=null;es()})}
function after(){var p=S.profile;watch("settings");watch("alerts");
watch("notes",M.fs.query(M.fs.collection(fs,"notes"),M.fs.where("uid","==",p.id)));
if(S.kind==="staff"&&(p.role==="master"||p.role==="operator")){
watch("tickets",M.fs.query(M.fs.collection(fs,"tickets"),M.fs.orderBy("createdAt","desc"),M.fs.limit(400)));
watch("units");watch("users");watch("citizens");watch("audit",M.fs.query(M.fs.collection(fs,"audit"),M.fs.orderBy("t","desc"),M.fs.limit(250)))}
else if(S.kind==="staff"){watch("tickets",M.fs.query(M.fs.collection(fs,"tickets"),M.fs.where("responderUids","array-contains",p.id)));watch("units")}
else{watch("tickets",M.fs.query(M.fs.collection(fs,"tickets"),M.fs.where("citizenUid","==",p.id)));
ws.push(M.fs.onSnapshot(M.fs.doc(fs,"citizens",p.id),function(d){if(d.exists()){S.profile=Object.assign({id:p.id},d.data());es()}}))}
es()}
function strip(o){var r={};Object.keys(o).forEach(function(k){if(k!=="id"&&o[k]!==undefined)r[k]=o[k]});return r}
function add(c,o){var id=o.id||uid(c.slice(0,2)),d=Object.assign({},o,{id:id});cache[c]=[d].concat(cache[c]);ec(c);
return M.fs.setDoc(M.fs.doc(fs,c,id),strip(d)).then(function(){return d}).catch(function(e){cache[c]=cache[c].filter(function(x){return x.id!==id});ec(c);toast("Write failed",fe(e),"danger",null,7000);throw e})}
function set(c,id,p){var i=cache[c].findIndex(function(x){return x.id===id}),prev=i>=0?cache[c][i]:null;
if(i>=0){cache[c][i]=Object.assign({},cache[c][i],p);ec(c)}
return M.fs.setDoc(M.fs.doc(fs,c,id),strip(p),{merge:true}).catch(function(e){if(prev){cache[c][i]=prev;ec(c)}toast("Update failed",fe(e),"danger",null,7000);throw e})}
function del(c,id){var prev=cache[c].find(function(x){return x.id===id});cache[c]=cache[c].filter(function(x){return x.id!==id});ec(c);
return M.fs.deleteDoc(M.fs.doc(fs,c,id)).catch(function(e){if(prev){cache[c]=[prev].concat(cache[c]);ec(c)}toast("Delete failed",fe(e),"danger",null,7000);throw e})}
function aud(a,d){if(!S.profile)return Promise.resolve();return add("audit",{id:uid("au"),t:Date.now(),actor:S.profile.name||S.profile.email,role:S.profile.role||"citizen",action:a,detail:d||""}).catch(function(){})}
function note(u,k,t,b,r){if(!u)return Promise.resolve();return add("notes",{id:uid("nt"),uid:u,kind:k,title:t,body:b,t:Date.now(),read:false,ref:r||null}).catch(function(){})}
function tl(t,k,x){var a=(t.timeline||[]).slice();a.push({t:Date.now(),kind:k,text:x,by:S.profile?(S.profile.name||S.profile.email):"System"});return a}
function signUp(d){return M.auth.createUserWithEmailAndPassword(auth,d.email,d.password).then(function(cr){
return M.fs.setDoc(M.fs.doc(fs,"citizens",cr.user.uid),{name:d.name,email:d.email,phone:d.phone,municipality:d.municipality,barangay:d.barangay||"",verified:false,createdAt:Date.now(),liveLat:null,liveLng:null,liveAcc:null,liveAt:null})
.then(function(){return M.auth.sendEmailVerification(cr.user).catch(function(){})})}).catch(function(e){throw new Error(fe(e))})}
function signIn(id,pw){var e=String(id).trim(),m=window.B911_MASTER||{username:"admin",email:"admin@bayan911.ph"};
if(e.toLowerCase()===String(m.username).toLowerCase())e=m.email;
return M.auth.signInWithEmailAndPassword(auth,e,pw).catch(function(x){throw new Error(fe(x))})}
function master(){var m=window.B911_MASTER||{username:"admin",email:"admin@bayan911.ph",password:"admin123"};
return M.auth.createUserWithEmailAndPassword(auth,m.email,m.password).then(function(cr){
return M.fs.setDoc(M.fs.doc(fs,"users",cr.user.uid),{username:m.username,email:m.email,name:"Master Administrator",role:"master",agency:prov().agency,active:true,createdAt:Date.now()})})
.catch(function(e){if((e.code||"").indexOf("email-already-in-use")>=0)return M.auth.signInWithEmailAndPassword(auth,m.email,m.password);throw new Error(fe(e))})}
function staff(d){var n="prov-"+Date.now(),sec=M.app.initializeApp(cfg,n),sa=M.auth.getAuth(sec);
return M.auth.createUserWithEmailAndPassword(sa,d.email,d.password).then(function(cr){
return M.fs.setDoc(M.fs.doc(fs,"users",cr.user.uid),{username:d.username,email:d.email,name:d.name,role:d.role,agency:d.agency||"",phone:d.phone||"",unitId:d.unitId||null,active:true,createdAt:Date.now(),createdBy:S.profile?S.profile.name:"master"})
.then(function(){if(d.unitId)return M.fs.setDoc(M.fs.doc(fs,"units",d.unitId),{responderUid:cr.user.uid},{merge:true})})
.then(function(){return M.auth.signOut(sa).catch(function(){})}).then(function(){try{M.app.deleteApp(sec)}catch(e){}return cr.user.uid})})
.catch(function(e){try{M.app.deleteApp(sec)}catch(x){}throw new Error(fe(e))})}
function createTicket(p){var me=S.profile,t={id:uid("tk"),code:"BTG-"+String(new Date().getFullYear()).slice(2)+"-"+String(cache.tickets.length+1).padStart(4,"0"),
type:p.type,severity:p.severity||"high",status:"new",title:p.title,description:p.description||p.title,municipality:p.municipality,barangay:p.barangay||"",
location:p.location,citizenLocation:p.citizenLocation||null,accuracy:p.citizenLocation?p.citizenLocation.accuracy:null,
citizenUid:p.citizenUid||null,citizenName:p.citizenName||(me?me.name:"EOC Intake"),citizenPhone:p.citizenPhone||(me&&me.phone)||"",
channel:p.channel||"Citizen App",media:p.media||null,units:[],responderUids:[],createdAt:Date.now(),dispatchedAt:null,onSceneAt:null,resolvedAt:null,responseMin:null,messages:[],uploads:[],
timeline:[{t:Date.now(),kind:"create",text:"Ticket opened via "+(p.channel||"Citizen App"),by:me?(me.name||me.email):"System"}]};
return add("tickets",t).then(function(d){aud("ticket.create",d.code+" · "+d.municipality);
cache.users.filter(function(u){return(u.role==="master"||u.role==="operator")&&u.active}).forEach(function(u){note(u.id,"staff","New emergency ticket",d.code+" · "+(TY[d.type]||{}).l+" · "+d.municipality,d.id)});
if(d.citizenUid)note(d.citizenUid,"citizen","Report received",d.code+" is in the EOC queue. Live status updates follow.",d.id);return d})}
function dispatch(id,uid2){var t=cache.tickets.find(function(x){return x.id===id}),u=cache.units.find(function(x){return x.id===uid2});
if(!t||!u)return Promise.reject(new Error("Invalid dispatch"));
if(u.status!=="available")return Promise.reject(new Error(u.callsign+" is "+(US[u.status]||{}).l));
var k=u.lat!=null?km({lat:u.lat,lng:u.lng},t.location):null;
var p={units:(t.units||[]).concat([uid2]),responderUids:(t.responderUids||[]).concat(u.responderUid?[u.responderUid]:[]),
timeline:tl(t,"dispatch",u.callsign+" dispatched"+(k!=null?" · "+k.toFixed(2)+" km · ETA "+eta(k)+" min":"")+" · scene "+t.location.lat+", "+t.location.lng)};
if(t.status==="new"||t.status==="verified"){p.status="dispatched";p.dispatchedAt=Date.now()}
return set("tickets",id,p).then(function(){return set("units",uid2,{status:"enroute",assignedTicket:id,lastPing:Date.now()})})
.then(function(){aud("unit.dispatch",u.callsign+" → "+t.code);note(u.responderUid,"staff","New assignment",t.code+" · "+t.title+" · "+t.municipality+". Open JOB to navigate.",id);note(t.citizenUid,"citizen","Responder dispatched",u.callsign+" is en route ("+t.code+").",id)})}
function onScene(id,uid2){var t=cache.tickets.find(function(x){return x.id===id});if(!t)return Promise.resolve();
var p={status:"onscene",onSceneAt:t.onSceneAt||Date.now(),timeline:tl(t,"onscene","Unit confirmed ON SCENE")};
if(t.dispatchedAt&&!t.responseMin)p.responseMin=Math.max(1,Math.round((Date.now()-t.dispatchedAt)/6e4));
return set("tickets",id,p).then(function(){if(uid2)return set("units",uid2,{status:"onscene",lastPing:Date.now(),lat:t.location.lat,lng:t.location.lng})})
.then(function(){aud("ticket.onscene",t.code);note(t.citizenUid,"citizen","Responders on scene","Units are at your location ("+t.code+").",id)})}
function resolve(id,n){var t=cache.tickets.find(function(x){return x.id===id});if(!t)return Promise.resolve();
var p={status:"resolved",resolvedAt:Date.now(),units:[],responderUids:[],timeline:tl(t,"resolve","Resolved — "+(n||"situation contained, units cleared"))};
if(!t.responseMin&&t.dispatchedAt)p.responseMin=Math.max(1,Math.round((Date.now()-t.dispatchedAt)/6e4));
return set("tickets",id,p).then(function(){return Promise.all((t.units||[]).map(function(u){return set("units",u,{status:"available",assignedTicket:null,lastPing:Date.now()})}))})
.then(function(){aud("ticket.resolve",t.code);note(t.citizenUid,"citizen","Incident resolved",t.code+" resolved. Salamat po sa inyong report.",id)})}
function msg(id,text){var t=cache.tickets.find(function(x){return x.id===id});if(!t)return Promise.resolve();
var role=S.kind==="citizen"?"citizen":(S.profile.role==="responder"?"responder":"eoc");
return set("tickets",id,{messages:(t.messages||[]).concat([{t:Date.now(),from:S.profile.name||S.profile.email,role:role,text:text}]),timeline:tl(t,"note","Message: "+text)})
.then(function(){if(role==="citizen")cache.users.filter(function(u){return(u.role==="master"||u.role==="operator")&&u.active}).forEach(function(u){note(u.id,"staff","Citizen message",t.code+": "+text,id)});
else note(t.citizenUid,"citizen","Message from "+(role==="eoc"?"EOC":"responder"),text,id);
(t.responderUids||[]).forEach(function(r){if(S.profile.id!==r)note(r,"staff","Message on "+t.code,text,id)})})}
function pushUnit(id,pos,ex){return set("units",id,Object.assign({lat:+pos.coords.latitude.toFixed(6),lng:+pos.coords.longitude.toFixed(6),accuracy:Math.round(pos.coords.accuracy),lastPing:Date.now()},ex||{}))}
function pushCitizen(pos){if(!S.user)return Promise.resolve();return set("citizens",S.user.uid,{liveLat:+pos.coords.latitude.toFixed(6),liveLng:+pos.coords.longitude.toFixed(6),liveAcc:Math.round(pos.coords.accuracy),liveAt:Date.now()})}
function csv(rows,name){var t=rows.map(function(r){return r.map(function(c){return '"'+String(c==null?"":c).replace(/"/g,'""')+'"'}).join(",")}).join("\r\n");
var b=new Blob(["\ufeff"+t],{type:"text/csv;charset=utf-8"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},2e3);toast("Export ready",name,"success")}
return{$:$,$$:$$,esc:esc,I:I,uid:uid,cl:cl,ini:ini,ts:ts,rel:rel,root:root,toast:toast,modal:modal,closeModal:closeModal,drawer:drawer,closeDrawer:closeDrawer,redraw:redraw,AF:AF,compress:compress,line:line,bars:bars,donut:donut,map:map,csv:csv,
xy:xy,geo:geo,km:km,brg:brg,card:card,eta:eta,near:near,PL:PL,TY:TY,SV:SV,ST:ST,UT:UT,US:US,
init:init,state:function(){return S},onState:function(f){ss.push(f);try{f(S)}catch(e){}},on:function(c,f){cs[c].push(f);try{f(cache[c])}catch(e){}},all:function(c){return cache[c].slice()},get:function(c,id){return cache[c].find(function(x){return x.id===id})},
prov:prov,readCfg:readCfg,saveCfg:saveCfg,clearCfg:clearCfg,add:add,set:set,del:del,aud:aud,note:note,tl:tl,fe:fe,
signUp:signUp,signIn:signIn,signOut:function(){return M.auth.signOut(auth)},master:master,staff:staff,
resend:function(){return M.auth.sendEmailVerification(auth.currentUser).catch(function(e){throw new Error(fe(e))})},
verified:function(){return auth.currentUser.reload().then(function(){if(!auth.currentUser.emailVerified)throw new Error("Not verified yet — open the link in your email, then tap again.");return M.fs.setDoc(M.fs.doc(fs,"citizens",auth.currentUser.uid),{verified:true},{merge:true})}).then(function(){S.profile.verified=true;es()}).catch(function(e){throw new Error(fe(e))})},
reset:function(e){return M.auth.sendPasswordResetEmail(auth,e).catch(function(x){throw new Error(fe(x))})},
createTicket:createTicket,dispatch:dispatch,onScene:onScene,resolve:resolve,msg:msg,pushUnit:pushUnit,pushCitizen:pushCitizen,
verify:function(id){var t=cache.tickets.find(function(x){return x.id===id});return set("tickets",id,{status:"verified",timeline:tl(t,"verify","Verified by EOC — location validated")}).then(function(){aud("ticket.verify",t.code);note(t.citizenUid,"citizen","Report verified",t.code+" verified by the EOC.",id)})},
dismiss:function(id){var t=cache.tickets.find(function(x){return x.id===id});return set("tickets",id,{status:"dismissed",timeline:tl(t,"dismiss","Dismissed — non-actionable")}).then(function(){note(t.citizenUid,"citizen","Report closed",t.code+" reviewed and closed. Salamat po.",id)})},
reopen:function(id){var t=cache.tickets.find(function(x){return x.id===id});return set("tickets",id,{status:"verified",resolvedAt:null,timeline:tl(t,"edit","Reopened by EOC")})},
recall:function(uid2){var u=cache.units.find(function(x){return x.id===uid2}),t=u&&u.assignedTicket?cache.tickets.find(function(x){return x.id===u.assignedTicket}):null,j=[];
if(t){var un=(t.units||[]).filter(function(x){return x!==uid2});j.push(set("tickets",t.id,{units:un,responderUids:(t.responderUids||[]).filter(function(x){return x!==u.responderUid}),status:un.length?t.status:"verified",timeline:tl(t,"recall",u.callsign+" recalled")}))}
j.push(set("units",uid2,{status:"available",assignedTicket:null,lastPing:Date.now()}));return Promise.all(j)},
upload:function(id,m,n){var t=cache.tickets.find(function(x){return x.id===id});return set("tickets",id,{uploads:(t.uploads||[]).concat([{t:Date.now(),by:S.profile.name,media:m,note:n||""}]),timeline:tl(t,"note","Field "+(m?m.kind:"note")+" uploaded")}).then(function(){note(t.citizenUid,"citizen","Field update","Responder posted an update from "+t.code+".",id)})},
broadcast:function(p){var a={id:uid("al"),area:p.area,level:p.level,message:p.message,channels:p.channels,createdAt:Date.now(),by:S.profile.name,active:true};
return add("alerts",a).then(function(){aud("broadcast.create",a.level+" · "+a.area);cache.citizens.filter(function(c){return a.area==="Province-wide"||c.municipality===a.area}).forEach(function(c){note(c.id,"citizen",a.level+" · "+a.area,a.message,a.id)});return a})}};
})();
