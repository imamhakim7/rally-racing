(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();const Wd=1/60,Xd=.25,$d=1e-9;function qd(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function Yd(n){return requestAnimationFrame(n)}function Kd(n){cancelAnimationFrame(n)}class Zd{fixedDelta;maxDelta;callbacks;now;requestFrame;cancelFrame;accumulator=0;_steps=0;_running=!1;_disposed=!1;lastTime=null;frameHandle=null;stepAbort=!1;inTick=!1;constructor(e,t={}){if(this.callbacks=e,this.fixedDelta=t.fixedDelta??Wd,this.maxDelta=t.maxDelta??Xd,!(this.fixedDelta>0))throw new Error("fixedDelta must be > 0");if(!(this.maxDelta>0))throw new Error("maxDelta must be > 0");this.now=t.now??qd,this.requestFrame=t.requestFrame??Yd,this.cancelFrame=t.cancelFrame??Kd}get running(){return this._running}get steps(){return this._steps}get alpha(){return this.accumulator/this.fixedDelta}tick(e){if(this._disposed)return 0;const t=Number.isFinite(e)&&e>0?e:0,i=Math.min(t,this.maxDelta);this.accumulator+=i;let s=0;const r=Math.ceil(this.maxDelta/this.fixedDelta)+1;this.inTick=!0,this.stepAbort=!1;try{for(;this.accumulator>=this.fixedDelta-$d&&s<r&&!this.stepAbort&&!this._disposed;)this.callbacks.update(this.fixedDelta),this.accumulator-=this.fixedDelta,s+=1}finally{this.inTick=!1,this.stepAbort=!1}return this.accumulator<0&&(this.accumulator=0),this._steps+=s,this._disposed||this.callbacks.render(this.alpha),s}start(){if(this._disposed||this._running)return;this._running=!0,this.lastTime=this.now();const e=t=>{if(!this._running||this._disposed)return;const i=this.lastTime??t;this.lastTime=t,this.tick((t-i)/1e3),this._running&&!this._disposed?this.frameHandle=this.requestFrame(e):this.frameHandle=null};this.frameHandle=this.requestFrame(e)}stop(){this._running&&(this._running=!1,this.inTick&&(this.stepAbort=!0),this.frameHandle!==null&&(this.cancelFrame(this.frameHandle),this.frameHandle=null),this.lastTime=null)}dispose(){this.stop(),this._disposed=!0,this.inTick&&(this.stepAbort=!0)}}class Jd{renderer;sceneHandle;loop;resizeObserver=null;windowListener=null;disposed=!1;constructor(e){this.renderer=e.renderer,this.sceneHandle=e.sceneHandle,this.loop=new Zd({update:t=>{this.sceneHandle.update(t),e.onUpdate?.(t)},render:t=>{this.sceneHandle.interpolate(t),this.renderer.render(this.sceneHandle.scene,this.sceneHandle.camera),e.onRender?.(t)}},{fixedDelta:e.fixedDelta,maxDelta:e.maxDelta,now:e.now,requestFrame:e.requestFrame,cancelFrame:e.cancelFrame})}get running(){return this.loop.running}get steps(){return this.loop.steps}get alpha(){return this.loop.alpha}tick(e){return this.disposed?0:this.loop.tick(e)}start(){if(this.disposed||this.loop.running)return;this.resize();const e=this.renderer.domElement;typeof ResizeObserver<"u"?(this.resizeObserver=new ResizeObserver(()=>this.resize()),this.resizeObserver.observe(e)):typeof window<"u"&&(this.windowListener=()=>this.resize(),window.addEventListener("resize",this.windowListener)),this.loop.start()}stop(){this.loop.stop()}resize(){if(this.disposed)return;const e=this.renderer.domElement,t=e.clientWidth||e.width||1,i=e.clientHeight||e.height||1;this.renderer.setSize(t,i),this.sceneHandle.resize(t,i)}dispose(){this.disposed||(this.disposed=!0,this.loop.dispose(),this.resizeObserver?.disconnect(),this.resizeObserver=null,this.windowListener&&typeof window<"u"&&(window.removeEventListener("resize",this.windowListener),this.windowListener=null),this.sceneHandle.dispose(),this.renderer.dispose())}}const Ao="187",Qd=0,ac=1,jd=2,as=1,au=2,is=3,oi=0,Wt=1,Ln=2,Ii=0,os=1,oc=2,cc=3,lc=4,eh=5,Li=100,th=101,nh=102,ih=103,sh=104,rh=200,ah=201,oh=202,ch=203,ou=204,cu=205,lh=206,uh=207,dh=208,hh=209,fh=210,ph=211,mh=212,gh=213,xh=214,Sa=0,Ma=1,ya=2,ls=3,ba=4,Ea=5,wa=6,Ta=7,lu=0,_h=1,vh=2,In=0,uu=1,du=2,hu=3,fu=4,pu=5,mu=6,gu=7,xu=300,Ui=301,us=302,Pr=303,Dr=304,Aa=1e3,Pn=1001,Ra=1002,It=1003,Sh=1004,bs=1005,Ht=1006,Ir=1007,Wn=1008,Kt=1009,_u=1010,vu=1011,ds=1012,Ro=1013,_n=1014,an=1015,vn=1016,Co=1017,Lo=1018,Fi=1020,Su=35902,Mu=35899,yu=1021,bu=1022,mn=1023,qn=1026,Xn=1027,Po=1028,Do=1029,ci=1030,Io=1031,No=1033,rr=33776,ar=33777,or=33778,cr=33779,Ca=35840,La=35841,Pa=35842,Da=35843,Ia=36196,Na=37492,Ua=37496,Fa=37488,Oa=37489,pr=37490,Ba=37491,za=37808,ka=37809,Ga=37810,Ha=37811,Va=37812,Wa=37813,Xa=37814,$a=37815,qa=37816,Ya=37817,Ka=37818,Za=37819,Ja=37820,Qa=37821,ja=36492,eo=36494,to=36495,no=36283,io=36284,mr=36285,so=36286,Mh=3200,ro=0,yh=1,Vn="",Qt="srgb",gr="srgb-linear",xr="linear",ot="srgb",Nr=7680,bh=519,Eh=512,wh=513,Th=514,Eu=515,Ah=516,Rh=517,wu=518,Tu=519,Ch=35044,uc="300 es",on=2e3,hs=2001;function Lh(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function _r(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Ph(){const n=_r("canvas");return n.style.display="block",n}const dc={};function hc(...n){const e="THREE."+n.shift();console.log(e,...n)}function Au(n){const e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Ue(...n){n=Au(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function nt(...n){n=Au(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function lr(...n){const e=n.join(" ");e in dc||(dc[e]=!0,Ue(...n))}function Dh(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}const Ih={[Sa]:Sa,[ya]:wa,[ba]:ba,[ls]:Ea,[Ma]:Ma,[wa]:ya,[Ta]:Ta,[Ea]:ls};class ui{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){const i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){const i=this._listeners;if(i===void 0)return;const s=i[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const i=t[e.type];if(i!==void 0){e.target=this;const s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const Ft=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ur=Math.PI/180,ao=180/Math.PI;function ms(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Ft[n&255]+Ft[n>>8&255]+Ft[n>>16&255]+Ft[n>>24&255]+"-"+Ft[e&255]+Ft[e>>8&255]+"-"+Ft[e>>16&15|64]+Ft[e>>24&255]+"-"+Ft[t&63|128]+Ft[t>>8&255]+"-"+Ft[t>>16&255]+Ft[t>>24&255]+Ft[i&255]+Ft[i>>8&255]+Ft[i>>16&255]+Ft[i>>24&255]).toLowerCase()}function Je(n,e,t){return Math.max(e,Math.min(t,n))}function Nh(n,e){return(n%e+e)%e}function Fr(n,e,t){return(1-t)*n+t*e}function Uh(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Uo(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Fh(n,e){if(e.constructor===Float32Array)return n;const t=Uo(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function Oh(n,e){if(e.constructor===Float32Array)return n;const t=Uo(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}class Ke{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Je(this.x,e.x,t.x),this.y=Je(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Je(this.x,e,t),this.y=Je(this.y,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Je(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(Je(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class di{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],u=i[s+2],f=i[s+3],d=r[a+0],p=r[a+1],x=r[a+2],_=r[a+3];if(f!==_||l!==d||c!==p||u!==x){let g=l*d+c*p+u*x+f*_;g<0&&(d=-d,p=-p,x=-x,_=-_,g=-g);let h=1-o;if(g<.9995){const v=Math.acos(g),T=Math.sin(v);h=Math.sin(h*v)/T,o=Math.sin(o*v)/T,l=l*h+d*o,c=c*h+p*o,u=u*h+x*o,f=f*h+_*o}else{l=l*h+d*o,c=c*h+p*o,u=u*h+x*o,f=f*h+_*o;const v=1/Math.sqrt(l*l+c*c+u*u+f*f);l*=v,c*=v,u*=v,f*=v}}e[t]=l,e[t+1]=c,e[t+2]=u,e[t+3]=f}static multiplyQuaternionsFlat(e,t,i,s,r,a){const o=i[s],l=i[s+1],c=i[s+2],u=i[s+3],f=r[a],d=r[a+1],p=r[a+2],x=r[a+3];return e[t]=o*x+u*f+l*p-c*d,e[t+1]=l*x+u*d+c*f-o*p,e[t+2]=c*x+u*p+o*d-l*f,e[t+3]=u*x-o*f-l*d-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),u=o(s/2),f=o(r/2),d=l(i/2),p=l(s/2),x=l(r/2);switch(a){case"XYZ":this._x=d*u*f+c*p*x,this._y=c*p*f-d*u*x,this._z=c*u*x+d*p*f,this._w=c*u*f-d*p*x;break;case"YXZ":this._x=d*u*f+c*p*x,this._y=c*p*f-d*u*x,this._z=c*u*x-d*p*f,this._w=c*u*f+d*p*x;break;case"ZXY":this._x=d*u*f-c*p*x,this._y=c*p*f+d*u*x,this._z=c*u*x+d*p*f,this._w=c*u*f-d*p*x;break;case"ZYX":this._x=d*u*f-c*p*x,this._y=c*p*f+d*u*x,this._z=c*u*x-d*p*f,this._w=c*u*f+d*p*x;break;case"YZX":this._x=d*u*f+c*p*x,this._y=c*p*f+d*u*x,this._z=c*u*x-d*p*f,this._w=c*u*f-d*p*x;break;case"XZY":this._x=d*u*f-c*p*x,this._y=c*p*f-d*u*x,this._z=c*u*x+d*p*f,this._w=c*u*f+d*p*x;break;default:Ue("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],u=t[6],f=t[10],d=i+o+f;if(d>0){const p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(u-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(i>o&&i>f){const p=2*Math.sqrt(1+i-o-f);this._w=(u-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>f){const p=2*Math.sqrt(1+o-i-f);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+u)/p}else{const p=2*Math.sqrt(1+f-i-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+u)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Je(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,u=t._w;return this._x=i*u+a*o+s*c-r*l,this._y=s*u+a*l+r*o-i*c,this._z=r*u+a*c+i*l-s*o,this._w=a*u-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){const c=Math.acos(o),u=Math.sin(c);l=Math.sin(l*c)/u,t=Math.sin(t*c)/u,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class z{static{this.prototype.isVector3=!0}constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(fc.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(fc.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),u=2*(o*t-r*s),f=2*(r*i-a*t);return this.x=t+l*c+a*f-o*u,this.y=i+l*u+o*c-r*f,this.z=s+l*f+r*u-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Je(this.x,e.x,t.x),this.y=Je(this.y,e.y,t.y),this.z=Je(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Je(this.x,e,t),this.y=Je(this.y,e,t),this.z=Je(this.z,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Je(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Or.copy(this).projectOnVector(e),this.sub(Or)}reflect(e){return this.sub(Or.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(Je(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Or=new z,fc=new di;class Oe{static{this.prototype.isMatrix3=!0}constructor(e,t,i,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){const u=this.elements;return u[0]=e,u[1]=s,u[2]=o,u[3]=t,u[4]=r,u[5]=l,u[6]=i,u[7]=a,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],u=i[4],f=i[7],d=i[2],p=i[5],x=i[8],_=s[0],g=s[3],h=s[6],v=s[1],T=s[4],S=s[7],A=s[2],y=s[5],m=s[8];return r[0]=a*_+o*v+l*A,r[3]=a*g+o*T+l*y,r[6]=a*h+o*S+l*m,r[1]=c*_+u*v+f*A,r[4]=c*g+u*T+f*y,r[7]=c*h+u*S+f*m,r[2]=d*_+p*v+x*A,r[5]=d*g+p*T+x*y,r[8]=d*h+p*S+x*m,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8];return t*a*u-t*o*c-i*r*u+i*o*l+s*r*c-s*a*l}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],f=u*a-o*c,d=o*l-u*r,p=c*r-a*l,x=t*f+i*d+s*p;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/x;return e[0]=f*_,e[1]=(s*c-u*i)*_,e[2]=(o*i-s*a)*_,e[3]=d*_,e[4]=(u*t-s*l)*_,e[5]=(s*r-o*t)*_,e[6]=p*_,e[7]=(i*l-c*t)*_,e[8]=(a*t-i*r)*_,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return lr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Br.makeScale(e,t)),this}rotate(e){return lr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Br.makeRotation(-e)),this}translate(e,t){return lr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Br.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Br=new Oe,pc=new Oe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),mc=new Oe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Bh(){const n={enabled:!0,workingColorSpace:gr,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ot&&(s.r=Nn(s.r),s.g=Nn(s.g),s.b=Nn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ot&&(s.r=Ni(s.r),s.g=Ni(s.g),s.b=Ni(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Vn?xr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[gr]:{primaries:e,whitePoint:i,transfer:xr,toXYZ:pc,fromXYZ:mc,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Qt},outputColorSpaceConfig:{drawingBufferColorSpace:Qt}},[Qt]:{primaries:e,whitePoint:i,transfer:ot,toXYZ:pc,fromXYZ:mc,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Qt}}}),n}const Ze=Bh();function Nn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Ni(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let pi;class zh{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{pi===void 0&&(pi=_r("canvas")),pi.width=e.width,pi.height=e.height;const s=pi.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=pi}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=_r("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Nn(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Nn(t[i]/255)*255):t[i]=Nn(t[i]);return{data:t,width:e.width,height:e.height}}else return Ue("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let kh=0;class Fo{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:kh++}),this.uuid=ms(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(zr(s[a].image)):r.push(zr(s[a]))}else r=zr(s);i.url=r}return t||(e.images[this.uuid]=i),i}}function zr(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?zh.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Ue("Texture: Unable to serialize Texture."),{})}let Gh=0;const kr=new z;class kt extends ui{constructor(e=kt.DEFAULT_IMAGE,t=kt.DEFAULT_MAPPING,i=Pn,s=Pn,r=Ht,a=Wn,o=mn,l=Kt,c=kt.DEFAULT_ANISOTROPY,u=Vn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Gh++}),this.uuid=ms(),this.name="",this.source=new Fo(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Ke(0,0),this.repeat=new Ke(1,1),this.center=new Ke(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Oe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(kr).x}get height(){return this.source.getSize(kr).y}get depth(){return this.source.getSize(kr).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const i=e[t];if(i===void 0){Ue(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Ue(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==xu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Aa:e.x=e.x-Math.floor(e.x);break;case Pn:e.x=e.x<0?0:1;break;case Ra:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Aa:e.y=e.y-Math.floor(e.y);break;case Pn:e.y=e.y<0?0:1;break;case Ra:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}kt.DEFAULT_IMAGE=null;kt.DEFAULT_MAPPING=xu;kt.DEFAULT_ANISOTROPY=1;class _t{static{this.prototype.isVector4=!0}constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r;const l=e.elements,c=l[0],u=l[4],f=l[8],d=l[1],p=l[5],x=l[9],_=l[2],g=l[6],h=l[10];if(Math.abs(u-d)<.01&&Math.abs(f-_)<.01&&Math.abs(x-g)<.01){if(Math.abs(u+d)<.1&&Math.abs(f+_)<.1&&Math.abs(x+g)<.1&&Math.abs(c+p+h-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const T=(c+1)/2,S=(p+1)/2,A=(h+1)/2,y=(u+d)/4,m=(f+_)/4,M=(x+g)/4;return T>S&&T>A?T<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(T),s=y/i,r=m/i):S>A?S<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(S),i=y/s,r=M/s):A<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),i=m/r,s=M/r),this.set(i,s,r,t),this}let v=Math.sqrt((g-x)*(g-x)+(f-_)*(f-_)+(d-u)*(d-u));return Math.abs(v)<.001&&(v=1),this.x=(g-x)/v,this.y=(f-_)/v,this.z=(d-u)/v,this.w=Math.acos((c+p+h-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Je(this.x,e.x,t.x),this.y=Je(this.y,e.y,t.y),this.z=Je(this.z,e.z,t.z),this.w=Je(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Je(this.x,e,t),this.y=Je(this.y,e,t),this.z=Je(this.z,e,t),this.w=Je(this.w,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Je(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Hh extends ui{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ht,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new _t(0,0,e,t),this.scissorTest=!1,this.viewport=new _t(0,0,e,t),this.textures=[];const s=i.count;for(let r=0;r<s;r++)this.textures[r]=new kt({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:Ht,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new Fo(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class gn extends Hh{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class Ru extends kt{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=It,this.minFilter=It,this.wrapR=Pn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class Vh extends kt{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=It,this.minFilter=It,this.wrapR=Pn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}class lt{static{this.prototype.isMatrix4=!0}constructor(e,t,i,s,r,a,o,l,c,u,f,d,p,x,_,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,u,f,d,p,x,_,g)}set(e,t,i,s,r,a,o,l,c,u,f,d,p,x,_,g){const h=this.elements;return h[0]=e,h[4]=t,h[8]=i,h[12]=s,h[1]=r,h[5]=a,h[9]=o,h[13]=l,h[2]=c,h[6]=u,h[10]=f,h[14]=d,h[3]=p,h[7]=x,h[11]=_,h[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new lt().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,i=e.elements,s=1/mi.setFromMatrixColumn(e,0).length(),r=1/mi.setFromMatrixColumn(e,1).length(),a=1/mi.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),f=Math.sin(r);if(e.order==="XYZ"){const d=a*u,p=a*f,x=o*u,_=o*f;t[0]=l*u,t[4]=-l*f,t[8]=c,t[1]=p+x*c,t[5]=d-_*c,t[9]=-o*l,t[2]=_-d*c,t[6]=x+p*c,t[10]=a*l}else if(e.order==="YXZ"){const d=l*u,p=l*f,x=c*u,_=c*f;t[0]=d+_*o,t[4]=x*o-p,t[8]=a*c,t[1]=a*f,t[5]=a*u,t[9]=-o,t[2]=p*o-x,t[6]=_+d*o,t[10]=a*l}else if(e.order==="ZXY"){const d=l*u,p=l*f,x=c*u,_=c*f;t[0]=d-_*o,t[4]=-a*f,t[8]=x+p*o,t[1]=p+x*o,t[5]=a*u,t[9]=_-d*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const d=a*u,p=a*f,x=o*u,_=o*f;t[0]=l*u,t[4]=x*c-p,t[8]=d*c+_,t[1]=l*f,t[5]=_*c+d,t[9]=p*c-x,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const d=a*l,p=a*c,x=o*l,_=o*c;t[0]=l*u,t[4]=_-d*f,t[8]=x*f+p,t[1]=f,t[5]=a*u,t[9]=-o*u,t[2]=-c*u,t[6]=p*f+x,t[10]=d-_*f}else if(e.order==="XZY"){const d=a*l,p=a*c,x=o*l,_=o*c;t[0]=l*u,t[4]=-f,t[8]=c*u,t[1]=d*f+_,t[5]=a*u,t[9]=p*f-x,t[2]=x*f-p,t[6]=o*u,t[10]=_*f+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Wh,e,Xh)}lookAt(e,t,i){const s=this.elements;return Xt.subVectors(e,t),Xt.lengthSq()===0&&(Xt.z=1),Xt.normalize(),On.crossVectors(i,Xt),On.lengthSq()===0&&(Math.abs(i.z)===1?Xt.x+=1e-4:Xt.z+=1e-4,Xt.normalize(),On.crossVectors(i,Xt)),On.normalize(),Es.crossVectors(Xt,On),s[0]=On.x,s[4]=Es.x,s[8]=Xt.x,s[1]=On.y,s[5]=Es.y,s[9]=Xt.y,s[2]=On.z,s[6]=Es.z,s[10]=Xt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],u=i[1],f=i[5],d=i[9],p=i[13],x=i[2],_=i[6],g=i[10],h=i[14],v=i[3],T=i[7],S=i[11],A=i[15],y=s[0],m=s[4],M=s[8],R=s[12],w=s[1],L=s[5],P=s[9],B=s[13],D=s[2],F=s[6],H=s[10],k=s[14],Y=s[3],N=s[7],q=s[11],j=s[15];return r[0]=a*y+o*w+l*D+c*Y,r[4]=a*m+o*L+l*F+c*N,r[8]=a*M+o*P+l*H+c*q,r[12]=a*R+o*B+l*k+c*j,r[1]=u*y+f*w+d*D+p*Y,r[5]=u*m+f*L+d*F+p*N,r[9]=u*M+f*P+d*H+p*q,r[13]=u*R+f*B+d*k+p*j,r[2]=x*y+_*w+g*D+h*Y,r[6]=x*m+_*L+g*F+h*N,r[10]=x*M+_*P+g*H+h*q,r[14]=x*R+_*B+g*k+h*j,r[3]=v*y+T*w+S*D+A*Y,r[7]=v*m+T*L+S*F+A*N,r[11]=v*M+T*P+S*H+A*q,r[15]=v*R+T*B+S*k+A*j,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],u=e[2],f=e[6],d=e[10],p=e[14],x=e[3],_=e[7],g=e[11],h=e[15],v=l*p-c*d,T=o*p-c*f,S=o*d-l*f,A=a*p-c*u,y=a*d-l*u,m=a*f-o*u;return t*(_*v-g*T+h*S)-i*(x*v-g*A+h*y)+s*(x*T-_*A+h*m)-r*(x*S-_*y+g*m)}determinantAffine(){const e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],u=e[10];return t*(a*u-o*c)-i*(r*u-o*l)+s*(r*c-a*l)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],f=e[9],d=e[10],p=e[11],x=e[12],_=e[13],g=e[14],h=e[15],v=t*o-i*a,T=t*l-s*a,S=t*c-r*a,A=i*l-s*o,y=i*c-r*o,m=s*c-r*l,M=u*_-f*x,R=u*g-d*x,w=u*h-p*x,L=f*g-d*_,P=f*h-p*_,B=d*h-p*g,D=v*B-T*P+S*L+A*w-y*R+m*M;if(D===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const F=1/D;return e[0]=(o*B-l*P+c*L)*F,e[1]=(s*P-i*B-r*L)*F,e[2]=(_*m-g*y+h*A)*F,e[3]=(d*y-f*m-p*A)*F,e[4]=(l*w-a*B-c*R)*F,e[5]=(t*B-s*w+r*R)*F,e[6]=(g*S-x*m-h*T)*F,e[7]=(u*m-d*S+p*T)*F,e[8]=(a*P-o*w+c*M)*F,e[9]=(i*w-t*P-r*M)*F,e[10]=(x*y-_*S+h*v)*F,e[11]=(f*S-u*y-p*v)*F,e[12]=(o*R-a*L-l*M)*F,e[13]=(t*L-i*R+s*M)*F,e[14]=(_*T-x*A-g*v)*F,e[15]=(u*A-f*T+d*v)*F,this}scale(e){const t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,u=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,u*o+i,u*l-s*a,0,c*l-s*o,u*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){const s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,u=a+a,f=o+o,d=r*c,p=r*u,x=r*f,_=a*u,g=a*f,h=o*f,v=l*c,T=l*u,S=l*f,A=i.x,y=i.y,m=i.z;return s[0]=(1-(_+h))*A,s[1]=(p+S)*A,s[2]=(x-T)*A,s[3]=0,s[4]=(p-S)*y,s[5]=(1-(d+h))*y,s[6]=(g+v)*y,s[7]=0,s[8]=(x+T)*m,s[9]=(g-v)*m,s[10]=(1-(d+_))*m,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){const s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];const r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let a=mi.set(s[0],s[1],s[2]).length();const o=mi.set(s[4],s[5],s[6]).length(),l=mi.set(s[8],s[9],s[10]).length();r<0&&(a=-a),en.copy(this);const c=1/a,u=1/o,f=1/l;return en.elements[0]*=c,en.elements[1]*=c,en.elements[2]*=c,en.elements[4]*=u,en.elements[5]*=u,en.elements[6]*=u,en.elements[8]*=f,en.elements[9]*=f,en.elements[10]*=f,t.setFromRotationMatrix(en),i.x=a,i.y=o,i.z=l,this}makePerspective(e,t,i,s,r,a,o=on,l=!1){const c=this.elements,u=2*r/(t-e),f=2*r/(i-s),d=(t+e)/(t-e),p=(i+s)/(i-s);let x,_;if(l)x=r/(a-r),_=a*r/(a-r);else if(o===on)x=-(a+r)/(a-r),_=-2*a*r/(a-r);else if(o===hs)x=-a/(a-r),_=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=f,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=x,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=on,l=!1){const c=this.elements,u=2/(t-e),f=2/(i-s),d=-(t+e)/(t-e),p=-(i+s)/(i-s);let x,_;if(l)x=1/(a-r),_=a/(a-r);else if(o===on)x=-2/(a-r),_=-(a+r)/(a-r);else if(o===hs)x=-1/(a-r),_=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=f,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=x,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}}const mi=new z,en=new lt,Wh=new z(0,0,0),Xh=new z(1,1,1),On=new z,Es=new z,Xt=new z,gc=new lt,xc=new di;class Yn{constructor(e=0,t=0,i=0,s=Yn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],u=s[9],f=s[2],d=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(Je(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Je(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(Je(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-f,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Je(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Je(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-Je(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,p),this._y=0);break;default:Ue("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return gc.makeRotationFromQuaternion(e),this.setFromRotationMatrix(gc,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return xc.setFromEuler(this),this.setFromQuaternion(xc,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Yn.DEFAULT_ORDER="XYZ";class Cu{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let $h=0;const _c=new z,gi=new di,yn=new lt,ws=new z,Xi=new z,qh=new z,Yh=new di,vc=new z(1,0,0),Sc=new z(0,1,0),Mc=new z(0,0,1),yc={type:"added"},Kh={type:"removed"},xi={type:"childadded",child:null},Gr={type:"childremoved",child:null};class Ct extends ui{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:$h++}),this.uuid=ms(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ct.DEFAULT_UP.clone();const e=new z,t=new Yn,i=new di,s=new z(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new lt},normalMatrix:{value:new Oe}}),this.matrix=new lt,this.matrixWorld=new lt,this.matrixAutoUpdate=Ct.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ct.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Cu,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return gi.setFromAxisAngle(e,t),this.quaternion.multiply(gi),this}rotateOnWorldAxis(e,t){return gi.setFromAxisAngle(e,t),this.quaternion.premultiply(gi),this}rotateX(e){return this.rotateOnAxis(vc,e)}rotateY(e){return this.rotateOnAxis(Sc,e)}rotateZ(e){return this.rotateOnAxis(Mc,e)}translateOnAxis(e,t){return _c.copy(e).applyQuaternion(this.quaternion),this.position.add(_c.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(vc,e)}translateY(e){return this.translateOnAxis(Sc,e)}translateZ(e){return this.translateOnAxis(Mc,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(yn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?ws.copy(e):ws.set(e,t,i);const s=this.parent;this.updateWorldMatrix(!0,!1),Xi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?yn.lookAt(Xi,ws,this.up):yn.lookAt(ws,Xi,this.up),this.quaternion.setFromRotationMatrix(yn),s&&(yn.extractRotation(s.matrixWorld),gi.setFromRotationMatrix(yn),this.quaternion.premultiply(gi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(nt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(yc),xi.child=e,this.dispatchEvent(xi),xi.child=null):nt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Kh),Gr.child=e,this.dispatchEvent(Gr),Gr.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),yn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),yn.multiply(e.parent.matrixWorld)),e.applyMatrix4(yn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(yc),xi.child=e,this.dispatchEvent(xi),xi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){const a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Xi,e,qh),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Xi,Yh,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){const s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){const r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){const f=l[c];r(e.shapes,f)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),u=a(e.images),f=a(e.shapes),d=a(e.skeletons),p=a(e.animations),x=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),u.length>0&&(i.images=u),f.length>0&&(i.shapes=f),d.length>0&&(i.skeletons=d),p.length>0&&(i.animations=p),x.length>0&&(i.nodes=x)}return i.object=s,i;function a(o){const l=[];for(const c in o){const u=o[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}Ct.DEFAULT_UP=new z(0,1,0);Ct.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ct.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class Dn extends Ct{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Zh={type:"move"};class Hr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Dn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Dn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Dn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const _ of e.hand.values()){const g=t.getJointPose(_,i),h=this._getHandJoint(c,_);g!==null&&(h.matrix.fromArray(g.transform.matrix),h.matrix.decompose(h.position,h.quaternion,h.scale),h.matrixWorldNeedsUpdate=!0,h.jointRadius=g.radius),h.visible=g!==null}const u=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],d=u.position.distanceTo(f.position),p=.02,x=.005;c.inputState.pinching&&d>p+x?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=p-x&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Zh)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new Dn;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}const Lu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Bn={h:0,s:0,l:0},Ts={h:0,s:0,l:0};function Vr(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class Ie{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Qt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ze.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=Ze.workingColorSpace){return this.r=e,this.g=t,this.b=i,Ze.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=Ze.workingColorSpace){if(e=Nh(e,1),t=Je(t,0,1),i=Je(i,0,1),t===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=Vr(a,r,e+1/3),this.g=Vr(a,r,e),this.b=Vr(a,r,e-1/3)}return Ze.colorSpaceToWorking(this,s),this}setStyle(e,t=Qt){function i(r){r!==void 0&&parseFloat(r)<1&&Ue("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Ue("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Ue("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Qt){const i=Lu[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Ue("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Nn(e.r),this.g=Nn(e.g),this.b=Nn(e.b),this}copyLinearToSRGB(e){return this.r=Ni(e.r),this.g=Ni(e.g),this.b=Ni(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Qt){return Ze.workingToColorSpace(Ot.copy(this),e),Math.round(Je(Ot.r*255,0,255))*65536+Math.round(Je(Ot.g*255,0,255))*256+Math.round(Je(Ot.b*255,0,255))}getHexString(e=Qt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ze.workingColorSpace){Ze.workingToColorSpace(Ot.copy(this),t);const i=Ot.r,s=Ot.g,r=Ot.b,a=Math.max(i,s,r),o=Math.min(i,s,r);let l,c;const u=(o+a)/2;if(o===a)l=0,c=0;else{const f=a-o;switch(c=u<=.5?f/(a+o):f/(2-a-o),a){case i:l=(s-r)/f+(s<r?6:0);break;case s:l=(r-i)/f+2;break;case r:l=(i-s)/f+4;break}l/=6}return e.h=l,e.s=c,e.l=u,e}getRGB(e,t=Ze.workingColorSpace){return Ze.workingToColorSpace(Ot.copy(this),t),e.r=Ot.r,e.g=Ot.g,e.b=Ot.b,e}getStyle(e=Qt){Ze.workingToColorSpace(Ot.copy(this),e);const t=Ot.r,i=Ot.g,s=Ot.b;return e!==Qt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Bn),this.setHSL(Bn.h+e,Bn.s+t,Bn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Bn),e.getHSL(Ts);const i=Fr(Bn.h,Ts.h,t),s=Fr(Bn.s,Ts.s,t),r=Fr(Bn.l,Ts.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ot=new Ie;Ie.NAMES=Lu;class ki{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new Ie(e),this.near=t,this.far=i}clone(){return new ki(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Oo extends Ct{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Yn,this.environmentIntensity=1,this.environmentRotation=new Yn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const tn=new z,bn=new z,Wr=new z,En=new z,_i=new z,vi=new z,bc=new z,Xr=new z,$r=new z,qr=new z,Yr=new _t,Kr=new _t,Zr=new _t;class rn{constructor(e=new z,t=new z,i=new z){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),tn.subVectors(e,t),s.cross(tn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){tn.subVectors(s,t),bn.subVectors(i,t),Wr.subVectors(e,t);const a=tn.dot(tn),o=tn.dot(bn),l=tn.dot(Wr),c=bn.dot(bn),u=bn.dot(Wr),f=a*c-o*o;if(f===0)return r.set(0,0,0),null;const d=1/f,p=(c*l-o*u)*d,x=(a*u-o*l)*d;return r.set(1-p-x,x,p)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,En)===null?!1:En.x>=0&&En.y>=0&&En.x+En.y<=1}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,En)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,En.x),l.addScaledVector(a,En.y),l.addScaledVector(o,En.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return Yr.setScalar(0),Kr.setScalar(0),Zr.setScalar(0),Yr.fromBufferAttribute(e,t),Kr.fromBufferAttribute(e,i),Zr.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Yr,r.x),a.addScaledVector(Kr,r.y),a.addScaledVector(Zr,r.z),a}static isFrontFacing(e,t,i,s){return tn.subVectors(i,t),bn.subVectors(e,t),tn.cross(bn).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return tn.subVectors(this.c,this.b),bn.subVectors(this.a,this.b),tn.cross(bn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return rn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return rn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return rn.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return rn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return rn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,s=this.b,r=this.c;let a,o;_i.subVectors(s,i),vi.subVectors(r,i),Xr.subVectors(e,i);const l=_i.dot(Xr),c=vi.dot(Xr);if(l<=0&&c<=0)return t.copy(i);$r.subVectors(e,s);const u=_i.dot($r),f=vi.dot($r);if(u>=0&&f<=u)return t.copy(s);const d=l*f-u*c;if(d<=0&&l>=0&&u<=0&&l-u>0)return a=l/(l-u),t.copy(i).addScaledVector(_i,a);qr.subVectors(e,r);const p=_i.dot(qr),x=vi.dot(qr);if(x>=0&&p<=x)return t.copy(r);const _=p*c-l*x;if(_<=0&&c>=0&&x<=0)return o=c/(c-x),t.copy(i).addScaledVector(vi,o);const g=u*x-p*f;if(g<=0&&f-u>=0&&p-x>=0)return bc.subVectors(r,s),o=(f-u)/(f-u+(p-x)),t.copy(s).addScaledVector(bc,o);const h=1/(g+_+d);return a=_*h,o=d*h,t.copy(i).addScaledVector(_i,a).addScaledVector(vi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class Kn{constructor(e=new z(1/0,1/0,1/0),t=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(nn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(nn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=nn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,nn):nn.fromBufferAttribute(r,a),nn.applyMatrix4(e.matrixWorld),this.expandByPoint(nn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),As.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),As.copy(i.boundingBox)),As.applyMatrix4(e.matrixWorld),this.union(As)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,nn),nn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter($i),Rs.subVectors(this.max,$i),Si.subVectors(e.a,$i),Mi.subVectors(e.b,$i),yi.subVectors(e.c,$i),zn.subVectors(Mi,Si),kn.subVectors(yi,Mi),jn.subVectors(Si,yi);let t=[0,-zn.z,zn.y,0,-kn.z,kn.y,0,-jn.z,jn.y,zn.z,0,-zn.x,kn.z,0,-kn.x,jn.z,0,-jn.x,-zn.y,zn.x,0,-kn.y,kn.x,0,-jn.y,jn.x,0];return!Jr(t,Si,Mi,yi,Rs)||(t=[1,0,0,0,1,0,0,0,1],!Jr(t,Si,Mi,yi,Rs))?!1:(Cs.crossVectors(zn,kn),t=[Cs.x,Cs.y,Cs.z],Jr(t,Si,Mi,yi,Rs))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,nn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(nn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(wn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),wn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),wn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),wn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),wn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),wn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),wn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),wn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(wn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const wn=[new z,new z,new z,new z,new z,new z,new z,new z],nn=new z,As=new Kn,Si=new z,Mi=new z,yi=new z,zn=new z,kn=new z,jn=new z,$i=new z,Rs=new z,Cs=new z,ei=new z;function Jr(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){ei.fromArray(n,r);const o=s.x*Math.abs(ei.x)+s.y*Math.abs(ei.y)+s.z*Math.abs(ei.z),l=e.dot(ei),c=t.dot(ei),u=i.dot(ei);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}const St=new z,Ls=new Ke;let Jh=0;class Vt extends ui{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Jh++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Ch,this.updateRanges=[],this.gpuType=an,this.version=0,this._normalizationScale=e!==void 0?Uo(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Ls.fromBufferAttribute(this,t),Ls.applyMatrix3(e),this.setXY(t,Ls.x,Ls.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)St.fromBufferAttribute(this,t),St.applyMatrix3(e),this.setXYZ(t,St.x,St.y,St.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)St.fromBufferAttribute(this,t),St.applyMatrix4(e),this.setXYZ(t,St.x,St.y,St.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)St.fromBufferAttribute(this,t),St.applyNormalMatrix(e),this.setXYZ(t,St.x,St.y,St.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)St.fromBufferAttribute(this,t),St.transformDirection(e),this.setXYZ(t,St.x,St.y,St.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Fh(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):Oh(e,this.array)}}class Pu extends Vt{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class Du extends Vt{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class yt extends Vt{constructor(e,t,i){super(new Float32Array(e),t,i)}}const Qh=new Kn,qi=new z,Qr=new z;class Gi{constructor(e=new z,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):Qh.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;qi.subVectors(e,this.center);const t=qi.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(qi,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Qr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(qi.copy(e.center).add(Qr)),this.expandByPoint(qi.copy(e.center).sub(Qr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let jh=0;const Jt=new lt,jr=new Ct,bi=new z,$t=new Kn,Yi=new Kn,Rt=new z;class Zt extends ui{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:jh++}),this.uuid=ms(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Lh(e)?Du:Pu)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new Oe().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Jt.makeRotationFromQuaternion(e),this.applyMatrix4(Jt),this}rotateX(e){return Jt.makeRotationX(e),this.applyMatrix4(Jt),this}rotateY(e){return Jt.makeRotationY(e),this.applyMatrix4(Jt),this}rotateZ(e){return Jt.makeRotationZ(e),this.applyMatrix4(Jt),this}translate(e,t,i){return Jt.makeTranslation(e,t,i),this.applyMatrix4(Jt),this}scale(e,t,i){return Jt.makeScale(e,t,i),this.applyMatrix4(Jt),this}lookAt(e){return jr.lookAt(e),jr.updateMatrix(),this.applyMatrix4(jr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(bi).negate(),this.translate(bi.x,bi.y,bi.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const i=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new yt(i,3))}else{const i=Math.min(e.length,t.count);for(let s=0;s<i;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Ue("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Kn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){nt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){const r=t[i];$t.setFromBufferAttribute(r),this.morphTargetsRelative?(Rt.addVectors(this.boundingBox.min,$t.min),this.boundingBox.expandByPoint(Rt),Rt.addVectors(this.boundingBox.max,$t.max),this.boundingBox.expandByPoint(Rt)):(this.boundingBox.expandByPoint($t.min),this.boundingBox.expandByPoint($t.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&nt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Gi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){nt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new z,1/0);return}if(e){const i=this.boundingSphere.center;if($t.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];Yi.setFromBufferAttribute(o),this.morphTargetsRelative?(Rt.addVectors($t.min,Yi.min),$t.expandByPoint(Rt),Rt.addVectors($t.max,Yi.max),$t.expandByPoint(Rt)):($t.expandByPoint(Yi.min),$t.expandByPoint(Yi.max))}$t.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)Rt.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Rt));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)Rt.fromBufferAttribute(o,c),l&&(bi.fromBufferAttribute(e,c),Rt.add(bi)),s=Math.max(s,i.distanceToSquared(Rt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&nt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){nt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.position,s=t.normal,r=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new Vt(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));const o=[],l=[],c=new Uint8Array(i.count);for(let R=0;R<i.count;R++)o[R]=new z,l[R]=new z;const u=new z,f=new z,d=new z,p=new Ke,x=new Ke,_=new Ke,g=new z,h=new z;function v(R,w,L){c[R]=c[w]=c[L]=1,u.fromBufferAttribute(i,R),f.fromBufferAttribute(i,w),d.fromBufferAttribute(i,L),p.fromBufferAttribute(r,R),x.fromBufferAttribute(r,w),_.fromBufferAttribute(r,L),f.sub(u),d.sub(u),x.sub(p),_.sub(p);const P=1/(x.x*_.y-_.x*x.y);isFinite(P)&&(g.copy(f).multiplyScalar(_.y).addScaledVector(d,-x.y).multiplyScalar(P),h.copy(d).multiplyScalar(x.x).addScaledVector(f,-_.x).multiplyScalar(P),o[R].add(g),o[w].add(g),o[L].add(g),l[R].add(h),l[w].add(h),l[L].add(h))}let T=this.groups;T.length===0&&(T=[{start:0,count:e.count}]);for(let R=0,w=T.length;R<w;++R){const L=T[R],P=L.start,B=L.count;for(let D=P,F=P+B;D<F;D+=3)v(e.getX(D+0),e.getX(D+1),e.getX(D+2))}const S=new z,A=new z,y=new z,m=new z;function M(R){y.fromBufferAttribute(s,R),m.copy(y);const w=o[R];S.copy(w),S.sub(y.multiplyScalar(y.dot(w))).normalize(),A.crossVectors(m,w);const P=A.dot(l[R])<0?-1:1;a.setXYZW(R,S.x,S.y,S.z,P)}for(let R=0,w=i.count;R<w;++R)c[R]&&M(R);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new Vt(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let d=0,p=i.count;d<p;d++)i.setXYZ(d,0,0,0);const s=new z,r=new z,a=new z,o=new z,l=new z,c=new z,u=new z,f=new z;if(e)for(let d=0,p=e.count;d<p;d+=3){const x=e.getX(d+0),_=e.getX(d+1),g=e.getX(d+2);s.fromBufferAttribute(t,x),r.fromBufferAttribute(t,_),a.fromBufferAttribute(t,g),u.subVectors(a,r),f.subVectors(s,r),u.cross(f),o.fromBufferAttribute(i,x),l.fromBufferAttribute(i,_),c.fromBufferAttribute(i,g),o.add(u),l.add(u),c.add(u),i.setXYZ(x,o.x,o.y,o.z),i.setXYZ(_,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,p=t.count;d<p;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),u.subVectors(a,r),f.subVectors(s,r),u.cross(f),i.setXYZ(d+0,u.x,u.y,u.z),i.setXYZ(d+1,u.x,u.y,u.z),i.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Rt.fromBufferAttribute(e,t),Rt.normalize(),e.setXYZ(t,Rt.x,Rt.y,Rt.z)}toNonIndexed(){function e(o,l){const c=o.array,u=o.itemSize,f=o.normalized,d=new c.constructor(l.length*u);let p=0,x=0;for(let _=0,g=l.length;_<g;_++){o.isInterleavedBufferAttribute?p=l[_]*o.data.stride+o.offset:p=l[_]*u;for(let h=0;h<u;h++)d[x++]=c[p++]}return new Vt(d,u,f)}if(this.index===null)return Ue("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Zt,i=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,i);t.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let u=0,f=c.length;u<f;u++){const d=c[u],p=e(d,i);l.push(p)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const l in i){const c=i[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],u=[];for(let f=0,d=c.length;f<d;f++){const p=c[f];u.push(p.toJSON(e.data))}u.length>0&&(s[l]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone());const s=e.attributes;for(const c in s){const u=s[c];this.setAttribute(c,u.clone(t))}const r=e.morphAttributes;for(const c in r){const u=[],f=r[c];for(let d=0,p=f.length;d<p;d++)u.push(f[d].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,u=a.length;c<u;c++){const f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const ea=new z,ef=new z,tf=new Oe;class Hn{constructor(e=new z(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const s=ea.subVectors(i,t).cross(ef.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){const s=e.delta(ea),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||tf.getNormalMatrix(e),s=this.coplanarPoint(ea).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let nf=0;class Hi extends ui{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:nf++}),this.uuid=ms(),this.name="",this.type="Material",this.blending=os,this.side=oi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ou,this.blendDst=cu,this.blendEquation=Li,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ie(0,0,0),this.blendAlpha=0,this.depthFunc=ls,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=bh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Nr,this.stencilZFail=Nr,this.stencilZPass=Nr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){Ue(`Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Ue(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ie().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new Hn().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Ke().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ke().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const Tn=new z,ta=new z,Ps=new z,Ds=new z;class Iu{constructor(e=new z,t=new z(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Tn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Tn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Tn.copy(this.origin).addScaledVector(this.direction,t),Tn.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){ta.copy(e).add(t).multiplyScalar(.5),Ps.copy(t).sub(e).normalize(),Ds.copy(this.origin).sub(ta);const r=e.distanceTo(t)*.5,a=-this.direction.dot(Ps),o=Ds.dot(this.direction),l=-Ds.dot(Ps),c=Ds.lengthSq(),u=Math.abs(1-a*a);let f,d,p,x;if(u>0)if(f=a*l-o,d=a*o-l,x=r*u,f>=0)if(d>=-x)if(d<=x){const _=1/u;f*=_,d*=_,p=f*(f+a*d+2*o)+d*(a*f+d+2*l)+c}else d=r,f=Math.max(0,-(a*d+o)),p=-f*f+d*(d+2*l)+c;else d=-r,f=Math.max(0,-(a*d+o)),p=-f*f+d*(d+2*l)+c;else d<=-x?(f=Math.max(0,-(-a*r+o)),d=f>0?-r:Math.min(Math.max(-r,-l),r),p=-f*f+d*(d+2*l)+c):d<=x?(f=0,d=Math.min(Math.max(-r,-l),r),p=d*(d+2*l)+c):(f=Math.max(0,-(a*r+o)),d=f>0?r:Math.min(Math.max(-r,-l),r),p=-f*f+d*(d+2*l)+c);else d=a>0?-r:r,f=Math.max(0,-(a*d+o)),p=-f*f+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(ta).addScaledVector(Ps,d),p}intersectSphere(e,t){if(e.radius<0)return null;Tn.subVectors(e.center,this.origin);const i=Tn.dot(this.direction),s=Tn.dot(Tn)-i*i,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l;const c=1/this.direction.x,u=1/this.direction.y,f=1/this.direction.z,d=this.origin;return c>=0?(i=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(i=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),u>=0?(r=(e.min.y-d.y)*u,a=(e.max.y-d.y)*u):(r=(e.max.y-d.y)*u,a=(e.min.y-d.y)*u),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),f>=0?(o=(e.min.z-d.z)*f,l=(e.max.z-d.z)*f):(o=(e.max.z-d.z)*f,l=(e.min.z-d.z)*f),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Tn)!==null}intersectTriangle(e,t,i,s,r){const a=this.origin,o=this.direction,l=o.x,c=o.y,u=o.z,f=e.x-a.x,d=e.y-a.y,p=e.z-a.z,x=t.x-a.x,_=t.y-a.y,g=t.z-a.z,h=i.x-a.x,v=i.y-a.y,T=i.z-a.z,S=Math.abs(l),A=Math.abs(c),y=Math.abs(u);let m,M,R,w,L,P,B,D,F,H,k,Y;if(S>=A&&S>=y?(R=l,P=f,F=x,Y=h,l>=0?(m=c,M=u,w=d,L=p,B=_,D=g,H=v,k=T):(m=u,M=c,w=p,L=d,B=g,D=_,H=T,k=v)):A>=y?(R=c,P=d,F=_,Y=v,c>=0?(m=u,M=l,w=p,L=f,B=g,D=x,H=T,k=h):(m=l,M=u,w=f,L=p,B=x,D=g,H=h,k=T)):(R=u,P=p,F=g,Y=T,u>=0?(m=l,M=c,w=f,L=d,B=x,D=_,H=h,k=v):(m=c,M=l,w=d,L=f,B=_,D=x,H=v,k=h)),R===0)return null;const N=m/R,q=M/R,j=1/R,ce=w-N*P,Ee=L-q*P,K=B-N*F,ae=D-q*F,pe=H-N*Y,he=k-q*Y,ne=pe*ae-he*K,ye=ce*he-Ee*pe,Xe=K*Ee-ae*ce;if(s){if(ne<0||ye<0||Xe<0)return null}else if((ne<0||ye<0||Xe<0)&&(ne>0||ye>0||Xe>0))return null;const Me=ne+ye+Xe;if(Me===0)return null;const Be=j*(ne*P+ye*F+Xe*Y);return(Me>0?Be<0:Be>0)?null:this.at(Be/Me,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class sf extends Hi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ie(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Yn,this.combine=lu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Ec=new lt,ti=new Iu,Is=new Gi,wc=new z,Ns=new z,Us=new z,Fs=new z,na=new z,Os=new z,Tc=new z,Bs=new z;class Mt extends Ct{constructor(e=new Zt,t=new sf){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){const i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);const o=this.morphTargetInfluences;if(r&&o){Os.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const u=o[l],f=r[l];u!==0&&(na.fromBufferAttribute(f,e),a?Os.addScaledVector(na,u):Os.addScaledVector(na.sub(t),u))}t.add(Os)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Is.copy(i.boundingSphere),Is.applyMatrix4(r),ti.copy(e.ray).recast(e.near),!(Is.containsPoint(ti.origin)===!1&&(ti.intersectSphere(Is,wc)===null||ti.origin.distanceToSquared(wc)>(e.far-e.near)**2))&&(Ec.copy(r).invert(),ti.copy(e.ray).applyMatrix4(Ec),!(i.boundingBox!==null&&ti.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,ti)))}_computeIntersections(e,t,i){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,f=r.attributes.normal,d=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let x=0,_=d.length;x<_;x++){const g=d[x],h=a[g.materialIndex],v=Math.max(g.start,p.start),T=Math.min(o.count,Math.min(g.start+g.count,p.start+p.count));for(let S=v,A=T;S<A;S+=3){const y=o.getX(S),m=o.getX(S+1),M=o.getX(S+2);s=zs(this,h,e,i,c,u,f,y,m,M),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{const x=Math.max(0,p.start),_=Math.min(o.count,p.start+p.count);for(let g=x,h=_;g<h;g+=3){const v=o.getX(g),T=o.getX(g+1),S=o.getX(g+2);s=zs(this,a,e,i,c,u,f,v,T,S),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let x=0,_=d.length;x<_;x++){const g=d[x],h=a[g.materialIndex],v=Math.max(g.start,p.start),T=Math.min(l.count,Math.min(g.start+g.count,p.start+p.count));for(let S=v,A=T;S<A;S+=3){const y=S,m=S+1,M=S+2;s=zs(this,h,e,i,c,u,f,y,m,M),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{const x=Math.max(0,p.start),_=Math.min(l.count,p.start+p.count);for(let g=x,h=_;g<h;g+=3){const v=g,T=g+1,S=g+2;s=zs(this,a,e,i,c,u,f,v,T,S),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}}function rf(n,e,t,i,s,r,a,o){let l;if(e.side===Wt?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===oi,o),l===null)return null;Bs.copy(o),Bs.applyMatrix4(n.matrixWorld);const c=t.ray.origin.distanceTo(Bs);return c<t.near||c>t.far?null:{distance:c,point:Bs.clone(),object:n}}function zs(n,e,t,i,s,r,a,o,l,c){n.getVertexPosition(o,Ns),n.getVertexPosition(l,Us),n.getVertexPosition(c,Fs);const u=rf(n,e,t,i,Ns,Us,Fs,Tc);if(u){const f=new z;rn.getBarycoord(Tc,Ns,Us,Fs,f),s&&(u.uv=rn.getInterpolatedAttribute(s,o,l,c,f,new Ke)),r&&(u.uv1=rn.getInterpolatedAttribute(r,o,l,c,f,new Ke)),a&&(u.normal=rn.getInterpolatedAttribute(a,o,l,c,f,new z),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new z,materialIndex:0};rn.getNormal(Ns,Us,Fs,d.normal),u.face=d,u.barycoord=f}return u}class Nu extends kt{constructor(e=null,t=1,i=1,s,r,a,o,l,c=It,u=It,f,d){super(null,a,o,l,c,u,s,r,f,d),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Ac extends Vt{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Ei=new lt,Rc=new lt,ks=[],Cc=new Kn,af=new lt,Ki=new Mt,Zi=new Gi;class of extends Mt{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ac(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,af)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Kn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Ei),Cc.copy(e.boundingBox).applyMatrix4(Ei),this.boundingBox.union(Cc)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Gi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Ei),Zi.copy(e.boundingSphere).applyMatrix4(Ei),this.boundingSphere.union(Zi)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,t){const i=this.matrixWorld,s=this.count;if(Ki.geometry=this.geometry,Ki.material=this.material,Ki.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Zi.copy(this.boundingSphere),Zi.applyMatrix4(i),e.ray.intersectsSphere(Zi)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ei),Rc.multiplyMatrices(i,Ei),Ki.matrixWorld=Rc,Ki.raycast(e,ks);for(let a=0,o=ks.length;a<o;a++){const l=ks[a];l.instanceId=r,l.object=this,t.push(l)}ks.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Ac(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){const i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Nu(new Float32Array(s*this.count),s,this.count,Po,an));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<i.length;c++)a+=i[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const ni=new Gi,cf=new Ke(.5,.5),Gs=new z;class fs{constructor(e=new Hn,t=new Hn,i=new Hn,s=new Hn,r=new Hn,a=new Hn){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=on,i=!1){const s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],u=r[4],f=r[5],d=r[6],p=r[7],x=r[8],_=r[9],g=r[10],h=r[11],v=r[12],T=r[13],S=r[14],A=r[15];if(s[0].setComponents(c-a,p-u,h-x,A-v).normalize(),s[1].setComponents(c+a,p+u,h+x,A+v).normalize(),s[2].setComponents(c+o,p+f,h+_,A+T).normalize(),s[3].setComponents(c-o,p-f,h-_,A-T).normalize(),i)s[4].setComponents(l,d,g,S).normalize(),s[5].setComponents(c-l,p-d,h-g,A-S).normalize();else if(s[4].setComponents(c-l,p-d,h-g,A-S).normalize(),t===on)s[5].setComponents(c+l,p+d,h+g,A+S).normalize();else if(t===hs)s[5].setComponents(l,d,g,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ni.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ni.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ni)}intersectsSprite(e){ni.center.set(0,0,0);const t=cf.distanceTo(e.center);return ni.radius=.7071067811865476+t,ni.applyMatrix4(e.matrixWorld),this.intersectsSphere(ni)}intersectsSphere(e){const t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const s=t[i];if(Gs.x=s.normal.x>0?e.max.x:e.min.x,Gs.y=s.normal.y>0?e.max.y:e.min.y,Gs.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Gs)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const Lc=new lt;class Bo{constructor(){this.coordinateSystem=on,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){const r=t[s];Lc.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new fs),i[s].setFromProjectionMatrix(Lc,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new fs),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new Bo().copy(this)}}class Uu extends Hi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ie(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const vr=new z,Sr=new z,Pc=new lt,Ji=new Iu,Hs=new Gi,ia=new z,Dc=new z;class lf extends Ct{constructor(e=new Zt,t=new Uu){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)vr.fromBufferAttribute(t,s-1),Sr.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=vr.distanceTo(Sr);e.setAttribute("lineDistance",new yt(i,1))}else Ue("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Hs.copy(i.boundingSphere),Hs.applyMatrix4(s),Hs.radius+=r,e.ray.intersectsSphere(Hs)===!1)return;Pc.copy(s).invert(),Ji.copy(e.ray).applyMatrix4(Pc);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,u=i.index,d=i.attributes.position;if(u!==null){const p=Math.max(0,a.start),x=Math.min(u.count,a.start+a.count);for(let _=p,g=x-1;_<g;_+=c){const h=u.getX(_),v=u.getX(_+1),T=Vs(this,e,Ji,l,h,v,_);T&&t.push(T)}if(this.isLineLoop){const _=u.getX(x-1),g=u.getX(p),h=Vs(this,e,Ji,l,_,g,x-1);h&&t.push(h)}}else{const p=Math.max(0,a.start),x=Math.min(d.count,a.start+a.count);for(let _=p,g=x-1;_<g;_+=c){const h=Vs(this,e,Ji,l,_,_+1,_);h&&t.push(h)}if(this.isLineLoop){const _=Vs(this,e,Ji,l,x-1,p,x-1);_&&t.push(_)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function Vs(n,e,t,i,s,r,a){const o=n.geometry.attributes.position;if(vr.fromBufferAttribute(o,s),Sr.fromBufferAttribute(o,r),t.distanceSqToSegment(vr,Sr,ia,Dc)>i)return;ia.applyMatrix4(n.matrixWorld);const c=e.ray.origin.distanceTo(ia);if(!(c<e.near||c>e.far))return{distance:c,point:Dc.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}const Ic=new z,Nc=new z;class uf extends lf{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,i=[];for(let s=0,r=t.count;s<r;s+=2)Ic.fromBufferAttribute(t,s),Nc.fromBufferAttribute(t,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+Ic.distanceTo(Nc);e.setAttribute("lineDistance",new yt(i,1))}else Ue("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Fu extends kt{constructor(e=[],t=Ui,i,s,r,a,o,l,c,u){super(e,t,i,s,r,a,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Oi extends kt{constructor(e,t,i=_n,s,r,a,o=It,l=It,c,u=qn,f=1){if(u!==qn&&u!==Xn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:e,height:t,depth:f};super(d,s,r,a,o,l,u,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Fo(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class Ou extends Oi{constructor(e,t=_n,i=Ui,s,r,a=It,o=It,l,c=qn){const u={width:e,height:e,depth:1},f=[u,u,u,u,u,u];super(e,e,t,i,s,r,a,o,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class Bu extends kt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Sn extends Zt{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],u=[],f=[];let d=0,p=0;x("z","y","x",-1,-1,i,t,e,a,r,0),x("z","y","x",1,-1,i,t,-e,a,r,1),x("x","z","y",1,1,e,i,t,s,a,2),x("x","z","y",1,-1,e,i,-t,s,a,3),x("x","y","z",1,-1,e,t,i,s,r,4),x("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new yt(c,3)),this.setAttribute("normal",new yt(u,3)),this.setAttribute("uv",new yt(f,2));function x(_,g,h,v,T,S,A,y,m,M,R){const w=S/m,L=A/M,P=S/2,B=A/2,D=y/2,F=m+1,H=M+1;let k=0,Y=0;const N=new z;for(let q=0;q<H;q++){const j=q*L-B;for(let ce=0;ce<F;ce++){const Ee=ce*w-P;N[_]=Ee*v,N[g]=j*T,N[h]=D,c.push(N.x,N.y,N.z),N[_]=0,N[g]=0,N[h]=y>0?1:-1,u.push(N.x,N.y,N.z),f.push(ce/m),f.push(1-q/M),k+=1}}for(let q=0;q<M;q++)for(let j=0;j<m;j++){const ce=d+j+F*q,Ee=d+j+F*(q+1),K=d+(j+1)+F*(q+1),ae=d+(j+1)+F*q;l.push(ce,Ee,ae),l.push(Ee,K,ae),Y+=6}o.addGroup(p,Y,R),p+=Y,d+=k}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Sn(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class gs extends Zt{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const u=[],f=[],d=[],p=[];let x=0;const _=[],g=i/2;let h=0;v(),a===!1&&(e>0&&T(!0),t>0&&T(!1)),this.setIndex(u),this.setAttribute("position",new yt(f,3)),this.setAttribute("normal",new yt(d,3)),this.setAttribute("uv",new yt(p,2));function v(){const S=new z,A=new z;let y=0;const m=(t-e)/i;for(let M=0;M<=r;M++){const R=[],w=M/r,L=w*(t-e)+e;for(let P=0;P<=s;P++){const B=P/s,D=B*l+o,F=Math.sin(D),H=Math.cos(D);A.x=L*F,A.y=-w*i+g,A.z=L*H,f.push(A.x,A.y,A.z),S.set(F,m,H).normalize(),d.push(S.x,S.y,S.z),p.push(B,1-w),R.push(x++)}_.push(R)}for(let M=0;M<s;M++)for(let R=0;R<r;R++){const w=_[R][M],L=_[R+1][M],P=_[R+1][M+1],B=_[R][M+1];(e>0||R!==0)&&(u.push(w,L,B),y+=3),(t>0||R!==r-1)&&(u.push(L,P,B),y+=3)}c.addGroup(h,y,0),h+=y}function T(S){const A=x,y=new Ke,m=new z;let M=0;const R=S===!0?e:t,w=S===!0?1:-1;for(let P=1;P<=s;P++)f.push(0,g*w,0),d.push(0,w,0),p.push(.5,.5),x++;const L=x;for(let P=0;P<=s;P++){const D=P/s*l+o,F=Math.cos(D),H=Math.sin(D);m.x=R*H,m.y=g*w,m.z=R*F,f.push(m.x,m.y,m.z),d.push(0,w,0),y.x=F*.5+.5,y.y=H*.5*w+.5,p.push(y.x,y.y),x++}for(let P=0;P<s;P++){const B=A+P,D=L+P;S===!0?u.push(D,D+1,B):u.push(D+1,D,B),M+=3}c.addGroup(h,M,S===!0?1:2),h+=M}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new gs(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class zo extends gs{constructor(e=1,t=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new zo(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class xs extends Zt{constructor(e=[],t=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:s};const r=[],a=[];o(s),c(i),u(),this.setAttribute("position",new yt(r,3)),this.setAttribute("normal",new yt(r.slice(),3)),this.setAttribute("uv",new yt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(v){const T=new z,S=new z,A=new z;for(let y=0;y<t.length;y+=3)p(t[y+0],T),p(t[y+1],S),p(t[y+2],A),l(T,S,A,v)}function l(v,T,S,A){const y=A+1,m=[];for(let M=0;M<=y;M++){m[M]=[];const R=v.clone().lerp(S,M/y),w=T.clone().lerp(S,M/y),L=y-M;for(let P=0;P<=L;P++)P===0&&M===y?m[M][P]=R:m[M][P]=R.clone().lerp(w,P/L)}for(let M=0;M<y;M++)for(let R=0;R<2*(y-M)-1;R++){const w=Math.floor(R/2);R%2===0?(d(m[M][w+1]),d(m[M+1][w]),d(m[M][w])):(d(m[M][w+1]),d(m[M+1][w+1]),d(m[M+1][w]))}}function c(v){const T=new z;for(let S=0;S<r.length;S+=3)T.x=r[S+0],T.y=r[S+1],T.z=r[S+2],T.normalize().multiplyScalar(v),r[S+0]=T.x,r[S+1]=T.y,r[S+2]=T.z}function u(){const v=new z;for(let T=0;T<r.length;T+=3){v.x=r[T+0],v.y=r[T+1],v.z=r[T+2];const S=g(v)/2/Math.PI+.5,A=h(v)/Math.PI+.5;a.push(S,1-A)}x(),f()}function f(){for(let v=0;v<a.length;v+=6){const T=a[v+0],S=a[v+2],A=a[v+4],y=Math.max(T,S,A),m=Math.min(T,S,A);y>.9&&m<.1&&(T<.2&&(a[v+0]+=1),S<.2&&(a[v+2]+=1),A<.2&&(a[v+4]+=1))}}function d(v){r.push(v.x,v.y,v.z)}function p(v,T){const S=v*3;T.x=e[S+0],T.y=e[S+1],T.z=e[S+2]}function x(){const v=new z,T=new z,S=new z,A=new z,y=new Ke,m=new Ke,M=new Ke;for(let R=0,w=0;R<r.length;R+=9,w+=6){v.set(r[R+0],r[R+1],r[R+2]),T.set(r[R+3],r[R+4],r[R+5]),S.set(r[R+6],r[R+7],r[R+8]),y.set(a[w+0],a[w+1]),m.set(a[w+2],a[w+3]),M.set(a[w+4],a[w+5]),A.copy(v).add(T).add(S).divideScalar(3);const L=g(A);_(y,w+0,v,L),_(m,w+2,T,L),_(M,w+4,S,L)}}function _(v,T,S,A){A<0&&v.x===1&&(a[T]=v.x-1),S.x===0&&S.z===0&&(a[T]=A/2/Math.PI+.5)}function g(v){return Math.atan2(v.z,-v.x)}function h(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new xs(e.vertices,e.indices,e.radius,e.detail)}}class ko extends xs{constructor(e=1,t=0){const i=(1+Math.sqrt(5))/2,s=1/i,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-i,0,-s,i,0,s,-i,0,s,i,-s,-i,0,-s,i,0,s,-i,0,s,i,0,-i,0,-s,i,0,-s,-i,0,s,i,0,s],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new ko(e.radius,e.detail)}}class Go extends xs{constructor(e=1,t=0){const i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Go(e.radius,e.detail)}}class Ho extends xs{constructor(e=1,t=0){const i=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(i,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Ho(e.radius,e.detail)}}class _s extends Zt{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};const r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,u=l+1,f=e/o,d=t/l,p=[],x=[],_=[],g=[];for(let h=0;h<u;h++){const v=h*d-a;for(let T=0;T<c;T++){const S=T*f-r;x.push(S,-v,0),_.push(0,0,1),g.push(T/o),g.push(1-h/l)}}for(let h=0;h<l;h++)for(let v=0;v<o;v++){const T=v+c*h,S=v+c*(h+1),A=v+1+c*(h+1),y=v+1+c*h;p.push(T,S,y),p.push(S,A,y)}this.setIndex(p),this.setAttribute("position",new yt(x,3)),this.setAttribute("normal",new yt(_,3)),this.setAttribute("uv",new yt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new _s(e.width,e.height,e.widthSegments,e.heightSegments)}}function Bi(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const s=n[t][i];if(Uc(s))s.isRenderTargetTexture?(Ue("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(Uc(s[0])){const r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function zt(n){const e={};for(let t=0;t<n.length;t++){const i=Bi(n[t]);for(const s in i)e[s]=i[s]}return e}function Uc(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function df(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function zu(n){const e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ze.workingColorSpace}const hf={clone:Bi,merge:zt};var ff=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,pf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class li extends Hi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ff,this.fragmentShader=pf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Bi(e.uniforms),this.uniformsGroups=df(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const i in e.uniforms){const s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new Ie().setHex(s.value);break;case"v2":this.uniforms[i].value=new Ke().fromArray(s.value);break;case"v3":this.uniforms[i].value=new z().fromArray(s.value);break;case"v4":this.uniforms[i].value=new _t().fromArray(s.value);break;case"m3":this.uniforms[i].value=new Oe().fromArray(s.value);break;case"m4":this.uniforms[i].value=new lt().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class mf extends li{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class cn extends Hi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ie(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ie(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ro,this.normalScale=new Ke(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Yn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class gf extends Hi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Mh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class xf extends Hi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class ku extends Ct{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ie(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class Gu extends ku{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ct.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ie(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const sa=new lt,Fc=new z,Oc=new z;class _f{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ke(512,512),this.mapType=Kt,this.map=null,this.mapPass=null,this.matrix=new lt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new fs,this._frameExtents=new Ke(1,1),this._viewportCount=1,this._viewports=[new _t(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;Fc.setFromMatrixPosition(e.matrixWorld),t.position.copy(Fc),Oc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Oc),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,s){sa.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(sa,e.coordinateSystem,e.reversedDepth);const r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===hs||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(sa)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const Ws=new z,Xs=new di,ln=new z;class Hu extends Ct{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new lt,this.projectionMatrix=new lt,this.projectionMatrixInverse=new lt,this.coordinateSystem=on,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Ws,Xs,ln),ln.x===1&&ln.y===1&&ln.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ws,Xs,ln.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(Ws,Xs,ln),ln.x===1&&ln.y===1&&ln.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ws,Xs,ln.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const Gn=new z,Bc=new Ke,zc=new Ke;class Yt extends Hu{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=ao*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Ur*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ao*2*Math.atan(Math.tan(Ur*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Gn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Gn.x,Gn.y).multiplyScalar(-e/Gn.z),Gn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Gn.x,Gn.y).multiplyScalar(-e/Gn.z)}getViewSize(e,t){return this.getViewBounds(e,Bc,zc),t.subVectors(zc,Bc)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Ur*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class Vu extends Hu{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class vf extends _f{constructor(){super(new Vu(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Wu extends ku{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ct.DEFAULT_UP),this.updateMatrix(),this.target=new Ct,this.shadow=new vf}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const wi=-90,Ti=1;class oo extends Ct{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Yt(wi,Ti,e,t);s.layers=this.layers,this.add(s);const r=new Yt(wi,Ti,e,t);r.layers=this.layers,this.add(r);const a=new Yt(wi,Ti,e,t);a.layers=this.layers,this.add(a);const o=new Yt(wi,Ti,e,t);o.layers=this.layers,this.add(o);const l=new Yt(wi,Ti,e,t);l.layers=this.layers,this.add(l);const c=new Yt(wi,Ti,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(const c of t)this.remove(c);if(e===on)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===hs)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,u]=this.children,f=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),x=e.xr.enabled;e.xr.enabled=!1;const _=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,2,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,3,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=_,e.setRenderTarget(i,5,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(f,d,p),e.xr.enabled=x,i.texture.needsPMREMUpdate=!0}}class Sf extends Yt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}class Mf extends uf{constructor(e=10,t=10,i=4473924,s=8947848){i=new Ie(i),s=new Ie(s);const r=t/2,a=e/t,o=e/2,l=[],c=[];for(let d=0,p=0,x=-o;d<=t;d++,x+=a){l.push(-o,0,x,o,0,x),l.push(x,0,-o,x,0,o);const _=d===r?i:s;_.toArray(c,p),p+=3,_.toArray(c,p),p+=3,_.toArray(c,p),p+=3,_.toArray(c,p),p+=3}const u=new Zt;u.setAttribute("position",new yt(l,3)),u.setAttribute("color",new yt(c,3));const f=new Uu({vertexColors:!0,toneMapped:!1});super(u,f),this.type="GridHelper"}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}}function kc(n,e,t,i){const s=yf(i);switch(t){case yu:return n*e;case Po:return n*e/s.components*s.byteLength;case Do:return n*e/s.components*s.byteLength;case ci:return n*e*2/s.components*s.byteLength;case Io:return n*e*2/s.components*s.byteLength;case bu:return n*e*3/s.components*s.byteLength;case mn:return n*e*4/s.components*s.byteLength;case No:return n*e*4/s.components*s.byteLength;case rr:case ar:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case or:case cr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case La:case Da:return Math.max(n,16)*Math.max(e,8)/4;case Ca:case Pa:return Math.max(n,8)*Math.max(e,8)/2;case Ia:case Na:case Fa:case Oa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Ua:case pr:case Ba:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case za:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case ka:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Ga:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Ha:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Va:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Wa:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Xa:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case $a:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case qa:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Ya:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Ka:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Za:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case Ja:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Qa:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case ja:case eo:case to:return Math.ceil(n/4)*Math.ceil(e/4)*16;case no:case io:return Math.ceil(n/4)*Math.ceil(e/4)*8;case mr:case so:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function yf(n){switch(n){case Kt:case _u:return{byteLength:1,components:1};case ds:case vu:case vn:return{byteLength:2,components:1};case Co:case Lo:return{byteLength:2,components:4};case _n:case Ro:case an:return{byteLength:4,components:1};case Su:case Mu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ao}}));typeof window<"u"&&(window.__THREE__?Ue("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ao);function Xu(){let n=null,e=!1,t=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function bf(n){const e=new WeakMap;function t(o,l){const c=o.array,u=o.usage,f=c.byteLength,d=n.createBuffer();n.bindBuffer(l,d),n.bufferData(l,c,u),o.onUploadCallback();let p;if(c instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=n.SHORT;else if(c instanceof Uint32Array)p=n.UNSIGNED_INT;else if(c instanceof Int32Array)p=n.INT;else if(c instanceof Int8Array)p=n.BYTE;else if(c instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:f}}function i(o,l,c){const u=l.array,f=l.updateRanges;if(n.bindBuffer(c,o),f.length===0)n.bufferSubData(c,0,u);else{f.sort((p,x)=>p.start-x.start);let d=0;for(let p=1;p<f.length;p++){const x=f[d],_=f[p];_.start<=x.start+x.count+1?x.count=Math.max(x.count,_.start+_.count-x.start):(++d,f[d]=_)}f.length=d+1;for(let p=0,x=f.length;p<x;p++){const _=f[p];n.bufferSubData(c,_.start*u.BYTES_PER_ELEMENT,u,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const u=e.get(o);(!u||u.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var Ef=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,wf=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Tf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Af=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Rf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Cf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Lf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Pf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Df=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,If=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Nf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Uf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Ff=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Of=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Bf=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,zf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,kf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Gf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Hf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Vf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Wf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Xf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,$f=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,qf=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Yf=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Kf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Zf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Jf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Qf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,jf="gl_FragColor = linearToOutputTexel( gl_FragColor );",ep=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,tp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,np=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,ip=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,sp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,rp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,ap=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,op=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,cp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,lp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,up=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,dp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,hp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,fp=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,pp=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,mp=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,gp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,xp=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,_p=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,vp=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Sp=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Mp=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,yp=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,bp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Ep=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,wp=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Tp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ap=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Rp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Cp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Lp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Pp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Dp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Ip=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Np=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Up=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Fp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Op=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Bp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,zp=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,kp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Gp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Hp=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Vp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Wp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Xp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,$p=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,qp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Yp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Kp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Zp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Jp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Qp=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,jp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,em=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,tm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,nm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,im=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,sm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,rm=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,am=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,om=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,cm=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,lm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,um=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,dm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,hm=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,fm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,pm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,mm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,gm=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,xm=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,_m=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,vm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Sm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Mm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,ym=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const bm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Em=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,wm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Tm=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Am=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Rm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Cm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Lm=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Pm=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Dm=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Im=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Nm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Um=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Fm=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Om=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Bm=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zm=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,km=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Gm=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Hm=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Vm=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Wm=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Xm=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,$m=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qm=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Ym=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Km=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Zm=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Jm=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Qm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,jm=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,eg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,tg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ng=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,We={alphahash_fragment:Ef,alphahash_pars_fragment:wf,alphamap_fragment:Tf,alphamap_pars_fragment:Af,alphatest_fragment:Rf,alphatest_pars_fragment:Cf,aomap_fragment:Lf,aomap_pars_fragment:Pf,batching_pars_vertex:Df,batching_vertex:If,begin_vertex:Nf,beginnormal_vertex:Uf,bsdfs:Ff,iridescence_fragment:Of,bumpmap_pars_fragment:Bf,clipping_planes_fragment:zf,clipping_planes_pars_fragment:kf,clipping_planes_pars_vertex:Gf,clipping_planes_vertex:Hf,color_fragment:Vf,color_pars_fragment:Wf,color_pars_vertex:Xf,color_vertex:$f,common:qf,defaultnormal_vertex:Yf,displacementmap_pars_vertex:Kf,displacementmap_vertex:Zf,emissivemap_fragment:Jf,emissivemap_pars_fragment:Qf,colorspace_fragment:jf,colorspace_pars_fragment:ep,envmap_fragment:tp,envmap_common_pars_fragment:np,envmap_pars_fragment:ip,envmap_pars_vertex:sp,envmap_physical_pars_fragment:mp,envmap_vertex:rp,fog_vertex:ap,fog_pars_vertex:op,fog_fragment:cp,fog_pars_fragment:lp,gradientmap_pars_fragment:up,lightmap_pars_fragment:dp,lights_lambert_fragment:hp,lights_lambert_pars_fragment:fp,lights_pars_begin:pp,lights_toon_fragment:gp,lights_toon_pars_fragment:xp,lights_phong_fragment:_p,lights_phong_pars_fragment:vp,lights_physical_fragment:Sp,lights_physical_pars_fragment:Mp,lights_fragment_begin:yp,lights_fragment_maps:bp,lights_fragment_end:Ep,lightprobes_pars_fragment:wp,logdepthbuf_fragment:Tp,logdepthbuf_pars_fragment:Ap,logdepthbuf_pars_vertex:Rp,logdepthbuf_vertex:Cp,map_fragment:Lp,map_pars_fragment:Pp,map_particle_fragment:Dp,map_particle_pars_fragment:Ip,metalnessmap_fragment:Np,metalnessmap_pars_fragment:Up,morphinstance_vertex:Fp,morphcolor_vertex:Op,morphnormal_vertex:Bp,morphtarget_pars_vertex:zp,morphtarget_vertex:kp,normal_fragment_begin:Gp,normal_fragment_maps:Hp,normal_pars_fragment:Vp,normal_pars_vertex:Wp,normal_vertex:Xp,normalmap_pars_fragment:$p,clearcoat_normal_fragment_begin:qp,clearcoat_normal_fragment_maps:Yp,clearcoat_pars_fragment:Kp,iridescence_pars_fragment:Zp,opaque_fragment:Jp,packing:Qp,premultiplied_alpha_fragment:jp,project_vertex:em,dithering_fragment:tm,dithering_pars_fragment:nm,roughnessmap_fragment:im,roughnessmap_pars_fragment:sm,shadowmap_pars_fragment:rm,shadowmap_pars_vertex:am,shadowmap_vertex:om,shadowmask_pars_fragment:cm,skinbase_vertex:lm,skinning_pars_vertex:um,skinning_vertex:dm,skinnormal_vertex:hm,specularmap_fragment:fm,specularmap_pars_fragment:pm,tonemapping_fragment:mm,tonemapping_pars_fragment:gm,transmission_fragment:xm,transmission_pars_fragment:_m,uv_pars_fragment:vm,uv_pars_vertex:Sm,uv_vertex:Mm,worldpos_vertex:ym,background_vert:bm,background_frag:Em,backgroundCube_vert:wm,backgroundCube_frag:Tm,cube_vert:Am,cube_frag:Rm,depth_vert:Cm,depth_frag:Lm,distance_vert:Pm,distance_frag:Dm,equirect_vert:Im,equirect_frag:Nm,linedashed_vert:Um,linedashed_frag:Fm,meshbasic_vert:Om,meshbasic_frag:Bm,meshlambert_vert:zm,meshlambert_frag:km,meshmatcap_vert:Gm,meshmatcap_frag:Hm,meshnormal_vert:Vm,meshnormal_frag:Wm,meshphong_vert:Xm,meshphong_frag:$m,meshphysical_vert:qm,meshphysical_frag:Ym,meshtoon_vert:Km,meshtoon_frag:Zm,points_vert:Jm,points_frag:Qm,shadow_vert:jm,shadow_frag:eg,sprite_vert:tg,sprite_frag:ng},_e={common:{diffuse:{value:new Ie(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Oe}},envmap:{envMap:{value:null},envMapRotation:{value:new Oe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Oe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Oe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Oe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Oe},normalScale:{value:new Ke(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Oe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Oe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Oe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Oe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ie(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Ie(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0},uvTransform:{value:new Oe}},sprite:{diffuse:{value:new Ie(16777215)},opacity:{value:1},center:{value:new Ke(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}}},pn={basic:{uniforms:zt([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.fog]),vertexShader:We.meshbasic_vert,fragmentShader:We.meshbasic_frag},lambert:{uniforms:zt([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,_e.lights,{emissive:{value:new Ie(0)},envMapIntensity:{value:1}}]),vertexShader:We.meshlambert_vert,fragmentShader:We.meshlambert_frag},phong:{uniforms:zt([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,_e.lights,{emissive:{value:new Ie(0)},specular:{value:new Ie(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:We.meshphong_vert,fragmentShader:We.meshphong_frag},standard:{uniforms:zt([_e.common,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.roughnessmap,_e.metalnessmap,_e.fog,_e.lights,{emissive:{value:new Ie(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:We.meshphysical_vert,fragmentShader:We.meshphysical_frag},toon:{uniforms:zt([_e.common,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.gradientmap,_e.fog,_e.lights,{emissive:{value:new Ie(0)}}]),vertexShader:We.meshtoon_vert,fragmentShader:We.meshtoon_frag},matcap:{uniforms:zt([_e.common,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,{matcap:{value:null}}]),vertexShader:We.meshmatcap_vert,fragmentShader:We.meshmatcap_frag},points:{uniforms:zt([_e.points,_e.fog]),vertexShader:We.points_vert,fragmentShader:We.points_frag},dashed:{uniforms:zt([_e.common,_e.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:We.linedashed_vert,fragmentShader:We.linedashed_frag},depth:{uniforms:zt([_e.common,_e.displacementmap]),vertexShader:We.depth_vert,fragmentShader:We.depth_frag},normal:{uniforms:zt([_e.common,_e.bumpmap,_e.normalmap,_e.displacementmap,{opacity:{value:1}}]),vertexShader:We.meshnormal_vert,fragmentShader:We.meshnormal_frag},sprite:{uniforms:zt([_e.sprite,_e.fog]),vertexShader:We.sprite_vert,fragmentShader:We.sprite_frag},background:{uniforms:{uvTransform:{value:new Oe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:We.background_vert,fragmentShader:We.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Oe}},vertexShader:We.backgroundCube_vert,fragmentShader:We.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:We.cube_vert,fragmentShader:We.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:We.equirect_vert,fragmentShader:We.equirect_frag},distance:{uniforms:zt([_e.common,_e.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:We.distance_vert,fragmentShader:We.distance_frag},shadow:{uniforms:zt([_e.lights,_e.fog,{color:{value:new Ie(0)},opacity:{value:1}}]),vertexShader:We.shadow_vert,fragmentShader:We.shadow_frag}};pn.physical={uniforms:zt([pn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Oe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Oe},clearcoatNormalScale:{value:new Ke(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Oe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Oe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Oe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Oe},sheen:{value:0},sheenColor:{value:new Ie(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Oe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Oe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Oe},transmissionSamplerSize:{value:new Ke},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Oe},attenuationDistance:{value:0},attenuationColor:{value:new Ie(0)},specularColor:{value:new Ie(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Oe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Oe},anisotropyVector:{value:new Ke},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Oe}}]),vertexShader:We.meshphysical_vert,fragmentShader:We.meshphysical_frag};const $s={r:0,b:0,g:0},ig=new lt,$u=new Oe;$u.set(-1,0,0,0,1,0,0,0,1);function sg(n,e,t,i,s,r){const a=new Ie(0);let o=s===!0?0:1,l,c,u=null,f=0,d=null;function p(v){let T=v.isScene===!0?v.background:null;if(T&&T.isTexture){const S=v.backgroundBlurriness>0;T=e.get(T,S)}return T}function x(v){let T=!1;const S=p(v);S===null?g(a,o):S&&S.isColor&&(g(S,1),T=!0);const A=n.xr.getEnvironmentBlendMode();A==="additive"?t.buffers.color.setClear(0,0,0,1,r):A==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||T)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function _(v,T){const S=p(T);S&&S.isCubeTexture?(c===void 0&&(c=new Mt(new Sn(1,1,1),new li({name:"BackgroundCubeMaterial",uniforms:Bi(pn.backgroundCube.uniforms),vertexShader:pn.backgroundCube.vertexShader,fragmentShader:pn.backgroundCube.fragmentShader,side:Wt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(A,y,m){this.matrixWorld.copyPosition(m.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=S,c.material.uniforms.backgroundBlurriness.value=T.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(ig.makeRotationFromEuler(T.backgroundRotation)).transpose(),S.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply($u),c.material.toneMapped=Ze.getTransfer(S.colorSpace)!==ot,(u!==S||f!==S.version||d!==n.toneMapping)&&(c.material.needsUpdate=!0,u=S,f=S.version,d=n.toneMapping),c.layers.enableAll(),v.unshift(c,c.geometry,c.material,0,0,null)):S&&S.isTexture&&(l===void 0&&(l=new Mt(new _s(2,2),new li({name:"BackgroundMaterial",uniforms:Bi(pn.background.uniforms),vertexShader:pn.background.vertexShader,fragmentShader:pn.background.fragmentShader,side:oi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=S,l.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,l.material.toneMapped=Ze.getTransfer(S.colorSpace)!==ot,S.matrixAutoUpdate===!0&&S.updateMatrix(),l.material.uniforms.uvTransform.value.copy(S.matrix),(u!==S||f!==S.version||d!==n.toneMapping)&&(l.material.needsUpdate=!0,u=S,f=S.version,d=n.toneMapping),l.layers.enableAll(),v.unshift(l,l.geometry,l.material,0,0,null))}function g(v,T){v.getRGB($s,zu(n)),t.buffers.color.setClear($s.r,$s.g,$s.b,T,r)}function h(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(v,T=1){a.set(v),o=T,g(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(v){o=v,g(a,o)},render:x,addToRenderList:_,dispose:h}}function rg(n,e){const t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=d(null);let r=s,a=!1;function o(L,P,B,D,F){let H=!1;const k=f(L,D,B,P);r!==k&&(r=k,c(r.object)),H=p(L,D,B,F),H&&x(L,D,B,F),F!==null&&e.update(F,n.ELEMENT_ARRAY_BUFFER),(H||a)&&(a=!1,S(L,P,B,D),F!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(F).buffer))}function l(){return n.createVertexArray()}function c(L){return n.bindVertexArray(L)}function u(L){return n.deleteVertexArray(L)}function f(L,P,B,D){const F=D.wireframe===!0;let H=i[P.id];H===void 0&&(H={},i[P.id]=H);const k=L.isInstancedMesh===!0?L.id:0;let Y=H[k];Y===void 0&&(Y={},H[k]=Y);let N=Y[B.id];N===void 0&&(N={},Y[B.id]=N);let q=N[F];return q===void 0&&(q=d(l()),N[F]=q),q}function d(L){const P=[],B=[],D=[];for(let F=0;F<t;F++)P[F]=0,B[F]=0,D[F]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:B,attributeDivisors:D,object:L,attributes:{},index:null}}function p(L,P,B,D){const F=r.attributes,H=P.attributes;let k=0;const Y=B.getAttributes();for(const N in Y)if(Y[N].location>=0){const j=F[N];let ce=H[N];if(ce===void 0&&(N==="instanceMatrix"&&L.instanceMatrix&&(ce=L.instanceMatrix),N==="instanceColor"&&L.instanceColor&&(ce=L.instanceColor)),j===void 0||j.attribute!==ce||ce&&j.data!==ce.data)return!0;k++}return r.attributesNum!==k||r.index!==D}function x(L,P,B,D){const F={},H=P.attributes;let k=0;const Y=B.getAttributes();for(const N in Y)if(Y[N].location>=0){let j=H[N];j===void 0&&(N==="instanceMatrix"&&L.instanceMatrix&&(j=L.instanceMatrix),N==="instanceColor"&&L.instanceColor&&(j=L.instanceColor));const ce={};ce.attribute=j,j&&j.data&&(ce.data=j.data),F[N]=ce,k++}r.attributes=F,r.attributesNum=k,r.index=D}function _(){const L=r.newAttributes;for(let P=0,B=L.length;P<B;P++)L[P]=0}function g(L){h(L,0)}function h(L,P){const B=r.newAttributes,D=r.enabledAttributes,F=r.attributeDivisors;B[L]=1,D[L]===0&&(n.enableVertexAttribArray(L),D[L]=1),F[L]!==P&&(n.vertexAttribDivisor(L,P),F[L]=P)}function v(){const L=r.newAttributes,P=r.enabledAttributes;for(let B=0,D=P.length;B<D;B++)P[B]!==L[B]&&(n.disableVertexAttribArray(B),P[B]=0)}function T(L,P,B,D,F,H,k){k===!0?n.vertexAttribIPointer(L,P,B,F,H):n.vertexAttribPointer(L,P,B,D,F,H)}function S(L,P,B,D){_();const F=D.attributes,H=B.getAttributes(),k=P.defaultAttributeValues;for(const Y in H){const N=H[Y];if(N.location>=0){let q=F[Y];if(q===void 0&&(Y==="instanceMatrix"&&L.instanceMatrix&&(q=L.instanceMatrix),Y==="instanceColor"&&L.instanceColor&&(q=L.instanceColor)),q!==void 0){const j=q.normalized,ce=q.itemSize,Ee=e.get(q);if(Ee===void 0)continue;const K=Ee.buffer,ae=Ee.type,pe=Ee.bytesPerElement,he=ae===n.INT||ae===n.UNSIGNED_INT||q.gpuType===Ro;if(q.isInterleavedBufferAttribute){const ne=q.data,ye=ne.isInterleavedBuffer===!0?ne.stride:ne.itemSize,Xe=q.offset;if(ne.isInstancedInterleavedBuffer||ne.isInstancedBufferAttribute){for(let Me=0;Me<N.locationSize;Me++)h(N.location+Me,ne.meshPerAttribute);L.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=ne.meshPerAttribute*ne.count)}else for(let Me=0;Me<N.locationSize;Me++)g(N.location+Me);n.bindBuffer(n.ARRAY_BUFFER,K);for(let Me=0;Me<N.locationSize;Me++)T(N.location+Me,ce/N.locationSize,ae,j,ye*pe,(Xe+ce/N.locationSize*Me)*pe,he)}else{if(q.isInstancedBufferAttribute){for(let ne=0;ne<N.locationSize;ne++)h(N.location+ne,q.meshPerAttribute);L.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=q.meshPerAttribute*q.count)}else for(let ne=0;ne<N.locationSize;ne++)g(N.location+ne);n.bindBuffer(n.ARRAY_BUFFER,K);for(let ne=0;ne<N.locationSize;ne++)T(N.location+ne,ce/N.locationSize,ae,j,ce*pe,ce/N.locationSize*ne*pe,he)}}else if(k!==void 0){const j=k[Y];if(j!==void 0)switch(j.length){case 2:n.vertexAttrib2fv(N.location,j);break;case 3:n.vertexAttrib3fv(N.location,j);break;case 4:n.vertexAttrib4fv(N.location,j);break;default:n.vertexAttrib1fv(N.location,j)}}}}v()}function A(){R();for(const L in i){const P=i[L];for(const B in P){const D=P[B];for(const F in D){const H=D[F];for(const k in H)u(H[k].object),delete H[k];delete D[F]}}delete i[L]}}function y(L){if(i[L.id]===void 0)return;const P=i[L.id];for(const B in P){const D=P[B];for(const F in D){const H=D[F];for(const k in H)u(H[k].object),delete H[k];delete D[F]}}delete i[L.id]}function m(L){for(const P in i){const B=i[P];for(const D in B){const F=B[D];if(F[L.id]===void 0)continue;const H=F[L.id];for(const k in H)u(H[k].object),delete H[k];delete F[L.id]}}}function M(L){for(const P in i){const B=i[P],D=L.isInstancedMesh===!0?L.id:0,F=B[D];if(F!==void 0){for(const H in F){const k=F[H];for(const Y in k)u(k[Y].object),delete k[Y];delete F[H]}delete B[D],Object.keys(B).length===0&&delete i[P]}}}function R(){w(),a=!0,r!==s&&(r=s,c(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:R,resetDefaultState:w,dispose:A,releaseStatesOfGeometry:y,releaseStatesOfObject:M,releaseStatesOfProgram:m,initAttributes:_,enableAttribute:g,disableUnusedAttributes:v}}function ag(n,e,t){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function a(l,c,u){u!==0&&(n.drawArraysInstanced(i,l,c,u),t.update(c,i,u))}function o(l,c,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,u);let d=0;for(let p=0;p<u;p++)d+=c[p];t.update(d,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function og(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const m=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(m.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(m){return!(m!==mn&&i.convert(m)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(m){const M=m===vn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(m!==Kt&&m!==an&&!M&&i.convert(m)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(m){if(m==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";m="mediump"}return m==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const u=l(c);u!==c&&(Ue("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);const f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&f===!1;t.reversedDepthBuffer===!0&&f===!1&&Ue("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&f===!0&&Ue("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),h=n.getParameter(n.MAX_VERTEX_ATTRIBS),v=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),T=n.getParameter(n.MAX_VARYING_VECTORS),S=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),A=n.getParameter(n.MAX_SAMPLES),y=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:x,maxTextureSize:_,maxCubemapSize:g,maxAttributes:h,maxVertexUniforms:v,maxVaryings:T,maxFragmentUniforms:S,maxSamples:A,samples:y}}function cg(n){const e=this;let t=null,i=0,s=!1,r=!1;const a=new Hn,o=new Oe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,d){const p=f.length!==0||d||i!==0||s;return s=d,i=f.length,p},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,d){t=u(f,d,0)},this.setState=function(f,d,p){const x=f.clippingPlanes,_=f.clipIntersection,g=f.clipShadows,h=n.get(f);if(!s||x===null||x.length===0||r&&!g)r?u(null):c();else{const v=r?0:i,T=v*4;let S=h.clippingState||null;l.value=S,S=u(x,d,T,p);for(let A=0;A!==T;++A)S[A]=t[A];h.clippingState=S,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function u(f,d,p,x){const _=f!==null?f.length:0;let g=null;if(_!==0){if(g=l.value,x!==!0||g===null){const h=p+_*4,v=d.matrixWorldInverse;o.getNormalMatrix(v),(g===null||g.length<h)&&(g=new Float32Array(h));for(let T=0,S=p;T!==_;++T,S+=4)a.copy(f[T]).applyMatrix4(v,o),a.normal.toArray(g,S),g[S+3]=a.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,g}}class Vo extends gn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Fu(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Sn(5,5,5),r=new li({name:"CubemapFromEquirect",uniforms:Bi(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Wt,blending:Ii});r.uniforms.tEquirect.value=t;const a=new Mt(s,r),o=t.minFilter;return t.minFilter===Wn&&(t.minFilter=Ht),new oo(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}}const Gc=256,lg=3,ug=20,qu=256,Yu=16,dg=3,hg=new z,fg=new Ie;class Mr{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new oo(1,10,null),this._boxMesh=new Mt(new Sn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){const{size:a=256,position:o=hg}=r,l=this._renderer;this._setSize(a);const c=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);const f=l.autoClear,d=l.autoClearColor,p=l.autoClearDepth,x=l.autoClearStencil,_=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,_===null&&(e.background=l.getClearColor(fg));const g=new oo(i,s,u);return g.position.copy(o),g.update(l,e),l.autoClear=f,l.autoClearColor=d,l.autoClearDepth=p,l.autoClearStencil=x,e.background=_,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Wc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Vc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Gc,Uh(e))}_fromTexture(e,t){e.mapping===Ui||e.mapping===us?this._setSize(e.image.length===0?Gc:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const i=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(i),i}_allocateTarget(){const e=this._cubeSize,t=Hc(e,!1,!1),i=Math.log2(e)-lg;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Hc(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,i){const s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;const a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Ui||e.mapping===us?(this._cubemapMaterial===null&&(this._cubemapMaterial=Wc()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Vc()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=pg(),this._integrationMaterial=mg());const t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Yu);for(let a=0;a<=i;a++){const o=Mr.lodToRoughness(a,i);if(a>i-dg)r.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{const l=o>0?Math.log2(t)+.5*Math.log2(6/(qu*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=gg());const i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,i),s.envMap.value=e.texture,this._renderCube(r,0,i)}}function Hc(n,e,t){return new Vo(n,{minFilter:Wn,generateMipmaps:e,type:vn,colorSpace:gr,depthBuffer:t})}function vs(n,e,t){return new li({name:n,uniforms:e,vertexShader:We.cube_vert,fragmentShader:t,side:Wt,blending:Ii,depthTest:!1,depthWrite:!1})}function pg(){return vs("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${qu}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function mg(){return vs("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Yu}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function gg(){return vs("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${ug}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Vc(){return vs("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Wc(){return vs("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function xg(n){let e=new WeakMap,t=new WeakMap,i=null;function s(d,p=!1){return d==null?null:p?a(d):r(d)}function r(d){if(d&&d.isTexture){const p=d.mapping;if(p===Pr||p===Dr)if(e.has(d)){const x=e.get(d).texture;return o(x,d.mapping)}else{const x=d.image;if(x&&x.height>0){const _=new Vo(x.height);return _.fromEquirectangularTexture(n,d),e.set(d,_),d.addEventListener("dispose",c),o(_.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){const p=d.mapping,x=p===Pr||p===Dr,_=p===Ui||p===us;if(x||_){let g=t.get(d);const h=g!==void 0?g.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==h)return i===null&&(i=new Mr(n)),g=x?i.fromEquirectangular(d,g):i.fromCubemap(d,g),g.texture.pmremVersion=d.pmremVersion,t.set(d,g),g.texture;if(g!==void 0)return g.texture;{const v=d.image;return x&&v&&v.height>0||_&&v&&l(v)?(i===null&&(i=new Mr(n)),g=x?i.fromEquirectangular(d):i.fromCubemap(d),g.texture.pmremVersion=d.pmremVersion,t.set(d,g),d.addEventListener("dispose",u),g.texture):null}}}return d}function o(d,p){return p===Pr?d.mapping=Ui:p===Dr&&(d.mapping=us),d}function l(d){let p=0;const x=6;for(let _=0;_<x;_++)d[_]!==void 0&&p++;return p===x}function c(d){const p=d.target;p.removeEventListener("dispose",c);const x=e.get(p);x!==void 0&&(e.delete(p),x.dispose())}function u(d){const p=d.target;p.removeEventListener("dispose",u);const x=t.get(p);x!==void 0&&(t.delete(p),x.dispose())}function f(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:f}}function _g(n){const e={};function t(i){if(e[i]!==void 0)return e[i];const s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const s=t(i);return s===null&&lr("WebGLRenderer: "+i+" extension not supported."),s}}}function vg(n,e,t,i){const s={},r=new WeakMap,a=new FinalizationRegistry(x=>delete s[x]);function o(x){l(x.target)}function l(x){x.index!==null&&e.remove(x.index);for(const g in x.attributes)e.remove(x.attributes[g]);x.removeEventListener("dispose",o),delete s[x.id],a.unregister(x);const _=r.get(x);_&&(e.remove(_),r.delete(x)),i.releaseStatesOfGeometry(x),x.isInstancedBufferGeometry===!0&&delete x._maxInstanceCount,t.memory.geometries--}function c(x,_){return s[_.id]!==void 0||(_.addEventListener("dispose",o),s[_.id]=new WeakRef(_),a.register(_,_.id,_),t.memory.geometries++),_}function u(x){const _=x.attributes;for(const g in _)e.update(_[g],n.ARRAY_BUFFER)}function f(x){const _=x.index,g=x.attributes.position;let h=0;if(g===void 0)return;const v=_!==null?_.array.length:g.array.length/3-1,T=g.count>=65535?Du:Pu,S=new T(Math.ceil(v/3)*6,1),A=S.array;if(_!==null){const m=_.array;h=_.version;for(let M=0,R=0;M<v;M+=3){const w=m[M+0],L=m[M+1],P=m[M+2];A[R++]=w,A[R++]=L,A[R++]=L,A[R++]=P,A[R++]=P,A[R++]=w}}else{h=g.version;for(let m=0,M=0;m<v;m+=3){const R=m+0,w=m+1,L=m+2;A[M++]=R,A[M++]=w,A[M++]=w,A[M++]=L,A[M++]=L,A[M++]=R}}S.version=h;const y=r.get(x);y&&e.remove(y),r.set(x,S)}function d(x){const _=r.get(x);if(_){const g=x.index;g!==null&&_.version<g.version&&f(x)}else f(x);return r.get(x)}function p(){for(const x in s){const _=s[x].deref();_!==void 0&&l(_)}}return{get:c,update:u,getWireframeAttribute:d,dispose:p}}function Sg(n,e,t){let i;function s(f){i=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,d){n.drawElements(i,d,r,f*a),t.update(d,i,1)}function c(f,d,p){p!==0&&(n.drawElementsInstanced(i,d,r,f*a,p),t.update(d,i,p))}function u(f,d,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,f,0,p);let _=0;for(let g=0;g<p;g++)_+=d[g];t.update(_,i,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function Mg(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:nt("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function yg(n,e,t){const i=new WeakMap,s=new _t;function r(a,o,l){const c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=u!==void 0?u.length:0;let d=i.get(o);if(d===void 0||d.count!==f){let w=function(){M.dispose(),i.delete(o),o.removeEventListener("dispose",w)};var p=w;d!==void 0&&d.texture.dispose();const x=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,h=o.morphAttributes.position||[],v=o.morphAttributes.normal||[],T=o.morphAttributes.color||[];let S=0;x===!0&&(S=1),_===!0&&(S=2),g===!0&&(S=3);let A=o.attributes.position.count*S,y=1;A>e.maxTextureSize&&(y=Math.ceil(A/e.maxTextureSize),A=e.maxTextureSize);const m=new Float32Array(A*y*4*f),M=new Ru(m,A,y,f);M.type=an,M.needsUpdate=!0;const R=S*4;for(let L=0;L<f;L++){const P=h[L],B=v[L],D=T[L],F=A*y*4*L;for(let H=0;H<P.count;H++){const k=H*R;x===!0&&(s.fromBufferAttribute(P,H),m[F+k+0]=s.x,m[F+k+1]=s.y,m[F+k+2]=s.z,m[F+k+3]=0),_===!0&&(s.fromBufferAttribute(B,H),m[F+k+4]=s.x,m[F+k+5]=s.y,m[F+k+6]=s.z,m[F+k+7]=0),g===!0&&(s.fromBufferAttribute(D,H),m[F+k+8]=s.x,m[F+k+9]=s.y,m[F+k+10]=s.z,m[F+k+11]=D.itemSize===4?s.w:1)}}d={count:f,texture:M,size:new Ke(A,y)},i.set(o,d),o.addEventListener("dispose",w)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let x=0;for(let g=0;g<c.length;g++)x+=c[g];const _=o.morphTargetsRelative?1:1-x;l.getUniforms().setValue(n,"morphTargetBaseInfluence",_),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",d.size)}return{update:r}}function bg(n,e,t,i,s){let r=new WeakMap;function a(c){const u=s.render.frame,f=c.geometry,d=e.get(c,f);if(r.get(d)!==u&&(e.update(d),r.set(d,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==u&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,u))),c.isSkinnedMesh){const p=c.skeleton;r.get(p)!==u&&(p.update(),r.set(p,u))}return d}function o(){r=new WeakMap}function l(c){const u=c.target;u.removeEventListener("dispose",l),i.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:a,dispose:o}}const Eg={[uu]:"LINEAR_TONE_MAPPING",[du]:"REINHARD_TONE_MAPPING",[hu]:"CINEON_TONE_MAPPING",[fu]:"ACES_FILMIC_TONE_MAPPING",[mu]:"AGX_TONE_MAPPING",[gu]:"NEUTRAL_TONE_MAPPING",[pu]:"CUSTOM_TONE_MAPPING"};function wg(n,e,t,i,s,r){const a=new gn(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const u=new Zt;u.setAttribute("position",new yt([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new yt([0,2,0,0,2,0],2));const f=new mf({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new Mt(u,f),p=new Vu(-1,1,1,-1,0,1);let x=null,_=null,g=!1,h,v=null,T=[],S=!1;this.setSize=function(A,y){a.setSize(A,y),o!==null&&o.setSize(A,y),l!==null&&l.setSize(A,y);for(let m=0;m<T.length;m++){const M=T[m];M.setSize&&M.setSize(A,y)}},this.setEffects=function(A){T=A,S=T.length>0&&T[0].isRenderPass===!0;const y=a.width,m=a.height;T.length>0&&o===null&&(o=new gn(y,m,{type:vn,depthBuffer:!1,stencilBuffer:!1}),l=new gn(y,m,{type:vn,depthBuffer:!1,stencilBuffer:!1}));const M=s===!0&&T.some(R=>R.needsDepthTexture===!0);M!==(a.depthTexture!==null)&&(M===!0&&c===null&&(c=new Oi(y,m),r===!0&&(c.format=Xn,c.type=Fi)),a.dispose(),a.depthTexture=M?c:null,a.resolveDepthBuffer=M,a.storeMultisampledDepthBuffer=M);for(let R=0;R<T.length;R++){const w=T[R];w.setSize&&w.setSize(y,m),M&&w.needsDepthTexture===!0&&w.setDepthTexture&&w.setDepthTexture(c)}},this.begin=function(A,y){if(g||A.toneMapping===In&&T.length===0)return!1;if(v=y,y!==null){const m=y.width,M=y.height;(a.width!==m||a.height!==M)&&this.setSize(m,M)}return S===!1&&A.setRenderTarget(a),h=A.toneMapping,A.toneMapping=In,!0},this.hasRenderPass=function(){return S},this.end=function(A,y){A.toneMapping=h,g=!0;let m=a,M=o;for(let R=0;R<T.length;R++){const w=T[R];w.enabled!==!1&&(w.render(A,M,m,y),w.needsSwap!==!1&&(m=M,M=M===o?l:o))}if(x!==A.outputColorSpace||_!==A.toneMapping){x=A.outputColorSpace,_=A.toneMapping,f.defines={},Ze.getTransfer(x)===ot&&(f.defines.SRGB_TRANSFER="");const R=Eg[_];R&&(f.defines[R]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=m.texture,A.setRenderTarget(v),A.render(d,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),u.dispose(),f.dispose()}}const Ku=new kt,Zu=new Oi(1,1),Ju=new Ou(1),Qu=new Ru,ju=new Vh,ed=new Fu,Xc=[],$c=[],qc=new Float32Array(16),Yc=new Float32Array(9),Kc=new Float32Array(4);function Vi(n,e,t){const i=n[0];if(i<=0||i>0)return n;const s=e*t;let r=Xc[s];if(r===void 0&&(r=new Float32Array(s),Xc[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function bt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Et(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Ar(n,e){let t=$c[e];t===void 0&&(t=new Int32Array(e),$c[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Tg(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function Ag(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(bt(t,e))return;n.uniform2fv(this.addr,e),Et(t,e)}}function Rg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(bt(t,e))return;n.uniform3fv(this.addr,e),Et(t,e)}}function Cg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(bt(t,e))return;n.uniform4fv(this.addr,e),Et(t,e)}}function Lg(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(bt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Et(t,e)}else{if(bt(t,i))return;Kc.set(i),n.uniformMatrix2fv(this.addr,!1,Kc),Et(t,i)}}function Pg(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(bt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Et(t,e)}else{if(bt(t,i))return;Yc.set(i),n.uniformMatrix3fv(this.addr,!1,Yc),Et(t,i)}}function Dg(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(bt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Et(t,e)}else{if(bt(t,i))return;qc.set(i),n.uniformMatrix4fv(this.addr,!1,qc),Et(t,i)}}function Ig(n,e){const t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function Ng(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(bt(t,e))return;n.uniform2iv(this.addr,e),Et(t,e)}}function Ug(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(bt(t,e))return;n.uniform3iv(this.addr,e),Et(t,e)}}function Fg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(bt(t,e))return;n.uniform4iv(this.addr,e),Et(t,e)}}function Og(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function Bg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(bt(t,e))return;n.uniform2uiv(this.addr,e),Et(t,e)}}function zg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(bt(t,e))return;n.uniform3uiv(this.addr,e),Et(t,e)}}function kg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(bt(t,e))return;n.uniform4uiv(this.addr,e),Et(t,e)}}function Rr(n){return n.version===0&&(n.compareFunction=Tu,n.needsUpdate=!0),n}function Gg(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=Rr(Zu):r=Ku,t.setTexture2D(e||r,s)}function Hg(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||ju,s)}function Vg(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=Rr(Ju):r=ed,t.setTextureCube(e||r,s)}function Wg(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||Qu,s)}function Xg(n){switch(n){case 5126:return Tg;case 35664:return Ag;case 35665:return Rg;case 35666:return Cg;case 35674:return Lg;case 35675:return Pg;case 35676:return Dg;case 5124:case 35670:return Ig;case 35667:case 35671:return Ng;case 35668:case 35672:return Ug;case 35669:case 35673:return Fg;case 5125:return Og;case 36294:return Bg;case 36295:return zg;case 36296:return kg;case 35678:case 36198:case 36298:case 36306:case 35682:return Gg;case 35679:case 36299:case 36307:return Hg;case 35680:case 36300:case 36308:case 36293:return Vg;case 36289:case 36303:case 36311:case 36292:return Wg}}function $g(n,e){n.uniform1fv(this.addr,e)}function qg(n,e){const t=Vi(e,this.size,2);n.uniform2fv(this.addr,t)}function Yg(n,e){const t=Vi(e,this.size,3);n.uniform3fv(this.addr,t)}function Kg(n,e){const t=Vi(e,this.size,4);n.uniform4fv(this.addr,t)}function Zg(n,e){const t=Vi(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function Jg(n,e){const t=Vi(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function Qg(n,e){const t=Vi(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function jg(n,e){n.uniform1iv(this.addr,e)}function e0(n,e){n.uniform2iv(this.addr,e)}function t0(n,e){n.uniform3iv(this.addr,e)}function n0(n,e){n.uniform4iv(this.addr,e)}function i0(n,e){n.uniform1uiv(this.addr,e)}function s0(n,e){n.uniform2uiv(this.addr,e)}function r0(n,e){n.uniform3uiv(this.addr,e)}function a0(n,e){n.uniform4uiv(this.addr,e)}function o0(n,e,t){const i=this.cache,s=e.length,r=Ar(t,s);bt(i,r)||(n.uniform1iv(this.addr,r),Et(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=Rr(Zu):a=Ku;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function c0(n,e,t){const i=this.cache,s=e.length,r=Ar(t,s);bt(i,r)||(n.uniform1iv(this.addr,r),Et(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||ju,r[a])}function l0(n,e,t){const i=this.cache,s=e.length,r=Ar(t,s);bt(i,r)||(n.uniform1iv(this.addr,r),Et(i,r));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=Rr(Ju):a=ed;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function u0(n,e,t){const i=this.cache,s=e.length,r=Ar(t,s);bt(i,r)||(n.uniform1iv(this.addr,r),Et(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Qu,r[a])}function d0(n){switch(n){case 5126:return $g;case 35664:return qg;case 35665:return Yg;case 35666:return Kg;case 35674:return Zg;case 35675:return Jg;case 35676:return Qg;case 5124:case 35670:return jg;case 35667:case 35671:return e0;case 35668:case 35672:return t0;case 35669:case 35673:return n0;case 5125:return i0;case 36294:return s0;case 36295:return r0;case 36296:return a0;case 35678:case 36198:case 36298:case 36306:case 35682:return o0;case 35679:case 36299:case 36307:return c0;case 35680:case 36300:case 36308:case 36293:return l0;case 36289:case 36303:case 36311:case 36292:return u0}}class h0{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Xg(t.type)}}class f0{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=d0(t.type)}}class p0{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(e,t[o.id],i)}}}const ra=/(\w+)(\])?(\[|\.)?/g;function Zc(n,e){n.seq.push(e),n.map[e.id]=e}function m0(n,e,t){const i=n.name,s=i.length;for(ra.lastIndex=0;;){const r=ra.exec(i),a=ra.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Zc(t,c===void 0?new h0(o,n,e):new f0(o,n,e));break}else{let f=t.map[o];f===void 0&&(f=new p0(o),Zc(t,f)),t=f}}}class ur{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){const o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);m0(o,l,this)}const s=[],r=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){const r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){const s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){const o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const i=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&i.push(a)}return i}}function Jc(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const g0=37297;let x0=0;function _0(n,e){const t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}const Qc=new Oe;function v0(n){Ze._getMatrix(Qc,Ze.workingColorSpace,n);const e=`mat3( ${Qc.elements.map(t=>t.toFixed(4))} )`;switch(Ze.getTransfer(n)){case xr:return[e,"LinearTransferOETF"];case ot:return[e,"sRGBTransferOETF"];default:return Ue("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function jc(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+_0(n.getShaderSource(e),o)}else return r}function S0(n,e){const t=v0(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const M0={[uu]:"Linear",[du]:"Reinhard",[hu]:"Cineon",[fu]:"ACESFilmic",[mu]:"AgX",[gu]:"Neutral",[pu]:"Custom"};function y0(n,e){const t=M0[e];return t===void 0?(Ue("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const qs=new z;function b0(){Ze.getLuminanceCoefficients(qs);const n=qs.x.toFixed(4),e=qs.y.toFixed(4),t=qs.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function E0(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ss).join(`
`)}function w0(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function T0(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(e,s),a=r.name;let o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function ss(n){return n!==""}function el(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function tl(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const A0=/^[ \t]*#include +<([\w\d./]+)>/gm;function co(n){return n.replace(A0,R0)}function R0(n,e){const t=We[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return co(t)}const C0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function nl(n){return n.replace(C0,L0)}function L0(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function il(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}const P0={[as]:"SHADOWMAP_TYPE_PCF",[is]:"SHADOWMAP_TYPE_VSM"};function D0(n){return P0[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const I0={[us]:"ENVMAP_MODE_REFRACTION"};function N0(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":I0[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}const U0={[lu]:"ENVMAP_BLENDING_MULTIPLY",[_h]:"ENVMAP_BLENDING_MIX",[vh]:"ENVMAP_BLENDING_ADD"};function F0(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":U0[n.combine]||"ENVMAP_BLENDING_NONE"}function O0(n,e,t,i){const s=n.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=D0(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=N0(t),f=F0(t),d=E0(t),p=w0(r),x=s.createProgram();let _,g,h=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(ss).join(`
`),_.length>0&&(_+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(ss).join(`
`),g.length>0&&(g+=`
`)):(_=[il(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ss).join(`
`),g=[il(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+f:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==In?"#define TONE_MAPPING":"",t.toneMapping!==In?We.tonemapping_pars_fragment:"",t.toneMapping!==In?y0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",We.colorspace_pars_fragment,S0("linearToOutputTexel",t.outputColorSpace),b0(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ss).join(`
`)),a=co(a),a=el(a,t),a=tl(a,t),o=co(o),o=el(o,t),o=tl(o,t),a=nl(a),o=nl(o),t.isRawShaderMaterial!==!0&&(h=`#version 300 es
`,_=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,g=["#define varying in",t.glslVersion===uc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===uc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);const v=h+_+a,T=h+g+o,S=Jc(s,s.VERTEX_SHADER,v),A=Jc(s,s.FRAGMENT_SHADER,T);s.attachShader(x,S),s.attachShader(x,A),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function y(w){if(n.debug.checkShaderErrors){const L=s.getProgramInfoLog(x)||"",P=s.getShaderInfoLog(S)||"",B=s.getShaderInfoLog(A)||"",D=L.trim(),F=P.trim(),H=B.trim();let k=!0,Y=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(k=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,x,S,A);else{const N=jc(s,S,"vertex"),q=jc(s,A,"fragment");nt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+w.name+`
Material Type: `+w.type+`

Program Info Log: `+D+`
`+N+`
`+q)}else D!==""?Ue("WebGLProgram: Program Info Log:",D):(F===""||H==="")&&(Y=!1);Y&&(w.diagnostics={runnable:k,programLog:D,vertexShader:{log:F,prefix:_},fragmentShader:{log:H,prefix:g}})}s.deleteShader(S),s.deleteShader(A),m=new ur(s,x),M=T0(s,x)}let m;this.getUniforms=function(){return m===void 0&&y(this),m};let M;this.getAttributes=function(){return M===void 0&&y(this),M};let R=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=s.getProgramParameter(x,g0)),R},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=x0++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=S,this.fragmentShader=A,this}let B0=0;class z0{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){const s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new k0(e),t.set(e,i)),i}}class k0{constructor(e){this.id=B0++,this.code=e,this.usedTimes=0}}function G0(n){return n===ci||n===pr||n===mr}function H0(n,e,t,i,s,r){const a=new Cu,o=new z0,l=new Set,c=[],u=new Map,f=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(m){return l.add(m),m===0?"uv":`uv${m}`}function x(m,M,R,w,L,P){const B=w.fog,D=L.geometry,F=m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial?w.environment:null,H=m.isMeshStandardMaterial||m.isMeshLambertMaterial&&!m.envMap||m.isMeshPhongMaterial&&!m.envMap,k=e.get(m.envMap||F,H),Y=d[m.type];let N=i.precision;m.precision!==null&&(N=i.getMaxPrecision(m.precision),N!==m.precision&&Ue("WebGLProgram.getParameters:",m.precision,"not supported, using",N,"instead."));const q=D.morphAttributes.position||D.morphAttributes.normal||D.morphAttributes.color,j=q!==void 0?q.length:0;let ce=0;D.morphAttributes.position!==void 0&&(ce=1),D.morphAttributes.normal!==void 0&&(ce=2),D.morphAttributes.color!==void 0&&(ce=3);let Ee,K,ae,pe;if(Y){const xe=pn[Y];Ee=xe.vertexShader,K=xe.fragmentShader}else{Ee=m.vertexShader,K=m.fragmentShader;const xe=o.getVertexShaderStage(m),at=o.getFragmentShaderStage(m);o.update(m,xe,at),ae=xe.id,pe=at.id}const he=n.getRenderTarget(),ne=n.state.buffers.depth.getReversed(),ye=L.isInstancedMesh===!0,Xe=L.isBatchedMesh===!0,Me=!!m.map,Be=!!m.matcap,ze=!!k,Ne=ze&&k.isPMREMTexture===!0,rt=!!m.aoMap,Qe=!!m.lightMap,ht=!!m.bumpMap&&m.wireframe===!1,He=!!m.normalMap,Lt=!!m.displacementMap,Se=!!m.emissiveMap,et=!!m.metalnessMap,ft=!!m.roughnessMap,gt=m.anisotropy>0,O=m.clearcoat>0,wt=m.diffuseRoughness>0,it=m.dispersion>0,st=m.retroreflectivity>0,me=m.iridescence>0,xt=m.sheen>0,Le=m.transmission>0,De=gt&&!!m.anisotropyMap,C=O&&!!m.clearcoatMap,b=O&&!!m.clearcoatNormalMap,G=O&&!!m.clearcoatRoughnessMap,ie=wt&&!!m.diffuseRoughnessMap,te=me&&!!m.iridescenceMap,le=me&&!!m.iridescenceThicknessMap,$=xt&&!!m.sheenColorMap,W=xt&&!!m.sheenRoughnessMap,Q=!!m.specularMap,re=!!m.specularColorMap,I=!!m.specularIntensityMap,ee=Le&&!!m.transmissionMap,J=Le&&!!m.thicknessMap,ue=!!m.gradientMap,se=!!m.alphaMap,de=m.alphaTest>0,Re=!!m.alphaHash,Ve=!!m.extensions;let oe=In;m.toneMapped&&(he===null||he.isXRRenderTarget===!0)&&(oe=n.toneMapping);const Pe=Ne?k.isCompressedCubeTexture?k.image[0].mipmaps:k.mipmaps:null,ke={shaderID:Y,shaderType:m.type,shaderName:m.name,vertexShader:Ee,fragmentShader:K,defines:m.defines,customVertexShaderID:ae,customFragmentShaderID:pe,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:N,batching:Xe,batchingColor:Xe&&L._colorsTexture!==null,instancing:ye,instancingColor:ye&&L.instanceColor!==null,instancingMorph:ye&&L.morphTexture!==null,outputColorSpace:he===null?n.outputColorSpace:he.isXRRenderTarget===!0?he.texture.colorSpace:Ze.workingColorSpace,alphaToCoverage:!!m.alphaToCoverage,map:Me,matcap:Be,envMap:ze,envMapMode:ze&&k.mapping,envMapPMREM:Ne,envMapMaxLod:Ne?Pe.length-1:null,envMapSize:Ne?Pe[0].width:null,aoMap:rt,lightMap:Qe,bumpMap:ht,normalMap:He,displacementMap:Lt,emissiveMap:Se,normalMapObjectSpace:He&&m.normalMapType===yh,normalMapTangentSpace:He&&m.normalMapType===ro,packedNormalMap:He&&m.normalMapType===ro&&G0(m.normalMap.format),metalnessMap:et,roughnessMap:ft,anisotropy:gt,anisotropyMap:De,clearcoat:O,clearcoatMap:C,clearcoatNormalMap:b,clearcoatRoughnessMap:G,diffuseRoughness:wt,diffuseRoughnessMap:ie,dispersion:it,retroreflection:st,iridescence:me,iridescenceMap:te,iridescenceThicknessMap:le,sheen:xt,sheenColorMap:$,sheenRoughnessMap:W,specularMap:Q,specularColorMap:re,specularIntensityMap:I,transmission:Le,transmissionMap:ee,thicknessMap:J,gradientMap:ue,opaque:m.transparent===!1&&m.blending===os&&m.alphaToCoverage===!1,alphaMap:se,alphaTest:de,alphaHash:Re,combine:m.combine,mapUv:Me&&p(m.map.channel),aoMapUv:rt&&p(m.aoMap.channel),lightMapUv:Qe&&p(m.lightMap.channel),bumpMapUv:ht&&p(m.bumpMap.channel),normalMapUv:He&&p(m.normalMap.channel),displacementMapUv:Lt&&p(m.displacementMap.channel),emissiveMapUv:Se&&p(m.emissiveMap.channel),metalnessMapUv:et&&p(m.metalnessMap.channel),roughnessMapUv:ft&&p(m.roughnessMap.channel),anisotropyMapUv:De&&p(m.anisotropyMap.channel),clearcoatMapUv:C&&p(m.clearcoatMap.channel),clearcoatNormalMapUv:b&&p(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&p(m.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ie&&p(m.diffuseRoughnessMap.channel),iridescenceMapUv:te&&p(m.iridescenceMap.channel),iridescenceThicknessMapUv:le&&p(m.iridescenceThicknessMap.channel),sheenColorMapUv:$&&p(m.sheenColorMap.channel),sheenRoughnessMapUv:W&&p(m.sheenRoughnessMap.channel),specularMapUv:Q&&p(m.specularMap.channel),specularColorMapUv:re&&p(m.specularColorMap.channel),specularIntensityMapUv:I&&p(m.specularIntensityMap.channel),transmissionMapUv:ee&&p(m.transmissionMap.channel),thicknessMapUv:J&&p(m.thicknessMap.channel),alphaMapUv:se&&p(m.alphaMap.channel),vertexTangents:!!D.attributes.tangent&&(He||gt),vertexNormals:!!D.attributes.normal,vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!D.attributes.color&&D.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!D.attributes.uv&&(Me||se),fog:!!B,useFog:m.fog===!0,fogExp2:!!B&&B.isFogExp2,flatShading:m.wireframe===!1&&(m.flatShading===!0||D.attributes.normal===void 0&&He===!1&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)),sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:ne,skinning:L.isSkinnedMesh===!0,hasPositionAttribute:D.attributes.position!==void 0,morphTargets:D.morphAttributes.position!==void 0,morphNormals:D.morphAttributes.normal!==void 0,morphColors:D.morphAttributes.color!==void 0,morphTargetsCount:j,morphTextureStride:ce,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numLightProbeGrids:P.filter(xe=>xe.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:m.dithering,shadowMapEnabled:n.shadowMap.enabled&&R.length>0,shadowMapType:n.shadowMap.type,toneMapping:oe,decodeVideoTexture:Me&&m.map.isVideoTexture===!0&&Ze.getTransfer(m.map.colorSpace)===ot,decodeVideoTextureEmissive:Se&&m.emissiveMap.isVideoTexture===!0&&Ze.getTransfer(m.emissiveMap.colorSpace)===ot,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===Ln,flipSided:m.side===Wt,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionClipCullDistance:Ve&&m.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ve&&m.extensions.multiDraw===!0||Xe)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()};return ke.vertexUv1s=l.has(1),ke.vertexUv2s=l.has(2),ke.vertexUv3s=l.has(3),l.clear(),ke}function _(m){const M=[];if(m.shaderID?M.push(m.shaderID):(M.push(m.customVertexShaderID),M.push(m.customFragmentShaderID)),m.defines!==void 0)for(const R in m.defines)M.push(R),M.push(m.defines[R]);return m.isRawShaderMaterial===!1&&(g(M,m),h(M,m),M.push(n.outputColorSpace)),M.push(m.customProgramCacheKey),M.join()}function g(m,M){m.push(M.precision),m.push(M.outputColorSpace),m.push(M.envMapMode),m.push(M.envMapPMREM),m.push(M.envMapMaxLod),m.push(M.envMapSize),m.push(M.mapUv),m.push(M.alphaMapUv),m.push(M.lightMapUv),m.push(M.aoMapUv),m.push(M.bumpMapUv),m.push(M.normalMapUv),m.push(M.displacementMapUv),m.push(M.emissiveMapUv),m.push(M.metalnessMapUv),m.push(M.roughnessMapUv),m.push(M.anisotropyMapUv),m.push(M.clearcoatMapUv),m.push(M.clearcoatNormalMapUv),m.push(M.clearcoatRoughnessMapUv),m.push(M.diffuseRoughnessMapUv),m.push(M.iridescenceMapUv),m.push(M.iridescenceThicknessMapUv),m.push(M.sheenColorMapUv),m.push(M.sheenRoughnessMapUv),m.push(M.specularMapUv),m.push(M.specularColorMapUv),m.push(M.specularIntensityMapUv),m.push(M.transmissionMapUv),m.push(M.thicknessMapUv),m.push(M.combine),m.push(M.fogExp2),m.push(M.sizeAttenuation),m.push(M.morphTargetsCount),m.push(M.numSunLights),m.push(M.numDirLights),m.push(M.numPointLights),m.push(M.numSpotLights),m.push(M.numSpotLightMaps),m.push(M.numHemiLights),m.push(M.numRectAreaLights),m.push(M.numSunLightShadows),m.push(M.numDirLightShadows),m.push(M.numPointLightShadows),m.push(M.numSpotLightShadows),m.push(M.numSpotLightShadowsWithMaps),m.push(M.numLightProbes),m.push(M.numLightProbeGrids),m.push(M.shadowMapType),m.push(M.toneMapping),m.push(M.numClippingPlanes),m.push(M.numClipIntersection),m.push(M.depthPacking)}function h(m,M){a.disableAll(),M.instancing&&a.enable(0),M.instancingColor&&a.enable(1),M.instancingMorph&&a.enable(2),M.matcap&&a.enable(3),M.envMap&&a.enable(4),M.normalMapObjectSpace&&a.enable(5),M.normalMapTangentSpace&&a.enable(6),M.clearcoat&&a.enable(7),M.iridescence&&a.enable(8),M.alphaTest&&a.enable(9),M.vertexColors&&a.enable(10),M.vertexAlphas&&a.enable(11),M.vertexUv1s&&a.enable(12),M.vertexUv2s&&a.enable(13),M.vertexUv3s&&a.enable(14),M.vertexTangents&&a.enable(15),M.anisotropy&&a.enable(16),M.alphaHash&&a.enable(17),M.batching&&a.enable(18),M.dispersion&&a.enable(19),M.retroreflection&&a.enable(24),M.diffuseRoughness&&a.enable(25),M.batchingColor&&a.enable(20),M.gradientMap&&a.enable(21),M.packedNormalMap&&a.enable(22),M.vertexNormals&&a.enable(23),m.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reversedDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),M.numLightProbeGrids>0&&a.enable(22),M.hasPositionAttribute&&a.enable(23),m.push(a.mask)}function v(m){const M=d[m.type];let R;if(M){const w=pn[M];R=hf.clone(w.uniforms)}else R=m.uniforms;return R}function T(m,M){let R=u.get(M);return R!==void 0?++R.usedTimes:(R=new O0(n,M,m,s),c.push(R),u.set(M,R)),R}function S(m){if(--m.usedTimes===0){const M=c.indexOf(m);c[M]=c[c.length-1],c.pop(),u.delete(m.cacheKey),m.destroy()}}function A(m){o.remove(m)}function y(){o.dispose()}return{getParameters:x,getProgramCacheKey:_,getUniforms:v,acquireProgram:T,releaseProgram:S,releaseShaderCache:A,programs:c,dispose:y}}function V0(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function W0(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function sl(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function rl(){const n=[];let e=0;const t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(d){let p=0;return d.isInstancedMesh&&(p+=2),d.isSkinnedMesh&&(p+=1),p}function o(d,p,x,_,g,h){let v=n[e];return v===void 0?(v={id:d.id,object:d,geometry:p,material:x,materialVariant:a(d),groupOrder:_,renderOrder:d.renderOrder,z:g,group:h},n[e]=v):(v.id=d.id,v.object=d,v.geometry=p,v.material=x,v.materialVariant=a(d),v.groupOrder=_,v.renderOrder=d.renderOrder,v.z=g,v.group=h),e++,v}function l(d,p,x,_,g,h,v){v.reversedDepth===!0&&(g=-g);const T=o(d,p,x,_,g,h);x.transmission>0?i.push(T):x.transparent===!0?s.push(T):t.push(T)}function c(d,p,x,_,g,h){const v=o(d,p,x,_,g,h);x.transmission>0?i.unshift(v):x.transparent===!0?s.unshift(v):t.unshift(v)}function u(d,p){t.length>1&&t.sort(d||W0),i.length>1&&i.sort(p||sl),s.length>1&&s.sort(p||sl)}function f(){for(let d=e,p=n.length;d<p;d++){const x=n[d];if(x.id===null)break;x.id=null,x.object=null,x.geometry=null,x.material=null,x.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:f,sort:u}}function X0(){let n=new WeakMap;function e(i,s){const r=n.get(i);let a;return r===void 0?(a=new rl,n.set(i,[a])):s>=r.length?(a=new rl,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function $0(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new z,color:new Ie};break;case"SpotLight":t={position:new z,direction:new z,color:new Ie,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new z,color:new Ie,distance:0,decay:0};break;case"HemisphereLight":t={direction:new z,skyColor:new Ie,groundColor:new Ie};break;case"RectAreaLight":t={color:new Ie,position:new z,halfWidth:new z,halfHeight:new z};break}return n[e.id]=t,t}}}function q0(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ke};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ke};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ke,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let Y0=0;function K0(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function Z0(n){const e=new $0,t=q0(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new z);const s=new z,r=new lt,a=new lt;function o(c){let u=0,f=0,d=0;for(let P=0;P<9;P++)i.probe[P].set(0,0,0);let p=0,x=0,_=0,g=0,h=0,v=0,T=0,S=0,A=0,y=0,m=0,M=0,R=0,w=0;c.sort(K0);for(let P=0,B=c.length;P<B;P++){const D=c[P],F=D.color,H=D.intensity,k=D.distance;let Y=null;if(D.shadow&&D.shadow.map&&(D.shadow.map.texture.format===ci?Y=D.shadow.map.texture:Y=D.shadow.map.depthTexture||D.shadow.map.texture),D.isAmbientLight)u+=F.r*H,f+=F.g*H,d+=F.b*H;else if(D.isLightProbe){for(let N=0;N<9;N++)i.probe[N].addScaledVector(D.sh.coefficients[N],H);w++}else if(D.isSunLight){const N=e.get(D);if(N.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const q=D.shadow,j=t.get(D);j.shadowIntensity=q.intensity,j.shadowBias=q.bias,j.shadowNormalBias=q.normalBias,j.shadowRadius=q.radius,j.shadowMapSize.copy(q.mapSize).multiply(q.getFrameExtents()),i.sunShadow[x]=j,i.sunShadowMap[x]=Y;const ce=q.getViewportCount();for(let Ee=0;Ee<ce;Ee++)i.sunShadowMatrix[_+Ee]=q.getMatrix(Ee),i.sunShadowCascade[_+Ee]=q._cascadeData[Ee];_+=ce,x++}i.sun[p]=N,p++}else if(D.isDirectionalLight){const N=e.get(D);if(N.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const q=D.shadow,j=t.get(D);j.shadowIntensity=q.intensity,j.shadowBias=q.bias,j.shadowNormalBias=q.normalBias,j.shadowRadius=q.radius,j.shadowMapSize=q.mapSize,i.directionalShadow[g]=j,i.directionalShadowMap[g]=Y,i.directionalShadowMatrix[g]=D.shadow.matrix,A++}i.directional[g]=N,g++}else if(D.isSpotLight){const N=e.get(D);N.position.setFromMatrixPosition(D.matrixWorld),N.color.copy(F).multiplyScalar(H),N.distance=k,N.coneCos=Math.cos(D.angle),N.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),N.decay=D.decay,i.spot[v]=N;const q=D.shadow;if(D.map&&(i.spotLightMap[M]=D.map,M++,q.updateMatrices(D),D.castShadow&&R++),i.spotLightMatrix[v]=q.matrix,D.castShadow){const j=t.get(D);j.shadowIntensity=q.intensity,j.shadowBias=q.bias,j.shadowNormalBias=q.normalBias,j.shadowRadius=q.radius,j.shadowMapSize=q.mapSize,i.spotShadow[v]=j,i.spotShadowMap[v]=Y,m++}v++}else if(D.isRectAreaLight){const N=e.get(D);N.color.copy(F).multiplyScalar(H),N.halfWidth.set(D.width*.5,0,0),N.halfHeight.set(0,D.height*.5,0),i.rectArea[T]=N,T++}else if(D.isPointLight){const N=e.get(D);if(N.color.copy(D.color).multiplyScalar(D.intensity),N.distance=D.distance,N.decay=D.decay,D.castShadow){const q=D.shadow,j=t.get(D);j.shadowIntensity=q.intensity,j.shadowBias=q.bias,j.shadowNormalBias=q.normalBias,j.shadowRadius=q.radius,j.shadowMapSize=q.mapSize,j.shadowCameraNear=q.camera.near,j.shadowCameraFar=q.camera.far,i.pointShadow[h]=j,i.pointShadowMap[h]=Y,i.pointShadowMatrix[h]=D.shadow.matrix,y++}i.point[h]=N,h++}else if(D.isHemisphereLight){const N=e.get(D);N.skyColor.copy(D.color).multiplyScalar(H),N.groundColor.copy(D.groundColor).multiplyScalar(H),i.hemi[S]=N,S++}}T>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=_e.LTC_FLOAT_1,i.rectAreaLTC2=_e.LTC_FLOAT_2):(i.rectAreaLTC1=_e.LTC_HALF_1,i.rectAreaLTC2=_e.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=f,i.ambient[2]=d;const L=i.hash;(L.sunLength!==p||L.directionalLength!==g||L.pointLength!==h||L.spotLength!==v||L.rectAreaLength!==T||L.hemiLength!==S||L.numSunShadows!==x||L.numDirectionalShadows!==A||L.numPointShadows!==y||L.numSpotShadows!==m||L.numSpotMaps!==M||L.numLightProbes!==w)&&(i.sun.length=p,i.directional.length=g,i.spot.length=v,i.rectArea.length=T,i.point.length=h,i.hemi.length=S,i.sunShadow.length=x,i.sunShadowMap.length=x,i.sunShadowMatrix.length=_,i.sunShadowCascade.length=_,i.directionalShadow.length=A,i.directionalShadowMap.length=A,i.directionalShadowMatrix.length=A,i.pointShadow.length=y,i.pointShadowMap.length=y,i.pointShadowMatrix.length=y,i.spotShadow.length=m,i.spotShadowMap.length=m,i.spotLightMatrix.length=m+M-R,i.spotLightMap.length=M,i.numSpotLightShadowsWithMaps=R,i.numLightProbes=w,L.sunLength=p,L.directionalLength=g,L.pointLength=h,L.spotLength=v,L.rectAreaLength=T,L.hemiLength=S,L.numSunShadows=x,L.numDirectionalShadows=A,L.numPointShadows=y,L.numSpotShadows=m,L.numSpotMaps=M,L.numLightProbes=w,i.version=Y0++)}function l(c,u){let f=0,d=0,p=0,x=0,_=0,g=0;const h=u.matrixWorldInverse;for(let v=0,T=c.length;v<T;v++){const S=c[v];if(S.isSunLight){const A=i.sun[f];A.direction.setFromMatrixPosition(S.matrixWorld),A.direction.transformDirection(h),f++}else if(S.isDirectionalLight){const A=i.directional[d];A.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(h),d++}else if(S.isSpotLight){const A=i.spot[x];A.position.setFromMatrixPosition(S.matrixWorld),A.position.applyMatrix4(h),A.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(h),x++}else if(S.isRectAreaLight){const A=i.rectArea[_];A.position.setFromMatrixPosition(S.matrixWorld),A.position.applyMatrix4(h),a.identity(),r.copy(S.matrixWorld),r.premultiply(h),a.extractRotation(r),A.halfWidth.set(S.width*.5,0,0),A.halfHeight.set(0,S.height*.5,0),A.halfWidth.applyMatrix4(a),A.halfHeight.applyMatrix4(a),_++}else if(S.isPointLight){const A=i.point[p];A.position.setFromMatrixPosition(S.matrixWorld),A.position.applyMatrix4(h),p++}else if(S.isHemisphereLight){const A=i.hemi[g];A.direction.setFromMatrixPosition(S.matrixWorld),A.direction.transformDirection(h),g++}}}return{setup:o,setupView:l,state:i}}function al(n){const e=new Z0(n),t=[],i=[],s=[];function r(f){u.camera=f,t.length=0,i.length=0,s.length=0}function a(f){f.isLightProbeGrid?s.push(f):t.push(f)}function o(f){i.push(f)}function l(){e.setup(t),s.sort((f,d)=>f.priority-d.priority||f.id-d.id)}function c(f){e.setupView(t,f)}const u={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function J0(n){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let o;return a===void 0?(o=new al(n),e.set(s,[o])):r>=a.length?(o=new al(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}const Q0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,j0=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,ex=[new z(1,0,0),new z(-1,0,0),new z(0,1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1)],tx=[new z(0,-1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1),new z(0,-1,0),new z(0,-1,0)],ol=new lt,Qi=new z,aa=new z;function nx(n,e,t){let i=new fs;const s=new Ke,r=new Ke,a=new _t,o=new gf,l=new xf,c={},u=t.maxTextureSize,f={[oi]:Wt,[Wt]:oi,[Ln]:Ln},d=new li({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ke},radius:{value:4}},vertexShader:Q0,fragmentShader:j0}),p=d.clone();p.defines.HORIZONTAL_PASS=1;const x=new Zt;x.setAttribute("position",new Vt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new Mt(x,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=as;let h=this.type;this.render=function(y,m,M){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||y.length===0)return;this.type===au&&(Ue("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=as);const R=n.getRenderTarget(),w=n.getActiveCubeFace(),L=n.getActiveMipmapLevel(),P=n.state;P.setBlending(Ii),P.buffers.depth.getReversed()===!0?P.buffers.color.setClear(0,0,0,0):P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);const B=h!==this.type;B&&m.traverse(function(D){D.material&&(Array.isArray(D.material)?D.material.forEach(F=>F.needsUpdate=!0):D.material.needsUpdate=!0)});for(let D=0,F=y.length;D<F;D++){const H=y[D],k=H.shadow;if(k===void 0){Ue("WebGLShadowMap:",H,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;s.copy(k.mapSize);const Y=k.getFrameExtents();s.multiply(Y),r.copy(k.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/Y.x),s.x=r.x*Y.x,k.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/Y.y),s.y=r.y*Y.y,k.mapSize.y=r.y));const N=n.state.buffers.depth.getReversed();if(k.camera._reversedDepth=N,k.map===null||B===!0){if(k.map!==null&&(k.map.depthTexture!==null&&(k.map.depthTexture.dispose(),k.map.depthTexture=null),k.map.dispose()),this.type===is){if(H.isPointLight){Ue("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}k.map=new gn(s.x,s.y,{format:ci,type:vn,minFilter:Ht,magFilter:Ht,generateMipmaps:!1}),k.map.texture.name=H.name+".shadowMap",k.map.depthTexture=new Oi(s.x,s.y,an),k.map.depthTexture.name=H.name+".shadowMapDepth",k.map.depthTexture.format=qn,k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=It,k.map.depthTexture.magFilter=It}else H.isPointLight?(k.map=new Vo(s.x),k.map.depthTexture=new Ou(s.x,_n)):(k.map=new gn(s.x,s.y),k.map.depthTexture=new Oi(s.x,s.y,_n)),k.map.depthTexture.name=H.name+".shadowMap",k.map.depthTexture.format=qn,this.type===as?(k.map.depthTexture.compareFunction=N?wu:Eu,k.map.depthTexture.minFilter=Ht,k.map.depthTexture.magFilter=Ht):(k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=It,k.map.depthTexture.magFilter=It);k.camera.updateProjectionMatrix()}k.map.isWebGLCubeRenderTarget!==!0&&(k.map.width!==s.x||k.map.height!==s.y)&&k.map.setSize(s.x,s.y);const q=k.map.isWebGLCubeRenderTarget?6:k.getViewportCount();H.isPointLight!==!0&&k.updateMatrices(H,M);const j=(k.camera.layers.mask&4294967294)!==0?k.camera.layers:M.layers;for(let ce=0;ce<q;ce++){const Ee=k.getCamera(ce);if(H.isPointLight){const K=k.camera,ae=k.matrix,pe=H.distance||K.far;pe!==K.far&&(K.far=pe,K.updateProjectionMatrix()),Qi.setFromMatrixPosition(H.matrixWorld),K.position.copy(Qi),aa.copy(K.position),aa.add(ex[ce]),K.up.copy(tx[ce]),K.lookAt(aa),K.updateMatrixWorld(),ae.makeTranslation(-Qi.x,-Qi.y,-Qi.z),ol.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),k._frustum.setFromProjectionMatrix(ol,K.coordinateSystem,K.reversedDepth)}if(k.map.isWebGLCubeRenderTarget)n.setRenderTarget(k.map,ce),n.clear();else{ce===0&&(n.setRenderTarget(k.map),n.clear());const K=k.getViewport(ce);a.set(r.x*K.x,r.y*K.y,r.x*K.z,r.y*K.w),P.viewport(a)}i=k.getFrustum(ce),S(m,M,Ee,H,j,this.type)}k.isPointLightShadow!==!0&&this.type===is&&v(k,M),k.needsUpdate=!1}h=this.type,g.needsUpdate=!1,n.setRenderTarget(R,w,L)};function v(y,m){const M=e.update(_);d.defines.VSM_SAMPLES!==y.blurSamples&&(d.defines.VSM_SAMPLES=y.blurSamples,p.defines.VSM_SAMPLES=y.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),y.mapPass===null?y.mapPass=new gn(s.x,s.y,{format:ci,type:vn}):(y.mapPass.width!==y.map.width||y.mapPass.height!==y.map.height)&&y.mapPass.setSize(y.map.width,y.map.height),d.uniforms.shadow_pass.value=y.map.depthTexture,d.uniforms.resolution.value.set(y.map.width,y.map.height),d.uniforms.radius.value=y.radius,n.setRenderTarget(y.mapPass),n.clear(),n.renderBufferDirect(m,null,M,d,_,null),p.uniforms.shadow_pass.value=y.mapPass.texture,p.uniforms.resolution.value.set(y.map.width,y.map.height),p.uniforms.radius.value=y.radius,n.setRenderTarget(y.map),n.clear(),n.renderBufferDirect(m,null,M,p,_,null)}function T(y,m,M,R){let w=null;const L=M.isPointLight===!0?y.customDistanceMaterial:y.customDepthMaterial;if(L!==void 0)w=L;else if(w=M.isPointLight===!0?l:o,n.localClippingEnabled&&m.clipShadows===!0&&Array.isArray(m.clippingPlanes)&&m.clippingPlanes.length!==0||m.displacementMap&&m.displacementScale!==0||m.alphaMap&&m.alphaTest>0||m.map&&m.alphaTest>0||m.alphaToCoverage===!0){const P=w.uuid,B=m.uuid;let D=c[P];D===void 0&&(D={},c[P]=D);let F=D[B];F===void 0&&(F=w.clone(),D[B]=F,m.addEventListener("dispose",A)),w=F}if(w.visible=m.visible,w.wireframe=m.wireframe,R===is?w.side=m.shadowSide!==null?m.shadowSide:m.side:w.side=m.shadowSide!==null?m.shadowSide:f[m.side],w.alphaMap=m.alphaMap,w.alphaTest=m.alphaToCoverage===!0?.5:m.alphaTest,w.map=m.map,w.clipShadows=m.clipShadows,w.clippingPlanes=m.clippingPlanes,w.clipIntersection=m.clipIntersection,w.displacementMap=m.displacementMap,w.displacementScale=m.displacementScale,w.displacementBias=m.displacementBias,w.wireframeLinewidth=m.wireframeLinewidth,w.linewidth=m.linewidth,M.isPointLight===!0&&w.isMeshDistanceMaterial===!0){const P=n.properties.get(w);P.light=M}return w}function S(y,m,M,R,w,L){if(y.visible===!1)return;if(y.layers.test(w)&&(y.isMesh||y.isLine||y.isPoints)&&(y.castShadow||y.receiveShadow&&L===is)&&(!y.frustumCulled||y.intersectsFrustum(i))){y.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,y.matrixWorld);const D=e.update(y),F=y.material;if(Array.isArray(F)){const H=D.groups;for(let k=0,Y=H.length;k<Y;k++){const N=H[k],q=F[N.materialIndex];if(q&&q.visible){const j=T(y,q,R,L);y.onBeforeShadow(n,y,m,M,D,j,N),n.renderBufferDirect(M,null,D,j,y,N),y.onAfterShadow(n,y,m,M,D,j,N)}}}else if(F.visible){const H=T(y,F,R,L);y.onBeforeShadow(n,y,m,M,D,H,null),n.renderBufferDirect(M,null,D,H,y,null),y.onAfterShadow(n,y,m,M,D,H,null)}}const B=y.children;for(let D=0,F=B.length;D<F;D++)S(B[D],m,M,R,w,L)}function A(y){y.target.removeEventListener("dispose",A);for(const M in c){const R=c[M],w=y.target.uuid;w in R&&(R[w].dispose(),delete R[w])}}}function ix(n,e){function t(){let I=!1;const ee=new _t;let J=null;const ue=new _t(0,0,0,0);return{setMask:function(se){J!==se&&!I&&(n.colorMask(se,se,se,se),J=se)},setLocked:function(se){I=se},setClear:function(se,de,Re,Ve,oe){oe===!0&&(se*=Ve,de*=Ve,Re*=Ve),ee.set(se,de,Re,Ve),ue.equals(ee)===!1&&(n.clearColor(se,de,Re,Ve),ue.copy(ee))},reset:function(){I=!1,J=null,ue.set(-1,0,0,0)}}}function i(){let I=!1,ee=!1,J=null,ue=null,se=null;return{setReversed:function(de){if(ee!==de){const Re=e.get("EXT_clip_control");de?Re.clipControlEXT(Re.LOWER_LEFT_EXT,Re.ZERO_TO_ONE_EXT):Re.clipControlEXT(Re.LOWER_LEFT_EXT,Re.NEGATIVE_ONE_TO_ONE_EXT),ee=de;const Ve=se;se=null,this.setClear(Ve)}},getReversed:function(){return ee},setTest:function(de){de?ne(n.DEPTH_TEST):ye(n.DEPTH_TEST)},setMask:function(de){J!==de&&!I&&(n.depthMask(de),J=de)},setFunc:function(de){if(ee&&(de=Ih[de]),ue!==de){switch(de){case Sa:n.depthFunc(n.NEVER);break;case Ma:n.depthFunc(n.ALWAYS);break;case ya:n.depthFunc(n.LESS);break;case ls:n.depthFunc(n.LEQUAL);break;case ba:n.depthFunc(n.EQUAL);break;case Ea:n.depthFunc(n.GEQUAL);break;case wa:n.depthFunc(n.GREATER);break;case Ta:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}ue=de}},setLocked:function(de){I=de},setClear:function(de){se!==de&&(se=de,ee&&(de=1-de),n.clearDepth(de))},reset:function(){I=!1,J=null,ue=null,se=null,ee=!1}}}function s(){let I=!1,ee=null,J=null,ue=null,se=null,de=null,Re=null,Ve=null,oe=null;return{setTest:function(Pe){I||(Pe?ne(n.STENCIL_TEST):ye(n.STENCIL_TEST))},setMask:function(Pe){ee!==Pe&&!I&&(n.stencilMask(Pe),ee=Pe)},setFunc:function(Pe,ke,xe){(J!==Pe||ue!==ke||se!==xe)&&(n.stencilFunc(Pe,ke,xe),J=Pe,ue=ke,se=xe)},setOp:function(Pe,ke,xe){(de!==Pe||Re!==ke||Ve!==xe)&&(n.stencilOp(Pe,ke,xe),de=Pe,Re=ke,Ve=xe)},setLocked:function(Pe){I=Pe},setClear:function(Pe){oe!==Pe&&(n.clearStencil(Pe),oe=Pe)},reset:function(){I=!1,ee=null,J=null,ue=null,se=null,de=null,Re=null,Ve=null,oe=null}}}const r=new t,a=new i,o=new s;let l={};const c=new WeakMap;let u={},f={},d={},p=new WeakMap,x=[],_=null,g=!1,h=null,v=null,T=null,S=null,A=null,y=null,m=null,M=new Ie(0,0,0),R=0,w=!1,L=null,P=null,B=null,D=null,F=null;const H=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let k=!1,Y=0;const N=n.getParameter(n.VERSION);N.indexOf("WebGL")!==-1?(Y=parseFloat(/^WebGL (\d)/.exec(N)[1]),k=Y>=1):N.indexOf("OpenGL ES")!==-1&&(Y=parseFloat(/^OpenGL ES (\d)/.exec(N)[1]),k=Y>=2);let q=null,j={};const ce=n.getParameter(n.SCISSOR_BOX),Ee=n.getParameter(n.VIEWPORT),K=new _t().fromArray(ce),ae=new _t().fromArray(Ee);function pe(I,ee,J,ue){const se=new Uint8Array(4),de=n.createTexture();n.bindTexture(I,de),n.texParameteri(I,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(I,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Re=0;Re<J;Re++)I===n.TEXTURE_3D||I===n.TEXTURE_2D_ARRAY?n.texImage3D(ee,0,n.RGBA,1,1,ue,0,n.RGBA,n.UNSIGNED_BYTE,se):n.texImage2D(ee+Re,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,se);return de}const he={};he[n.TEXTURE_2D]=pe(n.TEXTURE_2D,n.TEXTURE_2D,1),he[n.TEXTURE_CUBE_MAP]=pe(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),he[n.TEXTURE_2D_ARRAY]=pe(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),he[n.TEXTURE_3D]=pe(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ne(n.DEPTH_TEST),a.setFunc(ls),ht(!1),He(ac),ne(n.CULL_FACE),rt(Ii);function ne(I){u[I]!==!0&&(n.enable(I),u[I]=!0)}function ye(I){u[I]!==!1&&(n.disable(I),u[I]=!1)}function Xe(I,ee){return d[I]!==ee?(n.bindFramebuffer(I,ee),d[I]=ee,I===n.DRAW_FRAMEBUFFER&&(d[n.FRAMEBUFFER]=ee),I===n.FRAMEBUFFER&&(d[n.DRAW_FRAMEBUFFER]=ee),!0):!1}function Me(I,ee){let J=x,ue=!1;if(I){J=p.get(ee),J===void 0&&(J=[],p.set(ee,J));const se=I.textures;if(J.length!==se.length||J[0]!==n.COLOR_ATTACHMENT0){for(let de=0,Re=se.length;de<Re;de++)J[de]=n.COLOR_ATTACHMENT0+de;J.length=se.length,ue=!0}}else J[0]!==n.BACK&&(J[0]=n.BACK,ue=!0);ue&&n.drawBuffers(J)}function Be(I){return _!==I?(n.useProgram(I),_=I,!0):!1}const ze={[Li]:n.FUNC_ADD,[th]:n.FUNC_SUBTRACT,[nh]:n.FUNC_REVERSE_SUBTRACT};ze[ih]=n.MIN,ze[sh]=n.MAX;const Ne={[rh]:n.ZERO,[ah]:n.ONE,[oh]:n.SRC_COLOR,[ou]:n.SRC_ALPHA,[fh]:n.SRC_ALPHA_SATURATE,[dh]:n.DST_COLOR,[lh]:n.DST_ALPHA,[ch]:n.ONE_MINUS_SRC_COLOR,[cu]:n.ONE_MINUS_SRC_ALPHA,[hh]:n.ONE_MINUS_DST_COLOR,[uh]:n.ONE_MINUS_DST_ALPHA,[ph]:n.CONSTANT_COLOR,[mh]:n.ONE_MINUS_CONSTANT_COLOR,[gh]:n.CONSTANT_ALPHA,[xh]:n.ONE_MINUS_CONSTANT_ALPHA};function rt(I,ee,J,ue,se,de,Re,Ve,oe,Pe){if(I===Ii){g===!0&&(ye(n.BLEND),g=!1);return}if(g===!1&&(ne(n.BLEND),g=!0),I!==eh){if(I!==h||Pe!==w){if((v!==Li||A!==Li)&&(n.blendEquation(n.FUNC_ADD),v=Li,A=Li),Pe)switch(I){case os:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case oc:n.blendFunc(n.ONE,n.ONE);break;case cc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case lc:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:nt("WebGLState: Invalid blending: ",I);break}else switch(I){case os:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case oc:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case cc:nt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case lc:nt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:nt("WebGLState: Invalid blending: ",I);break}T=null,S=null,y=null,m=null,M.set(0,0,0),R=0,h=I,w=Pe}return}se=se||ee,de=de||J,Re=Re||ue,(ee!==v||se!==A)&&(n.blendEquationSeparate(ze[ee],ze[se]),v=ee,A=se),(J!==T||ue!==S||de!==y||Re!==m)&&(n.blendFuncSeparate(Ne[J],Ne[ue],Ne[de],Ne[Re]),T=J,S=ue,y=de,m=Re),(Ve.equals(M)===!1||oe!==R)&&(n.blendColor(Ve.r,Ve.g,Ve.b,oe),M.copy(Ve),R=oe),h=I,w=!1}function Qe(I,ee){I.side===Ln?ye(n.CULL_FACE):ne(n.CULL_FACE);let J=I.side===Wt;ee&&(J=!J),ht(J),I.blending===os&&I.transparent===!1?rt(Ii):rt(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),a.setFunc(I.depthFunc),a.setTest(I.depthTest),a.setMask(I.depthWrite),r.setMask(I.colorWrite);const ue=I.stencilWrite;o.setTest(ue),ue&&(o.setMask(I.stencilWriteMask),o.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),o.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),Se(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?ne(n.SAMPLE_ALPHA_TO_COVERAGE):ye(n.SAMPLE_ALPHA_TO_COVERAGE)}function ht(I){L!==I&&(I?n.frontFace(n.CW):n.frontFace(n.CCW),L=I)}function He(I){I!==Qd?(ne(n.CULL_FACE),I!==P&&(I===ac?n.cullFace(n.BACK):I===jd?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):ye(n.CULL_FACE),P=I}function Lt(I){I!==B&&(k&&n.lineWidth(I),B=I)}function Se(I,ee,J){I?(ne(n.POLYGON_OFFSET_FILL),(D!==ee||F!==J)&&(D=ee,F=J,a.getReversed()&&(ee=-ee,J=-J),n.polygonOffset(ee,J))):ye(n.POLYGON_OFFSET_FILL)}function et(I){I?ne(n.SCISSOR_TEST):ye(n.SCISSOR_TEST)}function ft(I){I===void 0&&(I=n.TEXTURE0+H-1),q!==I&&(n.activeTexture(I),q=I)}function gt(I,ee,J){J===void 0&&(q===null?J=n.TEXTURE0+H-1:J=q);let ue=j[J];ue===void 0&&(ue={type:void 0,texture:void 0},j[J]=ue),(ue.type!==I||ue.texture!==ee)&&(q!==J&&(n.activeTexture(J),q=J),n.bindTexture(I,ee||he[I]),ue.type=I,ue.texture=ee)}function O(){const I=j[q];I!==void 0&&I.type!==void 0&&(n.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function wt(){try{n.compressedTexImage2D(...arguments)}catch(I){nt("WebGLState:",I)}}function it(){try{n.compressedTexImage3D(...arguments)}catch(I){nt("WebGLState:",I)}}function st(){try{n.texSubImage2D(...arguments)}catch(I){nt("WebGLState:",I)}}function me(){try{n.texSubImage3D(...arguments)}catch(I){nt("WebGLState:",I)}}function xt(){try{n.compressedTexSubImage2D(...arguments)}catch(I){nt("WebGLState:",I)}}function Le(){try{n.compressedTexSubImage3D(...arguments)}catch(I){nt("WebGLState:",I)}}function De(){try{n.texStorage2D(...arguments)}catch(I){nt("WebGLState:",I)}}function C(){try{n.texStorage3D(...arguments)}catch(I){nt("WebGLState:",I)}}function b(){try{n.texImage2D(...arguments)}catch(I){nt("WebGLState:",I)}}function G(){try{n.texImage3D(...arguments)}catch(I){nt("WebGLState:",I)}}function ie(I){return f[I]!==void 0?f[I]:n.getParameter(I)}function te(I,ee){f[I]!==ee&&(n.pixelStorei(I,ee),f[I]=ee)}function le(I){K.equals(I)===!1&&(n.scissor(I.x,I.y,I.z,I.w),K.copy(I))}function $(I){ae.equals(I)===!1&&(n.viewport(I.x,I.y,I.z,I.w),ae.copy(I))}function W(I,ee){let J=c.get(ee);J===void 0&&(J=new WeakMap,c.set(ee,J));let ue=J.get(I);ue===void 0&&(ue=n.getUniformBlockIndex(ee,I.name),n.uniformBlockBinding(ee,ue,ue),J.set(I,ue))}function Q(I,ee,J){const se=c.get(ee).get(I);l[se]!==J&&(n.bindBufferBase(n.UNIFORM_BUFFER,se,J),l[se]=J)}function re(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),u={},f={},q=null,j={},d={},l={},p=new WeakMap,x=[],_=null,g=!1,h=null,v=null,T=null,S=null,A=null,y=null,m=null,M=new Ie(0,0,0),R=0,w=!1,L=null,P=null,B=null,D=null,F=null,K.set(0,0,n.canvas.width,n.canvas.height),ae.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ne,disable:ye,bindFramebuffer:Xe,drawBuffers:Me,useProgram:Be,setBlending:rt,setMaterial:Qe,setFlipSided:ht,setCullFace:He,setLineWidth:Lt,setPolygonOffset:Se,setScissorTest:et,activeTexture:ft,bindTexture:gt,unbindTexture:O,compressedTexImage2D:wt,compressedTexImage3D:it,texImage2D:b,texImage3D:G,pixelStorei:te,getParameter:ie,updateUBOMapping:W,uniformBlockBinding:Q,texStorage2D:De,texStorage3D:C,texSubImage2D:st,texSubImage3D:me,compressedTexSubImage2D:xt,compressedTexSubImage3D:Le,scissor:le,viewport:$,reset:re}}function sx(n,e,t,i,s,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ke,u=new WeakMap,f=new Set;let d;const p=new WeakMap,x=new Set,_=new FinalizationRegistry(C=>x.delete(C));let g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function h(C,b){return g?new OffscreenCanvas(C,b):_r("canvas")}function v(C,b,G){let ie=1;const te=De(C);if((te.width>G||te.height>G)&&(ie=G/Math.max(te.width,te.height)),ie<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){const le=Math.floor(ie*te.width),$=Math.floor(ie*te.height);d===void 0&&(d=h(le,$));const W=b?h(le,$):d;return W.width=le,W.height=$,W.getContext("2d").drawImage(C,0,0,le,$),Ue("WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+le+"x"+$+")."),W}else return"data"in C&&Ue("WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+")."),C;return C}function T(C){return C.generateMipmaps}function S(C){n.generateMipmap(C)}function A(C){return C.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?n.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function y(C,b,G,ie,te,le=!1){if(C!==null){if(n[C]!==void 0)return n[C];Ue("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let $;ie&&($=e.get("EXT_texture_norm16"),$||Ue("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let W=b;if(b===n.RED&&(G===n.FLOAT&&(W=n.R32F),G===n.HALF_FLOAT&&(W=n.R16F),G===n.UNSIGNED_BYTE&&(W=n.R8),G===n.UNSIGNED_SHORT&&$&&(W=$.R16_EXT),G===n.SHORT&&$&&(W=$.R16_SNORM_EXT)),b===n.RED_INTEGER&&(G===n.UNSIGNED_BYTE&&(W=n.R8UI),G===n.UNSIGNED_SHORT&&(W=n.R16UI),G===n.UNSIGNED_INT&&(W=n.R32UI),G===n.BYTE&&(W=n.R8I),G===n.SHORT&&(W=n.R16I),G===n.INT&&(W=n.R32I)),b===n.RG&&(G===n.FLOAT&&(W=n.RG32F),G===n.HALF_FLOAT&&(W=n.RG16F),G===n.UNSIGNED_BYTE&&(W=n.RG8),G===n.UNSIGNED_SHORT&&$&&(W=$.RG16_EXT),G===n.SHORT&&$&&(W=$.RG16_SNORM_EXT)),b===n.RG_INTEGER&&(G===n.UNSIGNED_BYTE&&(W=n.RG8UI),G===n.UNSIGNED_SHORT&&(W=n.RG16UI),G===n.UNSIGNED_INT&&(W=n.RG32UI),G===n.BYTE&&(W=n.RG8I),G===n.SHORT&&(W=n.RG16I),G===n.INT&&(W=n.RG32I)),b===n.RGB_INTEGER&&(G===n.UNSIGNED_BYTE&&(W=n.RGB8UI),G===n.UNSIGNED_SHORT&&(W=n.RGB16UI),G===n.UNSIGNED_INT&&(W=n.RGB32UI),G===n.BYTE&&(W=n.RGB8I),G===n.SHORT&&(W=n.RGB16I),G===n.INT&&(W=n.RGB32I)),b===n.RGBA_INTEGER&&(G===n.UNSIGNED_BYTE&&(W=n.RGBA8UI),G===n.UNSIGNED_SHORT&&(W=n.RGBA16UI),G===n.UNSIGNED_INT&&(W=n.RGBA32UI),G===n.BYTE&&(W=n.RGBA8I),G===n.SHORT&&(W=n.RGBA16I),G===n.INT&&(W=n.RGBA32I)),b===n.RGB&&(G===n.UNSIGNED_SHORT&&$&&(W=$.RGB16_EXT),G===n.SHORT&&$&&(W=$.RGB16_SNORM_EXT),G===n.UNSIGNED_INT_5_9_9_9_REV&&(W=n.RGB9_E5),G===n.UNSIGNED_INT_10F_11F_11F_REV&&(W=n.R11F_G11F_B10F)),b===n.RGBA){const Q=le?xr:Ze.getTransfer(te);G===n.FLOAT&&(W=n.RGBA32F),G===n.HALF_FLOAT&&(W=n.RGBA16F),G===n.UNSIGNED_BYTE&&(W=Q===ot?n.SRGB8_ALPHA8:n.RGBA8),G===n.UNSIGNED_SHORT&&$&&(W=$.RGBA16_EXT),G===n.SHORT&&$&&(W=$.RGBA16_SNORM_EXT),G===n.UNSIGNED_SHORT_4_4_4_4&&(W=n.RGBA4),G===n.UNSIGNED_SHORT_5_5_5_1&&(W=n.RGB5_A1)}return(W===n.R16F||W===n.R32F||W===n.RG16F||W===n.RG32F||W===n.RGBA16F||W===n.RGBA32F)&&e.get("EXT_color_buffer_float"),W}function m(C,b){let G;return C?b===null||b===_n||b===Fi?G=n.DEPTH24_STENCIL8:b===an?G=n.DEPTH32F_STENCIL8:b===ds&&(G=n.DEPTH24_STENCIL8,Ue("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===_n||b===Fi?G=n.DEPTH_COMPONENT24:b===an?G=n.DEPTH_COMPONENT32F:b===ds&&(G=n.DEPTH_COMPONENT16),G}function M(C,b){return T(C)===!0||C.isFramebufferTexture&&C.minFilter!==It&&C.minFilter!==Ht?Math.log2(Math.max(b.width,b.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?b.mipmaps.length:1}function R(C){const b=new WeakRef(C);i.get(C).__ref=b,x.add(b),_.register(C,b,b)}function w(C){const b=i.get(C).__ref;b!==void 0&&(x.delete(b),_.unregister(b))}function L(C){B(C.target)}function P(C){D(C.target)}function B(C){C.removeEventListener("dispose",L),w(C),H(C),C.isVideoTexture&&u.delete(C),C.isHTMLTexture&&f.delete(C)}function D(C){C.removeEventListener("dispose",P),w(C),Y(C)}function F(){for(const C of x){const b=C.deref();b!==void 0&&(b.isRenderTarget===!0?D(b):B(b))}x.clear(),f.clear()}function H(C){const b=i.get(C);if(b.__webglInit===void 0)return;const G=C.source,ie=p.get(G);if(ie){const te=ie[b.__cacheKey];te.usedTimes--,te.usedTimes===0&&k(C),Object.keys(ie).length===0&&p.delete(G)}i.remove(C)}function k(C){const b=i.get(C);n.deleteTexture(b.__webglTexture);const G=C.source,ie=p.get(G);delete ie[b.__cacheKey],a.memory.textures--}function Y(C){const b=i.get(C);b.__depthDisposeCallback&&b.__depthDisposeCallback();const G=C.depthTexture;if(G&&G.renderTarget===C&&B(G),C.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(b.__webglFramebuffer[te]))for(let le=0;le<b.__webglFramebuffer[te].length;le++)n.deleteFramebuffer(b.__webglFramebuffer[te][le]);else n.deleteFramebuffer(b.__webglFramebuffer[te]);b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer[te])}else{if(Array.isArray(b.__webglFramebuffer))for(let te=0;te<b.__webglFramebuffer.length;te++)n.deleteFramebuffer(b.__webglFramebuffer[te]);else n.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&n.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let te=0;te<b.__webglColorRenderbuffer.length;te++)b.__webglColorRenderbuffer[te]&&n.deleteRenderbuffer(b.__webglColorRenderbuffer[te]);b.__webglDepthRenderbuffer&&n.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const ie=C.textures;for(let te=0,le=ie.length;te<le;te++){const $=i.get(ie[te]);$.__webglTexture&&(n.deleteTexture($.__webglTexture),a.memory.textures--),i.remove(ie[te])}i.remove(C)}let N=0;function q(){N=0}function j(){return N}function ce(C){N=C}function Ee(){const C=N;return C>=s.maxTextures&&Ue("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+s.maxTextures),N+=1,C}function K(C){const b=[];return b.push(C.wrapS),b.push(C.wrapT),b.push(C.wrapR||0),b.push(C.magFilter),b.push(C.minFilter),b.push(C.anisotropy),b.push(C.internalFormat),b.push(C.format),b.push(C.type),b.push(C.generateMipmaps),b.push(C.mipmapsAutoUpdate),b.push(C.premultiplyAlpha),b.push(C.flipY),b.push(C.unpackAlignment),b.push(C.colorSpace),b.join()}function ae(C,b){const G=i.get(C);if(C.isVideoTexture&&xt(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&G.__version!==C.version){const ie=C.image;if(ie===null)Ue("WebGLRenderer: Texture marked for update but no image data found.");else if(ie.complete===!1)Ue("WebGLRenderer: Texture marked for update but image is incomplete");else{Qe(G,C,b);return}}else C.isExternalTexture&&(G.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,G.__webglTexture,n.TEXTURE0+b)}function pe(C,b){const G=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&G.__version!==C.version){Qe(G,C,b);return}else C.isExternalTexture&&(G.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,G.__webglTexture,n.TEXTURE0+b)}function he(C,b){const G=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&G.__version!==C.version){Qe(G,C,b);return}t.bindTexture(n.TEXTURE_3D,G.__webglTexture,n.TEXTURE0+b)}function ne(C,b){const G=i.get(C);if(C.version>0&&G.__version!==C.version){ht(G,C,b);return}t.bindTexture(n.TEXTURE_CUBE_MAP,G.__webglTexture,n.TEXTURE0+b)}const ye={[Aa]:n.REPEAT,[Pn]:n.CLAMP_TO_EDGE,[Ra]:n.MIRRORED_REPEAT},Xe={[It]:n.NEAREST,[Sh]:n.NEAREST_MIPMAP_NEAREST,[bs]:n.NEAREST_MIPMAP_LINEAR,[Ht]:n.LINEAR,[Ir]:n.LINEAR_MIPMAP_NEAREST,[Wn]:n.LINEAR_MIPMAP_LINEAR},Me={[Eh]:n.NEVER,[Tu]:n.ALWAYS,[wh]:n.LESS,[Eu]:n.LEQUAL,[Th]:n.EQUAL,[wu]:n.GEQUAL,[Ah]:n.GREATER,[Rh]:n.NOTEQUAL};function Be(C,b){if(b.type===an&&e.has("OES_texture_float_linear")===!1&&(b.magFilter===Ht||b.magFilter===Ir||b.magFilter===bs||b.magFilter===Wn||b.minFilter===Ht||b.minFilter===Ir||b.minFilter===bs||b.minFilter===Wn)&&Ue("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(C,n.TEXTURE_WRAP_S,ye[b.wrapS]),n.texParameteri(C,n.TEXTURE_WRAP_T,ye[b.wrapT]),(C===n.TEXTURE_3D||C===n.TEXTURE_2D_ARRAY)&&n.texParameteri(C,n.TEXTURE_WRAP_R,ye[b.wrapR]),n.texParameteri(C,n.TEXTURE_MAG_FILTER,Xe[b.magFilter]),n.texParameteri(C,n.TEXTURE_MIN_FILTER,Xe[b.minFilter]),b.compareFunction&&(n.texParameteri(C,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(C,n.TEXTURE_COMPARE_FUNC,Me[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===It||b.minFilter!==bs&&b.minFilter!==Wn||b.type===an&&e.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||i.get(b).__currentAnisotropy){const G=e.get("EXT_texture_filter_anisotropic");n.texParameterf(C,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,s.getMaxAnisotropy())),i.get(b).__currentAnisotropy=b.anisotropy}}}function ze(C,b){let G=!1;C.__webglInit===void 0&&(C.__webglInit=!0,b.addEventListener("dispose",L),R(b));const ie=b.source;let te=p.get(ie);te===void 0&&(te={},p.set(ie,te));const le=K(b);if(le!==C.__cacheKey){te[le]===void 0&&(te[le]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,G=!0),te[le].usedTimes++;const $=te[C.__cacheKey];$!==void 0&&(te[C.__cacheKey].usedTimes--,$.usedTimes===0&&k(b)),C.__cacheKey=le,C.__webglTexture=te[le].texture}return G}function Ne(C,b,G){return Math.floor(Math.floor(C/G)/b)}function rt(C,b,G,ie){const le=C.updateRanges;if(le.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,b.width,b.height,G,ie,b.data);else{le.sort((I,ee)=>I.start-ee.start);let $=0;for(let I=1;I<le.length;I++){const ee=le[$],J=le[I],ue=ee.start+ee.count,se=Ne(J.start,b.width,4),de=Ne(ee.start,b.width,4);J.start<=ue+1&&se===de&&Ne(J.start+J.count-1,b.width,4)===se?ee.count=Math.max(ee.count,J.start+J.count-ee.start):(++$,le[$]=J)}le.length=$+1;const W=t.getParameter(n.UNPACK_ROW_LENGTH),Q=t.getParameter(n.UNPACK_SKIP_PIXELS),re=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,b.width);for(let I=0,ee=le.length;I<ee;I++){const J=le[I],ue=Math.floor(J.start/4),se=Math.ceil(J.count/4),de=ue%b.width,Re=Math.floor(ue/b.width),Ve=se,oe=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,de),t.pixelStorei(n.UNPACK_SKIP_ROWS,Re),t.texSubImage2D(n.TEXTURE_2D,0,de,Re,Ve,oe,G,ie,b.data)}C.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,W),t.pixelStorei(n.UNPACK_SKIP_PIXELS,Q),t.pixelStorei(n.UNPACK_SKIP_ROWS,re)}}function Qe(C,b,G){let ie=n.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(ie=n.TEXTURE_2D_ARRAY),b.isData3DTexture&&(ie=n.TEXTURE_3D);const te=ze(C,b),le=b.source;t.bindTexture(ie,C.__webglTexture,n.TEXTURE0+G);const $=i.get(le);if(le.version!==$.__version||te===!0){if(t.activeTexture(n.TEXTURE0+G),(typeof ImageBitmap<"u"&&b.image instanceof ImageBitmap)===!1){const oe=Ze.getPrimaries(Ze.workingColorSpace),Pe=b.colorSpace===Vn?null:Ze.getPrimaries(b.colorSpace),ke=b.colorSpace===Vn||oe===Pe?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ke)}t.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment);let Q=v(b.image,!1,s.maxTextureSize);Q=Le(b,Q);const re=r.convert(b.format,b.colorSpace),I=r.convert(b.type);let ee=y(b.internalFormat,re,I,b.normalized,b.colorSpace,b.isVideoTexture);Be(ie,b);let J;const ue=b.mipmaps,se=b.isVideoTexture!==!0,de=$.__version===void 0||te===!0,Re=le.dataReady,Ve=M(b,Q);if(b.isDepthTexture)ee=m(b.format===Xn,b.type),de&&(se?t.texStorage2D(n.TEXTURE_2D,1,ee,Q.width,Q.height):t.texImage2D(n.TEXTURE_2D,0,ee,Q.width,Q.height,0,re,I,null));else if(b.isDataTexture)if(ue.length>0){se&&de&&t.texStorage2D(n.TEXTURE_2D,Ve,ee,ue[0].width,ue[0].height);for(let oe=0,Pe=ue.length;oe<Pe;oe++)J=ue[oe],se?Re&&t.texSubImage2D(n.TEXTURE_2D,oe,0,0,J.width,J.height,re,I,J.data):t.texImage2D(n.TEXTURE_2D,oe,ee,J.width,J.height,0,re,I,J.data);b.generateMipmaps=!1}else se?(de&&t.texStorage2D(n.TEXTURE_2D,Ve,ee,Q.width,Q.height),Re&&rt(b,Q,re,I)):t.texImage2D(n.TEXTURE_2D,0,ee,Q.width,Q.height,0,re,I,Q.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){se&&de&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Ve,ee,ue[0].width,ue[0].height,Q.depth);for(let oe=0,Pe=ue.length;oe<Pe;oe++)if(J=ue[oe],b.format!==mn)if(re!==null)if(se){if(Re)if(b.layerUpdates.size>0){const ke=kc(J.width,J.height,b.format,b.type);for(const xe of b.layerUpdates){const at=J.data.subarray(xe*ke/J.data.BYTES_PER_ELEMENT,(xe+1)*ke/J.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,oe,0,0,xe,J.width,J.height,1,re,at)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,oe,0,0,0,J.width,J.height,Q.depth,re,J.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,oe,ee,J.width,J.height,Q.depth,0,J.data,0,0);else Ue("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else se?Re&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,oe,0,0,0,J.width,J.height,Q.depth,re,I,J.data):t.texImage3D(n.TEXTURE_2D_ARRAY,oe,ee,J.width,J.height,Q.depth,0,re,I,J.data);b.layerUpdates.size>0&&b.clearLayerUpdates()}else{se&&de&&t.texStorage2D(n.TEXTURE_2D,Ve,ee,ue[0].width,ue[0].height);for(let oe=0,Pe=ue.length;oe<Pe;oe++)J=ue[oe],b.format!==mn?re!==null?se?Re&&t.compressedTexSubImage2D(n.TEXTURE_2D,oe,0,0,J.width,J.height,re,J.data):t.compressedTexImage2D(n.TEXTURE_2D,oe,ee,J.width,J.height,0,J.data):Ue("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):se?Re&&t.texSubImage2D(n.TEXTURE_2D,oe,0,0,J.width,J.height,re,I,J.data):t.texImage2D(n.TEXTURE_2D,oe,ee,J.width,J.height,0,re,I,J.data)}else if(b.isDataArrayTexture)if(se){if(de&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Ve,ee,Q.width,Q.height,Q.depth),Re)if(b.layerUpdates.size>0){const oe=kc(Q.width,Q.height,b.format,b.type);for(const Pe of b.layerUpdates){const ke=Q.data.subarray(Pe*oe/Q.data.BYTES_PER_ELEMENT,(Pe+1)*oe/Q.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Pe,Q.width,Q.height,1,re,I,ke)}b.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,Q.width,Q.height,Q.depth,re,I,Q.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,ee,Q.width,Q.height,Q.depth,0,re,I,Q.data);else if(b.isData3DTexture)se?(de&&t.texStorage3D(n.TEXTURE_3D,Ve,ee,Q.width,Q.height,Q.depth),Re&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,Q.width,Q.height,Q.depth,re,I,Q.data)):t.texImage3D(n.TEXTURE_3D,0,ee,Q.width,Q.height,Q.depth,0,re,I,Q.data);else if(b.isFramebufferTexture){if(de)if(se)t.texStorage2D(n.TEXTURE_2D,Ve,ee,Q.width,Q.height);else{let oe=Q.width,Pe=Q.height;for(let ke=0;ke<Ve;ke++)t.texImage2D(n.TEXTURE_2D,ke,ee,oe,Pe,0,re,I,null),oe>>=1,Pe>>=1}}else if(b.isHTMLTexture){if("texElementImage2D"in n){const oe=n.canvas;if(oe.hasAttribute("layoutsubtree")||oe.setAttribute("layoutsubtree","true"),Q.parentNode!==oe){oe.appendChild(Q),f.add(b),oe.onpaint=Pe=>{const ke=Pe.changedElements;for(const xe of f)ke.includes(xe.image)&&(xe.needsUpdate=!0)},oe.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,Q);else{const ke=n.RGBA,xe=n.RGBA,at=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,ke,xe,at,Q)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(ue.length>0){if(se&&de){const oe=De(ue[0]);t.texStorage2D(n.TEXTURE_2D,Ve,ee,oe.width,oe.height)}for(let oe=0,Pe=ue.length;oe<Pe;oe++)J=ue[oe],se?Re&&t.texSubImage2D(n.TEXTURE_2D,oe,0,0,re,I,J):t.texImage2D(n.TEXTURE_2D,oe,ee,re,I,J);b.generateMipmaps=!1}else if(se){if(de){const oe=De(Q);t.texStorage2D(n.TEXTURE_2D,Ve,ee,oe.width,oe.height)}Re&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,re,I,Q)}else t.texImage2D(n.TEXTURE_2D,0,ee,re,I,Q);T(b)&&b.mipmapsAutoUpdate===!0&&S(ie),$.__version=le.version,b.onUpdate&&b.onUpdate(b)}C.__version=b.version}function ht(C,b,G){if(b.image.length!==6)return;const ie=ze(C,b),te=b.source;t.bindTexture(n.TEXTURE_CUBE_MAP,C.__webglTexture,n.TEXTURE0+G);const le=i.get(te);if(te.version!==le.__version||ie===!0){t.activeTexture(n.TEXTURE0+G);const $=Ze.getPrimaries(Ze.workingColorSpace),W=b.colorSpace===Vn?null:Ze.getPrimaries(b.colorSpace),Q=b.colorSpace===Vn||$===W?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Q);const re=b.isCompressedTexture||b.image[0].isCompressedTexture,I=b.image[0]&&b.image[0].isDataTexture,ee=[];for(let xe=0;xe<6;xe++)!re&&!I?ee[xe]=v(b.image[xe],!0,s.maxCubemapSize):ee[xe]=I?b.image[xe].image:b.image[xe],ee[xe]=Le(b,ee[xe]);const J=ee[0],ue=r.convert(b.format,b.colorSpace),se=r.convert(b.type);let de=y(b.internalFormat,ue,se,b.normalized,b.colorSpace);const Re=b.isVideoTexture!==!0,Ve=le.__version===void 0||ie===!0,oe=te.dataReady;let Pe=M(b,J);Be(n.TEXTURE_CUBE_MAP,b);let ke;if(b.isDepthTexture){if(de=m(b.format===Xn,b.type),Ve)if(Re)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,de,J.width,J.height);else for(let xe=0;xe<6;xe++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,de,J.width,J.height,0,ue,se,null)}else if(re){Re&&Ve&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Pe,de,J.width,J.height);for(let xe=0;xe<6;xe++){ke=ee[xe].mipmaps;for(let at=0;at<ke.length;at++){const Tt=ke[at];b.format!==mn?ue!==null?Re?oe&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+xe,at,0,0,Tt.width,Tt.height,ue,Tt.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+xe,at,de,Tt.width,Tt.height,0,Tt.data):Ue("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Re?oe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+xe,at,0,0,Tt.width,Tt.height,ue,se,Tt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+xe,at,de,Tt.width,Tt.height,0,ue,se,Tt.data)}}}else{if(ke=b.mipmaps,Re&&Ve){ke.length>0&&Pe++;const xe=De(ee[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Pe,de,xe.width,xe.height)}for(let xe=0;xe<6;xe++)if(I){Re?oe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,0,0,ee[xe].width,ee[xe].height,ue,se,ee[xe].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,de,ee[xe].width,ee[xe].height,0,ue,se,ee[xe].data);for(let at=0;at<ke.length;at++){const Un=ke[at].image[xe].image;Re?oe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+xe,at+1,0,0,Un.width,Un.height,ue,se,Un.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+xe,at+1,de,Un.width,Un.height,0,ue,se,Un.data)}}else{Re?oe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,0,0,ue,se,ee[xe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,de,ue,se,ee[xe]);for(let at=0;at<ke.length;at++){const Tt=ke[at];Re?oe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+xe,at+1,0,0,ue,se,Tt.image[xe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+xe,at+1,de,ue,se,Tt.image[xe])}}}T(b)&&b.mipmapsAutoUpdate===!0&&S(n.TEXTURE_CUBE_MAP),le.__version=te.version,b.onUpdate&&b.onUpdate(b)}C.__version=b.version}function He(C,b,G,ie,te,le){const $=r.convert(G.format,G.colorSpace),W=r.convert(G.type),Q=y(G.internalFormat,$,W,G.normalized,G.colorSpace),re=i.get(b),I=i.get(G);if(I.__renderTarget=b,!re.__hasExternalTextures){const ee=Math.max(1,b.width>>le),J=Math.max(1,b.height>>le);te===n.TEXTURE_3D||te===n.TEXTURE_2D_ARRAY?t.texImage3D(te,le,Q,ee,J,b.depth,0,$,W,null):t.texImage2D(te,le,Q,ee,J,0,$,W,null)}t.bindFramebuffer(n.FRAMEBUFFER,C),me(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ie,te,I.__webglTexture,0,st(b)):(te===n.TEXTURE_2D||te>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ie,te,I.__webglTexture,le),t.bindFramebuffer(n.FRAMEBUFFER,null)}function Lt(C,b,G){if(n.bindRenderbuffer(n.RENDERBUFFER,C),b.depthBuffer){const ie=b.depthTexture,te=ie&&ie.isDepthTexture?ie.type:null,le=m(b.stencilBuffer,te),$=b.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;me(b)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,st(b),le,b.width,b.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,st(b),le,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,le,b.width,b.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,$,n.RENDERBUFFER,C)}else{const ie=b.textures;for(let te=0;te<ie.length;te++){const le=ie[te],$=r.convert(le.format,le.colorSpace),W=r.convert(le.type),Q=y(le.internalFormat,$,W,le.normalized,le.colorSpace);me(b)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,st(b),Q,b.width,b.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,st(b),Q,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,Q,b.width,b.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Se(C,b,G){const ie=b.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,C),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const te=i.get(b.depthTexture);te.__renderTarget=b;const le=ie?b.depthTexture.image[0]:b.depthTexture.image;(!te.__webglTexture||le.width!==b.width||le.height!==b.height)&&(le.width=b.width,le.height=b.height,b.depthTexture.needsUpdate=!0),ie?ne(b.depthTexture,0):ae(b.depthTexture,0);const $=te.__webglTexture,W=st(b),Q=ie?n.TEXTURE_CUBE_MAP_POSITIVE_X+G:n.TEXTURE_2D,re=b.depthTexture.format===Xn?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(b.depthTexture.format===qn)me(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,re,Q,$,0,W):n.framebufferTexture2D(n.FRAMEBUFFER,re,Q,$,0);else if(b.depthTexture.format===Xn)me(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,re,Q,$,0,W):n.framebufferTexture2D(n.FRAMEBUFFER,re,Q,$,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function et(C){const b=i.get(C),G=C.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==C.depthTexture){const ie=C.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),ie){const te=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,ie.removeEventListener("dispose",te)};ie.addEventListener("dispose",te),b.__depthDisposeCallback=te}b.__boundDepthTexture=ie}if(C.depthTexture&&!b.__autoAllocateDepthBuffer)if(G)for(let ie=0;ie<6;ie++)Se(b.__webglFramebuffer[ie],C,ie);else C.texture.mipmaps.length>0?Se(b.__webglFramebuffer[0],C,0):Se(b.__webglFramebuffer,C,0);else if(G){b.__webglDepthbuffer=[];for(let ie=0;ie<6;ie++)if(t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[ie]),b.__webglDepthbuffer[ie]===void 0)b.__webglDepthbuffer[ie]=n.createRenderbuffer(),Lt(b.__webglDepthbuffer[ie],C,!1);else{const te=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,le=b.__webglDepthbuffer[ie];n.bindRenderbuffer(n.RENDERBUFFER,le),n.framebufferRenderbuffer(n.FRAMEBUFFER,te,n.RENDERBUFFER,le)}}else if(C.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=n.createRenderbuffer(),Lt(b.__webglDepthbuffer,C,!1);else{const te=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,le=b.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,le),n.framebufferRenderbuffer(n.FRAMEBUFFER,te,n.RENDERBUFFER,le)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function ft(C,b,G){const ie=i.get(C);b!==void 0&&He(ie.__webglFramebuffer,C,C.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),G!==void 0&&et(C)}function gt(C){const b=C.texture,G=i.get(C),ie=i.get(b);C.addEventListener("dispose",P),R(C);const te=C.textures,le=C.isWebGLCubeRenderTarget===!0,$=te.length>1;if($||(ie.__webglTexture===void 0&&(ie.__webglTexture=n.createTexture()),ie.__version=b.version,a.memory.textures++),le){G.__webglFramebuffer=[];for(let W=0;W<6;W++)if(b.mipmaps.length>0){G.__webglFramebuffer[W]=[];for(let Q=0;Q<b.mipmaps.length;Q++)G.__webglFramebuffer[W][Q]=n.createFramebuffer()}else G.__webglFramebuffer[W]=n.createFramebuffer()}else{if(b.mipmaps.length>0){G.__webglFramebuffer=[];for(let W=0;W<b.mipmaps.length;W++)G.__webglFramebuffer[W]=n.createFramebuffer()}else G.__webglFramebuffer=n.createFramebuffer();if($)for(let W=0,Q=te.length;W<Q;W++){const re=i.get(te[W]);re.__webglTexture===void 0&&(re.__webglTexture=n.createTexture(),a.memory.textures++)}if(C.samples>0&&me(C)===!1){G.__webglMultisampledFramebuffer=n.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let W=0;W<te.length;W++){const Q=te[W];G.__webglColorRenderbuffer[W]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,G.__webglColorRenderbuffer[W]);const re=r.convert(Q.format,Q.colorSpace),I=r.convert(Q.type),ee=y(Q.internalFormat,re,I,Q.normalized,Q.colorSpace,C.isXRRenderTarget===!0),J=st(C);n.renderbufferStorageMultisample(n.RENDERBUFFER,J,ee,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+W,n.RENDERBUFFER,G.__webglColorRenderbuffer[W])}n.bindRenderbuffer(n.RENDERBUFFER,null),C.depthBuffer&&(G.__webglDepthRenderbuffer=n.createRenderbuffer(),Lt(G.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(le){t.bindTexture(n.TEXTURE_CUBE_MAP,ie.__webglTexture),Be(n.TEXTURE_CUBE_MAP,b);for(let W=0;W<6;W++)if(b.mipmaps.length>0)for(let Q=0;Q<b.mipmaps.length;Q++)He(G.__webglFramebuffer[W][Q],C,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+W,Q);else He(G.__webglFramebuffer[W],C,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+W,0);T(b)?S(n.TEXTURE_CUBE_MAP):b.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),t.unbindTexture()}else if($){for(let W=0,Q=te.length;W<Q;W++){const re=te[W],I=i.get(re);let ee=n.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(ee=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ee,I.__webglTexture),Be(ee,re),He(G.__webglFramebuffer,C,re,n.COLOR_ATTACHMENT0+W,ee,0),T(re)&&S(ee)}t.unbindTexture()}else{let W=n.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(W=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(W,ie.__webglTexture),Be(W,b),b.mipmaps.length>0)for(let Q=0;Q<b.mipmaps.length;Q++)He(G.__webglFramebuffer[Q],C,b,n.COLOR_ATTACHMENT0,W,Q);else He(G.__webglFramebuffer,C,b,n.COLOR_ATTACHMENT0,W,0);T(b)?S(W):b.mipmaps.length>0&&n.texParameteri(W,n.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),t.unbindTexture()}C.depthBuffer&&et(C)}function O(C){const b=C.textures;for(let G=0,ie=b.length;G<ie;G++){const te=b[G];if(T(te)&&te.mipmapsAutoUpdate===!0){const le=A(C),$=i.get(te).__webglTexture;t.bindTexture(le,$),S(le),t.unbindTexture()}}}const wt=[];function it(C){if(C.samples>0){if(me(C)===!1){const b=C.textures,G=C.width,ie=C.height;let te=n.COLOR_BUFFER_BIT;const le=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,$=i.get(C),W=b.length>1;if(W)for(let re=0;re<b.length;re++)t.bindFramebuffer(n.FRAMEBUFFER,$.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+re,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,$.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+re,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,$.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,$.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,$.__webglFramebuffer);for(let re=0;re<b.length;re++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(te|=n.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(te|=n.STENCIL_BUFFER_BIT)),W){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,$.__webglColorRenderbuffer[re]);const I=i.get(b[re]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,I,0)}n.blitFramebuffer(0,0,G,ie,0,0,G,ie,te,n.NEAREST),l===!0&&(wt.length=0,wt.push(n.COLOR_ATTACHMENT0+re),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&wt.push(le),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,wt))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),W)for(let re=0;re<b.length;re++){t.bindFramebuffer(n.FRAMEBUFFER,$.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+re,n.RENDERBUFFER,$.__webglColorRenderbuffer[re]);const I=i.get(b[re]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,$.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+re,n.TEXTURE_2D,I,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,$.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&l){const b=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[b])}}}function st(C){return Math.min(s.maxSamples,C.samples)}function me(C){const b=i.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function xt(C){const b=a.render.frame;u.get(C)!==b&&(u.set(C,b),C.update())}function Le(C,b){const G=C.colorSpace,ie=C.format,te=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||G!==gr&&G!==Vn&&(Ze.getTransfer(G)===ot?(ie!==mn||te!==Kt)&&Ue("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):nt("WebGLTextures: Unsupported texture color space:",G)),b}function De(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=Ee,this.resetTextureUnits=q,this.getTextureUnits=j,this.setTextureUnits=ce,this.setTexture2D=ae,this.setTexture2DArray=pe,this.setTexture3D=he,this.setTextureCube=ne,this.rebindTextures=ft,this.setupRenderTarget=gt,this.updateRenderTargetMipmap=O,this.updateMultisampleRenderTarget=it,this.setupDepthRenderbuffer=et,this.setupFrameBufferTexture=He,this.useMultisampledRTT=me,this.dispose=F}function rx(n,e){function t(i,s=Vn){let r;const a=Ze.getTransfer(s);if(i===Kt)return n.UNSIGNED_BYTE;if(i===Co)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Lo)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Su)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Mu)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===_u)return n.BYTE;if(i===vu)return n.SHORT;if(i===ds)return n.UNSIGNED_SHORT;if(i===Ro)return n.INT;if(i===_n)return n.UNSIGNED_INT;if(i===an)return n.FLOAT;if(i===vn)return n.HALF_FLOAT;if(i===yu)return n.ALPHA;if(i===bu)return n.RGB;if(i===mn)return n.RGBA;if(i===qn)return n.DEPTH_COMPONENT;if(i===Xn)return n.DEPTH_STENCIL;if(i===Po)return n.RED;if(i===Do)return n.RED_INTEGER;if(i===ci)return n.RG;if(i===Io)return n.RG_INTEGER;if(i===No)return n.RGBA_INTEGER;if(i===rr||i===ar||i===or||i===cr)if(a===ot)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===rr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ar)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===or)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===cr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===rr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ar)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===or)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===cr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Ca||i===La||i===Pa||i===Da)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Ca)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===La)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Pa)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Da)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Ia||i===Na||i===Ua||i===Fa||i===Oa||i===pr||i===Ba)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Ia||i===Na)return a===ot?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Ua)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Fa)return r.COMPRESSED_R11_EAC;if(i===Oa)return r.COMPRESSED_SIGNED_R11_EAC;if(i===pr)return r.COMPRESSED_RG11_EAC;if(i===Ba)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===za||i===ka||i===Ga||i===Ha||i===Va||i===Wa||i===Xa||i===$a||i===qa||i===Ya||i===Ka||i===Za||i===Ja||i===Qa)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===za)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===ka)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Ga)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Ha)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Va)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Wa)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Xa)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===$a)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===qa)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ya)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Ka)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Za)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Ja)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Qa)return a===ot?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===ja||i===eo||i===to)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===ja)return a===ot?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===eo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===to)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===no||i===io||i===mr||i===so)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===no)return r.COMPRESSED_RED_RGTC1_EXT;if(i===io)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===mr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===so)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Fi?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}const ax=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,ox=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class cx{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const i=new Bu(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,i=new li({vertexShader:ax,fragmentShader:ox,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Mt(new _s(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class lx extends ui{constructor(e,t){super();const i=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,u=null,f=null,d=null,p=null,x=null;const _=typeof XRWebGLBinding<"u",g=new cx,h={},v=t.getContextAttributes();let T=null,S=null;const A=[],y=[],m=new Ke;let M=null,R=null;const w=new Yt;w.viewport=new _t;const L=new Yt;L.viewport=new _t;const P=[w,L],B=new Sf;let D=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let ae=A[K];return ae===void 0&&(ae=new Hr,A[K]=ae),ae.getTargetRaySpace()},this.getControllerGrip=function(K){let ae=A[K];return ae===void 0&&(ae=new Hr,A[K]=ae),ae.getGripSpace()},this.getHand=function(K){let ae=A[K];return ae===void 0&&(ae=new Hr,A[K]=ae),ae.getHandSpace()};function H(K){const ae=y.indexOf(K.inputSource);if(ae===-1)return;const pe=A[ae];pe!==void 0&&(pe.update(K.inputSource,K.frame,c||a),pe.dispatchEvent({type:K.type,data:K.inputSource}))}function k(){s.removeEventListener("select",H),s.removeEventListener("selectstart",H),s.removeEventListener("selectend",H),s.removeEventListener("squeeze",H),s.removeEventListener("squeezestart",H),s.removeEventListener("squeezeend",H),s.removeEventListener("end",k),s.removeEventListener("inputsourceschange",Y);for(let K=0;K<A.length;K++){const ae=y[K];ae!==null&&(y[K]=null,A[K].disconnect(ae))}D=null,F=null,g.reset();for(const K in h)delete h[K];if(e.setRenderTarget(T),p=null,d=null,f=null,s=null,S=null,Ee.stop(),i.isPresenting=!1,e.setPixelRatio(M),e.setSize(m.width,m.height,!1),R!==null){const K=R.camera;K.fov=R.fov,K.zoom=R.zoom,K.updateProjectionMatrix(),R=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,i.isPresenting===!0&&Ue("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){o=K,i.isPresenting===!0&&Ue("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return f===null&&_&&(f=new XRWebGLBinding(s,t)),f},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(K){if(s=K,s!==null){if(T=e.getRenderTarget(),s.addEventListener("select",H),s.addEventListener("selectstart",H),s.addEventListener("selectend",H),s.addEventListener("squeeze",H),s.addEventListener("squeezestart",H),s.addEventListener("squeezeend",H),s.addEventListener("end",k),s.addEventListener("inputsourceschange",Y),v.xrCompatible!==!0&&await t.makeXRCompatible(),M=e.getPixelRatio(),e.getSize(m),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let pe=null,he=null,ne=null;v.depth&&(ne=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,pe=v.stencil?Xn:qn,he=v.stencil?Fi:_n);const ye={colorFormat:t.RGBA8,depthFormat:ne,scaleFactor:r};f=this.getBinding(),d=f.createProjectionLayer(ye),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),S=new gn(d.textureWidth,d.textureHeight,{format:mn,type:Kt,depthTexture:new Oi(d.textureWidth,d.textureHeight,he,void 0,void 0,void 0,void 0,void 0,void 0,pe),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{const pe={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,pe),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),S=new gn(p.framebufferWidth,p.framebufferHeight,{format:mn,type:Kt,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Ee.setContext(s),Ee.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function Y(K){for(let ae=0;ae<K.removed.length;ae++){const pe=K.removed[ae],he=y.indexOf(pe);he>=0&&(y[he]=null,A[he].disconnect(pe))}for(let ae=0;ae<K.added.length;ae++){const pe=K.added[ae];let he=y.indexOf(pe);if(he===-1){for(let ye=0;ye<A.length;ye++)if(ye>=y.length){y.push(pe),he=ye;break}else if(y[ye]===null){y[ye]=pe,he=ye;break}if(he===-1)break}const ne=A[he];ne&&ne.connect(pe)}}function N(K,ae){ae===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(ae.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(s===null)return;let ae=K.near,pe=K.far;g.texture!==null&&(g.depthNear>0&&(ae=g.depthNear),g.depthFar>0&&(pe=g.depthFar)),B.near=L.near=w.near=ae,B.far=L.far=w.far=pe,(D!==B.near||F!==B.far)&&(s.updateRenderState({depthNear:B.near,depthFar:B.far}),D=B.near,F=B.far),B.layers.mask=K.layers.mask|6,w.layers.mask=B.layers.mask&-5,L.layers.mask=B.layers.mask&-3;const he=K.parent,ne=B.cameras;N(B,he);for(let ye=0;ye<ne.length;ye++)N(ne[ye],he);B.projectionMatrix.copy(w.projectionMatrix),B.projectionMatrixInverse.copy(w.projectionMatrixInverse),R===null&&K.isPerspectiveCamera&&(R={camera:K,fov:K.fov,zoom:K.zoom}),q(K,B,he)};function q(K,ae,pe){pe===null?K.matrix.copy(ae.matrixWorld):(K.matrix.copy(pe.matrixWorld),K.matrix.invert(),K.matrix.multiply(ae.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(ae.projectionMatrix),K.projectionMatrixInverse.copy(ae.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=ao*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return B},this.getFoveation=function(){if(!(d===null&&p===null))return l},this.setFoveation=function(K){l=K,d!==null&&(d.fixedFoveation=K),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=K)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(B)},this.getCameraTexture=function(K){return h[K]};let j=null;function ce(K,ae){if(u=ae.getViewerPose(c||a),x=ae,u!==null){const pe=u.views;p!==null&&(e.setRenderTargetFramebuffer(S,p.framebuffer),e.setRenderTarget(S));let he=!1;pe.length!==B.cameras.length&&(B.cameras.length=0,he=!0);for(let Me=0;Me<pe.length;Me++){const Be=pe[Me];let ze=null;if(p!==null)ze=p.getViewport(Be);else{const rt=f.getViewSubImage(d,Be);ze=rt.viewport,Me===0&&(e.setRenderTargetTextures(S,rt.colorTexture,rt.depthStencilTexture),e.setRenderTarget(S))}let Ne=P[Me];Ne===void 0&&(Ne=new Yt,Ne.layers.enable(Me),Ne.viewport=new _t,P[Me]=Ne),Ne.matrix.fromArray(Be.transform.matrix),Ne.matrix.decompose(Ne.position,Ne.quaternion,Ne.scale),Ne.projectionMatrix.fromArray(Be.projectionMatrix),Ne.projectionMatrixInverse.copy(Ne.projectionMatrix).invert(),Ne.viewport.set(ze.x,ze.y,ze.width,ze.height),Me===0&&(B.matrix.copy(Ne.matrix),B.matrix.decompose(B.position,B.quaternion,B.scale)),he===!0&&B.cameras.push(Ne)}const ne=s.enabledFeatures;if(ne&&ne.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){f=i.getBinding();const Me=f.getDepthInformation(pe[0]);Me&&Me.isValid&&Me.texture&&g.init(Me,s.renderState)}if(ne&&ne.includes("camera-access")&&_){e.state.unbindTexture(),f=i.getBinding();for(let Me=0;Me<pe.length;Me++){const Be=pe[Me].camera;if(Be){let ze=h[Be];ze||(ze=new Bu,h[Be]=ze);const Ne=f.getCameraImage(Be);ze.sourceTexture=Ne}}}}for(let pe=0;pe<A.length;pe++){const he=y[pe],ne=A[pe];he!==null&&ne!==void 0&&ne.update(he,ae,c||a)}j&&j(K,ae),ae.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ae}),x=null}const Ee=new Xu;Ee.setAnimationLoop(ce),this.setAnimationLoop=function(K){j=K},this.dispose=function(){}}}const ux=new lt,td=new Oe;td.set(-1,0,0,0,1,0,0,0,1);function dx(n,e){function t(g,h){g.matrixAutoUpdate===!0&&g.updateMatrix(),h.value.copy(g.matrix)}function i(g,h){h.color.getRGB(g.fogColor.value,zu(n)),h.isFog?(g.fogNear.value=h.near,g.fogFar.value=h.far):h.isFogExp2&&(g.fogDensity.value=h.density)}function s(g,h,v,T,S){h.isNodeMaterial?h.uniformsNeedUpdate=!1:h.isMeshBasicMaterial?r(g,h):h.isMeshLambertMaterial?(r(g,h),h.envMap&&(g.envMapIntensity.value=h.envMapIntensity)):h.isMeshToonMaterial?(r(g,h),f(g,h)):h.isMeshPhongMaterial?(r(g,h),u(g,h),h.envMap&&(g.envMapIntensity.value=h.envMapIntensity)):h.isMeshStandardMaterial?(r(g,h),d(g,h),h.isMeshPhysicalMaterial&&p(g,h,S)):h.isMeshMatcapMaterial?(r(g,h),x(g,h)):h.isMeshDepthMaterial?r(g,h):h.isMeshDistanceMaterial?(r(g,h),_(g,h)):h.isMeshNormalMaterial?r(g,h):h.isLineBasicMaterial?(a(g,h),h.isLineDashedMaterial&&o(g,h)):h.isPointsMaterial?l(g,h,v,T):h.isSpriteMaterial?c(g,h):h.isShadowMaterial?(g.color.value.copy(h.color),g.opacity.value=h.opacity):h.isShaderMaterial&&(h.uniformsNeedUpdate=!1)}function r(g,h){g.opacity.value=h.opacity,h.color&&g.diffuse.value.copy(h.color),h.emissive&&g.emissive.value.copy(h.emissive).multiplyScalar(h.emissiveIntensity),h.map&&(g.map.value=h.map,t(h.map,g.mapTransform)),h.alphaMap&&(g.alphaMap.value=h.alphaMap,t(h.alphaMap,g.alphaMapTransform)),h.bumpMap&&(g.bumpMap.value=h.bumpMap,t(h.bumpMap,g.bumpMapTransform),g.bumpScale.value=h.bumpScale,h.side===Wt&&(g.bumpScale.value*=-1)),h.normalMap&&(g.normalMap.value=h.normalMap,t(h.normalMap,g.normalMapTransform),g.normalScale.value.copy(h.normalScale),h.side===Wt&&g.normalScale.value.negate()),h.displacementMap&&(g.displacementMap.value=h.displacementMap,t(h.displacementMap,g.displacementMapTransform),g.displacementScale.value=h.displacementScale,g.displacementBias.value=h.displacementBias),h.emissiveMap&&(g.emissiveMap.value=h.emissiveMap,t(h.emissiveMap,g.emissiveMapTransform)),h.specularMap&&(g.specularMap.value=h.specularMap,t(h.specularMap,g.specularMapTransform)),h.alphaTest>0&&(g.alphaTest.value=h.alphaTest);const v=e.get(h),T=v.envMap,S=v.envMapRotation;T&&(g.envMap.value=T,g.envMapRotation.value.setFromMatrix4(ux.makeRotationFromEuler(S)).transpose(),T.isCubeTexture&&T.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(td),g.reflectivity.value=h.reflectivity,g.ior.value=h.ior,g.refractionRatio.value=h.refractionRatio),h.lightMap&&(g.lightMap.value=h.lightMap,g.lightMapIntensity.value=h.lightMapIntensity,t(h.lightMap,g.lightMapTransform)),h.aoMap&&(g.aoMap.value=h.aoMap,g.aoMapIntensity.value=h.aoMapIntensity,t(h.aoMap,g.aoMapTransform))}function a(g,h){g.diffuse.value.copy(h.color),g.opacity.value=h.opacity,h.map&&(g.map.value=h.map,t(h.map,g.mapTransform))}function o(g,h){g.dashSize.value=h.dashSize,g.totalSize.value=h.dashSize+h.gapSize,g.scale.value=h.scale}function l(g,h,v,T){g.diffuse.value.copy(h.color),g.opacity.value=h.opacity,g.size.value=h.size*v,g.scale.value=T*.5,h.map&&(g.map.value=h.map,t(h.map,g.uvTransform)),h.alphaMap&&(g.alphaMap.value=h.alphaMap,t(h.alphaMap,g.alphaMapTransform)),h.alphaTest>0&&(g.alphaTest.value=h.alphaTest)}function c(g,h){g.diffuse.value.copy(h.color),g.opacity.value=h.opacity,g.rotation.value=h.rotation,h.map&&(g.map.value=h.map,t(h.map,g.mapTransform)),h.alphaMap&&(g.alphaMap.value=h.alphaMap,t(h.alphaMap,g.alphaMapTransform)),h.alphaTest>0&&(g.alphaTest.value=h.alphaTest)}function u(g,h){g.specular.value.copy(h.specular),g.shininess.value=Math.max(h.shininess,1e-4)}function f(g,h){h.gradientMap&&(g.gradientMap.value=h.gradientMap)}function d(g,h){g.metalness.value=h.metalness,h.metalnessMap&&(g.metalnessMap.value=h.metalnessMap,t(h.metalnessMap,g.metalnessMapTransform)),g.roughness.value=h.roughness,h.roughnessMap&&(g.roughnessMap.value=h.roughnessMap,t(h.roughnessMap,g.roughnessMapTransform)),h.envMap&&(g.envMapIntensity.value=h.envMapIntensity)}function p(g,h,v){g.ior.value=h.ior,h.diffuseRoughness>0&&(g.diffuseRoughness.value=h.diffuseRoughness,h.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=h.diffuseRoughnessMap,t(h.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),h.sheen>0&&(g.sheenColor.value.copy(h.sheenColor).multiplyScalar(h.sheen),g.sheenRoughness.value=h.sheenRoughness,h.sheenColorMap&&(g.sheenColorMap.value=h.sheenColorMap,t(h.sheenColorMap,g.sheenColorMapTransform)),h.sheenRoughnessMap&&(g.sheenRoughnessMap.value=h.sheenRoughnessMap,t(h.sheenRoughnessMap,g.sheenRoughnessMapTransform))),h.clearcoat>0&&(g.clearcoat.value=h.clearcoat,g.clearcoatRoughness.value=h.clearcoatRoughness,h.clearcoatMap&&(g.clearcoatMap.value=h.clearcoatMap,t(h.clearcoatMap,g.clearcoatMapTransform)),h.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=h.clearcoatRoughnessMap,t(h.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),h.clearcoatNormalMap&&(g.clearcoatNormalMap.value=h.clearcoatNormalMap,t(h.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(h.clearcoatNormalScale),h.side===Wt&&g.clearcoatNormalScale.value.negate())),h.dispersion>0&&(g.dispersion.value=h.dispersion),h.retroreflectivity>0&&(g.retroreflectivity.value=h.retroreflectivity),h.iridescence>0&&(g.iridescence.value=h.iridescence,g.iridescenceIOR.value=h.iridescenceIOR,g.iridescenceThicknessMinimum.value=h.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=h.iridescenceThicknessMaximum,h.iridescenceMap&&(g.iridescenceMap.value=h.iridescenceMap,t(h.iridescenceMap,g.iridescenceMapTransform)),h.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=h.iridescenceThicknessMap,t(h.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),h.transmission>0&&(g.transmission.value=h.transmission,g.transmissionSamplerMap.value=v.texture,g.transmissionSamplerSize.value.set(v.width,v.height),h.transmissionMap&&(g.transmissionMap.value=h.transmissionMap,t(h.transmissionMap,g.transmissionMapTransform)),g.thickness.value=h.thickness,h.thicknessMap&&(g.thicknessMap.value=h.thicknessMap,t(h.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=h.attenuationDistance,g.attenuationColor.value.copy(h.attenuationColor)),h.anisotropy>0&&(g.anisotropyVector.value.set(h.anisotropy*Math.cos(h.anisotropyRotation),h.anisotropy*Math.sin(h.anisotropyRotation)),h.anisotropyMap&&(g.anisotropyMap.value=h.anisotropyMap,t(h.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=h.specularIntensity,g.specularColor.value.copy(h.specularColor),h.specularColorMap&&(g.specularColorMap.value=h.specularColorMap,t(h.specularColorMap,g.specularColorMapTransform)),h.specularIntensityMap&&(g.specularIntensityMap.value=h.specularIntensityMap,t(h.specularIntensityMap,g.specularIntensityMapTransform))}function x(g,h){h.matcap&&(g.matcap.value=h.matcap)}function _(g,h){const v=e.get(h).light;g.referencePosition.value.setFromMatrixPosition(v.matrixWorld),g.nearDistance.value=v.shadow.camera.near,g.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function hx(n,e,t,i){let s={},r={};function a(v,T){const S=T.program;i.uniformBlockBinding(v,S,s[v.id])}function o(v,T){let S=s[v.id];S===void 0&&(x(v),S=l(v),s[v.id]=S,v.addEventListener("dispose",g));const A=T.program;i.updateUBOMapping(v,A);const y=e.render.frame;r[v.id]!==y&&(c(v),r[v.id]=y)}function l(v){const T=n.createBuffer(),S=v.__size,A=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,T),n.bufferData(n.UNIFORM_BUFFER,S,A),n.bindBuffer(n.UNIFORM_BUFFER,null),T}function c(v){const T=s[v.id],S=v.uniforms,A=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,T);for(let y=0,m=S.length;y<m;y++){const M=S[y];if(Array.isArray(M))for(let R=0,w=M.length;R<w;R++)u(M[R],y,R,A);else u(M,y,0,A)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function u(v,T,S,A){if(d(v,T,S,A)===!0){const y=v.__offset,m=v.value;if(Array.isArray(m)){let M=0;for(let R=0;R<m.length;R++){const w=m[R],L=_(w,!0);f(w,v.__data,M),M+=L.storage/Float32Array.BYTES_PER_ELEMENT}}else f(m,v.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,y,v.__data)}}function f(v,T,S){typeof v=="number"||typeof v=="boolean"?T[S]=v:v.isMatrix3?(T[S]=v.elements[0],T[S+1]=v.elements[1],T[S+2]=v.elements[2],T[S+3]=0,T[S+4]=v.elements[3],T[S+5]=v.elements[4],T[S+6]=v.elements[5],T[S+7]=0,T[S+8]=v.elements[6],T[S+9]=v.elements[7],T[S+10]=v.elements[8],T[S+11]=0):ArrayBuffer.isView(v)?T.set(v.subarray(0,T.length-S),S):v.toArray(T,S)}function d(v,T,S,A){const y=v.value,m=T+"_"+S;if(Array.isArray(y)){A[m]===void 0&&(A[m]=[]);const M=A[m];let R=!1;for(let w=0;w<y.length;w++)p(y[w],M,w)===!0&&(R=!0);return R}return p(y,A,m)}function p(v,T,S){if(T[S]===void 0)return typeof v=="number"||typeof v=="boolean"?T[S]=v:ArrayBuffer.isView(v)?T[S]=v.slice():T[S]=v.clone(),!0;{const A=T[S];if(typeof v=="number"||typeof v=="boolean"){if(A!==v)return T[S]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(A.equals(v)===!1)return A.copy(v),!0}}return!1}function x(v){const T=v.uniforms;let S=0;const A=16;for(let m=0,M=T.length;m<M;m++){const R=Array.isArray(T[m])?T[m]:[T[m]];for(let w=0,L=R.length;w<L;w++){const P=R[w],B=Array.isArray(P.value)?P.value:[P.value],D=Array.isArray(T[m])||Array.isArray(P.value);let F=S;for(let k=0,Y=B.length;k<Y;k++){const N=B[k],q=_(N,D),j=S%A,ce=j%q.boundary,Ee=j+ce;S+=ce,Ee!==0&&A-Ee<q.storage&&(S+=A-Ee),k===0&&(F=S),S+=q.storage}const H=P.type==="int"?Int32Array:P.type==="uint"?Uint32Array:Float32Array;P.__data=new H((S-F)/Float32Array.BYTES_PER_ELEMENT),P.__offset=F}}const y=S%A;return y>0&&(S+=A-y),v.__size=S,v.__cache={},this}function _(v,T){const S={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(S.boundary=4,S.storage=4):v.isVector2?(S.boundary=8,S.storage=8):v.isVector3||v.isColor?(S.boundary=16,S.storage=12):v.isVector4?(S.boundary=16,S.storage=16):v.isMatrix3?(S.boundary=16,S.storage=48):v.isMatrix4?(S.boundary=16,S.storage=64):v.isTexture?Ue("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(S.boundary=16,S.storage=v.byteLength):Ue("WebGLRenderer: Unsupported uniform value type.",v),T===!0&&(S.boundary=16,S.storage=Math.ceil(S.storage/16)*16),S}function g(v){const T=v.target;T.removeEventListener("dispose",g),n.deleteBuffer(s[T.id]),delete s[T.id],delete r[T.id]}function h(){for(const v in s)n.deleteBuffer(s[v]);s={},r={}}return{bind:a,update:o,dispose:h}}const fx=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let un=null;function px(){return un===null&&(un=new Nu(fx,16,16,ci,vn),un.name="DFG_LUT",un.minFilter=Ht,un.magFilter=Ht,un.wrapS=Pn,un.wrapT=Pn,un.generateMipmaps=!1,un.needsUpdate=!0),un}class mx{constructor(e={}){const{canvas:t=Ph(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:d=!1,outputBufferType:p=Kt}=e;this.isWebGLRenderer=!0;let x;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");x=i.getContextAttributes().alpha}else x=a;const _=p,g=new Set([No,Io,Do]),h=new Set([Kt,_n,ds,Fi,Co,Lo]),v=new Uint32Array(4),T=new Int32Array(4),S={textures:[],min:[],max:[],resolution:[]};let A=null,y=null;const m=[],M=[];let R=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=In,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const w=this;let L=!1,P=null,B=null,D=null,F=null;this._outputColorSpace=Qt;let H=0,k=0,Y=null,N=-1,q=null;const j=new _t,ce=new _t;let Ee=null;const K=new Ie(0);let ae=0,pe=t.width,he=t.height,ne=1,ye=null,Xe=null;const Me=new _t(0,0,pe,he),Be=new _t(0,0,pe,he);let ze=!1;const Ne=new fs,rt=new Bo;let Qe=!1,ht=!1;const He=new lt,Lt=new z,Se=new _t,et={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let ft=!1;function gt(){return Y===null?ne:1}let O=i;function wt(E,U){return t.getContext(E,U)}let it,st,me,xt,Le,De,C,b,G,ie,te,le,$,W,Q,re,I,ee,J,ue,se,de,Re;try{const E={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:f};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Ao}`),t.addEventListener("webglcontextlost",Pe,!1),t.addEventListener("webglcontextrestored",ke,!1),t.addEventListener("webglcontextcreationerror",xe,!1),O===null){const U="webgl2";if(O=wt(U,E),O===null)throw wt(U)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ve()}catch(E){throw t.removeEventListener("webglcontextlost",Pe,!1),t.removeEventListener("webglcontextrestored",ke,!1),t.removeEventListener("webglcontextcreationerror",xe,!1),nt("WebGLRenderer: "+E.message),E}function Ve(){it=new _g(O),it.init(),se=new rx(O,it),st=new og(O,it,e,se),me=new ix(O,it),st.reversedDepthBuffer&&d&&me.buffers.depth.setReversed(!0),B=O.createFramebuffer(),D=O.createFramebuffer(),F=O.createFramebuffer(),xt=new Mg(O),Le=new V0,De=new sx(O,it,me,Le,st,se,xt),C=new xg(w),b=new bf(O),de=new rg(O,b),G=new vg(O,b,xt,de),ie=new bg(O,G,b,de,xt),ee=new yg(O,st,De),Q=new cg(Le),te=new H0(w,C,it,st,de,Q),le=new dx(w,Le),$=new X0,W=new J0(it),I=new sg(w,C,me,ie,x,l),re=new nx(w,ie,st),Re=new hx(O,xt,st,me),J=new ag(O,it,xt),ue=new Sg(O,it,xt),xt.programs=te.programs,w.capabilities=st,w.extensions=it,w.properties=Le,w.renderLists=$,w.shadowMap=re,w.state=me,w.info=xt}_!==Kt&&(R=new wg(_,t.width,t.height,o,s,r));const oe=new lx(w,O);this.xr=oe,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){const E=it.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){const E=it.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return ne},this.setPixelRatio=function(E){E!==void 0&&(ne=E,this.setSize(pe,he,!1))},this.getSize=function(E){return E.set(pe,he)},this.setSize=function(E,U,Z=!0){if(oe.isPresenting){Ue("WebGLRenderer: Can't change size while VR device is presenting.");return}pe=E,he=U,t.width=Math.floor(E*ne),t.height=Math.floor(U*ne),Z===!0&&(t.style.width=E+"px",t.style.height=U+"px"),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,E,U)},this.getDrawingBufferSize=function(E){return E.set(pe*ne,he*ne).floor()},this.setDrawingBufferSize=function(E,U,Z){pe=E,he=U,ne=Z,t.width=Math.floor(E*Z),t.height=Math.floor(U*Z),this.setViewport(0,0,E,U)},this.setEffects=function(E){if(_===Kt){nt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let U=0;U<E.length;U++)if(E[U].isOutputPass===!0){Ue("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(j)},this.getViewport=function(E){return E.copy(Me)},this.setViewport=function(E,U,Z,V){E.isVector4?Me.set(E.x,E.y,E.z,E.w):Me.set(E,U,Z,V),me.viewport(j.copy(Me).multiplyScalar(gt()).round())},this.getScissor=function(E){return E.copy(Be)},this.setScissor=function(E,U,Z,V){E.isVector4?Be.set(E.x,E.y,E.z,E.w):Be.set(E,U,Z,V),me.scissor(ce.copy(Be).multiplyScalar(gt()).round())},this.getScissorTest=function(){return ze},this.setScissorTest=function(E){me.setScissorTest(ze=E)},this.setOpaqueSort=function(E){ye=E},this.setTransparentSort=function(E){Xe=E},this.getClearColor=function(E){return E.copy(I.getClearColor())},this.setClearColor=function(){I.setClearColor(...arguments)},this.getClearAlpha=function(){return I.getClearAlpha()},this.setClearAlpha=function(){I.setClearAlpha(...arguments)},this.clear=function(E=!0,U=!0,Z=!0){let V=0;if(E){let X=!1;if(Y!==null){const ge=Y.texture.format;X=g.has(ge)}if(X){const ge=Y.texture.type,be=h.has(ge),fe=I.getClearColor(),ve=I.getClearAlpha(),Ae=fe.r,Fe=fe.g,qe=fe.b;be?(v[0]=Ae,v[1]=Fe,v[2]=qe,v[3]=ve,O.clearBufferuiv(O.COLOR,0,v)):(T[0]=Ae,T[1]=Fe,T[2]=qe,T[3]=ve,O.clearBufferiv(O.COLOR,0,T))}else V|=O.COLOR_BUFFER_BIT}U&&(V|=O.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Z&&(V|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),V!==0&&O.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(E){E.setRenderer(this),P=E},this.dispose=function(){t.removeEventListener("webglcontextlost",Pe,!1),t.removeEventListener("webglcontextrestored",ke,!1),t.removeEventListener("webglcontextcreationerror",xe,!1),I.dispose(),$.dispose(),W.dispose(),De.dispose(),Le.dispose(),C.dispose(),ie.dispose(),G.dispose(),de.dispose(),Re.dispose(),te.dispose(),oe.dispose(),oe.removeEventListener("sessionstart",Zo),oe.removeEventListener("sessionend",Jo),Zn.stop()};function Pe(E){E.preventDefault(),hc("WebGLRenderer: Context Lost."),L=!0}function ke(){hc("WebGLRenderer: Context Restored."),L=!1;const E=xt.autoReset,U=re.enabled,Z=re.autoUpdate,V=re.needsUpdate,X=re.type;Ve(),xt.autoReset=E,re.enabled=U,re.autoUpdate=Z,re.needsUpdate=V,re.type=X}function xe(E){nt("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function at(E){const U=E.target;U.removeEventListener("dispose",at),Tt(U)}function Tt(E){Un(E),Le.remove(E)}function Un(E){const U=Le.get(E).programs;U!==void 0&&(U.forEach(function(Z){te.releaseProgram(Z)}),E.isShaderMaterial&&te.releaseShaderCache(E))}this.renderBufferDirect=function(E,U,Z,V,X,ge){U===null&&(U=et);const be=X.isMesh&&X.matrixWorld.determinantAffine()<0,fe=Gd(E,U,Z,V,X);me.setMaterial(V,be);let ve=Z.index,Ae=1;if(V.wireframe===!0){if(ve=G.getWireframeAttribute(Z),ve===void 0)return;Ae=2}const Fe=Z.drawRange,qe=Z.attributes.position;let we=Fe.start*Ae,Ye=(Fe.start+Fe.count)*Ae;ge!==null&&(we=Math.max(we,ge.start*Ae),Ye=Math.min(Ye,(ge.start+ge.count)*Ae)),ve!==null?(we=Math.max(we,0),Ye=Math.min(Ye,ve.count)):qe!=null&&(we=Math.max(we,0),Ye=Math.min(Ye,qe.count));const vt=Ye-we;if(vt<0||vt===1/0)return;de.setup(X,V,fe,Z,ve);let dt,ut=J;if(ve!==null&&(dt=b.get(ve),ut=ue,ut.setIndex(dt)),X.isMesh)V.wireframe===!0?(me.setLineWidth(V.wireframeLinewidth*gt()),ut.setMode(O.LINES)):ut.setMode(O.TRIANGLES);else if(X.isLine){let Nt=V.linewidth;Nt===void 0&&(Nt=1),me.setLineWidth(Nt*gt()),X.isLineSegments?ut.setMode(O.LINES):X.isLineLoop?ut.setMode(O.LINE_LOOP):ut.setMode(O.LINE_STRIP)}else X.isPoints?ut.setMode(O.POINTS):X.isSprite&&ut.setMode(O.TRIANGLES);if(X.isBatchedMesh)if(it.get("WEBGL_multi_draw"))ut.renderMultiDraw(X._multiDrawStarts,X._multiDrawCounts,X._multiDrawCount);else{const Nt=X._multiDrawStarts,Te=X._multiDrawCounts,Bt=X._multiDrawCount,tt=ve?b.get(ve).bytesPerElement:1,Jn=Le.get(V).currentProgram.getUniforms();for(let Ut=0;Ut<Bt;Ut++)Jn.setValue(O,"_gl_DrawID",Ut),ut.render(Nt[Ut]/tt,Te[Ut])}else if(X.isInstancedMesh)ut.renderInstances(we,vt,X.count);else if(Z.isInstancedBufferGeometry){const Nt=Z._maxInstanceCount!==void 0?Z._maxInstanceCount:1/0,Te=Math.min(Z.instanceCount,Nt);ut.renderInstances(we,vt,Te)}else ut.render(we,vt)};function Ko(E,U,Z,V){P!==null&&E.isNodeMaterial&&P.setObject(V,E),Qe===!0&&Q.setState(E,Z,!1),E.transparent===!0&&E.side===Ln&&E.forceSinglePass===!1?(E.side=Wt,E.needsUpdate=!0,Wi(E,U,V),E.side=oi,E.needsUpdate=!0,Wi(E,U,V),E.side=Ln):Wi(E,U,V)}this.compile=function(E,U,Z=null){Z===null&&(Z=E),P!==null&&P.renderStart(E,U,Z),y=W.get(Z),y.init(U),M.push(y),Z.traverseVisible(function(X){X.isLight&&X.layers.test(U.layers)&&(y.pushLight(X),X.castShadow&&y.pushShadow(X))}),E!==Z&&E.traverseVisible(function(X){X.isLight&&X.layers.test(U.layers)&&(y.pushLight(X),X.castShadow&&y.pushShadow(X))}),y.setupLights(),P!==null&&P.updateLights(y.state.lightsArray),ht=this.localClippingEnabled,Qe=Q.init(this.clippingPlanes,ht),Qe===!0&&Q.setGlobalState(this.clippingPlanes,U),P!==null&&re.render(y.state.shadowsArray,Z,U);const V=new Set;return E.traverse(function(X){if(!(X.isMesh||X.isPoints||X.isLine||X.isSprite))return;const ge=X.material;if(ge)if(Array.isArray(ge))for(let be=0;be<ge.length;be++){const fe=ge[be];Ko(fe,Z,U,X),V.add(fe)}else Ko(ge,Z,U,X),V.add(ge)}),y=M.pop(),P!==null&&P.renderEnd(),V},this.compileAsync=function(E,U,Z=null){const V=this.compile(E,U,Z);return new Promise(X=>{function ge(){if(V.forEach(function(be){const ve=Le.get(be).currentProgram;(ve===void 0||ve.isReady())&&V.delete(be)}),V.size===0){X(E);return}setTimeout(ge,10)}it.get("KHR_parallel_shader_compile")!==null?ge():setTimeout(ge,10)})};let Cr=null;function zd(E){Cr&&Cr(E)}function Zo(){Zn.stop()}function Jo(){Zn.start()}const Zn=new Xu;Zn.setAnimationLoop(zd),typeof self<"u"&&Zn.setContext(self),this.setAnimationLoop=function(E){Cr=E,oe.setAnimationLoop(E),E===null?Zn.stop():Zn.start()},oe.addEventListener("sessionstart",Zo),oe.addEventListener("sessionend",Jo),this.render=function(E,U){if(U!==void 0&&U.isCamera!==!0){nt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;P!==null&&P.renderStart(E,U);const Z=oe.enabled===!0&&oe.isPresenting===!0,V=R!==null&&(Y===null||Z)&&R.begin(w,Y);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),oe.enabled===!0&&oe.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(oe.cameraAutoUpdate===!0&&oe.updateCamera(U),U=oe.getCamera()),E.isScene===!0&&E.onBeforeRender(w,E,U,Y),y=W.get(E,M.length),y.init(U),y.state.textureUnits=De.getTextureUnits(),M.push(y),He.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),U.isArrayCamera?rt.setFromArrayCamera(U):Ne.setFromProjectionMatrix(He,on,U.reversedDepth),ht=this.localClippingEnabled,Qe=Q.init(this.clippingPlanes,ht),A=$.get(E,m.length),A.init(),m.push(A),this.info.render.frame++,oe.enabled===!0&&oe.isPresenting===!0){const be=w.xr.getDepthSensingMesh();be!==null&&Lr(be,U,-1/0,w.sortObjects)}Lr(E,U,0,w.sortObjects),A.finish(),P!==null&&P.updateLights(y.state.lightsArray),w.sortObjects===!0&&A.sort(ye,Xe),ft=oe.enabled===!1||oe.isPresenting===!1||oe.hasDepthSensing()===!1,ft&&I.addToRenderList(A,E),this.info.autoReset===!0&&this.info.reset(),Qe===!0&&Q.beginShadows();const X=y.state.shadowsArray;if(re.render(X,E,U),Qe===!0&&Q.endShadows(),(V&&R.hasRenderPass())===!1){const be=A.opaque,fe=A.transmissive;if(y.setupLights(),U.isArrayCamera){const ve=U.cameras;if(fe.length>0)for(let Ae=0,Fe=ve.length;Ae<Fe;Ae++){const qe=ve[Ae];jo(be,fe,E,qe)}ft&&I.render(E);for(let Ae=0,Fe=ve.length;Ae<Fe;Ae++){const qe=ve[Ae];Qo(A,E,qe,qe.viewport)}}else fe.length>0&&jo(be,fe,E,U),ft&&I.render(E),Qo(A,E,U)}Y!==null&&k===0&&(De.updateMultisampleRenderTarget(Y),De.updateRenderTargetMipmap(Y)),V&&R.end(w),E.isScene===!0&&E.onAfterRender(w,E,U),de.resetDefaultState(),N=-1,q=null,M.pop(),M.length>0?(y=M[M.length-1],De.setTextureUnits(y.state.textureUnits),Qe===!0&&Q.setGlobalState(w.clippingPlanes,y.state.camera)):y=null,m.pop(),m.length>0?A=m[m.length-1]:A=null,P!==null&&P.renderEnd()};function Lr(E,U,Z,V){if(E.visible===!1)return;if(E.layers.test(U.layers)){if(E.isGroup)Z=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(U);else if(E.isLight)y.pushLight(E),E.castShadow&&y.pushShadow(E);else if(E.isSprite){const be=U.isArrayCamera?rt:Ne;if(!E.frustumCulled||E.intersectsFrustum(be)){V&&Se.setFromMatrixPosition(E.matrixWorld).applyMatrix4(He);const fe=ie.update(E),ve=E.material;ve.visible&&A.push(E,fe,ve,Z,Se.z,null,U)}}else if(E.isMesh||E.isLine||E.isPoints){const be=U.isArrayCamera?rt:Ne;if(!E.frustumCulled||E.intersectsFrustum(be)){const fe=ie.update(E),ve=E.material;if(V&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Se.copy(E.boundingSphere.center)):(fe.boundingSphere===null&&fe.computeBoundingSphere(),Se.copy(fe.boundingSphere.center)),Se.applyMatrix4(E.matrixWorld).applyMatrix4(He)),Array.isArray(ve)){const Ae=fe.groups;for(let Fe=0,qe=Ae.length;Fe<qe;Fe++){const we=Ae[Fe],Ye=ve[we.materialIndex];Ye&&Ye.visible&&A.push(E,fe,Ye,Z,Se.z,we,U)}}else ve.visible&&A.push(E,fe,ve,Z,Se.z,null,U)}}}const ge=E.children;for(let be=0,fe=ge.length;be<fe;be++)Lr(ge[be],U,Z,V)}function Qo(E,U,Z,V){const{opaque:X,transmissive:ge,transparent:be}=E;y.setupLightsView(Z),Qe===!0&&Q.setGlobalState(w.clippingPlanes,Z),V&&me.viewport(j.copy(V)),X.length>0&&Ms(X,U,Z),ge.length>0&&Ms(ge,U,Z),be.length>0&&Ms(be,U,Z),me.buffers.depth.setTest(!0),me.buffers.depth.setMask(!0),me.buffers.color.setMask(!0),me.setPolygonOffset(!1)}function jo(E,U,Z,V){if((Z.isScene===!0?Z.overrideMaterial:null)!==null)return;if(y.state.transmissionRenderTarget[V.id]===void 0){const we=it.has("EXT_color_buffer_half_float")||it.has("EXT_color_buffer_float");y.state.transmissionRenderTarget[V.id]=new gn(1,1,{generateMipmaps:!0,type:we?vn:Kt,minFilter:Wn,samples:Math.max(4,st.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ze.workingColorSpace})}const ge=y.state.transmissionRenderTarget[V.id],be=V.viewport||j;ge.setSize(be.z*w.transmissionResolutionScale,be.w*w.transmissionResolutionScale);const fe=w.getRenderTarget(),ve=w.getActiveCubeFace(),Ae=w.getActiveMipmapLevel();w.setRenderTarget(ge),w.getClearColor(K),ae=w.getClearAlpha(),ae<1&&w.setClearColor(16777215,.5),w.clear(),ft&&I.render(Z);const Fe=w.toneMapping;w.toneMapping=In;const qe=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),y.setupLightsView(V),Qe===!0&&Q.setGlobalState(w.clippingPlanes,V),Ms(E,Z,V),De.updateMultisampleRenderTarget(ge),De.updateRenderTargetMipmap(ge),it.has("WEBGL_multisampled_render_to_texture")===!1){let we=!1;for(let Ye=0,vt=U.length;Ye<vt;Ye++){const dt=U[Ye],{object:ut,geometry:Nt,material:Te,group:Bt}=dt;if(Te.side===Ln&&ut.layers.test(V.layers)){const tt=Te.side;Te.side=Wt,Te.needsUpdate=!0,ec(ut,Z,V,Nt,Te,Bt),Te.side=tt,Te.needsUpdate=!0,we=!0}}we===!0&&(De.updateMultisampleRenderTarget(ge),De.updateRenderTargetMipmap(ge))}w.setRenderTarget(fe,ve,Ae),w.setClearColor(K,ae),qe!==void 0&&(V.viewport=qe),w.toneMapping=Fe}function Ms(E,U,Z){const V=U.isScene===!0?U.overrideMaterial:null;for(let X=0,ge=E.length;X<ge;X++){const be=E[X],{object:fe,geometry:ve,group:Ae}=be;let Fe=be.material;Fe.allowOverride===!0&&V!==null&&(Fe=V),fe.layers.test(Z.layers)&&ec(fe,U,Z,ve,Fe,Ae)}}function ec(E,U,Z,V,X,ge){P!==null&&X.isNodeMaterial&&P.setObject(E,X),E.onBeforeRender(w,U,Z,V,X,ge),E.modelViewMatrix.multiplyMatrices(Z.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),X.onBeforeRender(w,U,Z,V,E,ge),X.transparent===!0&&X.side===Ln&&X.forceSinglePass===!1?(X.side=Wt,X.needsUpdate=!0,w.renderBufferDirect(Z,U,V,X,E,ge),X.side=oi,X.needsUpdate=!0,w.renderBufferDirect(Z,U,V,X,E,ge),X.side=Ln):w.renderBufferDirect(Z,U,V,X,E,ge),E.onAfterRender(w,U,Z,V,X,ge)}function tc(E){let U=0;for(const Z of E)Z.texture!==null&&U++;return U}function Wi(E,U,Z){U.isScene!==!0&&(U=et);const V=Le.get(E),X=y.state.lights,ge=y.state.shadowsArray,be=X.state.version,fe=te.getParameters(E,X.state,ge,U,Z,y.state.lightProbeGridArray),ve=te.getProgramCacheKey(fe);let Ae=V.programs;V.environment=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?U.environment:null,V.fog=U.fog;const Fe=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap;V.envMap=C.get(E.envMap||V.environment,Fe),V.envMapRotation=V.environment!==null&&E.envMap===null?U.environmentRotation:E.envMapRotation,Ae===void 0&&(E.addEventListener("dispose",at),Ae=new Map,V.programs=Ae,V.programVariants=new Map);let qe=Ae.get(ve);if(qe!==void 0){if(V.currentProgram===qe&&V.lightsStateVersion===be)return ic(E,fe),qe}else fe.uniforms=te.getUniforms(E),P!==null&&E.isNodeMaterial&&P.build(E,Z,fe),E.onBeforeCompile(fe,w),qe=te.acquireProgram(fe,ve),Ae.set(ve,qe),V.uniforms=fe.uniforms;const we=V.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(we.clippingPlanes=Q.uniform),ic(E,fe),V.needsLights=Vd(E),V.lightsStateVersion=be,V.needsLights&&(we.ambientLightColor.value=X.state.ambient,we.lightProbe.value=X.state.probe,we.sunLights.value=X.state.sun,we.sunLightShadows.value=X.state.sunShadow,we.directionalLights.value=X.state.directional,we.directionalLightShadows.value=X.state.directionalShadow,we.spotLights.value=X.state.spot,we.spotLightShadows.value=X.state.spotShadow,we.rectAreaLights.value=X.state.rectArea,we.ltc_1.value=X.state.rectAreaLTC1,we.ltc_2.value=X.state.rectAreaLTC2,we.pointLights.value=X.state.point,we.pointLightShadows.value=X.state.pointShadow,we.hemisphereLights.value=X.state.hemi,we.sunShadowMatrix.value=X.state.sunShadowMatrix,we.sunShadowCascade.value=X.state.sunShadowCascade,we.directionalShadowMatrix.value=X.state.directionalShadowMatrix,we.spotLightMatrix.value=X.state.spotLightMatrix,we.spotLightMap.value=X.state.spotLightMap,we.pointShadowMatrix.value=X.state.pointShadowMatrix),V.numLightProbeGrids=tc(y.state.lightProbeGridArray),V.currentProgram=qe,V.uniformsList=null,qe}function kd(E,U,Z,V,X){const ge=Le.get(E),be=ge.currentProgram.id+","+V+","+X;let fe=ge.programVariants.get(be);return fe===void 0?(fe=Wi(E,U,Z),ge.programVariants.set(be,fe)):(ge.currentProgram=fe,ge.uniformsList=null,ge.outputColorSpace=V,ge.toneMapping=X),fe}function nc(E){if(E.uniformsList===null){const U=E.currentProgram.getUniforms();E.uniformsList=ur.seqWithValue(U.seq,E.uniforms)}return E.uniformsList}function ic(E,U){const Z=Le.get(E);Z.outputColorSpace=U.outputColorSpace,Z.batching=U.batching,Z.batchingColor=U.batchingColor,Z.instancing=U.instancing,Z.instancingColor=U.instancingColor,Z.instancingMorph=U.instancingMorph,Z.skinning=U.skinning,Z.morphTargets=U.morphTargets,Z.morphNormals=U.morphNormals,Z.morphColors=U.morphColors,Z.morphTargetsCount=U.morphTargetsCount,Z.numClippingPlanes=U.numClippingPlanes,Z.numIntersection=U.numClipIntersection,Z.vertexAlphas=U.vertexAlphas,Z.vertexTangents=U.vertexTangents,Z.toneMapping=U.toneMapping}function Gd(E,U,Z,V,X){U.isScene!==!0&&(U=et),De.resetTextureUnits();const ge=U.fog,be=V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial?U.environment:null,fe=Y===null?w.outputColorSpace:Y.isXRRenderTarget===!0?Y.texture.colorSpace:Ze.workingColorSpace,ve=V.isMeshStandardMaterial||V.isMeshLambertMaterial&&!V.envMap||V.isMeshPhongMaterial&&!V.envMap,Ae=C.get(V.envMap||be,ve),Fe=V.vertexColors===!0&&!!Z.attributes.color&&Z.attributes.color.itemSize===4,qe=!!Z.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),we=!!Z.morphAttributes.position,Ye=!!Z.morphAttributes.normal,vt=!!Z.morphAttributes.color;let dt=In;V.toneMapped&&(Y===null||Y.isXRRenderTarget===!0)&&(dt=w.toneMapping);const ut=Z.morphAttributes.position||Z.morphAttributes.normal||Z.morphAttributes.color,Nt=ut!==void 0?ut.length:0,Te=Le.get(V),Bt=y.state.lights;if(Qe===!0&&(ht===!0||E!==q)){const pt=E===q&&V.id===N;Q.setState(V,E,pt)}let tt=!1,Jn=!1;V.version===Te.__version?Te.needsLights&&Te.lightsStateVersion!==Bt.state.version||X.isBatchedMesh&&Te.batching===!1||!X.isBatchedMesh&&Te.batching===!0||X.isBatchedMesh&&Te.batchingColor===!0&&X._colorsTexture===null||X.isBatchedMesh&&Te.batchingColor===!1&&X._colorsTexture!==null||X.isInstancedMesh&&Te.instancing===!1||!X.isInstancedMesh&&Te.instancing===!0||X.isSkinnedMesh&&Te.skinning===!1||!X.isSkinnedMesh&&Te.skinning===!0||X.isInstancedMesh&&Te.instancingColor===!0&&X.instanceColor===null||X.isInstancedMesh&&Te.instancingColor===!1&&X.instanceColor!==null||X.isInstancedMesh&&Te.instancingMorph===!0&&X.morphTexture===null||X.isInstancedMesh&&Te.instancingMorph===!1&&X.morphTexture!==null||Te.envMap!==Ae||V.fog===!0&&Te.fog!==ge||Te.numClippingPlanes!==void 0&&(Te.numClippingPlanes!==Q.numPlanes||Te.numIntersection!==Q.numIntersection)||Te.vertexAlphas!==Fe||Te.vertexTangents!==qe||Te.morphTargets!==we||Te.morphNormals!==Ye||Te.morphColors!==vt||Te.morphTargetsCount!==Nt||Te.numLightProbeGrids!==tc(y.state.lightProbeGridArray)?tt=!0:(Te.outputColorSpace!==fe||Te.toneMapping!==dt)&&(Jn=!0):(tt=!0,Te.__version=V.version);let Ut=Te.currentProgram;(tt===!0||Jn===!0)&&(Ut=Jn===!0?kd(V,U,X,fe,dt):Wi(V,U,X),P&&V.isNodeMaterial&&P.onUpdateProgram(V,Ut,Te));let ys=!1,Fn=!1,Qn=!1;const je=Ut.getUniforms(),Pt=Te.uniforms;if(me.useProgram(Ut.program)&&(ys=!0,Fn=!0,Qn=!0),V.id!==N&&(N=V.id,Fn=!0),ys||q!==E){me.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),je.setValue(O,"projectionMatrix",E.projectionMatrix),je.setValue(O,"viewMatrix",E.matrixWorldInverse);const At=je.map.cameraPosition;At!==void 0&&At.setValue(O,Lt.setFromMatrixPosition(E.matrixWorld)),st.logarithmicDepthBuffer&&je.setValue(O,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&je.setValue(O,"isOrthographic",E.isOrthographicCamera===!0),q!==E&&(q=E,Fn=!0,Qn=!0)}if(Te.needsLights&&(Bt.state.sunShadowMap.length>0&&je.setValue(O,"sunShadowMap",Bt.state.sunShadowMap,De),Bt.state.directionalShadowMap.length>0&&je.setValue(O,"directionalShadowMap",Bt.state.directionalShadowMap,De),Bt.state.spotShadowMap.length>0&&je.setValue(O,"spotShadowMap",Bt.state.spotShadowMap,De),Bt.state.pointShadowMap.length>0&&je.setValue(O,"pointShadowMap",Bt.state.pointShadowMap,De)),X.isSkinnedMesh){je.setOptional(O,X,"bindMatrix"),je.setOptional(O,X,"bindMatrixInverse");const pt=X.skeleton;pt&&(pt.boneTexture===null&&pt.computeBoneTexture(),je.setValue(O,"boneTexture",pt.boneTexture,De))}X.isBatchedMesh&&(je.setOptional(O,X,"batchingTexture"),je.setValue(O,"batchingTexture",X._matricesTexture,De),je.setOptional(O,X,"batchingIdTexture"),je.setValue(O,"batchingIdTexture",X._indirectTexture,De),je.setOptional(O,X,"batchingColorTexture"),X._colorsTexture!==null&&je.setValue(O,"batchingColorTexture",X._colorsTexture,De));const jt=Z.morphAttributes;if((jt.position!==void 0||jt.normal!==void 0||jt.color!==void 0)&&ee.update(X,Z,Ut),(Fn||Te.receiveShadow!==X.receiveShadow)&&(Te.receiveShadow=X.receiveShadow,je.setValue(O,"receiveShadow",X.receiveShadow)),(V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial)&&V.envMap===null&&U.environment!==null&&(Pt.envMapIntensity.value=U.environmentIntensity),Pt.dfgLUT!==void 0&&(Pt.dfgLUT.value=px()),Fn){if(je.setValue(O,"toneMappingExposure",w.toneMappingExposure),Te.needsLights&&Hd(Pt,Qn),ge&&V.fog===!0&&le.refreshFogUniforms(Pt,ge),le.refreshMaterialUniforms(Pt,V,ne,he,y.state.transmissionRenderTarget[E.id]),Te.needsLights&&Te.numLightProbeGrids>0){const pt=S;let At=0;for(const Mn of y.state.lightProbeGridArray)Mn.texture!==null&&(pt.textures[At]=Mn.texture,pt.min[At]=Mn.boundingBox.min,pt.max[At]=Mn.boundingBox.max,pt.resolution[At]=Mn.resolution,At++);for(const Mn in pt)pt[Mn].length=At;Pt.probesSH.value=pt.textures,Pt.probesMin.value=pt.min,Pt.probesMax.value=pt.max,Pt.probesResolution.value=pt.resolution}ur.upload(O,nc(Te),Pt,De)}if(V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(ur.upload(O,nc(Te),Pt,De),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&je.setValue(O,"center",X.center),je.setValue(O,"modelViewMatrix",X.modelViewMatrix),je.setValue(O,"normalMatrix",X.normalMatrix),je.setValue(O,"modelMatrix",X.matrixWorld),V.uniformsGroups!==void 0){const pt=V.uniformsGroups;for(let At=0,Mn=pt.length;At<Mn;At++){const rc=pt[At];Re.update(rc,Ut),Re.bind(rc,Ut)}}return Ut}function Hd(E,U){E.ambientLightColor.needsUpdate=U,E.lightProbe.needsUpdate=U,E.sunLights.needsUpdate=U,E.sunLightShadows.needsUpdate=U,E.directionalLights.needsUpdate=U,E.directionalLightShadows.needsUpdate=U,E.pointLights.needsUpdate=U,E.pointLightShadows.needsUpdate=U,E.spotLights.needsUpdate=U,E.spotLightShadows.needsUpdate=U,E.rectAreaLights.needsUpdate=U,E.hemisphereLights.needsUpdate=U}function Vd(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return H},this.getActiveMipmapLevel=function(){return k},this.getRenderTarget=function(){return Y},this.setRenderTargetTextures=function(E,U,Z){const V=Le.get(E);V.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,V.__autoAllocateDepthBuffer===!1&&(V.__useRenderToTexture=!1),Le.get(E.texture).__webglTexture=U,Le.get(E.depthTexture).__webglTexture=V.__autoAllocateDepthBuffer?void 0:Z,V.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,U){const Z=Le.get(E);Z.__webglFramebuffer=U,Z.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(E,U=0,Z=0){Y=E,H=U,k=Z;let V=null,X=!1,ge=!1;if(E){const fe=Le.get(E);if(fe.__useDefaultFramebuffer!==void 0){me.bindFramebuffer(O.FRAMEBUFFER,fe.__webglFramebuffer),j.copy(E.viewport),ce.copy(E.scissor),Ee=E.scissorTest,me.viewport(j),me.scissor(ce),me.setScissorTest(Ee),N=-1;return}else if(fe.__webglFramebuffer===void 0)De.setupRenderTarget(E);else if(fe.__hasExternalTextures)De.rebindTextures(E,Le.get(E.texture).__webglTexture,Le.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){const Fe=E.depthTexture;if(fe.__boundDepthTexture!==Fe){if(Fe!==null&&Le.has(Fe)&&(E.width!==Fe.image.width||E.height!==Fe.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");De.setupDepthRenderbuffer(E)}}const ve=E.texture;(ve.isData3DTexture||ve.isDataArrayTexture||ve.isCompressedArrayTexture)&&(ge=!0);const Ae=Le.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(Ae[U])?V=Ae[U][Z]:V=Ae[U],X=!0):E.samples>0&&De.useMultisampledRTT(E)===!1?V=Le.get(E).__webglMultisampledFramebuffer:Array.isArray(Ae)?V=Ae[Z]:V=Ae,j.copy(E.viewport),ce.copy(E.scissor),Ee=E.scissorTest}else j.copy(Me).multiplyScalar(ne).floor(),ce.copy(Be).multiplyScalar(ne).floor(),Ee=ze;if(Z!==0&&(V=B),me.bindFramebuffer(O.FRAMEBUFFER,V)&&me.drawBuffers(E,V),me.viewport(j),me.scissor(ce),me.setScissorTest(Ee),X){const fe=Le.get(E.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+U,fe.__webglTexture,Z)}else if(ge){const fe=U;for(let ve=0;ve<E.textures.length;ve++){const Ae=Le.get(E.textures[ve]);O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0+ve,Ae.__webglTexture,Z,fe)}}else if(E!==null&&Z!==0){const fe=Le.get(E.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,fe.__webglTexture,Z)}N=-1};function sc(E){const U=Le.get(E);return(U.__readFormat!==E.format||U.__readType!==E.type)&&(U.__readFormat=E.format,U.__readType=E.type,U.__formatReadable=st.textureFormatReadable(E.format),U.__typeReadable=st.textureTypeReadable(E.type)),U}this.readRenderTargetPixels=function(E,U,Z,V,X,ge,be,fe=0){if(!(E&&E.isWebGLRenderTarget)){nt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ve=Le.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&be!==void 0&&(ve=ve[be],Array.isArray(ve)&&(ve=ve[0])),ve){me.bindFramebuffer(O.FRAMEBUFFER,ve);try{const Ae=E.textures[fe],Fe=Ae.format,qe=Ae.type;E.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+fe);const we=sc(Ae);if(we.__formatReadable===!1){nt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(we.__typeReadable===!1){nt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=E.width-V&&Z>=0&&Z<=E.height-X&&O.readPixels(U,Z,V,X,se.convert(Fe),se.convert(qe),ge)}finally{const Ae=Y!==null?Le.get(Y).__webglFramebuffer:null;me.bindFramebuffer(O.FRAMEBUFFER,Ae)}}},this.readRenderTargetPixelsAsync=async function(E,U,Z,V,X,ge,be,fe=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ve=Le.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&be!==void 0&&(ve=ve[be],Array.isArray(ve)&&(ve=ve[0])),ve)if(U>=0&&U<=E.width-V&&Z>=0&&Z<=E.height-X){me.bindFramebuffer(O.FRAMEBUFFER,ve);const Ae=E.textures[fe],Fe=Ae.format,qe=Ae.type;E.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+fe);const we=sc(Ae);if(we.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(we.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Ye=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,Ye),O.bufferData(O.PIXEL_PACK_BUFFER,ge.byteLength,O.STREAM_READ),O.readPixels(U,Z,V,X,se.convert(Fe),se.convert(qe),0),O.bindBuffer(O.PIXEL_PACK_BUFFER,null);const vt=Y!==null?Le.get(Y).__webglFramebuffer:null;me.bindFramebuffer(O.FRAMEBUFFER,vt);const dt=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await Dh(O,dt,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,Ye),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,ge),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),O.deleteBuffer(Ye),O.deleteSync(dt),ge}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,U=null,Z=0){const V=Math.pow(2,-Z),X=Math.floor(E.image.width*V),ge=Math.floor(E.image.height*V),be=U!==null?U.x:0,fe=U!==null?U.y:0;De.setTexture2D(E,0),O.copyTexSubImage2D(O.TEXTURE_2D,Z,0,0,be,fe,X,ge),me.unbindTexture()},this.copyTextureToTexture=function(E,U,Z=null,V=null,X=0,ge=0){let be,fe,ve,Ae,Fe,qe,we,Ye,vt;const dt=E.isCompressedTexture?E.mipmaps[ge]:E.image;if(Z!==null)be=Z.max.x-Z.min.x,fe=Z.max.y-Z.min.y,ve=Z.isBox3?Z.max.z-Z.min.z:1,Ae=Z.min.x,Fe=Z.min.y,qe=Z.isBox3?Z.min.z:0;else{const je=Math.pow(2,-X);be=Math.floor(dt.width*je),fe=Math.floor(dt.height*je),E.isDataArrayTexture?ve=dt.depth:E.isData3DTexture?ve=Math.floor(dt.depth*je):ve=1,Ae=0,Fe=0,qe=0}V!==null?(we=V.x,Ye=V.y,vt=V.z):(we=0,Ye=0,vt=0);const ut=se.convert(U.format),Nt=se.convert(U.type);let Te;U.isData3DTexture?(De.setTexture3D(U,0),Te=O.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(De.setTexture2DArray(U,0),Te=O.TEXTURE_2D_ARRAY):(De.setTexture2D(U,0),Te=O.TEXTURE_2D),me.activeTexture(O.TEXTURE0),me.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,U.flipY),me.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),me.pixelStorei(O.UNPACK_ALIGNMENT,U.unpackAlignment);const Bt=me.getParameter(O.UNPACK_ROW_LENGTH),tt=me.getParameter(O.UNPACK_IMAGE_HEIGHT),Jn=me.getParameter(O.UNPACK_SKIP_PIXELS),Ut=me.getParameter(O.UNPACK_SKIP_ROWS),ys=me.getParameter(O.UNPACK_SKIP_IMAGES);me.pixelStorei(O.UNPACK_ROW_LENGTH,dt.width),me.pixelStorei(O.UNPACK_IMAGE_HEIGHT,dt.height),me.pixelStorei(O.UNPACK_SKIP_PIXELS,Ae),me.pixelStorei(O.UNPACK_SKIP_ROWS,Fe),me.pixelStorei(O.UNPACK_SKIP_IMAGES,qe);const Fn=E.isDataArrayTexture||E.isData3DTexture,Qn=U.isDataArrayTexture||U.isData3DTexture;if(E.isDepthTexture){const je=Le.get(E),Pt=Le.get(U),jt=Le.get(je.__renderTarget),pt=Le.get(Pt.__renderTarget);me.bindFramebuffer(O.READ_FRAMEBUFFER,jt.__webglFramebuffer),me.bindFramebuffer(O.DRAW_FRAMEBUFFER,pt.__webglFramebuffer);for(let At=0;At<ve;At++)Fn&&(O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Le.get(E).__webglTexture,X,qe+At),O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Le.get(U).__webglTexture,ge,vt+At)),O.blitFramebuffer(Ae,Fe,Ae+be,Fe+fe,we,Ye,we+be,Ye+fe,O.DEPTH_BUFFER_BIT,O.NEAREST);me.bindFramebuffer(O.READ_FRAMEBUFFER,null),me.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else if(X!==0||E.isRenderTargetTexture||Le.has(E)){const je=Le.get(E),Pt=Le.get(U);me.bindFramebuffer(O.READ_FRAMEBUFFER,D),me.bindFramebuffer(O.DRAW_FRAMEBUFFER,F);for(let jt=0;jt<ve;jt++)Fn?O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,je.__webglTexture,X,qe+jt):O.framebufferTexture2D(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,je.__webglTexture,X),Qn?O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Pt.__webglTexture,ge,vt+jt):O.framebufferTexture2D(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Pt.__webglTexture,ge),X!==0?O.blitFramebuffer(Ae,Fe,Ae+be,Fe+fe,we,Ye,we+be,Ye+fe,O.COLOR_BUFFER_BIT,O.NEAREST):Qn?O.copyTexSubImage3D(Te,ge,we,Ye,vt+jt,Ae,Fe,be,fe):O.copyTexSubImage2D(Te,ge,we,Ye,Ae,Fe,be,fe);me.bindFramebuffer(O.READ_FRAMEBUFFER,null),me.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else Qn?E.isDataTexture||E.isData3DTexture?O.texSubImage3D(Te,ge,we,Ye,vt,be,fe,ve,ut,Nt,dt.data):U.isCompressedArrayTexture?O.compressedTexSubImage3D(Te,ge,we,Ye,vt,be,fe,ve,ut,dt.data):O.texSubImage3D(Te,ge,we,Ye,vt,be,fe,ve,ut,Nt,dt):E.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,ge,we,Ye,be,fe,ut,Nt,dt.data):E.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,ge,we,Ye,dt.width,dt.height,ut,dt.data):O.texSubImage2D(O.TEXTURE_2D,ge,we,Ye,be,fe,ut,Nt,dt);me.pixelStorei(O.UNPACK_ROW_LENGTH,Bt),me.pixelStorei(O.UNPACK_IMAGE_HEIGHT,tt),me.pixelStorei(O.UNPACK_SKIP_PIXELS,Jn),me.pixelStorei(O.UNPACK_SKIP_ROWS,Ut),me.pixelStorei(O.UNPACK_SKIP_IMAGES,ys),ge===0&&U.generateMipmaps===!0&&U.mipmapsAutoUpdate===!0&&O.generateMipmap(Te),me.unbindTexture()},this.initRenderTarget=function(E){Le.get(E).__webglFramebuffer===void 0&&De.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?De.setTextureCube(E,0):E.isData3DTexture?De.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?De.setTexture2DArray(E,0):De.setTexture2D(E,0),me.unbindTexture()},this.resetState=function(){H=0,k=0,Y=null,me.reset(),de.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return on}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=Ze._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ze._getUnpackColorSpace()}}const gx=["WEBGL_compressed_texture_etc","WEBGL_compressed_texture_s3tc","WEBGL_compressed_texture_astc","EXT_texture_compression_bptc"],xx="EXT_texture_filter_anisotropic",_x="EXT_color_buffer_float",yr={high:{id:"high",maxPixelRatio:2,antialias:!0,shadows:"soft",shadowMapSize:2048,anisotropy:8},medium:{id:"medium",maxPixelRatio:1.5,antialias:!0,shadows:"basic",shadowMapSize:1024,anisotropy:4},low:{id:"low",maxPixelRatio:1,antialias:!1,shadows:!1,shadowMapSize:512,anisotropy:1}},nd={level:"unsupported",reason:"This browser or device does not provide WebGL2, which Apex Rally requires.",missing:["WebGL2"],degraded:[],preset:"low"};function vx(n="WebGL2 is disabled by the forced-unsupported profile."){return{...nd,reason:n,missing:["WebGL2"]}}function cl(n){if(!n)return{webgl2:!1,extensions:[],maxTextureSize:0,vendor:"",renderer:""};let e=[];try{e=[...n.getSupportedExtensions()??[]]}catch{e=[]}let t=0;try{t=Number(n.getParameter(n.MAX_TEXTURE_SIZE))||0}catch{t=0}let i="unknown",s="unknown";try{const r=n.getExtension("WEBGL_debug_renderer_info");r&&(i=String(n.getParameter(r.UNMASKED_VENDOR_WEBGL)??"unknown"),s=String(n.getParameter(r.UNMASKED_RENDERER_WEBGL)??"unknown"))}catch{}return{webgl2:!0,extensions:e,maxTextureSize:t,vendor:i,renderer:s}}function Sx(n){return gx.some(e=>n.extensions.includes(e))}function Mx(n,e={}){if(!n.webgl2)return{...nd};const t=[];Sx(n)||t.push("compressed-texture decoding (KTX2/Basis)"),n.extensions.includes(_x)||t.push("float render targets"),n.extensions.includes(xx)||t.push("anisotropic texture filtering");const i=e.deviceMemory,s=e.hardwareConcurrency,r=i!==void 0&&i<=1||s!==void 0&&s<=1;(i!==void 0&&i<=2||s!==void 0&&s<=2)&&t.push("limited device memory / CPU");const o=t.length>0?"reduced":"full",l=r?"low":o==="full"?"high":"medium",c=o==="full"?"WebGL2 and all recommended capabilities are available.":`Running with reduced quality: ${t.join(", ")} unavailable.`;return{level:o,reason:c,missing:[],degraded:t,preset:l}}function yx(n){return yr[n.preset]??yr.low}function ll(n,e,t){n.setPixelRatio(Math.min(t||1,e.maxPixelRatio)),n.shadowMap.enabled=e.shadows!==!1,n.shadowMap.type=e.shadows==="basic"?as:au,n.shadowMap.needsUpdate=!0}function id(n,e=!0){return n.getContext("webgl2",{antialias:e,alpha:!1,powerPreference:"high-performance"})}function bx(n,e,t){const i=t.quality,s=i??yr.high,r=t.maxPixelRatio??s.maxPixelRatio,a=i?.antialias??!0,o=new mx({canvas:n,context:e,antialias:a,alpha:!1}),l=()=>(typeof globalThis.devicePixelRatio=="number"?globalThis.devicePixelRatio:1)||1;ll(o,{...s,maxPixelRatio:r},l());let c=i;return{domElement:n,get quality(){return c},get info(){return o.info},render(u,f){o.render(u,f)},setSize(u,f){o.setSize(u,f,!1)},setQuality(u){c=u,ll(o,u,l())},dispose(){o.dispose(),o.forceContextLoss()}}}function Ex(n,e={}){const t=e.quality?.antialias??!0;let i=null;try{i=id(n,t)}catch(s){return{ok:!1,error:`WebGL2 context creation threw: ${String(s)}`}}if(!i)return{ok:!1,error:"The canvas could not create a WebGL2 context."};try{return{ok:!0,renderer:bx(n,i,e)}}catch(s){return{ok:!1,error:`WebGL2 renderer construction failed: ${String(s)}`}}}function wx(n,e={}){const t=Ex(n,e);if(!t.ok)throw new Error(`Apex Rally needs a WebGL2 context: ${t.error}`);return t.renderer}const Tx=1e3/60,Ax=2,Rx=.01;function ul(n,e){if(n.length===0)return 0;const i=Math.min(100,Math.max(0,e))/100*(n.length-1),s=Math.floor(i),r=Math.ceil(i);if(s===r)return n[s];const a=i-s;return n[s]*(1-a)+n[r]*a}function Cx(n,e){const t=n.filter(a=>Number.isFinite(a)&&a>=0).slice().sort((a,o)=>a-o);if(t.length===0)return{samples:0,mean:0,p50:0,p95:0,max:0,overBudget:0,spikes:0,spikeRatio:0,budgetMs:e,ok:!1};const i=t.reduce((a,o)=>a+o,0),s=ul(t,95),r=t.filter(a=>a>Lx(e)).length;return{samples:t.length,mean:i/t.length,p50:ul(t,50),p95:s,max:t[t.length-1],overBudget:t.filter(a=>a>e).length,spikes:r,spikeRatio:r/t.length,budgetMs:e,ok:s<=e}}function Lx(n){return n*Ax}function Px(n){return n.spikeRatio<=Rx}function Dx(n){return n.targetMs+n.toleranceMs}const Ix=120,Nx=2,Ux=1e3,oa=["high","medium","low"];function Fx(n){const e=oa.indexOf(n);return e<0||e===oa.length-1?null:oa[e+1]??null}function Ox(n){return Number.isFinite(n)&&n>0&&n<=Ux}class Bx{budgetMsValue;windowSize;degradeAfter;samples=[];_preset;_stats=null;consecutiveOver=0;constructor(e){this.budgetMsValue=Dx(e.budget),this.windowSize=Math.max(1,Math.floor(e.windowSize??Ix)),this.degradeAfter=Math.max(1,Math.floor(e.degradeAfter??Nx)),this._preset=e.initialPreset??"high"}get budgetMs(){return this.budgetMsValue}get preset(){return this._preset}get stats(){return this._stats}push(e){if(!Ox(e)||(this.samples.push(e),this.samples.length<this.windowSize))return null;const t=Cx(this.samples,this.budgetMsValue);if(this.samples.length=0,this._stats=t,t.samples===0)return this.consecutiveOver=0,{stats:t,preset:this._preset,degraded:!1,consecutiveOverBudget:0};if(t.ok)return this.consecutiveOver=0,{stats:t,preset:this._preset,degraded:!1,consecutiveOverBudget:0};if(this.consecutiveOver+=1,this.consecutiveOver<this.degradeAfter)return{stats:t,preset:this._preset,degraded:!1,consecutiveOverBudget:this.consecutiveOver};const i=Fx(this._preset);return i?(this._preset=i,this.consecutiveOver=0,{stats:t,preset:i,degraded:!0,consecutiveOverBudget:0}):(this.consecutiveOver=0,{stats:t,preset:this._preset,degraded:!1,consecutiveOverBudget:0})}}const zx=.6;function kx(n){n.traverse(e=>{const t=e;t.geometry&&t.geometry.dispose();const i=t.material;if(Array.isArray(i))for(const s of i)s.dispose();else i&&i.dispose()})}function Gx(){const n=new Oo;n.background=new Ie(724499),n.fog=new ki(724499,18,55);const e=new Yt(55,1,.1,200);e.position.set(6,4,9),e.lookAt(0,.6,0);const t=new Gu(9750271,2760984,.9);n.add(t);const i=new Wu(16773846,2.2);i.position.set(8,12,6),i.castShadow=!0,i.shadow.mapSize.set(1024,1024),n.add(i);const s=new Mt(new _s(120,120),new cn({color:3885615,roughness:1,metalness:0}));s.rotation.x=-Math.PI/2,s.receiveShadow=!0,n.add(s);const r=new Mf(120,60,9347946,5925701);r.material.transparent=!0,r.material.opacity=.35,r.position.y=.002,n.add(r);const a=new Dn,o=new Mt(new Sn(1.8,.7,3.6),new cn({color:13777980,roughness:.45,metalness:.25}));o.position.y=.75,o.castShadow=!0,a.add(o);const l=new Mt(new Sn(1.4,.6,1.6),new cn({color:1845043,roughness:.3,metalness:.4}));l.position.set(0,1.35,-.2),l.castShadow=!0,a.add(l);for(const[d,p]of[[.9,1.25],[-.9,1.25],[.9,-1.25],[-.9,-1.25]]){const x=new Mt(new gs(.36,.36,.28,20),new cn({color:1316893,roughness:.9}));x.rotation.z=Math.PI/2,x.position.set(d,.36,p),x.castShadow=!0,a.add(x)}a.position.y=.02,n.add(a);let c=0,u=0,f=!1;return{scene:n,camera:e,update(d){f||(c=u,u+=d*zx)},interpolate(d){const p=Math.min(Math.max(d,0),1);a.rotation.y=c+(u-c)*p},resize(d,p){const x=d>0?d:1,_=p>0?p:1;e.aspect=x/_,e.updateProjectionMatrix()},dispose(){f||(f=!0,kx(n),n.clear())}}}function Hx(n,e={}){const t=e.rendererHandle??wx(n,e.renderer),i=e.sceneHandle??Gx();return new Jd({renderer:t,sceneHandle:i,fixedDelta:e.fixedDelta,maxDelta:e.maxDelta,now:e.now,requestFrame:e.requestFrame,cancelFrame:e.cancelFrame,onUpdate:e.onUpdate,onRender:e.onRender})}const ca=["tarmac","gravel","dirt","grass","water","sand","snow","mud"],Vx=["forest","alpine","coastal","valley","canyon","desert","tundra"],Wo=["clear","rain","fog","dusk"];class Xo extends Error{issues;source;constructor(e,t="<stage>"){const i=e.length===1?`Invalid stage '${t}': 1 problem`:`Invalid stage '${t}': ${e.length} problems`,s=e.map(r=>`  - ${r.path}: ${r.message} (${r.code})`).join(`
`);super(`${i}
${s}`),this.name="StageValidationError",this.issues=e,this.source=t,Object.setPrototypeOf(this,Xo.prototype)}get path(){return this.issues[0]?.path??"$"}has(e){return this.issues.some(t=>t.path===e)}}const la=/^[a-z0-9]+(?:-[a-z0-9]+)*$/,Wx=/^#[0-9a-fA-F]{6}$/,Xx={kind:"vec3"},$x={kind:"object",fields:{x:{kind:"number"},y:{kind:"number"},z:{kind:"number"}},required:["x","z"]},qx={kind:"object",fields:{width:{kind:"number",min:.5},height:{kind:"number",min:.5}},required:["width","height"]},Ys={kind:"number",min:0,max:1},Yx={kind:"object",fields:{schemaVersion:{kind:"number",integer:!0},id:{kind:"string",pattern:la,patternHint:"lowercase-kebab-case"},name:{kind:"string",minLength:1},biome:{kind:"string",enum:Vx},difficulty:{kind:"number",min:1,max:5},start:{kind:"object",fields:{position:Xx,headingDeg:{kind:"number"}},required:["position"]},finish:{kind:"object",fields:{t:Ys,gate:qx},required:["gate"]},spline:{kind:"object",fields:{closed:{kind:"boolean"},tension:{kind:"number",min:0,max:1},points:{kind:"array",minItems:2,items:$x}},required:["points"]},road:{kind:"object",fields:{width:{kind:"number",min:1},sampleStep:{kind:"number",min:.25},surface:{kind:"string",enum:ca},bankingDeg:{kind:"number",min:-30,max:30}},required:["width","surface"]},checkpoints:{kind:"array",items:{kind:"object",fields:{id:{kind:"string",pattern:la,patternHint:"lowercase-kebab-case"},name:{kind:"string",minLength:1},t:Ys,width:{kind:"number",min:.5},height:{kind:"number",min:.5}},required:["id","name","t","width","height"]}},surfaces:{kind:"array",minItems:1,items:{kind:"object",fields:{id:{kind:"string",pattern:la,patternHint:"lowercase-kebab-case"},surface:{kind:"string",enum:ca},from:Ys,to:Ys,grip:{kind:"number",min:0,max:1.5},depth:{kind:"number",min:0}},required:["id","surface","from","to","grip"]}},minimap:{kind:"object",fields:{color:{kind:"string",pattern:Wx,patternHint:"hex colour like #e8c547"},path:{kind:"oneOf",options:[{kind:"string",enum:["auto"]},{kind:"vec2array"}]}}},terrain:{kind:"object",fields:{seed:{kind:"number",integer:!0,min:0},relief:{kind:"number",min:0,max:60},resolution:{kind:"number",integer:!0,min:5,max:32},surface:{kind:"string",enum:ca},corridorWidth:{kind:"number",min:4,max:400}}},foliage:{kind:"object",fields:{seed:{kind:"number",integer:!0,min:0},density:{kind:"number",min:0,max:2}}},weather:{kind:"string",enum:Wo}},required:["schemaVersion","id","name","biome","spline","road","start","checkpoints","surfaces"]},dl=1,Ks=1e-6,Kx=1.5;function hl(n,e){return n==="$"?e:`${n}.${e}`}function fl(n){if(n===null)return"null";if(n===void 0)return"undefined";if(Array.isArray(n))return`array(${n.length})`;if(typeof n=="string"){const e=n.length>48?`${n.slice(0,48)}...`:n;return JSON.stringify(e)}return typeof n=="object"?"object":String(n)}function ct(n,e,t,i){return{path:n,code:e,value:t,message:i}}function Zx(n,e){const t=[];return br(n,e,"$",t),t.length===0}function br(n,e,t,i){switch(e.kind){case"string":{if(typeof n!="string"){i.push(ct(t,"type",n,`expected a string, got ${typeof n}`));return}e.enum&&!e.enum.includes(n)&&i.push(ct(t,"enum",n,`expected one of ${e.enum.join(", ")}`)),e.minLength!==void 0&&n.length<e.minLength&&i.push(ct(t,"range",n,`expected at least ${e.minLength} character(s)`)),e.pattern&&!e.pattern.test(n)&&i.push(ct(t,"format",n,`expected ${e.patternHint??String(e.pattern)}`));return}case"number":{if(typeof n!="number"||!Number.isFinite(n)){i.push(ct(t,"type",n,`expected a finite number, got ${fl(n)}`));return}if(e.integer&&!Number.isInteger(n)){i.push(ct(t,"type",n,"expected an integer"));return}e.min!==void 0&&n<e.min&&i.push(ct(t,"range",n,`expected >= ${e.min}, got ${n}`)),e.max!==void 0&&n>e.max&&i.push(ct(t,"range",n,`expected <= ${e.max}, got ${n}`));return}case"boolean":{typeof n!="boolean"&&i.push(ct(t,"type",n,`expected a boolean, got ${typeof n}`));return}case"vec3":{(!Array.isArray(n)||n.length!==3||!n.every(s=>typeof s=="number"&&Number.isFinite(s)))&&i.push(ct(t,"type",n,"expected [x, y, z] finite numbers"));return}case"vec2array":{if(!Array.isArray(n)){i.push(ct(t,"type",n,"expected an array of [x, y] points"));return}n.forEach((s,r)=>{(!Array.isArray(s)||s.length!==2||!s.every(a=>typeof a=="number"&&Number.isFinite(a)))&&i.push(ct(`${t}[${r}]`,"type",s,"expected [x, y] finite numbers"))});return}case"oneOf":{e.options.some(s=>Zx(n,s))||i.push(ct(t,"type",n,"value did not match any allowed shape"));return}case"array":{if(!Array.isArray(n)){i.push(ct(t,"type",n,`expected an array, got ${typeof n}`));return}e.minItems!==void 0&&n.length<e.minItems&&i.push(ct(t,"range",n,`expected at least ${e.minItems} item(s), got ${n.length}`)),n.forEach((s,r)=>br(s,e.items,`${t}[${r}]`,i));return}case"object":{if(n===null||typeof n!="object"||Array.isArray(n)){i.push(ct(t,"type",n,`expected an object, got ${fl(n)}`));return}const s=n;for(const r of e.required??[])(s[r]===void 0||s[r]===null)&&i.push(ct(hl(t,r),"required",void 0,"required field is missing"));for(const[r,a]of Object.entries(e.fields))s[r]!==void 0&&br(s[r],a,hl(t,r),i);return}}}function Jx(n){const e=[];n.schemaVersion!==dl&&e.push(ct("schemaVersion","version",n.schemaVersion,`unsupported schema version ${n.schemaVersion}; this build understands version ${dl}`));const t=new Set;(n.checkpoints??[]).forEach((c,u)=>{t.has(c.id)&&e.push(ct(`checkpoints[${u}].id`,"unique",c.id,`duplicate checkpoint id '${c.id}'`)),t.add(c.id)});const i=n.checkpoints??[];i.forEach((c,u)=>{const f=u>0?i[u-1]:void 0;f&&c.t<f.t&&e.push(ct(`checkpoints[${u}].t`,"ordering",c.t,`checkpoints must be ordered: t=${c.t} comes after t=${f.t}`))});const s=n.finish?.t??1,r=i.at(-1);r&&s<r.t&&e.push(ct("finish.t","ordering",s,`finish (t=${s}) cannot precede the last checkpoint (t=${r.t})`));const a=new Set;n.surfaces.forEach((c,u)=>{a.has(c.id)&&e.push(ct(`surfaces[${u}].id`,"unique",c.id,`duplicate surface id '${c.id}'`)),a.add(c.id),c.from>=c.to&&e.push(ct(`surfaces[${u}].from`,"ordering",c.from,`surface '${c.id}' must have from < to (${c.from} >= ${c.to})`))});const o=[...n.surfaces].sort((c,u)=>c.from-u.from);o.forEach((c,u)=>{const f=u>0?o[u-1]:void 0,d=f?f.to:0;if(Math.abs(c.from-d)>Ks){const p=`surfaces[${n.surfaces.indexOf(c)}].from`;e.push(ct(p,"coverage",c.from,f?`surface '${c.id}' must start where '${f.id}' ends (expected ${f.to}, got ${c.from})`:`surface zones must start at 0 (surface '${c.id}' starts at ${c.from})`))}});const l=o.at(-1);if(l&&Math.abs(l.to-1)>Ks&&e.push(ct(`surfaces[${n.surfaces.indexOf(l)}].to`,"coverage",l.to,`surface zones must end at 1 (last zone '${l.id}' ends at ${l.to})`)),n.spline.closed){const c=n.spline.points;c.length<3&&e.push(ct("spline.points","range",c.length,"a closed loop needs at least 3 control points"));const u=c[0];if(u){const d=n.start.position[0]-u.x,p=n.start.position[2]-u.z;Math.hypot(d,p)>Kx&&e.push(ct("start.position","coverage",n.start.position,`start must sit on the closed centreline (nearest control point [${u.x}, ${u.z}])`))}const f=n.finish?.t??1;f>Ks&&Math.abs(f-1)>Ks&&e.push(ct("finish.t","coverage",f,"a closed loop's finish must be the seam (t = 0 or 1) so start and finish connect"))}return e}const Qx="#e8c547";function jx(n){let e=2166136261;for(let t=0;t<n.length;t+=1)e^=n.charCodeAt(t),e=Math.imul(e,16777619);return e>>>0}function e_(n){const e=n.terrain??{};return{seed:e.seed??jx(n.id),relief:e.relief??6,resolution:e.resolution??15,surface:e.surface??n.road.surface,corridorWidth:e.corridorWidth??34}}function t_(n,e){const t=n.foliage??{};return{seed:t.seed??e.seed,density:t.density??1}}function n_(n){const e=n.weather;return e&&Wo.includes(e)?e:"clear"}function i_(n,e){const t={color:n.minimap?.color??Qx,path:n.minimap?.path??"auto"},i=e_(n);return{schemaVersion:1,id:n.id,name:n.name,biome:n.biome,difficulty:n.difficulty??3,start:{position:n.start.position,headingDeg:n.start.headingDeg??0},finish:{t:n.finish?.t??1,gate:n.finish?.gate??{width:n.road.width+3,height:6}},spline:{closed:n.spline.closed??!1,tension:n.spline.tension??.5,points:n.spline.points},road:{width:n.road.width,sampleStep:n.road.sampleStep??2,surface:n.road.surface,bankingDeg:n.road.bankingDeg??0},checkpoints:n.checkpoints??[],surfaces:[...n.surfaces].sort((s,r)=>s.from-r.from),minimap:t,terrain:i,foliage:t_(n,i),weather:n_(n),source:e}}function s_(n,e="<stage>"){const t=[];if(br(n,Yx,"$",t),t.length===0){const i=n;if(t.push(...Jx(i)),t.length===0)return i_(i,e)}throw new Xo(t,e)}function r_(n,e="<stage>"){return s_(n,e)}const a_={x:0,y:1,z:0};function ua(n,e){return{x:n.x+e.x,y:n.y+e.y,z:n.z+e.z}}function lo(n,e){return{x:n.x-e.x,y:n.y-e.y,z:n.z-e.z}}function ri(n,e){return{x:n.x*e,y:n.y*e,z:n.z*e}}function sd(n){return Math.hypot(n.x,n.y,n.z)}function Zs(n){const e=sd(n);return e>1e-9?ri(n,1/e):{x:0,y:0,z:1}}function o_(n,e){return{x:n.y*e.z-n.z*e.y,y:n.z*e.x-n.x*e.z,z:n.x*e.y-n.y*e.x}}function pl(n,e){return Math.hypot(n.x-e.x,n.y-e.y,n.z-e.z)}function c_(n,e,t,i,s,r){const a=ri(lo(t,n),r),o=ri(lo(i,e),r),l=s*s,c=l*s,u=2*c-3*l+1,f=c-2*l+s,d=-2*c+3*l,p=c-l;return ua(ua(ri(e,u),ri(a,f)),ua(ri(t,d),ri(o,p)))}function l_(n,e,t){const i=n.length,s=r=>e?n[(r%i+i)%i]:n[Math.min(Math.max(r,0),i-1)];return[s(t-1),s(t),s(t+1),s(t+2)]}function hi(n,e){const t=n.points.map(S=>({x:S.x,y:S.y,z:S.z})),i=n.closed,s=n.tension,r=t.length,a=i?r:r-1,o=[];for(let S=0;S<a;S+=1){const[A,y,m,M]=l_(t,i,S),R=pl(y,m),w=Math.max(4,Math.ceil(R/.5));for(let L=0;L<w;L+=1)o.push(c_(A,y,m,M,L/w,s))}o.push(i?t[0]:t[r-1]);const l=new Float64Array(o.length);for(let S=1;S<o.length;S+=1)l[S]=l[S-1]+pl(o[S-1],o[S]);const c=l[o.length-1],u=e>0?e:1,f=Math.max(2,Math.round(c/u)+1),d=new Float32Array(f*3),p=new Float32Array(f*3),x=new Float32Array(f*3),_=new Float32Array(f),g=new Float32Array(f);let h=0;for(let S=0;S<f;S+=1){const A=c*(S/(f-1));for(;h<o.length-2&&l[h+1]<A;)h+=1;const y=l[h],M=l[h+1]-y,R=M>1e-9?(A-y)/M:0,w=o[h],L=o[Math.min(h+1,o.length-1)],P={x:w.x+(L.x-w.x)*R,y:w.y+(L.y-w.y)*R,z:w.z+(L.z-w.z)*R};d[S*3]=P.x,d[S*3+1]=P.y,d[S*3+2]=P.z,g[S]=A,_[S]=S/(f-1)}const v=S=>({x:d[Math.min(Math.max(S,0),f-1)*3],y:d[Math.min(Math.max(S,0),f-1)*3+1],z:d[Math.min(Math.max(S,0),f-1)*3+2]});for(let S=0;S<f;S+=1){const A=v(S-1),y=v(S+1),m=Zs(lo(y,A));p[S*3]=m.x,p[S*3+1]=m.y,p[S*3+2]=m.z;let M=Zs(o_(a_,m));(!Number.isFinite(M.x)||sd(M)<1e-6)&&(M={x:1,y:0,z:0}),x[S*3]=M.x,x[S*3+1]=M.y,x[S*3+2]=M.z}return{closed:i,length:c,count:f,positions:d,tangents:p,normals:x,ts:_,distances:g,positionAt(S){return An(d,ha(S,f))},tangentAt(S){return An(p,ha(S,f))},normalAt(S){return An(x,ha(S,f))},indexAtT(S){return Math.round(da(S)*(f-1))},distanceAtT(S){return c*da(S)},sampleAtT(S){const y=da(S)*(f-1),m=Math.floor(y),M=Math.min(m+1,f-1),R=y-m,w=fa(An(d,m),An(d,M),R),L=Zs(fa(An(p,m),An(p,M),R)),P=Zs(fa(An(x,m),An(x,M),R));return{position:w,tangent:L,normal:P,index:m}}}}function da(n){return Number.isFinite(n)?Math.min(Math.max(n,0),1):0}function ha(n,e){return Math.min(Math.max(Math.round(n),0),e-1)}function An(n,e){return{x:n[e*3],y:n[e*3+1],z:n[e*3+2]}}function fa(n,e,t){return{x:n.x+(e.x-n.x)*t,y:n.y+(e.y-n.y)*t,z:n.z+(e.z-n.z)*t}}function u_(n){const e=[];for(let t=0;t<n.count;t+=1){const i=n.positionAt(t);e.push({x:i.x,y:i.z})}return rd(e)}function rd(n){if(n.length===0)return[];let e=1/0,t=-1/0,i=1/0,s=-1/0;for(const u of n)e=Math.min(e,u.x),t=Math.max(t,u.x),i=Math.min(i,u.y),s=Math.max(s,u.y);const r=t-e||1,a=s-i||1,o=Math.max(r,a),l=(1-r/o)/2,c=(1-a/o)/2;return n.map(u=>({x:l+(u.x-e)/o,y:1-(c+(u.y-i)/o)}))}const d_=1,h_="alpine-forest",f_="Alpine Forest",p_="forest",m_=3,g_={position:[0,6,281.6],headingDeg:117.3},x_={t:1,gate:{width:12,height:6}},__={closed:!0,tension:.5,points:[{x:0,y:6,z:281.6},{x:57.5,y:8.6,z:251.93},{x:89.51,y:10.69,z:185.86},{x:102.56,y:11.85,z:128.61},{x:128.61,y:11.85,z:102.56},{x:185.86,y:10.69,z:89.51},{x:251.93,y:8.6,z:57.5},{x:281.6,y:6,z:0},{x:251.93,y:3.4,z:-57.5},{x:185.86,y:1.31,z:-89.51},{x:128.61,y:.15,z:-102.56},{x:102.56,y:.15,z:-128.61},{x:89.51,y:1.31,z:-185.86},{x:57.5,y:3.4,z:-251.93},{x:0,y:6,z:-281.6},{x:-57.5,y:8.6,z:-251.93},{x:-89.51,y:10.69,z:-185.86},{x:-102.56,y:11.85,z:-128.61},{x:-128.61,y:11.85,z:-102.56},{x:-185.86,y:10.69,z:-89.51},{x:-251.93,y:8.6,z:-57.5},{x:-281.6,y:6,z:0},{x:-251.93,y:3.4,z:57.5},{x:-185.86,y:1.31,z:89.51},{x:-128.61,y:.15,z:102.56},{x:-102.56,y:.15,z:128.61},{x:-89.51,y:1.31,z:185.86},{x:-57.5,y:3.4,z:251.93}]},v_={width:9,sampleStep:2,surface:"gravel",bankingDeg:0},S_=[{id:"cp-crest",name:"Forest Crest",t:.2,width:11,height:6},{id:"cp-hairpin",name:"Hairpin",t:.45,width:11,height:6},{id:"cp-ford",name:"Water Ford",t:.7,width:12,height:6},{id:"cp-runout",name:"Run-out",t:.9,width:11,height:6}],M_=[{id:"sz-start",surface:"tarmac",from:0,to:.12,grip:1},{id:"sz-woods",surface:"gravel",from:.12,to:.55,grip:.72},{id:"sz-ford",surface:"water",from:.55,to:.6,grip:.4,depth:.35},{id:"sz-crest",surface:"gravel",from:.6,to:1,grip:.72}],y_={seed:1337,relief:7,resolution:15,surface:"grass",corridorWidth:36},b_={color:"#5fbf7f",path:"auto"},E_={density:.22},w_={schemaVersion:d_,id:h_,name:f_,biome:p_,difficulty:m_,start:g_,finish:x_,spline:__,road:v_,checkpoints:S_,surfaces:M_,terrain:y_,minimap:b_,foliage:E_},T_=1,A_="canyon-sprint",R_="Canyon Sprint",C_="canyon",L_=4,P_={position:[66.29,10.7,214.3],headingDeg:159.5},D_={t:1,gate:{width:11,height:6}},I_={closed:!0,tension:.55,points:[{x:66.29,y:10.7,z:214.3},{x:90.27,y:11.89,z:150.02},{x:107.05,y:11.74,z:107.49},{x:149.03,y:10.27,z:90.51},{x:213.23,y:7.82,z:66.93},{x:256.14,y:4.96,z:16.03},{x:241.26,y:2.33,z:-43.7},{x:181.65,y:.54,z:-81.3},{x:124.59,y:.01,z:-97.19},{x:97.45,y:.85,z:-123.86},{x:81.69,y:2.86,z:-180.51},{x:44.59,y:5.6,z:-240.5},{x:-14.98,y:8.43,z:-256.42},{x:-66.29,y:10.7,z:-214.3},{x:-90.27,y:11.89,z:-150.02},{x:-107.05,y:11.74,z:-107.49},{x:-149.03,y:10.27,z:-90.51},{x:-213.23,y:7.82,z:-66.93},{x:-256.14,y:4.96,z:-16.03},{x:-241.26,y:2.33,z:43.7},{x:-181.65,y:.54,z:81.3},{x:-124.59,y:.01,z:97.19},{x:-97.45,y:.85,z:123.86},{x:-81.69,y:2.86,z:180.51},{x:-44.59,y:5.6,z:240.5},{x:14.98,y:8.43,z:256.42}]},N_={width:8,sampleStep:2,surface:"gravel",bankingDeg:4},U_=[{id:"cp-mouth",name:"Canyon Mouth",t:.25,width:10,height:6},{id:"cp-narrows",name:"The Narrows",t:.5,width:10,height:6},{id:"cp-overhang",name:"Overhang",t:.7,width:10,height:6},{id:"cp-riverbed",name:"Riverbed",t:.9,width:11,height:6}],F_=[{id:"sz-bench",surface:"gravel",from:0,to:.3,grip:.68},{id:"sz-sand",surface:"sand",from:.3,to:.65,grip:.6},{id:"sz-exit",surface:"gravel",from:.65,to:1,grip:.68}],O_={seed:2451,relief:9,resolution:15,surface:"dirt",corridorWidth:40},B_={color:"#d98c4a",path:"auto"},z_={density:.18},k_={schemaVersion:T_,id:A_,name:R_,biome:C_,difficulty:L_,start:P_,finish:D_,spline:I_,road:N_,checkpoints:U_,surfaces:F_,terrain:O_,minimap:B_,foliage:z_},G_=1,H_="coastal-cliffs",V_="Coastal Cliffs",W_="coastal",X_=2,$_={position:[108.8,11.84,159.03],headingDeg:146.1},q_={t:1,gate:{width:13,height:6}},Y_={closed:!0,tension:.45,points:[{x:108.8,y:11.84,z:159.03},{x:134.74,y:10.54,z:120.37},{x:186.66,y:8.2,z:98.96},{x:250.29,y:5.35,z:62.79},{x:280.59,y:2.65,z:1.17},{x:252.15,y:.72,z:-61.04},{x:188.87,y:0,z:-98.13},{x:136.04,y:.65,z:-119.51},{x:109.48,y:2.53,z:-157.21},{x:84.34,y:5.2,z:-219.63},{x:34.21,y:8.06,z:-272.27},{x:-32.04,y:10.44,z:-273.32},{x:-83.1,y:11.81,z:-221.88},{x:-108.8,y:11.84,z:-159.03},{x:-134.74,y:10.54,z:-120.37},{x:-186.66,y:8.2,z:-98.96},{x:-250.29,y:5.35,z:-62.79},{x:-280.59,y:2.65,z:-1.17},{x:-252.15,y:.72,z:61.04},{x:-188.87,y:0,z:98.13},{x:-136.04,y:.65,z:119.51},{x:-109.48,y:2.53,z:157.21},{x:-84.34,y:5.2,z:219.63},{x:-34.21,y:8.06,z:272.27},{x:32.04,y:10.44,z:273.32},{x:83.1,y:11.81,z:221.88}]},K_={width:10,sampleStep:2,surface:"tarmac",bankingDeg:2},Z_=[{id:"cp-headland",name:"Headland",t:.25,width:12,height:6},{id:"cp-seafront",name:"Seafront",t:.5,width:12,height:6},{id:"cp-lighthouse",name:"Lighthouse",t:.75,width:12,height:6}],J_=[{id:"sz-clifftop",surface:"tarmac",from:0,to:.7,grip:1.05},{id:"sz-descent",surface:"gravel",from:.7,to:1,grip:.8}],Q_={seed:3579,relief:6,resolution:15,surface:"sand",corridorWidth:34},j_={color:"#4aa3d8",path:"auto"},ev={density:.24},tv={schemaVersion:G_,id:H_,name:V_,biome:W_,difficulty:X_,start:$_,finish:q_,spline:Y_,road:K_,checkpoints:Z_,surfaces:J_,terrain:Q_,minimap:j_,foliage:ev},nv=1,iv="desert-dunes",sv="Desert Dunes",rv="desert",av=4,ov={position:[120.24,8.56,95.42],headingDeg:101.2},cv={t:1,gate:{width:13,height:6}},lv={closed:!0,tension:.6,points:[{x:120.24,y:8.56,z:95.42},{x:188.91,y:5.51,z:81.88},{x:259.55,y:2.58,z:38.48},{x:264.75,y:.58,z:-30.47},{x:199.12,y:.02,z:-78.7},{x:126.59,y:1.07,z:-93.9},{x:95.42,y:3.44,z:-120.24},{x:81.88,y:6.49,z:-188.91},{x:38.48,y:9.42,z:-259.55},{x:-30.47,y:11.42,z:-264.75},{x:-78.7,y:11.98,z:-199.12},{x:-93.9,y:10.93,z:-126.59},{x:-120.24,y:8.56,z:-95.42},{x:-188.91,y:5.51,z:-81.88},{x:-259.55,y:2.58,z:-38.48},{x:-264.75,y:.58,z:30.47},{x:-199.12,y:.02,z:78.7},{x:-126.59,y:1.07,z:93.9},{x:-95.42,y:3.44,z:120.24},{x:-81.88,y:6.49,z:188.91},{x:-38.48,y:9.42,z:259.55},{x:30.47,y:11.42,z:264.75},{x:78.7,y:11.98,z:199.12},{x:93.9,y:10.93,z:126.59}]},uv={width:11,sampleStep:2,surface:"sand",bankingDeg:0},dv=[{id:"cp-dune1",name:"First Dune",t:.3,width:13,height:6},{id:"cp-dune2",name:"Second Dune",t:.6,width:13,height:6},{id:"cp-oasis",name:"Oasis",t:.8,width:13,height:6}],hv=[{id:"sz-hardpack",surface:"dirt",from:0,to:.25,grip:.62},{id:"sz-dunes",surface:"sand",from:.25,to:.75,grip:.55},{id:"sz-oasis",surface:"gravel",from:.75,to:1,grip:.7}],fv={seed:4693,relief:8,resolution:15,surface:"sand",corridorWidth:44},pv={color:"#e6c15a",path:"auto"},mv={density:.26},gv={schemaVersion:nv,id:iv,name:sv,biome:rv,difficulty:av,start:ov,finish:cv,spline:lv,road:uv,checkpoints:dv,surfaces:hv,terrain:fv,minimap:pv,foliage:mv},xv=1,_v="mountain-pass",vv="Mountain Pass",Sv="alpine",Mv=5,yv={position:[246.57,3.34,95.86],headingDeg:179.8},bv={t:1,gate:{width:12,height:6}},Ev={closed:!0,tension:.6,points:[{x:246.57,y:3.34,z:95.86},{x:246.82,y:1.27,z:36.39},{x:194.79,y:.14,z:-15.22},{x:156.07,y:.16,z:-48.69},{x:164.17,y:1.35,z:-95.49},{x:178.88,y:3.45,z:-167.04},{x:149.08,y:6.06,z:-220.17},{x:83.13,y:8.66,z:-213.83},{x:25.76,y:10.73,z:-174.73},{x:-13.03,y:11.86,z:-166.77},{x:-63.13,y:11.84,z:-202.35},{x:-130.77,y:10.65,z:-224.83},{x:-175.52,y:8.55,z:-187.95},{x:-170.98,y:5.94,z:-115.77},{x:-154.21,y:3.34,z:-59.95},{x:-178.58,y:1.27,z:-26.33},{x:-233.9,y:.14,z:18.28},{x:-254.42,y:.16,z:79.37},{x:-207.53,y:1.35,z:120.71},{x:-135.4,y:3.45,z:126.44},{x:-92.01,y:6.06,z:135.89},{x:-72.68,y:8.66,z:186.95},{x:-36.96,y:10.73,z:250.67},{x:20.47,y:11.86,z:261.93},{x:64.93,y:11.84,z:208.14},{x:85.42,y:10.65,z:146.87},{x:117.96,y:8.55,z:126.32},{x:185.07,y:5.94,z:125.31}]},wv={width:8,sampleStep:2,surface:"gravel",bankingDeg:3},Tv=[{id:"cp-lower",name:"Lower Slopes",t:.2,width:10,height:6},{id:"cp-switch",name:"Switchback",t:.4,width:10,height:6},{id:"cp-summit",name:"Summit",t:.6,width:10,height:6},{id:"cp-descent",name:"Descent",t:.8,width:10,height:6}],Av=[{id:"sz-lower",surface:"gravel",from:0,to:.35,grip:.7},{id:"sz-snowline",surface:"snow",from:.35,to:.7,grip:.5,depth:.05},{id:"sz-descent",surface:"dirt",from:.7,to:1,grip:.65}],Rv={seed:5827,relief:10,resolution:15,surface:"snow",corridorWidth:38},Cv={color:"#cfe3f2",path:"auto"},Lv={density:.18},Pv={schemaVersion:xv,id:_v,name:vv,biome:Sv,difficulty:Mv,start:yv,finish:bv,spline:Ev,road:wv,checkpoints:Tv,surfaces:Av,terrain:Rv,minimap:Cv,foliage:Lv},Dv=1,Iv="valley-rally",Nv="Valley Rally",Uv="valley",Fv=3,Ov={position:[225.45,.13,15.99],headingDeg:-130.9},Bv={t:1,gate:{width:13,height:6}},zv={closed:!0,tension:.5,points:[{x:225.45,y:.13,z:15.99},{x:172.61,y:.22,z:-29.78},{x:155.08,y:1.63,z:-67.87},{x:171.37,y:4.04,z:-131.41},{x:159.31,y:6.9,z:-199.05},{x:99.05,y:9.55,z:-214.12},{x:34.94,y:11.39,z:-180.08},{x:-8.26,y:12,z:-165.03},{x:-58.9,y:11.23,z:-196.17},{x:-127.66,y:9.26,z:-216.21},{x:-170.96,y:6.55,z:-174.54},{x:-164.33,y:3.71,z:-101.69},{x:-155.87,y:1.39,z:-50.35},{x:-193.5,y:.13,z:-13.72},{x:-241.28,y:.22,z:41.63},{x:-229.69,y:1.63,z:100.52},{x:-161.92,y:4.04,z:124.16},{x:-103.13,y:6.9,z:128.86},{x:-77.29,y:9.55,z:167.07},{x:-45.06,y:11.39,z:232.24},{x:12.74,y:12,z:254.44},{x:61.88,y:11.23,z:206.09},{x:85.88,y:9.26,z:145.45},{x:122.93,y:6.55,z:125.51},{x:192.82,y:3.71,z:119.31},{x:243.79,y:1.39,z:78.75}]},kv={width:10,sampleStep:2,surface:"tarmac",bankingDeg:0},Gv=[{id:"cp-entry",name:"Valley Entry",t:.3,width:12,height:6},{id:"cp-rapids",name:"Rapids",t:.6,width:12,height:6},{id:"cp-exit",name:"Valley Exit",t:.85,width:12,height:6}],Hv=[{id:"sz-road",surface:"tarmac",from:0,to:.4,grip:1},{id:"sz-track",surface:"gravel",from:.4,to:.8,grip:.72},{id:"sz-woods",surface:"dirt",from:.8,to:1,grip:.66}],Vv={seed:6911,relief:6,resolution:15,surface:"grass",corridorWidth:36},Wv={color:"#e0a34a",path:"auto"},Xv={density:.25},$v={schemaVersion:Dv,id:Iv,name:Nv,biome:Uv,difficulty:Fv,start:Ov,finish:Bv,spline:zv,road:kv,checkpoints:Gv,surfaces:Hv,terrain:Vv,minimap:Wv,foliage:Xv},qv={"alpine-forest.json":{default:w_},"canyon-sprint.json":{default:k_},"coastal-cliffs.json":{default:tv},"desert-dunes.json":{default:gv},"mountain-pass.json":{default:Pv},"valley-rally.json":{default:$v}};function Yv(){return Object.entries(qv).map(([n,e])=>({source:n,data:e.default??e})).sort((n,e)=>n.source.localeCompare(e.source))}class Kv{circuits=new Map;constructor(e=Yv()){for(const t of e){const i=r_(t.data,t.source);if(this.circuits.has(i.id))throw new Error(`duplicate stage id '${i.id}' (from ${t.source})`);this.circuits.set(i.id,i)}if(this.circuits.size===0)throw new Error("no stages found — add a JSON file under src/stage/data/")}get size(){return this.circuits.size}has(e){return this.circuits.has(e)}load(e){const t=this.circuits.get(e);if(!t)throw new Error(`unknown stage: ${e}`);return t}list(){return[...this.circuits.values()].map(e=>({id:e.id,name:e.name,biome:e.biome,difficulty:e.difficulty,lengthM:hi(e.spline,e.road.sampleStep).length,source:e.source})).sort((e,t)=>e.id.localeCompare(t.id))}}const Zv={tarmac:4869975,gravel:10259306,dirt:7296058,grass:6257215,water:3108751,sand:14206092,snow:15265522,mud:4930346};function Jv(n,e){const t=e.count-1;return n.surfaces.map((i,s)=>{const r=s===n.surfaces.length-1,a=Math.min(Math.round(i.from*t),t),o=r?t:Math.min(Math.round(i.to*t),t);return{id:i.id,surface:i.surface,from:i.from,to:i.to,grip:i.grip,...i.depth!==void 0?{depth:i.depth}:{},startIndex:a,endIndex:Math.max(o,a+(r?0:1))}})}function Qv(n,e){const t=Math.min(Math.max(e,0),1);return n.surfaces.find(s=>t>=s.from&&(t<s.to||s.to>=1))?.surface??n.road.surface}function jv(n,e){return n.find(t=>e>=t.startIndex&&e<=t.endIndex)}function eS(n){return n*Math.PI/180}function tS(n,e,t){const i=n.count,s=i*2,r=new Float32Array(s*3),a=new Float32Array(s*3),o=new Float32Array(s*2),l=new Float32Array(s*3),c=e.width/2,u=eS(e.bankingDeg),f=new Ie;for(let x=0;x<i;x+=1){const _=n.positionAt(x),g=new z(n.tangentAt(x).x,n.tangentAt(x).y,n.tangentAt(x).z).normalize(),h=new z(n.normalAt(x).x,n.normalAt(x).y,n.normalAt(x).z).normalize();u!==0&&h.applyAxisAngle(g,u);const v=new z(_.x,_.y,_.z).addScaledVector(h,-c),T=new z(_.x,_.y,_.z).addScaledVector(h,c),S=new z().crossVectors(g,h).normalize(),A=x*2*3,y=A+3;r[A]=v.x,r[A+1]=v.y,r[A+2]=v.z,r[y]=T.x,r[y+1]=T.y,r[y+2]=T.z;for(const w of[A,y])a[w]=S.x,a[w+1]=S.y,a[w+2]=S.z;const m=x*2*2;o[m]=0,o[m+1]=n.distances[x],o[m+2]=1,o[m+3]=n.distances[x];const R=jv(t,x)?.surface??e.surface;f.setHex(Zv[R]);for(const w of[A,y])l[w]=f.r,l[w+1]=f.g,l[w+2]=f.b}const d=[];for(let x=0;x<i-1;x+=1){const _=x*2,g=_+1,h=(x+1)*2,v=h+1;d.push(_,h,g),d.push(g,h,v)}const p=new Zt;return p.setAttribute("position",new Vt(r,3)),p.setAttribute("normal",new Vt(a,3)),p.setAttribute("uv",new Vt(o,2)),p.setAttribute("color",new Vt(l,3)),p.setIndex(d),p.computeBoundingSphere(),{geometry:p,spans:t,vertexCount:s}}const ps={clear:{id:"clear",label:"Clear",fogNear:90,fogFar:360,fogColor:724499,sunScale:1,ambientScale:1,skyBlend:0,gripMultiplier:1},rain:{id:"rain",label:"Rain",fogNear:40,fogFar:180,fogColor:2764856,sunScale:.55,ambientScale:.9,skyBlend:.5,gripMultiplier:.65},fog:{id:"fog",label:"Fog",fogNear:18,fogFar:110,fogColor:10134701,sunScale:.5,ambientScale:1.1,skyBlend:.7,gripMultiplier:.8},dusk:{id:"dusk",label:"Dusk",fogNear:60,fogFar:260,fogColor:2892096,sunScale:.85,ambientScale:.9,skyBlend:.35,gripMultiplier:.95,forcesTimeOfDay:"dusk"}};function ad(n){return(ps[n]??ps.clear).gripMultiplier}function ml(n,e){return(Number.isFinite(n)?n:0)*ad(e)}function uo(n){return typeof n=="string"&&Wo.includes(n)}const Er={midday:.5,dusk:.85},nS=[{at:0,background:329485,sunColor:2832988,sunIntensity:.15,sunDirection:[-40,20,30],ambientSky:1779520,ambientGround:658448,ambientIntensity:.25},{at:.15,background:2898778,sunColor:16757370,sunIntensity:.9,sunDirection:[-80,18,40],ambientSky:9413840,ambientGround:3813670,ambientIntensity:.6},{at:.5,background:9422079,sunColor:16773328,sunIntensity:2,sunDirection:[60,90,40],ambientSky:10339583,ambientGround:3813670,ambientIntensity:.85},{at:.85,background:7031406,sunColor:16751964,sunIntensity:1.35,sunDirection:[-70,26,55],ambientSky:11565702,ambientGround:3023926,ambientIntensity:.5},{at:1,background:329485,sunColor:2832988,sunIntensity:.15,sunDirection:[-40,20,30],ambientSky:1779520,ambientGround:658448,ambientIntensity:.25}];function iS(n){return Number.isFinite(n)?n<0?0:n>1?1:n:0}function dr(n){return typeof n=="number"?iS(n):Er[n]??Er.midday}function sS(n){return Math.abs(n-Er.dusk)<Math.abs(n-Er.midday)?"dusk":"midday"}function cs(n,e,t){return n+(e-n)*t}const gl=new Ie,xl=new Ie,_l=new Ie;function Pi(n,e,t){return gl.setHex(n),xl.setHex(e),_l.copy(gl).lerp(xl,t),_l.getHex()}function rS(n,e,t){return[cs(n[0],e[0],t),cs(n[1],e[1],t),cs(n[2],e[2],t)]}function aS(n){const e=nS;let t=e[0],i=e[e.length-1];for(let a=0;a<e.length-1;a+=1){const o=e[a],l=e[a+1];if(n>=o.at&&n<=l.at){t=o,i=l;break}}const s=i.at-t.at,r=s>1e-9?(n-t.at)/s:0;return{background:Pi(t.background,i.background,r),sunColor:Pi(t.sunColor,i.sunColor,r),sunIntensity:cs(t.sunIntensity,i.sunIntensity,r),sunDirection:rS(t.sunDirection,i.sunDirection,r),ambientSky:Pi(t.ambientSky,i.ambientSky,r),ambientGround:Pi(t.ambientGround,i.ambientGround,r),ambientIntensity:cs(t.ambientIntensity,i.ambientIntensity,r)}}function vl(n,e="clear"){const t=ps[e]??ps.clear,i=dr(n),s=aS(i);return{timeOfDay:typeof n=="string"?n:sS(i),dayFraction:i,background:Pi(s.background,t.fogColor,t.skyBlend),sunColor:s.sunColor,sunIntensity:s.sunIntensity*t.sunScale,sunDirection:s.sunDirection,ambientSky:Pi(s.ambientSky,t.fogColor,t.skyBlend*.5),ambientGround:s.ambientGround,ambientIntensity:s.ambientIntensity*t.ambientScale,fogColor:t.fogColor,fogNear:t.fogNear,fogFar:t.fogFar,weather:t.id,gripMultiplier:ad(t.id)}}function od(n,e={}){const t=new Gu(10339583,3813670,.85),i=new Wu(16773328,2);i.castShadow=e.shadows??!0;const s=e.shadowMapSize??1024;i.shadow.mapSize.set(s,s),n.add(t),n.add(i),n.add(i.target),n.background instanceof Ie||(n.background=new Ie(724499)),n.fog||(n.fog=new ki(724499,90,360));let r=dr(e.timeOfDay??"midday"),a=e.weather&&uo(e.weather)?e.weather:"clear",o=vl(r,a);const l=n.fog,c=n.background;function u(){o=vl(r,a),c.setHex(o.background),l.color.setHex(o.fogColor),l.near=o.fogNear,l.far=o.fogFar,i.color.setHex(o.sunColor),i.intensity=o.sunIntensity,i.position.set(o.sunDirection[0],o.sunDirection[1],o.sunDirection[2]),i.target.position.set(0,0,0),i.target.updateMatrixWorld(),t.color.setHex(o.ambientSky),t.groundColor.setHex(o.ambientGround),t.intensity=o.ambientIntensity,n.background=c,n.fog=l}function f(d){if(!uo(d))return o;a=d;const p=ps[d].forcesTimeOfDay;return p&&(r=dr(p)),u(),o}return u(),{scene:n,sun:i,ambient:t,get timeOfDay(){return o.timeOfDay},get weather(){return a},get state(){return o},setTimeOfDay(d){return r=dr(d),u(),o},setWeather:f,dispose(){n.remove(t),n.remove(i),n.remove(i.target)}}}const oS={forest:{ground:3362858,ridge:7308370,roughness:.96,reliefScale:1.4,ridgeHeight:14},alpine:{ground:5333099,ridge:15002865,roughness:.9,reliefScale:1.8,ridgeHeight:22},coastal:{ground:10129258,ridge:13485732,roughness:1,reliefScale:.7,ridgeHeight:9},valley:{ground:5008186,ridge:9415267,roughness:.97,reliefScale:.9,ridgeHeight:11},canyon:{ground:9067068,ridge:13668448,roughness:1,reliefScale:1.6,ridgeHeight:20},desert:{ground:13215850,ridge:15126422,roughness:1,reliefScale:.8,ridgeHeight:8},tundra:{ground:9412776,ridge:15265522,roughness:.92,reliefScale:1.2,ridgeHeight:15}},ho={maxTriangles:16e3,maxDrawCalls:4},cS=240,cd=.04;function Js(n,e,t){let i=t>>>0^Math.imul(n|0,668265261)^Math.imul(e|0,374761393);return i=Math.imul(i^i>>>15,2246822507),i=Math.imul(i^i>>>13,3266489909),i^=i>>>16,(i>>>0)/4294967296}function fo(n){return n*n*(3-2*n)}function lS(n,e,t){const i=Math.floor(n),s=Math.floor(e),r=fo(n-i),a=fo(e-s),o=Js(i,s,t),l=Js(i+1,s,t),c=Js(i,s+1,t),u=Js(i+1,s+1,t),f=o+(l-o)*r,d=c+(u-c)*r;return f+(d-f)*a}function uS(n,e,t,i=4){let s=0,r=.5,a=1,o=0;for(let l=0;l<i;l+=1)s+=lS(n*a,e*a,t+l*1013)*r,o+=r,r*=.5,a*=2;return o>0?s/o:0}function $o(n,e,t){return Number.isFinite(n)?n<e?e:n>t?t:n:e}function Sl(n,e,t,i,s){const r=t.sampleAtT(i),a=n.road.width/2,o=Math.max(n.terrain.corridorWidth,.001),l=Math.max(0,Math.abs(s)-a),c=$o(l/o,0,1),u=fo(c),f=e.ridgeHeight*u,d=n.terrain.relief*e.reliefScale,p=uS(r.position.x*.015+s*.03,r.position.z*.015,n.terrain.seed),x=d*u*(.35+.65*p);return r.position.y-cd+f+x}function dS(n){const e=Math.max(1,Math.ceil((n.count-1)/(cS-1)));return{sections:Math.max(2,Math.floor((n.count-1)/e)+1),stride:e}}function ld(n,e){const{sections:t}=dS(e);return{sections:t,columns:$o(Math.round(n.terrain.resolution),5,64)}}function ud(n,e){const{sections:t,columns:i}=ld(n,e);return{vertices:t*i,triangles:(t-1)*(i-1)*2,drawCalls:1,corridorWidth:n.terrain.corridorWidth*2}}function hS(n,e){const t=oS[n.biome],{sections:i,columns:s}=ld(n,e),r=n.terrain.corridorWidth,a=i*s,o=new Float32Array(a*3),l=new Float32Array(a*3),c=new Ie(t.ground),u=new Ie(t.ridge),f=new Ie,d=t.ridgeHeight+n.terrain.relief*t.reliefScale;for(let h=0;h<i;h+=1){const v=i===1?0:h/(i-1),T=e.sampleAtT(v);for(let S=0;S<s;S+=1){const A=s===1?.5:S/(s-1),y=-r+2*r*A,m=Sl(n,t,e,v,y),M=(h*s+S)*3;o[M]=T.position.x+T.normal.x*y,o[M+1]=m,o[M+2]=T.position.z+T.normal.z*y;const R=$o((m-(T.position.y-cd))/Math.max(d,.001),0,1);f.copy(c).lerp(u,R),l[M]=f.r,l[M+1]=f.g,l[M+2]=f.b}}const p=[];for(let h=0;h<i-1;h+=1)for(let v=0;v<s-1;v+=1){const T=h*s+v,S=T+1,A=T+s,y=A+1;p.push(T,A,S),p.push(S,A,y)}const x=new Zt;x.setAttribute("position",new Vt(o,3)),x.setAttribute("color",new Vt(l,3)),x.setIndex(p),x.computeVertexNormals(),x.computeBoundingSphere();const _=new cn({vertexColors:!0,roughness:t.roughness,metalness:0}),g=new Mt(x,_);return g.name="terrain",g.receiveShadow=!0,{mesh:g,stats:ud(n,e),appearance:t,surface:n.terrain.surface,sampleHeight:(h,v)=>Sl(n,t,e,h,v)}}function Qs(n){n.computeBoundingBox();const e=n.boundingBox,t=e.max.y-e.min.y||1;return n.translate(0,-e.min.y,0),n.scale(1,1/t,1),n.computeBoundingBox(),n}const fS={conifer:()=>Qs(new zo(1,1,7,1)),broadleaf:()=>Qs(new Go(.5,0)),shrub:()=>Qs(new Ho(.5,0).scale(1,.8,1)),rock:()=>Qs(new ko(.5,0).scale(1,.45,1))},Ml={forest:{band:.9,species:[{kind:"conifer",color:3104058,height:8,radius:2.2,per100m:46,roughness:.9},{kind:"broadleaf",color:4881478,height:6,radius:2.6,per100m:34,roughness:.85},{kind:"shrub",color:7311167,height:1.2,radius:1.1,per100m:70,roughness:.95}]},alpine:{band:.75,species:[{kind:"conifer",color:2838332,height:10,radius:2,per100m:36,roughness:.9},{kind:"rock",color:9277332,height:1.8,radius:2.4,per100m:26,roughness:.8}]},coastal:{band:.85,species:[{kind:"broadleaf",color:5999182,height:5,radius:2.8,per100m:30,roughness:.85},{kind:"shrub",color:8362578,height:1,radius:1.2,per100m:58,roughness:.95}]},valley:{band:.92,species:[{kind:"broadleaf",color:5406531,height:7,radius:3,per100m:38,roughness:.85},{kind:"shrub",color:7639626,height:1.3,radius:1.2,per100m:66,roughness:.95}]},canyon:{band:.8,species:[{kind:"rock",color:10255196,height:2.6,radius:3,per100m:30,roughness:.82},{kind:"shrub",color:8025154,height:.9,radius:1,per100m:44,roughness:.95}]},desert:{band:.85,species:[{kind:"rock",color:11569758,height:2.2,radius:2.6,per100m:24,roughness:.8},{kind:"shrub",color:9145170,height:.8,radius:.9,per100m:34,roughness:.95}]},tundra:{band:.8,species:[{kind:"conifer",color:3363914,height:6,radius:1.8,per100m:22,roughness:.9},{kind:"rock",color:10133670,height:1.4,radius:2,per100m:30,roughness:.8}]}},pS={conifer:14,broadleaf:20,shrub:8,rock:36},Cn={maxInstancesPerSpecies:1200,maxInstances:3e3,maxDrawCalls:3,maxTriangles:ho.maxTriangles};function dd(n){return Ml[n]??Ml.valley}function mS(n){let e=n>>>0;return()=>{e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}function gS(n,e,t){const i=n.per100m/100*e*t;return Math.max(1,Math.min(Cn.maxInstancesPerSpecies,Math.round(i)))}function hd(n){return Math.max(0,Math.min(2,n))}function fd(n,e,t){const i=[];let s=Cn.maxInstances;for(const r of n.species){const a=Math.min(gS(r,e,t),s);s-=a,i.push(a)}return{capacities:i,triangles:n.species.map(r=>pS[r.kind]??0)}}function pd(n,e){let t=0,i=0,s=0;return n.species.forEach((r,a)=>{const o=e.capacities[a];t+=o,i+=o*(e.triangles[a]??0),o>0&&(s+=1)}),{instances:t,triangles:i,drawCalls:s,species:n.species.length}}function xS(n,e){const t=dd(n.biome),i=Math.max(e.length,1);return pd(t,fd(t,i,hd(n.foliage.density)))}function _S(n,e,t){const i=dd(n.biome),s=hd(n.foliage.density),r=Math.max(e.length,1),a=n.road.width/2,o=Math.max(n.terrain.corridorWidth,n.road.width+4),l=a+Math.max(1.5,n.road.width*.35),c=Math.max(l,l+(o-l)*i.band),u=new Dn;u.name="foliage";const f=mS((n.foliage.seed^2654435769)>>>0),d=fd(i,r,s),p=d.capacities;return i.species.forEach((x,_)=>{const g=fS[x.kind](),h=p[_],v=new cn({color:x.color,roughness:x.roughness,metalness:0,flatShading:!0}),T=new of(g,v,h);T.name=`foliage:${x.kind}:${_}`,T.count=h,T.castShadow=x.kind!=="shrub"&&x.kind!=="rock",T.receiveShadow=!1,T.frustumCulled=!1;const S=new lt,A=new z,y=new di,m=new z,M=new z(0,1,0);for(let R=0;R<h;R+=1){const w=h===1?f():(R+f())/h,L=e.sampleAtT(Math.min(.999999,w)),B=(f()<.5?-1:1)*(l+f()*(c-l)),D=t.sampleHeight(Math.min(.999999,w),B),F=x.height*(.75+f()*.5),H=x.radius*(.8+f()*.4);A.set(L.position.x+L.normal.x*B,D,L.position.z+L.normal.z*B),y.setFromAxisAngle(M,f()*Math.PI*2),m.set(H,F,H),S.compose(A,y,m),T.setMatrixAt(R,S)}T.instanceMatrix.needsUpdate=!0,u.add(T)}),{group:u,stats:pd(i,d),capacities:p}}const Ai={maxTriangles:ho.maxTriangles,maxDrawCalls:ho.maxDrawCalls};function vS(n,e,t="midday"){const i=xS(n,e),s=ud(n,e),r={triangles:s.triangles+i.triangles,drawCalls:s.drawCalls+i.drawCalls},a=[];return i.instances>Cn.maxInstances&&a.push(`foliage instances ${i.instances} > ${Cn.maxInstances}`),i.drawCalls>Cn.maxDrawCalls&&a.push(`foliage draw calls ${i.drawCalls} > ${Cn.maxDrawCalls}`),i.triangles>Cn.maxTriangles&&a.push(`foliage triangles ${i.triangles} > ${Cn.maxTriangles}`),r.triangles>Ai.maxTriangles&&a.push(`nature triangles ${r.triangles} > ${Ai.maxTriangles} (foliage ${i.triangles} + terrain ${s.triangles})`),r.drawCalls>Ai.maxDrawCalls&&a.push(`nature draw calls ${r.drawCalls} > ${Ai.maxDrawCalls}`),{ok:a.length===0,stageId:n.id,timeOfDay:t,foliage:i,terrain:s,combined:r,limits:{maxTriangles:Ai.maxTriangles,maxDrawCalls:Ai.maxDrawCalls,foliageMaxTriangles:Cn.maxTriangles},violations:a}}const SS=4;function MS(n,e,t){return Number.isFinite(n)?n<e?e:n>t?t:n:e}function md(n,e,t=SS){const i=n.road.width/2+Math.max(0,t),s=Math.max(e.count-1,1);function r(o,l){let c=0,u=1/0;for(let _=0;_<e.count;_+=1){const g=e.positionAt(_),h=o-g.x,v=l-g.z,T=h*h+v*v;T<u&&(u=T,c=_)}const f=c/s,d=e.sampleAtT(f),p=(o-d.position.x)*d.normal.x+(l-d.position.z)*d.normal.z,x=Math.atan2(d.tangent.x,d.tangent.z);return{t:f,lateral:p,position:d.position,normal:d.normal,heading:x}}function a(o,l,c){const u=r(o,l),f=u.lateral;if(Math.abs(f)<=i+1e-9)return{contained:!1,lateral:f,limit:i,impact:1,position:{x:o,y:u.position.y,z:l},t:u.t};const d=f>=0?1:-1,p=Math.abs(f)-i,x=MS(1-p/Math.max(i,1),.25,.9);return{contained:!0,lateral:f,limit:i,impact:x,position:{x:u.position.x+u.normal.x*d*i,y:u.position.y,z:u.position.z+u.normal.z*d*i},t:u.t}}return{halfWidth:i,shoulder:Math.max(0,t),project:r,resolve:a,apply(o){const l=o.getState(),c=a(l.x,l.z,l.yaw);return c.contained&&o.setState({x:c.position.x,z:c.position.z,vLat:0,vLong:l.vLong*c.impact}),c}}}function yS(n,e=1){if(n.length===0)return"";const t=n.map(a=>({x:a.x*e,y:a.y*e})),[i,...s]=t,r=s.map(a=>`L ${a.x.toFixed(4)} ${a.y.toFixed(4)}`);return`M ${i.x.toFixed(4)} ${i.y.toFixed(4)} ${r.join(" ")}`.trim()}function bS(n,e){const t=n.path==="auto"?u_(e):rd(n.path);return{points:t,d:yS(t)}}const ES=3718648,wS=15911244,TS=16317180;function hr(n,e,t,i){const s=new Mt(new Sn(n,e,t),new cn({color:i,roughness:.6,metalness:.05}));return s.castShadow=!0,s.receiveShadow=!0,s}function yl(n,e,t){const i=new Dn,s=Math.max(.18,n*.03),r=hr(s,e,s,t);r.position.set(-n/2,e/2,0);const a=hr(s,e,s,t);a.position.set(n/2,e/2,0);const o=hr(n+s,s,s,t);return o.position.set(0,e,0),i.add(r,a,o),i}function gd(n){return Math.atan2(n.x,n.z)}function bl(n,e,t,i,s){const r=e.sampleAtT(t.t);return{id:t.id,name:t.name,index:i,kind:s,t:t.t,position:r.position,heading:gd(r.tangent),width:t.width,height:t.height,surface:Qv(n,t.t)}}function po(n){const e=hi(n.spline,n.road.sampleStep),t=vS(n,e,"midday");if(!t.ok)throw new Error(`stage ${n.id} exceeds the nature budget: ${t.violations.join("; ")}`);const i=Jv(n,e),s=tS(e,n.road,i),r=new Dn;r.name=`stage:${n.id}`;const a=hS(n,e);r.add(a.mesh);const o=new Mt(s.geometry,new cn({vertexColors:!0,roughness:.95,metalness:0}));o.name="road",o.receiveShadow=!0,r.add(o);const l=e.sampleAtT(0),c=hr(n.road.width,.05,.6,TS);c.name="start-line",c.position.set(l.position.x,l.position.y+.03,l.position.z),c.rotation.y=gd(l.tangent),r.add(c);const u=[];n.checkpoints.forEach((h,v)=>{const T=bl(n,e,h,v,"checkpoint"),S=yl(h.width,h.height,ES);S.name=`gate:${h.id}`,S.position.set(T.position.x,T.position.y,T.position.z),S.rotation.y=T.heading,r.add(S),u.push(T)});const f=bl(n,e,{id:"finish",name:"Finish",t:n.finish.t,width:n.finish.gate.width,height:n.finish.gate.height},u.length,"finish"),d=yl(n.finish.gate.width,n.finish.gate.height,wS);d.name="gate:finish",d.position.set(f.position.x,f.position.y,f.position.z),d.rotation.y=f.heading,r.add(d),u.push(f);const p=_S(n,e,a);r.add(p.group),r.updateMatrixWorld(!0);const x=new Kn().setFromObject(r),_=bS(n.minimap,e),g=md(n,e);return{circuit:n,group:r,gates:u,surfaces:i,road:o,terrain:a,foliage:p,containment:g,bounds:x,minimap:_}}function mo(n){n.group.traverse(e=>{const t=e;t.geometry&&t.geometry.dispose();const i=t.material;if(Array.isArray(i))for(const s of i)s.dispose();else i&&i.dispose()}),n.group.clear()}function js(n){return n.map(e=>({id:e.id,x:e.position.x,z:e.position.z,heading:e.heading,width:e.width}))}const AS=18,RS=20,CS=3;function LS(n,e){const i=[...n.checkpoints].sort((s,r)=>s.t-r.t).map(s=>({checkpointId:s.id,time:Math.round(Math.max(0,Math.min(1,s.t))*e*1e3)/1e3}));return i.push({checkpointId:"finish",time:e}),i}function PS(n,e=500,t){const i=Math.max(RS,e/AS),s=t!==void 0?Math.max(1,Math.floor(t)):n.spline.closed?CS:1,r=[...n.checkpoints].sort((a,o)=>a.t-o.t).map((a,o)=>({id:a.id,index:o,name:a.name}));return{id:n.id,name:n.name,checkpoints:r,finishId:"finish",countdownSeconds:3,penaltySeconds:5,maxPenalties:3,laps:s,opponents:[{name:"Vega",time:Math.round(i*.9*10)/10},{name:"Kovač",time:Math.round(i*1*10)/10},{name:"Rustad",time:Math.round(i*1.1*10)/10}],referenceSplits:LS(n,i)}}function El(n,e){const t=e.spline.points,i=t[0],s=t[1]??t[0],r=new z(s.x-i.x,0,s.z-i.z);r.lengthSq()<1e-6&&r.set(0,0,1),r.normalize(),n.position.set(i.x-r.x*22,i.y+11,i.z-r.z*22),n.lookAt(i.x+r.x*12,i.y+1,i.z+r.z*12)}function DS(n,e,t={}){const i=new Oo;i.background=new Ie(724499),i.fog=new ki(724499,80,320);const s=new Yt(55,1,.1,3e3),r=od(i,{shadowMapSize:1024}),a=n.list()[0].id;let o=po(n.load(a));i.add(o.group),r.setWeather(o.circuit.weather),El(s,o.circuit);let l=!1,c=null;function u(){c?.dispose(),c=t.player?t.player({scene:i,camera:s,world:o,circuit:o.circuit,spline:hi(o.circuit.spline,o.circuit.road.sampleStep),weather:()=>r.weather}):null}return u(),{scene:i,camera:s,get current(){return o.circuit},get world(){return o},get sky(){return r},get player(){return c},load(f){if(l)throw new Error("stage scene is disposed");const d=n.load(f);return d.id===o.circuit.id||(i.remove(o.group),mo(o),o=po(d),i.add(o.group),r.setWeather(d.weather),El(s,d),u()),d},update(f){c?.update(f)},interpolate(f){c?.interpolate(f)},resize(f,d){const p=f>0?f:1,x=d>0?d:1;s.aspect=p/x,s.updateProjectionMatrix()},dispose(){l||(l=!0,c?.dispose(),c=null,mo(o),r.dispose(),i.clear())}}}function IS(n){let e=0;for(const t of n)e+=t.delta;return e}function NS(n,e,t){const i=[{name:n,time:e,isPlayer:!0},...t.map(o=>({name:o.name,time:o.time,isPlayer:!1}))].sort((o,l)=>o.time-l.time),s=[];let r=Number.NEGATIVE_INFINITY,a=0;return i.forEach((o,l)=>{o.time!==r&&(a=l+1),r=o.time,s.push({...o,position:a})}),s}function US(n){return n.find(e=>e.isPlayer)?.position??null}function FS(n,e){let t=1;for(const i of e)i.time<n&&(t+=1);return t}function go(n,e){if(!n)return null;const t=n.find(i=>i.checkpointId===e);return t?t.time:null}function OS(n,e){const t=go(e,n.checkpointId);return t===null?null:n.time-t}function xd(n){const e=Number.isFinite(n)&&n>0?n:0;return String(Math.round(e))}function BS(n){const e=Number.isFinite(n)?n:0,t=Math.round(e*1e3);if(t===0)return"0.000";const i=t>0?"+":"-",s=Math.abs(t),r=Math.floor(s/1e3),a=s%1e3;return`${i}${r}.${String(a).padStart(3,"0")}`}function hn(n){const e=Number.isFinite(n)&&n>0?n:0,t=Math.round(e*1e3),i=Math.floor(t/6e4),s=Math.floor(t%6e4/1e3),r=t%1e3;return`${i}:${String(s).padStart(2,"0")}.${String(r).padStart(3,"0")}`}const zS=1,pa=1e-9;function kS(n,e){return!Number.isFinite(n)||n<=0?0:Math.min(n,e)}function wl(n){return Number.isFinite(n)?Math.min(1,Math.max(0,n)):0}class GS{maxDelta;playerName;_phase="stage_select";_stage=null;_countdownRemaining=0;_elapsed=0;_nextIndex=0;_splits=[];_lastSplitTime=0;_penaltySeconds=0;_missedCount=0;_result=null;_laps=1;_currentLap=1;_completedLaps=0;_lapStartTime=0;_lapTimes=[];constructor(e={}){if(this.maxDelta=e.maxDelta??zS,!(this.maxDelta>0))throw new Error("maxDelta must be > 0");this.playerName=e.playerName??"You"}get phase(){return this._phase}get stage(){return this._stage}get totalLaps(){return this._laps}get currentLap(){return this._currentLap}get completedLaps(){return this._completedLaps}get lapTimes(){return[...this._lapTimes]}get elapsed(){return this._elapsed}get inputEnabled(){return this._phase==="racing"}get countdownRemaining(){return this._phase==="countdown"?Math.max(0,Math.ceil(this._countdownRemaining-pa)):0}get nextCheckpoint(){return!this._stage||this._phase!=="racing"?null:this._stage.checkpoints[this._nextIndex]??null}get missedCount(){return this._missedCount}get penaltySeconds(){return this._penaltySeconds}get result(){return this._result}get lastSplit(){return this._splits[this._splits.length-1]??null}get _currentLapLastSplit(){for(let e=this._splits.length-1;e>=0;e-=1){const t=this._splits[e];if((t.lap??1)===this._currentLap)return t}return null}get progressRatio(){if(this._phase==="finished")return 1;if(!this._stage)return 0;const e=this._currentLapLastSplit;if(!e)return 0;const t=this._stage.referenceSplits,i=go(t,this._stage.finishId),s=go(t,e.checkpointId);if(i!==null&&s!==null&&i>0)return wl(s/i);const r=this._stage.checkpoints.length+1;return wl((e.index+1)/r)}get projectedPosition(){if(!this._stage||this._phase!=="racing"||!this._currentLapLastSplit)return null;const e=this.progressRatio;if(!(e>0))return null;const t=this._elapsed-this._lapStartTime,i=t/e,s=this._laps-this._currentLap+1,r=this._elapsed-t+s*i;return FS(r,this._stage.opponents)}startStage(e){this._phase==="countdown"||this._phase==="racing"||(this._stage=e,this._laps=Number.isFinite(e.laps)?Math.max(1,Math.floor(e.laps)):1,this._enterCountdown())}update(e){const t=kS(e,this.maxDelta);if(t!==0){if(this._phase==="countdown"){this._countdownRemaining-=t,this._countdownRemaining<=pa&&this._enterRacing();return}this._phase==="racing"&&(this._elapsed+=t)}}crossGate(e){if(this._phase!=="racing"||!this._stage)return;const t=this._stage;if(e===t.finishId){this._completedLaps+1<this._laps?this._completeLap():this._finishRun();return}const i=t.checkpoints.find(s=>s.id===e);i&&(i.index<this._nextIndex||(this._applyMissesUpTo(i.index),this._phase==="racing"&&(this._recordSplit(i.id,i.index),this._nextIndex=i.index+1)))}finish(){this._phase==="racing"&&this._finishRun()}restart(){if(!this._stage){this._phase="stage_select";return}this._enterCountdown()}quit(){this._stage=null,this._phase="stage_select",this._resetRunState()}_enterCountdown(){this._resetRunState(),this._phase="countdown",this._countdownRemaining=this._stage?.countdownSeconds??0,this._countdownRemaining<=pa&&this._enterRacing()}_enterRacing(){this._phase="racing",this._elapsed=0,this._lastSplitTime=0}_resetRunState(){this._countdownRemaining=0,this._elapsed=0,this._nextIndex=0,this._splits=[],this._lastSplitTime=0,this._penaltySeconds=0,this._missedCount=0,this._result=null,this._currentLap=1,this._completedLaps=0,this._lapStartTime=0,this._lapTimes=[]}_applyMissesUpTo(e){const t=this._stage;if(t){for(;this._nextIndex<e;)this._nextIndex+=1,this._missedCount+=1,this._penaltySeconds+=t.penaltySeconds;this._missedCount>t.maxPenalties&&(this._phase="invalidated",this._result=this._buildResult(!1))}}_recordSplit(e,t){this._splits.push({checkpointId:e,index:t,delta:this._elapsed-this._lastSplitTime,time:this._elapsed,lap:this._currentLap}),this._lastSplitTime=this._elapsed}_completeLap(){const e=this._stage;e&&(this._applyMissesUpTo(e.checkpoints.length),this._phase==="racing"&&(this._recordSplit(e.finishId,e.checkpoints.length),this._lapTimes.push(this._elapsed-this._lapStartTime),this._lapStartTime=this._elapsed,this._completedLaps+=1,this._currentLap+=1,this._nextIndex=0))}_finishRun(){const e=this._stage;e&&(this._applyMissesUpTo(e.checkpoints.length),this._phase==="racing"&&(this._recordSplit(e.finishId,e.checkpoints.length),this._lapTimes.push(this._elapsed-this._lapStartTime),this._completedLaps=this._laps,this._currentLap=this._laps,this._phase="finished",this._result=this._buildResult(!0)))}_buildResult(e){const t=IS(this._splits)+this._penaltySeconds;if(!e)return{valid:!1,totalTime:t,splits:[...this._splits],penaltySeconds:this._penaltySeconds,missedCount:this._missedCount,position:null,standings:[],laps:this._completedLaps,lapTimes:[...this._lapTimes]};const i=NS(this.playerName,t,this._stage?.opponents??[]);return{valid:!0,totalTime:t,splits:[...this._splits],penaltySeconds:this._penaltySeconds,missedCount:this._missedCount,position:US(i),standings:i,laps:this._completedLaps,lapTimes:[...this._lapTimes]}}}class HS{stage;controller;listeners=new Set;lastPhase;constructor(e,t={}){this.stage=e,this.controller=new GS(t),this.lastPhase=this.controller.phase}get phase(){return this.controller.phase}get result(){return this.controller.result}subscribe(e){return this.listeners.add(e),e(this.controller),()=>{this.listeners.delete(e)}}start(){this.controller.startStage(this.stage),this.syncPhase(!0)}startWith(e){this.stage=e,this.controller.startStage(e),this.syncPhase(!0)}update(e){this.controller.update(e),this.syncPhase(!1)}crossGate(e){this.controller.crossGate(e),this.syncPhase(!1)}restart(){this.controller.restart(),this.syncPhase(!0)}quit(){this.controller.quit(),this.syncPhase(!0)}syncPhase(e){if(e||this.controller.phase!==this.lastPhase){this.lastPhase=this.controller.phase;for(const t of this.listeners)t(this.controller)}}}const Tl=5e-4;function VS(n,e){if(n.length===0)return null;if(!Number.isFinite(e))return{x:n[0].x,y:n[0].y};const t=Math.min(1,Math.max(0,e)),i=Math.round(t*(n.length-1)),s=n[i];return{x:s.x,y:s.y}}function WS(n){return n<-Tl?"ahead":n>Tl?"behind":"even"}function XS(n){return n==="ahead"?"▼":n==="behind"?"▲":"="}function Al(n){return n===null?"P–":`P${n}`}function $S(n,e,t=[]){const i=n.phase,s=e?xd(e.speedKmh):"–",r=n.elapsed+n.penaltySeconds,a=hn(r),o=n.nextCheckpoint?.name??"to finish",l=e?.progressRatio??n.progressRatio,c=VS(t,l),u=n.lastSplit,f=u?OS(u,n.stage?.referenceSplits):null,d=f===null?null:(()=>{const v=WS(f);return{text:BS(f),direction:v,glyph:XS(v)}})(),p=n.result,x=(i==="finished"||i==="invalidated")&&p?.valid===!0,_=i==="racing"?n.projectedPosition:x?p.position:null,g=i==="finished"||i==="invalidated"?x?Al(p.position):"P–":Al(_);return{phase:i,speedText:s,timeText:a,positionText:g,nextText:o,split:d,progress:i==="racing"?c:null,srSummary:qS(i,e,a,g,o,d,x,p?.totalTime),srKey:YS(i,n,e,g,x)}}function qS(n,e,t,i,s,r,a,o){if(n==="stage_select")return"Stage select. Choose a stage and press Start.";if(n==="countdown")return"Countdown. Get ready.";if(n==="finished"||n==="invalidated")return a?`Finished. Position ${i.replace("P","")}, total time ${hn(o??0)}.`:"Run invalidated. Too many checkpoints missed.";const l=e?`Speed ${xd(e.speedKmh)} kilometres per hour.`:"Speed unknown.",c=[`Racing. Time ${t}.`,`Position ${i==="P–"?"unknown":i.replace("P","")}.`,l,`Next gate ${s}.`];return r&&c.push(r.direction==="ahead"?`Ahead of pace by ${r.text.replace("-","")} seconds.`:r.direction==="behind"?`Behind pace by ${r.text.replace("+","")} seconds.`:"On pace."),c.join(" ")}function YS(n,e,t,i,s){if(n==="finished"||n==="invalidated")return`${n}|${s?e.result?.position??"":"invalid"}`;const r=e.lastSplit?.index??-1,a=Math.floor((e.elapsed+e.penaltySeconds)/5),o=t&&Number.isFinite(t.speedKmh)?t.speedKmh:-1,l=Math.round(o/20);return`${n}|${r}|${i}|${a}|${l}`}function KS(n,e=3){if(!n||!n.hasNotes)return{visible:!1,nextCall:"",nextDistance:"",following:[],hasNext:!1,srText:""};const t=n.next,i=n.upcoming.slice(1,1+Math.max(0,e)).map(r=>r.call);if(!t)return{visible:!0,nextCall:"Clear",nextDistance:"",following:i,hasNext:!1,srText:"No notes ahead."};const s=Math.max(0,Math.round(n.nextDistance??0));return{visible:!0,nextCall:t.call,nextDistance:`${s} m`,following:i,hasNext:!0,srText:`Next note ${t.call} in ${s} metres.`}}const ZS=`
.apex-hud, .apex-hud * { box-sizing: border-box; }
.apex-hud {
  --apex-bg: rgba(9, 13, 20, .86);
  --apex-border: rgba(150, 196, 255, .25);
  --apex-fg: #eaf2ff;
  --apex-muted: #a9bdd6;
  --apex-accent: #7fd0ff;
  --apex-good: #6ee7a0;
  --apex-bad: #ff8f6b;
  --apex-gap: clamp(8px, 1.4vw, 18px);
  --apex-radius: clamp(8px, 1vw, 14px);
  --apex-safe: clamp(8px, 1.6vw, 28px);
  --apex-font: ui-monospace, SFMono-Regular, Menlo, monospace;
  position: fixed; inset: 0; pointer-events: none;
  font-family: var(--apex-font);
  line-height: 1.4;
  /* Text scaling (#APEX-12): one root knob multiplies every relative HUD size. */
  font-size: calc(clamp(12px, 0.8vw + 6px, 28px) * var(--apex-text-scale, 1));
  color: var(--apex-fg);
}
.apex-panel {
  pointer-events: auto; position: absolute; background: var(--apex-bg);
  border: 1px solid var(--apex-border); border-radius: var(--apex-radius);
  padding: clamp(8px, 1vw, 18px) clamp(10px, 1.2vw, 22px);
  backdrop-filter: blur(3px);
}
.apex-select { left: 50%; top: 42%; transform: translate(-50%,-50%); text-align: center; width: min(86vw, 360px); }
.apex-title { font-size: 1.6em; letter-spacing: .12em; margin: 0 0 4px; }
.apex-sub { color: var(--apex-muted); margin: 0 0 16px; }
.apex-btn {
  pointer-events: auto; cursor: pointer; font: inherit; color: #06121f; background: var(--apex-accent);
  border: 0; border-radius: 6px; padding: 9px 16px; margin: 4px; font-weight: 700;
}
.apex-btn.secondary { background: transparent; color: #cfe4ff; border: 1px solid rgba(150,196,255,.4); }
.apex-btn:focus-visible { outline: 3px solid var(--apex-good); outline-offset: 2px; }
.apex-countdown {
  left: 50%; top: 40%; transform: translate(-50%,-50%); text-align: center;
  font-size: calc(clamp(48px, 9vw, 140px) * var(--apex-text-scale, 1)); font-weight: 800; letter-spacing: .04em;
  text-shadow: 0 4px 24px rgba(0,0,0,.6);
}
.apex-countdown .apex-go { color: var(--apex-good); font-size: .66em; }

/* Live race layout: corner-anchored, central band kept clear. */
.apex-live {
  left: var(--apex-safe); top: var(--apex-safe);
  max-width: min(46vw, 560px); max-height: 24vh;
}
.apex-live .apex-time { font-size: calc(clamp(22px, 2.4vw, 56px) * var(--apex-text-scale, 1)); font-weight: 700; letter-spacing: .02em; line-height: 1.1; }
.apex-live .apex-row { color: var(--apex-muted); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.apex-live .apex-pos { color: var(--apex-good); font-weight: 700; }
.apex-split { display: inline-block; margin-top: 4px; padding: 1px 8px; border-radius: 999px; font-weight: 700; }
.apex-split.ahead { color: var(--apex-good); background: rgba(110, 231, 160, .14); animation: apex-flash .7s ease-out; }
.apex-split.behind { color: var(--apex-bad); background: rgba(255, 143, 107, .14); animation: apex-flash .7s ease-out; }
.apex-split.even { color: var(--apex-muted); background: rgba(169, 189, 214, .12); }
@keyframes apex-flash { from { transform: scale(1.18); filter: brightness(1.6); } to { transform: scale(1); filter: none; } }
.apex-bad { color: var(--apex-bad); }

/* Minimap: top-right, square, decorative (the live region carries its meaning). */
.apex-minimap { right: var(--apex-safe); top: var(--apex-safe); width: clamp(96px, 12vw, 220px); height: clamp(96px, 12vw, 220px); padding: clamp(6px, .8vw, 12px); }
.apex-minimap svg { width: 100%; height: 100%; display: block; }
.apex-minimap .apex-map-path { fill: none; stroke: rgba(169, 189, 214, .7); stroke-width: .03; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
.apex-minimap .apex-map-dot { fill: var(--apex-accent); stroke: #06121f; stroke-width: .02; }

/* Speed: bottom-right, bounded, clear of the centre. */
.apex-speed { right: var(--apex-safe); bottom: var(--apex-safe); text-align: right; max-width: min(46vw, 420px); }
.apex-speed .apex-speed-value { font-size: calc(clamp(28px, 3.4vw, 84px) * var(--apex-text-scale, 1)); font-weight: 800; line-height: 1; letter-spacing: .01em; }
.apex-speed .apex-speed-unit { color: var(--apex-muted); font-size: .5em; letter-spacing: .18em; text-transform: uppercase; }

/* Pace notes (#APEX-18): bottom-left, bounded, clear of the centre band. */
.apex-notes {
  left: var(--apex-safe); bottom: var(--apex-safe);
  min-width: clamp(140px, 18vw, 260px); max-width: 40vw;
}
.apex-notes .apex-notes-caption {
  color: var(--apex-muted); font-size: .62em; letter-spacing: .18em; text-transform: uppercase;
}
.apex-notes .apex-notes-call {
  font-size: calc(clamp(22px, 2.6vw, 52px) * var(--apex-text-scale, 1)); font-weight: 800; line-height: 1.1;
  letter-spacing: .02em; color: var(--apex-accent);
}
.apex-notes .apex-notes-distance { color: var(--apex-muted); font-size: .8em; }
.apex-notes .apex-notes-following {
  margin-top: 4px; color: var(--apex-muted); font-size: .74em;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.apex-notes .apex-notes-voice {
  pointer-events: auto; cursor: pointer; font: inherit; margin-top: 6px;
  color: #cfe4ff; background: transparent; border: 1px solid rgba(150,196,255,.4);
  border-radius: 6px; padding: 3px 9px; font-size: .7em;
}
.apex-notes .apex-notes-voice[aria-pressed="true"] { color: #06121f; background: var(--apex-good); border-color: transparent; }
.apex-notes .apex-notes-voice:focus-visible { outline: 3px solid var(--apex-good); outline-offset: 2px; }

.apex-results { left: 50%; top: 46%; transform: translate(-50%,-50%); width: min(92vw, 480px); max-height: 88vh; overflow: auto; }
.apex-results h2 { margin: 0 0 2px; font-size: 1.5em; }
.apex-pos { font-size: 1.15em; margin: 0 0 12px; color: var(--apex-good); }
.apex-pos.invalid { color: var(--apex-bad); }
.apex-table { width: 100%; border-collapse: collapse; }
.apex-table th { text-align: left; color: var(--apex-muted); font-weight: 600; padding: 0 8px 6px; }
.apex-table th:nth-child(2), .apex-table th:nth-child(3) { text-align: right; }
.apex-table td { padding: 3px 8px; border-bottom: 1px solid rgba(150,196,255,.14); }
.apex-table td:nth-child(2), .apex-table td:last-child { text-align: right; }
.apex-table tr.me td { color: var(--apex-accent); font-weight: 700; }
.apex-total td { border-top: 2px solid rgba(150,196,255,.4); font-weight: 700; }
.apex-help { color: var(--apex-muted); margin-top: 14px; font-size: .82em; line-height: 1.6; }

.apex-hide { display: none !important; }
/* Visually hidden but announced to screen readers. */
.apex-sr {
  position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
  overflow: hidden; clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; border: 0;
}
@media (max-width: 480px) {
  .apex-live { max-width: 62vw; max-height: 22vh; }
  .apex-minimap { width: clamp(72px, 26vw, 108px); height: clamp(72px, 26vw, 108px); }
}
@media (prefers-reduced-motion: reduce) {
  .apex-hud *, .apex-split { animation: none !important; transition: none !important; }
}
/* #APEX-12: the in-app reduced-motion setting (data-motion) also suppresses it. */
html[data-motion="reduced"] .apex-hud *,
html[data-motion="reduced"] .apex-split { animation: none !important; transition: none !important; }
`;function Ce(n,e,t){const i=document.createElement(n);return e&&(i.className=e),t!==void 0&&(i.textContent=t),i}const JS="http://www.w3.org/2000/svg";function ma(n,e){const t=document.createElementNS(JS,n);return e&&t.setAttribute("class",e),t}class QS{handlers;root;selectPanel;countdownPanel;livePanel;minimapPanel;speedPanel;pacePanel;paceCallNode;paceDistanceNode;paceFollowingNode;paceVoiceButton;paceSrNode;resultsPanel;timeNode;livePosNode;nextNode;splitNode;speedNode;mapPath;mapDot;countdownNode;srNode;resultsBody;posNode;keyListener;minimap=null;telemetry=null;paceSource=null;voiceAvailable=!1;voiceEnabled=!1;voiceToggle=null;lastPaceSr="";lastSrKey="";lastSplitIndex=-1;stageSelectEnabled=!0;keyboardEnabled=!0;constructor(e){this.handlers=e;const t=Ce("style");t.textContent=ZS,this.root=Ce("div","apex-hud"),this.root.setAttribute("data-testid","apex-hud"),this.selectPanel=Ce("div","apex-panel apex-select");const i=Ce("h1","apex-title","APEX RALLY"),s=Ce("p","apex-sub","Stage select"),r=Ce("button","apex-btn","Start stage");r.addEventListener("click",()=>this.handlers.onStart()),this.selectPanel.append(i,s,r),this.countdownPanel=Ce("div","apex-panel apex-countdown"),this.countdownNode=Ce("div",void 0,"3"),this.countdownPanel.append(this.countdownNode),this.livePanel=Ce("div","apex-panel apex-live"),this.timeNode=Ce("div","apex-time","0:00.000"),this.livePosNode=Ce("div","apex-row apex-pos","P–"),this.nextNode=Ce("div","apex-row",""),this.splitNode=Ce("span","apex-split apex-hide",""),this.livePanel.append(this.timeNode,this.livePosNode,this.nextNode,this.splitNode),this.minimapPanel=Ce("div","apex-panel apex-minimap");const a=ma("svg");a.setAttribute("viewBox","0 0 1 1"),a.setAttribute("preserveAspectRatio","xMidYMid meet"),a.setAttribute("aria-hidden","true"),a.setAttribute("focusable","false"),this.mapPath=ma("path","apex-map-path"),this.mapDot=ma("circle","apex-map-dot"),this.mapDot.setAttribute("r","0.045"),a.append(this.mapPath,this.mapDot),this.minimapPanel.append(a),this.speedPanel=Ce("div","apex-panel apex-speed"),this.speedNode=Ce("span","apex-speed-value","0");const o=Ce("div","apex-speed-unit","km/h");this.speedPanel.append(this.speedNode,o),this.pacePanel=Ce("div","apex-panel apex-notes apex-hide");const l=Ce("div","apex-notes-caption","Pace notes");this.paceCallNode=Ce("div","apex-notes-call",""),this.paceDistanceNode=Ce("div","apex-notes-distance",""),this.paceFollowingNode=Ce("div","apex-notes-following",""),this.paceVoiceButton=Ce("button","apex-notes-voice","Voice: off"),this.paceVoiceButton.setAttribute("type","button"),this.paceVoiceButton.setAttribute("aria-pressed","false"),this.paceVoiceButton.addEventListener("click",()=>this.toggleVoice()),this.pacePanel.append(l,this.paceCallNode,this.paceDistanceNode,this.paceFollowingNode,this.paceVoiceButton),this.resultsPanel=Ce("div","apex-panel apex-results");const c=Ce("h2",void 0,"Stage result");this.posNode=Ce("p","apex-pos","");const u=Ce("table","apex-table"),f=Ce("thead"),d=Ce("tr");d.append(Ce("th",void 0,"Gate"),Ce("th",void 0,"Split"),Ce("th",void 0,"Time")),f.append(d),this.resultsBody=Ce("tbody"),u.append(f,this.resultsBody);const p=Ce("button","apex-btn","Restart");p.addEventListener("click",()=>this.handlers.onRestart());const x=Ce("button","apex-btn","Next stage");x.addEventListener("click",()=>this.handlers.onNextStage());const _=Ce("button","apex-btn secondary","Quit to stage select");_.addEventListener("click",()=>this.handlers.onQuit());const g=Ce("div","apex-help","keys: W/A/S/D or arrows drive · R restart · Q quit · V voice");this.resultsPanel.append(c,this.posNode,u,p,x,_,g),this.srNode=Ce("div","apex-sr"),this.srNode.setAttribute("role","status"),this.srNode.setAttribute("aria-live","polite"),this.srNode.setAttribute("aria-atomic","true"),this.paceSrNode=Ce("div","apex-sr"),this.paceSrNode.setAttribute("role","status"),this.paceSrNode.setAttribute("aria-live","polite"),this.paceSrNode.setAttribute("aria-atomic","true"),this.root.append(t,this.selectPanel,this.countdownPanel,this.livePanel,this.minimapPanel,this.speedPanel,this.pacePanel,this.resultsPanel,this.srNode,this.paceSrNode),this.keyListener=h=>this.onKey(h)}mount(e){e.append(this.root),document.addEventListener("keydown",this.keyListener)}dispose(){document.removeEventListener("keydown",this.keyListener),this.root.remove()}setTelemetry(e){this.telemetry=e}setStageSelectEnabled(e){this.stageSelectEnabled=e}setKeyboardEnabled(e){this.keyboardEnabled=e}setMinimap(e){this.minimap=e;const t=e!==null&&e.points.length>0;this.minimapPanel.classList.toggle("apex-hide",!t),t&&this.mapPath.setAttribute("d",e.d)}setPaceNotes(e){this.paceSource=e,e===null&&(this.pacePanel.classList.add("apex-hide"),this.paceSrNode.textContent="",this.lastPaceSr="")}setVoice(e){this.voiceAvailable=e?.available??!1,this.voiceEnabled=e?.enabled??!1,this.voiceToggle=e?.onToggle??null,this.paceVoiceButton.classList.toggle("apex-hide",!this.voiceAvailable),this.syncVoiceButton()}syncVoiceButton(){this.paceVoiceButton.textContent=this.voiceEnabled?"Voice: on":"Voice: off",this.paceVoiceButton.setAttribute("aria-pressed",this.voiceEnabled?"true":"false")}toggleVoice(){this.voiceAvailable&&(this.voiceEnabled=!this.voiceEnabled,this.syncVoiceButton(),this.voiceToggle?.(this.voiceEnabled))}render(e){const t=e.phase;this.root.dataset.phase=t,this.toggle(this.selectPanel,t==="stage_select"&&this.stageSelectEnabled),this.toggle(this.countdownPanel,t==="countdown"),this.toggle(this.livePanel,t==="racing"),this.toggle(this.minimapPanel,t==="racing"&&this.minimap!==null),this.toggle(this.speedPanel,t==="racing"),this.toggle(this.pacePanel,!1),this.toggle(this.resultsPanel,t==="finished"||t==="invalidated");const i=$S(e,this.telemetry?this.telemetry():null,this.minimap?.points??[]);if(t==="countdown"){const s=e.countdownRemaining;this.countdownNode.textContent=s>0?String(s):"GO",this.countdownNode.classList.toggle("apex-go",s<=0)}if(t==="racing"){this.timeNode.textContent=i.timeText,this.livePosNode.textContent=i.positionText,this.nextNode.textContent=`next: ${i.nextText}`,e.missedCount>0&&this.nextNode.append(Ce("span","apex-bad",` · +${hn(e.penaltySeconds)} (${e.missedCount} missed)`)),this.speedNode.textContent=i.speedText;const s=this.paceSource?this.paceSource():null,r=KS(s);this.toggle(this.pacePanel,r.visible),r.visible&&(this.paceCallNode.textContent=r.nextCall,this.paceDistanceNode.textContent=r.nextDistance,this.paceFollowingNode.textContent=r.following.length?`then ${r.following.join(" · ")}`:"",r.srText!==this.lastPaceSr&&(this.lastPaceSr=r.srText,this.paceSrNode.textContent=r.srText));const a=e.lastSplit?.index??-1;i.split?(this.splitNode.textContent=`${i.split.glyph} ${i.split.text}`,this.splitNode.className=`apex-split ${i.split.direction}`,this.splitNode.setAttribute("aria-label",i.split.direction==="ahead"?`Ahead of pace by ${i.split.text.replace("-","")} seconds`:i.split.direction==="behind"?`Behind pace by ${i.split.text.replace("+","")} seconds`:"On pace"),a!==this.lastSplitIndex&&this.splitNode.offsetWidth):(this.splitNode.className="apex-split apex-hide",this.splitNode.textContent="",this.splitNode.removeAttribute("aria-label")),this.lastSplitIndex=a,i.progress&&(this.mapDot.setAttribute("cx",String(i.progress.x)),this.mapDot.setAttribute("cy",String(i.progress.y))),this.mapDot.classList.toggle("apex-hide",i.progress===null)}(t==="finished"||t==="invalidated")&&e.result&&this.renderResults(e),i.srKey!==this.lastSrKey&&(this.lastSrKey=i.srKey,this.srNode.textContent=i.srSummary)}renderResults(e){const t=e.result,i=e.stage?.finishId??"finish";this.resultsBody.replaceChildren();for(const r of t.splits){const a=Ce("tr"),o=r.checkpointId===i?"Finish":r.checkpointId;a.append(Ce("td",void 0,o),Ce("td",void 0,hn(r.delta)),Ce("td",void 0,hn(r.time))),this.resultsBody.append(a)}if(t.penaltySeconds>0){const r=Ce("tr","apex-bad");r.append(Ce("td",void 0,`Penalties (${t.missedCount})`),Ce("td",void 0,`+${hn(t.penaltySeconds)}`),Ce("td",void 0,"+"+hn(t.penaltySeconds))),this.resultsBody.append(r)}const s=Ce("tr","apex-total");s.append(Ce("td",void 0,"Total"),Ce("td",void 0,""),Ce("td",void 0,hn(t.totalTime))),this.resultsBody.append(s);for(const r of t.standings){const a=Ce("tr",r.isPlayer?"me":void 0),o=`${r.position}. ${r.name}`;a.append(Ce("td",void 0,o),Ce("td",void 0,""),Ce("td",void 0,hn(r.time))),this.resultsBody.append(a)}t.valid&&t.position!==null?(this.posNode.textContent=`P${t.position} · ${hn(t.totalTime)}`,this.posNode.classList.remove("invalid")):(this.posNode.textContent="Run invalidated — too many missed checkpoints",this.posNode.classList.add("invalid"))}onKey(e){if(!this.keyboardEnabled||e.repeat)return;const t=e.key.toLowerCase();if(t==="q"){this.handlers.onQuit();return}if(t==="r"){this.handlers.onRestart();return}if(t==="v"){this.toggleVoice();return}if(t==="enter"||t===" "){const i=this.root.dataset.phase;this.stageSelectEnabled&&(i==="stage_select"||i===void 0)&&this.handlers.onStart();return}}toggle(e,t){e.classList.toggle("apex-hide",!t)}}const jS=15,eM=16,tM=25,nM=40,Rl=320,iM=.6;function qo(n,e,t){return Number.isFinite(n)?Math.min(t,Math.max(e,n)):e}function Cl(n){return qo(n,0,1)}function Ll(n,e,t){return n+(e-n)*t}function sM(n){const e=Math.abs(n);return e>=150?6:e>=100?5:e>=70?4:e>=45?3:e>=25?2:1}function rM(n,e,t){return Math.abs(e)>=130?`Hairpin ${n}`:`${n==="right"?"Right":"Left"} ${t}`}function Pl(n){return(n+540)%360-180}function aM(n,e){const t=n.tangentAt(e);return Math.atan2(t.x,t.z)*180/Math.PI}function oM(n,e,t){if(n.count<3)return[];const s=n.length/(n.count-1),r=Math.max(1,Math.round(t/(s>1e-6?s:1)));if(n.count<=2*r)return[];const a=new Float64Array(n.count);for(let _=0;_<n.count;_+=1)a[_]=aM(n,_);const o=new Float64Array(n.count);for(let _=r;_<=n.count-1-r;_+=1)o[_]=Pl(a[_+r]-a[_-r]);const l=[];let c=-1,u=-1,f=-1,d=0,p=0;const x=()=>{if(c<0)return;const _=Pl(a[u+r]-a[c-r]),g=_!==0?_:p*Math.abs(o[f]);l.push({peakIndex:f,angleDeg:qo(g,-180,180)}),c=-1,u=-1,f=-1,d=0,p=0};for(let _=r;_<=n.count-1-r;_+=1){const g=Math.abs(o[_]);if(!(g>=e)){x();continue}const v=Math.sign(o[_]);c<0?(c=_,p=v):v!==p&&_-u>r&&(x(),c=_,p=v),u=_,g>d&&(d=g,f=_)}return x(),l}function cM(n,e={}){if(!n||n.count<2||!(n.length>0))return[];const t=e.thresholdDeg??jS,i=e.windowMetres??eM,s=Math.max(0,e.minSpacing??tM),r=Math.max(0,e.labelTolerance??nM),a=e.checkpoints??[],l=oM(n,t,i).sort((f,d)=>n.distances[f.peakIndex]-n.distances[d.peakIndex]).map(f=>{const d=qo(f.angleDeg,-180,180),p=d>=0?"right":"left",x=sM(d),_=n.distances[f.peakIndex],g=n.ts[f.peakIndex];let h=null,v=r;for(const T of a){const S=n.distanceAtT(T.t),A=Math.abs(S-_);A<=v&&(v=A,h=T.name)}return{distance:_,t:g,direction:p,severity:x,angleDeg:d,label:h,call:rM(p,d,x)}}),c=[];for(const f of l){const d=c[c.length-1];if(d&&f.distance-d.distance<s){f.severity>d.severity&&(c[c.length-1]=f);continue}c.push(f)}let u=0;return c.map((f,d)=>{const p=Math.max(0,f.distance-u);return u=f.distance,{...f,index:d,gap:p}})}function lM(n,e,t){if(!n||n.count<1||!Number.isFinite(e)||!Number.isFinite(t))return 0;let i=0,s=1/0;for(let r=0;r<n.count;r+=1){const a=n.positions[r*3]-e,o=n.positions[r*3+2]-t,l=a*a+o*o;l<s&&(s=l,i=r)}return n.distances[i]}function Dl(n,e){let t=0,i=n.length;for(;t<i;){const s=t+i>>>1;n[s].distance<=e?t=s+1:i=s}return t}function uM(n){return`${Math.max(0,Math.round(n))} m`}class Il{allNotes;leadDistance;density;distance=0;visible=[];announced=new Set;constructor(e,t={}){this.allNotes=[...e],this.leadDistance=Math.max(0,t.leadDistance??Rl),this.density=Cl(t.density??iM),this.rebuildVisible()}get notes(){return this.allNotes}get lead(){return this.leadDistance}get densityValue(){return this.density}setLeadDistance(e){this.leadDistance=Math.max(0,Number.isFinite(e)?e:Rl)}setDensity(e){const t=Cl(e);t!==this.density&&(this.density=t,this.rebuildVisible())}setDistance(e){Number.isFinite(e)&&(this.distance=Math.max(0,e))}view(){const e=this.visible.length>0,t=Dl(this.visible,this.distance),i=this.visible[t]??null,s=t>0?this.visible[t-1]:null,r=[];for(let l=t;l<this.visible.length;l+=1){const c=this.visible[l];if(c.distance-this.distance>this.leadDistance)break;r.push(c)}let a;e?i?a=`${i.call} · ${uM(i.distance-this.distance)}`:a="No notes ahead":a="No notes";const o=i?Math.max(0,i.distance-this.distance):null;return{hasNotes:e,current:s,upcoming:r,next:i,nextDistance:o,nextText:a}}pollAnnouncement(){const e=Dl(this.visible,this.distance),t=this.visible[e];return!t||t.distance-this.distance>this.leadDistance||this.announced.has(t.distance)?null:(this.announced.add(t.distance),t)}reset(){this.distance=0,this.announced.clear()}rebuildVisible(){const e=Math.round(Ll(5,1,this.density)),t=Ll(160,15,this.density),i=[];let s=Number.NEGATIVE_INFINITY;for(const r of this.allNotes)r.severity<e||r.distance-s<t||(i.push(r),s=r.distance);this.visible=i}}const dM={available:!1,speak(){},cancel(){}};function hM(n){return n.trim().length===0}function fM(n,e={}){const t=n?.speechSynthesis;if(!t||typeof t.speak!="function"||typeof t.cancel!="function")return dM;const i=e.rate??1.15,s=n?.SpeechSynthesisUtterance,r=a=>{const o=s!==void 0?new s(a):{text:a};return o.rate=i,e.pitch!==void 0&&(o.pitch=e.pitch),e.volume!==void 0&&(o.volume=e.volume),e.lang!==void 0&&(o.lang=e.lang),o};return{available:!0,speak(a){if(!hM(a))try{t.cancel(),t.speak(r(a))}catch{}},cancel(){try{t.cancel()}catch{}}}}const pM={tarmac:{id:"tarmac",label:"Tarmac",lateralGrip:1,longitudinalGrip:1,rollingResistance:.012,color:3817286},gravel:{id:"gravel",label:"Gravel",lateralGrip:.62,longitudinalGrip:.7,rollingResistance:.02,color:9075292},mud:{id:"mud",label:"Mud",lateralGrip:.4,longitudinalGrip:.46,rollingResistance:.035,color:5061158},ice:{id:"ice",label:"Ice",lateralGrip:.14,longitudinalGrip:.18,rollingResistance:.008,color:12575728}};function mM(n){return pM[n]}const gM={speedKmh:0},xM=mM("tarmac"),_M=Math.PI/4;function vM(n){return Number.isFinite(n)?n<0?0:n>1?1:n:0}function SM(n){const e=Math.min(1,Math.abs(n.slipAngle)/_M);return vM(n.drifting?Math.max(e,.8):e)}function MM(n){return{read:()=>{const e=n();return e?{speedKmh:e.telemetry().speedKmh,progressRatio:e.progress}:{...gM}},position:()=>n()?.position()??null,surface:()=>n()?.surface??xM,slip:()=>{const e=n();return e?SM(e.telemetry()):0},dispose:()=>{}}}function Nl(n,e,t){return(e-n.x)*Math.sin(n.heading)+(t-n.z)*Math.cos(n.heading)}function yM(n,e,t){return(e-n.x)*Math.cos(n.heading)-(t-n.z)*Math.sin(n.heading)}class bM{gates;crossed=new Set;hasPrevious=!1;prevX=0;prevZ=0;constructor(e=[]){this.gates=[...e]}setGates(e){this.gates=[...e],this.reset()}reset(){this.crossed.clear(),this.hasPrevious=!1}update(e){if(!e||!Number.isFinite(e.x)||!Number.isFinite(e.z))return[];if(!this.hasPrevious)return this.prevX=e.x,this.prevZ=e.z,this.hasPrevious=!0,[];const t=this.prevX,i=this.prevZ;this.prevX=e.x,this.prevZ=e.z;const s=[];for(const r of this.gates)this.crossed.has(r.id)||this.crosses(r,t,i,e.x,e.z)&&(this.crossed.add(r.id),s.push(r.id));return s}crosses(e,t,i,s,r){const a=Nl(e,t,i),o=Nl(e,s,r);if(!(a<-.001&&o>=0))return!1;const l=a-o,c=l===0?0:a/l,u=t+(s-t)*c,f=i+(r-i)*c,d=yM(e,u,f);return Math.abs(d)<=e.width/2}}function EM(n){const{checkpoints:e,finishId:t,countdownSeconds:i,penaltySeconds:s,maxPenalties:r,opponents:a}=n;if(!n.id)throw new Error("stage.id is required");if(!t)throw new Error("stage.finishId is required");if(e.length===0)throw new Error("a stage needs at least one checkpoint");const o=new Set;if(e.forEach((u,f)=>{if(!u.id)throw new Error(`checkpoint[${f}].id is required`);if(u.id===t)throw new Error(`checkpoint id "${u.id}" collides with the finish id`);if(o.has(u.id))throw new Error(`duplicate checkpoint id "${u.id}"`);if(o.add(u.id),u.index!==f)throw new Error(`checkpoint "${u.id}" has index ${u.index}; expected ${f} (dense ascending)`)}),!(i>=0))throw new Error("countdownSeconds must be >= 0");if(!(s>=0))throw new Error("penaltySeconds must be >= 0");if(!(r>=0))throw new Error("maxPenalties must be >= 0");if(n.laps!==void 0&&(!Number.isInteger(n.laps)||n.laps<1))throw new Error("laps must be a positive integer");for(const u of a){if(!u.name)throw new Error("opponent.name is required");if(!Number.isFinite(u.time)||u.time<0)throw new Error(`opponent "${u.name}" needs a finite time >= 0`)}const l=new Set([...o,t]);let c=Number.NEGATIVE_INFINITY;for(const u of n.referenceSplits??[]){if(!l.has(u.checkpointId))throw new Error(`referenceSplits references unknown gate "${u.checkpointId}"`);if(!Number.isFinite(u.time)||u.time<0)throw new Error(`reference split "${u.checkpointId}" needs a finite time >= 0`);if(u.time<c)throw new Error("referenceSplits times must be non-decreasing (cumulative)");c=u.time}return n}function wM(){return EM({id:"hairpin-hollow",name:"Hairpin Hollow",checkpoints:[{id:"cp-1",index:0,name:"Hairpin"},{id:"cp-2",index:1,name:"Crest"},{id:"cp-3",index:2,name:"Chicane"}],finishId:"finish",countdownSeconds:3,penaltySeconds:5,maxPenalties:3,opponents:[{name:"Vega",time:42.5},{name:"Kovač",time:47.9},{name:"Rustad",time:55.2}],referenceSplits:[{checkpointId:"cp-1",time:12},{checkpointId:"cp-2",time:24},{checkpointId:"cp-3",time:34},{checkpointId:"finish",time:44}]})}function TM(n={}){const e=new HS(n.stage??wM(),{maxDelta:n.maxDelta,playerName:n.playerName}),t=n.gates?new bM(n.gates):null,i=t?e.subscribe(a=>{a.phase==="countdown"&&t.reset()}):null,s={onStart:()=>e.start(),onRestart:()=>e.restart(),onQuit:()=>e.quit(),onNextStage:()=>n.onNextStage?.()},r=new QS(s);return n.stageSelect===!1&&r.setStageSelectEnabled(!1),r.setTelemetry(n.telemetry?()=>n.telemetry.read():null),r.setMinimap(n.minimap??null),typeof document<"u"&&(r.mount(n.hudRoot??document.body),r.render(e.controller)),{session:e,hud:r,update:a=>{if(e.update(a),t&&n.carPosition&&e.controller.inputEnabled){const o=e.controller.currentLap;for(const l of t.update(n.carPosition()))e.crossGate(l);e.controller.currentLap!==o&&t.reset()}r.render(e.controller)},render:()=>r.render(e.controller),setGates:a=>t?.setGates(a),dispose:()=>{i?.(),n.telemetry?.dispose(),r.dispose()}}}const AM=1.6;function Ul(n,e){if(!Number.isFinite(n))return 0;const t=e.shape??AM;return e.peak*Math.sin(t*Math.atan(e.stiffness*n))}function $e(n,e,t){return n<e?e:n>t?t:n}function sn(n){return Number.isFinite(n)?$e(n,0,1):0}function xo(n){if(!Number.isFinite(n))return 0;const e=Math.PI*2;let t=n%e;return t>Math.PI?t-=e:t<=-Math.PI&&(t+=e),t}function Fl(n,e){return 1-Math.exp(-Math.max(n,0)*Math.max(e,0))}const RM={mass:1200,inertia:1500,frontAxleDistance:1.3,rearAxleDistance:1.3,maxEngineForce:9e3,maxReverseForce:4200,maxBrakeForce:12e3,maxSpeed:52,maxSteerAngle:.55,steerSpeedFalloff:.045,steerRate:5.5,tyreStiffness:9,tyreShape:1.6,handbrakeGrip:.42,handbrakeForce:2600,yawDamping:1.4,lateralDamping:.6,dragCoefficient:.42,lowSpeed:2.5,driftThreshold:.18},wr={throttle:0,brake:0,steer:0,handbrake:!1},Ol=9.81;function CM(n){return{throttle:sn(n.throttle),brake:sn(n.brake),steer:$e(n.steer,-1,1),handbrake:!!n.handbrake}}class _d{config;state={x:0,z:0,yaw:0,vLong:0,vLat:0,yawRate:0};steerAngle=0;slipFront=0;slipRear=0;drift=!1;constructor(e={}){if(this.config={...RM,...e},!(this.config.mass>0))throw new Error("vehicle mass must be > 0");if(!(this.config.inertia>0))throw new Error("vehicle inertia must be > 0");if(!(this.config.frontAxleDistance+this.config.rearAxleDistance>0))throw new Error("vehicle wheelbase must be > 0")}get wheelBase(){return this.config.frontAxleDistance+this.config.rearAxleDistance}getState(){return{...this.state}}setState(e){this.state={...this.state,...e}}reset(e={}){this.state={x:0,z:0,yaw:0,vLong:0,vLat:0,yawRate:0,...e},this.steerAngle=0,this.slipFront=0,this.slipRear=0,this.drift=!1}computeSteerAngle(e,t){const i=1/(1+this.config.steerSpeedFalloff*Math.max(t,0));return this.config.maxSteerAngle*$e(e,-1,1)*i}telemetry(){const{vLong:e,vLat:t,yawRate:i}=this.state,s=Math.hypot(e,t),r=Math.atan2(t,Math.abs(e)<1e-6?1e-6:e);return{speed:s,speedKmh:s*3.6,forwardSpeed:e,lateralSpeed:t,slipAngle:r,slipAngleFront:this.slipFront,slipAngleRear:this.slipRear,steerAngle:this.steerAngle,yawRate:i,drifting:this.drift}}step(e,t,i){if(!(t>0)||!Number.isFinite(t))return;const s=CM(e),r=this.config,a=this.state,o=Math.hypot(a.vLong,a.vLat),l=this.computeSteerAngle(s.steer,o),c=r.steerRate*t,u=$e(l-this.steerAngle,-c,c);this.steerAngle+=u;const f=this.steerAngle,d=s.throttle,p=s.brake,x=d-p,_=i.longitudinalGrip,g=1-$e(Math.abs(a.vLong)/r.maxSpeed,0,1);let h=0;o>r.lowSpeed?(h+=d*r.maxEngineForce*_*g,h-=p*r.maxBrakeForce*_*Math.sign(a.vLong)):x>=0?h+=x*r.maxEngineForce*_:h+=x*r.maxReverseForce*_,s.handbrake&&(h-=Math.sign(a.vLong)*r.handbrakeForce);const v=Math.max(Math.abs(a.vLong),r.lowSpeed),T=Math.atan2(a.vLat+a.yawRate*r.frontAxleDistance,v)-f,S=Math.atan2(a.vLat-a.yawRate*r.rearAxleDistance,v);this.slipFront=T,this.slipRear=S;const A=r.rearAxleDistance/this.wheelBase,y=1-A,m=i.lateralGrip*(s.handbrake?r.handbrakeGrip:1),M=i.lateralGrip*r.mass*Ol*A,R=m*r.mass*Ol*y,w=-Ul(T,{peak:M,stiffness:r.tyreStiffness,shape:r.tyreShape}),L=-Ul(S,{peak:R,stiffness:r.tyreStiffness,shape:r.tyreShape}),P=w*Math.cos(f)+L,B=r.mass,D=h/B+a.yawRate*a.vLat,F=P/B-a.yawRate*a.vLong,k=(r.frontAxleDistance*w*Math.cos(f)-r.rearAxleDistance*L)/r.inertia;a.vLong+=D*t,a.vLat+=F*t,a.yawRate+=k*t;const Y=i.rollingResistance*B*a.vLong,N=r.dragCoefficient*a.vLong*Math.abs(a.vLong);a.vLong-=(Y+N)/B*t,a.yawRate*=1-Fl(r.yawDamping,t),s.handbrake||(a.vLat*=1-Fl(r.lateralDamping,t)),o<r.lowSpeed&&Math.abs(x)<.001&&!s.handbrake&&(a.vLong*=.5,a.vLat*=.5,a.yawRate*=.5),a.yaw+=a.yawRate*t;const q=Math.sin(a.yaw),j=Math.cos(a.yaw);a.x+=(a.vLong*q+a.vLat*j)*t,a.z+=(a.vLong*j-a.vLat*q)*t;const ce=Math.abs(a.vLat)>1e-6?Math.atan2(a.vLat,Math.abs(a.vLong)):0;this.drift=s.handbrake||Math.abs(ce)>r.driftThreshold}}const Ss=["throttle","brake","steerLeft","steerRight","handbrake"],ji={throttle:"Accelerate",brake:"Brake / reverse",steerLeft:"Steer left",steerRight:"Steer right",handbrake:"Handbrake"},LM={throttle:0,brake:0,steerLeft:0,steerRight:0,handbrake:0};function vd(){return{...LM}}function er(n){return Number.isFinite(n)?Math.min(1,Math.max(0,n)):0}function Sd(n){const e=er(n.steerRight)-er(n.steerLeft);return{throttle:er(n.throttle),brake:er(n.brake),steer:Math.min(1,Math.max(-1,e)),handbrake:n.handbrake>.5}}function Rn(n){return{device:"keyboard",kind:"button",code:n}}function es(n){return{device:"gamepad",kind:"button",code:n}}function Bl(n){return{device:"gamepad",kind:"axis",code:n}}const fi={throttle:[Rn("KeyW"),Rn("ArrowUp"),es("7"),es("0")],brake:[Rn("KeyS"),Rn("ArrowDown"),es("6"),es("1")],steerLeft:[Rn("KeyA"),Rn("ArrowLeft"),Bl("0")],steerRight:[Rn("KeyD"),Rn("ArrowRight"),Bl("0")],handbrake:[Rn("Space"),es("2")]},PM={0:"A / Cross",1:"B / Circle",2:"X / Square",3:"Y / Triangle",4:"LB / L1",5:"RB / R1",6:"LT / L2",7:"RT / R2",8:"Back / Share",9:"Start / Options",10:"D-pad up",11:"D-pad down",12:"D-pad left",13:"D-pad right"};function DM(n){return n.kind==="axis"}function zi(n){return`${n.device}:${n.kind}:${n.code}`}function ts(n){return n.device==="keyboard"?n.code.replace(/^Key/,"").replace(/^Digit/,""):n.kind==="axis"?`Stick ${n.code}`:PM[n.code]??`Button ${n.code}`}function IM(n){if(typeof n!="object"||n===null)return!1;const e=n;return(e.device==="keyboard"||e.device==="gamepad")&&(e.kind==="button"||e.kind==="axis")&&typeof e.code=="string"&&e.code.length>0}function Md(n){const e=new Set,t=[];for(const i of n){const s=zi(i);e.has(s)||(e.add(s),t.push(i))}return t}function yd(n){return{throttle:[...n.throttle],brake:[...n.brake],steerLeft:[...n.steerLeft],steerRight:[...n.steerRight],handbrake:[...n.handbrake]}}function _o(n){const e=typeof n=="object"&&n!==null?n:{},t={};for(const i of Ss){const s=e[i],r=Array.isArray(s)?s.filter(IM):[],a=Md(r);t[i]=a.length>0?a:[...fi[i]]}return t}function NM(n){const e=new Map;for(const i of Ss)for(const s of n[i]){if(DM(s))continue;const r=zi(s),a=e.get(r);a?a.actions.includes(i)||a.actions.push(i):e.set(r,{binding:s,actions:[i]})}const t=[];for(const i of e.values())i.actions.length>1&&t.push({binding:i.binding,actions:[...i.actions].sort()});return t}function UM(n,e,t){const i=zi(e);return Ss.filter(s=>s!==t&&n[s].some(r=>zi(r)===i))}function FM(n,e,t){const i=yd(n),s=zi(t);for(const r of Ss)i[r]=i[r].filter(a=>zi(a)!==s);return i[e]=Md([...i[e],t]),i}function bd(){return yd(fi)}function OM(n){return typeof n=="function"?n():n}function BM(n,e=fi){const t=OM(e),i=vd();for(const s of Object.keys(t))for(const r of t[s])r.device!=="keyboard"||!n.has(r.code)||(i[s]=1);return i}function zM(n,e=fi){return Sd(BM(n,e))}function Ed(n,e=fi){const t=new Set,i=a=>{t.add(a.code),(a.code==="Space"||a.code.startsWith("Arrow"))&&a.preventDefault()},s=a=>{t.delete(a.code)},r=()=>{t.clear()};return n.addEventListener("keydown",i),n.addEventListener("keyup",s),n.addEventListener("blur",r),{read:()=>t.size===0?{...wr}:zM(t,e),dispose:()=>{n.removeEventListener("keydown",i),n.removeEventListener("keyup",s),n.removeEventListener("blur",r),t.clear()}}}const kM=["Update to the latest version of Chrome, Edge, Firefox, or Safari 16 or newer.","Enable hardware acceleration / WebGL in your browser settings, then reload.","On a virtual machine or remote desktop, enable GPU passthrough or switch to a machine with a supported GPU.","Try a different browser or device — Apex Rally requires a WebGL2-capable GPU."];function GM(n){const e=n.missing.length>0?[...n.missing]:["WebGL2"];return{title:"Apex Rally can't run in this browser",summary:n.reason,reasons:e,steps:[...kM]}}function HM(n,e,t=document){const i=GM(e),s=t.createElement("div");s.className="support-screen",s.setAttribute("role","alert"),s.setAttribute("data-support",e.level),s.setAttribute("data-missing",i.reasons.join(","));const r=t.createElement("h1");r.className="support-screen__title",r.textContent=i.title,s.appendChild(r);const a=t.createElement("p");a.className="support-screen__summary",a.textContent=i.summary,s.appendChild(a);const o=t.createElement("p");o.className="support-screen__label",o.textContent="Missing requirement",s.appendChild(o);const l=t.createElement("ul");l.className="support-screen__reasons";for(const f of i.reasons){const d=t.createElement("li");d.textContent=f,l.appendChild(d)}s.appendChild(l);const c=t.createElement("p");c.className="support-screen__label",c.textContent="What you can do",s.appendChild(c);const u=t.createElement("ol");u.className="support-screen__steps";for(const f of i.steps){const d=t.createElement("li");d.textContent=f,u.appendChild(d)}return s.appendChild(u),n.replaceChildren(s),{element:s,dispose(){s.parentNode===n&&n.replaceChildren()}}}const VM=["Very easy","Easy","Medium","Hard","Expert"];function wd(n){return Number.isFinite(n)?Math.min(5,Math.max(1,Math.round(n))):1}function WM(n){return!Number.isFinite(n)||n<=0?"—":n<1e3?`${Math.round(n)} m`:`${(n/1e3).toFixed(1)} km`}function XM(n){const e=wd(n);return{glyph:"★".repeat(e)+"☆".repeat(5-e),text:VM[e-1]}}function $M(n){const e=wd(n.difficulty),t=XM(e);return{id:n.id,name:n.name,biome:n.biome,lengthText:WM(n.lengthM),difficulty:e,difficultyText:t.text,difficultyGlyph:t.glyph}}function qM(n){return n.map($M)}function YM(n,e){if(n.length===0)return e;const t=n.indexOf(e);return n[(t+1)%n.length]}function KM(){return{title:"Apex Rally",tagline:"Point-to-point rally racing",playLabel:"Play",tutorialLabel:"Tutorial",settingsLabel:"Settings"}}function ZM(n){const e=Math.min(1,Math.max(0,n.game.volume));return{volumePercent:Math.round(e*100),voice:n.game.voice,reducedMotion:n.accessibility.reducedMotion,tutorialSeen:n.game.tutorialSeen}}const Yo=["auto","on","off"],Td=["default","deuteranopia","protanopia","tritanopia"],vo=1,So=2,JM=0,QM=.5,Ad=1,jM="apex.settings.v1",fn={input:{deadzone:.15},accessibility:{reducedMotion:"auto",colorBlindMode:"default",textScale:1},game:{volume:.8,voice:!0,tutorialSeen:!1}};function Mo(){return{version:Ad,input:{bindings:bd(),deadzone:fn.input.deadzone},accessibility:{...fn.accessibility},game:{...fn.game}}}function zl(n,e,t,i){return typeof n!="number"||!Number.isFinite(n)?i:Math.min(t,Math.max(e,n))}function ey(n,e,t,i){return typeof n!="number"||!Number.isFinite(n)||n<e||n>t?i:n}function kl(n,e,t){return typeof n=="string"&&e.includes(n)?n:t}function fr(n){const e=typeof n=="object"&&n!==null?n:{},t=typeof e.input=="object"&&e.input!==null?e.input:{},i=typeof e.accessibility=="object"&&e.accessibility!==null?e.accessibility:{},s=typeof e.game=="object"&&e.game!==null?e.game:{};return{version:Ad,input:{bindings:_o(t.bindings),deadzone:ey(t.deadzone,JM,QM,fn.input.deadzone)},accessibility:{reducedMotion:kl(i.reducedMotion,Yo,fn.accessibility.reducedMotion),colorBlindMode:kl(i.colorBlindMode,Td,fn.accessibility.colorBlindMode),textScale:zl(i.textScale,vo,So,fn.accessibility.textScale)},game:{volume:zl(s.volume,0,1,fn.game.volume),voice:typeof s.voice=="boolean"?s.voice:fn.game.voice,tutorialSeen:typeof s.tutorialSeen=="boolean"?s.tutorialSeen:fn.game.tutorialSeen}}}function ty(n=Mo()){let e=fr(n);return{load:()=>fr(e),save:t=>{e=fr(t)},persistent:!1}}function ny(n,e=jM){return n?{load:()=>{try{const i=n.getItem(e);return i?fr(JSON.parse(i)):Mo()}catch{return Mo()}},save:i=>{try{n.setItem(e,JSON.stringify(i))}catch{}},persistent:!0}:ty()}const iy=`
.apex-menu, .apex-menu * { box-sizing: border-box; }
.apex-menu {
  --apex-bg: rgba(9, 13, 20, .86);
  --apex-border: rgba(150, 196, 255, .25);
  --apex-fg: #eaf2ff;
  --apex-muted: #a9bdd6;
  --apex-accent: #7fd0ff;
  --apex-good: #6ee7a0;
  --apex-radius: 12px;
  position: fixed; inset: 0; z-index: 20; display: grid; place-items: center;
  padding: max(16px, env(safe-area-inset-top)) 16px; overflow: auto;
  font: clamp(14px, .5vw + 12px, 20px)/1.5 ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--apex-fg); background: linear-gradient(180deg, rgba(4,7,12,.55), rgba(4,7,12,.9));
}
.apex-menu[hidden] { display: none !important; }
.apex-menu__screen { width: min(92vw, 960px); }
.apex-menu__screen[hidden] { display: none !important; }
.apex-menu h1 { margin: 0 0 4px; font-size: clamp(30px, 4vw, 64px); letter-spacing: .12em; }
.apex-menu h2 { margin: 0 0 12px; font-size: clamp(20px, 2vw, 32px); }
.apex-menu__tagline { margin: 0 0 24px; color: var(--apex-muted); }
.apex-menu__first-run { margin: 20px 0 0; color: var(--apex-muted); font-size: .9em; max-width: 640px; }
.apex-menu__first-run[hidden] { display: none !important; }
.apex-menu__actions { display: flex; flex-wrap: wrap; gap: 12px; }
.apex-btn {
  cursor: pointer; font: inherit; color: #06121f; background: var(--apex-accent);
  border: 1px solid transparent; border-radius: 999px; padding: 12px 28px; font-weight: 700;
}
.apex-btn.secondary { background: transparent; color: #cfe4ff; border-color: rgba(150,196,255,.4); }
.apex-btn:disabled { opacity: .45; cursor: not-allowed; }
.apex-btn:focus-visible, .apex-card:focus-visible, .apex-menu input:focus-visible {
  outline: 3px solid var(--apex-good); outline-offset: 2px;
}
.apex-menu__header { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 16px; }
.apex-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 12px; margin: 0 0 20px; }
.apex-card {
  text-align: left; cursor: pointer; font: inherit; color: var(--apex-fg);
  background: var(--apex-bg); border: 1px solid var(--apex-border); border-radius: var(--apex-radius);
  padding: 16px; display: grid; gap: 6px; transition: border-color .15s, transform .15s;
}
.apex-card:hover { border-color: var(--apex-accent); }
.apex-card[aria-pressed="true"] { border-color: var(--apex-good); box-shadow: inset 0 0 0 2px rgba(110,231,160,.5); }
.apex-card__name { font-size: 1.15em; font-weight: 700; }
.apex-card__meta { color: var(--apex-muted); font-size: .86em; }
.apex-card__difficulty { color: var(--apex-accent); letter-spacing: .1em; }
.apex-settings { display: grid; gap: 20px; max-width: 520px; }
.apex-setting { display: grid; gap: 6px; }
.apex-setting label { font-weight: 700; }
.apex-setting input[type="range"] { width: 100%; accent-color: var(--apex-accent); }
.apex-setting .apex-hint { color: var(--apex-muted); font-size: .82em; }
.apex-menu__sr { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
.apex-menu.reduced-motion *, .apex-menu.reduced-motion { transition: none !important; animation: none !important; }
@media (prefers-reduced-motion: reduce) {
  .apex-menu *, .apex-menu { transition: none !important; animation: none !important; }
}
`;function Ge(n,e,t){const i=document.createElement(n);return e&&(i.className=e),t!==void 0&&(i.textContent=t),i}function sy(n,e,t,i){const s=Ge("style");s.textContent=iy;const r=Ge("div","apex-menu");r.setAttribute("data-testid","apex-menu");const a=Ge("div","apex-menu__sr");a.setAttribute("role","status"),a.setAttribute("aria-live","polite"),a.setAttribute("aria-atomic","true");const o=Ge("section","apex-menu__screen");o.setAttribute("aria-label","Main menu");const l=KM(),c=Ge("h1",void 0,l.title),u=Ge("p","apex-menu__tagline",l.tagline),f=Ge("div","apex-menu__actions"),d=Ge("button","apex-btn",l.playLabel);d.type="button",d.setAttribute("data-autofocus","");const p=Ge("button","apex-btn secondary",l.tutorialLabel);p.type="button";const x=Ge("button","apex-btn secondary",l.settingsLabel);x.type="button",f.append(d,p,x);const _=Ge("p","apex-menu__first-run","First time? The tutorial walks you through accelerate, brake, handbrake and steering.");_.setAttribute("role","note"),o.append(c,u,f,_);const g=Ge("section","apex-menu__screen");g.setAttribute("aria-label","Stage select"),g.hidden=!0;const h=Ge("div","apex-menu__header"),v=Ge("h2",void 0,"Choose a stage"),T=Ge("button","apex-btn secondary","Back");T.type="button",h.append(v,T);const S=Ge("div","apex-cards");S.setAttribute("role","group"),S.setAttribute("aria-label","Stages");const A=Ge("div","apex-menu__actions"),y=Ge("button","apex-btn","Race");y.type="button",y.disabled=!0,A.append(y),g.append(h,S,A);const m=[];for(const Se of qM(e)){const et=Ge("button","apex-card");et.type="button",et.dataset.stageId=Se.id,et.setAttribute("aria-pressed","false");const ft=Ge("span","apex-card__name",Se.name),gt=Ge("span","apex-card__meta",`${Se.biome} · ${Se.lengthText}`),O=Ge("span","apex-card__difficulty",`${Se.difficultyGlyph} ${Se.difficultyText}`);et.append(ft,gt,O),et.addEventListener("click",()=>Be(Se.id)),S.append(et),m.push({id:Se.id,button:et})}const M=Ge("section","apex-menu__screen");M.setAttribute("aria-label","Settings"),M.hidden=!0;const R=Ge("div","apex-menu__header"),w=Ge("h2",void 0,"Settings"),L=Ge("button","apex-btn secondary","Back");L.type="button",R.append(w,L);const P=Ge("div","apex-settings"),B=Ge("div","apex-setting"),D=Ge("label",void 0,"Master volume");D.htmlFor="apex-setting-volume";const F=Ge("input");F.type="range",F.id="apex-setting-volume",F.min="0",F.max="100",F.step="1";const H=Ge("span","apex-hint","");B.append(D,F,H);const k=Ge("div","apex-setting"),Y=Ge("label");Y.htmlFor="apex-setting-voice";const N=Ge("input");N.type="checkbox",N.id="apex-setting-voice";const q=Ge("span",void 0," Co-driver voice");Y.append(N,q);const j=Ge("span","apex-hint","Read pace notes aloud during a stage.");k.append(Y,j);const ce=Ge("div","apex-setting"),Ee=Ge("label",void 0,"Reduce motion");Ee.htmlFor="apex-setting-motion";const K=Ge("select");K.id="apex-setting-motion";for(const Se of Yo){const et=Ge("option");et.value=Se,et.textContent=Se==="auto"?"Auto (follow system)":Se==="on"?"On":"Off",K.append(et)}const ae=Ge("span","apex-hint","Disable menu, HUD and camera motion.");ce.append(Ee,K,ae),P.append(B,k,ce),M.append(R,P),r.append(s,a,o,g,M),n.append(r);let pe="home",he=null,ne=t;function ye(){r.classList.toggle("reduced-motion",ne.accessibility.reducedMotion==="on")}function Xe(Se){a.textContent=Se}function Me(Se){pe=Se,o.hidden=Se!=="home",g.hidden=Se!=="stage_select",M.hidden=Se!=="settings",r.dataset.screen=Se,Qe(),ye(),(Se==="stage_select"?he&&m.find(ft=>ft.id===he)?.button||m[0]?.button:Se==="settings"?F:d)?.focus(),Xe(Se==="home"?"Main menu.":Se==="stage_select"?"Stage select. Choose a stage, then Race.":"Settings.")}function Be(Se){he=Se;for(const ft of m)ft.button.setAttribute("aria-pressed",ft.id===Se?"true":"false");y.disabled=!1,i.onStageSelected(Se);const et=e.find(ft=>ft.id===Se)?.name??Se;Xe(`Selected ${et}. Press Race to start.`)}function ze(Se,et){ne=Se,i.onSettingsChange(ne),Qe(),ye(),Xe(et)}function Ne(Se){return{...ne,game:{...ne.game,...Se}}}function rt(Se){return{...ne,accessibility:{...ne.accessibility,reducedMotion:Se}}}function Qe(){const Se=ZM(ne);F.value=String(Se.volumePercent),H.textContent=`${Se.volumePercent}%`,N.checked=Se.voice,K.value=Se.reducedMotion,_.hidden=Se.tutorialSeen}function ht(Se){ne=Se,Qe(),ye()}d.addEventListener("click",()=>Me("stage_select")),p.addEventListener("click",()=>i.onTutorial()),x.addEventListener("click",()=>Me("settings")),T.addEventListener("click",()=>Me("home")),L.addEventListener("click",()=>Me("home")),y.addEventListener("click",()=>{he&&i.onRace(he)}),F.addEventListener("input",()=>ze(Ne({volume:Number(F.value)/100}),`Volume ${F.value} percent.`)),N.addEventListener("change",()=>ze(Ne({voice:N.checked}),N.checked?"Voice on.":"Voice off.")),K.addEventListener("change",()=>ze(rt(K.value),`Reduced motion ${K.value}.`));const He=Se=>{Se.key==="Escape"&&pe!=="home"&&Me("home")};r.addEventListener("keydown",He),Qe(),ye(),r.dataset.screen="home";function Lt(){he=null;for(const Se of m)Se.button.setAttribute("aria-pressed","false");y.disabled=!0,Me("home")}return{element:r,get screen(){return pe},get selectedId(){return he},showScreen:Me,setSettings:ht,reset:Lt,dispose(){r.removeEventListener("keydown",He),r.remove()}}}const ry=[{id:"accelerate",title:"Accelerate",instruction:"Hold W or ↑ to accelerate.",isSatisfied:n=>n.throttle>0},{id:"brake",title:"Brake",instruction:"Press S or ↓ to brake.",isSatisfied:n=>n.brake>0},{id:"handbrake",title:"Handbrake",instruction:"Press Space to pull the handbrake and slide the tail out.",isSatisfied:n=>n.handbrake},{id:"steer",title:"Steering",instruction:"Steer with A/D or ←/→ while the car is rolling.",isSatisfied:(n,e)=>n.steer!==0&&e>1}];class ay{constructor(e=ry){this.lessons=e}lessons;idx=0;get total(){return this.lessons.length}get index(){return this.idx}get lesson(){return this.idx<this.lessons.length?this.lessons[this.idx]:null}get complete(){return this.idx>=this.lessons.length}observe(e,t=0){const i=this.lesson;return!i||!i.isSatisfied(e,t)?!1:(this.idx+=1,!0)}reset(){this.idx=0}get srText(){const e=this.lesson;return e?`Lesson ${this.idx+1} of ${this.total}: ${e.title}. ${e.instruction}`:"Tutorial complete."}}const oy=`
.apex-tutorial, .apex-tutorial * { box-sizing: border-box; }
.apex-tutorial {
  position: fixed; left: 50%; bottom: max(18px, env(safe-area-inset-bottom)); transform: translateX(-50%);
  z-index: 15; width: min(92vw, 560px); padding: 16px 20px; border-radius: 14px;
  background: rgba(9, 13, 20, .9); border: 1px solid rgba(150, 196, 255, .3); color: #eaf2ff;
  font: clamp(13px, .5vw + 11px, 17px)/1.5 ui-monospace, SFMono-Regular, Menlo, monospace;
}
.apex-tutorial[hidden] { display: none !important; }
.apex-tutorial__step { color: #a9bdd6; font-size: .8em; letter-spacing: .16em; text-transform: uppercase; }
.apex-tutorial__title { margin: 2px 0 0; font-size: 1.25em; font-weight: 700; }
.apex-tutorial__instruction { margin: 2px 0 12px; }
.apex-tutorial__progress { display: flex; gap: 6px; margin-bottom: 12px; }
.apex-tutorial__pip { width: 100%; height: 5px; border-radius: 999px; background: rgba(169,189,214,.28); }
.apex-tutorial__pip.done { background: #6ee7a0; }
.apex-tutorial__pip.active { background: #7fd0ff; }
.apex-tutorial button { cursor: pointer; font: inherit; color: #cfe4ff; background: transparent;
  border: 1px solid rgba(150,196,255,.4); border-radius: 999px; padding: 6px 16px; }
.apex-tutorial button:focus-visible { outline: 3px solid #6ee7a0; outline-offset: 2px; }
`;function dn(n,e,t){const i=document.createElement(n);return e&&(i.className=e),t!==void 0&&(i.textContent=t),i}function cy(n,e){const t=dn("style");t.textContent=oy;const i=dn("div","apex-tutorial");i.setAttribute("data-testid","apex-tutorial"),i.hidden=!0;const s=dn("div","apex-tutorial__step",""),r=dn("div","apex-tutorial__title",""),a=dn("div","apex-tutorial__instruction",""),o=dn("div","apex-tutorial__progress");o.setAttribute("aria-hidden","true");const l=dn("div"),c=dn("button",void 0,"Skip tutorial");c.type="button",c.addEventListener("click",()=>e()),l.append(c);const u=dn("div","apex-tutorial__step");u.setAttribute("role","status"),u.setAttribute("aria-live","polite"),u.setAttribute("aria-atomic","true"),i.append(t,u,s,r,a,o,l),n.append(i);const f=[];function d(x,_,g){for(;f.length<x;){const h=dn("div","apex-tutorial__pip");f.push(h),o.append(h)}f.forEach((h,v)=>{const T=g||v<_,S=!g&&v===_;h.className=`apex-tutorial__pip${T?" done":S?" active":""}`})}let p="";return{element:i,update(x){i.hidden=!1;const _=x.lesson;d(x.total,x.index,x.complete);const g=x.srText;g!==p&&(p=g,_?(s.textContent=`Step ${x.index+1} of ${x.total}`,r.textContent=_.title,a.textContent=_.instruction,u.textContent=g):(s.textContent="",r.textContent="Tutorial complete",a.textContent="Nice driving — you're ready to race.",u.textContent=g))},focus(){c.focus()},dispose(){i.remove()}}}const ly={reduced:!1};function Rd(n,e){return n==="on"?"reduced":n==="off"?"full":e?"reduced":"full"}function uy(n){return{reduced:n==="reduced"}}function dy(n){return Number.isFinite(n)?Math.min(1,Math.max(0,n)):0}function hy(n,e){if(n.reduced)return{shake:0,blur:0};const t=dy(e),i=t*t;return{shake:.28*i,blur:2.4*i}}function fy(n,e,t=1){if(!(e>0)||!Number.isFinite(e))return{x:0,y:0};const i=Number.isFinite(n)?n:0;return{x:Math.sin(i*37.1+t*1.7)*e,y:Math.sin(i*43.7+t*2.3)*e*.6}}const py={tarmac:"tarmac",gravel:"gravel",dirt:"gravel",sand:"gravel",grass:"gravel",snow:"mud",mud:"mud",water:"mud"},my={tarmac:.012,gravel:.02,mud:.035,ice:.008},gy={tarmac:"Tarmac",gravel:"Gravel",dirt:"Dirt",grass:"Grass",water:"Water",sand:"Sand",snow:"Snow",mud:"Mud"};function Gl(n,e){const t=Math.min(Math.max(e,.05),1.5),i=py[n];return{id:i,stageType:n,grip:t,label:`${gy[n]} (${i})`,lateralGrip:t,longitudinalGrip:t,rollingResistance:my[i],color:0}}function xn(n,e,t="clear"){const i=Math.min(Math.max(e,0),1),s=n.surfaces.find(r=>i>=r.from&&(i<r.to||r.to>=1));return s?Gl(s.surface,ml(s.grip,t)):Gl(n.road.surface,ml(.8,t))}const xy=9.81,_y={maxOffsetFraction:.6,cornerCut:12,lateralEfficiency:.78,vMax:40,brakeDecel:8,accel:4.5,offsetSmoothing:5};function yo(n,e,t){return n<e?e:n>t?t:n}function vy(n,e,t){return{x:n.x+e.x*t,y:n.y+e.y*t,z:n.z+e.z*t}}function ai(n,e,t){return n+(e-n)*t}function ga(n,e,t){return{x:ai(n.x,e.x,t),y:ai(n.y,e.y,t),z:ai(n.z,e.z,t)}}function Sy(n,e){const t=n.length;if(e<=1||t<3)return;const i=Math.floor(e/2),s=n.slice();for(let r=0;r<t;r+=1){let a=0,o=0;for(let l=r-i;l<=r+i;l+=1){const c=yo(l,0,t-1);a+=s[c],o+=1}n[r]=a/o}}function My(n,e,t={}){const i={..._y,...t},s=e.count,r=n.road.width/2,a=i.maxOffsetFraction*r;if(s<2||e.length<=1e-6){const h=e.positionAt(0),v=e.tangentAt(0),T=e.normalAt(0),S={index:0,position:h,tangent:v,normal:T,curvature:0,targetSpeed:i.vMax,offset:0,distance:0};return{points:[S],length:0,halfWidth:r,referenceTime:0,sampleAtDistance:()=>S,indexAtDistance:()=>0}}const o=new Array(s).fill(0),l=new Array(s).fill(0),c=new Array(s).fill(1);for(let h=0;h<s;h+=1){const v=e.ts[h];c[h]=xn(n,v).grip;const T=Math.max(h-1,0),S=Math.min(h+1,s-1),A=Math.max(e.distances[S]-e.distances[T],1e-6),y=Math.atan2(e.tangentAt(T).x,e.tangentAt(T).z),m=Math.atan2(e.tangentAt(S).x,e.tangentAt(S).z);o[h]=xo(m-y)/A}for(let h=0;h<s;h+=1){const v=o[h];l[h]=yo(-Math.sign(v)*i.cornerCut*Math.abs(v),-a,a)}Sy(l,i.offsetSmoothing);const u=new Array(s).fill(i.vMax);for(let h=0;h<s;h+=1){const v=Math.max(Math.abs(o[h]),1e-4),T=Math.sqrt(c[h]*xy*i.lateralEfficiency/v);u[h]=Math.min(i.vMax,T)}for(let h=s-2;h>=0;h-=1){const v=Math.max(e.distances[h+1]-e.distances[h],0),T=Math.sqrt(u[h+1]*u[h+1]+2*i.brakeDecel*v);u[h]=Math.min(u[h],T)}for(let h=1;h<s;h+=1){const v=Math.max(e.distances[h]-e.distances[h-1],0),T=Math.sqrt(u[h-1]*u[h-1]+2*i.accel*v);u[h]=Math.min(u[h],T)}const f=new Array(s);let d=0;for(let h=0;h<s;h+=1){const v=e.positionAt(h),T=e.tangentAt(h),S=e.normalAt(h);if(f[h]={index:h,position:vy(v,S,l[h]),tangent:T,normal:S,curvature:o[h],targetSpeed:u[h],offset:l[h],distance:e.distances[h]},h>0){const A=e.distances[h]-e.distances[h-1],y=(u[h]+u[h-1])/2;d+=y>1e-6?A/y:0}}const p=e.length,x=s-1;function _(h){return yo(h/p,0,1)}return{points:f,length:p,halfWidth:r,referenceTime:d,indexAtDistance(h){return Math.round(_(h)*x)},sampleAtDistance(h){const v=_(h)*x,T=Math.floor(v),S=Math.min(T+1,x),A=v-T,y=f[T],m=f[S];return A<=0||T===S?y:{index:T,position:ga(y.position,m.position,A),tangent:ga(y.tangent,m.tangent,A),normal:ga(y.normal,m.normal,A),curvature:ai(y.curvature,m.curvature,A),targetSpeed:ai(y.targetSpeed,m.targetSpeed,A),offset:ai(y.offset,m.offset,A),distance:ai(y.distance,m.distance,A)}}}}const Hl=.4,rs={lookaheadBase:7,lookaheadSpeed:.7,lookaheadMin:6,lookaheadMax:26,kHeading:1.9,kCross:.17,kThrottle:.3,kBrake:.4,avoidRange:20,avoidLateral:2.6,blockLateral:1.8,minGap:9.5,overtakeGain:.4,edgeEaseStart:.7,edgeEaseDepth:.65,widenGain:.1,edgeGuardBand:2.5,recoveryEdgeStart:.4,recoveryHeading:.08,recoverySteerStart:.8,recoveryBrake:1,separationAim:2,aimLateral:4,emergencyLateral:2.9,emergencyBrake:.4};class Cd{id;vehicle;skill;lineOffset;tuning;progressIndex=0;progressDistance=0;completed=!1;completedAt=null;lastCenterOffset=0;lastCurvature=0;catchUpFactor=1;constructor(e){this.id=e.id,this.skill=$e(e.skill??1,.5,1.3),this.lineOffset=e.lineOffset??0,this.vehicle=e.vehicle??new _d,this.tuning={...rs,...e.tuning??{}}}get distance(){return this.progressDistance}get finished(){return this.completed}get finishTime(){return this.completedAt}get centerOffset(){return this.lastCenterOffset}get curvature(){return this.lastCurvature}get catchUp(){return this.catchUpFactor}setCatchUp(e){this.catchUpFactor=Number.isFinite(e)?$e(e,.5,2):1}position(){const e=this.vehicle.getState();return{x:e.x,z:e.z}}speed(){const e=this.vehicle.getState();return Math.hypot(e.vLong,e.vLat)}placeOnLine(e,t,i=this.lineOffset){const s=e.sampleAtDistance(t),r=s.position.x+s.normal.x*i,a=s.position.z+s.normal.z*i,o=Math.atan2(s.tangent.x,s.tangent.z);this.vehicle.reset({x:r,z:a,yaw:o,vLong:0,vLat:0,yawRate:0}),this.progressIndex=e.indexAtDistance(t),this.progressDistance=t,this.completed=!1,this.completedAt=null}sampleStep=2;setSampleStep(e){this.sampleStep=e>0?e:2}refreshProgress(e){this.project(e)}project(e){const t=this.position(),i=e.points.length,s=Math.max(8,Math.ceil((this.speed()*(1/30)+8)/this.sampleStep)+2),r=Math.max(0,this.progressIndex-2),a=Math.min(i-1,this.progressIndex+s);let o=this.progressIndex,l=1/0;for(let _=r;_<=a;_+=1){const g=e.points[_],h=t.x-g.position.x,v=t.z-g.position.z,T=h*h+v*v;T<l&&(l=T,o=_)}const c=e.points[o],u=t.x-c.position.x,f=t.z-c.position.z,d=u*c.tangent.x+f*c.tangent.z,p=u*c.normal.x+f*c.normal.z,x=c.distance+d;return x>this.progressDistance&&(this.progressDistance=x),this.progressIndex=o,this.lastCenterOffset=c.offset+p,this.lastCurvature=c.curvature,{crossTrack:p,tangentForward:{x:c.tangent.x,z:c.tangent.z},point:c}}control(e,t,i){const s=this.vehicle.getState(),r=this.speed(),{crossTrack:a,point:o}=this.project(e),l=e.length;if(this.completed||this.progressDistance>=l-.25)return{throttle:0,brake:sn(r*.15),steer:0,handbrake:!1};const c={x:Math.sin(s.yaw),z:Math.cos(s.yaw)},u={x:Math.cos(s.yaw),z:-Math.sin(s.yaw)},f=$e(this.tuning.lookaheadBase+this.tuning.lookaheadSpeed*r,this.tuning.lookaheadMin,this.tuning.lookaheadMax),d=e.halfWidth>0?e.halfWidth:1/0;let p=0;for(const ne of i){if(ne===this||ne.finished)continue;const ye=ne.position(),Xe=ye.x-s.x,Me=ye.z-s.z,Be=Xe*c.x+Me*c.z,ze=Xe*u.x+Me*u.z,Ne=Math.abs(ze);if(Ne>=this.tuning.aimLateral||Math.abs(Be)>=this.tuning.minGap*.85)continue;const rt=this.tuning.aimLateral-Ne,Qe=ze>=0?-1:1,ht=d===1/0?1/0:d-Math.abs(this.lastCenterOffset),Lt=Qe*Math.sign(this.lastCenterOffset||1)>0?Math.max(0,ht-this.tuning.edgeGuardBand):1/0;p+=Qe*Math.min(this.tuning.separationAim,rt,Lt)}p=$e(p,-this.tuning.separationAim,this.tuning.separationAim);const x=e.sampleAtDistance(this.progressDistance+f),g=$e(x.offset+p,-(d-Hl),d-Hl)-x.offset,h=x.position.x+x.normal.x*g-s.x,v=x.position.z+x.normal.z*g-s.z,T=Math.atan2(h,v),S=xo(T-s.yaw),A=a-this.lineOffset;let y=this.tuning.kHeading*S-this.tuning.kCross*A;const m=e.halfWidth>0?e.halfWidth:1/0,M=ne=>{if(!(m>0)||ne===0)return ne;const ye=ne>0?m-this.lastCenterOffset:m+this.lastCenterOffset;return ne*sn(ye/this.tuning.edgeGuardBand)},R=$e(1-this.tuning.widenGain*Math.abs(A),.4,1),w=m===1/0?0:Math.abs(this.lastCenterOffset)/m,L=Math.max(1-this.tuning.edgeEaseStart,1e-6),P=$e(1-this.tuning.edgeEaseDepth*sn((w-this.tuning.edgeEaseStart)/L),1-this.tuning.edgeEaseDepth,1);let B=o.targetSpeed*this.skill*this.catchUpFactor*R*P;const F=Math.max(.05,t.lateralGrip)*9.81,H=Math.abs(o.curvature)+2*Math.abs(A)/Math.max(f*f,1),k=Math.sqrt(F/Math.max(H,1e-4));B=Math.min(B,k);const Y=[...i].filter(ne=>ne!==this&&!ne.finished).sort((ne,ye)=>ne.id<ye.id?-1:ne.id>ye.id?1:0);for(const ne of Y){const ye=ne.position(),Xe=ye.x-s.x,Me=ye.z-s.z,Be=Xe*c.x+Me*c.z,ze=Xe*u.x+Me*u.z;if(Be<-1||Be>this.tuning.avoidRange)continue;const Ne=Math.abs(ze);if(Ne<this.tuning.blockLateral&&Be>.5){const Qe=ne.speed()+(Be-this.tuning.minGap)*.8;B=Math.min(B,Math.max(Qe,0))}if(Ne<this.tuning.avoidLateral&&Be<this.tuning.minGap+5){const rt=1-$e(Be/this.tuning.avoidRange,0,1),Qe=$e(1-Ne/this.tuning.avoidLateral,0,1),ht=ze>=0?-1:1;y+=M(ht*this.tuning.overtakeGain*rt*Qe)}if(Ne<this.tuning.emergencyLateral&&Math.abs(Be)<this.tuning.minGap*.85){B=Math.min(B,ne.speed()*this.tuning.emergencyBrake);const rt=ze>=0?-1:1;y+=M(rt*1)}}y=$e(y,-1,1);const N=this.lastCenterOffset>=0?1:-1,q=Math.atan2(o.tangent.x,o.tangent.z),j=w>=1?1:sn(xo(s.yaw-q)*N/this.tuning.recoveryHeading),ce=sn((w-this.tuning.recoveryEdgeStart)/Math.max(1-this.tuning.recoveryEdgeStart,1e-6)),Ee=sn((Math.abs(y)-this.tuning.recoverySteerStart)/Math.max(1-this.tuning.recoverySteerStart,1e-6)),K=ce*j*Ee,ae=B-r;let pe=0,he=0;return ae>.2?pe=sn(ae*this.tuning.kThrottle):ae<-.2?he=sn(-ae*this.tuning.kBrake):pe=o.targetSpeed>1?.18:0,K>0&&(pe=0,he=Math.max(he,this.tuning.recoveryBrake*sn(.3+.7*K))),r<4&&B>2&&(pe=Math.max(pe,.7)),{throttle:pe,brake:he,steer:y,handbrake:!1}}markFinished(e){this.completed||(this.completed=!0,this.completedAt=e)}}function yy(n){let e=n>>>0;return function(){e|=0,e=e+1831565813|0;let i=Math.imul(e^e>>>15,1|e);return i=i+Math.imul(i^i>>>7,61|i)^i,((i^i>>>14)>>>0)/4294967296}}const by=["easy","normal","hard","rally-legend"],Ey=1,wy={easy:{tier:"easy",label:"Easy",skill:.8,reaction:.9,aggression:.7,catchUp:{maxBoost:.04,maxSlow:.02,fullGapRange:60,skillCap:.83}},normal:{tier:"normal",label:"Normal",skill:.92,reaction:1,aggression:1,catchUp:{maxBoost:.04,maxSlow:.02,fullGapRange:50,skillCap:.955}},hard:{tier:"hard",label:"Hard",skill:1.05,reaction:1.04,aggression:1.1,catchUp:{maxBoost:.03,maxSlow:.015,fullGapRange:45,skillCap:1.07}},"rally-legend":{tier:"rally-legend",label:"Rally Legend",skill:1.06,reaction:1.08,aggression:1.15,catchUp:{maxBoost:.03,maxSlow:.015,fullGapRange:35,skillCap:1.09}}};function Ty(n){return typeof n=="string"&&by.includes(n)}function Ld(n){return Ty(n)?n:"normal"}function Ay(n,e){const t=Number.isFinite(n)&&n>0?n:1,i=Number.isFinite(e)&&e>0?e:1;return{kHeading:rs.kHeading*t,kCross:rs.kCross*t,overtakeGain:rs.overtakeGain*i,minGap:rs.minGap/i}}function Pd(n){const e=Ld(n),t=wy[e];return{...t,driverTuning:Ay(t.reaction,t.aggression)}}const Ry=1e-9;function Cy(n,e,t){if(!Number.isFinite(n)||n<=0)return{factor:1,effectiveSkill:1,ratio:1,capped:!1};const i=n,s=t.fullGapRange>0?t.fullGapRange:1,r=Math.max(0,t.maxBoost),a=Math.max(0,t.maxSlow),o=Number.isFinite(t.skillCap)?t.skillCap:1/0,l=Number.isFinite(e)?$e(e/s,-1,1):0,c=1+(l>=0?r:a)*l,u=i*c,f=Math.min(u,o),d=f/i;return{factor:c,effectiveSkill:f,ratio:d,capped:u>o+Ry}}const Ly=1/60,Py=240,Dy=4,Iy=.012,Vl=.5,Ny=3,Uy=8,Wl=.015;function Dd(n,e,t,i=0){const s=e.points[e.points.length-1],r=t+3+i*2.8;n.vehicle.setState({x:s.position.x+s.normal.x*r,z:s.position.z+s.normal.z*r,vLong:0,vLat:0,yawRate:0})}function Fy(n,e,t){const i=Math.ceil(n/2),s=$e(e*t,.8,2.2),r=[];for(let a=0;a<n;a+=1){const o=Math.floor(a/2),l=a%2;r.push({distance:(i-1-o)*Uy,lineOffset:l===0?-s:s})}return r}function Oy(n){return n.player?n.player.id??"player":null}function Id(n,e={}){const t=e.seed??1,i=hi(n.spline,n.road.sampleStep),s=My(n,i),r=n.road.sampleStep,a=n.road.width/2,o=e.cars&&e.cars.length>0?e.cars:Array.from({length:Dy},(d,p)=>({id:`cpu-${p+1}`})),l=Fy(o.length,a,.42),c=e.tier?Pd(e.tier):null,u=yy(t),f=o.map((d,p)=>{const x=l[p],_=d.lineOffset??x.lineOffset;let g;d.skill!==void 0?g=d.skill:c?g=$e(c.skill*(1-Wl+2*Wl*u()),.5,1.3):g=.9+.08*u();const h=d.tuning??(c?c.driverTuning:e.driverTuning),v=new Cd({id:d.id,skill:g,lineOffset:_,tuning:h});return v.setSampleStep(r),v.placeOnLine(s,x.distance,_),v});return{line:s,drivers:f,sampleStep:r,halfWidth:a}}function Xl(n){const e=n.vehicle.getState();return{offSurfaceSamples:0,maxCrossTrack:0,straightSum:0,straightCount:0,cornerSum:0,cornerCount:0,maxSpeedDeltaFromReference:0,maxStepDisplacement:0,prevX:e.x,prevZ:e.z}}function $l(n,e,t){return{id:n.id,skill:n.skill,finishTime:n.finishTime,offSurfaceSamples:e.offSurfaceSamples,maxCrossTrack:e.maxCrossTrack,straightMeanSpeed:e.straightCount>0?e.straightSum/e.straightCount:0,cornerMeanSpeed:e.cornerCount>0?e.cornerSum/e.cornerCount:0,progress:$e(n.distance/Math.max(t,1),0,1),maxSpeedDeltaFromReference:e.maxSpeedDeltaFromReference,maxStepDisplacement:e.maxStepDisplacement}}function ql(n,e,t,i,s,r,a,o,l){n.vehicle.step(e,i,t);const c=n.vehicle.getState(),u=Math.hypot(c.x-r.prevX,c.z-r.prevZ);r.maxStepDisplacement=Math.max(r.maxStepDisplacement,u),n.refreshProgress(o),Math.abs(n.centerOffset)>a+1e-6&&l.apply(n.vehicle).contained&&n.refreshProgress(o);const f=Math.abs(n.centerOffset);r.maxCrossTrack=Math.max(r.maxCrossTrack,f),f>a+1e-6&&(r.offSurfaceSamples+=1);const d=n.vehicle.getState();if(r.prevX=d.x,r.prevZ=d.z,s>=Ny){const p=n.speed();Math.abs(n.curvature)>Iy?(r.cornerSum+=p,r.cornerCount+=1):(r.straightSum+=p,r.straightCount+=1)}}function By(n,e={}){const t=e.dt&&e.dt>0?e.dt:Ly,i=e.seed??1,s=e.maxSeconds??Py,r=e.windowLowFactor??.75,a=e.windowHighFactor??1.6,o=e.onStep,l=e.sampleEvery&&e.sampleEvery>0?Math.floor(e.sampleEvery):1,c=Oy(e),u=e.tier&&c?Pd(e.tier).catchUp:null,f={...e},{line:d,drivers:p,sampleStep:x,halfWidth:_}=Id(n,f),g=md(n,hi(n.spline,n.road.sampleStep),0),h=p.map(F=>Xl(F)),v=p.map(()=>!1),T=Math.ceil(s/t);let S=0,A=1/0,y=0,m=1/0,M=0,R=0,w=null,L=null;c!==null&&(w=new Cd({id:c,skill:e.player?.skill??Ey}),w.setSampleStep(x),w.placeOnLine(d,0,0),L=Xl(w));for(let F=0;F<T&&!(p.every(Y=>Y.finished)&&(w===null||w.finished));F+=1){if(w!==null&&L!==null&&!w.finished){const Y=$e(w.distance/Math.max(d.length,1),0,1),N=xn(n,Y),q=w.control(d,N,[]);w.distance>=d.length-Vl?w.markFinished(S):ql(w,q,N,t,S,L,_,d,g)}if(u&&w!==null){const Y=w.distance;for(const N of p){if(N.finished){N.setCatchUp(1);continue}const q=Y-N.distance,j=Cy(N.skill,q,u);N.setCatchUp(j.ratio),m=Math.min(m,j.ratio),M=Math.max(M,j.ratio),j.capped&&(R+=1)}}const k=p.map((Y,N)=>{if(Y.finished)return v[N]=!0,{throttle:0,brake:0,steer:0,handbrake:!1};const q=$e(Y.distance/Math.max(d.length,1),0,1),j=Y.control(d,xn(n,q),p);return Y.distance>=d.length-Vl?(Y.markFinished(S),Dd(Y,d,_,N),v[N]=!0,{throttle:0,brake:0,steer:0,handbrake:!1}):j});for(let Y=0;Y<p.length;Y+=1){const N=p[Y],q=$e(N.distance/Math.max(d.length,1),0,1),j=xn(n,q);if(v[Y]){N.vehicle.step(k[Y],t,j);continue}ql(N,k[Y],j,t,S,h[Y],_,d,g)}if(w!==null){const Y=w.speed();for(let N=0;N<p.length;N+=1){if(v[N])continue;const q=Math.abs(p[N].speed()-Y);h[N].maxSpeedDeltaFromReference=Math.max(h[N].maxSpeedDeltaFromReference,q),y=Math.max(y,q)}}for(let Y=0;Y<p.length;Y+=1)if(!v[Y])for(let N=Y+1;N<p.length;N+=1){if(v[N])continue;const q=p[Y].position(),j=p[N].position(),ce=Math.hypot(q.x-j.x,q.z-j.z);ce<A&&(A=ce)}o&&F%l===0&&o({step:F,time:S,cars:p.map(Y=>{const N=Y.vehicle.getState();return{x:N.x,z:N.z,yaw:N.yaw,speed:Y.speed(),progress:$e(Y.distance/Math.max(d.length,1),0,1)}})}),S+=t}const P=p.map((F,H)=>$l(F,h[H],d.length)),B=w!==null&&L!==null?$l(w,L,d.length):null,D=[...P].sort((F,H)=>F.finishTime!==null&&H.finishTime!==null?F.finishTime-H.finishTime:F.finishTime!==null?-1:H.finishTime!==null?1:H.progress-F.progress).map(F=>F.id);return{stageId:n.id,seed:i,dt:t,cars:P,finishOrder:D,minSeparation:Number.isFinite(A)?A:1/0,referenceTime:d.referenceTime,window:[r*d.referenceTime,a*d.referenceTime],complete:P.every(F=>F.finishTime!==null),tier:e.tier??null,playerId:c,reference:B,maxSpeedDelta:c===null?0:y,catchUp:u&&c!==null?{minRatio:Number.isFinite(m)?m:1,maxRatio:M,cappedSteps:R}:null}}const zy=1,xa=Math.PI*2;function ky(n,e,t){let i=(e-n)%xa;return i>Math.PI&&(i-=xa),i<-Math.PI&&(i+=xa),n+i*t}function ns(n,e,t){return n+(e-n)*t}function Gy(n,e){const t=n.frames;if(t.length===0)return null;const i=t[0],s=t[t.length-1];if(e<=i.time)return i;if(e>=s.time)return s;let r=0,a=t.length-1;for(;r<a;){const d=r+a+1>>1;t[d].time<=e?r=d:a=d-1}const o=t[r],l=t[r+1],c=l.time-o.time,u=c>1e-12?(e-o.time)/c:0,f=o.cars.map((d,p)=>{const x=l.cars[p];return{x:ns(d.x,x.x,u),z:ns(d.z,x.z,u),yaw:ky(d.yaw,x.yaw,u),speed:ns(d.speed,x.speed,u),progress:ns(d.progress,x.progress,u)}});return{step:o.step,time:ns(o.time,l.time,u),cars:f}}function Hy(n,e,t,i){return{version:zy,generator:"apex-rally",stageId:n.stageId,seed:n.seed,dt:n.dt,sampleEvery:Math.max(1,Math.floor(i.sampleEvery)),referenceTime:n.referenceTime,window:[n.window[0],n.window[1]],finishOrder:[...n.finishOrder],splits:t.map(s=>({...s})),frames:e.map(s=>({step:s.step,time:s.time,cars:s.cars.map(r=>({...r}))}))}}class Vy{trace;constructor(e){this.trace=e}poseAt(e){return Gy(this.trace,e)}get finishOrder(){return this.trace.finishOrder}get carCount(){return this.trace.frames[0]?.cars.length??0}get duration(){const e=this.trace.frames;return e.length>0?e[e.length-1].time:0}}function bo(n=13777980){const e=new Dn,t=new Mt(new Sn(1.8,.7,3.6),new cn({color:n,roughness:.45,metalness:.25}));t.position.y=.75,t.castShadow=!0,e.add(t);const i=new Mt(new Sn(1.4,.6,1.6),new cn({color:1845043,roughness:.3,metalness:.4}));i.position.set(0,1.35,-.2),i.castShadow=!0,e.add(i);for(const[s,r]of[[.9,1.25],[-.9,1.25],[.9,-1.25],[-.9,-1.25]]){const a=new Mt(new gs(.36,.36,.28,20),new cn({color:1316893,roughness:.9}));a.rotation.z=Math.PI/2,a.position.set(s,.36,r),a.castShadow=!0,e.add(a)}return e}const Yl=[13777980,3718648,15911244,6274943,12616956,16486972],Wy=1/60;function Xy(n,e={}){const t=new Oo;t.background=new Ie(724499),t.fog=new ki(724499,90,360);const i=new Yt(58,1,.1,3e3),s=od(t,{shadowMapSize:1024,timeOfDay:e.timeOfDay??"midday",weather:e.weather??n.weather}),r=e.motion??ly,a=po(n);t.add(a.group);const o=hi(n.spline,n.road.sampleStep),l=R=>o.sampleAtT($e(R,0,1)).position.y,{line:c,drivers:u}=Id(n,{seed:e.seed??7,tier:e.tier}),f=u.map((R,w)=>{const L=bo(Yl[w%Yl.length]),P=R.vehicle.getState();return L.position.set(P.x,l($e(R.distance/Math.max(c.length,1),0,1)),P.z),L.rotation.y=P.yaw,t.add(L),L}),d=e.ghost?new Vy(e.ghost):null,p=d?Array.from({length:d.carCount},()=>{const R=bo(16119285);return R.traverse(w=>{const L=w.material;L&&(L.transparent=!0,L.opacity=.32,L.depthWrite=!1)}),t.add(R),R}):[];function x(){if(!d)return;const R=d.poseAt(h);if(!R)return;const w=Math.min(p.length,R.cars.length);for(let L=0;L<w;L+=1){const P=R.cars[L];p[L].position.set(P.x,l($e(P.progress,0,1)),P.z),p[L].rotation.y=P.yaw}}let _=u.map(R=>{const w=R.vehicle.getState();return{x:w.x,z:w.z,y:l($e(R.distance/Math.max(c.length,1),0,1)),yaw:w.yaw}}),g=_.map(R=>({...R})),h=0,v=!1,T={shake:0,blur:0};function S(){return u.reduce((R,w)=>w.distance>R.distance?w:R,u[0])}function A(){const R=u.filter(w=>!w.finished);return R.length>0?R:u}function y(R){const w=A();let L=0,P=0,B=0,D=0,F=1/0,H=-1/0,k=1/0,Y=-1/0;for(const ae of w){const pe=u.indexOf(ae),he=_[pe],ne=g[pe],ye=he.x+(ne.x-he.x)*R,Xe=he.z+(ne.z-he.z)*R,Me=he.yaw+(ne.yaw-he.yaw)*R;L+=ye,P+=Xe,B+=Math.sin(Me),D+=Math.cos(Me),F=Math.min(F,ye),H=Math.max(H,ye),k=Math.min(k,Xe),Y=Math.max(Y,Xe)}const N=w.length;L/=N,P/=N;const q=Math.hypot(B,D);if(q<1e-6){const ae=c.sampleAtDistance(S().distance);B=ae.tangent.x,D=ae.tangent.z}else B/=q,D/=q;const j=Math.max(H-F,Y-k),ce=$e(13+j*.8,13,46),Ee=$e(6+j*.45,6,20);i.position.set(L-B*ce,Ee,P-D*ce),i.lookAt(L+B*6,1.2,P+D*6),T=hy(r,$e(S().speed()/45,0,1));const K=fy(h,T.shake);i.position.x+=K.x,i.position.y+=K.y}const m=new z;function M(){i.updateMatrixWorld();let R=0;for(const w of A()){const L=w.vehicle.getState();m.set(L.x,1,L.z).project(i),m.x>=-1&&m.x<=1&&m.y>=-1&&m.y<=1&&m.z>=-1&&m.z<=1&&(R+=1)}return R}return y(1),x(),{scene:t,camera:i,circuitId:n.id,carCount:u.length,world:a,sky:s,get weather(){return s.weather},setWeather(R){return s.setWeather(R).weather},ghostFinishOrder(){return d?d.finishOrder:null},get simulationTime(){return h},get leaderId(){return S().id},get leaderProgress(){return $e(S().distance/Math.max(c.length,1),0,1)},cameraEffects(){return T},snapshot(){return{time:h,roadHalfWidth:n.road.width/2,leaderId:S().id,onScreen:M(),cars:u.map(R=>{const w=R.vehicle.getState();return{id:R.id,x:w.x,z:w.z,yaw:w.yaw,speed:R.speed(),centerOffset:R.centerOffset,curvature:R.curvature,progress:$e(R.distance/Math.max(c.length,1),0,1),finished:R.finished}})}},update(R){if(v)return;const w=R>0&&Number.isFinite(R)?R:Wy;h+=w;const L=u.map((P,B)=>{if(P.finished)return{throttle:0,brake:.4,steer:0,handbrake:!1};const D=$e(P.distance/Math.max(c.length,1),0,1),F=P.control(c,xn(n,D,s.weather),u);return P.distance>=c.length-.5?(P.markFinished(h),Dd(P,c,n.road.width/2,B),{throttle:0,brake:.4,steer:0,handbrake:!1}):F});_=g,g=u.map((P,B)=>{const D=$e(P.distance/Math.max(c.length,1),0,1),F=xn(n,D,s.weather);P.vehicle.step(L[B],w,F),P.finished||a.containment.apply(P.vehicle);const H=P.vehicle.getState();return{x:H.x,z:H.z,y:l(D),yaw:H.yaw}}),x()},interpolate(R){if(v)return;const w=$e(R,0,1);for(let L=0;L<f.length;L+=1){const P=_[L],B=g[L];f[L].position.set(P.x+(B.x-P.x)*w,P.y+(B.y-P.y)*w,P.z+(B.z-P.z)*w),f[L].rotation.y=P.yaw+(B.yaw-P.yaw)*w}y(w)},resize(R,w){const L=R>0?R:1,P=w>0?w:1;i.aspect=L/P,i.updateProjectionMatrix()},dispose(){if(!v){v=!0,mo(a),s.dispose();for(const R of[...f,...p])R.traverse(w=>{const L=w;L.geometry?.dispose(),L.material?.dispose()});t.clear()}}}}const $y=new z(0,4.5,-10),Kl=7,qy=1.2;function tr(n,e,t){return n+(e-n)*t}function Yy(n){n.traverse(e=>{const t=e;t.geometry&&t.geometry.dispose();const i=t.material;if(Array.isArray(i))for(const s of i)s.dispose();else i&&i.dispose()})}function Ky(n,e={}){const{scene:t,camera:i,world:s,circuit:r,spline:a,weather:o}=n,l=new _d,c=bo(e.color);t.add(c);const u=r.start.position[0],f=r.start.position[2],d=r.start.headingDeg*Math.PI/180,p=P=>a.sampleAtT($e(P,0,1)).position.y;let x={...wr},_=xn(r,0,o()),g=0,h=l.telemetry(),v={x:u,y:p(0),z:f,yaw:d},T={...v},S=!1;const A=new z,y=new z;function m(P){c.position.set(P.x,P.y,P.z),c.rotation.y=P.yaw}function M(P){A.copy($y).applyAxisAngle(new z(0,1,0),P.yaw),i.position.set(P.x+A.x,P.y+A.y,P.z+A.z),y.set(P.x+Math.sin(P.yaw)*Kl,P.y+qy,P.z+Math.cos(P.yaw)*Kl),i.lookAt(y),i.updateMatrixWorld()}function R(P){m(P),M(P)}function w(P,B,D){l.reset({x:P,z:B,yaw:D}),g=s.containment.project(P,B).t,_=xn(r,g,o()),h=l.telemetry(),v={x:P,y:p(g),z:B,yaw:D},T={...v},R(T)}function L(){w(u,f,d)}return L(),{vehicle:l,mesh:c,get surface(){return _},get progress(){return g},telemetry(){return h},setInput(P){x={...P}},position(){return{x:T.x,z:T.z}},speedKmh(){return h.speedKmh},place(P,B,D=0){w(P,B,D)},reset:L,update(P){if(S)return;v={...T};const B=l.getState(),D=s.containment.project(B.x,B.z);_=xn(r,D.t,o());const F=e.input?e.input():x;l.step(F,P,_),s.containment.apply(l);const H=l.getState();g=s.containment.project(H.x,H.z).t,T={x:H.x,y:p(g),z:H.z,yaw:H.yaw},h=l.telemetry(),R(T)},interpolate(P){if(S)return;const B=$e(P,0,1),D={x:tr(v.x,T.x,B),y:tr(v.y,T.y,B),z:tr(v.z,T.z,B),yaw:tr(v.yaw,T.yaw,B)};R(D)},dispose(){S||(S=!0,t.remove(c),Yy(c))}}}const Zy=6,Jy="finish";function Qy(n,e={}){const{traceEvery:t,checkpoints:i,...s}=e,r=t&&t>0?Math.floor(t):Zy,a=(i??n.checkpoints.map(x=>({id:x.id,t:x.t}))).slice().sort((x,_)=>x.t-_.t),o=[],l=[],c=[],u=By(n,{...s,sampleEvery:1,onStep:x=>{for(let _=0;_<x.cars.length;_+=1){c[_]===void 0&&(c[_]=0);const g=x.cars[_];for(;c[_]<a.length&&g.progress>=a[c[_]].t;){const h=a[c[_]];l.push({carIndex:_,checkpointId:h.id,progressT:h.t,time:x.time}),c[_]=c[_]+1}}x.step%r===0&&o.push({step:x.step,time:x.time,cars:x.cars.map(_=>({..._}))})}}),f=[],d={};for(const x of u.cars)d[x.id]=[];for(const x of l){const _=u.cars[x.carIndex];if(!_)continue;const g={carId:_.id,checkpointId:x.checkpointId,progressT:x.progressT,time:x.time};f.push(g),d[_.id].push({checkpointId:g.checkpointId,time:g.time,progressT:g.progressT})}for(const x of u.cars){if(x.finishTime===null)continue;const _={carId:x.id,checkpointId:Jy,progressT:1,time:x.finishTime};f.push(_),d[x.id].push({checkpointId:_.checkpointId,time:_.time,progressT:_.progressT})}const p=Hy(u,o,f,{sampleEvery:r});return{result:u,trace:p,splitTable:d}}const Eo={tarmac:{tyresGain:.3,tyresPitch:1,timbre:.18},gravel:{tyresGain:.72,tyresPitch:.8,timbre:.78},mud:{tyresGain:.55,tyresPitch:.68,timbre:.92},ice:{tyresGain:.42,tyresPitch:1.18,timbre:.3}},ii={idleRate:.5,rpmSpan:2.6,baseGain:.9,baseLoad:.32,rpmWeight:.4},Zl={windRoll:.35},jy={gain:.8},qt={rpm01:0,load01:0,speed01:0,slip01:0,surface:"tarmac",impact01:0},Di={wind01:0,rain01:0},eb=200;function tb(n){return Number.isFinite(n)?n*3.6:0}function Jl(n){return Gt(n/eb)}function Gt(n){return!Number.isFinite(n)||n<=0?0:n>=1?1:n}function si(n,e){return Number.isFinite(n)?n:e}function nb(n){return Eo[n]??Eo.tarmac}function wo(n,e){const t=Gt(si(n?.rpm01??qt.rpm01,qt.rpm01)),i=Gt(si(n?.load01??qt.load01,qt.load01)),s=Gt(si(n?.speed01??qt.speed01,qt.speed01)),r=Gt(si(n?.slip01??qt.slip01,qt.slip01)),a=Gt(si(n?.impact01??qt.impact01,qt.impact01)),o=n?.surface??qt.surface,l=nb(o),c=Gt(si(e?.wind01??Di.wind01,Di.wind01)),u=Gt(si(e?.rain01??Di.rain01,Di.rain01)),f=ii.baseGain*(ii.baseLoad+(1-ii.baseLoad)*i)*(1-ii.rpmWeight+ii.rpmWeight*t),d=ii.idleRate+t*ii.rpmSpan,p=Gt(r*.85+s*.15),x=Gt(l.tyresGain*p),_=l.tyresPitch*(.92+.16*r),g=Gt(c*(Zl.windRoll+(1-Zl.windRoll)*s)),h=Gt(u);return{engine:{gain:Gt(f),pitch:d},tyres:{gain:x,pitch:_},ambience:{wind:g,rain:h},impacts:{gain:Gt(a*jy.gain),pitch:1},surface:l===Eo[o]?o:"tarmac"}}function ib(){return wo(qt,Di)}class sb{smoothing;live;initialised=!1;constructor(e={}){this.smoothing=Number.isFinite(e.smoothing)&&e.smoothing>=0?e.smoothing:12,this.live=ib()}target(e,t){return wo(e,t)}get current(){return this.live}step(e,t,i){const s=wo(e,t),r=this.initialised?1-Math.exp(-this.smoothing*Math.max(0,i)):1;return this.live.engine.gain+=(s.engine.gain-this.live.engine.gain)*r,this.live.engine.pitch+=(s.engine.pitch-this.live.engine.pitch)*r,this.live.tyres.gain+=(s.tyres.gain-this.live.tyres.gain)*r,this.live.tyres.pitch+=(s.tyres.pitch-this.live.tyres.pitch)*r,this.live.ambience.wind+=(s.ambience.wind-this.live.ambience.wind)*r,this.live.ambience.rain+=(s.ambience.rain-this.live.ambience.rain)*r,this.live.impacts.gain+=(s.impacts.gain-this.live.impacts.gain)*r,this.live.impacts.pitch=s.impacts.pitch,this.live.surface=s.surface,this.initialised=!0,this.live}reset(e=qt,t=Di){return this.initialised=!1,this.step(e,t,0)}}const Ri={refDistance:8,maxDistance:220,rolloff:1.4};function $n(n,e){return Number.isFinite(n)?n:e}function rb(n,e,t){return!Number.isFinite(n)||n<=e?e:n>=t?t:n}function ab(n,e={}){const t=$n(e.refDistance??Ri.refDistance,Ri.refDistance),i=$n(e.maxDistance??Ri.maxDistance,Ri.maxDistance),s=$n(e.rolloff??Ri.rolloff,Ri.rolloff),r=$n(n,0);if(r<=t||i<=t)return 1;if(r>=i)return 0;const a=t/(t+s*(r-t)),o=1-(r-t)/(i-t);return rb(a*o,0,1)}function ob(n,e){return Math.atan2(e.x-n.x,e.z-n.z)}function Ql(n,e,t){const i=e??n,s=e?ob(e,n):0;return{x:$n(i.x,0),y:$n(i.y??0,0),z:$n(i.z,0),yaw:$n(s,0)}}const Tr={muted:!1,volume:.8},cb="apex.audio.settings";function lb(n,e){return Number.isFinite(n)?n<=0?0:n>=1?1:n:e}function Nd(n){return{muted:n?.muted===!0,volume:lb(n?.volume??Tr.volume,Tr.volume)}}function ub(n){let e=null;return{read:()=>e?{...e}:null,write:t=>{e={muted:t.muted,volume:t.volume}}}}function db(n,e=cb){return{read(){try{const t=n.getItem(e);if(t===null||t==="")return null;const i=JSON.parse(t);return typeof i!="object"||i===null?null:i}catch{return null}},write(t){try{n.setItem(e,JSON.stringify({muted:t.muted,volume:t.volume}))}catch{}}}}function hb(n){if(!n)return{...Tr};try{return Nd(n.read())}catch{return{...Tr}}}function Ud(n,e){const t=Nd(e);try{n?.write(t)}catch{}return t}function fb(n,e,t){return Ud(n,{...e,muted:t})}function pb(n,e,t){return Ud(n,{...e,volume:t})}const mb=5,gb=4,xb=.6;function jl(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():0}function Dt(n,e){!n||!Number.isFinite(e)||(n.value=e)}function eu(){const n={available:!1,unlocked:!1,buses:0,activeVoices:0,updates:0,updateCostMs:0};return{available:!1,unlocked:!1,unlock(){},setAssets(){},decode:()=>Promise.resolve(null),setSettings(){},setOpponents(){},update(){},stats:()=>({...n}),dispose(){}}}function Ci(n,e,t){if(!e||typeof n.createBufferSource!="function")return null;let i;try{i=n.createBufferSource()}catch{return null}i.buffer=e,i.loop=!0,Dt(i.playbackRate,1),i.connect(t);try{i.start(0)}catch{return null}return i}function _b(n,e={}){const t=n?.AudioContext??n?.webkitAudioContext;if(typeof t!="function")return eu();let i;try{i=new t}catch{return eu()}const s={...e.assets??{}},r=Math.max(0,Math.floor(Number.isFinite(e.maxOpponents)?e.maxOpponents:gb)),a=Number.isFinite(e.opponentVolume)?e.opponentVolume:xb,o=i.createGain();o.connect(i.destination);const l=i.createGain(),c=i.createGain(),u=i.createGain(),f=i.createGain(),d=i.createGain();for(const y of[l,c,u,f,d])y.connect(o),y.gain.value=0;o.gain.value=0;const p=[];if(typeof i.createPanner=="function")for(let y=0;y<r;y+=1){const m=i.createPanner();m.panningModel="HRTF",m.distanceModel="inverse",m.refDistance=10,m.maxDistance=220,m.rolloffFactor=0;const M=i.createGain();M.gain.value=0,m.connect(M),M.connect(o),p.push({panner:m,gain:M,source:null,x:0,y:0,z:0,positioned:!1})}let x=!1,_=!1,g=0,h=0;const v={engine:null,tyres:null,wind:null,rain:null,impact:null};function T(y){const m=i.listener;if(!m)return;const M=Math.sin(y.yaw),R=Math.cos(y.yaw);typeof m.setPosition=="function"?m.setPosition(y.x,y.y,y.z):(Dt(m.positionX,y.x),Dt(m.positionY,y.y),Dt(m.positionZ,y.z)),typeof m.setOrientation=="function"&&m.setOrientation(M,0,R,0,1,0)}function S(y){return y.positioned?{x:y.x,y:y.y,z:y.z}:null}function A(){v.engine||(v.engine=Ci(i,s.engine,l)),v.tyres||(v.tyres=Ci(i,s.tyres,c)),v.wind||(v.wind=Ci(i,s.wind,u)),v.rain||(v.rain=Ci(i,s.rain,f)),v.impact||(v.impact=Ci(i,s.impact,d));for(const y of p)y.source||(y.source=Ci(i,s.opponent??s.engine,y.panner))}return{available:!0,get unlocked(){return x},unlock(){if(!(_||x)){try{i.resume?.()}catch{}A(),x=!0}},setAssets(y){_||(Object.assign(s,y),x&&A())},decode(y){if(_||typeof i.decodeAudioData!="function")return Promise.resolve(null);try{return Promise.resolve(i.decodeAudioData(y)).catch(()=>null)}catch{return Promise.resolve(null)}},setSettings(y){Dt(o.gain,y.muted?0:y.volume)},setOpponents(y){for(let m=0;m<p.length;m+=1){const M=p[m],R=y[m];if(!R){M.positioned=!1,tu(M);continue}M.x=Number.isFinite(R.x)?R.x:0;const w=R.y??0;M.y=Number.isFinite(w)?w:0,M.z=Number.isFinite(R.z)?R.z:0,M.positioned=!0,typeof M.panner.setPosition=="function"?M.panner.setPosition(M.x,M.y,M.z):(Dt(M.panner.positionX,M.x),Dt(M.panner.positionY,M.y),Dt(M.panner.positionZ,M.z))}if(y.length===0)for(const m of p)m.positioned=!1},update(y,m){if(_||!x)return;const M=jl();Dt(l.gain,y.engine.gain),Dt(c.gain,y.tyres.gain),Dt(u.gain,y.ambience.wind),Dt(f.gain,y.ambience.rain),Dt(d.gain,y.impacts.gain),Dt(v.engine?.playbackRate,y.engine.pitch),Dt(v.tyres?.playbackRate,y.tyres.pitch),T(m);const R=(y.engine.gain+y.tyres.gain)*.5;for(const w of p){const L=S(w);if(!L||!w.source){tu(w);continue}const P=Math.hypot(L.x-m.x,L.z-m.z);Dt(w.gain.gain,ab(P)*a*R)}g+=1,h=Math.max(0,jl()-M)},stats(){let y=0;for(const m of[v.engine,v.tyres,v.wind,v.rain,v.impact])m&&(y+=1);for(const m of p)m.source&&m.positioned&&(y+=1);return{available:!0,unlocked:x,buses:mb,activeVoices:y,updates:g,updateCostMs:h}},dispose(){if(_)return;_=!0;const y=[v.engine,v.tyres,v.wind,v.rain,v.impact,...p.map(m=>m.source)];for(const m of y)try{m?.stop(),m?.disconnect()}catch{}try{i.close?.()}catch{}x=!1}}}function tu(n){Dt(n.gain.gain,0)}const vb={engine:"engine",tyres:"tyres",tyre:"tyres",tires:"tyres",tire:"tyres",wind:"wind",rain:"rain",impact:"impact",opponent:"opponent"};function Sb(n){const e=[];for(const t of n.assets??[]){if(t.kind!=="audio")continue;const i=vb[t.logicalName.toLowerCase()];i&&e.push({bus:i,logicalName:t.logicalName,url:t.url})}return e}function Fd(n,e){if(/^[a-z][a-z0-9+.-]*:\/\//i.test(n))return n;const t=n.replace(/^\/+/,"");try{return new URL(t,e).href}catch{return n}}async function Mb(n){const e=await fetch(n);if(!e.ok)throw new Error(`audio asset ${n}: HTTP ${e.status}`);return e.arrayBuffer()}async function yb(n,e,t={}){const i=t.fetcher??Mb,s=t.base??(typeof document<"u"?document.baseURI:"http://localhost/"),r={};return await Promise.all(Sb(n).map(async a=>{try{const o=await i(Fd(a.url,s)),l=await e(o);l&&(r[a.bus]=l)}catch{}})),r}const bb=.15;function Od(n){return Number.isFinite(n)?Math.min(1,Math.max(0,n)):0}function Eb(n,e){if(!Number.isFinite(n))return 0;const t=Math.min(.95,Math.max(0,e)),i=Math.abs(n);if(i<=t)return 0;const s=(i-t)/(1-t);return Math.sign(n)*Od(s)}function wb(n){return!n||!n.connected?null:{connected:!0,buttons:n.buttons,axes:n.axes}}function Tb(n){return typeof n=="function"?n():n}function Ab(n,e=fi,t={}){const i=vd();if(!n||!n.connected)return i;const s=t.deadzone??bb,r=Tb(e);for(const a of Object.keys(r))for(const o of r[a])if(o.device==="gamepad")if(o.kind==="axis"){const l=Number(o.code);if(!Number.isInteger(l))continue;const c=Eb(n.axes[l]??0,s);a==="steerLeft"?i.steerLeft=Math.max(i.steerLeft,Math.max(0,-c)):a==="steerRight"?i.steerRight=Math.max(i.steerRight,Math.max(0,c)):i[a]=Math.max(i[a],Math.max(0,c))}else{const l=Number(o.code);if(!Number.isInteger(l))continue;const c=n.buttons[l];if(!c)continue;const u=c.pressed?1:Od(c.value);i[a]=Math.max(i[a],u)}return i}function Rb(n){if(!n)return null;for(const e of n){const t=wb(e);if(t)return t}return null}const Cb={steer:0,throttle:0,brake:0,handbrake:!1};function nu(n){return Number.isFinite(n)?Math.min(1,Math.max(0,n)):0}function Lb(n,e){return!Number.isFinite(n)||!Number.isFinite(e)||e<=0?0:Math.min(1,Math.max(-1,n/e))}function Pb(n){return{throttle:nu(n.throttle),brake:nu(n.brake),steer:Math.min(1,Math.max(-1,Number.isFinite(n.steer)?n.steer:0)),handbrake:!!n.handbrake}}function _a(n){return n.throttle===0&&n.brake===0&&n.steer===0&&!n.handbrake}function Db(n){let e=0,t=0,i=!1,s=0;for(const r of n)e=Math.max(e,r.throttle),t=Math.max(t,r.brake),i=i||r.handbrake,Math.abs(r.steer)>Math.abs(s)&&(s=r.steer);return{throttle:e,brake:t,steer:s,handbrake:i}}function Ib(){if(typeof navigator>"u"||typeof navigator.getGamepads!="function")return null;try{return Rb(navigator.getGamepads())}catch{return null}}function Nb(n={}){let e=_o(n.bindings??fi);const t=n.deadzone??void 0;let i=null;if(n.keyboardTarget!==null){const o=n.keyboardTarget??(typeof window<"u"?window:null);o&&(i=Ed(o,()=>e))}const s=n.gamepadState??Ib,r=n.touch??null;let a="none";return{get activeDevice(){return a},getBindings:()=>e,setBindings:o=>{e=_o(o)},read:()=>{const o=i?i.read():wr,l=Sd(Ab(s(),e,t===void 0?{}:{deadzone:t})),c=r?r.read():wr,u=!_a(o),f=!_a(l);return!_a(c)?a="touch":f?a="gamepad":u&&(a="keyboard"),Db([o,l,c])},dispose:()=>{i?.dispose(),i=null,r?.dispose()}}}const nr="#0c1016",To={default:{id:"default",label:"Default",colors:{fg:"#eaf2ff",muted:"#a9bdd6",accent:"#7fd0ff",good:"#6ee7a0",bad:"#ff8f6b",panelBg:nr}},deuteranopia:{id:"deuteranopia",label:"Deuteranopia (red–green)",colors:{fg:"#eef4ff",muted:"#bcc9dd",accent:"#d9e6ff",good:"#56b4ff",bad:"#ffc046",panelBg:nr}},protanopia:{id:"protanopia",label:"Protanopia (red–green)",colors:{fg:"#eef4ff",muted:"#bcc9dd",accent:"#d9e6ff",good:"#3ec9f0",bad:"#ffc046",panelBg:nr}},tritanopia:{id:"tritanopia",label:"Tritanopia (blue–yellow)",colors:{fg:"#f3f6ff",muted:"#c2ccdd",accent:"#ffd6e7",good:"#4fd67f",bad:"#ff7ab0",panelBg:nr}}};function Ub(n){const e=(To[n]??To.default).colors;return{"--apex-fg":e.fg,"--apex-muted":e.muted,"--apex-accent":e.accent,"--apex-good":e.good,"--apex-bad":e.bad}}function Fb(n){try{return n()?.matches??!1}catch{return!1}}function Ob(n,e){const{reducedMotion:t,colorBlindMode:i,textScale:s}=n.accessibility;return{dataset:{motion:Rd(t,e),palette:i,textScale:s.toFixed(2)},cssVars:{"--apex-text-scale":String(s),...Ub(i)}}}function Bb(n,e){for(const[t,i]of Object.entries(e.dataset))n.dataset[t]=i;for(const[t,i]of Object.entries(e.cssVars))n.style.setProperty(t,i)}function iu(n,e,t){Bb(n.documentElement,Ob(e,t))}const zb=`
.apex-motion-blur {
  position: fixed; inset: 0; z-index: 15; pointer-events: none;
  backdrop-filter: blur(var(--apex-motion-blur, 0px));
  -webkit-backdrop-filter: blur(var(--apex-motion-blur, 0px));
  -webkit-mask-image: radial-gradient(ellipse at center, transparent 45%, #000 100%);
  mask-image: radial-gradient(ellipse at center, transparent 45%, #000 100%);
}
html[data-motion="reduced"] .apex-motion-blur { display: none; }
`;function kb(n,e=document){const t=e.createElement("style");t.textContent=zb;const i=e.createElement("div");return i.className="apex-motion-blur",i.setAttribute("aria-hidden","true"),n.append(t,i),{element:i,setStrength(s){const r=Number.isFinite(s)?Math.min(8,Math.max(0,s)):0;i.style.setProperty("--apex-motion-blur",`${r.toFixed(2)}px`)},dispose(){t.remove(),i.remove()}}}const Gb=`
.apex-touch { position: fixed; inset: 0; z-index: 20; pointer-events: none; touch-action: none; }
.apex-touch[hidden] { display: none; }
.apex-touch__steer {
  position: absolute; left: max(12px, 4vw); bottom: max(12px, 5vh);
  width: clamp(96px, 26vw, 168px); height: clamp(96px, 26vw, 168px);
  border-radius: 50%; pointer-events: auto; touch-action: none;
  background: radial-gradient(circle at 50% 50%, rgba(127,208,255,.18), rgba(9,13,20,.6));
  border: 1px solid rgba(150,196,255,.4);
}
.apex-touch__knob {
  position: absolute; left: 50%; top: 50%; width: 44%; height: 44%;
  transform: translate(-50%, -50%); border-radius: 50%;
  background: rgba(127,208,255,.55); border: 1px solid rgba(231,238,247,.6);
}
.apex-touch__btns {
  position: absolute; right: max(12px, 4vw); bottom: max(12px, 5vh);
  display: flex; flex-direction: column; gap: 10px; align-items: flex-end; pointer-events: auto;
}
.apex-touch__btn {
  pointer-events: auto; touch-action: none; font: 700 15px/1 system-ui, sans-serif;
  color: #06121f; background: var(--apex-accent, #7fd0ff); border: 0; border-radius: 14px;
  padding: 16px 18px; min-width: 84px;
}
.apex-touch__btn--brake { background: var(--apex-bad, #ff9f7b); }
.apex-touch__btn--handbrake { background: var(--apex-good, #6ee7a0); }
.apex-touch__btn:active { filter: brightness(1.25); }
`;function Hb(n,e=document){const t=e.createElement("style");t.textContent=Gb;const i=e.createElement("div");i.className="apex-touch",i.setAttribute("role","group"),i.setAttribute("aria-label","Touch driving controls");const s=e.createElement("div");s.className="apex-touch__steer",s.setAttribute("role","slider"),s.setAttribute("aria-label","Steering"),s.setAttribute("aria-valuemin","-1"),s.setAttribute("aria-valuemax","1"),s.setAttribute("aria-valuenow","0");const r=e.createElement("div");r.className="apex-touch__knob",s.append(r);const a={...Cb};let o=null;const l=()=>{s.setAttribute("aria-valuenow",a.steer.toFixed(2)),r.style.transform=`translate(calc(-50% + ${a.steer*30}%), -50%)`},c=_=>{const g=s.getBoundingClientRect(),h=g.width/2||1;a.steer=Lb(_.clientX-(g.left+g.width/2),h),l()},u=_=>{o=_.pointerId,s.setPointerCapture?.(_.pointerId),c(_),_.preventDefault()},f=_=>{o===_.pointerId&&c(_)},d=_=>{o===_.pointerId&&(o=null,a.steer=0,l())};s.addEventListener("pointerdown",u),s.addEventListener("pointermove",f),s.addEventListener("pointerup",d),s.addEventListener("pointercancel",d),s.addEventListener("lostpointercapture",d);const p=e.createElement("div");p.className="apex-touch__btns";const x=(_,g,h)=>{const v=e.createElement("button");v.type="button",v.className=`apex-touch__btn ${g}`,v.textContent=_;const T=A=>{v.setPointerCapture?.(A.pointerId),h(!0),A.preventDefault()},S=()=>h(!1);return v.addEventListener("pointerdown",T),v.addEventListener("pointerup",S),v.addEventListener("pointercancel",S),v.addEventListener("pointerleave",S),v.addEventListener("lostpointercapture",S),v};return p.append(x("Throttle","apex-touch__btn--throttle",_=>{a.throttle=_?1:0}),x("Brake","apex-touch__btn--brake",_=>{a.brake=_?1:0}),x("Handbrake","apex-touch__btn--handbrake",_=>{a.handbrake=_})),i.append(t,s,p),i.hidden=!0,n.append(i),l(),{element:i,setVisible(_){i.hidden=!_},read:()=>Pb(a),dispose(){a.steer=0,a.throttle=0,a.brake=0,a.handbrake=!1,i.remove()}}}const Vb=`
.apex-settings-root {
  position: fixed; left: 50%; transform: translateX(-50%);
  top: max(8px, env(safe-area-inset-top, 8px)); z-index: 30;
  font: clamp(12px, 0.7rem + 0.3vw, 16px)/1.5 system-ui, -apple-system, sans-serif;
  color: var(--apex-fg, #eaf2ff);
}
.apex-settings__toggle {
  pointer-events: auto; cursor: pointer; font: inherit; font-weight: 700;
  color: #06121f; background: var(--apex-accent, #7fd0ff); border: 0; border-radius: 8px;
  padding: 8px 14px; min-height: 40px;
}
.apex-settings__toggle:focus-visible { outline: 3px solid var(--apex-good, #6ee7a0); outline-offset: 2px; }
.apex-settings {
  pointer-events: auto; margin-top: 8px; width: min(92vw, 460px); max-height: 78vh; overflow: auto;
  background: rgba(9, 13, 20, .95); border: 1px solid rgba(150, 196, 255, .4);
  border-radius: 12px; padding: 14px 16px;
  font-size: calc(1em * var(--apex-text-scale, 1));
}
.apex-settings[hidden] { display: none; }
.apex-settings h2 { margin: 0 0 8px; font-size: 1.2em; }
.apex-settings label { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin: 8px 0; }
.apex-settings select, .apex-settings input[type="range"] { font: inherit; max-width: 60%; }
.apex-settings :focus-visible { outline: 3px solid var(--apex-good, #6ee7a0); outline-offset: 2px; }
.apex-settings fieldset { border: 1px solid rgba(150, 196, 255, .25); border-radius: 8px; margin: 12px 0 0; padding: 8px 10px; }
.apex-settings legend { padding: 0 6px; color: var(--apex-muted, #a9bdd6); }
.apex-bind-row { display: flex; align-items: center; gap: 8px; margin: 6px 0; flex-wrap: wrap; }
.apex-bind-row__name { flex: 0 0 42%; }
.apex-bind {
  font: inherit; cursor: pointer; color: var(--apex-fg, #eaf2ff);
  background: #161b24; border: 1px solid rgba(150,196,255,.35); border-radius: 6px; padding: 4px 10px;
}
.apex-bind.is-capturing { border-color: var(--apex-good, #6ee7a0); }
.apex-bind--pad { opacity: .75; cursor: default; }
.apex-settings__conflict { margin: 8px 0 0; color: var(--apex-bad, #ff9f7b); min-height: 1.4em; }
.apex-settings__actions { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap; }
.apex-settings__actions button { font: inherit; cursor: pointer; padding: 8px 12px; min-height: 40px; border-radius: 8px; border: 1px solid rgba(150,196,255,.4); background: transparent; color: #cfe4ff; }
.apex-sr-only {
  position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden;
  clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; border: 0;
}
`;function mt(n,e,t,i){const s=n.createElement(e);return t&&(s.className=t),i!==void 0&&(s.textContent=i),s}function su(n,e,t){return e.map(i=>{const s=n.createElement("option");return s.value=i,s.textContent=t(i),s})}function Wb(n,e){const t=e.doc??n.ownerDocument??document;let i=e.settings,s=null,r="";const a=t.createElement("style");a.textContent=Vb;const o=mt(t,"div","apex-settings-root"),l="apex-settings-panel",c=mt(t,"button","apex-settings__toggle","Settings");c.type="button",c.setAttribute("aria-expanded","false"),c.setAttribute("aria-controls",l);const u=mt(t,"section","apex-settings");u.id=l,u.setAttribute("role","region"),u.setAttribute("aria-label","Settings"),u.hidden=!0;const f=mt(t,"h2",void 0,"Settings"),d=mt(t,"label");d.append(mt(t,"span",void 0,"Reduced motion"));const p=t.createElement("select");p.append(...su(t,Yo,N=>N==="auto"?"System default":N==="on"?"On":"Off")),d.append(p);const x=mt(t,"label");x.append(mt(t,"span",void 0,"Colour vision"));const _=t.createElement("select");_.append(...su(t,Td,N=>To[N].label)),x.append(_);const g=mt(t,"label"),h=mt(t,"span",void 0,"Text size"),v=t.createElement("input");v.type="range",v.min=String(vo*100),v.max=String(So*100),v.step="10";const T=mt(t,"output",void 0,"100%");g.append(h,v,T);const S=mt(t,"fieldset");S.append(mt(t,"legend",void 0,"Controls"));const A=mt(t,"div"),y=mt(t,"p","apex-settings__conflict");y.setAttribute("role","status"),y.setAttribute("aria-live","polite"),S.append(A,y);const m=mt(t,"div","apex-settings__actions"),M=mt(t,"button",void 0,"Reset controls");M.type="button";const R=mt(t,"button",void 0,"Close");R.type="button",m.append(M,R);const w=mt(t,"p","apex-sr-only","Tab moves through settings in order. Activate a control's key button, then press the key to bind it. Escape closes the panel.");u.append(f,d,x,g,S,m,w),o.append(a,c,u),n.append(o);const L=N=>{i=N,e.onChange(N),D()},P=()=>{A.replaceChildren();for(const N of Ss){const q=mt(t,"div","apex-bind-row");q.append(mt(t,"span","apex-bind-row__name",ji[N]));for(const j of i.input.bindings[N])if(j.device==="keyboard"){const ce=mt(t,"button","apex-bind",ts(j));ce.type="button",ce.setAttribute("aria-label",`Rebind ${ji[N]} (currently ${ts(j)})`),ce.addEventListener("click",()=>k(N,ce)),q.append(ce)}else{const ce=mt(t,"span","apex-bind apex-bind--pad",ts(j));ce.setAttribute("aria-hidden","true"),q.append(ce)}A.append(q)}},B=()=>{const N=NM(i.input.bindings);if(N.length>0){y.setAttribute("data-conflicts",String(N.length)),y.textContent=N.map(q=>`${ts(q.binding)} is bound to ${q.actions.map(j=>ji[j]).join(" and ")}.`).join(" ");return}if(r){y.setAttribute("data-conflicts","1"),y.textContent=r;return}y.textContent="",y.setAttribute("data-conflicts","0")},D=()=>{p.value=i.accessibility.reducedMotion,_.value=i.accessibility.colorBlindMode,v.value=String(Math.round(i.accessibility.textScale*100)),T.textContent=`${Math.round(i.accessibility.textScale*100)}%`,P(),B()},F=()=>{s&&(t.removeEventListener("keydown",H,!0),s.button.classList.remove("is-capturing"),s=null,P())};function H(N){if(!s)return;N.preventDefault(),N.stopPropagation();const{action:q}=s;if(F(),N.key==="Escape")return;const j={device:"keyboard",kind:"button",code:N.code},ce=UM(i.input.bindings,j,q);r=ce.length>0?`Conflict resolved: ${ts(j)} was reassigned to ${ji[q]} from ${ce.map(K=>ji[K]).join(", ")}.`:"";const Ee=FM(i.input.bindings,q,j);L({...i,input:{...i.input,bindings:Ee}})}const k=(N,q)=>{F(),s={action:N,button:q},q.textContent="Press a key…",q.classList.add("is-capturing"),t.addEventListener("keydown",H,!0)},Y=N=>{u.hidden=!N,c.setAttribute("aria-expanded",N?"true":"false"),N?p.focus():(F(),c.focus())};return c.addEventListener("click",()=>Y(u.hidden)),R.addEventListener("click",()=>Y(!1)),u.addEventListener("keydown",N=>{N.key==="Escape"&&!s&&Y(!1)}),p.addEventListener("change",()=>L({...i,accessibility:{...i.accessibility,reducedMotion:p.value}})),_.addEventListener("change",()=>L({...i,accessibility:{...i.accessibility,colorBlindMode:_.value}})),v.addEventListener("input",()=>L({...i,accessibility:{...i.accessibility,textScale:Math.min(So,Math.max(vo,Number(v.value)/100))}})),M.addEventListener("click",()=>{r="",L({...i,input:{...i.input,bindings:bd()}})}),D(),{element:o,update(N){i=N,D()},dispose(){F(),o.remove()}}}const Xb=`
.apex-frame-budget {
  position: fixed; top: max(8px, env(safe-area-inset-top)); left: max(8px, env(safe-area-inset-left));
  z-index: 30; pointer-events: none; padding: 6px 10px; border-radius: 8px;
  background: rgba(9, 13, 20, .82); border: 1px solid rgba(150, 196, 255, .3);
  color: #eaf2ff; font: 12px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace;
  white-space: nowrap; max-width: calc(100vw - 16px); overflow: hidden; text-overflow: ellipsis;
}
.apex-frame-budget[hidden] { display: none !important; }
.apex-frame-budget[data-frame-budget="over"] { border-color: #ff9b6b; }
`;function $b(n,e,t){const i=n.p50>0?1e3/n.p50:0,s=n.ok?"within":"OVER",r=[`frame budget ${n.budgetMs.toFixed(1)} ms`,`${i.toFixed(0)} fps`,`p50 ${n.p50.toFixed(1)} ms`,`p95 ${n.p95.toFixed(1)} ms`,`${n.overBudget}/${n.samples} over`,`${n.spikes}/${n.samples} spikes (${(n.spikeRatio*100).toFixed(1)}%)`,`${s} · ${e}`];return t&&r.push(`calls ${t.drawCalls} · tris ${t.triangles} · geo ${t.geometries} · tex ${t.textures}`),r.join(" · ")}function qb(n,e,t){return{"data-frame-budget":n.ok?"ok":"over","data-preset":e,"data-p50-ms":n.p50.toFixed(2),"data-p95-ms":n.p95.toFixed(2),"data-max-ms":n.max.toFixed(2),"data-budget-ms":n.budgetMs.toFixed(2),"data-over-budget":String(n.overBudget),"data-spikes":String(n.spikes),"data-spike-ratio":n.spikeRatio.toFixed(4),"data-spike-budget":Px(n)?"ok":"over","data-samples":String(n.samples),"data-draw-calls":String(t?.drawCalls??0),"data-triangles":String(t?.triangles??0),"data-memory-geometries":String(t?.geometries??0),"data-memory-textures":String(t?.textures??0)}}function Yb(n,e,t,i,s){const r=$b(t,i,s);n.textContent!==r&&(n.textContent=r);for(const[a,o]of Object.entries(qb(t,i,s)))e.setAttribute(a,o)}function va(n,e,t){const i=n.createElement(e);return t&&(i.className=t),i}function Kb(n,e){const t=va(e,"style");t.textContent=Xb;const i=va(e,"div","apex-frame-budget");i.setAttribute("data-testid","apex-frame-budget"),i.setAttribute("aria-hidden","true"),i.hidden=!0;const s=va(e,"span","apex-frame-budget__text");s.textContent="frame budget warming up…",i.append(t,s),n.append(i);let r=!1;return{element:i,get visible(){return r},update(a,o,l){Yb(s,i,a,o,l)},setVisible(a){r=a,i.hidden=!a},dispose(){i.remove(),r=!1}}}const Bd=document.getElementById("app");if(!(Bd instanceof HTMLCanvasElement))throw new Error('Apex Rally boot failed: <canvas id="app"> not found.');const ir=Bd;function Zb(){const n=navigator;return{deviceMemory:n.deviceMemory,hardwareConcurrency:n.hardwareConcurrency}}function Jb(){try{return db(window.localStorage)}catch{return ub()}}function Qb(){try{const n=document.createElement("canvas"),e=id(n),t=cl(e);return e?.getExtension("WEBGL_lose_context")?.loseContext(),t}catch{return cl(null)}}function jb(){return new URLSearchParams(location.search).get("forceUnsupported")==="1"?vx():Mx(Qb(),Zb())}function ru(n){document.body.setAttribute("data-support","unsupported");const e=document.getElementById("support")??document.body;HM(e,n),window.apexStage={support:n}}function e1(){try{return window.localStorage}catch{return null}}function t1(n){const e=yx(n);document.body.setAttribute("data-support",n.level),ir.setAttribute("data-support",n.level),document.body.setAttribute("data-quality",e.id),ir.setAttribute("data-quality",e.id);const t=ny(e1());let i=t.load();const r=Fb(()=>typeof window.matchMedia=="function"?window.matchMedia("(prefers-reduced-motion: reduce)"):null),a=$=>{i=$,t.save($),iu(document,$,r),c.setBindings($.input.bindings)},l="ontouchstart"in window||(navigator.maxTouchPoints??0)>0?Hb(document.body,document):null;l?.setVisible(!0);const c=Nb({bindings:i.input.bindings,deadzone:i.input.deadzone,touch:l});iu(document,i,r);const u=new Kv,f=new URLSearchParams(window.location.search),d=f.get("race"),p=d&&u.has(d)?d:null,x=new URLSearchParams(window.location.search).get("difficulty"),_=Ld(x),g=uy(Rd(i.accessibility.reducedMotion,r)),h=f.get("time"),v=h==="midday"||h==="dusk"?h:h!==null&&h.trim()!==""&&Number.isFinite(Number(h))?Number(h):void 0,T=f.get("weather"),S=uo(T)?T:void 0,A=p?f.get("ghost"):null;let y;if(A&&A!=="0"){const $=Number.parseInt(A,10),W=Number.isFinite($)?$:7;y=Qy(u.load(p),{seed:W}).trace}const m=p?Xy(u.load(p),{motion:g,ghost:y,tier:_,timeOfDay:v,weather:S}):null,M=m?u.load(m.circuitId):null,R=m?kb(document.body,document):null,w=m?null:DS(u,void 0,{player:$=>Ky($,{input:()=>c.read()})});w&&(v!==void 0&&w.sky.setTimeOfDay(v),S&&w.sky.setWeather(S));const L=m??w,P=u.list(),B=P.map($=>$.id),D=$=>PS(u.load($),P.find(W=>W.id===$)?.lengthM),F=()=>w?.player??null,H=MM(()=>w?.player??null),k=($,W,Q=0)=>{F()?.place($,W,Q)},Y=$=>{$.player?.reset()};w&&Y(w);let N=null;m||(N=TM({telemetry:H,stage:D(w.current.id),minimap:w.world.minimap,gates:js(w.world.gates),carPosition:()=>F()?.position()??null,stageSelect:!1,onNextStage:()=>{if(!w||!N)return;const $=YM(B,w.current.id);w.load($),Y(w),N.setGates(js(w.world.gates)),N.session.startWith(D($))}}));const q=$=>hi($.current.spline,$.current.road.sampleStep),j=$=>cM(q($),{checkpoints:$.current.checkpoints});let ce=w?q(w):null,Ee=w?new Il(j(w)):null;const K=fM(window);let ae=i.game.voice&&K.available;const pe=Jb();let he=hb(pe);const ne=_b(window,{maxOpponents:m?m.carCount:4});ne.setSettings(he);const ye=new sb,Xe={wind01:0,rain01:0},Me=()=>ne.unlock();window.addEventListener("pointerdown",Me,{once:!0}),window.addEventListener("keydown",Me,{once:!0});const ze={port:ne,controls:{get settings(){return he},setMuted($){return he=fb(pe,he,$),ne.setSettings(he),he},setVolume($){return he=pb(pe,he,$),ne.setSettings(he),he}},mixer:ye,env:Xe};(async()=>{try{const $=Fd("assets/manifest.json",document.baseURI),W=await fetch($);if(!W.ok)return;const Q=await W.json(),re=await yb(Q,I=>ne.decode(I),{base:document.baseURI});ne.setAssets(re)}catch{}})();const rt=($,W,Q=Math.min(1,$*.7))=>({rpm01:$,load01:Math.min(1,$*1.2),speed01:$,slip01:Q,surface:W,impact01:0}),Qe=$=>{if(!m)return;const W=m.snapshot(),Q=W.cars.find(se=>se.id===m.leaderId)??W.cars[0];if(!Q)return;const re=Jl(tb(Q.speed)),I=M?xn(M,Q.progress).id:"tarmac",ee=ye.step(rt(re,I),Xe,$),J=m.camera.position,ue=Ql({x:Q.x,z:Q.z},{x:J.x,y:J.y,z:J.z});ne.setOpponents(W.cars.filter(se=>se.id!==Q.id).map(se=>({id:se.id,x:se.x,z:se.z}))),ne.update(ee,ue)},ht=()=>{N?.hud.setVoice({available:K.available,enabled:ae,onToggle:$=>{ae=$,$||K.cancel()}})};N&&Ee&&(N.hud.setPaceNotes(()=>Ee.view()),ht());let He=null,Lt=null;const Se=$=>{a($),He?.setSettings($),Lt?.update($),ae=$.game.voice&&K.available,ht(),ae||K.cancel()};let et=w?.current.id??"";const ft=()=>{!N||!w||w.current.id!==et&&(et=w.current.id,ce=q(w),Ee=new Il(j(w)),N.hud.setMinimap(w.world.minimap),N.setGates(js(w.world.gates)),Y(w))};let gt=null,O=null,wt=null,it=!1,st=!1;function me($=!0){!it&&!st||(it=!1,st=!1,wt?.dispose(),wt=null,O?.dispose(),O=null,$&&Se({...i,game:{...i.game,tutorialSeen:!0}}),He&&(He.element.hidden=!1,He.showScreen("home")))}function xt(){m||!He||(gt=new ay,O=cy(document.body,()=>me()),wt=Ed(window),it=!0,st=!1,He.element.hidden=!0,O.update(gt),O.focus())}const Le=new Bx({budget:{targetMs:Tx,toleranceMs:1},initialPreset:e.id}),De=Kb(document.body,document);De.setVisible(f.get("perf")==="1"||f.get("perf")==="on"||f.get("debug")==="1");const C=()=>typeof performance<"u"?performance.now():Date.now();let b=C();const G=$=>{const W=C(),Q=$??W-b;b=W;const re=Le.push(Q);if(!re||(De.update(re.stats,re.preset,le()),!re.degraded))return;const I=yr[re.preset];te.renderer.setQuality?.(I),te.resize(),document.body.setAttribute("data-quality",I.id),ir.setAttribute("data-quality",I.id)},ie=$=>{$.code==="F3"&&($.preventDefault(),De.setVisible(!De.visible))};window.addEventListener("keydown",ie);const te=Hx(ir,{sceneHandle:L,renderer:{quality:e,maxPixelRatio:e.maxPixelRatio},onUpdate:N?$=>{if(N.update($),it&&gt&&wt&&O&&gt.observe(wt.read(),H.read().speedKmh)&&(O.update(gt),gt.complete&&!st&&(st=!0,window.setTimeout(()=>me(),1200))),Ee&&N.session.phase==="countdown"&&Ee.reset(),Ee&&ce&&H.position){const J=H.position();J&&Ee.setDistance(lM(ce,J.x,J.z))}const W=Jl(H.read().speedKmh),Q=H.surface?.().id??"tarmac",re=H.slip?.()??Math.min(1,W*.7),I=ye.step(rt(W,Q,re),Xe,$),ee=H.position?.()??null;ne.update(I,ee?Ql(ee):{x:0,y:0,z:0,yaw:0})}:m?$=>Qe($):void 0,onRender:m?()=>{R?.setStrength(m.cameraEffects().blur),G()}:N?()=>{if(ft(),N.render(),ae&&N.session.phase==="racing"){const $=Ee?.pollAnnouncement();$&&K.speak($.call)}G()}:()=>G()}),le=()=>{const $=te.renderer.info;return{drawCalls:$?.render.calls??0,triangles:$?.render.triangles??0,geometries:$?.memory.geometries??0,textures:$?.memory.textures??0}};if(te.start(),window.apexFrameBudget={monitor:Le,overlay:De,get stats(){return Le.stats},get counters(){return le()},setVisible:$=>De.setVisible($),sampleFrame:$=>G($)},Lt=Wb(document.body,{settings:i,onChange:Se}),m)window.apexRace={library:u,scene:m,app:te,audio:ze};else{const $=document.getElementById("menu")??document.body;He=sy($,P,i,{onStageSelected:W=>w.load(W),onRace:W=>{w.load(W),Y(w),N.setGates(js(w.world.gates)),N.session.startWith(D(W))},onSettingsChange:W=>Se(W),onTutorial:()=>xt()}),N.session.subscribe(W=>{!He||it||(N.hud.setKeyboardEnabled(W.phase!=="stage_select"),W.phase==="countdown"&&w?.player?.reset(),W.phase==="stage_select"?(He.reset(),He.element.hidden=!1):He.element.hidden=!0)}),N.session.startWith(D(w.current.id)),window.apexStage={library:u,scene:w,app:te,race:N,support:n,quality:e,input:c,get player(){return w?.player??null},pace:{get tracker(){return Ee},voice:K},menu:He,get settings(){return i},startTutorial:xt,get tutorial(){return gt},audio:ze,placeCar:k}}}const sr=jb();if(sr.level==="unsupported")ru(sr);else try{t1(sr)}catch(n){ru({...sr,level:"unsupported",reason:`Apex Rally failed to start: ${String(n)}`,missing:["WebGL2"]})}
//# sourceMappingURL=index-BhRVncSk.js.map
