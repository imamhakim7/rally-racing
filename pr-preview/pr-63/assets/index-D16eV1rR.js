(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))i(r);new MutationObserver(r=>{for(const s of r)if(s.type==="childList")for(const a of s.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function t(r){const s={};return r.integrity&&(s.integrity=r.integrity),r.referrerPolicy&&(s.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?s.credentials="include":r.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function i(r){if(r.ep)return;r.ep=!0;const s=t(r);fetch(r.href,s)}})();const Zu=1/60,Ju=.25,Qu=1e-9;function ju(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function eh(n){return requestAnimationFrame(n)}function th(n){cancelAnimationFrame(n)}class nh{fixedDelta;maxDelta;callbacks;now;requestFrame;cancelFrame;accumulator=0;_steps=0;_running=!1;_disposed=!1;lastTime=null;frameHandle=null;stepAbort=!1;inTick=!1;constructor(e,t={}){if(this.callbacks=e,this.fixedDelta=t.fixedDelta??Zu,this.maxDelta=t.maxDelta??Ju,!(this.fixedDelta>0))throw new Error("fixedDelta must be > 0");if(!(this.maxDelta>0))throw new Error("maxDelta must be > 0");this.now=t.now??ju,this.requestFrame=t.requestFrame??eh,this.cancelFrame=t.cancelFrame??th}get running(){return this._running}get steps(){return this._steps}get alpha(){return this.accumulator/this.fixedDelta}tick(e){if(this._disposed)return 0;const t=Number.isFinite(e)&&e>0?e:0,i=Math.min(t,this.maxDelta);this.accumulator+=i;let r=0;const s=Math.ceil(this.maxDelta/this.fixedDelta)+1;this.inTick=!0,this.stepAbort=!1;try{for(;this.accumulator>=this.fixedDelta-Qu&&r<s&&!this.stepAbort&&!this._disposed;)this.callbacks.update(this.fixedDelta),this.accumulator-=this.fixedDelta,r+=1}finally{this.inTick=!1,this.stepAbort=!1}return this.accumulator<0&&(this.accumulator=0),this._steps+=r,this._disposed||this.callbacks.render(this.alpha),r}start(){if(this._disposed||this._running)return;this._running=!0,this.lastTime=this.now();const e=t=>{if(!this._running||this._disposed)return;const i=this.lastTime??t;this.lastTime=t,this.tick((t-i)/1e3),this._running&&!this._disposed?this.frameHandle=this.requestFrame(e):this.frameHandle=null};this.frameHandle=this.requestFrame(e)}stop(){this._running&&(this._running=!1,this.inTick&&(this.stepAbort=!0),this.frameHandle!==null&&(this.cancelFrame(this.frameHandle),this.frameHandle=null),this.lastTime=null)}dispose(){this.stop(),this._disposed=!0,this.inTick&&(this.stepAbort=!0)}}class ih{renderer;sceneHandle;loop;resizeObserver=null;windowListener=null;disposed=!1;constructor(e){this.renderer=e.renderer,this.sceneHandle=e.sceneHandle,this.loop=new nh({update:t=>{this.sceneHandle.update(t),e.onUpdate?.(t)},render:t=>{this.sceneHandle.interpolate(t),this.renderer.render(this.sceneHandle.scene,this.sceneHandle.camera),e.onRender?.(t)}},{fixedDelta:e.fixedDelta,maxDelta:e.maxDelta,now:e.now,requestFrame:e.requestFrame,cancelFrame:e.cancelFrame})}get running(){return this.loop.running}get steps(){return this.loop.steps}get alpha(){return this.loop.alpha}tick(e){return this.disposed?0:this.loop.tick(e)}start(){if(this.disposed||this.loop.running)return;this.resize();const e=this.renderer.domElement;typeof ResizeObserver<"u"?(this.resizeObserver=new ResizeObserver(()=>this.resize()),this.resizeObserver.observe(e)):typeof window<"u"&&(this.windowListener=()=>this.resize(),window.addEventListener("resize",this.windowListener)),this.loop.start()}stop(){this.loop.stop()}resize(){if(this.disposed)return;const e=this.renderer.domElement,t=e.clientWidth||e.width||1,i=e.clientHeight||e.height||1;this.renderer.setSize(t,i),this.sceneHandle.resize(t,i)}dispose(){this.disposed||(this.disposed=!0,this.loop.dispose(),this.resizeObserver?.disconnect(),this.resizeObserver=null,this.windowListener&&typeof window<"u"&&(window.removeEventListener("resize",this.windowListener),this.windowListener=null),this.sceneHandle.dispose(),this.renderer.dispose())}}const Po="187",rh=0,lc=1,sh=2,ur=1,ud=2,cr=3,di=0,Wt=1,In=2,Fi=0,hr=1,dc=2,uc=3,hc=4,ah=5,Ii=100,oh=101,ch=102,lh=103,dh=104,uh=200,hh=201,fh=202,ph=203,hd=204,fd=205,mh=206,gh=207,xh=208,_h=209,vh=210,Sh=211,Mh=212,yh=213,bh=214,Ea=0,wa=1,Ta=2,pr=3,Aa=4,Ra=5,Ca=6,La=7,pd=0,Eh=1,wh=2,Fn=0,md=1,gd=2,xd=3,_d=4,vd=5,Sd=6,Md=7,yd=300,Bi=301,mr=302,Us=303,Fs=304,Pa=1e3,Nn=1001,Da=1002,Dt=1003,Th=1004,Cr=1005,Ht=1006,Os=1007,$n=1008,Kt=1009,bd=1010,Ed=1011,gr=1012,Do=1013,Mn=1014,cn=1015,yn=1016,Io=1017,No=1018,zi=1020,wd=35902,Td=35899,Ad=1021,Rd=1022,_n=1023,Kn=1026,qn=1027,Uo=1028,Fo=1029,ui=1030,Oo=1031,Bo=1033,ds=33776,us=33777,hs=33778,fs=33779,Ia=35840,Na=35841,Ua=35842,Fa=35843,Oa=36196,Ba=37492,za=37496,ka=37488,Ga=37489,vs=37490,Ha=37491,Va=37808,Wa=37809,Xa=37810,$a=37811,qa=37812,Ya=37813,Ka=37814,Za=37815,Ja=37816,Qa=37817,ja=37818,eo=37819,to=37820,no=37821,io=36492,ro=36494,so=36495,ao=36283,oo=36284,Ss=36285,co=36286,Ah=3200,lo=0,Rh=1,Xn="",Qt="srgb",Ms="srgb-linear",ys="linear",at="srgb",Bs=7680,Ch=519,Lh=512,Ph=513,Dh=514,Cd=515,Ih=516,Nh=517,Ld=518,Pd=519,Uh=35044,fc="300 es",ln=2e3,xr=2001;function Fh(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function bs(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Oh(){const n=bs("canvas");return n.style.display="block",n}const pc={};function mc(...n){const e="THREE."+n.shift();console.log(e,...n)}function Dd(n){const e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Be(...n){n=Dd(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function st(...n){n=Dd(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function ps(...n){const e=n.join(" ");e in pc||(pc[e]=!0,Be(...n))}function Bh(n,e,t){return new Promise(function(i,r){function s(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:r();break;case n.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:i()}}setTimeout(s,t)})}const zh={[Ea]:Ea,[Ta]:Ca,[Aa]:Aa,[pr]:Ra,[wa]:wa,[Ca]:Ta,[La]:La,[Ra]:pr};class fi{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){const i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){const i=this._listeners;if(i===void 0)return;const r=i[e];if(r!==void 0){const s=r.indexOf(t);s!==-1&&r.splice(s,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const i=t[e.type];if(i!==void 0){e.target=this;const r=i.slice(0);for(let s=0,a=r.length;s<a;s++)r[s].call(this,e);e.target=null}}}const Ft=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],zs=Math.PI/180,uo=180/Math.PI;function Mr(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Ft[n&255]+Ft[n>>8&255]+Ft[n>>16&255]+Ft[n>>24&255]+"-"+Ft[e&255]+Ft[e>>8&255]+"-"+Ft[e>>16&15|64]+Ft[e>>24&255]+"-"+Ft[t&63|128]+Ft[t>>8&255]+"-"+Ft[t>>16&255]+Ft[t>>24&255]+Ft[i&255]+Ft[i>>8&255]+Ft[i>>16&255]+Ft[i>>24&255]).toLowerCase()}function je(n,e,t){return Math.max(e,Math.min(t,n))}function kh(n,e){return(n%e+e)%e}function ks(n,e,t){return(1-t)*n+t*e}function Gh(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function zo(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Hh(n,e){if(e.constructor===Float32Array)return n;const t=zo(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function Vh(n,e){if(e.constructor===Float32Array)return n;const t=zo(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}class Ye{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6],this.y=r[1]*t+r[4]*i+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(je(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(je(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),r=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*i-a*r+e.x,this.y=s*r+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class pi{constructor(e=0,t=0,i=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=r}static slerpFlat(e,t,i,r,s,a,o){let l=i[r+0],c=i[r+1],d=i[r+2],f=i[r+3],u=s[a+0],p=s[a+1],g=s[a+2],_=s[a+3];if(f!==_||l!==u||c!==p||d!==g){let x=l*u+c*p+d*g+f*_;x<0&&(u=-u,p=-p,g=-g,_=-_,x=-x);let h=1-o;if(x<.9995){const v=Math.acos(x),E=Math.sin(v);h=Math.sin(h*v)/E,o=Math.sin(o*v)/E,l=l*h+u*o,c=c*h+p*o,d=d*h+g*o,f=f*h+_*o}else{l=l*h+u*o,c=c*h+p*o,d=d*h+g*o,f=f*h+_*o;const v=1/Math.sqrt(l*l+c*c+d*d+f*f);l*=v,c*=v,d*=v,f*=v}}e[t]=l,e[t+1]=c,e[t+2]=d,e[t+3]=f}static multiplyQuaternionsFlat(e,t,i,r,s,a){const o=i[r],l=i[r+1],c=i[r+2],d=i[r+3],f=s[a],u=s[a+1],p=s[a+2],g=s[a+3];return e[t]=o*g+d*f+l*p-c*u,e[t+1]=l*g+d*u+c*f-o*p,e[t+2]=c*g+d*p+o*u-l*f,e[t+3]=d*g-o*f-l*u-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,r){return this._x=e,this._y=t,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,r=e._y,s=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),d=o(r/2),f=o(s/2),u=l(i/2),p=l(r/2),g=l(s/2);switch(a){case"XYZ":this._x=u*d*f+c*p*g,this._y=c*p*f-u*d*g,this._z=c*d*g+u*p*f,this._w=c*d*f-u*p*g;break;case"YXZ":this._x=u*d*f+c*p*g,this._y=c*p*f-u*d*g,this._z=c*d*g-u*p*f,this._w=c*d*f+u*p*g;break;case"ZXY":this._x=u*d*f-c*p*g,this._y=c*p*f+u*d*g,this._z=c*d*g+u*p*f,this._w=c*d*f-u*p*g;break;case"ZYX":this._x=u*d*f-c*p*g,this._y=c*p*f+u*d*g,this._z=c*d*g-u*p*f,this._w=c*d*f+u*p*g;break;case"YZX":this._x=u*d*f+c*p*g,this._y=c*p*f+u*d*g,this._z=c*d*g-u*p*f,this._w=c*d*f-u*p*g;break;case"XZY":this._x=u*d*f-c*p*g,this._y=c*p*f-u*d*g,this._z=c*d*g+u*p*f,this._w=c*d*f+u*p*g;break;default:Be("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,r=Math.sin(i);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],r=t[4],s=t[8],a=t[1],o=t[5],l=t[9],c=t[2],d=t[6],f=t[10],u=i+o+f;if(u>0){const p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(d-l)*p,this._y=(s-c)*p,this._z=(a-r)*p}else if(i>o&&i>f){const p=2*Math.sqrt(1+i-o-f);this._w=(d-l)/p,this._x=.25*p,this._y=(r+a)/p,this._z=(s+c)/p}else if(o>f){const p=2*Math.sqrt(1+o-i-f);this._w=(s-c)/p,this._x=(r+a)/p,this._y=.25*p,this._z=(l+d)/p}else{const p=2*Math.sqrt(1+f-i-o);this._w=(a-r)/p,this._x=(s+c)/p,this._y=(l+d)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(je(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const r=Math.min(1,t/i);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,r=e._y,s=e._z,a=e._w,o=t._x,l=t._y,c=t._z,d=t._w;return this._x=i*d+a*o+r*c-s*l,this._y=r*d+a*l+s*o-i*c,this._z=s*d+a*c+i*l-r*o,this._w=a*d-i*o-r*l-s*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,r=e._y,s=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,r=-r,s=-s,a=-a,o=-o);let l=1-t;if(o<.9995){const c=Math.acos(o),d=Math.sin(c);l=Math.sin(l*c)/d,t=Math.sin(t*c)/d,this._x=this._x*l+i*t,this._y=this._y*l+r*t,this._z=this._z*l+s*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+r*t,this._z=this._z*l+s*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(r*Math.sin(e),r*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class k{static{this.prototype.isVector3=!0}constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(gc.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(gc.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6]*r,this.y=s[1]*t+s[4]*i+s[7]*r,this.z=s[2]*t+s[5]*i+s[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,r=this.z,s=e.elements,a=1/(s[3]*t+s[7]*i+s[11]*r+s[15]);return this.x=(s[0]*t+s[4]*i+s[8]*r+s[12])*a,this.y=(s[1]*t+s[5]*i+s[9]*r+s[13])*a,this.z=(s[2]*t+s[6]*i+s[10]*r+s[14])*a,this}applyQuaternion(e){const t=this.x,i=this.y,r=this.z,s=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*r-o*i),d=2*(o*t-s*r),f=2*(s*i-a*t);return this.x=t+l*c+a*f-o*d,this.y=i+l*d+o*c-s*f,this.z=r+l*f+s*d-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[4]*i+s[8]*r,this.y=s[1]*t+s[5]*i+s[9]*r,this.z=s[2]*t+s[6]*i+s[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this.z=je(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this.z=je(this.z,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(je(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,r=e.y,s=e.z,a=t.x,o=t.y,l=t.z;return this.x=r*l-s*o,this.y=s*a-i*l,this.z=i*o-r*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Gs.copy(this).projectOnVector(e),this.sub(Gs)}reflect(e){return this.sub(Gs.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(je(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,r=this.z-e.z;return t*t+i*i+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const r=Math.sin(t)*e;return this.x=r*Math.sin(i),this.y=Math.cos(t)*e,this.z=r*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Gs=new k,gc=new pi;class He{static{this.prototype.isMatrix3=!0}constructor(e,t,i,r,s,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,a,o,l,c)}set(e,t,i,r,s,a,o,l,c){const d=this.elements;return d[0]=e,d[1]=r,d[2]=o,d[3]=t,d[4]=s,d[5]=l,d[6]=i,d[7]=a,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,r=t.elements,s=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],d=i[4],f=i[7],u=i[2],p=i[5],g=i[8],_=r[0],x=r[3],h=r[6],v=r[1],E=r[4],S=r[7],A=r[2],y=r[5],m=r[8];return s[0]=a*_+o*v+l*A,s[3]=a*x+o*E+l*y,s[6]=a*h+o*S+l*m,s[1]=c*_+d*v+f*A,s[4]=c*x+d*E+f*y,s[7]=c*h+d*S+f*m,s[2]=u*_+p*v+g*A,s[5]=u*x+p*E+g*y,s[8]=u*h+p*S+g*m,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8];return t*a*d-t*o*c-i*s*d+i*o*l+r*s*c-r*a*l}invert(){const e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],f=d*a-o*c,u=o*l-d*s,p=c*s-a*l,g=t*f+i*u+r*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return e[0]=f*_,e[1]=(r*c-d*i)*_,e[2]=(o*i-r*a)*_,e[3]=u*_,e[4]=(d*t-r*l)*_,e[5]=(r*s-o*t)*_,e[6]=p*_,e[7]=(i*l-c*t)*_,e[8]=(a*t-i*s)*_,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,r,s,a,o){const l=Math.cos(s),c=Math.sin(s);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-r*c,r*l,-r*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return ps("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Hs.makeScale(e,t)),this}rotate(e){return ps("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Hs.makeRotation(-e)),this}translate(e,t){return ps("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Hs.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let r=0;r<9;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Hs=new He,xc=new He().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),_c=new He().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Wh(){const n={enabled:!0,workingColorSpace:Ms,spaces:{},convert:function(r,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===at&&(r.r=On(r.r),r.g=On(r.g),r.b=On(r.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===at&&(r.r=Oi(r.r),r.g=Oi(r.g),r.b=Oi(r.b))),r},workingToColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},colorSpaceToWorking:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===Xn?ys:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,a){return r.copy(this.spaces[a].fromXYZ).multiply(this.spaces[s].toXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Ms]:{primaries:e,whitePoint:i,transfer:ys,toXYZ:xc,fromXYZ:_c,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Qt},outputColorSpaceConfig:{drawingBufferColorSpace:Qt}},[Qt]:{primaries:e,whitePoint:i,transfer:at,toXYZ:xc,fromXYZ:_c,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Qt}}}),n}const Qe=Wh();function On(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Oi(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let xi;class Xh{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{xi===void 0&&(xi=bs("canvas")),xi.width=e.width,xi.height=e.height;const r=xi.getContext("2d");e instanceof ImageData?r.putImageData(e,0,0):r.drawImage(e,0,0,e.width,e.height),i=xi}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=bs("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const r=i.getImageData(0,0,e.width,e.height),s=r.data;for(let a=0;a<s.length;a++)s[a]=On(s[a]/255)*255;return i.putImageData(r,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(On(t[i]/255)*255):t[i]=On(t[i]);return{data:t,width:e.width,height:e.height}}else return Be("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let $h=0;class ko{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:$h++}),this.uuid=Mr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let a=0,o=r.length;a<o;a++)r[a].isDataTexture?s.push(Vs(r[a].image)):s.push(Vs(r[a]))}else s=Vs(r);i.url=s}return t||(e.images[this.uuid]=i),i}}function Vs(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Xh.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Be("Texture: Unable to serialize Texture."),{})}let qh=0;const Ws=new k;class kt extends fi{constructor(e=kt.DEFAULT_IMAGE,t=kt.DEFAULT_MAPPING,i=Nn,r=Nn,s=Ht,a=$n,o=_n,l=Kt,c=kt.DEFAULT_ANISOTROPY,d=Xn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:qh++}),this.uuid=Mr(),this.name="",this.source=new ko(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Ye(0,0),this.repeat=new Ye(1,1),this.center=new Ye(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new He,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Ws).x}get height(){return this.source.getSize(Ws).y}get depth(){return this.source.getSize(Ws).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const i=e[t];if(i===void 0){Be(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const r=this[t];if(r===void 0){Be(`Texture.setValues(): property '${t}' does not exist.`);continue}r&&i&&r.isVector2&&i.isVector2||r&&i&&r.isVector3&&i.isVector3||r&&i&&r.isMatrix3&&i.isMatrix3?r.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==yd)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Pa:e.x=e.x-Math.floor(e.x);break;case Nn:e.x=e.x<0?0:1;break;case Da:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Pa:e.y=e.y-Math.floor(e.y);break;case Nn:e.y=e.y<0?0:1;break;case Da:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}kt.DEFAULT_IMAGE=null;kt.DEFAULT_MAPPING=yd;kt.DEFAULT_ANISOTROPY=1;class _t{static{this.prototype.isVector4=!0}constructor(e=0,t=0,i=0,r=1){this.x=e,this.y=t,this.z=i,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,r){return this.x=e,this.y=t,this.z=i,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,r=this.z,s=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*r+a[12]*s,this.y=a[1]*t+a[5]*i+a[9]*r+a[13]*s,this.z=a[2]*t+a[6]*i+a[10]*r+a[14]*s,this.w=a[3]*t+a[7]*i+a[11]*r+a[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,r,s;const l=e.elements,c=l[0],d=l[4],f=l[8],u=l[1],p=l[5],g=l[9],_=l[2],x=l[6],h=l[10];if(Math.abs(d-u)<.01&&Math.abs(f-_)<.01&&Math.abs(g-x)<.01){if(Math.abs(d+u)<.1&&Math.abs(f+_)<.1&&Math.abs(g+x)<.1&&Math.abs(c+p+h-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const E=(c+1)/2,S=(p+1)/2,A=(h+1)/2,y=(d+u)/4,m=(f+_)/4,M=(g+x)/4;return E>S&&E>A?E<.01?(i=0,r=.707106781,s=.707106781):(i=Math.sqrt(E),r=y/i,s=m/i):S>A?S<.01?(i=.707106781,r=0,s=.707106781):(r=Math.sqrt(S),i=y/r,s=M/r):A<.01?(i=.707106781,r=.707106781,s=0):(s=Math.sqrt(A),i=m/s,r=M/s),this.set(i,r,s,t),this}let v=Math.sqrt((x-g)*(x-g)+(f-_)*(f-_)+(u-d)*(u-d));return Math.abs(v)<.001&&(v=1),this.x=(x-g)/v,this.y=(f-_)/v,this.z=(u-d)/v,this.w=Math.acos((c+p+h-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this.z=je(this.z,e.z,t.z),this.w=je(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this.z=je(this.z,e,t),this.w=je(this.w,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(je(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Yh extends fi{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ht,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new _t(0,0,e,t),this.scissorTest=!1,this.viewport=new _t(0,0,e,t),this.textures=[];const r=i.count;for(let s=0;s<r;s++)this.textures[s]=new kt({width:e,height:t,depth:i.depth}),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:Ht,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=i,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const r=Object.assign({},e.textures[t].image);this.textures[t].source=new ko(r)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class vn extends Yh{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class Id extends kt{constructor(e=null,t=1,i=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=Nn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class Kh extends kt{constructor(e=null,t=1,i=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=Nn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}class lt{static{this.prototype.isMatrix4=!0}constructor(e,t,i,r,s,a,o,l,c,d,f,u,p,g,_,x){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,a,o,l,c,d,f,u,p,g,_,x)}set(e,t,i,r,s,a,o,l,c,d,f,u,p,g,_,x){const h=this.elements;return h[0]=e,h[4]=t,h[8]=i,h[12]=r,h[1]=s,h[5]=a,h[9]=o,h[13]=l,h[2]=c,h[6]=d,h[10]=f,h[14]=u,h[3]=p,h[7]=g,h[11]=_,h[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new lt().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,i=e.elements,r=1/_i.setFromMatrixColumn(e,0).length(),s=1/_i.setFromMatrixColumn(e,1).length(),a=1/_i.setFromMatrixColumn(e,2).length();return t[0]=i[0]*r,t[1]=i[1]*r,t[2]=i[2]*r,t[3]=0,t[4]=i[4]*s,t[5]=i[5]*s,t[6]=i[6]*s,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,r=e.y,s=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(r),c=Math.sin(r),d=Math.cos(s),f=Math.sin(s);if(e.order==="XYZ"){const u=a*d,p=a*f,g=o*d,_=o*f;t[0]=l*d,t[4]=-l*f,t[8]=c,t[1]=p+g*c,t[5]=u-_*c,t[9]=-o*l,t[2]=_-u*c,t[6]=g+p*c,t[10]=a*l}else if(e.order==="YXZ"){const u=l*d,p=l*f,g=c*d,_=c*f;t[0]=u+_*o,t[4]=g*o-p,t[8]=a*c,t[1]=a*f,t[5]=a*d,t[9]=-o,t[2]=p*o-g,t[6]=_+u*o,t[10]=a*l}else if(e.order==="ZXY"){const u=l*d,p=l*f,g=c*d,_=c*f;t[0]=u-_*o,t[4]=-a*f,t[8]=g+p*o,t[1]=p+g*o,t[5]=a*d,t[9]=_-u*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const u=a*d,p=a*f,g=o*d,_=o*f;t[0]=l*d,t[4]=g*c-p,t[8]=u*c+_,t[1]=l*f,t[5]=_*c+u,t[9]=p*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const u=a*l,p=a*c,g=o*l,_=o*c;t[0]=l*d,t[4]=_-u*f,t[8]=g*f+p,t[1]=f,t[5]=a*d,t[9]=-o*d,t[2]=-c*d,t[6]=p*f+g,t[10]=u-_*f}else if(e.order==="XZY"){const u=a*l,p=a*c,g=o*l,_=o*c;t[0]=l*d,t[4]=-f,t[8]=c*d,t[1]=u*f+_,t[5]=a*d,t[9]=p*f-g,t[2]=g*f-p,t[6]=o*d,t[10]=_*f+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Zh,e,Jh)}lookAt(e,t,i){const r=this.elements;return Xt.subVectors(e,t),Xt.lengthSq()===0&&(Xt.z=1),Xt.normalize(),zn.crossVectors(i,Xt),zn.lengthSq()===0&&(Math.abs(i.z)===1?Xt.x+=1e-4:Xt.z+=1e-4,Xt.normalize(),zn.crossVectors(i,Xt)),zn.normalize(),Lr.crossVectors(Xt,zn),r[0]=zn.x,r[4]=Lr.x,r[8]=Xt.x,r[1]=zn.y,r[5]=Lr.y,r[9]=Xt.y,r[2]=zn.z,r[6]=Lr.z,r[10]=Xt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,r=t.elements,s=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],d=i[1],f=i[5],u=i[9],p=i[13],g=i[2],_=i[6],x=i[10],h=i[14],v=i[3],E=i[7],S=i[11],A=i[15],y=r[0],m=r[4],M=r[8],R=r[12],T=r[1],L=r[5],P=r[9],I=r[13],D=r[2],O=r[6],W=r[10],z=r[14],$=r[3],U=r[7],X=r[11],Y=r[15];return s[0]=a*y+o*T+l*D+c*$,s[4]=a*m+o*L+l*O+c*U,s[8]=a*M+o*P+l*W+c*X,s[12]=a*R+o*I+l*z+c*Y,s[1]=d*y+f*T+u*D+p*$,s[5]=d*m+f*L+u*O+p*U,s[9]=d*M+f*P+u*W+p*X,s[13]=d*R+f*I+u*z+p*Y,s[2]=g*y+_*T+x*D+h*$,s[6]=g*m+_*L+x*O+h*U,s[10]=g*M+_*P+x*W+h*X,s[14]=g*R+_*I+x*z+h*Y,s[3]=v*y+E*T+S*D+A*$,s[7]=v*m+E*L+S*O+A*U,s[11]=v*M+E*P+S*W+A*X,s[15]=v*R+E*I+S*z+A*Y,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],r=e[8],s=e[12],a=e[1],o=e[5],l=e[9],c=e[13],d=e[2],f=e[6],u=e[10],p=e[14],g=e[3],_=e[7],x=e[11],h=e[15],v=l*p-c*u,E=o*p-c*f,S=o*u-l*f,A=a*p-c*d,y=a*u-l*d,m=a*f-o*d;return t*(_*v-x*E+h*S)-i*(g*v-x*A+h*y)+r*(g*E-_*A+h*m)-s*(g*S-_*y+x*m)}determinantAffine(){const e=this.elements,t=e[0],i=e[4],r=e[8],s=e[1],a=e[5],o=e[9],l=e[2],c=e[6],d=e[10];return t*(a*d-o*c)-i*(s*d-o*l)+r*(s*c-a*l)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],f=e[9],u=e[10],p=e[11],g=e[12],_=e[13],x=e[14],h=e[15],v=t*o-i*a,E=t*l-r*a,S=t*c-s*a,A=i*l-r*o,y=i*c-s*o,m=r*c-s*l,M=d*_-f*g,R=d*x-u*g,T=d*h-p*g,L=f*x-u*_,P=f*h-p*_,I=u*h-p*x,D=v*I-E*P+S*L+A*T-y*R+m*M;if(D===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const O=1/D;return e[0]=(o*I-l*P+c*L)*O,e[1]=(r*P-i*I-s*L)*O,e[2]=(_*m-x*y+h*A)*O,e[3]=(u*y-f*m-p*A)*O,e[4]=(l*T-a*I-c*R)*O,e[5]=(t*I-r*T+s*R)*O,e[6]=(x*S-g*m-h*E)*O,e[7]=(d*m-u*S+p*E)*O,e[8]=(a*P-o*T+c*M)*O,e[9]=(i*T-t*P-s*M)*O,e[10]=(g*y-_*S+h*v)*O,e[11]=(f*S-d*y-p*v)*O,e[12]=(o*R-a*L-l*M)*O,e[13]=(t*L-i*R+r*M)*O,e[14]=(_*E-g*A-x*v)*O,e[15]=(d*A-f*E+u*v)*O,this}scale(e){const t=this.elements,i=e.x,r=e.y,s=e.z;return t[0]*=i,t[4]*=r,t[8]*=s,t[1]*=i,t[5]*=r,t[9]*=s,t[2]*=i,t[6]*=r,t[10]*=s,t[3]*=i,t[7]*=r,t[11]*=s,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,r))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),r=Math.sin(t),s=1-i,a=e.x,o=e.y,l=e.z,c=s*a,d=s*o;return this.set(c*a+i,c*o-r*l,c*l+r*o,0,c*o+r*l,d*o+i,d*l-r*a,0,c*l-r*o,d*l+r*a,s*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,r,s,a){return this.set(1,i,s,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,i){const r=this.elements,s=t._x,a=t._y,o=t._z,l=t._w,c=s+s,d=a+a,f=o+o,u=s*c,p=s*d,g=s*f,_=a*d,x=a*f,h=o*f,v=l*c,E=l*d,S=l*f,A=i.x,y=i.y,m=i.z;return r[0]=(1-(_+h))*A,r[1]=(p+S)*A,r[2]=(g-E)*A,r[3]=0,r[4]=(p-S)*y,r[5]=(1-(u+h))*y,r[6]=(x+v)*y,r[7]=0,r[8]=(g+E)*m,r[9]=(x-v)*m,r[10]=(1-(u+_))*m,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,i){const r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];const s=this.determinantAffine();if(s===0)return i.set(1,1,1),t.identity(),this;let a=_i.set(r[0],r[1],r[2]).length();const o=_i.set(r[4],r[5],r[6]).length(),l=_i.set(r[8],r[9],r[10]).length();s<0&&(a=-a),en.copy(this);const c=1/a,d=1/o,f=1/l;return en.elements[0]*=c,en.elements[1]*=c,en.elements[2]*=c,en.elements[4]*=d,en.elements[5]*=d,en.elements[6]*=d,en.elements[8]*=f,en.elements[9]*=f,en.elements[10]*=f,t.setFromRotationMatrix(en),i.x=a,i.y=o,i.z=l,this}makePerspective(e,t,i,r,s,a,o=ln,l=!1){const c=this.elements,d=2*s/(t-e),f=2*s/(i-r),u=(t+e)/(t-e),p=(i+r)/(i-r);let g,_;if(l)g=s/(a-s),_=a*s/(a-s);else if(o===ln)g=-(a+s)/(a-s),_=-2*a*s/(a-s);else if(o===xr)g=-a/(a-s),_=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=f,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,r,s,a,o=ln,l=!1){const c=this.elements,d=2/(t-e),f=2/(i-r),u=-(t+e)/(t-e),p=-(i+r)/(i-r);let g,_;if(l)g=1/(a-s),_=a/(a-s);else if(o===ln)g=-2/(a-s),_=-(a+s)/(a-s);else if(o===xr)g=-1/(a-s),_=-s/(a-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=f,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=g,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let r=0;r<16;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}}const _i=new k,en=new lt,Zh=new k(0,0,0),Jh=new k(1,1,1),zn=new k,Lr=new k,Xt=new k,vc=new lt,Sc=new pi;class Zn{constructor(e=0,t=0,i=0,r=Zn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,r=this._order){return this._x=e,this._y=t,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const r=e.elements,s=r[0],a=r[4],o=r[8],l=r[1],c=r[5],d=r[9],f=r[2],u=r[6],p=r[10];switch(t){case"XYZ":this._y=Math.asin(je(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,p),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-je(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,s),this._z=0);break;case"ZXY":this._x=Math.asin(je(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-je(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(je(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-f,s)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-je(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-d,p),this._y=0);break;default:Be("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return vc.makeRotationFromQuaternion(e),this.setFromRotationMatrix(vc,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Sc.setFromEuler(this),this.setFromQuaternion(Sc,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Zn.DEFAULT_ORDER="XYZ";class Nd{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Qh=0;const Mc=new k,vi=new pi,wn=new lt,Pr=new k,Ki=new k,jh=new k,ef=new pi,yc=new k(1,0,0),bc=new k(0,1,0),Ec=new k(0,0,1),wc={type:"added"},tf={type:"removed"},Si={type:"childadded",child:null},Xs={type:"childremoved",child:null};class At extends fi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Qh++}),this.uuid=Mr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=At.DEFAULT_UP.clone();const e=new k,t=new Zn,i=new pi,r=new k(1,1,1);function s(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(s),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new lt},normalMatrix:{value:new He}}),this.matrix=new lt,this.matrixWorld=new lt,this.matrixAutoUpdate=At.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=At.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Nd,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return vi.setFromAxisAngle(e,t),this.quaternion.multiply(vi),this}rotateOnWorldAxis(e,t){return vi.setFromAxisAngle(e,t),this.quaternion.premultiply(vi),this}rotateX(e){return this.rotateOnAxis(yc,e)}rotateY(e){return this.rotateOnAxis(bc,e)}rotateZ(e){return this.rotateOnAxis(Ec,e)}translateOnAxis(e,t){return Mc.copy(e).applyQuaternion(this.quaternion),this.position.add(Mc.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(yc,e)}translateY(e){return this.translateOnAxis(bc,e)}translateZ(e){return this.translateOnAxis(Ec,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(wn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Pr.copy(e):Pr.set(e,t,i);const r=this.parent;this.updateWorldMatrix(!0,!1),Ki.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?wn.lookAt(Ki,Pr,this.up):wn.lookAt(Pr,Ki,this.up),this.quaternion.setFromRotationMatrix(wn),r&&(wn.extractRotation(r.matrixWorld),vi.setFromRotationMatrix(wn),this.quaternion.premultiply(vi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(st("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(wc),Si.child=e,this.dispatchEvent(Si),Si.child=null):st("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(tf),Xs.child=e,this.dispatchEvent(Xs),Xs.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),wn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),wn.multiply(e.parent.matrixWorld)),e.applyMatrix4(wn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(wc),Si.child=e,this.dispatchEvent(Si),Si.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,r=this.children.length;i<r;i++){const a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ki,e,jh),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ki,ef,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,i=e.y,r=e.z,s=this.matrix.elements;s[12]+=t-s[0]*t-s[4]*i-s[8]*r,s[13]+=i-s[1]*t-s[5]*i-s[9]*r,s[14]+=r-s[2]*t-s[6]*i-s[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){const r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){const s=this.children;for(let a=0,o=s.length;a<o;a++)s[a].updateWorldMatrix(!1,!0,i)}}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(o=>({...o})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){const f=l[c];s(e.shapes,f)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(e.materials,this.material[l]));r.material=o}else r.material=s(e.materials,this.material);if(this.children.length>0){r.children=[];for(let o=0;o<this.children.length;o++)r.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];r.animations.push(s(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),d=a(e.images),f=a(e.shapes),u=a(e.skeletons),p=a(e.animations),g=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),d.length>0&&(i.images=d),f.length>0&&(i.shapes=f),u.length>0&&(i.skeletons=u),p.length>0&&(i.animations=p),g.length>0&&(i.nodes=g)}return i.object=r,i;function a(o){const l=[];for(const c in o){const d=o[c];delete d.metadata,l.push(d)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const r=e.children[i];this.add(r.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}At.DEFAULT_UP=new k(0,1,0);At.DEFAULT_MATRIX_AUTO_UPDATE=!0;At.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class Un extends At{constructor(){super(),this.isGroup=!0,this.type="Group"}}const nf={type:"move"};class $s{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Un,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Un,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new k,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new k),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Un,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new k,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new k,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let r=null,s=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const _ of e.hand.values()){const x=t.getJointPose(_,i),h=this._getHandJoint(c,_);x!==null&&(h.matrix.fromArray(x.transform.matrix),h.matrix.decompose(h.position,h.quaternion,h.scale),h.matrixWorldNeedsUpdate=!0,h.jointRadius=x.radius),h.visible=x!==null}const d=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],u=d.position.distanceTo(f.position),p=.02,g=.005;c.inputState.pinching&&u>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,i),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,i),r===null&&s!==null&&(r=s),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(nf)))}return o!==null&&(o.visible=r!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new Un;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}const Ud={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},kn={h:0,s:0,l:0},Dr={h:0,s:0,l:0};function qs(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class Fe{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Qt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Qe.colorSpaceToWorking(this,t),this}setRGB(e,t,i,r=Qe.workingColorSpace){return this.r=e,this.g=t,this.b=i,Qe.colorSpaceToWorking(this,r),this}setHSL(e,t,i,r=Qe.workingColorSpace){if(e=kh(e,1),t=je(t,0,1),i=je(i,0,1),t===0)this.r=this.g=this.b=i;else{const s=i<=.5?i*(1+t):i+t-i*t,a=2*i-s;this.r=qs(a,s,e+1/3),this.g=qs(a,s,e),this.b=qs(a,s,e-1/3)}return Qe.colorSpaceToWorking(this,r),this}setStyle(e,t=Qt){function i(s){s!==void 0&&parseFloat(s)<1&&Be("Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let s;const a=r[1],o=r[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,t);break;case"hsl":case"hsla":if(s=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:Be("Color: Unknown color model "+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){const s=r[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);Be("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Qt){const i=Ud[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Be("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=On(e.r),this.g=On(e.g),this.b=On(e.b),this}copyLinearToSRGB(e){return this.r=Oi(e.r),this.g=Oi(e.g),this.b=Oi(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Qt){return Qe.workingToColorSpace(Ot.copy(this),e),Math.round(je(Ot.r*255,0,255))*65536+Math.round(je(Ot.g*255,0,255))*256+Math.round(je(Ot.b*255,0,255))}getHexString(e=Qt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Qe.workingColorSpace){Qe.workingToColorSpace(Ot.copy(this),t);const i=Ot.r,r=Ot.g,s=Ot.b,a=Math.max(i,r,s),o=Math.min(i,r,s);let l,c;const d=(o+a)/2;if(o===a)l=0,c=0;else{const f=a-o;switch(c=d<=.5?f/(a+o):f/(2-a-o),a){case i:l=(r-s)/f+(r<s?6:0);break;case r:l=(s-i)/f+2;break;case s:l=(i-r)/f+4;break}l/=6}return e.h=l,e.s=c,e.l=d,e}getRGB(e,t=Qe.workingColorSpace){return Qe.workingToColorSpace(Ot.copy(this),t),e.r=Ot.r,e.g=Ot.g,e.b=Ot.b,e}getStyle(e=Qt){Qe.workingToColorSpace(Ot.copy(this),e);const t=Ot.r,i=Ot.g,r=Ot.b;return e!==Qt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(r*255)})`}offsetHSL(e,t,i){return this.getHSL(kn),this.setHSL(kn.h+e,kn.s+t,kn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(kn),e.getHSL(Dr);const i=ks(kn.h,Dr.h,t),r=ks(kn.s,Dr.s,t),s=ks(kn.l,Dr.l,t);return this.setHSL(i,r,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,r=this.b,s=e.elements;return this.r=s[0]*t+s[3]*i+s[6]*r,this.g=s[1]*t+s[4]*i+s[7]*r,this.b=s[2]*t+s[5]*i+s[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ot=new Fe;Fe.NAMES=Ud;class Vi{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new Fe(e),this.near=t,this.far=i}clone(){return new Vi(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Go extends At{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Zn,this.environmentIntensity=1,this.environmentRotation=new Zn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const tn=new k,Tn=new k,Ys=new k,An=new k,Mi=new k,yi=new k,Tc=new k,Ks=new k,Zs=new k,Js=new k,Qs=new _t,js=new _t,ea=new _t;class on{constructor(e=new k,t=new k,i=new k){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,r){r.subVectors(i,t),tn.subVectors(e,t),r.cross(tn);const s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(e,t,i,r,s){tn.subVectors(r,t),Tn.subVectors(i,t),Ys.subVectors(e,t);const a=tn.dot(tn),o=tn.dot(Tn),l=tn.dot(Ys),c=Tn.dot(Tn),d=Tn.dot(Ys),f=a*c-o*o;if(f===0)return s.set(0,0,0),null;const u=1/f,p=(c*l-o*d)*u,g=(a*d-o*l)*u;return s.set(1-p-g,g,p)}static containsPoint(e,t,i,r){return this.getBarycoord(e,t,i,r,An)===null?!1:An.x>=0&&An.y>=0&&An.x+An.y<=1}static getInterpolation(e,t,i,r,s,a,o,l){return this.getBarycoord(e,t,i,r,An)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,An.x),l.addScaledVector(a,An.y),l.addScaledVector(o,An.z),l)}static getInterpolatedAttribute(e,t,i,r,s,a){return Qs.setScalar(0),js.setScalar(0),ea.setScalar(0),Qs.fromBufferAttribute(e,t),js.fromBufferAttribute(e,i),ea.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Qs,s.x),a.addScaledVector(js,s.y),a.addScaledVector(ea,s.z),a}static isFrontFacing(e,t,i,r){return tn.subVectors(i,t),Tn.subVectors(e,t),tn.cross(Tn).dot(r)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,r){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,i,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return tn.subVectors(this.c,this.b),Tn.subVectors(this.a,this.b),tn.cross(Tn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return on.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return on.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,r,s){return on.getInterpolation(e,this.a,this.b,this.c,t,i,r,s)}containsPoint(e){return on.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return on.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,r=this.b,s=this.c;let a,o;Mi.subVectors(r,i),yi.subVectors(s,i),Ks.subVectors(e,i);const l=Mi.dot(Ks),c=yi.dot(Ks);if(l<=0&&c<=0)return t.copy(i);Zs.subVectors(e,r);const d=Mi.dot(Zs),f=yi.dot(Zs);if(d>=0&&f<=d)return t.copy(r);const u=l*f-d*c;if(u<=0&&l>=0&&d<=0&&l-d>0)return a=l/(l-d),t.copy(i).addScaledVector(Mi,a);Js.subVectors(e,s);const p=Mi.dot(Js),g=yi.dot(Js);if(g>=0&&p<=g)return t.copy(s);const _=p*c-l*g;if(_<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(i).addScaledVector(yi,o);const x=d*g-p*f;if(x<=0&&f-d>=0&&p-g>=0)return Tc.subVectors(s,r),o=(f-d)/(f-d+(p-g)),t.copy(r).addScaledVector(Tc,o);const h=1/(x+_+u);return a=_*h,o=u*h,t.copy(i).addScaledVector(Mi,a).addScaledVector(yi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class Jn{constructor(e=new k(1/0,1/0,1/0),t=new k(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(nn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(nn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=nn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const s=i.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,nn):nn.fromBufferAttribute(s,a),nn.applyMatrix4(e.matrixWorld),this.expandByPoint(nn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ir.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ir.copy(i.boundingBox)),Ir.applyMatrix4(e.matrixWorld),this.union(Ir)}const r=e.children;for(let s=0,a=r.length;s<a;s++)this.expandByObject(r[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,nn),nn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Zi),Nr.subVectors(this.max,Zi),bi.subVectors(e.a,Zi),Ei.subVectors(e.b,Zi),wi.subVectors(e.c,Zi),Gn.subVectors(Ei,bi),Hn.subVectors(wi,Ei),ti.subVectors(bi,wi);let t=[0,-Gn.z,Gn.y,0,-Hn.z,Hn.y,0,-ti.z,ti.y,Gn.z,0,-Gn.x,Hn.z,0,-Hn.x,ti.z,0,-ti.x,-Gn.y,Gn.x,0,-Hn.y,Hn.x,0,-ti.y,ti.x,0];return!ta(t,bi,Ei,wi,Nr)||(t=[1,0,0,0,1,0,0,0,1],!ta(t,bi,Ei,wi,Nr))?!1:(Ur.crossVectors(Gn,Hn),t=[Ur.x,Ur.y,Ur.z],ta(t,bi,Ei,wi,Nr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,nn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(nn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Rn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Rn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Rn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Rn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Rn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Rn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Rn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Rn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Rn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const Rn=[new k,new k,new k,new k,new k,new k,new k,new k],nn=new k,Ir=new Jn,bi=new k,Ei=new k,wi=new k,Gn=new k,Hn=new k,ti=new k,Zi=new k,Nr=new k,Ur=new k,ni=new k;function ta(n,e,t,i,r){for(let s=0,a=n.length-3;s<=a;s+=3){ni.fromArray(n,s);const o=r.x*Math.abs(ni.x)+r.y*Math.abs(ni.y)+r.z*Math.abs(ni.z),l=e.dot(ni),c=t.dot(ni),d=i.dot(ni);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>o)return!1}return!0}const St=new k,Fr=new Ye;let rf=0;class Vt extends fi{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:rf++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Uh,this.updateRanges=[],this.gpuType=cn,this.version=0,this._normalizationScale=e!==void 0?zo(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[e+r]=t.array[i+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Fr.fromBufferAttribute(this,t),Fr.applyMatrix3(e),this.setXY(t,Fr.x,Fr.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)St.fromBufferAttribute(this,t),St.applyMatrix3(e),this.setXYZ(t,St.x,St.y,St.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)St.fromBufferAttribute(this,t),St.applyMatrix4(e),this.setXYZ(t,St.x,St.y,St.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)St.fromBufferAttribute(this,t),St.applyNormalMatrix(e),this.setXYZ(t,St.x,St.y,St.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)St.fromBufferAttribute(this,t),St.transformDirection(e),this.setXYZ(t,St.x,St.y,St.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this}setXYZW(e,t,i,r,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),r=this._normalize(r),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Hh(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):Vh(e,this.array)}}class Fd extends Vt{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class Od extends Vt{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class yt extends Vt{constructor(e,t,i){super(new Float32Array(e),t,i)}}const sf=new Jn,Ji=new k,na=new k;class Wi{constructor(e=new k,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):sf.setFromPoints(e).getCenter(i);let r=0;for(let s=0,a=e.length;s<a;s++)r=Math.max(r,i.distanceToSquared(e[s]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ji.subVectors(e,this.center);const t=Ji.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),r=(i-this.radius)*.5;this.center.addScaledVector(Ji,r/i),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(na.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ji.copy(e.center).add(na)),this.expandByPoint(Ji.copy(e.center).sub(na))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let af=0;const Jt=new lt,ia=new At,Ti=new k,$t=new Jn,Qi=new Jn,Tt=new k;class Zt extends fi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:af++}),this.uuid=Mr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Fh(e)?Od:Fd)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const s=new He().getNormalMatrix(e);i.applyNormalMatrix(s),i.needsUpdate=!0}const r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Jt.makeRotationFromQuaternion(e),this.applyMatrix4(Jt),this}rotateX(e){return Jt.makeRotationX(e),this.applyMatrix4(Jt),this}rotateY(e){return Jt.makeRotationY(e),this.applyMatrix4(Jt),this}rotateZ(e){return Jt.makeRotationZ(e),this.applyMatrix4(Jt),this}translate(e,t,i){return Jt.makeTranslation(e,t,i),this.applyMatrix4(Jt),this}scale(e,t,i){return Jt.makeScale(e,t,i),this.applyMatrix4(Jt),this}lookAt(e){return ia.lookAt(e),ia.updateMatrix(),this.applyMatrix4(ia.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ti).negate(),this.translate(Ti.x,Ti.y,Ti.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const i=[];for(let r=0,s=e.length;r<s;r++){const a=e[r];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new yt(i,3))}else{const i=Math.min(e.length,t.count);for(let r=0;r<i;r++){const s=e[r];t.setXYZ(r,s.x,s.y,s.z||0)}e.length>t.count&&Be("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Jn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){st("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new k(-1/0,-1/0,-1/0),new k(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,r=t.length;i<r;i++){const s=t[i];$t.setFromBufferAttribute(s),this.morphTargetsRelative?(Tt.addVectors(this.boundingBox.min,$t.min),this.boundingBox.expandByPoint(Tt),Tt.addVectors(this.boundingBox.max,$t.max),this.boundingBox.expandByPoint(Tt)):(this.boundingBox.expandByPoint($t.min),this.boundingBox.expandByPoint($t.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&st('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Wi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){st("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new k,1/0);return}if(e){const i=this.boundingSphere.center;if($t.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){const o=t[s];Qi.setFromBufferAttribute(o),this.morphTargetsRelative?(Tt.addVectors($t.min,Qi.min),$t.expandByPoint(Tt),Tt.addVectors($t.max,Qi.max),$t.expandByPoint(Tt)):($t.expandByPoint(Qi.min),$t.expandByPoint(Qi.max))}$t.getCenter(i);let r=0;for(let s=0,a=e.count;s<a;s++)Tt.fromBufferAttribute(e,s),r=Math.max(r,i.distanceToSquared(Tt));if(t)for(let s=0,a=t.length;s<a;s++){const o=t[s],l=this.morphTargetsRelative;for(let c=0,d=o.count;c<d;c++)Tt.fromBufferAttribute(o,c),l&&(Ti.fromBufferAttribute(e,c),Tt.add(Ti)),r=Math.max(r,i.distanceToSquared(Tt))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&st('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){st("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.position,r=t.normal,s=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new Vt(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));const o=[],l=[],c=new Uint8Array(i.count);for(let R=0;R<i.count;R++)o[R]=new k,l[R]=new k;const d=new k,f=new k,u=new k,p=new Ye,g=new Ye,_=new Ye,x=new k,h=new k;function v(R,T,L){c[R]=c[T]=c[L]=1,d.fromBufferAttribute(i,R),f.fromBufferAttribute(i,T),u.fromBufferAttribute(i,L),p.fromBufferAttribute(s,R),g.fromBufferAttribute(s,T),_.fromBufferAttribute(s,L),f.sub(d),u.sub(d),g.sub(p),_.sub(p);const P=1/(g.x*_.y-_.x*g.y);isFinite(P)&&(x.copy(f).multiplyScalar(_.y).addScaledVector(u,-g.y).multiplyScalar(P),h.copy(u).multiplyScalar(g.x).addScaledVector(f,-_.x).multiplyScalar(P),o[R].add(x),o[T].add(x),o[L].add(x),l[R].add(h),l[T].add(h),l[L].add(h))}let E=this.groups;E.length===0&&(E=[{start:0,count:e.count}]);for(let R=0,T=E.length;R<T;++R){const L=E[R],P=L.start,I=L.count;for(let D=P,O=P+I;D<O;D+=3)v(e.getX(D+0),e.getX(D+1),e.getX(D+2))}const S=new k,A=new k,y=new k,m=new k;function M(R){y.fromBufferAttribute(r,R),m.copy(y);const T=o[R];S.copy(T),S.sub(y.multiplyScalar(y.dot(T))).normalize(),A.crossVectors(m,T);const P=A.dot(l[R])<0?-1:1;a.setXYZW(R,S.x,S.y,S.z,P)}for(let R=0,T=i.count;R<T;++R)c[R]&&M(R);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new Vt(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let u=0,p=i.count;u<p;u++)i.setXYZ(u,0,0,0);const r=new k,s=new k,a=new k,o=new k,l=new k,c=new k,d=new k,f=new k;if(e)for(let u=0,p=e.count;u<p;u+=3){const g=e.getX(u+0),_=e.getX(u+1),x=e.getX(u+2);r.fromBufferAttribute(t,g),s.fromBufferAttribute(t,_),a.fromBufferAttribute(t,x),d.subVectors(a,s),f.subVectors(r,s),d.cross(f),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,_),c.fromBufferAttribute(i,x),o.add(d),l.add(d),c.add(d),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(_,l.x,l.y,l.z),i.setXYZ(x,c.x,c.y,c.z)}else for(let u=0,p=t.count;u<p;u+=3)r.fromBufferAttribute(t,u+0),s.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),d.subVectors(a,s),f.subVectors(r,s),d.cross(f),i.setXYZ(u+0,d.x,d.y,d.z),i.setXYZ(u+1,d.x,d.y,d.z),i.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Tt.fromBufferAttribute(e,t),Tt.normalize(),e.setXYZ(t,Tt.x,Tt.y,Tt.z)}toNonIndexed(){function e(o,l){const c=o.array,d=o.itemSize,f=o.normalized,u=new c.constructor(l.length*d);let p=0,g=0;for(let _=0,x=l.length;_<x;_++){o.isInterleavedBufferAttribute?p=l[_]*o.data.stride+o.offset:p=l[_]*d;for(let h=0;h<d;h++)u[g++]=c[p++]}return new Vt(u,d,f)}if(this.index===null)return Be("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Zt,i=this.index.array,r=this.attributes;for(const o in r){const l=r[o],c=e(l,i);t.setAttribute(o,c)}const s=this.morphAttributes;for(const o in s){const l=[],c=s[o];for(let d=0,f=c.length;d<f;d++){const u=c[d],p=e(u,i);l.push(p)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const l in i){const c=i[l];e.data.attributes[l]=c.toJSON(e.data)}const r={};let s=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],d=[];for(let f=0,u=c.length;f<u;f++){const p=c[f];d.push(p.toJSON(e.data))}d.length>0&&(r[l]=d,s=!0)}s&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone());const r=e.attributes;for(const c in r){const d=r[c];this.setAttribute(c,d.clone(t))}const s=e.morphAttributes;for(const c in s){const d=[],f=s[c];for(let u=0,p=f.length;u<p;u++)d.push(f[u].clone(t));this.morphAttributes[c]=d}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,d=a.length;c<d;c++){const f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const ra=new k,of=new k,cf=new He;class Wn{constructor(e=new k(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,r){return this.normal.set(e,t,i),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const r=ra.subVectors(i,t).cross(of.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){const r=e.delta(ra),s=this.normal.dot(r);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/s;return i===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||cf.getNormalMatrix(e),r=this.coplanarPoint(ra).applyMatrix4(e),s=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let lf=0;class Xi extends fi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:lf++}),this.uuid=Mr(),this.name="",this.type="Material",this.blending=hr,this.side=di,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=hd,this.blendDst=fd,this.blendEquation=Ii,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Fe(0,0,0),this.blendAlpha=0,this.depthFunc=pr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ch,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Bs,this.stencilZFail=Bs,this.stencilZPass=Bs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){Be(`Material: parameter '${t}' has value of undefined.`);continue}const r=this[t];if(r===void 0){Be(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(i):r&&r.isVector2&&i&&i.isVector2||r&&r.isEuler&&i&&i.isEuler||r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(s){const a=[];for(const o in s){const l=s[o];delete l.metadata,a.push(l)}return a}if(t){const s=r(e.textures),a=r(e.images);s.length>0&&(i.textures=s),a.length>0&&(i.images=a)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Fe().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new Wn().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Ye().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ye().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const r=t.length;i=new Array(r);for(let s=0;s!==r;++s)i[s]=t[s].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const Cn=new k,sa=new k,Or=new k,Br=new k;class Bd{constructor(e=new k,t=new k(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Cn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Cn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Cn.copy(this.origin).addScaledVector(this.direction,t),Cn.distanceToSquared(e))}distanceSqToSegment(e,t,i,r){sa.copy(e).add(t).multiplyScalar(.5),Or.copy(t).sub(e).normalize(),Br.copy(this.origin).sub(sa);const s=e.distanceTo(t)*.5,a=-this.direction.dot(Or),o=Br.dot(this.direction),l=-Br.dot(Or),c=Br.lengthSq(),d=Math.abs(1-a*a);let f,u,p,g;if(d>0)if(f=a*l-o,u=a*o-l,g=s*d,f>=0)if(u>=-g)if(u<=g){const _=1/d;f*=_,u*=_,p=f*(f+a*u+2*o)+u*(a*f+u+2*l)+c}else u=s,f=Math.max(0,-(a*u+o)),p=-f*f+u*(u+2*l)+c;else u=-s,f=Math.max(0,-(a*u+o)),p=-f*f+u*(u+2*l)+c;else u<=-g?(f=Math.max(0,-(-a*s+o)),u=f>0?-s:Math.min(Math.max(-s,-l),s),p=-f*f+u*(u+2*l)+c):u<=g?(f=0,u=Math.min(Math.max(-s,-l),s),p=u*(u+2*l)+c):(f=Math.max(0,-(a*s+o)),u=f>0?s:Math.min(Math.max(-s,-l),s),p=-f*f+u*(u+2*l)+c);else u=a>0?-s:s,f=Math.max(0,-(a*u+o)),p=-f*f+u*(u+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,f),r&&r.copy(sa).addScaledVector(Or,u),p}intersectSphere(e,t){if(e.radius<0)return null;Cn.subVectors(e.center,this.origin);const i=Cn.dot(this.direction),r=Cn.dot(Cn)-i*i,s=e.radius*e.radius;if(r>s)return null;const a=Math.sqrt(s-r),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,r,s,a,o,l;const c=1/this.direction.x,d=1/this.direction.y,f=1/this.direction.z,u=this.origin;return c>=0?(i=(e.min.x-u.x)*c,r=(e.max.x-u.x)*c):(i=(e.max.x-u.x)*c,r=(e.min.x-u.x)*c),d>=0?(s=(e.min.y-u.y)*d,a=(e.max.y-u.y)*d):(s=(e.max.y-u.y)*d,a=(e.min.y-u.y)*d),i>a||s>r||((s>i||isNaN(i))&&(i=s),(a<r||isNaN(r))&&(r=a),f>=0?(o=(e.min.z-u.z)*f,l=(e.max.z-u.z)*f):(o=(e.max.z-u.z)*f,l=(e.min.z-u.z)*f),i>l||o>r)||((o>i||i!==i)&&(i=o),(l<r||r!==r)&&(r=l),r<0)?null:this.at(i>=0?i:r,t)}intersectsBox(e){return this.intersectBox(e,Cn)!==null}intersectTriangle(e,t,i,r,s){const a=this.origin,o=this.direction,l=o.x,c=o.y,d=o.z,f=e.x-a.x,u=e.y-a.y,p=e.z-a.z,g=t.x-a.x,_=t.y-a.y,x=t.z-a.z,h=i.x-a.x,v=i.y-a.y,E=i.z-a.z,S=Math.abs(l),A=Math.abs(c),y=Math.abs(d);let m,M,R,T,L,P,I,D,O,W,z,$;if(S>=A&&S>=y?(R=l,P=f,O=g,$=h,l>=0?(m=c,M=d,T=u,L=p,I=_,D=x,W=v,z=E):(m=d,M=c,T=p,L=u,I=x,D=_,W=E,z=v)):A>=y?(R=c,P=u,O=_,$=v,c>=0?(m=d,M=l,T=p,L=f,I=x,D=g,W=E,z=h):(m=l,M=d,T=f,L=p,I=g,D=x,W=h,z=E)):(R=d,P=p,O=x,$=E,d>=0?(m=l,M=c,T=f,L=u,I=g,D=_,W=h,z=v):(m=c,M=l,T=u,L=f,I=_,D=g,W=v,z=h)),R===0)return null;const U=m/R,X=M/R,Y=1/R,ne=T-U*P,De=L-X*P,K=I-U*O,ce=D-X*O,le=W-U*$,Me=z-X*$,re=le*ce-Me*K,we=ne*Me-De*le,ke=K*De-ce*ne;if(r){if(re<0||we<0||ke<0)return null}else if((re<0||we<0||ke<0)&&(re>0||we>0||ke>0))return null;const ve=re+we+ke;if(ve===0)return null;const ze=Y*(re*P+we*O+ke*$);return(ve>0?ze<0:ze>0)?null:this.at(ze/ve,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class df extends Xi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Fe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Zn,this.combine=pd,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Ac=new lt,ii=new Bd,zr=new Wi,Rc=new k,kr=new k,Gr=new k,Hr=new k,aa=new k,Vr=new k,Cc=new k,Wr=new k;class Mt extends At{constructor(e=new Zt,t=new df){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const r=t[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){const i=this.geometry,r=i.attributes.position,s=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(r,e);const o=this.morphTargetInfluences;if(s&&o){Vr.set(0,0,0);for(let l=0,c=s.length;l<c;l++){const d=o[l],f=s[l];d!==0&&(aa.fromBufferAttribute(f,e),a?Vr.addScaledVector(aa,d):Vr.addScaledVector(aa.sub(t),d))}t.add(Vr)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const i=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),zr.copy(i.boundingSphere),zr.applyMatrix4(s),ii.copy(e.ray).recast(e.near),!(zr.containsPoint(ii.origin)===!1&&(ii.intersectSphere(zr,Rc)===null||ii.origin.distanceToSquared(Rc)>(e.far-e.near)**2))&&(Ac.copy(s).invert(),ii.copy(e.ray).applyMatrix4(Ac),!(i.boundingBox!==null&&ii.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,ii)))}_computeIntersections(e,t,i){let r;const s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,d=s.attributes.uv1,f=s.attributes.normal,u=s.groups,p=s.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,_=u.length;g<_;g++){const x=u[g],h=a[x.materialIndex],v=Math.max(x.start,p.start),E=Math.min(o.count,Math.min(x.start+x.count,p.start+p.count));for(let S=v,A=E;S<A;S+=3){const y=o.getX(S),m=o.getX(S+1),M=o.getX(S+2);r=Xr(this,h,e,i,c,d,f,y,m,M),r&&(r.faceIndex=Math.floor(S/3),r.face.materialIndex=x.materialIndex,t.push(r))}}else{const g=Math.max(0,p.start),_=Math.min(o.count,p.start+p.count);for(let x=g,h=_;x<h;x+=3){const v=o.getX(x),E=o.getX(x+1),S=o.getX(x+2);r=Xr(this,a,e,i,c,d,f,v,E,S),r&&(r.faceIndex=Math.floor(x/3),t.push(r))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,_=u.length;g<_;g++){const x=u[g],h=a[x.materialIndex],v=Math.max(x.start,p.start),E=Math.min(l.count,Math.min(x.start+x.count,p.start+p.count));for(let S=v,A=E;S<A;S+=3){const y=S,m=S+1,M=S+2;r=Xr(this,h,e,i,c,d,f,y,m,M),r&&(r.faceIndex=Math.floor(S/3),r.face.materialIndex=x.materialIndex,t.push(r))}}else{const g=Math.max(0,p.start),_=Math.min(l.count,p.start+p.count);for(let x=g,h=_;x<h;x+=3){const v=x,E=x+1,S=x+2;r=Xr(this,a,e,i,c,d,f,v,E,S),r&&(r.faceIndex=Math.floor(x/3),t.push(r))}}}}function uf(n,e,t,i,r,s,a,o){let l;if(e.side===Wt?l=i.intersectTriangle(a,s,r,!0,o):l=i.intersectTriangle(r,s,a,e.side===di,o),l===null)return null;Wr.copy(o),Wr.applyMatrix4(n.matrixWorld);const c=t.ray.origin.distanceTo(Wr);return c<t.near||c>t.far?null:{distance:c,point:Wr.clone(),object:n}}function Xr(n,e,t,i,r,s,a,o,l,c){n.getVertexPosition(o,kr),n.getVertexPosition(l,Gr),n.getVertexPosition(c,Hr);const d=uf(n,e,t,i,kr,Gr,Hr,Cc);if(d){const f=new k;on.getBarycoord(Cc,kr,Gr,Hr,f),r&&(d.uv=on.getInterpolatedAttribute(r,o,l,c,f,new Ye)),s&&(d.uv1=on.getInterpolatedAttribute(s,o,l,c,f,new Ye)),a&&(d.normal=on.getInterpolatedAttribute(a,o,l,c,f,new k),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));const u={a:o,b:l,c,normal:new k,materialIndex:0};on.getNormal(kr,Gr,Hr,u.normal),d.face=u,d.barycoord=f}return d}class zd extends kt{constructor(e=null,t=1,i=1,r,s,a,o,l,c=Dt,d=Dt,f,u){super(null,a,o,l,c,d,r,s,f,u),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Lc extends Vt{constructor(e,t,i,r=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Ai=new lt,Pc=new lt,$r=[],Dc=new Jn,hf=new lt,ji=new Mt,er=new Wi;class ff extends Mt{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Lc(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let r=0;r<i;r++)this.setMatrixAt(r,hf)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Jn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Ai),Dc.copy(e.boundingBox).applyMatrix4(Ai),this.boundingBox.union(Dc)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Wi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Ai),er.copy(e.boundingSphere).applyMatrix4(Ai),this.boundingSphere.union(er)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const i=t.morphTargetInfluences,r=this.morphTexture.source.data.data,s=i.length+1,a=e*s+1;for(let o=0;o<i.length;o++)i[o]=r[a+o]}raycast(e,t){const i=this.matrixWorld,r=this.count;if(ji.geometry=this.geometry,ji.material=this.material,ji.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),er.copy(this.boundingSphere),er.applyMatrix4(i),e.ray.intersectsSphere(er)!==!1))for(let s=0;s<r;s++){this.getMatrixAt(s,Ai),Pc.multiplyMatrices(i,Ai),ji.matrixWorld=Pc,ji.raycast(e,$r);for(let a=0,o=$r.length;a<o;a++){const l=$r[a];l.instanceId=s,l.object=this,t.push(l)}$r.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Lc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){const i=t.morphTargetInfluences,r=i.length+1;this.morphTexture===null&&(this.morphTexture=new zd(new Float32Array(r*this.count),r,this.count,Uo,cn));const s=this.morphTexture.source.data.data;let a=0;for(let c=0;c<i.length;c++)a+=i[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=r*e;return s[l]=o,s.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const ri=new Wi,pf=new Ye(.5,.5),qr=new k;class _r{constructor(e=new Wn,t=new Wn,i=new Wn,r=new Wn,s=new Wn,a=new Wn){this.planes=[e,t,i,r,s,a]}set(e,t,i,r,s,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(r),o[4].copy(s),o[5].copy(a),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=ln,i=!1){const r=this.planes,s=e.elements,a=s[0],o=s[1],l=s[2],c=s[3],d=s[4],f=s[5],u=s[6],p=s[7],g=s[8],_=s[9],x=s[10],h=s[11],v=s[12],E=s[13],S=s[14],A=s[15];if(r[0].setComponents(c-a,p-d,h-g,A-v).normalize(),r[1].setComponents(c+a,p+d,h+g,A+v).normalize(),r[2].setComponents(c+o,p+f,h+_,A+E).normalize(),r[3].setComponents(c-o,p-f,h-_,A-E).normalize(),i)r[4].setComponents(l,u,x,S).normalize(),r[5].setComponents(c-l,p-u,h-x,A-S).normalize();else if(r[4].setComponents(c-l,p-u,h-x,A-S).normalize(),t===ln)r[5].setComponents(c+l,p+u,h+x,A+S).normalize();else if(t===xr)r[5].setComponents(l,u,x,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ri.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ri.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ri)}intersectsSprite(e){ri.center.set(0,0,0);const t=pf.distanceTo(e.center);return ri.radius=.7071067811865476+t,ri.applyMatrix4(e.matrixWorld),this.intersectsSphere(ri)}intersectsSphere(e){const t=this.planes,i=e.center,r=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(i)<r)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const r=t[i];if(qr.x=r.normal.x>0?e.max.x:e.min.x,qr.y=r.normal.y>0?e.max.y:e.min.y,qr.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(qr)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const Ic=new lt;class Ho{constructor(){this.coordinateSystem=ln,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,i=this._frustums;for(let r=0;r<t.length;r++){const s=t[r];Ic.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),i[r]===void 0&&(i[r]=new _r),i[r].setFromProjectionMatrix(Ic,s.coordinateSystem,s.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,i=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new _r),t[r].copy(i[r]);return this._count=e._count,this}clone(){return new Ho().copy(this)}}class kd extends Xi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Fe(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const Es=new k,ws=new k,Nc=new lt,tr=new Bd,Yr=new Wi,oa=new k,Uc=new k;class mf extends At{constructor(e=new Zt,t=new kd){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,i=[0];for(let r=1,s=t.count;r<s;r++)Es.fromBufferAttribute(t,r-1),ws.fromBufferAttribute(t,r),i[r]=i[r-1],i[r]+=Es.distanceTo(ws);e.setAttribute("lineDistance",new yt(i,1))}else Be("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const i=this.geometry,r=this.matrixWorld,s=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Yr.copy(i.boundingSphere),Yr.applyMatrix4(r),Yr.radius+=s,e.ray.intersectsSphere(Yr)===!1)return;Nc.copy(r).invert(),tr.copy(e.ray).applyMatrix4(Nc);const o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,d=i.index,u=i.attributes.position;if(d!==null){const p=Math.max(0,a.start),g=Math.min(d.count,a.start+a.count);for(let _=p,x=g-1;_<x;_+=c){const h=d.getX(_),v=d.getX(_+1),E=Kr(this,e,tr,l,h,v,_);E&&t.push(E)}if(this.isLineLoop){const _=d.getX(g-1),x=d.getX(p),h=Kr(this,e,tr,l,_,x,g-1);h&&t.push(h)}}else{const p=Math.max(0,a.start),g=Math.min(u.count,a.start+a.count);for(let _=p,x=g-1;_<x;_+=c){const h=Kr(this,e,tr,l,_,_+1,_);h&&t.push(h)}if(this.isLineLoop){const _=Kr(this,e,tr,l,g-1,p,g-1);_&&t.push(_)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const r=t[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}}function Kr(n,e,t,i,r,s,a){const o=n.geometry.attributes.position;if(Es.fromBufferAttribute(o,r),ws.fromBufferAttribute(o,s),t.distanceSqToSegment(Es,ws,oa,Uc)>i)return;oa.applyMatrix4(n.matrixWorld);const c=e.ray.origin.distanceTo(oa);if(!(c<e.near||c>e.far))return{distance:c,point:Uc.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}const Fc=new k,Oc=new k;class gf extends mf{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,i=[];for(let r=0,s=t.count;r<s;r+=2)Fc.fromBufferAttribute(t,r),Oc.fromBufferAttribute(t,r+1),i[r]=r===0?0:i[r-1],i[r+1]=i[r]+Fc.distanceTo(Oc);e.setAttribute("lineDistance",new yt(i,1))}else Be("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Gd extends kt{constructor(e=[],t=Bi,i,r,s,a,o,l,c,d){super(e,t,i,r,s,a,o,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class ki extends kt{constructor(e,t,i=Mn,r,s,a,o=Dt,l=Dt,c,d=Kn,f=1){if(d!==Kn&&d!==qn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const u={width:e,height:t,depth:f};super(u,r,s,a,o,l,d,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new ko(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class Hd extends ki{constructor(e,t=Mn,i=Bi,r,s,a=Dt,o=Dt,l,c=Kn){const d={width:e,height:e,depth:1},f=[d,d,d,d,d,d];super(e,e,t,i,r,s,a,o,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class Vd extends kt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class bn extends Zt{constructor(e=1,t=1,i=1,r=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:r,heightSegments:s,depthSegments:a};const o=this;r=Math.floor(r),s=Math.floor(s),a=Math.floor(a);const l=[],c=[],d=[],f=[];let u=0,p=0;g("z","y","x",-1,-1,i,t,e,a,s,0),g("z","y","x",1,-1,i,t,-e,a,s,1),g("x","z","y",1,1,e,i,t,r,a,2),g("x","z","y",1,-1,e,i,-t,r,a,3),g("x","y","z",1,-1,e,t,i,r,s,4),g("x","y","z",-1,-1,e,t,-i,r,s,5),this.setIndex(l),this.setAttribute("position",new yt(c,3)),this.setAttribute("normal",new yt(d,3)),this.setAttribute("uv",new yt(f,2));function g(_,x,h,v,E,S,A,y,m,M,R){const T=S/m,L=A/M,P=S/2,I=A/2,D=y/2,O=m+1,W=M+1;let z=0,$=0;const U=new k;for(let X=0;X<W;X++){const Y=X*L-I;for(let ne=0;ne<O;ne++){const De=ne*T-P;U[_]=De*v,U[x]=Y*E,U[h]=D,c.push(U.x,U.y,U.z),U[_]=0,U[x]=0,U[h]=y>0?1:-1,d.push(U.x,U.y,U.z),f.push(ne/m),f.push(1-X/M),z+=1}}for(let X=0;X<M;X++)for(let Y=0;Y<m;Y++){const ne=u+Y+O*X,De=u+Y+O*(X+1),K=u+(Y+1)+O*(X+1),ce=u+(Y+1)+O*X;l.push(ne,De,ce),l.push(De,K,ce),$+=6}o.addGroup(p,$,R),p+=$,u+=z}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new bn(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class yr extends Zt{constructor(e=1,t=1,i=1,r=32,s=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:r,heightSegments:s,openEnded:a,thetaStart:o,thetaLength:l};const c=this;r=Math.floor(r),s=Math.floor(s);const d=[],f=[],u=[],p=[];let g=0;const _=[],x=i/2;let h=0;v(),a===!1&&(e>0&&E(!0),t>0&&E(!1)),this.setIndex(d),this.setAttribute("position",new yt(f,3)),this.setAttribute("normal",new yt(u,3)),this.setAttribute("uv",new yt(p,2));function v(){const S=new k,A=new k;let y=0;const m=(t-e)/i;for(let M=0;M<=s;M++){const R=[],T=M/s,L=T*(t-e)+e;for(let P=0;P<=r;P++){const I=P/r,D=I*l+o,O=Math.sin(D),W=Math.cos(D);A.x=L*O,A.y=-T*i+x,A.z=L*W,f.push(A.x,A.y,A.z),S.set(O,m,W).normalize(),u.push(S.x,S.y,S.z),p.push(I,1-T),R.push(g++)}_.push(R)}for(let M=0;M<r;M++)for(let R=0;R<s;R++){const T=_[R][M],L=_[R+1][M],P=_[R+1][M+1],I=_[R][M+1];(e>0||R!==0)&&(d.push(T,L,I),y+=3),(t>0||R!==s-1)&&(d.push(L,P,I),y+=3)}c.addGroup(h,y,0),h+=y}function E(S){const A=g,y=new Ye,m=new k;let M=0;const R=S===!0?e:t,T=S===!0?1:-1;for(let P=1;P<=r;P++)f.push(0,x*T,0),u.push(0,T,0),p.push(.5,.5),g++;const L=g;for(let P=0;P<=r;P++){const D=P/r*l+o,O=Math.cos(D),W=Math.sin(D);m.x=R*W,m.y=x*T,m.z=R*O,f.push(m.x,m.y,m.z),u.push(0,T,0),y.x=O*.5+.5,y.y=W*.5*T+.5,p.push(y.x,y.y),g++}for(let P=0;P<r;P++){const I=A+P,D=L+P;S===!0?d.push(D,D+1,I):d.push(D+1,D,I),M+=3}c.addGroup(h,M,S===!0?1:2),h+=M}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new yr(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Vo extends yr{constructor(e=1,t=1,i=32,r=1,s=!1,a=0,o=Math.PI*2){super(0,e,t,i,r,s,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:r,openEnded:s,thetaStart:a,thetaLength:o}}static fromJSON(e){return new Vo(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class br extends Zt{constructor(e=[],t=[],i=1,r=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:r};const s=[],a=[];o(r),c(i),d(),this.setAttribute("position",new yt(s,3)),this.setAttribute("normal",new yt(s.slice(),3)),this.setAttribute("uv",new yt(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(v){const E=new k,S=new k,A=new k;for(let y=0;y<t.length;y+=3)p(t[y+0],E),p(t[y+1],S),p(t[y+2],A),l(E,S,A,v)}function l(v,E,S,A){const y=A+1,m=[];for(let M=0;M<=y;M++){m[M]=[];const R=v.clone().lerp(S,M/y),T=E.clone().lerp(S,M/y),L=y-M;for(let P=0;P<=L;P++)P===0&&M===y?m[M][P]=R:m[M][P]=R.clone().lerp(T,P/L)}for(let M=0;M<y;M++)for(let R=0;R<2*(y-M)-1;R++){const T=Math.floor(R/2);R%2===0?(u(m[M][T+1]),u(m[M+1][T]),u(m[M][T])):(u(m[M][T+1]),u(m[M+1][T+1]),u(m[M+1][T]))}}function c(v){const E=new k;for(let S=0;S<s.length;S+=3)E.x=s[S+0],E.y=s[S+1],E.z=s[S+2],E.normalize().multiplyScalar(v),s[S+0]=E.x,s[S+1]=E.y,s[S+2]=E.z}function d(){const v=new k;for(let E=0;E<s.length;E+=3){v.x=s[E+0],v.y=s[E+1],v.z=s[E+2];const S=x(v)/2/Math.PI+.5,A=h(v)/Math.PI+.5;a.push(S,1-A)}g(),f()}function f(){for(let v=0;v<a.length;v+=6){const E=a[v+0],S=a[v+2],A=a[v+4],y=Math.max(E,S,A),m=Math.min(E,S,A);y>.9&&m<.1&&(E<.2&&(a[v+0]+=1),S<.2&&(a[v+2]+=1),A<.2&&(a[v+4]+=1))}}function u(v){s.push(v.x,v.y,v.z)}function p(v,E){const S=v*3;E.x=e[S+0],E.y=e[S+1],E.z=e[S+2]}function g(){const v=new k,E=new k,S=new k,A=new k,y=new Ye,m=new Ye,M=new Ye;for(let R=0,T=0;R<s.length;R+=9,T+=6){v.set(s[R+0],s[R+1],s[R+2]),E.set(s[R+3],s[R+4],s[R+5]),S.set(s[R+6],s[R+7],s[R+8]),y.set(a[T+0],a[T+1]),m.set(a[T+2],a[T+3]),M.set(a[T+4],a[T+5]),A.copy(v).add(E).add(S).divideScalar(3);const L=x(A);_(y,T+0,v,L),_(m,T+2,E,L),_(M,T+4,S,L)}}function _(v,E,S,A){A<0&&v.x===1&&(a[E]=v.x-1),S.x===0&&S.z===0&&(a[E]=A/2/Math.PI+.5)}function x(v){return Math.atan2(v.z,-v.x)}function h(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new br(e.vertices,e.indices,e.radius,e.detail)}}class Wo extends br{constructor(e=1,t=0){const i=(1+Math.sqrt(5))/2,r=1/i,s=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-r,-i,0,-r,i,0,r,-i,0,r,i,-r,-i,0,-r,i,0,r,-i,0,r,i,0,-i,0,-r,i,0,-r,-i,0,r,i,0,r],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(s,a,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Wo(e.radius,e.detail)}}class Xo extends br{constructor(e=1,t=0){const i=(1+Math.sqrt(5))/2,r=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(r,s,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Xo(e.radius,e.detail)}}class $o extends br{constructor(e=1,t=0){const i=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],r=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(i,r,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new $o(e.radius,e.detail)}}class Er extends Zt{constructor(e=1,t=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:r};const s=e/2,a=t/2,o=Math.floor(i),l=Math.floor(r),c=o+1,d=l+1,f=e/o,u=t/l,p=[],g=[],_=[],x=[];for(let h=0;h<d;h++){const v=h*u-a;for(let E=0;E<c;E++){const S=E*f-s;g.push(S,-v,0),_.push(0,0,1),x.push(E/o),x.push(1-h/l)}}for(let h=0;h<l;h++)for(let v=0;v<o;v++){const E=v+c*h,S=v+c*(h+1),A=v+1+c*(h+1),y=v+1+c*h;p.push(E,S,y),p.push(S,A,y)}this.setIndex(p),this.setAttribute("position",new yt(g,3)),this.setAttribute("normal",new yt(_,3)),this.setAttribute("uv",new yt(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Er(e.width,e.height,e.widthSegments,e.heightSegments)}}function Gi(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const r=n[t][i];if(Bc(r))r.isRenderTargetTexture?(Be("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=r.clone();else if(Array.isArray(r))if(Bc(r[0])){const s=[];for(let a=0,o=r.length;a<o;a++)s[a]=r[a].clone();e[t][i]=s}else e[t][i]=r.slice();else e[t][i]=r}}return e}function zt(n){const e={};for(let t=0;t<n.length;t++){const i=Gi(n[t]);for(const r in i)e[r]=i[r]}return e}function Bc(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function xf(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Wd(n){const e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Qe.workingColorSpace}const _f={clone:Gi,merge:zt};var vf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Sf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class hi extends Xi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=vf,this.fragmentShader=Sf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Gi(e.uniforms),this.uniformsGroups=xf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const r in this.uniforms){const a=this.uniforms[r].value;a&&a.isTexture?t.uniforms[r]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[r]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[r]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[r]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[r]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[r]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[r]={type:"m4",value:a.toArray()}:t.uniforms[r]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const r in this.extensions)this.extensions[r]===!0&&(i[r]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const i in e.uniforms){const r=e.uniforms[i];switch(this.uniforms[i]={},r.type){case"t":this.uniforms[i].value=t[r.value]||null;break;case"c":this.uniforms[i].value=new Fe().setHex(r.value);break;case"v2":this.uniforms[i].value=new Ye().fromArray(r.value);break;case"v3":this.uniforms[i].value=new k().fromArray(r.value);break;case"v4":this.uniforms[i].value=new _t().fromArray(r.value);break;case"m3":this.uniforms[i].value=new He().fromArray(r.value);break;case"m4":this.uniforms[i].value=new lt().fromArray(r.value);break;default:this.uniforms[i].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class Mf extends hi{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class dn extends Xi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Fe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Fe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=lo,this.normalScale=new Ye(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Zn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class yf extends Xi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Ah,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class bf extends Xi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class Xd extends At{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Fe(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class $d extends Xd{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(At.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Fe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const ca=new lt,zc=new k,kc=new k;class Ef{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ye(512,512),this.mapType=Kt,this.map=null,this.mapPass=null,this.matrix=new lt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new _r,this._frameExtents=new Ye(1,1),this._viewportCount=1,this._viewports=[new _t(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;zc.setFromMatrixPosition(e.matrixWorld),t.position.copy(zc),kc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(kc),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,r){ca.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(ca,e.coordinateSystem,e.reversedDepth);const s=this._frameExtents,a=r?r.z/s.x:1,o=r?r.w/s.y:1,l=r?r.x/s.x:0,c=r?r.y/s.y:0;e.coordinateSystem===xr||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(ca)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const Zr=new k,Jr=new pi,fn=new k;class qd extends At{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new lt,this.projectionMatrix=new lt,this.projectionMatrixInverse=new lt,this.coordinateSystem=ln,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Zr,Jr,fn),fn.x===1&&fn.y===1&&fn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Zr,Jr,fn.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(Zr,Jr,fn),fn.x===1&&fn.y===1&&fn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Zr,Jr,fn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const Vn=new k,Gc=new Ye,Hc=new Ye;class Yt extends qd{constructor(e=50,t=1,i=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=uo*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(zs*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return uo*2*Math.atan(Math.tan(zs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Vn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Vn.x,Vn.y).multiplyScalar(-e/Vn.z),Vn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Vn.x,Vn.y).multiplyScalar(-e/Vn.z)}getViewSize(e,t){return this.getViewBounds(e,Gc,Hc),t.subVectors(Hc,Gc)}setViewOffset(e,t,i,r,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(zs*.5*this.fov)/this.zoom,i=2*t,r=this.aspect*i,s=-.5*r;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;s+=a.offsetX*r/l,t-=a.offsetY*i/c,r*=a.width/l,i*=a.height/c}const o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class Yd extends qd{constructor(e=-1,t=1,i=1,r=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=r,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,r,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,r=(this.top+this.bottom)/2;let s=i-e,a=i+e,o=r+t,l=r-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,a=s+c*this.view.width,o-=d*this.view.offsetY,l=o-d*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class wf extends Ef{constructor(){super(new Yd(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Kd extends Xd{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(At.DEFAULT_UP),this.updateMatrix(),this.target=new At,this.shadow=new wf}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const Ri=-90,Ci=1;class ho extends At{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const r=new Yt(Ri,Ci,e,t);r.layers=this.layers,this.add(r);const s=new Yt(Ri,Ci,e,t);s.layers=this.layers,this.add(s);const a=new Yt(Ri,Ci,e,t);a.layers=this.layers,this.add(a);const o=new Yt(Ri,Ci,e,t);o.layers=this.layers,this.add(o);const l=new Yt(Ri,Ci,e,t);l.layers=this.layers,this.add(l);const c=new Yt(Ri,Ci,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,r,s,a,o,l]=t;for(const c of t)this.remove(c);if(e===ln)i.up.set(0,1,0),i.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===xr)i.up.set(0,-1,0),i.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[s,a,o,l,c,d]=this.children,f=e.getRenderTarget(),u=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const _=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let x=!1;e.isWebGLRenderer===!0?x=e.state.buffers.depth.getReversed():x=e.reversedDepthBuffer,e.setRenderTarget(i,0,r),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(i,1,r),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,2,r),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,3,r),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,r),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=_,e.setRenderTarget(i,5,r),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,d),e.setRenderTarget(f,u,p),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class Tf extends Yt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}class Af extends gf{constructor(e=10,t=10,i=4473924,r=8947848){i=new Fe(i),r=new Fe(r);const s=t/2,a=e/t,o=e/2,l=[],c=[];for(let u=0,p=0,g=-o;u<=t;u++,g+=a){l.push(-o,0,g,o,0,g),l.push(g,0,-o,g,0,o);const _=u===s?i:r;_.toArray(c,p),p+=3,_.toArray(c,p),p+=3,_.toArray(c,p),p+=3,_.toArray(c,p),p+=3}const d=new Zt;d.setAttribute("position",new yt(l,3)),d.setAttribute("color",new yt(c,3));const f=new kd({vertexColors:!0,toneMapped:!1});super(d,f),this.type="GridHelper"}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}}function Vc(n,e,t,i){const r=Rf(i);switch(t){case Ad:return n*e;case Uo:return n*e/r.components*r.byteLength;case Fo:return n*e/r.components*r.byteLength;case ui:return n*e*2/r.components*r.byteLength;case Oo:return n*e*2/r.components*r.byteLength;case Rd:return n*e*3/r.components*r.byteLength;case _n:return n*e*4/r.components*r.byteLength;case Bo:return n*e*4/r.components*r.byteLength;case ds:case us:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case hs:case fs:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Na:case Fa:return Math.max(n,16)*Math.max(e,8)/4;case Ia:case Ua:return Math.max(n,8)*Math.max(e,8)/2;case Oa:case Ba:case ka:case Ga:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case za:case vs:case Ha:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Va:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Wa:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Xa:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case $a:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case qa:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Ya:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Ka:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Za:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Ja:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Qa:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case ja:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case eo:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case to:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case no:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case io:case ro:case so:return Math.ceil(n/4)*Math.ceil(e/4)*16;case ao:case oo:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Ss:case co:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Rf(n){switch(n){case Kt:case bd:return{byteLength:1,components:1};case gr:case Ed:case yn:return{byteLength:2,components:1};case Io:case No:return{byteLength:2,components:4};case Mn:case Do:case cn:return{byteLength:4,components:1};case wd:case Td:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Po}}));typeof window<"u"&&(window.__THREE__?Be("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Po);function Zd(){let n=null,e=!1,t=null,i=null;function r(s,a){i=n.requestAnimationFrame(r),t(s,a)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(r),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){n=s}}}function Cf(n){const e=new WeakMap;function t(o,l){const c=o.array,d=o.usage,f=c.byteLength,u=n.createBuffer();n.bindBuffer(l,u),n.bufferData(l,c,d),o.onUploadCallback();let p;if(c instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=n.SHORT;else if(c instanceof Uint32Array)p=n.UNSIGNED_INT;else if(c instanceof Int32Array)p=n.INT;else if(c instanceof Int8Array)p=n.BYTE;else if(c instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:f}}function i(o,l,c){const d=l.array,f=l.updateRanges;if(n.bindBuffer(c,o),f.length===0)n.bufferSubData(c,0,d);else{f.sort((p,g)=>p.start-g.start);let u=0;for(let p=1;p<f.length;p++){const g=f[u],_=f[p];_.start<=g.start+g.count+1?g.count=Math.max(g.count,_.start+_.count-g.start):(++u,f[u]=_)}f.length=u+1;for(let p=0,g=f.length;p<g;p++){const _=f[p];n.bufferSubData(c,_.start*d.BYTES_PER_ELEMENT,d,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const d=e.get(o);(!d||d.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:r,remove:s,update:a}}var Lf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Pf=`#ifdef USE_ALPHAHASH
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
#endif`,Df=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,If=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Nf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Uf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Ff=`#ifdef USE_AOMAP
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
#endif`,Of=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Bf=`#ifdef USE_BATCHING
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
#endif`,zf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,kf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Gf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Hf=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Vf=`#ifdef USE_IRIDESCENCE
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
#endif`,Wf=`#ifdef USE_BUMPMAP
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
#endif`,Xf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,$f=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,qf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Yf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Kf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Zf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Jf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Qf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,jf=`#define PI 3.141592653589793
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
} // validated`,ep=`vec3 transformedNormal = objectNormal;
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
#endif`,tp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,np=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ip=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,rp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,sp="gl_FragColor = linearToOutputTexel( gl_FragColor );",ap=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,op=`#ifdef USE_ENVMAP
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
#endif`,cp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,lp=`#ifdef USE_ENVMAP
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
#endif`,dp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,up=`#ifdef USE_ENVMAP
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
#endif`,hp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,pp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,mp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gp=`#ifdef USE_GRADIENTMAP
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
}`,xp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,_p=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,vp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Sp=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Mp=`#ifdef USE_ENVMAP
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
#endif`,yp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,bp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ep=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,wp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Tp=`PhysicalMaterial material;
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
#endif`,Ap=`uniform sampler2D dfgLUT;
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
}`,Rp=`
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
#endif`,Cp=`#if defined( RE_IndirectDiffuse )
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
#endif`,Lp=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Pp=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Dp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ip=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Np=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Up=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Fp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Op=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Bp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,zp=`#if defined( USE_POINTS_UV )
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
#endif`,kp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Gp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Hp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Vp=`#if defined( USE_MORPHCOLORS )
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
#endif`,Wp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Xp=`#ifdef USE_MORPHTARGETS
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
#endif`,$p=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,qp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Yp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Kp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Zp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Jp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Qp=`#ifdef USE_NORMALMAP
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
#endif`,jp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,em=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,tm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,nm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,im=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,rm=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,sm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,am=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,om=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,cm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,lm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,dm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,um=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,hm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,fm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,pm=`float getShadowMask() {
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
}`,mm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,gm=`#ifdef USE_SKINNING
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
#endif`,xm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,_m=`#ifdef USE_SKINNING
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
#endif`,vm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Sm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Mm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,ym=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,bm=`#ifdef USE_TRANSMISSION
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
#endif`,Em=`#ifdef USE_TRANSMISSION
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
#endif`,wm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Tm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Am=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Rm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Cm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Lm=`uniform sampler2D t2D;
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
}`,Pm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Dm=`uniform float backgroundBlurriness;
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
}`,Im=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Nm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Um=`#include <common>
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
}`,Fm=`#if DEPTH_PACKING == 3200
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
}`,Om=`#define DISTANCE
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
}`,Bm=`#define DISTANCE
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
}`,zm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,km=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Gm=`uniform float scale;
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
}`,Hm=`uniform vec3 diffuse;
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
}`,Vm=`#include <common>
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
}`,Wm=`uniform vec3 diffuse;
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
}`,Xm=`#define LAMBERT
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
}`,$m=`#define LAMBERT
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
}`,qm=`#define MATCAP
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
}`,Ym=`#define MATCAP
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
}`,Km=`#define NORMAL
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
}`,Zm=`#define NORMAL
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
}`,Jm=`#define PHONG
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
}`,Qm=`#define PHONG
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
}`,jm=`#define STANDARD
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
}`,eg=`#define STANDARD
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
}`,tg=`#define TOON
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
}`,ng=`#define TOON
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
}`,ig=`uniform float size;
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
}`,rg=`uniform vec3 diffuse;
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
}`,sg=`#include <common>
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
}`,ag=`uniform vec3 color;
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
}`,og=`uniform float rotation;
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
}`,cg=`uniform vec3 diffuse;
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
}`,We={alphahash_fragment:Lf,alphahash_pars_fragment:Pf,alphamap_fragment:Df,alphamap_pars_fragment:If,alphatest_fragment:Nf,alphatest_pars_fragment:Uf,aomap_fragment:Ff,aomap_pars_fragment:Of,batching_pars_vertex:Bf,batching_vertex:zf,begin_vertex:kf,beginnormal_vertex:Gf,bsdfs:Hf,iridescence_fragment:Vf,bumpmap_pars_fragment:Wf,clipping_planes_fragment:Xf,clipping_planes_pars_fragment:$f,clipping_planes_pars_vertex:qf,clipping_planes_vertex:Yf,color_fragment:Kf,color_pars_fragment:Zf,color_pars_vertex:Jf,color_vertex:Qf,common:jf,defaultnormal_vertex:ep,displacementmap_pars_vertex:tp,displacementmap_vertex:np,emissivemap_fragment:ip,emissivemap_pars_fragment:rp,colorspace_fragment:sp,colorspace_pars_fragment:ap,envmap_fragment:op,envmap_common_pars_fragment:cp,envmap_pars_fragment:lp,envmap_pars_vertex:dp,envmap_physical_pars_fragment:Mp,envmap_vertex:up,fog_vertex:hp,fog_pars_vertex:fp,fog_fragment:pp,fog_pars_fragment:mp,gradientmap_pars_fragment:gp,lightmap_pars_fragment:xp,lights_lambert_fragment:_p,lights_lambert_pars_fragment:vp,lights_pars_begin:Sp,lights_toon_fragment:yp,lights_toon_pars_fragment:bp,lights_phong_fragment:Ep,lights_phong_pars_fragment:wp,lights_physical_fragment:Tp,lights_physical_pars_fragment:Ap,lights_fragment_begin:Rp,lights_fragment_maps:Cp,lights_fragment_end:Lp,lightprobes_pars_fragment:Pp,logdepthbuf_fragment:Dp,logdepthbuf_pars_fragment:Ip,logdepthbuf_pars_vertex:Np,logdepthbuf_vertex:Up,map_fragment:Fp,map_pars_fragment:Op,map_particle_fragment:Bp,map_particle_pars_fragment:zp,metalnessmap_fragment:kp,metalnessmap_pars_fragment:Gp,morphinstance_vertex:Hp,morphcolor_vertex:Vp,morphnormal_vertex:Wp,morphtarget_pars_vertex:Xp,morphtarget_vertex:$p,normal_fragment_begin:qp,normal_fragment_maps:Yp,normal_pars_fragment:Kp,normal_pars_vertex:Zp,normal_vertex:Jp,normalmap_pars_fragment:Qp,clearcoat_normal_fragment_begin:jp,clearcoat_normal_fragment_maps:em,clearcoat_pars_fragment:tm,iridescence_pars_fragment:nm,opaque_fragment:im,packing:rm,premultiplied_alpha_fragment:sm,project_vertex:am,dithering_fragment:om,dithering_pars_fragment:cm,roughnessmap_fragment:lm,roughnessmap_pars_fragment:dm,shadowmap_pars_fragment:um,shadowmap_pars_vertex:hm,shadowmap_vertex:fm,shadowmask_pars_fragment:pm,skinbase_vertex:mm,skinning_pars_vertex:gm,skinning_vertex:xm,skinnormal_vertex:_m,specularmap_fragment:vm,specularmap_pars_fragment:Sm,tonemapping_fragment:Mm,tonemapping_pars_fragment:ym,transmission_fragment:bm,transmission_pars_fragment:Em,uv_pars_fragment:wm,uv_pars_vertex:Tm,uv_vertex:Am,worldpos_vertex:Rm,background_vert:Cm,background_frag:Lm,backgroundCube_vert:Pm,backgroundCube_frag:Dm,cube_vert:Im,cube_frag:Nm,depth_vert:Um,depth_frag:Fm,distance_vert:Om,distance_frag:Bm,equirect_vert:zm,equirect_frag:km,linedashed_vert:Gm,linedashed_frag:Hm,meshbasic_vert:Vm,meshbasic_frag:Wm,meshlambert_vert:Xm,meshlambert_frag:$m,meshmatcap_vert:qm,meshmatcap_frag:Ym,meshnormal_vert:Km,meshnormal_frag:Zm,meshphong_vert:Jm,meshphong_frag:Qm,meshphysical_vert:jm,meshphysical_frag:eg,meshtoon_vert:tg,meshtoon_frag:ng,points_vert:ig,points_frag:rg,shadow_vert:sg,shadow_frag:ag,sprite_vert:og,sprite_frag:cg},Se={common:{diffuse:{value:new Fe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new He}},envmap:{envMap:{value:null},envMapRotation:{value:new He},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new He}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new He}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new He},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new He},normalScale:{value:new Ye(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new He},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new He}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new He}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new He}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Fe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Fe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0},uvTransform:{value:new He}},sprite:{diffuse:{value:new Fe(16777215)},opacity:{value:1},center:{value:new Ye(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}}},xn={basic:{uniforms:zt([Se.common,Se.specularmap,Se.envmap,Se.aomap,Se.lightmap,Se.fog]),vertexShader:We.meshbasic_vert,fragmentShader:We.meshbasic_frag},lambert:{uniforms:zt([Se.common,Se.specularmap,Se.envmap,Se.aomap,Se.lightmap,Se.emissivemap,Se.bumpmap,Se.normalmap,Se.displacementmap,Se.fog,Se.lights,{emissive:{value:new Fe(0)},envMapIntensity:{value:1}}]),vertexShader:We.meshlambert_vert,fragmentShader:We.meshlambert_frag},phong:{uniforms:zt([Se.common,Se.specularmap,Se.envmap,Se.aomap,Se.lightmap,Se.emissivemap,Se.bumpmap,Se.normalmap,Se.displacementmap,Se.fog,Se.lights,{emissive:{value:new Fe(0)},specular:{value:new Fe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:We.meshphong_vert,fragmentShader:We.meshphong_frag},standard:{uniforms:zt([Se.common,Se.envmap,Se.aomap,Se.lightmap,Se.emissivemap,Se.bumpmap,Se.normalmap,Se.displacementmap,Se.roughnessmap,Se.metalnessmap,Se.fog,Se.lights,{emissive:{value:new Fe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:We.meshphysical_vert,fragmentShader:We.meshphysical_frag},toon:{uniforms:zt([Se.common,Se.aomap,Se.lightmap,Se.emissivemap,Se.bumpmap,Se.normalmap,Se.displacementmap,Se.gradientmap,Se.fog,Se.lights,{emissive:{value:new Fe(0)}}]),vertexShader:We.meshtoon_vert,fragmentShader:We.meshtoon_frag},matcap:{uniforms:zt([Se.common,Se.bumpmap,Se.normalmap,Se.displacementmap,Se.fog,{matcap:{value:null}}]),vertexShader:We.meshmatcap_vert,fragmentShader:We.meshmatcap_frag},points:{uniforms:zt([Se.points,Se.fog]),vertexShader:We.points_vert,fragmentShader:We.points_frag},dashed:{uniforms:zt([Se.common,Se.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:We.linedashed_vert,fragmentShader:We.linedashed_frag},depth:{uniforms:zt([Se.common,Se.displacementmap]),vertexShader:We.depth_vert,fragmentShader:We.depth_frag},normal:{uniforms:zt([Se.common,Se.bumpmap,Se.normalmap,Se.displacementmap,{opacity:{value:1}}]),vertexShader:We.meshnormal_vert,fragmentShader:We.meshnormal_frag},sprite:{uniforms:zt([Se.sprite,Se.fog]),vertexShader:We.sprite_vert,fragmentShader:We.sprite_frag},background:{uniforms:{uvTransform:{value:new He},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:We.background_vert,fragmentShader:We.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new He}},vertexShader:We.backgroundCube_vert,fragmentShader:We.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:We.cube_vert,fragmentShader:We.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:We.equirect_vert,fragmentShader:We.equirect_frag},distance:{uniforms:zt([Se.common,Se.displacementmap,{referencePosition:{value:new k},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:We.distance_vert,fragmentShader:We.distance_frag},shadow:{uniforms:zt([Se.lights,Se.fog,{color:{value:new Fe(0)},opacity:{value:1}}]),vertexShader:We.shadow_vert,fragmentShader:We.shadow_frag}};xn.physical={uniforms:zt([xn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new He},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new He},clearcoatNormalScale:{value:new Ye(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new He},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new He},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new He},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new He},sheen:{value:0},sheenColor:{value:new Fe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new He},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new He},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new He},transmissionSamplerSize:{value:new Ye},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new He},attenuationDistance:{value:0},attenuationColor:{value:new Fe(0)},specularColor:{value:new Fe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new He},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new He},anisotropyVector:{value:new Ye},anisotropyMap:{value:null},anisotropyMapTransform:{value:new He}}]),vertexShader:We.meshphysical_vert,fragmentShader:We.meshphysical_frag};const Qr={r:0,b:0,g:0},lg=new lt,Jd=new He;Jd.set(-1,0,0,0,1,0,0,0,1);function dg(n,e,t,i,r,s){const a=new Fe(0);let o=r===!0?0:1,l,c,d=null,f=0,u=null;function p(v){let E=v.isScene===!0?v.background:null;if(E&&E.isTexture){const S=v.backgroundBlurriness>0;E=e.get(E,S)}return E}function g(v){let E=!1;const S=p(v);S===null?x(a,o):S&&S.isColor&&(x(S,1),E=!0);const A=n.xr.getEnvironmentBlendMode();A==="additive"?t.buffers.color.setClear(0,0,0,1,s):A==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,s),(n.autoClear||E)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function _(v,E){const S=p(E);S&&S.isCubeTexture?(c===void 0&&(c=new Mt(new bn(1,1,1),new hi({name:"BackgroundCubeMaterial",uniforms:Gi(xn.backgroundCube.uniforms),vertexShader:xn.backgroundCube.vertexShader,fragmentShader:xn.backgroundCube.fragmentShader,side:Wt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(A,y,m){this.matrixWorld.copyPosition(m.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=S,c.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(lg.makeRotationFromEuler(E.backgroundRotation)).transpose(),S.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Jd),c.material.toneMapped=Qe.getTransfer(S.colorSpace)!==at,(d!==S||f!==S.version||u!==n.toneMapping)&&(c.material.needsUpdate=!0,d=S,f=S.version,u=n.toneMapping),c.layers.enableAll(),v.unshift(c,c.geometry,c.material,0,0,null)):S&&S.isTexture&&(l===void 0&&(l=new Mt(new Er(2,2),new hi({name:"BackgroundMaterial",uniforms:Gi(xn.background.uniforms),vertexShader:xn.background.vertexShader,fragmentShader:xn.background.fragmentShader,side:di,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=S,l.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,l.material.toneMapped=Qe.getTransfer(S.colorSpace)!==at,S.matrixAutoUpdate===!0&&S.updateMatrix(),l.material.uniforms.uvTransform.value.copy(S.matrix),(d!==S||f!==S.version||u!==n.toneMapping)&&(l.material.needsUpdate=!0,d=S,f=S.version,u=n.toneMapping),l.layers.enableAll(),v.unshift(l,l.geometry,l.material,0,0,null))}function x(v,E){v.getRGB(Qr,Wd(n)),t.buffers.color.setClear(Qr.r,Qr.g,Qr.b,E,s)}function h(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(v,E=1){a.set(v),o=E,x(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(v){o=v,x(a,o)},render:g,addToRenderList:_,dispose:h}}function ug(n,e){const t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},r=u(null);let s=r,a=!1;function o(L,P,I,D,O){let W=!1;const z=f(L,D,I,P);s!==z&&(s=z,c(s.object)),W=p(L,D,I,O),W&&g(L,D,I,O),O!==null&&e.update(O,n.ELEMENT_ARRAY_BUFFER),(W||a)&&(a=!1,S(L,P,I,D),O!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(O).buffer))}function l(){return n.createVertexArray()}function c(L){return n.bindVertexArray(L)}function d(L){return n.deleteVertexArray(L)}function f(L,P,I,D){const O=D.wireframe===!0;let W=i[P.id];W===void 0&&(W={},i[P.id]=W);const z=L.isInstancedMesh===!0?L.id:0;let $=W[z];$===void 0&&($={},W[z]=$);let U=$[I.id];U===void 0&&(U={},$[I.id]=U);let X=U[O];return X===void 0&&(X=u(l()),U[O]=X),X}function u(L){const P=[],I=[],D=[];for(let O=0;O<t;O++)P[O]=0,I[O]=0,D[O]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:I,attributeDivisors:D,object:L,attributes:{},index:null}}function p(L,P,I,D){const O=s.attributes,W=P.attributes;let z=0;const $=I.getAttributes();for(const U in $)if($[U].location>=0){const Y=O[U];let ne=W[U];if(ne===void 0&&(U==="instanceMatrix"&&L.instanceMatrix&&(ne=L.instanceMatrix),U==="instanceColor"&&L.instanceColor&&(ne=L.instanceColor)),Y===void 0||Y.attribute!==ne||ne&&Y.data!==ne.data)return!0;z++}return s.attributesNum!==z||s.index!==D}function g(L,P,I,D){const O={},W=P.attributes;let z=0;const $=I.getAttributes();for(const U in $)if($[U].location>=0){let Y=W[U];Y===void 0&&(U==="instanceMatrix"&&L.instanceMatrix&&(Y=L.instanceMatrix),U==="instanceColor"&&L.instanceColor&&(Y=L.instanceColor));const ne={};ne.attribute=Y,Y&&Y.data&&(ne.data=Y.data),O[U]=ne,z++}s.attributes=O,s.attributesNum=z,s.index=D}function _(){const L=s.newAttributes;for(let P=0,I=L.length;P<I;P++)L[P]=0}function x(L){h(L,0)}function h(L,P){const I=s.newAttributes,D=s.enabledAttributes,O=s.attributeDivisors;I[L]=1,D[L]===0&&(n.enableVertexAttribArray(L),D[L]=1),O[L]!==P&&(n.vertexAttribDivisor(L,P),O[L]=P)}function v(){const L=s.newAttributes,P=s.enabledAttributes;for(let I=0,D=P.length;I<D;I++)P[I]!==L[I]&&(n.disableVertexAttribArray(I),P[I]=0)}function E(L,P,I,D,O,W,z){z===!0?n.vertexAttribIPointer(L,P,I,O,W):n.vertexAttribPointer(L,P,I,D,O,W)}function S(L,P,I,D){_();const O=D.attributes,W=I.getAttributes(),z=P.defaultAttributeValues;for(const $ in W){const U=W[$];if(U.location>=0){let X=O[$];if(X===void 0&&($==="instanceMatrix"&&L.instanceMatrix&&(X=L.instanceMatrix),$==="instanceColor"&&L.instanceColor&&(X=L.instanceColor)),X!==void 0){const Y=X.normalized,ne=X.itemSize,De=e.get(X);if(De===void 0)continue;const K=De.buffer,ce=De.type,le=De.bytesPerElement,Me=ce===n.INT||ce===n.UNSIGNED_INT||X.gpuType===Do;if(X.isInterleavedBufferAttribute){const re=X.data,we=re.isInterleavedBuffer===!0?re.stride:re.itemSize,ke=X.offset;if(re.isInstancedInterleavedBuffer||re.isInstancedBufferAttribute){for(let ve=0;ve<U.locationSize;ve++)h(U.location+ve,re.meshPerAttribute);L.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=re.meshPerAttribute*re.count)}else for(let ve=0;ve<U.locationSize;ve++)x(U.location+ve);n.bindBuffer(n.ARRAY_BUFFER,K);for(let ve=0;ve<U.locationSize;ve++)E(U.location+ve,ne/U.locationSize,ce,Y,we*le,(ke+ne/U.locationSize*ve)*le,Me)}else{if(X.isInstancedBufferAttribute){for(let re=0;re<U.locationSize;re++)h(U.location+re,X.meshPerAttribute);L.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=X.meshPerAttribute*X.count)}else for(let re=0;re<U.locationSize;re++)x(U.location+re);n.bindBuffer(n.ARRAY_BUFFER,K);for(let re=0;re<U.locationSize;re++)E(U.location+re,ne/U.locationSize,ce,Y,ne*le,ne/U.locationSize*re*le,Me)}}else if(z!==void 0){const Y=z[$];if(Y!==void 0)switch(Y.length){case 2:n.vertexAttrib2fv(U.location,Y);break;case 3:n.vertexAttrib3fv(U.location,Y);break;case 4:n.vertexAttrib4fv(U.location,Y);break;default:n.vertexAttrib1fv(U.location,Y)}}}}v()}function A(){R();for(const L in i){const P=i[L];for(const I in P){const D=P[I];for(const O in D){const W=D[O];for(const z in W)d(W[z].object),delete W[z];delete D[O]}}delete i[L]}}function y(L){if(i[L.id]===void 0)return;const P=i[L.id];for(const I in P){const D=P[I];for(const O in D){const W=D[O];for(const z in W)d(W[z].object),delete W[z];delete D[O]}}delete i[L.id]}function m(L){for(const P in i){const I=i[P];for(const D in I){const O=I[D];if(O[L.id]===void 0)continue;const W=O[L.id];for(const z in W)d(W[z].object),delete W[z];delete O[L.id]}}}function M(L){for(const P in i){const I=i[P],D=L.isInstancedMesh===!0?L.id:0,O=I[D];if(O!==void 0){for(const W in O){const z=O[W];for(const $ in z)d(z[$].object),delete z[$];delete O[W]}delete I[D],Object.keys(I).length===0&&delete i[P]}}}function R(){T(),a=!0,s!==r&&(s=r,c(s.object))}function T(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:o,reset:R,resetDefaultState:T,dispose:A,releaseStatesOfGeometry:y,releaseStatesOfObject:M,releaseStatesOfProgram:m,initAttributes:_,enableAttribute:x,disableUnusedAttributes:v}}function hg(n,e,t){let i;function r(l){i=l}function s(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function a(l,c,d){d!==0&&(n.drawArraysInstanced(i,l,c,d),t.update(c,i,d))}function o(l,c,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,d);let u=0;for(let p=0;p<d;p++)u+=c[p];t.update(u,i,1)}this.setMode=r,this.render=s,this.renderInstances=a,this.renderMultiDraw=o}function fg(n,e,t,i){let r;function s(){if(r!==void 0)return r;if(e.has("EXT_texture_filter_anisotropic")===!0){const m=e.get("EXT_texture_filter_anisotropic");r=n.getParameter(m.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function a(m){return!(m!==_n&&i.convert(m)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(m){const M=m===yn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(m!==Kt&&m!==cn&&!M&&i.convert(m)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(m){if(m==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";m="mediump"}return m==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const d=l(c);d!==c&&(Be("WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);const f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=t.logarithmicDepthBuffer===!0&&f===!1;t.reversedDepthBuffer===!0&&f===!1&&Be("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&f===!0&&Be("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_TEXTURE_SIZE),x=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),h=n.getParameter(n.MAX_VERTEX_ATTRIBS),v=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),E=n.getParameter(n.MAX_VARYING_VECTORS),S=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),A=n.getParameter(n.MAX_SAMPLES),y=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:g,maxTextureSize:_,maxCubemapSize:x,maxAttributes:h,maxVertexUniforms:v,maxVaryings:E,maxFragmentUniforms:S,maxSamples:A,samples:y}}function pg(n){const e=this;let t=null,i=0,r=!1,s=!1;const a=new Wn,o=new He,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){const p=f.length!==0||u||i!==0||r;return r=u,i=f.length,p},this.beginShadows=function(){s=!0,d(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(f,u){t=d(f,u,0)},this.setState=function(f,u,p){const g=f.clippingPlanes,_=f.clipIntersection,x=f.clipShadows,h=n.get(f);if(!r||g===null||g.length===0||s&&!x)s?d(null):c();else{const v=s?0:i,E=v*4;let S=h.clippingState||null;l.value=S,S=d(g,u,E,p);for(let A=0;A!==E;++A)S[A]=t[A];h.clippingState=S,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function d(f,u,p,g){const _=f!==null?f.length:0;let x=null;if(_!==0){if(x=l.value,g!==!0||x===null){const h=p+_*4,v=u.matrixWorldInverse;o.getNormalMatrix(v),(x===null||x.length<h)&&(x=new Float32Array(h));for(let E=0,S=p;E!==_;++E,S+=4)a.copy(f[E]).applyMatrix4(v,o),a.normal.toArray(x,S),x[S+3]=a.constant}l.value=x,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,x}}class qo extends vn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},r=[i,i,i,i,i,i];this.texture=new Gd(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new bn(5,5,5),s=new hi({name:"CubemapFromEquirect",uniforms:Gi(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Wt,blending:Fi});s.uniforms.tEquirect.value=t;const a=new Mt(r,s),o=t.minFilter;return t.minFilter===$n&&(t.minFilter=Ht),new ho(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,r=!0){const s=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,r);e.setRenderTarget(s)}}const Wc=256,mg=3,gg=20,Qd=256,jd=16,xg=3,_g=new k,vg=new Fe;class Ts{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new ho(1,10,null),this._boxMesh=new Mt(new bn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,r=100,s={}){const{size:a=256,position:o=_g}=s,l=this._renderer;this._setSize(a);const c=this._allocateTarget(),d=this._getSourceTarget(!0);t>0&&(d.texture.mipmapsAutoUpdate=!1);const f=l.autoClear,u=l.autoClearColor,p=l.autoClearDepth,g=l.autoClearStencil,_=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,_===null&&(e.background=l.getClearColor(vg));const x=new ho(i,r,d);return x.position.copy(o),x.update(l,e),l.autoClear=f,l.autoClearColor=u,l.autoClearDepth=p,l.autoClearStencil=g,e.background=_,t>0&&(d.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=qc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=$c(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Wc,Gh(e))}_fromTexture(e,t){e.mapping===Bi||e.mapping===mr?this._setSize(e.image.length===0?Wc:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const i=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(i),i}_allocateTarget(){const e=this._cubeSize,t=Xc(e,!1,!1),i=Math.log2(e)-mg;for(let r=0;r<=i;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Xc(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,i){const r=this._boxMesh,s=this._cubeCamera;r.material=i,s.renderTarget=e,s.activeMipmapLevel=t;const a=e.width>>t;e.viewport.set(0,0,a,a),s.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Bi||e.mapping===mr?(this._cubemapMaterial===null&&(this._cubemapMaterial=qc()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=$c()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Sg(),this._integrationMaterial=Mg());const t=this._cubeSize,i=e.texture.mipmaps.length-1,r=this._ggxMaterial.uniforms;r.envMap.value=this._sourceTarget.texture;const s=this._integrationMaterial.uniforms;s.envMap.value=this._sourceTarget.texture,s.sourceLod.value=Math.log2(t/jd);for(let a=0;a<=i;a++){const o=Ts.lodToRoughness(a,i);if(a>i-xg)s.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{const l=o>0?Math.log2(t)+.5*Math.log2(6/(Qd*Math.pow(o,4)))+.5:0;r.roughness.value=o,r.lodBias.value=l,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=yg());const i=this._blurMaterial,r=i.uniforms,s=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=s.texture,this._renderCube(e,0,i),r.envMap.value=e.texture,this._renderCube(s,0,i)}}function Xc(n,e,t){return new qo(n,{minFilter:$n,generateMipmaps:e,type:yn,colorSpace:Ms,depthBuffer:t})}function wr(n,e,t){return new hi({name:n,uniforms:e,vertexShader:We.cube_vert,fragmentShader:t,side:Wt,blending:Fi,depthTest:!1,depthWrite:!1})}function Sg(){return wr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Qd}u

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
	`)}function Mg(){return wr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:jd}},`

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
	`)}function yg(){return wr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${gg}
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
	`)}function $c(){return wr("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function qc(){return wr("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function bg(n){let e=new WeakMap,t=new WeakMap,i=null;function r(u,p=!1){return u==null?null:p?a(u):s(u)}function s(u){if(u&&u.isTexture){const p=u.mapping;if(p===Us||p===Fs)if(e.has(u)){const g=e.get(u).texture;return o(g,u.mapping)}else{const g=u.image;if(g&&g.height>0){const _=new qo(g.height);return _.fromEquirectangularTexture(n,u),e.set(u,_),u.addEventListener("dispose",c),o(_.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){const p=u.mapping,g=p===Us||p===Fs,_=p===Bi||p===mr;if(g||_){let x=t.get(u);const h=x!==void 0?x.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==h)return i===null&&(i=new Ts(n)),x=g?i.fromEquirectangular(u,x):i.fromCubemap(u,x),x.texture.pmremVersion=u.pmremVersion,t.set(u,x),x.texture;if(x!==void 0)return x.texture;{const v=u.image;return g&&v&&v.height>0||_&&v&&l(v)?(i===null&&(i=new Ts(n)),x=g?i.fromEquirectangular(u):i.fromCubemap(u),x.texture.pmremVersion=u.pmremVersion,t.set(u,x),u.addEventListener("dispose",d),x.texture):null}}}return u}function o(u,p){return p===Us?u.mapping=Bi:p===Fs&&(u.mapping=mr),u}function l(u){let p=0;const g=6;for(let _=0;_<g;_++)u[_]!==void 0&&p++;return p===g}function c(u){const p=u.target;p.removeEventListener("dispose",c);const g=e.get(p);g!==void 0&&(e.delete(p),g.dispose())}function d(u){const p=u.target;p.removeEventListener("dispose",d);const g=t.get(p);g!==void 0&&(t.delete(p),g.dispose())}function f(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:r,dispose:f}}function Eg(n){const e={};function t(i){if(e[i]!==void 0)return e[i];const r=n.getExtension(i);return e[i]=r,r}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const r=t(i);return r===null&&ps("WebGLRenderer: "+i+" extension not supported."),r}}}function wg(n,e,t,i){const r={},s=new WeakMap,a=new FinalizationRegistry(g=>delete r[g]);function o(g){l(g.target)}function l(g){g.index!==null&&e.remove(g.index);for(const x in g.attributes)e.remove(g.attributes[x]);g.removeEventListener("dispose",o),delete r[g.id],a.unregister(g);const _=s.get(g);_&&(e.remove(_),s.delete(g)),i.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,t.memory.geometries--}function c(g,_){return r[_.id]!==void 0||(_.addEventListener("dispose",o),r[_.id]=new WeakRef(_),a.register(_,_.id,_),t.memory.geometries++),_}function d(g){const _=g.attributes;for(const x in _)e.update(_[x],n.ARRAY_BUFFER)}function f(g){const _=g.index,x=g.attributes.position;let h=0;if(x===void 0)return;const v=_!==null?_.array.length:x.array.length/3-1,E=x.count>=65535?Od:Fd,S=new E(Math.ceil(v/3)*6,1),A=S.array;if(_!==null){const m=_.array;h=_.version;for(let M=0,R=0;M<v;M+=3){const T=m[M+0],L=m[M+1],P=m[M+2];A[R++]=T,A[R++]=L,A[R++]=L,A[R++]=P,A[R++]=P,A[R++]=T}}else{h=x.version;for(let m=0,M=0;m<v;m+=3){const R=m+0,T=m+1,L=m+2;A[M++]=R,A[M++]=T,A[M++]=T,A[M++]=L,A[M++]=L,A[M++]=R}}S.version=h;const y=s.get(g);y&&e.remove(y),s.set(g,S)}function u(g){const _=s.get(g);if(_){const x=g.index;x!==null&&_.version<x.version&&f(g)}else f(g);return s.get(g)}function p(){for(const g in r){const _=r[g].deref();_!==void 0&&l(_)}}return{get:c,update:d,getWireframeAttribute:u,dispose:p}}function Tg(n,e,t){let i;function r(f){i=f}let s,a;function o(f){s=f.type,a=f.bytesPerElement}function l(f,u){n.drawElements(i,u,s,f*a),t.update(u,i,1)}function c(f,u,p){p!==0&&(n.drawElementsInstanced(i,u,s,f*a,p),t.update(u,i,p))}function d(f,u,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,u,0,s,f,0,p);let _=0;for(let x=0;x<p;x++)_+=u[x];t.update(_,i,1)}this.setMode=r,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=d}function Ag(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(s/3);break;case n.LINES:t.lines+=o*(s/2);break;case n.LINE_STRIP:t.lines+=o*(s-1);break;case n.LINE_LOOP:t.lines+=o*s;break;case n.POINTS:t.points+=o*s;break;default:st("WebGLInfo: Unknown draw mode:",a);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:r,update:i}}function Rg(n,e,t){const i=new WeakMap,r=new _t;function s(a,o,l){const c=a.morphTargetInfluences,d=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=d!==void 0?d.length:0;let u=i.get(o);if(u===void 0||u.count!==f){let T=function(){M.dispose(),i.delete(o),o.removeEventListener("dispose",T)};var p=T;u!==void 0&&u.texture.dispose();const g=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,h=o.morphAttributes.position||[],v=o.morphAttributes.normal||[],E=o.morphAttributes.color||[];let S=0;g===!0&&(S=1),_===!0&&(S=2),x===!0&&(S=3);let A=o.attributes.position.count*S,y=1;A>e.maxTextureSize&&(y=Math.ceil(A/e.maxTextureSize),A=e.maxTextureSize);const m=new Float32Array(A*y*4*f),M=new Id(m,A,y,f);M.type=cn,M.needsUpdate=!0;const R=S*4;for(let L=0;L<f;L++){const P=h[L],I=v[L],D=E[L],O=A*y*4*L;for(let W=0;W<P.count;W++){const z=W*R;g===!0&&(r.fromBufferAttribute(P,W),m[O+z+0]=r.x,m[O+z+1]=r.y,m[O+z+2]=r.z,m[O+z+3]=0),_===!0&&(r.fromBufferAttribute(I,W),m[O+z+4]=r.x,m[O+z+5]=r.y,m[O+z+6]=r.z,m[O+z+7]=0),x===!0&&(r.fromBufferAttribute(D,W),m[O+z+8]=r.x,m[O+z+9]=r.y,m[O+z+10]=r.z,m[O+z+11]=D.itemSize===4?r.w:1)}}u={count:f,texture:M,size:new Ye(A,y)},i.set(o,u),o.addEventListener("dispose",T)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let g=0;for(let x=0;x<c.length;x++)g+=c[x];const _=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(n,"morphTargetBaseInfluence",_),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",u.size)}return{update:s}}function Cg(n,e,t,i,r){let s=new WeakMap;function a(c){const d=r.render.frame,f=c.geometry,u=e.get(c,f);if(s.get(u)!==d&&(e.update(u),s.set(u,d)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),s.get(c)!==d&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),s.set(c,d))),c.isSkinnedMesh){const p=c.skeleton;s.get(p)!==d&&(p.update(),s.set(p,d))}return u}function o(){s=new WeakMap}function l(c){const d=c.target;d.removeEventListener("dispose",l),i.releaseStatesOfObject(d),t.remove(d.instanceMatrix),d.instanceColor!==null&&t.remove(d.instanceColor)}return{update:a,dispose:o}}const Lg={[md]:"LINEAR_TONE_MAPPING",[gd]:"REINHARD_TONE_MAPPING",[xd]:"CINEON_TONE_MAPPING",[_d]:"ACES_FILMIC_TONE_MAPPING",[Sd]:"AGX_TONE_MAPPING",[Md]:"NEUTRAL_TONE_MAPPING",[vd]:"CUSTOM_TONE_MAPPING"};function Pg(n,e,t,i,r,s){const a=new vn(e,t,{type:n,depthBuffer:r,stencilBuffer:s,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const d=new Zt;d.setAttribute("position",new yt([-1,3,0,-1,-1,0,3,-1,0],3)),d.setAttribute("uv",new yt([0,2,0,0,2,0],2));const f=new Mf({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),u=new Mt(d,f),p=new Yd(-1,1,1,-1,0,1);let g=null,_=null,x=!1,h,v=null,E=[],S=!1;this.setSize=function(A,y){a.setSize(A,y),o!==null&&o.setSize(A,y),l!==null&&l.setSize(A,y);for(let m=0;m<E.length;m++){const M=E[m];M.setSize&&M.setSize(A,y)}},this.setEffects=function(A){E=A,S=E.length>0&&E[0].isRenderPass===!0;const y=a.width,m=a.height;E.length>0&&o===null&&(o=new vn(y,m,{type:yn,depthBuffer:!1,stencilBuffer:!1}),l=new vn(y,m,{type:yn,depthBuffer:!1,stencilBuffer:!1}));const M=r===!0&&E.some(R=>R.needsDepthTexture===!0);M!==(a.depthTexture!==null)&&(M===!0&&c===null&&(c=new ki(y,m),s===!0&&(c.format=qn,c.type=zi)),a.dispose(),a.depthTexture=M?c:null,a.resolveDepthBuffer=M,a.storeMultisampledDepthBuffer=M);for(let R=0;R<E.length;R++){const T=E[R];T.setSize&&T.setSize(y,m),M&&T.needsDepthTexture===!0&&T.setDepthTexture&&T.setDepthTexture(c)}},this.begin=function(A,y){if(x||A.toneMapping===Fn&&E.length===0)return!1;if(v=y,y!==null){const m=y.width,M=y.height;(a.width!==m||a.height!==M)&&this.setSize(m,M)}return S===!1&&A.setRenderTarget(a),h=A.toneMapping,A.toneMapping=Fn,!0},this.hasRenderPass=function(){return S},this.end=function(A,y){A.toneMapping=h,x=!0;let m=a,M=o;for(let R=0;R<E.length;R++){const T=E[R];T.enabled!==!1&&(T.render(A,M,m,y),T.needsSwap!==!1&&(m=M,M=M===o?l:o))}if(g!==A.outputColorSpace||_!==A.toneMapping){g=A.outputColorSpace,_=A.toneMapping,f.defines={},Qe.getTransfer(g)===at&&(f.defines.SRGB_TRANSFER="");const R=Lg[_];R&&(f.defines[R]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=m.texture,A.setRenderTarget(v),A.render(u,p),v=null,x=!1},this.isCompositing=function(){return x},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),d.dispose(),f.dispose()}}const eu=new kt,tu=new ki(1,1),nu=new Hd(1),iu=new Id,ru=new Kh,su=new Gd,Yc=[],Kc=[],Zc=new Float32Array(16),Jc=new Float32Array(9),Qc=new Float32Array(4);function $i(n,e,t){const i=n[0];if(i<=0||i>0)return n;const r=e*t;let s=Yc[r];if(s===void 0&&(s=new Float32Array(r),Yc[r]=s),e!==0){i.toArray(s,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(s,o)}return s}function bt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Et(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Ps(n,e){let t=Kc[e];t===void 0&&(t=new Int32Array(e),Kc[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Dg(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function Ig(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(bt(t,e))return;n.uniform2fv(this.addr,e),Et(t,e)}}function Ng(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(bt(t,e))return;n.uniform3fv(this.addr,e),Et(t,e)}}function Ug(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(bt(t,e))return;n.uniform4fv(this.addr,e),Et(t,e)}}function Fg(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(bt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Et(t,e)}else{if(bt(t,i))return;Qc.set(i),n.uniformMatrix2fv(this.addr,!1,Qc),Et(t,i)}}function Og(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(bt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Et(t,e)}else{if(bt(t,i))return;Jc.set(i),n.uniformMatrix3fv(this.addr,!1,Jc),Et(t,i)}}function Bg(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(bt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Et(t,e)}else{if(bt(t,i))return;Zc.set(i),n.uniformMatrix4fv(this.addr,!1,Zc),Et(t,i)}}function zg(n,e){const t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function kg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(bt(t,e))return;n.uniform2iv(this.addr,e),Et(t,e)}}function Gg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(bt(t,e))return;n.uniform3iv(this.addr,e),Et(t,e)}}function Hg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(bt(t,e))return;n.uniform4iv(this.addr,e),Et(t,e)}}function Vg(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function Wg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(bt(t,e))return;n.uniform2uiv(this.addr,e),Et(t,e)}}function Xg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(bt(t,e))return;n.uniform3uiv(this.addr,e),Et(t,e)}}function $g(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(bt(t,e))return;n.uniform4uiv(this.addr,e),Et(t,e)}}function Ds(n){return n.version===0&&(n.compareFunction=Pd,n.needsUpdate=!0),n}function qg(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_2D_SHADOW?s=Ds(tu):s=eu,t.setTexture2D(e||s,r)}function Yg(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture3D(e||ru,r)}function Kg(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_CUBE_SHADOW?s=Ds(nu):s=su,t.setTextureCube(e||s,r)}function Zg(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture2DArray(e||iu,r)}function Jg(n){switch(n){case 5126:return Dg;case 35664:return Ig;case 35665:return Ng;case 35666:return Ug;case 35674:return Fg;case 35675:return Og;case 35676:return Bg;case 5124:case 35670:return zg;case 35667:case 35671:return kg;case 35668:case 35672:return Gg;case 35669:case 35673:return Hg;case 5125:return Vg;case 36294:return Wg;case 36295:return Xg;case 36296:return $g;case 35678:case 36198:case 36298:case 36306:case 35682:return qg;case 35679:case 36299:case 36307:return Yg;case 35680:case 36300:case 36308:case 36293:return Kg;case 36289:case 36303:case 36311:case 36292:return Zg}}function Qg(n,e){n.uniform1fv(this.addr,e)}function jg(n,e){const t=$i(e,this.size,2);n.uniform2fv(this.addr,t)}function e0(n,e){const t=$i(e,this.size,3);n.uniform3fv(this.addr,t)}function t0(n,e){const t=$i(e,this.size,4);n.uniform4fv(this.addr,t)}function n0(n,e){const t=$i(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function i0(n,e){const t=$i(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function r0(n,e){const t=$i(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function s0(n,e){n.uniform1iv(this.addr,e)}function a0(n,e){n.uniform2iv(this.addr,e)}function o0(n,e){n.uniform3iv(this.addr,e)}function c0(n,e){n.uniform4iv(this.addr,e)}function l0(n,e){n.uniform1uiv(this.addr,e)}function d0(n,e){n.uniform2uiv(this.addr,e)}function u0(n,e){n.uniform3uiv(this.addr,e)}function h0(n,e){n.uniform4uiv(this.addr,e)}function f0(n,e,t){const i=this.cache,r=e.length,s=Ps(t,r);bt(i,s)||(n.uniform1iv(this.addr,s),Et(i,s));let a;this.type===n.SAMPLER_2D_SHADOW?a=Ds(tu):a=eu;for(let o=0;o!==r;++o)t.setTexture2D(e[o]||a,s[o])}function p0(n,e,t){const i=this.cache,r=e.length,s=Ps(t,r);bt(i,s)||(n.uniform1iv(this.addr,s),Et(i,s));for(let a=0;a!==r;++a)t.setTexture3D(e[a]||ru,s[a])}function m0(n,e,t){const i=this.cache,r=e.length,s=Ps(t,r);bt(i,s)||(n.uniform1iv(this.addr,s),Et(i,s));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=Ds(nu):a=su;for(let o=0;o!==r;++o)t.setTextureCube(e[o]||a,s[o])}function g0(n,e,t){const i=this.cache,r=e.length,s=Ps(t,r);bt(i,s)||(n.uniform1iv(this.addr,s),Et(i,s));for(let a=0;a!==r;++a)t.setTexture2DArray(e[a]||iu,s[a])}function x0(n){switch(n){case 5126:return Qg;case 35664:return jg;case 35665:return e0;case 35666:return t0;case 35674:return n0;case 35675:return i0;case 35676:return r0;case 5124:case 35670:return s0;case 35667:case 35671:return a0;case 35668:case 35672:return o0;case 35669:case 35673:return c0;case 5125:return l0;case 36294:return d0;case 36295:return u0;case 36296:return h0;case 35678:case 36198:case 36298:case 36306:case 35682:return f0;case 35679:case 36299:case 36307:return p0;case 35680:case 36300:case 36308:case 36293:return m0;case 36289:case 36303:case 36311:case 36292:return g0}}class _0{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Jg(t.type)}}class v0{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=x0(t.type)}}class S0{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const r=this.seq;for(let s=0,a=r.length;s!==a;++s){const o=r[s];o.setValue(e,t[o.id],i)}}}const la=/(\w+)(\])?(\[|\.)?/g;function jc(n,e){n.seq.push(e),n.map[e.id]=e}function M0(n,e,t){const i=n.name,r=i.length;for(la.lastIndex=0;;){const s=la.exec(i),a=la.lastIndex;let o=s[1];const l=s[2]==="]",c=s[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===r){jc(t,c===void 0?new _0(o,n,e):new v0(o,n,e));break}else{let f=t.map[o];f===void 0&&(f=new S0(o),jc(t,f)),t=f}}}class ms{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){const o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);M0(o,l,this)}const r=[],s=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(a):s.push(a);r.length>0&&(this.seq=r.concat(s))}setValue(e,t,i,r){const s=this.map[t];s!==void 0&&s.setValue(e,i,r)}setOptional(e,t,i){const r=t[i];r!==void 0&&this.setValue(e,i,r)}static upload(e,t,i,r){for(let s=0,a=t.length;s!==a;++s){const o=t[s],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,r)}}static seqWithValue(e,t){const i=[];for(let r=0,s=e.length;r!==s;++r){const a=e[r];a.id in t&&i.push(a)}return i}}function el(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const y0=37297;let b0=0;function E0(n,e){const t=n.split(`
`),i=[],r=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let a=r;a<s;a++){const o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}const tl=new He;function w0(n){Qe._getMatrix(tl,Qe.workingColorSpace,n);const e=`mat3( ${tl.elements.map(t=>t.toFixed(4))} )`;switch(Qe.getTransfer(n)){case ys:return[e,"LinearTransferOETF"];case at:return[e,"sRGBTransferOETF"];default:return Be("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function nl(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),s=(n.getShaderInfoLog(e)||"").trim();if(i&&s==="")return"";const a=/ERROR: 0:(\d+)/.exec(s);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+s+`

`+E0(n.getShaderSource(e),o)}else return s}function T0(n,e){const t=w0(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const A0={[md]:"Linear",[gd]:"Reinhard",[xd]:"Cineon",[_d]:"ACESFilmic",[Sd]:"AgX",[Md]:"Neutral",[vd]:"Custom"};function R0(n,e){const t=A0[e];return t===void 0?(Be("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const jr=new k;function C0(){Qe.getLuminanceCoefficients(jr);const n=jr.x.toFixed(4),e=jr.y.toFixed(4),t=jr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function L0(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(lr).join(`
`)}function P0(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function D0(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){const s=n.getActiveAttrib(e,r),a=s.name;let o=1;s.type===n.FLOAT_MAT2&&(o=2),s.type===n.FLOAT_MAT3&&(o=3),s.type===n.FLOAT_MAT4&&(o=4),t[a]={type:s.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function lr(n){return n!==""}function il(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function rl(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const I0=/^[ \t]*#include +<([\w\d./]+)>/gm;function fo(n){return n.replace(I0,N0)}function N0(n,e){const t=We[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return fo(t)}const U0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function sl(n){return n.replace(U0,F0)}function F0(n,e,t,i){let r="";for(let s=parseInt(e);s<parseInt(t);s++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function al(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}const O0={[ur]:"SHADOWMAP_TYPE_PCF",[cr]:"SHADOWMAP_TYPE_VSM"};function B0(n){return O0[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const z0={[mr]:"ENVMAP_MODE_REFRACTION"};function k0(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":z0[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}const G0={[pd]:"ENVMAP_BLENDING_MULTIPLY",[Eh]:"ENVMAP_BLENDING_MIX",[wh]:"ENVMAP_BLENDING_ADD"};function H0(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":G0[n.combine]||"ENVMAP_BLENDING_NONE"}function V0(n,e,t,i){const r=n.getContext(),s=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=B0(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",d=k0(t),f=H0(t),u=L0(t),p=P0(s),g=r.createProgram();let _,x,h=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(lr).join(`
`),_.length>0&&(_+=`
`),x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(lr).join(`
`),x.length>0&&(x+=`
`)):(_=[al(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(lr).join(`
`),x=[al(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+d:"",t.envMap?"#define "+f:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Fn?"#define TONE_MAPPING":"",t.toneMapping!==Fn?We.tonemapping_pars_fragment:"",t.toneMapping!==Fn?R0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",We.colorspace_pars_fragment,T0("linearToOutputTexel",t.outputColorSpace),C0(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(lr).join(`
`)),a=fo(a),a=il(a,t),a=rl(a,t),o=fo(o),o=il(o,t),o=rl(o,t),a=sl(a),o=sl(o),t.isRawShaderMaterial!==!0&&(h=`#version 300 es
`,_=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,x=["#define varying in",t.glslVersion===fc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===fc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);const v=h+_+a,E=h+x+o,S=el(r,r.VERTEX_SHADER,v),A=el(r,r.FRAGMENT_SHADER,E);r.attachShader(g,S),r.attachShader(g,A),t.index0AttributeName!==void 0?r.bindAttribLocation(g,0,t.index0AttributeName):t.hasPositionAttribute===!0&&r.bindAttribLocation(g,0,"position"),r.linkProgram(g);function y(T){if(n.debug.checkShaderErrors){const L=r.getProgramInfoLog(g)||"",P=r.getShaderInfoLog(S)||"",I=r.getShaderInfoLog(A)||"",D=L.trim(),O=P.trim(),W=I.trim();let z=!0,$=!0;if(r.getProgramParameter(g,r.LINK_STATUS)===!1)if(z=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(r,g,S,A);else{const U=nl(r,S,"vertex"),X=nl(r,A,"fragment");st("WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(g,r.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+D+`
`+U+`
`+X)}else D!==""?Be("WebGLProgram: Program Info Log:",D):(O===""||W==="")&&($=!1);$&&(T.diagnostics={runnable:z,programLog:D,vertexShader:{log:O,prefix:_},fragmentShader:{log:W,prefix:x}})}r.deleteShader(S),r.deleteShader(A),m=new ms(r,g),M=D0(r,g)}let m;this.getUniforms=function(){return m===void 0&&y(this),m};let M;this.getAttributes=function(){return M===void 0&&y(this),M};let R=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=r.getProgramParameter(g,y0)),R},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=b0++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=S,this.fragmentShader=A,this}let W0=0;class X0{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){const r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(i)===!1&&(r.add(i),i.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new $0(e),t.set(e,i)),i}}class $0{constructor(e){this.id=W0++,this.code=e,this.usedTimes=0}}function q0(n){return n===ui||n===vs||n===Ss}function Y0(n,e,t,i,r,s){const a=new Nd,o=new X0,l=new Set,c=[],d=new Map,f=i.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(m){return l.add(m),m===0?"uv":`uv${m}`}function g(m,M,R,T,L,P){const I=T.fog,D=L.geometry,O=m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial?T.environment:null,W=m.isMeshStandardMaterial||m.isMeshLambertMaterial&&!m.envMap||m.isMeshPhongMaterial&&!m.envMap,z=e.get(m.envMap||O,W),$=u[m.type];let U=i.precision;m.precision!==null&&(U=i.getMaxPrecision(m.precision),U!==m.precision&&Be("WebGLProgram.getParameters:",m.precision,"not supported, using",U,"instead."));const X=D.morphAttributes.position||D.morphAttributes.normal||D.morphAttributes.color,Y=X!==void 0?X.length:0;let ne=0;D.morphAttributes.position!==void 0&&(ne=1),D.morphAttributes.normal!==void 0&&(ne=2),D.morphAttributes.color!==void 0&&(ne=3);let De,K,ce,le;if($){const pe=xn[$];De=pe.vertexShader,K=pe.fragmentShader}else{De=m.vertexShader,K=m.fragmentShader;const pe=o.getVertexShaderStage(m),nt=o.getFragmentShaderStage(m);o.update(m,pe,nt),ce=pe.id,le=nt.id}const Me=n.getRenderTarget(),re=n.state.buffers.depth.getReversed(),we=L.isInstancedMesh===!0,ke=L.isBatchedMesh===!0,ve=!!m.map,ze=!!m.matcap,Ve=!!z,Ie=Ve&&z.isPMREMTexture===!0,Ke=!!m.aoMap,et=!!m.lightMap,pt=!!m.bumpMap&&m.wireframe===!1,Ze=!!m.normalMap,It=!!m.displacementMap,ft=!!m.emissiveMap,ot=!!m.metalnessMap,Rt=!!m.roughnessMap,xt=m.anisotropy>0,B=m.clearcoat>0,Ct=m.diffuseRoughness>0,tt=m.dispersion>0,xe=m.retroreflectivity>0,se=m.iridescence>0,Je=m.sheen>0,Le=m.transmission>0,Ue=xt&&!!m.anisotropyMap,C=B&&!!m.clearcoatMap,b=B&&!!m.clearcoatNormalMap,G=B&&!!m.clearcoatRoughnessMap,ae=Ct&&!!m.diffuseRoughnessMap,ie=se&&!!m.iridescenceMap,ue=se&&!!m.iridescenceThicknessMap,me=Je&&!!m.sheenColorMap,J=Je&&!!m.sheenRoughnessMap,j=!!m.specularMap,de=!!m.specularColorMap,N=!!m.specularIntensityMap,te=Le&&!!m.transmissionMap,Z=Le&&!!m.thicknessMap,he=!!m.gradientMap,oe=!!m.alphaMap,fe=m.alphaTest>0,Pe=!!m.alphaHash,Q=!!m.extensions;let ee=Fn;m.toneMapped&&(Me===null||Me.isXRRenderTarget===!0)&&(ee=n.toneMapping);const be=Ie?z.isCompressedCubeTexture?z.image[0].mipmaps:z.mipmaps:null,Ne={shaderID:$,shaderType:m.type,shaderName:m.name,vertexShader:De,fragmentShader:K,defines:m.defines,customVertexShaderID:ce,customFragmentShaderID:le,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:U,batching:ke,batchingColor:ke&&L._colorsTexture!==null,instancing:we,instancingColor:we&&L.instanceColor!==null,instancingMorph:we&&L.morphTexture!==null,outputColorSpace:Me===null?n.outputColorSpace:Me.isXRRenderTarget===!0?Me.texture.colorSpace:Qe.workingColorSpace,alphaToCoverage:!!m.alphaToCoverage,map:ve,matcap:ze,envMap:Ve,envMapMode:Ve&&z.mapping,envMapPMREM:Ie,envMapMaxLod:Ie?be.length-1:null,envMapSize:Ie?be[0].width:null,aoMap:Ke,lightMap:et,bumpMap:pt,normalMap:Ze,displacementMap:It,emissiveMap:ft,normalMapObjectSpace:Ze&&m.normalMapType===Rh,normalMapTangentSpace:Ze&&m.normalMapType===lo,packedNormalMap:Ze&&m.normalMapType===lo&&q0(m.normalMap.format),metalnessMap:ot,roughnessMap:Rt,anisotropy:xt,anisotropyMap:Ue,clearcoat:B,clearcoatMap:C,clearcoatNormalMap:b,clearcoatRoughnessMap:G,diffuseRoughness:Ct,diffuseRoughnessMap:ae,dispersion:tt,retroreflection:xe,iridescence:se,iridescenceMap:ie,iridescenceThicknessMap:ue,sheen:Je,sheenColorMap:me,sheenRoughnessMap:J,specularMap:j,specularColorMap:de,specularIntensityMap:N,transmission:Le,transmissionMap:te,thicknessMap:Z,gradientMap:he,opaque:m.transparent===!1&&m.blending===hr&&m.alphaToCoverage===!1,alphaMap:oe,alphaTest:fe,alphaHash:Pe,combine:m.combine,mapUv:ve&&p(m.map.channel),aoMapUv:Ke&&p(m.aoMap.channel),lightMapUv:et&&p(m.lightMap.channel),bumpMapUv:pt&&p(m.bumpMap.channel),normalMapUv:Ze&&p(m.normalMap.channel),displacementMapUv:It&&p(m.displacementMap.channel),emissiveMapUv:ft&&p(m.emissiveMap.channel),metalnessMapUv:ot&&p(m.metalnessMap.channel),roughnessMapUv:Rt&&p(m.roughnessMap.channel),anisotropyMapUv:Ue&&p(m.anisotropyMap.channel),clearcoatMapUv:C&&p(m.clearcoatMap.channel),clearcoatNormalMapUv:b&&p(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&p(m.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ae&&p(m.diffuseRoughnessMap.channel),iridescenceMapUv:ie&&p(m.iridescenceMap.channel),iridescenceThicknessMapUv:ue&&p(m.iridescenceThicknessMap.channel),sheenColorMapUv:me&&p(m.sheenColorMap.channel),sheenRoughnessMapUv:J&&p(m.sheenRoughnessMap.channel),specularMapUv:j&&p(m.specularMap.channel),specularColorMapUv:de&&p(m.specularColorMap.channel),specularIntensityMapUv:N&&p(m.specularIntensityMap.channel),transmissionMapUv:te&&p(m.transmissionMap.channel),thicknessMapUv:Z&&p(m.thicknessMap.channel),alphaMapUv:oe&&p(m.alphaMap.channel),vertexTangents:!!D.attributes.tangent&&(Ze||xt),vertexNormals:!!D.attributes.normal,vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!D.attributes.color&&D.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!D.attributes.uv&&(ve||oe),fog:!!I,useFog:m.fog===!0,fogExp2:!!I&&I.isFogExp2,flatShading:m.wireframe===!1&&(m.flatShading===!0||D.attributes.normal===void 0&&Ze===!1&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)),sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:re,skinning:L.isSkinnedMesh===!0,hasPositionAttribute:D.attributes.position!==void 0,morphTargets:D.morphAttributes.position!==void 0,morphNormals:D.morphAttributes.normal!==void 0,morphColors:D.morphAttributes.color!==void 0,morphTargetsCount:Y,morphTextureStride:ne,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numLightProbeGrids:P.filter(pe=>pe.texture!==null).length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:m.dithering,shadowMapEnabled:n.shadowMap.enabled&&R.length>0,shadowMapType:n.shadowMap.type,toneMapping:ee,decodeVideoTexture:ve&&m.map.isVideoTexture===!0&&Qe.getTransfer(m.map.colorSpace)===at,decodeVideoTextureEmissive:ft&&m.emissiveMap.isVideoTexture===!0&&Qe.getTransfer(m.emissiveMap.colorSpace)===at,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===In,flipSided:m.side===Wt,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionClipCullDistance:Q&&m.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Q&&m.extensions.multiDraw===!0||ke)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()};return Ne.vertexUv1s=l.has(1),Ne.vertexUv2s=l.has(2),Ne.vertexUv3s=l.has(3),l.clear(),Ne}function _(m){const M=[];if(m.shaderID?M.push(m.shaderID):(M.push(m.customVertexShaderID),M.push(m.customFragmentShaderID)),m.defines!==void 0)for(const R in m.defines)M.push(R),M.push(m.defines[R]);return m.isRawShaderMaterial===!1&&(x(M,m),h(M,m),M.push(n.outputColorSpace)),M.push(m.customProgramCacheKey),M.join()}function x(m,M){m.push(M.precision),m.push(M.outputColorSpace),m.push(M.envMapMode),m.push(M.envMapPMREM),m.push(M.envMapMaxLod),m.push(M.envMapSize),m.push(M.mapUv),m.push(M.alphaMapUv),m.push(M.lightMapUv),m.push(M.aoMapUv),m.push(M.bumpMapUv),m.push(M.normalMapUv),m.push(M.displacementMapUv),m.push(M.emissiveMapUv),m.push(M.metalnessMapUv),m.push(M.roughnessMapUv),m.push(M.anisotropyMapUv),m.push(M.clearcoatMapUv),m.push(M.clearcoatNormalMapUv),m.push(M.clearcoatRoughnessMapUv),m.push(M.diffuseRoughnessMapUv),m.push(M.iridescenceMapUv),m.push(M.iridescenceThicknessMapUv),m.push(M.sheenColorMapUv),m.push(M.sheenRoughnessMapUv),m.push(M.specularMapUv),m.push(M.specularColorMapUv),m.push(M.specularIntensityMapUv),m.push(M.transmissionMapUv),m.push(M.thicknessMapUv),m.push(M.combine),m.push(M.fogExp2),m.push(M.sizeAttenuation),m.push(M.morphTargetsCount),m.push(M.numSunLights),m.push(M.numDirLights),m.push(M.numPointLights),m.push(M.numSpotLights),m.push(M.numSpotLightMaps),m.push(M.numHemiLights),m.push(M.numRectAreaLights),m.push(M.numSunLightShadows),m.push(M.numDirLightShadows),m.push(M.numPointLightShadows),m.push(M.numSpotLightShadows),m.push(M.numSpotLightShadowsWithMaps),m.push(M.numLightProbes),m.push(M.numLightProbeGrids),m.push(M.shadowMapType),m.push(M.toneMapping),m.push(M.numClippingPlanes),m.push(M.numClipIntersection),m.push(M.depthPacking)}function h(m,M){a.disableAll(),M.instancing&&a.enable(0),M.instancingColor&&a.enable(1),M.instancingMorph&&a.enable(2),M.matcap&&a.enable(3),M.envMap&&a.enable(4),M.normalMapObjectSpace&&a.enable(5),M.normalMapTangentSpace&&a.enable(6),M.clearcoat&&a.enable(7),M.iridescence&&a.enable(8),M.alphaTest&&a.enable(9),M.vertexColors&&a.enable(10),M.vertexAlphas&&a.enable(11),M.vertexUv1s&&a.enable(12),M.vertexUv2s&&a.enable(13),M.vertexUv3s&&a.enable(14),M.vertexTangents&&a.enable(15),M.anisotropy&&a.enable(16),M.alphaHash&&a.enable(17),M.batching&&a.enable(18),M.dispersion&&a.enable(19),M.retroreflection&&a.enable(24),M.diffuseRoughness&&a.enable(25),M.batchingColor&&a.enable(20),M.gradientMap&&a.enable(21),M.packedNormalMap&&a.enable(22),M.vertexNormals&&a.enable(23),m.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reversedDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),M.numLightProbeGrids>0&&a.enable(22),M.hasPositionAttribute&&a.enable(23),m.push(a.mask)}function v(m){const M=u[m.type];let R;if(M){const T=xn[M];R=_f.clone(T.uniforms)}else R=m.uniforms;return R}function E(m,M){let R=d.get(M);return R!==void 0?++R.usedTimes:(R=new V0(n,M,m,r),c.push(R),d.set(M,R)),R}function S(m){if(--m.usedTimes===0){const M=c.indexOf(m);c[M]=c[c.length-1],c.pop(),d.delete(m.cacheKey),m.destroy()}}function A(m){o.remove(m)}function y(){o.dispose()}return{getParameters:g,getProgramCacheKey:_,getUniforms:v,acquireProgram:E,releaseProgram:S,releaseShaderCache:A,programs:c,dispose:y}}function K0(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function r(a,o,l){n.get(a)[o]=l}function s(){n=new WeakMap}return{has:e,get:t,remove:i,update:r,dispose:s}}function Z0(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function ol(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function cl(){const n=[];let e=0;const t=[],i=[],r=[];function s(){e=0,t.length=0,i.length=0,r.length=0}function a(u){let p=0;return u.isInstancedMesh&&(p+=2),u.isSkinnedMesh&&(p+=1),p}function o(u,p,g,_,x,h){let v=n[e];return v===void 0?(v={id:u.id,object:u,geometry:p,material:g,materialVariant:a(u),groupOrder:_,renderOrder:u.renderOrder,z:x,group:h},n[e]=v):(v.id=u.id,v.object=u,v.geometry=p,v.material=g,v.materialVariant=a(u),v.groupOrder=_,v.renderOrder=u.renderOrder,v.z=x,v.group=h),e++,v}function l(u,p,g,_,x,h,v){v.reversedDepth===!0&&(x=-x);const E=o(u,p,g,_,x,h);g.transmission>0?i.push(E):g.transparent===!0?r.push(E):t.push(E)}function c(u,p,g,_,x,h){const v=o(u,p,g,_,x,h);g.transmission>0?i.unshift(v):g.transparent===!0?r.unshift(v):t.unshift(v)}function d(u,p){t.length>1&&t.sort(u||Z0),i.length>1&&i.sort(p||ol),r.length>1&&r.sort(p||ol)}function f(){for(let u=e,p=n.length;u<p;u++){const g=n[u];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:t,transmissive:i,transparent:r,init:s,push:l,unshift:c,finish:f,sort:d}}function J0(){let n=new WeakMap;function e(i,r){const s=n.get(i);let a;return s===void 0?(a=new cl,n.set(i,[a])):r>=s.length?(a=new cl,s.push(a)):a=s[r],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function Q0(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new k,color:new Fe};break;case"SpotLight":t={position:new k,direction:new k,color:new Fe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new k,color:new Fe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new k,skyColor:new Fe,groundColor:new Fe};break;case"RectAreaLight":t={color:new Fe,position:new k,halfWidth:new k,halfHeight:new k};break}return n[e.id]=t,t}}}function j0(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let ex=0;function tx(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function nx(n){const e=new Q0,t=j0(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new k);const r=new k,s=new lt,a=new lt;function o(c){let d=0,f=0,u=0;for(let P=0;P<9;P++)i.probe[P].set(0,0,0);let p=0,g=0,_=0,x=0,h=0,v=0,E=0,S=0,A=0,y=0,m=0,M=0,R=0,T=0;c.sort(tx);for(let P=0,I=c.length;P<I;P++){const D=c[P],O=D.color,W=D.intensity,z=D.distance;let $=null;if(D.shadow&&D.shadow.map&&(D.shadow.map.texture.format===ui?$=D.shadow.map.texture:$=D.shadow.map.depthTexture||D.shadow.map.texture),D.isAmbientLight)d+=O.r*W,f+=O.g*W,u+=O.b*W;else if(D.isLightProbe){for(let U=0;U<9;U++)i.probe[U].addScaledVector(D.sh.coefficients[U],W);T++}else if(D.isSunLight){const U=e.get(D);if(U.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const X=D.shadow,Y=t.get(D);Y.shadowIntensity=X.intensity,Y.shadowBias=X.bias,Y.shadowNormalBias=X.normalBias,Y.shadowRadius=X.radius,Y.shadowMapSize.copy(X.mapSize).multiply(X.getFrameExtents()),i.sunShadow[g]=Y,i.sunShadowMap[g]=$;const ne=X.getViewportCount();for(let De=0;De<ne;De++)i.sunShadowMatrix[_+De]=X.getMatrix(De),i.sunShadowCascade[_+De]=X._cascadeData[De];_+=ne,g++}i.sun[p]=U,p++}else if(D.isDirectionalLight){const U=e.get(D);if(U.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const X=D.shadow,Y=t.get(D);Y.shadowIntensity=X.intensity,Y.shadowBias=X.bias,Y.shadowNormalBias=X.normalBias,Y.shadowRadius=X.radius,Y.shadowMapSize=X.mapSize,i.directionalShadow[x]=Y,i.directionalShadowMap[x]=$,i.directionalShadowMatrix[x]=D.shadow.matrix,A++}i.directional[x]=U,x++}else if(D.isSpotLight){const U=e.get(D);U.position.setFromMatrixPosition(D.matrixWorld),U.color.copy(O).multiplyScalar(W),U.distance=z,U.coneCos=Math.cos(D.angle),U.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),U.decay=D.decay,i.spot[v]=U;const X=D.shadow;if(D.map&&(i.spotLightMap[M]=D.map,M++,X.updateMatrices(D),D.castShadow&&R++),i.spotLightMatrix[v]=X.matrix,D.castShadow){const Y=t.get(D);Y.shadowIntensity=X.intensity,Y.shadowBias=X.bias,Y.shadowNormalBias=X.normalBias,Y.shadowRadius=X.radius,Y.shadowMapSize=X.mapSize,i.spotShadow[v]=Y,i.spotShadowMap[v]=$,m++}v++}else if(D.isRectAreaLight){const U=e.get(D);U.color.copy(O).multiplyScalar(W),U.halfWidth.set(D.width*.5,0,0),U.halfHeight.set(0,D.height*.5,0),i.rectArea[E]=U,E++}else if(D.isPointLight){const U=e.get(D);if(U.color.copy(D.color).multiplyScalar(D.intensity),U.distance=D.distance,U.decay=D.decay,D.castShadow){const X=D.shadow,Y=t.get(D);Y.shadowIntensity=X.intensity,Y.shadowBias=X.bias,Y.shadowNormalBias=X.normalBias,Y.shadowRadius=X.radius,Y.shadowMapSize=X.mapSize,Y.shadowCameraNear=X.camera.near,Y.shadowCameraFar=X.camera.far,i.pointShadow[h]=Y,i.pointShadowMap[h]=$,i.pointShadowMatrix[h]=D.shadow.matrix,y++}i.point[h]=U,h++}else if(D.isHemisphereLight){const U=e.get(D);U.skyColor.copy(D.color).multiplyScalar(W),U.groundColor.copy(D.groundColor).multiplyScalar(W),i.hemi[S]=U,S++}}E>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Se.LTC_FLOAT_1,i.rectAreaLTC2=Se.LTC_FLOAT_2):(i.rectAreaLTC1=Se.LTC_HALF_1,i.rectAreaLTC2=Se.LTC_HALF_2)),i.ambient[0]=d,i.ambient[1]=f,i.ambient[2]=u;const L=i.hash;(L.sunLength!==p||L.directionalLength!==x||L.pointLength!==h||L.spotLength!==v||L.rectAreaLength!==E||L.hemiLength!==S||L.numSunShadows!==g||L.numDirectionalShadows!==A||L.numPointShadows!==y||L.numSpotShadows!==m||L.numSpotMaps!==M||L.numLightProbes!==T)&&(i.sun.length=p,i.directional.length=x,i.spot.length=v,i.rectArea.length=E,i.point.length=h,i.hemi.length=S,i.sunShadow.length=g,i.sunShadowMap.length=g,i.sunShadowMatrix.length=_,i.sunShadowCascade.length=_,i.directionalShadow.length=A,i.directionalShadowMap.length=A,i.directionalShadowMatrix.length=A,i.pointShadow.length=y,i.pointShadowMap.length=y,i.pointShadowMatrix.length=y,i.spotShadow.length=m,i.spotShadowMap.length=m,i.spotLightMatrix.length=m+M-R,i.spotLightMap.length=M,i.numSpotLightShadowsWithMaps=R,i.numLightProbes=T,L.sunLength=p,L.directionalLength=x,L.pointLength=h,L.spotLength=v,L.rectAreaLength=E,L.hemiLength=S,L.numSunShadows=g,L.numDirectionalShadows=A,L.numPointShadows=y,L.numSpotShadows=m,L.numSpotMaps=M,L.numLightProbes=T,i.version=ex++)}function l(c,d){let f=0,u=0,p=0,g=0,_=0,x=0;const h=d.matrixWorldInverse;for(let v=0,E=c.length;v<E;v++){const S=c[v];if(S.isSunLight){const A=i.sun[f];A.direction.setFromMatrixPosition(S.matrixWorld),A.direction.transformDirection(h),f++}else if(S.isDirectionalLight){const A=i.directional[u];A.direction.setFromMatrixPosition(S.matrixWorld),r.setFromMatrixPosition(S.target.matrixWorld),A.direction.sub(r),A.direction.transformDirection(h),u++}else if(S.isSpotLight){const A=i.spot[g];A.position.setFromMatrixPosition(S.matrixWorld),A.position.applyMatrix4(h),A.direction.setFromMatrixPosition(S.matrixWorld),r.setFromMatrixPosition(S.target.matrixWorld),A.direction.sub(r),A.direction.transformDirection(h),g++}else if(S.isRectAreaLight){const A=i.rectArea[_];A.position.setFromMatrixPosition(S.matrixWorld),A.position.applyMatrix4(h),a.identity(),s.copy(S.matrixWorld),s.premultiply(h),a.extractRotation(s),A.halfWidth.set(S.width*.5,0,0),A.halfHeight.set(0,S.height*.5,0),A.halfWidth.applyMatrix4(a),A.halfHeight.applyMatrix4(a),_++}else if(S.isPointLight){const A=i.point[p];A.position.setFromMatrixPosition(S.matrixWorld),A.position.applyMatrix4(h),p++}else if(S.isHemisphereLight){const A=i.hemi[x];A.direction.setFromMatrixPosition(S.matrixWorld),A.direction.transformDirection(h),x++}}}return{setup:o,setupView:l,state:i}}function ll(n){const e=new nx(n),t=[],i=[],r=[];function s(f){d.camera=f,t.length=0,i.length=0,r.length=0}function a(f){f.isLightProbeGrid?r.push(f):t.push(f)}function o(f){i.push(f)}function l(){e.setup(t),r.sort((f,u)=>f.priority-u.priority||f.id-u.id)}function c(f){e.setupView(t,f)}const d={lightsArray:t,shadowsArray:i,lightProbeGridArray:r,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:d,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function ix(n){let e=new WeakMap;function t(r,s=0){const a=e.get(r);let o;return a===void 0?(o=new ll(n),e.set(r,[o])):s>=a.length?(o=new ll(n),a.push(o)):o=a[s],o}function i(){e=new WeakMap}return{get:t,dispose:i}}const rx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,sx=`uniform sampler2D shadow_pass;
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
}`,ax=[new k(1,0,0),new k(-1,0,0),new k(0,1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1)],ox=[new k(0,-1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1),new k(0,-1,0),new k(0,-1,0)],dl=new lt,nr=new k,da=new k;function cx(n,e,t){let i=new _r;const r=new Ye,s=new Ye,a=new _t,o=new yf,l=new bf,c={},d=t.maxTextureSize,f={[di]:Wt,[Wt]:di,[In]:In},u=new hi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ye},radius:{value:4}},vertexShader:rx,fragmentShader:sx}),p=u.clone();p.defines.HORIZONTAL_PASS=1;const g=new Zt;g.setAttribute("position",new Vt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new Mt(g,u),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ur;let h=this.type;this.render=function(y,m,M){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||y.length===0)return;this.type===ud&&(Be("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=ur);const R=n.getRenderTarget(),T=n.getActiveCubeFace(),L=n.getActiveMipmapLevel(),P=n.state;P.setBlending(Fi),P.buffers.depth.getReversed()===!0?P.buffers.color.setClear(0,0,0,0):P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);const I=h!==this.type;I&&m.traverse(function(D){D.material&&(Array.isArray(D.material)?D.material.forEach(O=>O.needsUpdate=!0):D.material.needsUpdate=!0)});for(let D=0,O=y.length;D<O;D++){const W=y[D],z=W.shadow;if(z===void 0){Be("WebGLShadowMap:",W,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;r.copy(z.mapSize);const $=z.getFrameExtents();r.multiply($),s.copy(z.mapSize),(r.x>d||r.y>d)&&(r.x>d&&(s.x=Math.floor(d/$.x),r.x=s.x*$.x,z.mapSize.x=s.x),r.y>d&&(s.y=Math.floor(d/$.y),r.y=s.y*$.y,z.mapSize.y=s.y));const U=n.state.buffers.depth.getReversed();if(z.camera._reversedDepth=U,z.map===null||I===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===cr){if(W.isPointLight){Be("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new vn(r.x,r.y,{format:ui,type:yn,minFilter:Ht,magFilter:Ht,generateMipmaps:!1}),z.map.texture.name=W.name+".shadowMap",z.map.depthTexture=new ki(r.x,r.y,cn),z.map.depthTexture.name=W.name+".shadowMapDepth",z.map.depthTexture.format=Kn,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Dt,z.map.depthTexture.magFilter=Dt}else W.isPointLight?(z.map=new qo(r.x),z.map.depthTexture=new Hd(r.x,Mn)):(z.map=new vn(r.x,r.y),z.map.depthTexture=new ki(r.x,r.y,Mn)),z.map.depthTexture.name=W.name+".shadowMap",z.map.depthTexture.format=Kn,this.type===ur?(z.map.depthTexture.compareFunction=U?Ld:Cd,z.map.depthTexture.minFilter=Ht,z.map.depthTexture.magFilter=Ht):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Dt,z.map.depthTexture.magFilter=Dt);z.camera.updateProjectionMatrix()}z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==r.x||z.map.height!==r.y)&&z.map.setSize(r.x,r.y);const X=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();W.isPointLight!==!0&&z.updateMatrices(W,M);const Y=(z.camera.layers.mask&4294967294)!==0?z.camera.layers:M.layers;for(let ne=0;ne<X;ne++){const De=z.getCamera(ne);if(W.isPointLight){const K=z.camera,ce=z.matrix,le=W.distance||K.far;le!==K.far&&(K.far=le,K.updateProjectionMatrix()),nr.setFromMatrixPosition(W.matrixWorld),K.position.copy(nr),da.copy(K.position),da.add(ax[ne]),K.up.copy(ox[ne]),K.lookAt(da),K.updateMatrixWorld(),ce.makeTranslation(-nr.x,-nr.y,-nr.z),dl.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),z._frustum.setFromProjectionMatrix(dl,K.coordinateSystem,K.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)n.setRenderTarget(z.map,ne),n.clear();else{ne===0&&(n.setRenderTarget(z.map),n.clear());const K=z.getViewport(ne);a.set(s.x*K.x,s.y*K.y,s.x*K.z,s.y*K.w),P.viewport(a)}i=z.getFrustum(ne),S(m,M,De,W,Y,this.type)}z.isPointLightShadow!==!0&&this.type===cr&&v(z,M),z.needsUpdate=!1}h=this.type,x.needsUpdate=!1,n.setRenderTarget(R,T,L)};function v(y,m){const M=e.update(_);u.defines.VSM_SAMPLES!==y.blurSamples&&(u.defines.VSM_SAMPLES=y.blurSamples,p.defines.VSM_SAMPLES=y.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),y.mapPass===null?y.mapPass=new vn(r.x,r.y,{format:ui,type:yn}):(y.mapPass.width!==y.map.width||y.mapPass.height!==y.map.height)&&y.mapPass.setSize(y.map.width,y.map.height),u.uniforms.shadow_pass.value=y.map.depthTexture,u.uniforms.resolution.value.set(y.map.width,y.map.height),u.uniforms.radius.value=y.radius,n.setRenderTarget(y.mapPass),n.clear(),n.renderBufferDirect(m,null,M,u,_,null),p.uniforms.shadow_pass.value=y.mapPass.texture,p.uniforms.resolution.value.set(y.map.width,y.map.height),p.uniforms.radius.value=y.radius,n.setRenderTarget(y.map),n.clear(),n.renderBufferDirect(m,null,M,p,_,null)}function E(y,m,M,R){let T=null;const L=M.isPointLight===!0?y.customDistanceMaterial:y.customDepthMaterial;if(L!==void 0)T=L;else if(T=M.isPointLight===!0?l:o,n.localClippingEnabled&&m.clipShadows===!0&&Array.isArray(m.clippingPlanes)&&m.clippingPlanes.length!==0||m.displacementMap&&m.displacementScale!==0||m.alphaMap&&m.alphaTest>0||m.map&&m.alphaTest>0||m.alphaToCoverage===!0){const P=T.uuid,I=m.uuid;let D=c[P];D===void 0&&(D={},c[P]=D);let O=D[I];O===void 0&&(O=T.clone(),D[I]=O,m.addEventListener("dispose",A)),T=O}if(T.visible=m.visible,T.wireframe=m.wireframe,R===cr?T.side=m.shadowSide!==null?m.shadowSide:m.side:T.side=m.shadowSide!==null?m.shadowSide:f[m.side],T.alphaMap=m.alphaMap,T.alphaTest=m.alphaToCoverage===!0?.5:m.alphaTest,T.map=m.map,T.clipShadows=m.clipShadows,T.clippingPlanes=m.clippingPlanes,T.clipIntersection=m.clipIntersection,T.displacementMap=m.displacementMap,T.displacementScale=m.displacementScale,T.displacementBias=m.displacementBias,T.wireframeLinewidth=m.wireframeLinewidth,T.linewidth=m.linewidth,M.isPointLight===!0&&T.isMeshDistanceMaterial===!0){const P=n.properties.get(T);P.light=M}return T}function S(y,m,M,R,T,L){if(y.visible===!1)return;if(y.layers.test(T)&&(y.isMesh||y.isLine||y.isPoints)&&(y.castShadow||y.receiveShadow&&L===cr)&&(!y.frustumCulled||y.intersectsFrustum(i))){y.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,y.matrixWorld);const D=e.update(y),O=y.material;if(Array.isArray(O)){const W=D.groups;for(let z=0,$=W.length;z<$;z++){const U=W[z],X=O[U.materialIndex];if(X&&X.visible){const Y=E(y,X,R,L);y.onBeforeShadow(n,y,m,M,D,Y,U),n.renderBufferDirect(M,null,D,Y,y,U),y.onAfterShadow(n,y,m,M,D,Y,U)}}}else if(O.visible){const W=E(y,O,R,L);y.onBeforeShadow(n,y,m,M,D,W,null),n.renderBufferDirect(M,null,D,W,y,null),y.onAfterShadow(n,y,m,M,D,W,null)}}const I=y.children;for(let D=0,O=I.length;D<O;D++)S(I[D],m,M,R,T,L)}function A(y){y.target.removeEventListener("dispose",A);for(const M in c){const R=c[M],T=y.target.uuid;T in R&&(R[T].dispose(),delete R[T])}}}function lx(n,e){function t(){let N=!1;const te=new _t;let Z=null;const he=new _t(0,0,0,0);return{setMask:function(oe){Z!==oe&&!N&&(n.colorMask(oe,oe,oe,oe),Z=oe)},setLocked:function(oe){N=oe},setClear:function(oe,fe,Pe,Q,ee){ee===!0&&(oe*=Q,fe*=Q,Pe*=Q),te.set(oe,fe,Pe,Q),he.equals(te)===!1&&(n.clearColor(oe,fe,Pe,Q),he.copy(te))},reset:function(){N=!1,Z=null,he.set(-1,0,0,0)}}}function i(){let N=!1,te=!1,Z=null,he=null,oe=null;return{setReversed:function(fe){if(te!==fe){const Pe=e.get("EXT_clip_control");fe?Pe.clipControlEXT(Pe.LOWER_LEFT_EXT,Pe.ZERO_TO_ONE_EXT):Pe.clipControlEXT(Pe.LOWER_LEFT_EXT,Pe.NEGATIVE_ONE_TO_ONE_EXT),te=fe;const Q=oe;oe=null,this.setClear(Q)}},getReversed:function(){return te},setTest:function(fe){fe?re(n.DEPTH_TEST):we(n.DEPTH_TEST)},setMask:function(fe){Z!==fe&&!N&&(n.depthMask(fe),Z=fe)},setFunc:function(fe){if(te&&(fe=zh[fe]),he!==fe){switch(fe){case Ea:n.depthFunc(n.NEVER);break;case wa:n.depthFunc(n.ALWAYS);break;case Ta:n.depthFunc(n.LESS);break;case pr:n.depthFunc(n.LEQUAL);break;case Aa:n.depthFunc(n.EQUAL);break;case Ra:n.depthFunc(n.GEQUAL);break;case Ca:n.depthFunc(n.GREATER);break;case La:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}he=fe}},setLocked:function(fe){N=fe},setClear:function(fe){oe!==fe&&(oe=fe,te&&(fe=1-fe),n.clearDepth(fe))},reset:function(){N=!1,Z=null,he=null,oe=null,te=!1}}}function r(){let N=!1,te=null,Z=null,he=null,oe=null,fe=null,Pe=null,Q=null,ee=null;return{setTest:function(be){N||(be?re(n.STENCIL_TEST):we(n.STENCIL_TEST))},setMask:function(be){te!==be&&!N&&(n.stencilMask(be),te=be)},setFunc:function(be,Ne,pe){(Z!==be||he!==Ne||oe!==pe)&&(n.stencilFunc(be,Ne,pe),Z=be,he=Ne,oe=pe)},setOp:function(be,Ne,pe){(fe!==be||Pe!==Ne||Q!==pe)&&(n.stencilOp(be,Ne,pe),fe=be,Pe=Ne,Q=pe)},setLocked:function(be){N=be},setClear:function(be){ee!==be&&(n.clearStencil(be),ee=be)},reset:function(){N=!1,te=null,Z=null,he=null,oe=null,fe=null,Pe=null,Q=null,ee=null}}}const s=new t,a=new i,o=new r;let l={};const c=new WeakMap;let d={},f={},u={},p=new WeakMap,g=[],_=null,x=!1,h=null,v=null,E=null,S=null,A=null,y=null,m=null,M=new Fe(0,0,0),R=0,T=!1,L=null,P=null,I=null,D=null,O=null;const W=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let z=!1,$=0;const U=n.getParameter(n.VERSION);U.indexOf("WebGL")!==-1?($=parseFloat(/^WebGL (\d)/.exec(U)[1]),z=$>=1):U.indexOf("OpenGL ES")!==-1&&($=parseFloat(/^OpenGL ES (\d)/.exec(U)[1]),z=$>=2);let X=null,Y={};const ne=n.getParameter(n.SCISSOR_BOX),De=n.getParameter(n.VIEWPORT),K=new _t().fromArray(ne),ce=new _t().fromArray(De);function le(N,te,Z,he){const oe=new Uint8Array(4),fe=n.createTexture();n.bindTexture(N,fe),n.texParameteri(N,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(N,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Pe=0;Pe<Z;Pe++)N===n.TEXTURE_3D||N===n.TEXTURE_2D_ARRAY?n.texImage3D(te,0,n.RGBA,1,1,he,0,n.RGBA,n.UNSIGNED_BYTE,oe):n.texImage2D(te+Pe,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,oe);return fe}const Me={};Me[n.TEXTURE_2D]=le(n.TEXTURE_2D,n.TEXTURE_2D,1),Me[n.TEXTURE_CUBE_MAP]=le(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Me[n.TEXTURE_2D_ARRAY]=le(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Me[n.TEXTURE_3D]=le(n.TEXTURE_3D,n.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),re(n.DEPTH_TEST),a.setFunc(pr),pt(!1),Ze(lc),re(n.CULL_FACE),Ke(Fi);function re(N){d[N]!==!0&&(n.enable(N),d[N]=!0)}function we(N){d[N]!==!1&&(n.disable(N),d[N]=!1)}function ke(N,te){return u[N]!==te?(n.bindFramebuffer(N,te),u[N]=te,N===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=te),N===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=te),!0):!1}function ve(N,te){let Z=g,he=!1;if(N){Z=p.get(te),Z===void 0&&(Z=[],p.set(te,Z));const oe=N.textures;if(Z.length!==oe.length||Z[0]!==n.COLOR_ATTACHMENT0){for(let fe=0,Pe=oe.length;fe<Pe;fe++)Z[fe]=n.COLOR_ATTACHMENT0+fe;Z.length=oe.length,he=!0}}else Z[0]!==n.BACK&&(Z[0]=n.BACK,he=!0);he&&n.drawBuffers(Z)}function ze(N){return _!==N?(n.useProgram(N),_=N,!0):!1}const Ve={[Ii]:n.FUNC_ADD,[oh]:n.FUNC_SUBTRACT,[ch]:n.FUNC_REVERSE_SUBTRACT};Ve[lh]=n.MIN,Ve[dh]=n.MAX;const Ie={[uh]:n.ZERO,[hh]:n.ONE,[fh]:n.SRC_COLOR,[hd]:n.SRC_ALPHA,[vh]:n.SRC_ALPHA_SATURATE,[xh]:n.DST_COLOR,[mh]:n.DST_ALPHA,[ph]:n.ONE_MINUS_SRC_COLOR,[fd]:n.ONE_MINUS_SRC_ALPHA,[_h]:n.ONE_MINUS_DST_COLOR,[gh]:n.ONE_MINUS_DST_ALPHA,[Sh]:n.CONSTANT_COLOR,[Mh]:n.ONE_MINUS_CONSTANT_COLOR,[yh]:n.CONSTANT_ALPHA,[bh]:n.ONE_MINUS_CONSTANT_ALPHA};function Ke(N,te,Z,he,oe,fe,Pe,Q,ee,be){if(N===Fi){x===!0&&(we(n.BLEND),x=!1);return}if(x===!1&&(re(n.BLEND),x=!0),N!==ah){if(N!==h||be!==T){if((v!==Ii||A!==Ii)&&(n.blendEquation(n.FUNC_ADD),v=Ii,A=Ii),be)switch(N){case hr:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case dc:n.blendFunc(n.ONE,n.ONE);break;case uc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case hc:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:st("WebGLState: Invalid blending: ",N);break}else switch(N){case hr:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case dc:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case uc:st("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case hc:st("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:st("WebGLState: Invalid blending: ",N);break}E=null,S=null,y=null,m=null,M.set(0,0,0),R=0,h=N,T=be}return}oe=oe||te,fe=fe||Z,Pe=Pe||he,(te!==v||oe!==A)&&(n.blendEquationSeparate(Ve[te],Ve[oe]),v=te,A=oe),(Z!==E||he!==S||fe!==y||Pe!==m)&&(n.blendFuncSeparate(Ie[Z],Ie[he],Ie[fe],Ie[Pe]),E=Z,S=he,y=fe,m=Pe),(Q.equals(M)===!1||ee!==R)&&(n.blendColor(Q.r,Q.g,Q.b,ee),M.copy(Q),R=ee),h=N,T=!1}function et(N,te){N.side===In?we(n.CULL_FACE):re(n.CULL_FACE);let Z=N.side===Wt;te&&(Z=!Z),pt(Z),N.blending===hr&&N.transparent===!1?Ke(Fi):Ke(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),a.setFunc(N.depthFunc),a.setTest(N.depthTest),a.setMask(N.depthWrite),s.setMask(N.colorWrite);const he=N.stencilWrite;o.setTest(he),he&&(o.setMask(N.stencilWriteMask),o.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),o.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),ft(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?re(n.SAMPLE_ALPHA_TO_COVERAGE):we(n.SAMPLE_ALPHA_TO_COVERAGE)}function pt(N){L!==N&&(N?n.frontFace(n.CW):n.frontFace(n.CCW),L=N)}function Ze(N){N!==rh?(re(n.CULL_FACE),N!==P&&(N===lc?n.cullFace(n.BACK):N===sh?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):we(n.CULL_FACE),P=N}function It(N){N!==I&&(z&&n.lineWidth(N),I=N)}function ft(N,te,Z){N?(re(n.POLYGON_OFFSET_FILL),(D!==te||O!==Z)&&(D=te,O=Z,a.getReversed()&&(te=-te,Z=-Z),n.polygonOffset(te,Z))):we(n.POLYGON_OFFSET_FILL)}function ot(N){N?re(n.SCISSOR_TEST):we(n.SCISSOR_TEST)}function Rt(N){N===void 0&&(N=n.TEXTURE0+W-1),X!==N&&(n.activeTexture(N),X=N)}function xt(N,te,Z){Z===void 0&&(X===null?Z=n.TEXTURE0+W-1:Z=X);let he=Y[Z];he===void 0&&(he={type:void 0,texture:void 0},Y[Z]=he),(he.type!==N||he.texture!==te)&&(X!==Z&&(n.activeTexture(Z),X=Z),n.bindTexture(N,te||Me[N]),he.type=N,he.texture=te)}function B(){const N=Y[X];N!==void 0&&N.type!==void 0&&(n.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function Ct(){try{n.compressedTexImage2D(...arguments)}catch(N){st("WebGLState:",N)}}function tt(){try{n.compressedTexImage3D(...arguments)}catch(N){st("WebGLState:",N)}}function xe(){try{n.texSubImage2D(...arguments)}catch(N){st("WebGLState:",N)}}function se(){try{n.texSubImage3D(...arguments)}catch(N){st("WebGLState:",N)}}function Je(){try{n.compressedTexSubImage2D(...arguments)}catch(N){st("WebGLState:",N)}}function Le(){try{n.compressedTexSubImage3D(...arguments)}catch(N){st("WebGLState:",N)}}function Ue(){try{n.texStorage2D(...arguments)}catch(N){st("WebGLState:",N)}}function C(){try{n.texStorage3D(...arguments)}catch(N){st("WebGLState:",N)}}function b(){try{n.texImage2D(...arguments)}catch(N){st("WebGLState:",N)}}function G(){try{n.texImage3D(...arguments)}catch(N){st("WebGLState:",N)}}function ae(N){return f[N]!==void 0?f[N]:n.getParameter(N)}function ie(N,te){f[N]!==te&&(n.pixelStorei(N,te),f[N]=te)}function ue(N){K.equals(N)===!1&&(n.scissor(N.x,N.y,N.z,N.w),K.copy(N))}function me(N){ce.equals(N)===!1&&(n.viewport(N.x,N.y,N.z,N.w),ce.copy(N))}function J(N,te){let Z=c.get(te);Z===void 0&&(Z=new WeakMap,c.set(te,Z));let he=Z.get(N);he===void 0&&(he=n.getUniformBlockIndex(te,N.name),n.uniformBlockBinding(te,he,he),Z.set(N,he))}function j(N,te,Z){const oe=c.get(te).get(N);l[oe]!==Z&&(n.bindBufferBase(n.UNIFORM_BUFFER,oe,Z),l[oe]=Z)}function de(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),d={},f={},X=null,Y={},u={},l={},p=new WeakMap,g=[],_=null,x=!1,h=null,v=null,E=null,S=null,A=null,y=null,m=null,M=new Fe(0,0,0),R=0,T=!1,L=null,P=null,I=null,D=null,O=null,K.set(0,0,n.canvas.width,n.canvas.height),ce.set(0,0,n.canvas.width,n.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:re,disable:we,bindFramebuffer:ke,drawBuffers:ve,useProgram:ze,setBlending:Ke,setMaterial:et,setFlipSided:pt,setCullFace:Ze,setLineWidth:It,setPolygonOffset:ft,setScissorTest:ot,activeTexture:Rt,bindTexture:xt,unbindTexture:B,compressedTexImage2D:Ct,compressedTexImage3D:tt,texImage2D:b,texImage3D:G,pixelStorei:ie,getParameter:ae,updateUBOMapping:J,uniformBlockBinding:j,texStorage2D:Ue,texStorage3D:C,texSubImage2D:xe,texSubImage3D:se,compressedTexSubImage2D:Je,compressedTexSubImage3D:Le,scissor:ue,viewport:me,reset:de}}function dx(n,e,t,i,r,s,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ye,d=new WeakMap,f=new Set;let u;const p=new WeakMap,g=new Set,_=new FinalizationRegistry(C=>g.delete(C));let x=!1;try{x=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function h(C,b){return x?new OffscreenCanvas(C,b):bs("canvas")}function v(C,b,G){let ae=1;const ie=Ue(C);if((ie.width>G||ie.height>G)&&(ae=G/Math.max(ie.width,ie.height)),ae<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){const ue=Math.floor(ae*ie.width),me=Math.floor(ae*ie.height);u===void 0&&(u=h(ue,me));const J=b?h(ue,me):u;return J.width=ue,J.height=me,J.getContext("2d").drawImage(C,0,0,ue,me),Be("WebGLRenderer: Texture has been resized from ("+ie.width+"x"+ie.height+") to ("+ue+"x"+me+")."),J}else return"data"in C&&Be("WebGLRenderer: Image in DataTexture is too big ("+ie.width+"x"+ie.height+")."),C;return C}function E(C){return C.generateMipmaps}function S(C){n.generateMipmap(C)}function A(C){return C.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?n.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function y(C,b,G,ae,ie,ue=!1){if(C!==null){if(n[C]!==void 0)return n[C];Be("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let me;ae&&(me=e.get("EXT_texture_norm16"),me||Be("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let J=b;if(b===n.RED&&(G===n.FLOAT&&(J=n.R32F),G===n.HALF_FLOAT&&(J=n.R16F),G===n.UNSIGNED_BYTE&&(J=n.R8),G===n.UNSIGNED_SHORT&&me&&(J=me.R16_EXT),G===n.SHORT&&me&&(J=me.R16_SNORM_EXT)),b===n.RED_INTEGER&&(G===n.UNSIGNED_BYTE&&(J=n.R8UI),G===n.UNSIGNED_SHORT&&(J=n.R16UI),G===n.UNSIGNED_INT&&(J=n.R32UI),G===n.BYTE&&(J=n.R8I),G===n.SHORT&&(J=n.R16I),G===n.INT&&(J=n.R32I)),b===n.RG&&(G===n.FLOAT&&(J=n.RG32F),G===n.HALF_FLOAT&&(J=n.RG16F),G===n.UNSIGNED_BYTE&&(J=n.RG8),G===n.UNSIGNED_SHORT&&me&&(J=me.RG16_EXT),G===n.SHORT&&me&&(J=me.RG16_SNORM_EXT)),b===n.RG_INTEGER&&(G===n.UNSIGNED_BYTE&&(J=n.RG8UI),G===n.UNSIGNED_SHORT&&(J=n.RG16UI),G===n.UNSIGNED_INT&&(J=n.RG32UI),G===n.BYTE&&(J=n.RG8I),G===n.SHORT&&(J=n.RG16I),G===n.INT&&(J=n.RG32I)),b===n.RGB_INTEGER&&(G===n.UNSIGNED_BYTE&&(J=n.RGB8UI),G===n.UNSIGNED_SHORT&&(J=n.RGB16UI),G===n.UNSIGNED_INT&&(J=n.RGB32UI),G===n.BYTE&&(J=n.RGB8I),G===n.SHORT&&(J=n.RGB16I),G===n.INT&&(J=n.RGB32I)),b===n.RGBA_INTEGER&&(G===n.UNSIGNED_BYTE&&(J=n.RGBA8UI),G===n.UNSIGNED_SHORT&&(J=n.RGBA16UI),G===n.UNSIGNED_INT&&(J=n.RGBA32UI),G===n.BYTE&&(J=n.RGBA8I),G===n.SHORT&&(J=n.RGBA16I),G===n.INT&&(J=n.RGBA32I)),b===n.RGB&&(G===n.UNSIGNED_SHORT&&me&&(J=me.RGB16_EXT),G===n.SHORT&&me&&(J=me.RGB16_SNORM_EXT),G===n.UNSIGNED_INT_5_9_9_9_REV&&(J=n.RGB9_E5),G===n.UNSIGNED_INT_10F_11F_11F_REV&&(J=n.R11F_G11F_B10F)),b===n.RGBA){const j=ue?ys:Qe.getTransfer(ie);G===n.FLOAT&&(J=n.RGBA32F),G===n.HALF_FLOAT&&(J=n.RGBA16F),G===n.UNSIGNED_BYTE&&(J=j===at?n.SRGB8_ALPHA8:n.RGBA8),G===n.UNSIGNED_SHORT&&me&&(J=me.RGBA16_EXT),G===n.SHORT&&me&&(J=me.RGBA16_SNORM_EXT),G===n.UNSIGNED_SHORT_4_4_4_4&&(J=n.RGBA4),G===n.UNSIGNED_SHORT_5_5_5_1&&(J=n.RGB5_A1)}return(J===n.R16F||J===n.R32F||J===n.RG16F||J===n.RG32F||J===n.RGBA16F||J===n.RGBA32F)&&e.get("EXT_color_buffer_float"),J}function m(C,b){let G;return C?b===null||b===Mn||b===zi?G=n.DEPTH24_STENCIL8:b===cn?G=n.DEPTH32F_STENCIL8:b===gr&&(G=n.DEPTH24_STENCIL8,Be("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===Mn||b===zi?G=n.DEPTH_COMPONENT24:b===cn?G=n.DEPTH_COMPONENT32F:b===gr&&(G=n.DEPTH_COMPONENT16),G}function M(C,b){return E(C)===!0||C.isFramebufferTexture&&C.minFilter!==Dt&&C.minFilter!==Ht?Math.log2(Math.max(b.width,b.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?b.mipmaps.length:1}function R(C){const b=new WeakRef(C);i.get(C).__ref=b,g.add(b),_.register(C,b,b)}function T(C){const b=i.get(C).__ref;b!==void 0&&(g.delete(b),_.unregister(b))}function L(C){I(C.target)}function P(C){D(C.target)}function I(C){C.removeEventListener("dispose",L),T(C),W(C),C.isVideoTexture&&d.delete(C),C.isHTMLTexture&&f.delete(C)}function D(C){C.removeEventListener("dispose",P),T(C),$(C)}function O(){for(const C of g){const b=C.deref();b!==void 0&&(b.isRenderTarget===!0?D(b):I(b))}g.clear(),f.clear()}function W(C){const b=i.get(C);if(b.__webglInit===void 0)return;const G=C.source,ae=p.get(G);if(ae){const ie=ae[b.__cacheKey];ie.usedTimes--,ie.usedTimes===0&&z(C),Object.keys(ae).length===0&&p.delete(G)}i.remove(C)}function z(C){const b=i.get(C);n.deleteTexture(b.__webglTexture);const G=C.source,ae=p.get(G);delete ae[b.__cacheKey],a.memory.textures--}function $(C){const b=i.get(C);b.__depthDisposeCallback&&b.__depthDisposeCallback();const G=C.depthTexture;if(G&&G.renderTarget===C&&I(G),C.isWebGLCubeRenderTarget)for(let ie=0;ie<6;ie++){if(Array.isArray(b.__webglFramebuffer[ie]))for(let ue=0;ue<b.__webglFramebuffer[ie].length;ue++)n.deleteFramebuffer(b.__webglFramebuffer[ie][ue]);else n.deleteFramebuffer(b.__webglFramebuffer[ie]);b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer[ie])}else{if(Array.isArray(b.__webglFramebuffer))for(let ie=0;ie<b.__webglFramebuffer.length;ie++)n.deleteFramebuffer(b.__webglFramebuffer[ie]);else n.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&n.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let ie=0;ie<b.__webglColorRenderbuffer.length;ie++)b.__webglColorRenderbuffer[ie]&&n.deleteRenderbuffer(b.__webglColorRenderbuffer[ie]);b.__webglDepthRenderbuffer&&n.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const ae=C.textures;for(let ie=0,ue=ae.length;ie<ue;ie++){const me=i.get(ae[ie]);me.__webglTexture&&(n.deleteTexture(me.__webglTexture),a.memory.textures--),i.remove(ae[ie])}i.remove(C)}let U=0;function X(){U=0}function Y(){return U}function ne(C){U=C}function De(){const C=U;return C>=r.maxTextures&&Be("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+r.maxTextures),U+=1,C}function K(C){const b=[];return b.push(C.wrapS),b.push(C.wrapT),b.push(C.wrapR||0),b.push(C.magFilter),b.push(C.minFilter),b.push(C.anisotropy),b.push(C.internalFormat),b.push(C.format),b.push(C.type),b.push(C.generateMipmaps),b.push(C.mipmapsAutoUpdate),b.push(C.premultiplyAlpha),b.push(C.flipY),b.push(C.unpackAlignment),b.push(C.colorSpace),b.join()}function ce(C,b){const G=i.get(C);if(C.isVideoTexture&&Je(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&G.__version!==C.version){const ae=C.image;if(ae===null)Be("WebGLRenderer: Texture marked for update but no image data found.");else if(ae.complete===!1)Be("WebGLRenderer: Texture marked for update but image is incomplete");else{et(G,C,b);return}}else C.isExternalTexture&&(G.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,G.__webglTexture,n.TEXTURE0+b)}function le(C,b){const G=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&G.__version!==C.version){et(G,C,b);return}else C.isExternalTexture&&(G.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,G.__webglTexture,n.TEXTURE0+b)}function Me(C,b){const G=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&G.__version!==C.version){et(G,C,b);return}t.bindTexture(n.TEXTURE_3D,G.__webglTexture,n.TEXTURE0+b)}function re(C,b){const G=i.get(C);if(C.version>0&&G.__version!==C.version){pt(G,C,b);return}t.bindTexture(n.TEXTURE_CUBE_MAP,G.__webglTexture,n.TEXTURE0+b)}const we={[Pa]:n.REPEAT,[Nn]:n.CLAMP_TO_EDGE,[Da]:n.MIRRORED_REPEAT},ke={[Dt]:n.NEAREST,[Th]:n.NEAREST_MIPMAP_NEAREST,[Cr]:n.NEAREST_MIPMAP_LINEAR,[Ht]:n.LINEAR,[Os]:n.LINEAR_MIPMAP_NEAREST,[$n]:n.LINEAR_MIPMAP_LINEAR},ve={[Lh]:n.NEVER,[Pd]:n.ALWAYS,[Ph]:n.LESS,[Cd]:n.LEQUAL,[Dh]:n.EQUAL,[Ld]:n.GEQUAL,[Ih]:n.GREATER,[Nh]:n.NOTEQUAL};function ze(C,b){if(b.type===cn&&e.has("OES_texture_float_linear")===!1&&(b.magFilter===Ht||b.magFilter===Os||b.magFilter===Cr||b.magFilter===$n||b.minFilter===Ht||b.minFilter===Os||b.minFilter===Cr||b.minFilter===$n)&&Be("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(C,n.TEXTURE_WRAP_S,we[b.wrapS]),n.texParameteri(C,n.TEXTURE_WRAP_T,we[b.wrapT]),(C===n.TEXTURE_3D||C===n.TEXTURE_2D_ARRAY)&&n.texParameteri(C,n.TEXTURE_WRAP_R,we[b.wrapR]),n.texParameteri(C,n.TEXTURE_MAG_FILTER,ke[b.magFilter]),n.texParameteri(C,n.TEXTURE_MIN_FILTER,ke[b.minFilter]),b.compareFunction&&(n.texParameteri(C,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(C,n.TEXTURE_COMPARE_FUNC,ve[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===Dt||b.minFilter!==Cr&&b.minFilter!==$n||b.type===cn&&e.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||i.get(b).__currentAnisotropy){const G=e.get("EXT_texture_filter_anisotropic");n.texParameterf(C,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,r.getMaxAnisotropy())),i.get(b).__currentAnisotropy=b.anisotropy}}}function Ve(C,b){let G=!1;C.__webglInit===void 0&&(C.__webglInit=!0,b.addEventListener("dispose",L),R(b));const ae=b.source;let ie=p.get(ae);ie===void 0&&(ie={},p.set(ae,ie));const ue=K(b);if(ue!==C.__cacheKey){ie[ue]===void 0&&(ie[ue]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,G=!0),ie[ue].usedTimes++;const me=ie[C.__cacheKey];me!==void 0&&(ie[C.__cacheKey].usedTimes--,me.usedTimes===0&&z(b)),C.__cacheKey=ue,C.__webglTexture=ie[ue].texture}return G}function Ie(C,b,G){return Math.floor(Math.floor(C/G)/b)}function Ke(C,b,G,ae){const ue=C.updateRanges;if(ue.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,b.width,b.height,G,ae,b.data);else{ue.sort((N,te)=>N.start-te.start);let me=0;for(let N=1;N<ue.length;N++){const te=ue[me],Z=ue[N],he=te.start+te.count,oe=Ie(Z.start,b.width,4),fe=Ie(te.start,b.width,4);Z.start<=he+1&&oe===fe&&Ie(Z.start+Z.count-1,b.width,4)===oe?te.count=Math.max(te.count,Z.start+Z.count-te.start):(++me,ue[me]=Z)}ue.length=me+1;const J=t.getParameter(n.UNPACK_ROW_LENGTH),j=t.getParameter(n.UNPACK_SKIP_PIXELS),de=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,b.width);for(let N=0,te=ue.length;N<te;N++){const Z=ue[N],he=Math.floor(Z.start/4),oe=Math.ceil(Z.count/4),fe=he%b.width,Pe=Math.floor(he/b.width),Q=oe,ee=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,fe),t.pixelStorei(n.UNPACK_SKIP_ROWS,Pe),t.texSubImage2D(n.TEXTURE_2D,0,fe,Pe,Q,ee,G,ae,b.data)}C.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,J),t.pixelStorei(n.UNPACK_SKIP_PIXELS,j),t.pixelStorei(n.UNPACK_SKIP_ROWS,de)}}function et(C,b,G){let ae=n.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(ae=n.TEXTURE_2D_ARRAY),b.isData3DTexture&&(ae=n.TEXTURE_3D);const ie=Ve(C,b),ue=b.source;t.bindTexture(ae,C.__webglTexture,n.TEXTURE0+G);const me=i.get(ue);if(ue.version!==me.__version||ie===!0){if(t.activeTexture(n.TEXTURE0+G),(typeof ImageBitmap<"u"&&b.image instanceof ImageBitmap)===!1){const ee=Qe.getPrimaries(Qe.workingColorSpace),be=b.colorSpace===Xn?null:Qe.getPrimaries(b.colorSpace),Ne=b.colorSpace===Xn||ee===be?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ne)}t.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment);let j=v(b.image,!1,r.maxTextureSize);j=Le(b,j);const de=s.convert(b.format,b.colorSpace),N=s.convert(b.type);let te=y(b.internalFormat,de,N,b.normalized,b.colorSpace,b.isVideoTexture);ze(ae,b);let Z;const he=b.mipmaps,oe=b.isVideoTexture!==!0,fe=me.__version===void 0||ie===!0,Pe=ue.dataReady,Q=M(b,j);if(b.isDepthTexture)te=m(b.format===qn,b.type),fe&&(oe?t.texStorage2D(n.TEXTURE_2D,1,te,j.width,j.height):t.texImage2D(n.TEXTURE_2D,0,te,j.width,j.height,0,de,N,null));else if(b.isDataTexture)if(he.length>0){oe&&fe&&t.texStorage2D(n.TEXTURE_2D,Q,te,he[0].width,he[0].height);for(let ee=0,be=he.length;ee<be;ee++)Z=he[ee],oe?Pe&&t.texSubImage2D(n.TEXTURE_2D,ee,0,0,Z.width,Z.height,de,N,Z.data):t.texImage2D(n.TEXTURE_2D,ee,te,Z.width,Z.height,0,de,N,Z.data);b.generateMipmaps=!1}else oe?(fe&&t.texStorage2D(n.TEXTURE_2D,Q,te,j.width,j.height),Pe&&Ke(b,j,de,N)):t.texImage2D(n.TEXTURE_2D,0,te,j.width,j.height,0,de,N,j.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){oe&&fe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Q,te,he[0].width,he[0].height,j.depth);for(let ee=0,be=he.length;ee<be;ee++)if(Z=he[ee],b.format!==_n)if(de!==null)if(oe){if(Pe)if(b.layerUpdates.size>0){const Ne=Vc(Z.width,Z.height,b.format,b.type);for(const pe of b.layerUpdates){const nt=Z.data.subarray(pe*Ne/Z.data.BYTES_PER_ELEMENT,(pe+1)*Ne/Z.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ee,0,0,pe,Z.width,Z.height,1,de,nt)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ee,0,0,0,Z.width,Z.height,j.depth,de,Z.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ee,te,Z.width,Z.height,j.depth,0,Z.data,0,0);else Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else oe?Pe&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,ee,0,0,0,Z.width,Z.height,j.depth,de,N,Z.data):t.texImage3D(n.TEXTURE_2D_ARRAY,ee,te,Z.width,Z.height,j.depth,0,de,N,Z.data);b.layerUpdates.size>0&&b.clearLayerUpdates()}else{oe&&fe&&t.texStorage2D(n.TEXTURE_2D,Q,te,he[0].width,he[0].height);for(let ee=0,be=he.length;ee<be;ee++)Z=he[ee],b.format!==_n?de!==null?oe?Pe&&t.compressedTexSubImage2D(n.TEXTURE_2D,ee,0,0,Z.width,Z.height,de,Z.data):t.compressedTexImage2D(n.TEXTURE_2D,ee,te,Z.width,Z.height,0,Z.data):Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):oe?Pe&&t.texSubImage2D(n.TEXTURE_2D,ee,0,0,Z.width,Z.height,de,N,Z.data):t.texImage2D(n.TEXTURE_2D,ee,te,Z.width,Z.height,0,de,N,Z.data)}else if(b.isDataArrayTexture)if(oe){if(fe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Q,te,j.width,j.height,j.depth),Pe)if(b.layerUpdates.size>0){const ee=Vc(j.width,j.height,b.format,b.type);for(const be of b.layerUpdates){const Ne=j.data.subarray(be*ee/j.data.BYTES_PER_ELEMENT,(be+1)*ee/j.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,be,j.width,j.height,1,de,N,Ne)}b.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,de,N,j.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,te,j.width,j.height,j.depth,0,de,N,j.data);else if(b.isData3DTexture)oe?(fe&&t.texStorage3D(n.TEXTURE_3D,Q,te,j.width,j.height,j.depth),Pe&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,de,N,j.data)):t.texImage3D(n.TEXTURE_3D,0,te,j.width,j.height,j.depth,0,de,N,j.data);else if(b.isFramebufferTexture){if(fe)if(oe)t.texStorage2D(n.TEXTURE_2D,Q,te,j.width,j.height);else{let ee=j.width,be=j.height;for(let Ne=0;Ne<Q;Ne++)t.texImage2D(n.TEXTURE_2D,Ne,te,ee,be,0,de,N,null),ee>>=1,be>>=1}}else if(b.isHTMLTexture){if("texElementImage2D"in n){const ee=n.canvas;if(ee.hasAttribute("layoutsubtree")||ee.setAttribute("layoutsubtree","true"),j.parentNode!==ee){ee.appendChild(j),f.add(b),ee.onpaint=be=>{const Ne=be.changedElements;for(const pe of f)Ne.includes(pe.image)&&(pe.needsUpdate=!0)},ee.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,j);else{const Ne=n.RGBA,pe=n.RGBA,nt=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,Ne,pe,nt,j)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(he.length>0){if(oe&&fe){const ee=Ue(he[0]);t.texStorage2D(n.TEXTURE_2D,Q,te,ee.width,ee.height)}for(let ee=0,be=he.length;ee<be;ee++)Z=he[ee],oe?Pe&&t.texSubImage2D(n.TEXTURE_2D,ee,0,0,de,N,Z):t.texImage2D(n.TEXTURE_2D,ee,te,de,N,Z);b.generateMipmaps=!1}else if(oe){if(fe){const ee=Ue(j);t.texStorage2D(n.TEXTURE_2D,Q,te,ee.width,ee.height)}Pe&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,de,N,j)}else t.texImage2D(n.TEXTURE_2D,0,te,de,N,j);E(b)&&b.mipmapsAutoUpdate===!0&&S(ae),me.__version=ue.version,b.onUpdate&&b.onUpdate(b)}C.__version=b.version}function pt(C,b,G){if(b.image.length!==6)return;const ae=Ve(C,b),ie=b.source;t.bindTexture(n.TEXTURE_CUBE_MAP,C.__webglTexture,n.TEXTURE0+G);const ue=i.get(ie);if(ie.version!==ue.__version||ae===!0){t.activeTexture(n.TEXTURE0+G);const me=Qe.getPrimaries(Qe.workingColorSpace),J=b.colorSpace===Xn?null:Qe.getPrimaries(b.colorSpace),j=b.colorSpace===Xn||me===J?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);const de=b.isCompressedTexture||b.image[0].isCompressedTexture,N=b.image[0]&&b.image[0].isDataTexture,te=[];for(let pe=0;pe<6;pe++)!de&&!N?te[pe]=v(b.image[pe],!0,r.maxCubemapSize):te[pe]=N?b.image[pe].image:b.image[pe],te[pe]=Le(b,te[pe]);const Z=te[0],he=s.convert(b.format,b.colorSpace),oe=s.convert(b.type);let fe=y(b.internalFormat,he,oe,b.normalized,b.colorSpace);const Pe=b.isVideoTexture!==!0,Q=ue.__version===void 0||ae===!0,ee=ie.dataReady;let be=M(b,Z);ze(n.TEXTURE_CUBE_MAP,b);let Ne;if(b.isDepthTexture){if(fe=m(b.format===qn,b.type),Q)if(Pe)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,fe,Z.width,Z.height);else for(let pe=0;pe<6;pe++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,fe,Z.width,Z.height,0,he,oe,null)}else if(de){Pe&&Q&&t.texStorage2D(n.TEXTURE_CUBE_MAP,be,fe,Z.width,Z.height);for(let pe=0;pe<6;pe++){Ne=te[pe].mipmaps;for(let nt=0;nt<Ne.length;nt++){const dt=Ne[nt];b.format!==_n?he!==null?Pe?ee&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,nt,0,0,dt.width,dt.height,he,dt.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,nt,fe,dt.width,dt.height,0,dt.data):Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Pe?ee&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,nt,0,0,dt.width,dt.height,he,oe,dt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,nt,fe,dt.width,dt.height,0,he,oe,dt.data)}}}else{if(Ne=b.mipmaps,Pe&&Q){Ne.length>0&&be++;const pe=Ue(te[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,be,fe,pe.width,pe.height)}for(let pe=0;pe<6;pe++)if(N){Pe?ee&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,te[pe].width,te[pe].height,he,oe,te[pe].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,fe,te[pe].width,te[pe].height,0,he,oe,te[pe].data);for(let nt=0;nt<Ne.length;nt++){const un=Ne[nt].image[pe].image;Pe?ee&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,nt+1,0,0,un.width,un.height,he,oe,un.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,nt+1,fe,un.width,un.height,0,he,oe,un.data)}}else{Pe?ee&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,he,oe,te[pe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,fe,he,oe,te[pe]);for(let nt=0;nt<Ne.length;nt++){const dt=Ne[nt];Pe?ee&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,nt+1,0,0,he,oe,dt.image[pe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,nt+1,fe,he,oe,dt.image[pe])}}}E(b)&&b.mipmapsAutoUpdate===!0&&S(n.TEXTURE_CUBE_MAP),ue.__version=ie.version,b.onUpdate&&b.onUpdate(b)}C.__version=b.version}function Ze(C,b,G,ae,ie,ue){const me=s.convert(G.format,G.colorSpace),J=s.convert(G.type),j=y(G.internalFormat,me,J,G.normalized,G.colorSpace),de=i.get(b),N=i.get(G);if(N.__renderTarget=b,!de.__hasExternalTextures){const te=Math.max(1,b.width>>ue),Z=Math.max(1,b.height>>ue);ie===n.TEXTURE_3D||ie===n.TEXTURE_2D_ARRAY?t.texImage3D(ie,ue,j,te,Z,b.depth,0,me,J,null):t.texImage2D(ie,ue,j,te,Z,0,me,J,null)}t.bindFramebuffer(n.FRAMEBUFFER,C),se(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ae,ie,N.__webglTexture,0,xe(b)):(ie===n.TEXTURE_2D||ie>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&ie<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ae,ie,N.__webglTexture,ue),t.bindFramebuffer(n.FRAMEBUFFER,null)}function It(C,b,G){if(n.bindRenderbuffer(n.RENDERBUFFER,C),b.depthBuffer){const ae=b.depthTexture,ie=ae&&ae.isDepthTexture?ae.type:null,ue=m(b.stencilBuffer,ie),me=b.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;se(b)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,xe(b),ue,b.width,b.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,xe(b),ue,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,ue,b.width,b.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,me,n.RENDERBUFFER,C)}else{const ae=b.textures;for(let ie=0;ie<ae.length;ie++){const ue=ae[ie],me=s.convert(ue.format,ue.colorSpace),J=s.convert(ue.type),j=y(ue.internalFormat,me,J,ue.normalized,ue.colorSpace);se(b)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,xe(b),j,b.width,b.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,xe(b),j,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,j,b.width,b.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function ft(C,b,G){const ae=b.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,C),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const ie=i.get(b.depthTexture);ie.__renderTarget=b;const ue=ae?b.depthTexture.image[0]:b.depthTexture.image;(!ie.__webglTexture||ue.width!==b.width||ue.height!==b.height)&&(ue.width=b.width,ue.height=b.height,b.depthTexture.needsUpdate=!0),ae?re(b.depthTexture,0):ce(b.depthTexture,0);const me=ie.__webglTexture,J=xe(b),j=ae?n.TEXTURE_CUBE_MAP_POSITIVE_X+G:n.TEXTURE_2D,de=b.depthTexture.format===qn?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(b.depthTexture.format===Kn)se(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,de,j,me,0,J):n.framebufferTexture2D(n.FRAMEBUFFER,de,j,me,0);else if(b.depthTexture.format===qn)se(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,de,j,me,0,J):n.framebufferTexture2D(n.FRAMEBUFFER,de,j,me,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ot(C){const b=i.get(C),G=C.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==C.depthTexture){const ae=C.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),ae){const ie=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,ae.removeEventListener("dispose",ie)};ae.addEventListener("dispose",ie),b.__depthDisposeCallback=ie}b.__boundDepthTexture=ae}if(C.depthTexture&&!b.__autoAllocateDepthBuffer)if(G)for(let ae=0;ae<6;ae++)ft(b.__webglFramebuffer[ae],C,ae);else C.texture.mipmaps.length>0?ft(b.__webglFramebuffer[0],C,0):ft(b.__webglFramebuffer,C,0);else if(G){b.__webglDepthbuffer=[];for(let ae=0;ae<6;ae++)if(t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[ae]),b.__webglDepthbuffer[ae]===void 0)b.__webglDepthbuffer[ae]=n.createRenderbuffer(),It(b.__webglDepthbuffer[ae],C,!1);else{const ie=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ue=b.__webglDepthbuffer[ae];n.bindRenderbuffer(n.RENDERBUFFER,ue),n.framebufferRenderbuffer(n.FRAMEBUFFER,ie,n.RENDERBUFFER,ue)}}else if(C.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=n.createRenderbuffer(),It(b.__webglDepthbuffer,C,!1);else{const ie=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ue=b.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,ue),n.framebufferRenderbuffer(n.FRAMEBUFFER,ie,n.RENDERBUFFER,ue)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function Rt(C,b,G){const ae=i.get(C);b!==void 0&&Ze(ae.__webglFramebuffer,C,C.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),G!==void 0&&ot(C)}function xt(C){const b=C.texture,G=i.get(C),ae=i.get(b);C.addEventListener("dispose",P),R(C);const ie=C.textures,ue=C.isWebGLCubeRenderTarget===!0,me=ie.length>1;if(me||(ae.__webglTexture===void 0&&(ae.__webglTexture=n.createTexture()),ae.__version=b.version,a.memory.textures++),ue){G.__webglFramebuffer=[];for(let J=0;J<6;J++)if(b.mipmaps.length>0){G.__webglFramebuffer[J]=[];for(let j=0;j<b.mipmaps.length;j++)G.__webglFramebuffer[J][j]=n.createFramebuffer()}else G.__webglFramebuffer[J]=n.createFramebuffer()}else{if(b.mipmaps.length>0){G.__webglFramebuffer=[];for(let J=0;J<b.mipmaps.length;J++)G.__webglFramebuffer[J]=n.createFramebuffer()}else G.__webglFramebuffer=n.createFramebuffer();if(me)for(let J=0,j=ie.length;J<j;J++){const de=i.get(ie[J]);de.__webglTexture===void 0&&(de.__webglTexture=n.createTexture(),a.memory.textures++)}if(C.samples>0&&se(C)===!1){G.__webglMultisampledFramebuffer=n.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let J=0;J<ie.length;J++){const j=ie[J];G.__webglColorRenderbuffer[J]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,G.__webglColorRenderbuffer[J]);const de=s.convert(j.format,j.colorSpace),N=s.convert(j.type),te=y(j.internalFormat,de,N,j.normalized,j.colorSpace,C.isXRRenderTarget===!0),Z=xe(C);n.renderbufferStorageMultisample(n.RENDERBUFFER,Z,te,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+J,n.RENDERBUFFER,G.__webglColorRenderbuffer[J])}n.bindRenderbuffer(n.RENDERBUFFER,null),C.depthBuffer&&(G.__webglDepthRenderbuffer=n.createRenderbuffer(),It(G.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(ue){t.bindTexture(n.TEXTURE_CUBE_MAP,ae.__webglTexture),ze(n.TEXTURE_CUBE_MAP,b);for(let J=0;J<6;J++)if(b.mipmaps.length>0)for(let j=0;j<b.mipmaps.length;j++)Ze(G.__webglFramebuffer[J][j],C,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+J,j);else Ze(G.__webglFramebuffer[J],C,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0);E(b)?S(n.TEXTURE_CUBE_MAP):b.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),t.unbindTexture()}else if(me){for(let J=0,j=ie.length;J<j;J++){const de=ie[J],N=i.get(de);let te=n.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(te=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(te,N.__webglTexture),ze(te,de),Ze(G.__webglFramebuffer,C,de,n.COLOR_ATTACHMENT0+J,te,0),E(de)&&S(te)}t.unbindTexture()}else{let J=n.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(J=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(J,ae.__webglTexture),ze(J,b),b.mipmaps.length>0)for(let j=0;j<b.mipmaps.length;j++)Ze(G.__webglFramebuffer[j],C,b,n.COLOR_ATTACHMENT0,J,j);else Ze(G.__webglFramebuffer,C,b,n.COLOR_ATTACHMENT0,J,0);E(b)?S(J):b.mipmaps.length>0&&n.texParameteri(J,n.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),t.unbindTexture()}C.depthBuffer&&ot(C)}function B(C){const b=C.textures;for(let G=0,ae=b.length;G<ae;G++){const ie=b[G];if(E(ie)&&ie.mipmapsAutoUpdate===!0){const ue=A(C),me=i.get(ie).__webglTexture;t.bindTexture(ue,me),S(ue),t.unbindTexture()}}}const Ct=[];function tt(C){if(C.samples>0){if(se(C)===!1){const b=C.textures,G=C.width,ae=C.height;let ie=n.COLOR_BUFFER_BIT;const ue=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,me=i.get(C),J=b.length>1;if(J)for(let de=0;de<b.length;de++)t.bindFramebuffer(n.FRAMEBUFFER,me.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+de,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,me.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+de,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,me.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,me.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,me.__webglFramebuffer);for(let de=0;de<b.length;de++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(ie|=n.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(ie|=n.STENCIL_BUFFER_BIT)),J){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,me.__webglColorRenderbuffer[de]);const N=i.get(b[de]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,N,0)}n.blitFramebuffer(0,0,G,ae,0,0,G,ae,ie,n.NEAREST),l===!0&&(Ct.length=0,Ct.push(n.COLOR_ATTACHMENT0+de),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&Ct.push(ue),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Ct))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),J)for(let de=0;de<b.length;de++){t.bindFramebuffer(n.FRAMEBUFFER,me.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+de,n.RENDERBUFFER,me.__webglColorRenderbuffer[de]);const N=i.get(b[de]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,me.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+de,n.TEXTURE_2D,N,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,me.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&l){const b=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[b])}}}function xe(C){return Math.min(r.maxSamples,C.samples)}function se(C){const b=i.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function Je(C){const b=a.render.frame;d.get(C)!==b&&(d.set(C,b),C.update())}function Le(C,b){const G=C.colorSpace,ae=C.format,ie=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||G!==Ms&&G!==Xn&&(Qe.getTransfer(G)===at?(ae!==_n||ie!==Kt)&&Be("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):st("WebGLTextures: Unsupported texture color space:",G)),b}function Ue(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=De,this.resetTextureUnits=X,this.getTextureUnits=Y,this.setTextureUnits=ne,this.setTexture2D=ce,this.setTexture2DArray=le,this.setTexture3D=Me,this.setTextureCube=re,this.rebindTextures=Rt,this.setupRenderTarget=xt,this.updateRenderTargetMipmap=B,this.updateMultisampleRenderTarget=tt,this.setupDepthRenderbuffer=ot,this.setupFrameBufferTexture=Ze,this.useMultisampledRTT=se,this.dispose=O}function ux(n,e){function t(i,r=Xn){let s;const a=Qe.getTransfer(r);if(i===Kt)return n.UNSIGNED_BYTE;if(i===Io)return n.UNSIGNED_SHORT_4_4_4_4;if(i===No)return n.UNSIGNED_SHORT_5_5_5_1;if(i===wd)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Td)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===bd)return n.BYTE;if(i===Ed)return n.SHORT;if(i===gr)return n.UNSIGNED_SHORT;if(i===Do)return n.INT;if(i===Mn)return n.UNSIGNED_INT;if(i===cn)return n.FLOAT;if(i===yn)return n.HALF_FLOAT;if(i===Ad)return n.ALPHA;if(i===Rd)return n.RGB;if(i===_n)return n.RGBA;if(i===Kn)return n.DEPTH_COMPONENT;if(i===qn)return n.DEPTH_STENCIL;if(i===Uo)return n.RED;if(i===Fo)return n.RED_INTEGER;if(i===ui)return n.RG;if(i===Oo)return n.RG_INTEGER;if(i===Bo)return n.RGBA_INTEGER;if(i===ds||i===us||i===hs||i===fs)if(a===at)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===ds)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===us)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===hs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===fs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===ds)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===us)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===hs)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===fs)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Ia||i===Na||i===Ua||i===Fa)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===Ia)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Na)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Ua)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Fa)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Oa||i===Ba||i===za||i===ka||i===Ga||i===vs||i===Ha)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(i===Oa||i===Ba)return a===at?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===za)return a===at?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(i===ka)return s.COMPRESSED_R11_EAC;if(i===Ga)return s.COMPRESSED_SIGNED_R11_EAC;if(i===vs)return s.COMPRESSED_RG11_EAC;if(i===Ha)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Va||i===Wa||i===Xa||i===$a||i===qa||i===Ya||i===Ka||i===Za||i===Ja||i===Qa||i===ja||i===eo||i===to||i===no)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(i===Va)return a===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Wa)return a===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Xa)return a===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===$a)return a===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===qa)return a===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Ya)return a===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Ka)return a===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Za)return a===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Ja)return a===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Qa)return a===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===ja)return a===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===eo)return a===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===to)return a===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===no)return a===at?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===io||i===ro||i===so)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(i===io)return a===at?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===ro)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===so)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===ao||i===oo||i===Ss||i===co)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(i===ao)return s.COMPRESSED_RED_RGTC1_EXT;if(i===oo)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Ss)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===co)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===zi?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}const hx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,fx=`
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

}`;class px{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const i=new Vd(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,i=new hi({vertexShader:hx,fragmentShader:fx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Mt(new Er(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class mx extends fi{constructor(e,t){super();const i=this;let r=null,s=1,a=null,o="local-floor",l=1,c=null,d=null,f=null,u=null,p=null,g=null;const _=typeof XRWebGLBinding<"u",x=new px,h={},v=t.getContextAttributes();let E=null,S=null;const A=[],y=[],m=new Ye;let M=null,R=null;const T=new Yt;T.viewport=new _t;const L=new Yt;L.viewport=new _t;const P=[T,L],I=new Tf;let D=null,O=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let ce=A[K];return ce===void 0&&(ce=new $s,A[K]=ce),ce.getTargetRaySpace()},this.getControllerGrip=function(K){let ce=A[K];return ce===void 0&&(ce=new $s,A[K]=ce),ce.getGripSpace()},this.getHand=function(K){let ce=A[K];return ce===void 0&&(ce=new $s,A[K]=ce),ce.getHandSpace()};function W(K){const ce=y.indexOf(K.inputSource);if(ce===-1)return;const le=A[ce];le!==void 0&&(le.update(K.inputSource,K.frame,c||a),le.dispatchEvent({type:K.type,data:K.inputSource}))}function z(){r.removeEventListener("select",W),r.removeEventListener("selectstart",W),r.removeEventListener("selectend",W),r.removeEventListener("squeeze",W),r.removeEventListener("squeezestart",W),r.removeEventListener("squeezeend",W),r.removeEventListener("end",z),r.removeEventListener("inputsourceschange",$);for(let K=0;K<A.length;K++){const ce=y[K];ce!==null&&(y[K]=null,A[K].disconnect(ce))}D=null,O=null,x.reset();for(const K in h)delete h[K];if(e.setRenderTarget(E),p=null,u=null,f=null,r=null,S=null,De.stop(),i.isPresenting=!1,e.setPixelRatio(M),e.setSize(m.width,m.height,!1),R!==null){const K=R.camera;K.fov=R.fov,K.zoom=R.zoom,K.updateProjectionMatrix(),R=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){s=K,i.isPresenting===!0&&Be("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){o=K,i.isPresenting===!0&&Be("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return f===null&&_&&(f=new XRWebGLBinding(r,t)),f},this.getFrame=function(){return g},this.getSession=function(){return r},this.setSession=async function(K){if(r=K,r!==null){if(E=e.getRenderTarget(),r.addEventListener("select",W),r.addEventListener("selectstart",W),r.addEventListener("selectend",W),r.addEventListener("squeeze",W),r.addEventListener("squeezestart",W),r.addEventListener("squeezeend",W),r.addEventListener("end",z),r.addEventListener("inputsourceschange",$),v.xrCompatible!==!0&&await t.makeXRCompatible(),M=e.getPixelRatio(),e.getSize(m),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let le=null,Me=null,re=null;v.depth&&(re=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,le=v.stencil?qn:Kn,Me=v.stencil?zi:Mn);const we={colorFormat:t.RGBA8,depthFormat:re,scaleFactor:s};f=this.getBinding(),u=f.createProjectionLayer(we),r.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),S=new vn(u.textureWidth,u.textureHeight,{format:_n,type:Kt,depthTexture:new ki(u.textureWidth,u.textureHeight,Me,void 0,void 0,void 0,void 0,void 0,void 0,le),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{const le={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:s};p=new XRWebGLLayer(r,t,le),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),S=new vn(p.framebufferWidth,p.framebufferHeight,{format:_n,type:Kt,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await r.requestReferenceSpace(o),De.setContext(r),De.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function $(K){for(let ce=0;ce<K.removed.length;ce++){const le=K.removed[ce],Me=y.indexOf(le);Me>=0&&(y[Me]=null,A[Me].disconnect(le))}for(let ce=0;ce<K.added.length;ce++){const le=K.added[ce];let Me=y.indexOf(le);if(Me===-1){for(let we=0;we<A.length;we++)if(we>=y.length){y.push(le),Me=we;break}else if(y[we]===null){y[we]=le,Me=we;break}if(Me===-1)break}const re=A[Me];re&&re.connect(le)}}function U(K,ce){ce===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(ce.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(r===null)return;let ce=K.near,le=K.far;x.texture!==null&&(x.depthNear>0&&(ce=x.depthNear),x.depthFar>0&&(le=x.depthFar)),I.near=L.near=T.near=ce,I.far=L.far=T.far=le,(D!==I.near||O!==I.far)&&(r.updateRenderState({depthNear:I.near,depthFar:I.far}),D=I.near,O=I.far),I.layers.mask=K.layers.mask|6,T.layers.mask=I.layers.mask&-5,L.layers.mask=I.layers.mask&-3;const Me=K.parent,re=I.cameras;U(I,Me);for(let we=0;we<re.length;we++)U(re[we],Me);I.projectionMatrix.copy(T.projectionMatrix),I.projectionMatrixInverse.copy(T.projectionMatrixInverse),R===null&&K.isPerspectiveCamera&&(R={camera:K,fov:K.fov,zoom:K.zoom}),X(K,I,Me)};function X(K,ce,le){le===null?K.matrix.copy(ce.matrixWorld):(K.matrix.copy(le.matrixWorld),K.matrix.invert(),K.matrix.multiply(ce.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(ce.projectionMatrix),K.projectionMatrixInverse.copy(ce.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=uo*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return I},this.getFoveation=function(){if(!(u===null&&p===null))return l},this.setFoveation=function(K){l=K,u!==null&&(u.fixedFoveation=K),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=K)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(I)},this.getCameraTexture=function(K){return h[K]};let Y=null;function ne(K,ce){if(d=ce.getViewerPose(c||a),g=ce,d!==null){const le=d.views;p!==null&&(e.setRenderTargetFramebuffer(S,p.framebuffer),e.setRenderTarget(S));let Me=!1;le.length!==I.cameras.length&&(I.cameras.length=0,Me=!0);for(let ve=0;ve<le.length;ve++){const ze=le[ve];let Ve=null;if(p!==null)Ve=p.getViewport(ze);else{const Ke=f.getViewSubImage(u,ze);Ve=Ke.viewport,ve===0&&(e.setRenderTargetTextures(S,Ke.colorTexture,Ke.depthStencilTexture),e.setRenderTarget(S))}let Ie=P[ve];Ie===void 0&&(Ie=new Yt,Ie.layers.enable(ve),Ie.viewport=new _t,P[ve]=Ie),Ie.matrix.fromArray(ze.transform.matrix),Ie.matrix.decompose(Ie.position,Ie.quaternion,Ie.scale),Ie.projectionMatrix.fromArray(ze.projectionMatrix),Ie.projectionMatrixInverse.copy(Ie.projectionMatrix).invert(),Ie.viewport.set(Ve.x,Ve.y,Ve.width,Ve.height),ve===0&&(I.matrix.copy(Ie.matrix),I.matrix.decompose(I.position,I.quaternion,I.scale)),Me===!0&&I.cameras.push(Ie)}const re=r.enabledFeatures;if(re&&re.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&_){f=i.getBinding();const ve=f.getDepthInformation(le[0]);ve&&ve.isValid&&ve.texture&&x.init(ve,r.renderState)}if(re&&re.includes("camera-access")&&_){e.state.unbindTexture(),f=i.getBinding();for(let ve=0;ve<le.length;ve++){const ze=le[ve].camera;if(ze){let Ve=h[ze];Ve||(Ve=new Vd,h[ze]=Ve);const Ie=f.getCameraImage(ze);Ve.sourceTexture=Ie}}}}for(let le=0;le<A.length;le++){const Me=y[le],re=A[le];Me!==null&&re!==void 0&&re.update(Me,ce,c||a)}Y&&Y(K,ce),ce.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ce}),g=null}const De=new Zd;De.setAnimationLoop(ne),this.setAnimationLoop=function(K){Y=K},this.dispose=function(){}}}const gx=new lt,au=new He;au.set(-1,0,0,0,1,0,0,0,1);function xx(n,e){function t(x,h){x.matrixAutoUpdate===!0&&x.updateMatrix(),h.value.copy(x.matrix)}function i(x,h){h.color.getRGB(x.fogColor.value,Wd(n)),h.isFog?(x.fogNear.value=h.near,x.fogFar.value=h.far):h.isFogExp2&&(x.fogDensity.value=h.density)}function r(x,h,v,E,S){h.isNodeMaterial?h.uniformsNeedUpdate=!1:h.isMeshBasicMaterial?s(x,h):h.isMeshLambertMaterial?(s(x,h),h.envMap&&(x.envMapIntensity.value=h.envMapIntensity)):h.isMeshToonMaterial?(s(x,h),f(x,h)):h.isMeshPhongMaterial?(s(x,h),d(x,h),h.envMap&&(x.envMapIntensity.value=h.envMapIntensity)):h.isMeshStandardMaterial?(s(x,h),u(x,h),h.isMeshPhysicalMaterial&&p(x,h,S)):h.isMeshMatcapMaterial?(s(x,h),g(x,h)):h.isMeshDepthMaterial?s(x,h):h.isMeshDistanceMaterial?(s(x,h),_(x,h)):h.isMeshNormalMaterial?s(x,h):h.isLineBasicMaterial?(a(x,h),h.isLineDashedMaterial&&o(x,h)):h.isPointsMaterial?l(x,h,v,E):h.isSpriteMaterial?c(x,h):h.isShadowMaterial?(x.color.value.copy(h.color),x.opacity.value=h.opacity):h.isShaderMaterial&&(h.uniformsNeedUpdate=!1)}function s(x,h){x.opacity.value=h.opacity,h.color&&x.diffuse.value.copy(h.color),h.emissive&&x.emissive.value.copy(h.emissive).multiplyScalar(h.emissiveIntensity),h.map&&(x.map.value=h.map,t(h.map,x.mapTransform)),h.alphaMap&&(x.alphaMap.value=h.alphaMap,t(h.alphaMap,x.alphaMapTransform)),h.bumpMap&&(x.bumpMap.value=h.bumpMap,t(h.bumpMap,x.bumpMapTransform),x.bumpScale.value=h.bumpScale,h.side===Wt&&(x.bumpScale.value*=-1)),h.normalMap&&(x.normalMap.value=h.normalMap,t(h.normalMap,x.normalMapTransform),x.normalScale.value.copy(h.normalScale),h.side===Wt&&x.normalScale.value.negate()),h.displacementMap&&(x.displacementMap.value=h.displacementMap,t(h.displacementMap,x.displacementMapTransform),x.displacementScale.value=h.displacementScale,x.displacementBias.value=h.displacementBias),h.emissiveMap&&(x.emissiveMap.value=h.emissiveMap,t(h.emissiveMap,x.emissiveMapTransform)),h.specularMap&&(x.specularMap.value=h.specularMap,t(h.specularMap,x.specularMapTransform)),h.alphaTest>0&&(x.alphaTest.value=h.alphaTest);const v=e.get(h),E=v.envMap,S=v.envMapRotation;E&&(x.envMap.value=E,x.envMapRotation.value.setFromMatrix4(gx.makeRotationFromEuler(S)).transpose(),E.isCubeTexture&&E.isRenderTargetTexture===!1&&x.envMapRotation.value.premultiply(au),x.reflectivity.value=h.reflectivity,x.ior.value=h.ior,x.refractionRatio.value=h.refractionRatio),h.lightMap&&(x.lightMap.value=h.lightMap,x.lightMapIntensity.value=h.lightMapIntensity,t(h.lightMap,x.lightMapTransform)),h.aoMap&&(x.aoMap.value=h.aoMap,x.aoMapIntensity.value=h.aoMapIntensity,t(h.aoMap,x.aoMapTransform))}function a(x,h){x.diffuse.value.copy(h.color),x.opacity.value=h.opacity,h.map&&(x.map.value=h.map,t(h.map,x.mapTransform))}function o(x,h){x.dashSize.value=h.dashSize,x.totalSize.value=h.dashSize+h.gapSize,x.scale.value=h.scale}function l(x,h,v,E){x.diffuse.value.copy(h.color),x.opacity.value=h.opacity,x.size.value=h.size*v,x.scale.value=E*.5,h.map&&(x.map.value=h.map,t(h.map,x.uvTransform)),h.alphaMap&&(x.alphaMap.value=h.alphaMap,t(h.alphaMap,x.alphaMapTransform)),h.alphaTest>0&&(x.alphaTest.value=h.alphaTest)}function c(x,h){x.diffuse.value.copy(h.color),x.opacity.value=h.opacity,x.rotation.value=h.rotation,h.map&&(x.map.value=h.map,t(h.map,x.mapTransform)),h.alphaMap&&(x.alphaMap.value=h.alphaMap,t(h.alphaMap,x.alphaMapTransform)),h.alphaTest>0&&(x.alphaTest.value=h.alphaTest)}function d(x,h){x.specular.value.copy(h.specular),x.shininess.value=Math.max(h.shininess,1e-4)}function f(x,h){h.gradientMap&&(x.gradientMap.value=h.gradientMap)}function u(x,h){x.metalness.value=h.metalness,h.metalnessMap&&(x.metalnessMap.value=h.metalnessMap,t(h.metalnessMap,x.metalnessMapTransform)),x.roughness.value=h.roughness,h.roughnessMap&&(x.roughnessMap.value=h.roughnessMap,t(h.roughnessMap,x.roughnessMapTransform)),h.envMap&&(x.envMapIntensity.value=h.envMapIntensity)}function p(x,h,v){x.ior.value=h.ior,h.diffuseRoughness>0&&(x.diffuseRoughness.value=h.diffuseRoughness,h.diffuseRoughnessMap&&(x.diffuseRoughnessMap.value=h.diffuseRoughnessMap,t(h.diffuseRoughnessMap,x.diffuseRoughnessMapTransform))),h.sheen>0&&(x.sheenColor.value.copy(h.sheenColor).multiplyScalar(h.sheen),x.sheenRoughness.value=h.sheenRoughness,h.sheenColorMap&&(x.sheenColorMap.value=h.sheenColorMap,t(h.sheenColorMap,x.sheenColorMapTransform)),h.sheenRoughnessMap&&(x.sheenRoughnessMap.value=h.sheenRoughnessMap,t(h.sheenRoughnessMap,x.sheenRoughnessMapTransform))),h.clearcoat>0&&(x.clearcoat.value=h.clearcoat,x.clearcoatRoughness.value=h.clearcoatRoughness,h.clearcoatMap&&(x.clearcoatMap.value=h.clearcoatMap,t(h.clearcoatMap,x.clearcoatMapTransform)),h.clearcoatRoughnessMap&&(x.clearcoatRoughnessMap.value=h.clearcoatRoughnessMap,t(h.clearcoatRoughnessMap,x.clearcoatRoughnessMapTransform)),h.clearcoatNormalMap&&(x.clearcoatNormalMap.value=h.clearcoatNormalMap,t(h.clearcoatNormalMap,x.clearcoatNormalMapTransform),x.clearcoatNormalScale.value.copy(h.clearcoatNormalScale),h.side===Wt&&x.clearcoatNormalScale.value.negate())),h.dispersion>0&&(x.dispersion.value=h.dispersion),h.retroreflectivity>0&&(x.retroreflectivity.value=h.retroreflectivity),h.iridescence>0&&(x.iridescence.value=h.iridescence,x.iridescenceIOR.value=h.iridescenceIOR,x.iridescenceThicknessMinimum.value=h.iridescenceThicknessMinimum,x.iridescenceThicknessMaximum.value=h.iridescenceThicknessMaximum,h.iridescenceMap&&(x.iridescenceMap.value=h.iridescenceMap,t(h.iridescenceMap,x.iridescenceMapTransform)),h.iridescenceThicknessMap&&(x.iridescenceThicknessMap.value=h.iridescenceThicknessMap,t(h.iridescenceThicknessMap,x.iridescenceThicknessMapTransform))),h.transmission>0&&(x.transmission.value=h.transmission,x.transmissionSamplerMap.value=v.texture,x.transmissionSamplerSize.value.set(v.width,v.height),h.transmissionMap&&(x.transmissionMap.value=h.transmissionMap,t(h.transmissionMap,x.transmissionMapTransform)),x.thickness.value=h.thickness,h.thicknessMap&&(x.thicknessMap.value=h.thicknessMap,t(h.thicknessMap,x.thicknessMapTransform)),x.attenuationDistance.value=h.attenuationDistance,x.attenuationColor.value.copy(h.attenuationColor)),h.anisotropy>0&&(x.anisotropyVector.value.set(h.anisotropy*Math.cos(h.anisotropyRotation),h.anisotropy*Math.sin(h.anisotropyRotation)),h.anisotropyMap&&(x.anisotropyMap.value=h.anisotropyMap,t(h.anisotropyMap,x.anisotropyMapTransform))),x.specularIntensity.value=h.specularIntensity,x.specularColor.value.copy(h.specularColor),h.specularColorMap&&(x.specularColorMap.value=h.specularColorMap,t(h.specularColorMap,x.specularColorMapTransform)),h.specularIntensityMap&&(x.specularIntensityMap.value=h.specularIntensityMap,t(h.specularIntensityMap,x.specularIntensityMapTransform))}function g(x,h){h.matcap&&(x.matcap.value=h.matcap)}function _(x,h){const v=e.get(h).light;x.referencePosition.value.setFromMatrixPosition(v.matrixWorld),x.nearDistance.value=v.shadow.camera.near,x.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function _x(n,e,t,i){let r={},s={};function a(v,E){const S=E.program;i.uniformBlockBinding(v,S,r[v.id])}function o(v,E){let S=r[v.id];S===void 0&&(g(v),S=l(v),r[v.id]=S,v.addEventListener("dispose",x));const A=E.program;i.updateUBOMapping(v,A);const y=e.render.frame;s[v.id]!==y&&(c(v),s[v.id]=y)}function l(v){const E=n.createBuffer(),S=v.__size,A=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,E),n.bufferData(n.UNIFORM_BUFFER,S,A),n.bindBuffer(n.UNIFORM_BUFFER,null),E}function c(v){const E=r[v.id],S=v.uniforms,A=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,E);for(let y=0,m=S.length;y<m;y++){const M=S[y];if(Array.isArray(M))for(let R=0,T=M.length;R<T;R++)d(M[R],y,R,A);else d(M,y,0,A)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function d(v,E,S,A){if(u(v,E,S,A)===!0){const y=v.__offset,m=v.value;if(Array.isArray(m)){let M=0;for(let R=0;R<m.length;R++){const T=m[R],L=_(T,!0);f(T,v.__data,M),M+=L.storage/Float32Array.BYTES_PER_ELEMENT}}else f(m,v.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,y,v.__data)}}function f(v,E,S){typeof v=="number"||typeof v=="boolean"?E[S]=v:v.isMatrix3?(E[S]=v.elements[0],E[S+1]=v.elements[1],E[S+2]=v.elements[2],E[S+3]=0,E[S+4]=v.elements[3],E[S+5]=v.elements[4],E[S+6]=v.elements[5],E[S+7]=0,E[S+8]=v.elements[6],E[S+9]=v.elements[7],E[S+10]=v.elements[8],E[S+11]=0):ArrayBuffer.isView(v)?E.set(v.subarray(0,E.length-S),S):v.toArray(E,S)}function u(v,E,S,A){const y=v.value,m=E+"_"+S;if(Array.isArray(y)){A[m]===void 0&&(A[m]=[]);const M=A[m];let R=!1;for(let T=0;T<y.length;T++)p(y[T],M,T)===!0&&(R=!0);return R}return p(y,A,m)}function p(v,E,S){if(E[S]===void 0)return typeof v=="number"||typeof v=="boolean"?E[S]=v:ArrayBuffer.isView(v)?E[S]=v.slice():E[S]=v.clone(),!0;{const A=E[S];if(typeof v=="number"||typeof v=="boolean"){if(A!==v)return E[S]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(A.equals(v)===!1)return A.copy(v),!0}}return!1}function g(v){const E=v.uniforms;let S=0;const A=16;for(let m=0,M=E.length;m<M;m++){const R=Array.isArray(E[m])?E[m]:[E[m]];for(let T=0,L=R.length;T<L;T++){const P=R[T],I=Array.isArray(P.value)?P.value:[P.value],D=Array.isArray(E[m])||Array.isArray(P.value);let O=S;for(let z=0,$=I.length;z<$;z++){const U=I[z],X=_(U,D),Y=S%A,ne=Y%X.boundary,De=Y+ne;S+=ne,De!==0&&A-De<X.storage&&(S+=A-De),z===0&&(O=S),S+=X.storage}const W=P.type==="int"?Int32Array:P.type==="uint"?Uint32Array:Float32Array;P.__data=new W((S-O)/Float32Array.BYTES_PER_ELEMENT),P.__offset=O}}const y=S%A;return y>0&&(S+=A-y),v.__size=S,v.__cache={},this}function _(v,E){const S={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(S.boundary=4,S.storage=4):v.isVector2?(S.boundary=8,S.storage=8):v.isVector3||v.isColor?(S.boundary=16,S.storage=12):v.isVector4?(S.boundary=16,S.storage=16):v.isMatrix3?(S.boundary=16,S.storage=48):v.isMatrix4?(S.boundary=16,S.storage=64):v.isTexture?Be("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(S.boundary=16,S.storage=v.byteLength):Be("WebGLRenderer: Unsupported uniform value type.",v),E===!0&&(S.boundary=16,S.storage=Math.ceil(S.storage/16)*16),S}function x(v){const E=v.target;E.removeEventListener("dispose",x),n.deleteBuffer(r[E.id]),delete r[E.id],delete s[E.id]}function h(){for(const v in r)n.deleteBuffer(r[v]);r={},s={}}return{bind:a,update:o,dispose:h}}const vx=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let pn=null;function Sx(){return pn===null&&(pn=new zd(vx,16,16,ui,yn),pn.name="DFG_LUT",pn.minFilter=Ht,pn.magFilter=Ht,pn.wrapS=Nn,pn.wrapT=Nn,pn.generateMipmaps=!1,pn.needsUpdate=!0),pn}class Mx{constructor(e={}){const{canvas:t=Oh(),context:i=null,depth:r=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:u=!1,outputBufferType:p=Kt}=e;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=a;const _=p,x=new Set([Bo,Oo,Fo]),h=new Set([Kt,Mn,gr,zi,Io,No]),v=new Uint32Array(4),E=new Int32Array(4),S={textures:[],min:[],max:[],resolution:[]};let A=null,y=null;const m=[],M=[];let R=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Fn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const T=this;let L=!1,P=null,I=null,D=null,O=null;this._outputColorSpace=Qt;let W=0,z=0,$=null,U=-1,X=null;const Y=new _t,ne=new _t;let De=null;const K=new Fe(0);let ce=0,le=t.width,Me=t.height,re=1,we=null,ke=null;const ve=new _t(0,0,le,Me),ze=new _t(0,0,le,Me);let Ve=!1;const Ie=new _r,Ke=new Ho;let et=!1,pt=!1;const Ze=new lt,It=new k,ft=new _t,ot={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Rt=!1;function xt(){return $===null?re:1}let B=i;function Ct(w,F){return t.getContext(w,F)}let tt,xe,se,Je,Le,Ue,C,b,G,ae,ie,ue,me,J,j,de,N,te,Z,he,oe,fe,Pe;try{const w={alpha:!0,depth:r,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:f};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Po}`),t.addEventListener("webglcontextlost",be,!1),t.addEventListener("webglcontextrestored",Ne,!1),t.addEventListener("webglcontextcreationerror",pe,!1),B===null){const F="webgl2";if(B=Ct(F,w),B===null)throw Ct(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Q()}catch(w){throw t.removeEventListener("webglcontextlost",be,!1),t.removeEventListener("webglcontextrestored",Ne,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),st("WebGLRenderer: "+w.message),w}function Q(){tt=new Eg(B),tt.init(),oe=new ux(B,tt),xe=new fg(B,tt,e,oe),se=new lx(B,tt),xe.reversedDepthBuffer&&u&&se.buffers.depth.setReversed(!0),I=B.createFramebuffer(),D=B.createFramebuffer(),O=B.createFramebuffer(),Je=new Ag(B),Le=new K0,Ue=new dx(B,tt,se,Le,xe,oe,Je),C=new bg(T),b=new Cf(B),fe=new ug(B,b),G=new wg(B,b,Je,fe),ae=new Cg(B,G,b,fe,Je),te=new Rg(B,xe,Ue),j=new pg(Le),ie=new Y0(T,C,tt,xe,fe,j),ue=new xx(T,Le),me=new J0,J=new ix(tt),N=new dg(T,C,se,ae,g,l),de=new cx(T,ae,xe),Pe=new _x(B,Je,xe,se),Z=new hg(B,tt,Je),he=new Tg(B,tt,Je),Je.programs=ie.programs,T.capabilities=xe,T.extensions=tt,T.properties=Le,T.renderLists=me,T.shadowMap=de,T.state=se,T.info=Je}_!==Kt&&(R=new Pg(_,t.width,t.height,o,r,s));const ee=new mx(T,B);this.xr=ee,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){const w=tt.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){const w=tt.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return re},this.setPixelRatio=function(w){w!==void 0&&(re=w,this.setSize(le,Me,!1))},this.getSize=function(w){return w.set(le,Me)},this.setSize=function(w,F,q=!0){if(ee.isPresenting){Be("WebGLRenderer: Can't change size while VR device is presenting.");return}le=w,Me=F,t.width=Math.floor(w*re),t.height=Math.floor(F*re),q===!0&&(t.style.width=w+"px",t.style.height=F+"px"),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,w,F)},this.getDrawingBufferSize=function(w){return w.set(le*re,Me*re).floor()},this.setDrawingBufferSize=function(w,F,q){le=w,Me=F,re=q,t.width=Math.floor(w*q),t.height=Math.floor(F*q),this.setViewport(0,0,w,F)},this.setEffects=function(w){if(_===Kt){st("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(w){for(let F=0;F<w.length;F++)if(w[F].isOutputPass===!0){Be("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(w||[])},this.getCurrentViewport=function(w){return w.copy(Y)},this.getViewport=function(w){return w.copy(ve)},this.setViewport=function(w,F,q,H){w.isVector4?ve.set(w.x,w.y,w.z,w.w):ve.set(w,F,q,H),se.viewport(Y.copy(ve).multiplyScalar(xt()).round())},this.getScissor=function(w){return w.copy(ze)},this.setScissor=function(w,F,q,H){w.isVector4?ze.set(w.x,w.y,w.z,w.w):ze.set(w,F,q,H),se.scissor(ne.copy(ze).multiplyScalar(xt()).round())},this.getScissorTest=function(){return Ve},this.setScissorTest=function(w){se.setScissorTest(Ve=w)},this.setOpaqueSort=function(w){we=w},this.setTransparentSort=function(w){ke=w},this.getClearColor=function(w){return w.copy(N.getClearColor())},this.setClearColor=function(){N.setClearColor(...arguments)},this.getClearAlpha=function(){return N.getClearAlpha()},this.setClearAlpha=function(){N.setClearAlpha(...arguments)},this.clear=function(w=!0,F=!0,q=!0){let H=0;if(w){let V=!1;if($!==null){const _e=$.texture.format;V=x.has(_e)}if(V){const _e=$.texture.type,Te=h.has(_e),ge=N.getClearColor(),ye=N.getClearAlpha(),Ce=ge.r,Ge=ge.g,$e=ge.b;Te?(v[0]=Ce,v[1]=Ge,v[2]=$e,v[3]=ye,B.clearBufferuiv(B.COLOR,0,v)):(E[0]=Ce,E[1]=Ge,E[2]=$e,E[3]=ye,B.clearBufferiv(B.COLOR,0,E))}else H|=B.COLOR_BUFFER_BIT}F&&(H|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),q&&(H|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&B.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(w){w.setRenderer(this),P=w},this.dispose=function(){t.removeEventListener("webglcontextlost",be,!1),t.removeEventListener("webglcontextrestored",Ne,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),N.dispose(),me.dispose(),J.dispose(),Ue.dispose(),Le.dispose(),C.dispose(),ae.dispose(),G.dispose(),fe.dispose(),Pe.dispose(),ie.dispose(),ee.dispose(),ee.removeEventListener("sessionstart",jo),ee.removeEventListener("sessionend",ec),Qn.stop()};function be(w){w.preventDefault(),mc("WebGLRenderer: Context Lost."),L=!0}function Ne(){mc("WebGLRenderer: Context Restored."),L=!1;const w=Je.autoReset,F=de.enabled,q=de.autoUpdate,H=de.needsUpdate,V=de.type;Q(),Je.autoReset=w,de.enabled=F,de.autoUpdate=q,de.needsUpdate=H,de.type=V}function pe(w){st("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function nt(w){const F=w.target;F.removeEventListener("dispose",nt),dt(F)}function dt(w){un(w),Le.remove(w)}function un(w){const F=Le.get(w).programs;F!==void 0&&(F.forEach(function(q){ie.releaseProgram(q)}),w.isShaderMaterial&&ie.releaseShaderCache(w))}this.renderBufferDirect=function(w,F,q,H,V,_e){F===null&&(F=ot);const Te=V.isMesh&&V.matrixWorld.determinantAffine()<0,ge=qu(w,F,q,H,V);se.setMaterial(H,Te);let ye=q.index,Ce=1;if(H.wireframe===!0){if(ye=G.getWireframeAttribute(q),ye===void 0)return;Ce=2}const Ge=q.drawRange,$e=q.attributes.position;let Ae=Ge.start*Ce,qe=(Ge.start+Ge.count)*Ce;_e!==null&&(Ae=Math.max(Ae,_e.start*Ce),qe=Math.min(qe,(_e.start+_e.count)*Ce)),ye!==null?(Ae=Math.max(Ae,0),qe=Math.min(qe,ye.count)):$e!=null&&(Ae=Math.max(Ae,0),qe=Math.min(qe,$e.count));const vt=qe-Ae;if(vt<0||vt===1/0)return;fe.setup(V,H,ge,q,ye);let ht,ut=Z;if(ye!==null&&(ht=b.get(ye),ut=he,ut.setIndex(ht)),V.isMesh)H.wireframe===!0?(se.setLineWidth(H.wireframeLinewidth*xt()),ut.setMode(B.LINES)):ut.setMode(B.TRIANGLES);else if(V.isLine){let Nt=H.linewidth;Nt===void 0&&(Nt=1),se.setLineWidth(Nt*xt()),V.isLineSegments?ut.setMode(B.LINES):V.isLineLoop?ut.setMode(B.LINE_LOOP):ut.setMode(B.LINE_STRIP)}else V.isPoints?ut.setMode(B.POINTS):V.isSprite&&ut.setMode(B.TRIANGLES);if(V.isBatchedMesh)if(tt.get("WEBGL_multi_draw"))ut.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{const Nt=V._multiDrawStarts,Re=V._multiDrawCounts,Bt=V._multiDrawCount,rt=ye?b.get(ye).bytesPerElement:1,jn=Le.get(H).currentProgram.getUniforms();for(let Ut=0;Ut<Bt;Ut++)jn.setValue(B,"_gl_DrawID",Ut),ut.render(Nt[Ut]/rt,Re[Ut])}else if(V.isInstancedMesh)ut.renderInstances(Ae,vt,V.count);else if(q.isInstancedBufferGeometry){const Nt=q._maxInstanceCount!==void 0?q._maxInstanceCount:1/0,Re=Math.min(q.instanceCount,Nt);ut.renderInstances(Ae,vt,Re)}else ut.render(Ae,vt)};function hn(w,F,q,H){P!==null&&w.isNodeMaterial&&P.setObject(H,w),et===!0&&j.setState(w,q,!1),w.transparent===!0&&w.side===In&&w.forceSinglePass===!1?(w.side=Wt,w.needsUpdate=!0,Yi(w,F,H),w.side=di,w.needsUpdate=!0,Yi(w,F,H),w.side=In):Yi(w,F,H)}this.compile=function(w,F,q=null){q===null&&(q=w),P!==null&&P.renderStart(w,F,q),y=J.get(q),y.init(F),M.push(y),q.traverseVisible(function(V){V.isLight&&V.layers.test(F.layers)&&(y.pushLight(V),V.castShadow&&y.pushShadow(V))}),w!==q&&w.traverseVisible(function(V){V.isLight&&V.layers.test(F.layers)&&(y.pushLight(V),V.castShadow&&y.pushShadow(V))}),y.setupLights(),P!==null&&P.updateLights(y.state.lightsArray),pt=this.localClippingEnabled,et=j.init(this.clippingPlanes,pt),et===!0&&j.setGlobalState(this.clippingPlanes,F),P!==null&&de.render(y.state.shadowsArray,q,F);const H=new Set;return w.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;const _e=V.material;if(_e)if(Array.isArray(_e))for(let Te=0;Te<_e.length;Te++){const ge=_e[Te];hn(ge,q,F,V),H.add(ge)}else hn(_e,q,F,V),H.add(_e)}),y=M.pop(),P!==null&&P.renderEnd(),H},this.compileAsync=function(w,F,q=null){const H=this.compile(w,F,q);return new Promise(V=>{function _e(){if(H.forEach(function(Te){const ye=Le.get(Te).currentProgram;(ye===void 0||ye.isReady())&&H.delete(Te)}),H.size===0){V(w);return}setTimeout(_e,10)}tt.get("KHR_parallel_shader_compile")!==null?_e():setTimeout(_e,10)})};let Is=null;function Xu(w){Is&&Is(w)}function jo(){Qn.stop()}function ec(){Qn.start()}const Qn=new Zd;Qn.setAnimationLoop(Xu),typeof self<"u"&&Qn.setContext(self),this.setAnimationLoop=function(w){Is=w,ee.setAnimationLoop(w),w===null?Qn.stop():Qn.start()},ee.addEventListener("sessionstart",jo),ee.addEventListener("sessionend",ec),this.render=function(w,F){if(F!==void 0&&F.isCamera!==!0){st("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;P!==null&&P.renderStart(w,F);const q=ee.enabled===!0&&ee.isPresenting===!0,H=R!==null&&($===null||q)&&R.begin(T,$);if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),ee.enabled===!0&&ee.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(ee.cameraAutoUpdate===!0&&ee.updateCamera(F),F=ee.getCamera()),w.isScene===!0&&w.onBeforeRender(T,w,F,$),y=J.get(w,M.length),y.init(F),y.state.textureUnits=Ue.getTextureUnits(),M.push(y),Ze.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera?Ke.setFromArrayCamera(F):Ie.setFromProjectionMatrix(Ze,ln,F.reversedDepth),pt=this.localClippingEnabled,et=j.init(this.clippingPlanes,pt),A=me.get(w,m.length),A.init(),m.push(A),this.info.render.frame++,ee.enabled===!0&&ee.isPresenting===!0){const Te=T.xr.getDepthSensingMesh();Te!==null&&Ns(Te,F,-1/0,T.sortObjects)}Ns(w,F,0,T.sortObjects),A.finish(),P!==null&&P.updateLights(y.state.lightsArray),T.sortObjects===!0&&A.sort(we,ke),Rt=ee.enabled===!1||ee.isPresenting===!1||ee.hasDepthSensing()===!1,Rt&&N.addToRenderList(A,w),this.info.autoReset===!0&&this.info.reset(),et===!0&&j.beginShadows();const V=y.state.shadowsArray;if(de.render(V,w,F),et===!0&&j.endShadows(),(H&&R.hasRenderPass())===!1){const Te=A.opaque,ge=A.transmissive;if(y.setupLights(),F.isArrayCamera){const ye=F.cameras;if(ge.length>0)for(let Ce=0,Ge=ye.length;Ce<Ge;Ce++){const $e=ye[Ce];nc(Te,ge,w,$e)}Rt&&N.render(w);for(let Ce=0,Ge=ye.length;Ce<Ge;Ce++){const $e=ye[Ce];tc(A,w,$e,$e.viewport)}}else ge.length>0&&nc(Te,ge,w,F),Rt&&N.render(w),tc(A,w,F)}$!==null&&z===0&&(Ue.updateMultisampleRenderTarget($),Ue.updateRenderTargetMipmap($)),H&&R.end(T),w.isScene===!0&&w.onAfterRender(T,w,F),fe.resetDefaultState(),U=-1,X=null,M.pop(),M.length>0?(y=M[M.length-1],Ue.setTextureUnits(y.state.textureUnits),et===!0&&j.setGlobalState(T.clippingPlanes,y.state.camera)):y=null,m.pop(),m.length>0?A=m[m.length-1]:A=null,P!==null&&P.renderEnd()};function Ns(w,F,q,H){if(w.visible===!1)return;if(w.layers.test(F.layers)){if(w.isGroup)q=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(F);else if(w.isLight)y.pushLight(w),w.castShadow&&y.pushShadow(w);else if(w.isSprite){const Te=F.isArrayCamera?Ke:Ie;if(!w.frustumCulled||w.intersectsFrustum(Te)){H&&ft.setFromMatrixPosition(w.matrixWorld).applyMatrix4(Ze);const ge=ae.update(w),ye=w.material;ye.visible&&A.push(w,ge,ye,q,ft.z,null,F)}}else if(w.isMesh||w.isLine||w.isPoints){const Te=F.isArrayCamera?Ke:Ie;if(!w.frustumCulled||w.intersectsFrustum(Te)){const ge=ae.update(w),ye=w.material;if(H&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),ft.copy(w.boundingSphere.center)):(ge.boundingSphere===null&&ge.computeBoundingSphere(),ft.copy(ge.boundingSphere.center)),ft.applyMatrix4(w.matrixWorld).applyMatrix4(Ze)),Array.isArray(ye)){const Ce=ge.groups;for(let Ge=0,$e=Ce.length;Ge<$e;Ge++){const Ae=Ce[Ge],qe=ye[Ae.materialIndex];qe&&qe.visible&&A.push(w,ge,qe,q,ft.z,Ae,F)}}else ye.visible&&A.push(w,ge,ye,q,ft.z,null,F)}}}const _e=w.children;for(let Te=0,ge=_e.length;Te<ge;Te++)Ns(_e[Te],F,q,H)}function tc(w,F,q,H){const{opaque:V,transmissive:_e,transparent:Te}=w;y.setupLightsView(q),et===!0&&j.setGlobalState(T.clippingPlanes,q),H&&se.viewport(Y.copy(H)),V.length>0&&Ar(V,F,q),_e.length>0&&Ar(_e,F,q),Te.length>0&&Ar(Te,F,q),se.buffers.depth.setTest(!0),se.buffers.depth.setMask(!0),se.buffers.color.setMask(!0),se.setPolygonOffset(!1)}function nc(w,F,q,H){if((q.isScene===!0?q.overrideMaterial:null)!==null)return;if(y.state.transmissionRenderTarget[H.id]===void 0){const Ae=tt.has("EXT_color_buffer_half_float")||tt.has("EXT_color_buffer_float");y.state.transmissionRenderTarget[H.id]=new vn(1,1,{generateMipmaps:!0,type:Ae?yn:Kt,minFilter:$n,samples:Math.max(4,xe.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Qe.workingColorSpace})}const _e=y.state.transmissionRenderTarget[H.id],Te=H.viewport||Y;_e.setSize(Te.z*T.transmissionResolutionScale,Te.w*T.transmissionResolutionScale);const ge=T.getRenderTarget(),ye=T.getActiveCubeFace(),Ce=T.getActiveMipmapLevel();T.setRenderTarget(_e),T.getClearColor(K),ce=T.getClearAlpha(),ce<1&&T.setClearColor(16777215,.5),T.clear(),Rt&&N.render(q);const Ge=T.toneMapping;T.toneMapping=Fn;const $e=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),y.setupLightsView(H),et===!0&&j.setGlobalState(T.clippingPlanes,H),Ar(w,q,H),Ue.updateMultisampleRenderTarget(_e),Ue.updateRenderTargetMipmap(_e),tt.has("WEBGL_multisampled_render_to_texture")===!1){let Ae=!1;for(let qe=0,vt=F.length;qe<vt;qe++){const ht=F[qe],{object:ut,geometry:Nt,material:Re,group:Bt}=ht;if(Re.side===In&&ut.layers.test(H.layers)){const rt=Re.side;Re.side=Wt,Re.needsUpdate=!0,ic(ut,q,H,Nt,Re,Bt),Re.side=rt,Re.needsUpdate=!0,Ae=!0}}Ae===!0&&(Ue.updateMultisampleRenderTarget(_e),Ue.updateRenderTargetMipmap(_e))}T.setRenderTarget(ge,ye,Ce),T.setClearColor(K,ce),$e!==void 0&&(H.viewport=$e),T.toneMapping=Ge}function Ar(w,F,q){const H=F.isScene===!0?F.overrideMaterial:null;for(let V=0,_e=w.length;V<_e;V++){const Te=w[V],{object:ge,geometry:ye,group:Ce}=Te;let Ge=Te.material;Ge.allowOverride===!0&&H!==null&&(Ge=H),ge.layers.test(q.layers)&&ic(ge,F,q,ye,Ge,Ce)}}function ic(w,F,q,H,V,_e){P!==null&&V.isNodeMaterial&&P.setObject(w,V),w.onBeforeRender(T,F,q,H,V,_e),w.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),V.onBeforeRender(T,F,q,H,w,_e),V.transparent===!0&&V.side===In&&V.forceSinglePass===!1?(V.side=Wt,V.needsUpdate=!0,T.renderBufferDirect(q,F,H,V,w,_e),V.side=di,V.needsUpdate=!0,T.renderBufferDirect(q,F,H,V,w,_e),V.side=In):T.renderBufferDirect(q,F,H,V,w,_e),w.onAfterRender(T,F,q,H,V,_e)}function rc(w){let F=0;for(const q of w)q.texture!==null&&F++;return F}function Yi(w,F,q){F.isScene!==!0&&(F=ot);const H=Le.get(w),V=y.state.lights,_e=y.state.shadowsArray,Te=V.state.version,ge=ie.getParameters(w,V.state,_e,F,q,y.state.lightProbeGridArray),ye=ie.getProgramCacheKey(ge);let Ce=H.programs;H.environment=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?F.environment:null,H.fog=F.fog;const Ge=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap;H.envMap=C.get(w.envMap||H.environment,Ge),H.envMapRotation=H.environment!==null&&w.envMap===null?F.environmentRotation:w.envMapRotation,Ce===void 0&&(w.addEventListener("dispose",nt),Ce=new Map,H.programs=Ce,H.programVariants=new Map);let $e=Ce.get(ye);if($e!==void 0){if(H.currentProgram===$e&&H.lightsStateVersion===Te)return ac(w,ge),$e}else ge.uniforms=ie.getUniforms(w),P!==null&&w.isNodeMaterial&&P.build(w,q,ge),w.onBeforeCompile(ge,T),$e=ie.acquireProgram(ge,ye),Ce.set(ye,$e),H.uniforms=ge.uniforms;const Ae=H.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Ae.clippingPlanes=j.uniform),ac(w,ge),H.needsLights=Ku(w),H.lightsStateVersion=Te,H.needsLights&&(Ae.ambientLightColor.value=V.state.ambient,Ae.lightProbe.value=V.state.probe,Ae.sunLights.value=V.state.sun,Ae.sunLightShadows.value=V.state.sunShadow,Ae.directionalLights.value=V.state.directional,Ae.directionalLightShadows.value=V.state.directionalShadow,Ae.spotLights.value=V.state.spot,Ae.spotLightShadows.value=V.state.spotShadow,Ae.rectAreaLights.value=V.state.rectArea,Ae.ltc_1.value=V.state.rectAreaLTC1,Ae.ltc_2.value=V.state.rectAreaLTC2,Ae.pointLights.value=V.state.point,Ae.pointLightShadows.value=V.state.pointShadow,Ae.hemisphereLights.value=V.state.hemi,Ae.sunShadowMatrix.value=V.state.sunShadowMatrix,Ae.sunShadowCascade.value=V.state.sunShadowCascade,Ae.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Ae.spotLightMatrix.value=V.state.spotLightMatrix,Ae.spotLightMap.value=V.state.spotLightMap,Ae.pointShadowMatrix.value=V.state.pointShadowMatrix),H.numLightProbeGrids=rc(y.state.lightProbeGridArray),H.currentProgram=$e,H.uniformsList=null,$e}function $u(w,F,q,H,V){const _e=Le.get(w),Te=_e.currentProgram.id+","+H+","+V;let ge=_e.programVariants.get(Te);return ge===void 0?(ge=Yi(w,F,q),_e.programVariants.set(Te,ge)):(_e.currentProgram=ge,_e.uniformsList=null,_e.outputColorSpace=H,_e.toneMapping=V),ge}function sc(w){if(w.uniformsList===null){const F=w.currentProgram.getUniforms();w.uniformsList=ms.seqWithValue(F.seq,w.uniforms)}return w.uniformsList}function ac(w,F){const q=Le.get(w);q.outputColorSpace=F.outputColorSpace,q.batching=F.batching,q.batchingColor=F.batchingColor,q.instancing=F.instancing,q.instancingColor=F.instancingColor,q.instancingMorph=F.instancingMorph,q.skinning=F.skinning,q.morphTargets=F.morphTargets,q.morphNormals=F.morphNormals,q.morphColors=F.morphColors,q.morphTargetsCount=F.morphTargetsCount,q.numClippingPlanes=F.numClippingPlanes,q.numIntersection=F.numClipIntersection,q.vertexAlphas=F.vertexAlphas,q.vertexTangents=F.vertexTangents,q.toneMapping=F.toneMapping}function qu(w,F,q,H,V){F.isScene!==!0&&(F=ot),Ue.resetTextureUnits();const _e=F.fog,Te=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?F.environment:null,ge=$===null?T.outputColorSpace:$.isXRRenderTarget===!0?$.texture.colorSpace:Qe.workingColorSpace,ye=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Ce=C.get(H.envMap||Te,ye),Ge=H.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,$e=!!q.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),Ae=!!q.morphAttributes.position,qe=!!q.morphAttributes.normal,vt=!!q.morphAttributes.color;let ht=Fn;H.toneMapped&&($===null||$.isXRRenderTarget===!0)&&(ht=T.toneMapping);const ut=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,Nt=ut!==void 0?ut.length:0,Re=Le.get(H),Bt=y.state.lights;if(et===!0&&(pt===!0||w!==X)){const mt=w===X&&H.id===U;j.setState(H,w,mt)}let rt=!1,jn=!1;H.version===Re.__version?Re.needsLights&&Re.lightsStateVersion!==Bt.state.version||V.isBatchedMesh&&Re.batching===!1||!V.isBatchedMesh&&Re.batching===!0||V.isBatchedMesh&&Re.batchingColor===!0&&V._colorsTexture===null||V.isBatchedMesh&&Re.batchingColor===!1&&V._colorsTexture!==null||V.isInstancedMesh&&Re.instancing===!1||!V.isInstancedMesh&&Re.instancing===!0||V.isSkinnedMesh&&Re.skinning===!1||!V.isSkinnedMesh&&Re.skinning===!0||V.isInstancedMesh&&Re.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Re.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&Re.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&Re.instancingMorph===!1&&V.morphTexture!==null||Re.envMap!==Ce||H.fog===!0&&Re.fog!==_e||Re.numClippingPlanes!==void 0&&(Re.numClippingPlanes!==j.numPlanes||Re.numIntersection!==j.numIntersection)||Re.vertexAlphas!==Ge||Re.vertexTangents!==$e||Re.morphTargets!==Ae||Re.morphNormals!==qe||Re.morphColors!==vt||Re.morphTargetsCount!==Nt||Re.numLightProbeGrids!==rc(y.state.lightProbeGridArray)?rt=!0:(Re.outputColorSpace!==ge||Re.toneMapping!==ht)&&(jn=!0):(rt=!0,Re.__version=H.version);let Ut=Re.currentProgram;(rt===!0||jn===!0)&&(Ut=jn===!0?$u(H,F,V,ge,ht):Yi(H,F,V),P&&H.isNodeMaterial&&P.onUpdateProgram(H,Ut,Re));let Rr=!1,Bn=!1,ei=!1;const it=Ut.getUniforms(),Lt=Re.uniforms;if(se.useProgram(Ut.program)&&(Rr=!0,Bn=!0,ei=!0),H.id!==U&&(U=H.id,Bn=!0),Rr||X!==w){se.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),it.setValue(B,"projectionMatrix",w.projectionMatrix),it.setValue(B,"viewMatrix",w.matrixWorldInverse);const wt=it.map.cameraPosition;wt!==void 0&&wt.setValue(B,It.setFromMatrixPosition(w.matrixWorld)),xe.logarithmicDepthBuffer&&it.setValue(B,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&it.setValue(B,"isOrthographic",w.isOrthographicCamera===!0),X!==w&&(X=w,Bn=!0,ei=!0)}if(Re.needsLights&&(Bt.state.sunShadowMap.length>0&&it.setValue(B,"sunShadowMap",Bt.state.sunShadowMap,Ue),Bt.state.directionalShadowMap.length>0&&it.setValue(B,"directionalShadowMap",Bt.state.directionalShadowMap,Ue),Bt.state.spotShadowMap.length>0&&it.setValue(B,"spotShadowMap",Bt.state.spotShadowMap,Ue),Bt.state.pointShadowMap.length>0&&it.setValue(B,"pointShadowMap",Bt.state.pointShadowMap,Ue)),V.isSkinnedMesh){it.setOptional(B,V,"bindMatrix"),it.setOptional(B,V,"bindMatrixInverse");const mt=V.skeleton;mt&&(mt.boneTexture===null&&mt.computeBoneTexture(),it.setValue(B,"boneTexture",mt.boneTexture,Ue))}V.isBatchedMesh&&(it.setOptional(B,V,"batchingTexture"),it.setValue(B,"batchingTexture",V._matricesTexture,Ue),it.setOptional(B,V,"batchingIdTexture"),it.setValue(B,"batchingIdTexture",V._indirectTexture,Ue),it.setOptional(B,V,"batchingColorTexture"),V._colorsTexture!==null&&it.setValue(B,"batchingColorTexture",V._colorsTexture,Ue));const jt=q.morphAttributes;if((jt.position!==void 0||jt.normal!==void 0||jt.color!==void 0)&&te.update(V,q,Ut),(Bn||Re.receiveShadow!==V.receiveShadow)&&(Re.receiveShadow=V.receiveShadow,it.setValue(B,"receiveShadow",V.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&F.environment!==null&&(Lt.envMapIntensity.value=F.environmentIntensity),Lt.dfgLUT!==void 0&&(Lt.dfgLUT.value=Sx()),Bn){if(it.setValue(B,"toneMappingExposure",T.toneMappingExposure),Re.needsLights&&Yu(Lt,ei),_e&&H.fog===!0&&ue.refreshFogUniforms(Lt,_e),ue.refreshMaterialUniforms(Lt,H,re,Me,y.state.transmissionRenderTarget[w.id]),Re.needsLights&&Re.numLightProbeGrids>0){const mt=S;let wt=0;for(const En of y.state.lightProbeGridArray)En.texture!==null&&(mt.textures[wt]=En.texture,mt.min[wt]=En.boundingBox.min,mt.max[wt]=En.boundingBox.max,mt.resolution[wt]=En.resolution,wt++);for(const En in mt)mt[En].length=wt;Lt.probesSH.value=mt.textures,Lt.probesMin.value=mt.min,Lt.probesMax.value=mt.max,Lt.probesResolution.value=mt.resolution}ms.upload(B,sc(Re),Lt,Ue)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(ms.upload(B,sc(Re),Lt,Ue),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&it.setValue(B,"center",V.center),it.setValue(B,"modelViewMatrix",V.modelViewMatrix),it.setValue(B,"normalMatrix",V.normalMatrix),it.setValue(B,"modelMatrix",V.matrixWorld),H.uniformsGroups!==void 0){const mt=H.uniformsGroups;for(let wt=0,En=mt.length;wt<En;wt++){const cc=mt[wt];Pe.update(cc,Ut),Pe.bind(cc,Ut)}}return Ut}function Yu(w,F){w.ambientLightColor.needsUpdate=F,w.lightProbe.needsUpdate=F,w.sunLights.needsUpdate=F,w.sunLightShadows.needsUpdate=F,w.directionalLights.needsUpdate=F,w.directionalLightShadows.needsUpdate=F,w.pointLights.needsUpdate=F,w.pointLightShadows.needsUpdate=F,w.spotLights.needsUpdate=F,w.spotLightShadows.needsUpdate=F,w.rectAreaLights.needsUpdate=F,w.hemisphereLights.needsUpdate=F}function Ku(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return W},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return $},this.setRenderTargetTextures=function(w,F,q){const H=Le.get(w);H.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),Le.get(w.texture).__webglTexture=F,Le.get(w.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:q,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,F){const q=Le.get(w);q.__webglFramebuffer=F,q.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(w,F=0,q=0){$=w,W=F,z=q;let H=null,V=!1,_e=!1;if(w){const ge=Le.get(w);if(ge.__useDefaultFramebuffer!==void 0){se.bindFramebuffer(B.FRAMEBUFFER,ge.__webglFramebuffer),Y.copy(w.viewport),ne.copy(w.scissor),De=w.scissorTest,se.viewport(Y),se.scissor(ne),se.setScissorTest(De),U=-1;return}else if(ge.__webglFramebuffer===void 0)Ue.setupRenderTarget(w);else if(ge.__hasExternalTextures)Ue.rebindTextures(w,Le.get(w.texture).__webglTexture,Le.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){const Ge=w.depthTexture;if(ge.__boundDepthTexture!==Ge){if(Ge!==null&&Le.has(Ge)&&(w.width!==Ge.image.width||w.height!==Ge.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ue.setupDepthRenderbuffer(w)}}const ye=w.texture;(ye.isData3DTexture||ye.isDataArrayTexture||ye.isCompressedArrayTexture)&&(_e=!0);const Ce=Le.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Ce[F])?H=Ce[F][q]:H=Ce[F],V=!0):w.samples>0&&Ue.useMultisampledRTT(w)===!1?H=Le.get(w).__webglMultisampledFramebuffer:Array.isArray(Ce)?H=Ce[q]:H=Ce,Y.copy(w.viewport),ne.copy(w.scissor),De=w.scissorTest}else Y.copy(ve).multiplyScalar(re).floor(),ne.copy(ze).multiplyScalar(re).floor(),De=Ve;if(q!==0&&(H=I),se.bindFramebuffer(B.FRAMEBUFFER,H)&&se.drawBuffers(w,H),se.viewport(Y),se.scissor(ne),se.setScissorTest(De),V){const ge=Le.get(w.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+F,ge.__webglTexture,q)}else if(_e){const ge=F;for(let ye=0;ye<w.textures.length;ye++){const Ce=Le.get(w.textures[ye]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+ye,Ce.__webglTexture,q,ge)}}else if(w!==null&&q!==0){const ge=Le.get(w.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,ge.__webglTexture,q)}U=-1};function oc(w){const F=Le.get(w);return(F.__readFormat!==w.format||F.__readType!==w.type)&&(F.__readFormat=w.format,F.__readType=w.type,F.__formatReadable=xe.textureFormatReadable(w.format),F.__typeReadable=xe.textureTypeReadable(w.type)),F}this.readRenderTargetPixels=function(w,F,q,H,V,_e,Te,ge=0){if(!(w&&w.isWebGLRenderTarget)){st("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ye=Le.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Te!==void 0&&(ye=ye[Te],Array.isArray(ye)&&(ye=ye[0])),ye){se.bindFramebuffer(B.FRAMEBUFFER,ye);try{const Ce=w.textures[ge],Ge=Ce.format,$e=Ce.type;w.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+ge);const Ae=oc(Ce);if(Ae.__formatReadable===!1){st("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ae.__typeReadable===!1){st("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=w.width-H&&q>=0&&q<=w.height-V&&B.readPixels(F,q,H,V,oe.convert(Ge),oe.convert($e),_e)}finally{const Ce=$!==null?Le.get($).__webglFramebuffer:null;se.bindFramebuffer(B.FRAMEBUFFER,Ce)}}},this.readRenderTargetPixelsAsync=async function(w,F,q,H,V,_e,Te,ge=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ye=Le.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Te!==void 0&&(ye=ye[Te],Array.isArray(ye)&&(ye=ye[0])),ye)if(F>=0&&F<=w.width-H&&q>=0&&q<=w.height-V){se.bindFramebuffer(B.FRAMEBUFFER,ye);const Ce=w.textures[ge],Ge=Ce.format,$e=Ce.type;w.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+ge);const Ae=oc(Ce);if(Ae.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ae.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const qe=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,qe),B.bufferData(B.PIXEL_PACK_BUFFER,_e.byteLength,B.STREAM_READ),B.readPixels(F,q,H,V,oe.convert(Ge),oe.convert($e),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null);const vt=$!==null?Le.get($).__webglFramebuffer:null;se.bindFramebuffer(B.FRAMEBUFFER,vt);const ht=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await Bh(B,ht,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,qe),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,_e),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(qe),B.deleteSync(ht),_e}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,F=null,q=0){const H=Math.pow(2,-q),V=Math.floor(w.image.width*H),_e=Math.floor(w.image.height*H),Te=F!==null?F.x:0,ge=F!==null?F.y:0;Ue.setTexture2D(w,0),B.copyTexSubImage2D(B.TEXTURE_2D,q,0,0,Te,ge,V,_e),se.unbindTexture()},this.copyTextureToTexture=function(w,F,q=null,H=null,V=0,_e=0){let Te,ge,ye,Ce,Ge,$e,Ae,qe,vt;const ht=w.isCompressedTexture?w.mipmaps[_e]:w.image;if(q!==null)Te=q.max.x-q.min.x,ge=q.max.y-q.min.y,ye=q.isBox3?q.max.z-q.min.z:1,Ce=q.min.x,Ge=q.min.y,$e=q.isBox3?q.min.z:0;else{const it=Math.pow(2,-V);Te=Math.floor(ht.width*it),ge=Math.floor(ht.height*it),w.isDataArrayTexture?ye=ht.depth:w.isData3DTexture?ye=Math.floor(ht.depth*it):ye=1,Ce=0,Ge=0,$e=0}H!==null?(Ae=H.x,qe=H.y,vt=H.z):(Ae=0,qe=0,vt=0);const ut=oe.convert(F.format),Nt=oe.convert(F.type);let Re;F.isData3DTexture?(Ue.setTexture3D(F,0),Re=B.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(Ue.setTexture2DArray(F,0),Re=B.TEXTURE_2D_ARRAY):(Ue.setTexture2D(F,0),Re=B.TEXTURE_2D),se.activeTexture(B.TEXTURE0),se.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,F.flipY),se.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),se.pixelStorei(B.UNPACK_ALIGNMENT,F.unpackAlignment);const Bt=se.getParameter(B.UNPACK_ROW_LENGTH),rt=se.getParameter(B.UNPACK_IMAGE_HEIGHT),jn=se.getParameter(B.UNPACK_SKIP_PIXELS),Ut=se.getParameter(B.UNPACK_SKIP_ROWS),Rr=se.getParameter(B.UNPACK_SKIP_IMAGES);se.pixelStorei(B.UNPACK_ROW_LENGTH,ht.width),se.pixelStorei(B.UNPACK_IMAGE_HEIGHT,ht.height),se.pixelStorei(B.UNPACK_SKIP_PIXELS,Ce),se.pixelStorei(B.UNPACK_SKIP_ROWS,Ge),se.pixelStorei(B.UNPACK_SKIP_IMAGES,$e);const Bn=w.isDataArrayTexture||w.isData3DTexture,ei=F.isDataArrayTexture||F.isData3DTexture;if(w.isDepthTexture){const it=Le.get(w),Lt=Le.get(F),jt=Le.get(it.__renderTarget),mt=Le.get(Lt.__renderTarget);se.bindFramebuffer(B.READ_FRAMEBUFFER,jt.__webglFramebuffer),se.bindFramebuffer(B.DRAW_FRAMEBUFFER,mt.__webglFramebuffer);for(let wt=0;wt<ye;wt++)Bn&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Le.get(w).__webglTexture,V,$e+wt),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Le.get(F).__webglTexture,_e,vt+wt)),B.blitFramebuffer(Ce,Ge,Ce+Te,Ge+ge,Ae,qe,Ae+Te,qe+ge,B.DEPTH_BUFFER_BIT,B.NEAREST);se.bindFramebuffer(B.READ_FRAMEBUFFER,null),se.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(V!==0||w.isRenderTargetTexture||Le.has(w)){const it=Le.get(w),Lt=Le.get(F);se.bindFramebuffer(B.READ_FRAMEBUFFER,D),se.bindFramebuffer(B.DRAW_FRAMEBUFFER,O);for(let jt=0;jt<ye;jt++)Bn?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,it.__webglTexture,V,$e+jt):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,it.__webglTexture,V),ei?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Lt.__webglTexture,_e,vt+jt):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,Lt.__webglTexture,_e),V!==0?B.blitFramebuffer(Ce,Ge,Ce+Te,Ge+ge,Ae,qe,Ae+Te,qe+ge,B.COLOR_BUFFER_BIT,B.NEAREST):ei?B.copyTexSubImage3D(Re,_e,Ae,qe,vt+jt,Ce,Ge,Te,ge):B.copyTexSubImage2D(Re,_e,Ae,qe,Ce,Ge,Te,ge);se.bindFramebuffer(B.READ_FRAMEBUFFER,null),se.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else ei?w.isDataTexture||w.isData3DTexture?B.texSubImage3D(Re,_e,Ae,qe,vt,Te,ge,ye,ut,Nt,ht.data):F.isCompressedArrayTexture?B.compressedTexSubImage3D(Re,_e,Ae,qe,vt,Te,ge,ye,ut,ht.data):B.texSubImage3D(Re,_e,Ae,qe,vt,Te,ge,ye,ut,Nt,ht):w.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,_e,Ae,qe,Te,ge,ut,Nt,ht.data):w.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,_e,Ae,qe,ht.width,ht.height,ut,ht.data):B.texSubImage2D(B.TEXTURE_2D,_e,Ae,qe,Te,ge,ut,Nt,ht);se.pixelStorei(B.UNPACK_ROW_LENGTH,Bt),se.pixelStorei(B.UNPACK_IMAGE_HEIGHT,rt),se.pixelStorei(B.UNPACK_SKIP_PIXELS,jn),se.pixelStorei(B.UNPACK_SKIP_ROWS,Ut),se.pixelStorei(B.UNPACK_SKIP_IMAGES,Rr),_e===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0&&B.generateMipmap(Re),se.unbindTexture()},this.initRenderTarget=function(w){Le.get(w).__webglFramebuffer===void 0&&Ue.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?Ue.setTextureCube(w,0):w.isData3DTexture?Ue.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?Ue.setTexture2DArray(w,0):Ue.setTexture2D(w,0),se.unbindTexture()},this.resetState=function(){W=0,z=0,$=null,se.reset(),fe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ln}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=Qe._getDrawingBufferColorSpace(e),t.unpackColorSpace=Qe._getUnpackColorSpace()}}const yx=["WEBGL_compressed_texture_etc","WEBGL_compressed_texture_s3tc","WEBGL_compressed_texture_astc","EXT_texture_compression_bptc"],bx="EXT_texture_filter_anisotropic",Ex="EXT_color_buffer_float",As={high:{id:"high",maxPixelRatio:2,antialias:!0,shadows:"soft",shadowMapSize:2048,anisotropy:8},medium:{id:"medium",maxPixelRatio:1.5,antialias:!0,shadows:"basic",shadowMapSize:1024,anisotropy:4},low:{id:"low",maxPixelRatio:1,antialias:!1,shadows:!1,shadowMapSize:512,anisotropy:1}},ou={level:"unsupported",reason:"This browser or device does not provide WebGL2, which Apex Rally requires.",missing:["WebGL2"],degraded:[],preset:"low"};function wx(n="WebGL2 is disabled by the forced-unsupported profile."){return{...ou,reason:n,missing:["WebGL2"]}}function ul(n){if(!n)return{webgl2:!1,extensions:[],maxTextureSize:0,vendor:"",renderer:""};let e=[];try{e=[...n.getSupportedExtensions()??[]]}catch{e=[]}let t=0;try{t=Number(n.getParameter(n.MAX_TEXTURE_SIZE))||0}catch{t=0}let i="unknown",r="unknown";try{const s=n.getExtension("WEBGL_debug_renderer_info");s&&(i=String(n.getParameter(s.UNMASKED_VENDOR_WEBGL)??"unknown"),r=String(n.getParameter(s.UNMASKED_RENDERER_WEBGL)??"unknown"))}catch{}return{webgl2:!0,extensions:e,maxTextureSize:t,vendor:i,renderer:r}}function Tx(n){return yx.some(e=>n.extensions.includes(e))}function Ax(n,e={}){if(!n.webgl2)return{...ou};const t=[];Tx(n)||t.push("compressed-texture decoding (KTX2/Basis)"),n.extensions.includes(Ex)||t.push("float render targets"),n.extensions.includes(bx)||t.push("anisotropic texture filtering");const i=e.deviceMemory,r=e.hardwareConcurrency,s=i!==void 0&&i<=1||r!==void 0&&r<=1;(i!==void 0&&i<=2||r!==void 0&&r<=2)&&t.push("limited device memory / CPU");const o=t.length>0?"reduced":"full",l=s?"low":o==="full"?"high":"medium",c=o==="full"?"WebGL2 and all recommended capabilities are available.":`Running with reduced quality: ${t.join(", ")} unavailable.`;return{level:o,reason:c,missing:[],degraded:t,preset:l}}function Rx(n){return As[n.preset]??As.low}function hl(n,e,t){n.setPixelRatio(Math.min(t||1,e.maxPixelRatio)),n.shadowMap.enabled=e.shadows!==!1,n.shadowMap.type=e.shadows==="basic"?ur:ud,n.shadowMap.needsUpdate=!0}function cu(n,e=!0){return n.getContext("webgl2",{antialias:e,alpha:!1,powerPreference:"high-performance"})}function Cx(n,e,t){const i=t.quality,r=i??As.high,s=t.maxPixelRatio??r.maxPixelRatio,a=i?.antialias??!0,o=new Mx({canvas:n,context:e,antialias:a,alpha:!1}),l=()=>(typeof globalThis.devicePixelRatio=="number"?globalThis.devicePixelRatio:1)||1;hl(o,{...r,maxPixelRatio:s},l());let c=i;return{domElement:n,get quality(){return c},get info(){return o.info},render(d,f){o.render(d,f)},setSize(d,f){o.setSize(d,f,!1)},setQuality(d){c=d,hl(o,d,l())},dispose(){o.dispose(),o.forceContextLoss()}}}function Lx(n,e={}){const t=e.quality?.antialias??!0;let i=null;try{i=cu(n,t)}catch(r){return{ok:!1,error:`WebGL2 context creation threw: ${String(r)}`}}if(!i)return{ok:!1,error:"The canvas could not create a WebGL2 context."};try{return{ok:!0,renderer:Cx(n,i,e)}}catch(r){return{ok:!1,error:`WebGL2 renderer construction failed: ${String(r)}`}}}function Px(n,e={}){const t=Lx(n,e);if(!t.ok)throw new Error(`Apex Rally needs a WebGL2 context: ${t.error}`);return t.renderer}const Dx=1e3/60,Ix=2,Nx=.01;function fl(n,e){if(n.length===0)return 0;const i=Math.min(100,Math.max(0,e))/100*(n.length-1),r=Math.floor(i),s=Math.ceil(i);if(r===s)return n[r];const a=i-r;return n[r]*(1-a)+n[s]*a}function Ux(n,e){const t=n.filter(a=>Number.isFinite(a)&&a>=0).slice().sort((a,o)=>a-o);if(t.length===0)return{samples:0,mean:0,p50:0,p95:0,max:0,overBudget:0,spikes:0,spikeRatio:0,budgetMs:e,ok:!1};const i=t.reduce((a,o)=>a+o,0),r=fl(t,95),s=t.filter(a=>a>Fx(e)).length;return{samples:t.length,mean:i/t.length,p50:fl(t,50),p95:r,max:t[t.length-1],overBudget:t.filter(a=>a>e).length,spikes:s,spikeRatio:s/t.length,budgetMs:e,ok:r<=e}}function Fx(n){return n*Ix}function Ox(n){return n.spikeRatio<=Nx}function Bx(n){return n.targetMs+n.toleranceMs}const zx=120,kx=2,Gx=1e3,ua=["high","medium","low"];function Hx(n){const e=ua.indexOf(n);return e<0||e===ua.length-1?null:ua[e+1]??null}function Vx(n){return Number.isFinite(n)&&n>0&&n<=Gx}class Wx{budgetMsValue;windowSize;degradeAfter;samples=[];_preset;_stats=null;consecutiveOver=0;constructor(e){this.budgetMsValue=Bx(e.budget),this.windowSize=Math.max(1,Math.floor(e.windowSize??zx)),this.degradeAfter=Math.max(1,Math.floor(e.degradeAfter??kx)),this._preset=e.initialPreset??"high"}get budgetMs(){return this.budgetMsValue}get preset(){return this._preset}get stats(){return this._stats}push(e){if(!Vx(e)||(this.samples.push(e),this.samples.length<this.windowSize))return null;const t=Ux(this.samples,this.budgetMsValue);if(this.samples.length=0,this._stats=t,t.samples===0)return this.consecutiveOver=0,{stats:t,preset:this._preset,degraded:!1,consecutiveOverBudget:0};if(t.ok)return this.consecutiveOver=0,{stats:t,preset:this._preset,degraded:!1,consecutiveOverBudget:0};if(this.consecutiveOver+=1,this.consecutiveOver<this.degradeAfter)return{stats:t,preset:this._preset,degraded:!1,consecutiveOverBudget:this.consecutiveOver};const i=Hx(this._preset);return i?(this._preset=i,this.consecutiveOver=0,{stats:t,preset:i,degraded:!0,consecutiveOverBudget:0}):(this.consecutiveOver=0,{stats:t,preset:this._preset,degraded:!1,consecutiveOverBudget:0})}}const Xx=.6;function $x(n){n.traverse(e=>{const t=e;t.geometry&&t.geometry.dispose();const i=t.material;if(Array.isArray(i))for(const r of i)r.dispose();else i&&i.dispose()})}function qx(){const n=new Go;n.background=new Fe(724499),n.fog=new Vi(724499,18,55);const e=new Yt(55,1,.1,200);e.position.set(6,4,9),e.lookAt(0,.6,0);const t=new $d(9750271,2760984,.9);n.add(t);const i=new Kd(16773846,2.2);i.position.set(8,12,6),i.castShadow=!0,i.shadow.mapSize.set(1024,1024),n.add(i);const r=new Mt(new Er(120,120),new dn({color:3885615,roughness:1,metalness:0}));r.rotation.x=-Math.PI/2,r.receiveShadow=!0,n.add(r);const s=new Af(120,60,9347946,5925701);s.material.transparent=!0,s.material.opacity=.35,s.position.y=.002,n.add(s);const a=new Un,o=new Mt(new bn(1.8,.7,3.6),new dn({color:13777980,roughness:.45,metalness:.25}));o.position.y=.75,o.castShadow=!0,a.add(o);const l=new Mt(new bn(1.4,.6,1.6),new dn({color:1845043,roughness:.3,metalness:.4}));l.position.set(0,1.35,-.2),l.castShadow=!0,a.add(l);for(const[u,p]of[[.9,1.25],[-.9,1.25],[.9,-1.25],[-.9,-1.25]]){const g=new Mt(new yr(.36,.36,.28,20),new dn({color:1316893,roughness:.9}));g.rotation.z=Math.PI/2,g.position.set(u,.36,p),g.castShadow=!0,a.add(g)}a.position.y=.02,n.add(a);let c=0,d=0,f=!1;return{scene:n,camera:e,update(u){f||(c=d,d+=u*Xx)},interpolate(u){const p=Math.min(Math.max(u,0),1);a.rotation.y=c+(d-c)*p},resize(u,p){const g=u>0?u:1,_=p>0?p:1;e.aspect=g/_,e.updateProjectionMatrix()},dispose(){f||(f=!0,$x(n),n.clear())}}}function Yx(n,e={}){const t=e.rendererHandle??Px(n,e.renderer),i=e.sceneHandle??qx();return new ih({renderer:t,sceneHandle:i,fixedDelta:e.fixedDelta,maxDelta:e.maxDelta,now:e.now,requestFrame:e.requestFrame,cancelFrame:e.cancelFrame,onUpdate:e.onUpdate,onRender:e.onRender})}const ha=["tarmac","gravel","dirt","grass","water","sand","snow","mud"],Kx=["forest","alpine","coastal","valley","canyon","desert","tundra"],Yo=["clear","rain","fog","dusk"];class Ko extends Error{issues;source;constructor(e,t="<stage>"){const i=e.length===1?`Invalid stage '${t}': 1 problem`:`Invalid stage '${t}': ${e.length} problems`,r=e.map(s=>`  - ${s.path}: ${s.message} (${s.code})`).join(`
`);super(`${i}
${r}`),this.name="StageValidationError",this.issues=e,this.source=t,Object.setPrototypeOf(this,Ko.prototype)}get path(){return this.issues[0]?.path??"$"}has(e){return this.issues.some(t=>t.path===e)}}const fa=/^[a-z0-9]+(?:-[a-z0-9]+)*$/,Zx=/^#[0-9a-fA-F]{6}$/,Jx={kind:"vec3"},Qx={kind:"object",fields:{x:{kind:"number"},y:{kind:"number"},z:{kind:"number"}},required:["x","z"]},jx={kind:"object",fields:{width:{kind:"number",min:.5},height:{kind:"number",min:.5}},required:["width","height"]},es={kind:"number",min:0,max:1},e_={kind:"object",fields:{schemaVersion:{kind:"number",integer:!0},id:{kind:"string",pattern:fa,patternHint:"lowercase-kebab-case"},name:{kind:"string",minLength:1},biome:{kind:"string",enum:Kx},difficulty:{kind:"number",min:1,max:5},start:{kind:"object",fields:{position:Jx,headingDeg:{kind:"number"}},required:["position"]},finish:{kind:"object",fields:{t:es,gate:jx},required:["gate"]},spline:{kind:"object",fields:{closed:{kind:"boolean"},tension:{kind:"number",min:0,max:1},points:{kind:"array",minItems:2,items:Qx}},required:["points"]},road:{kind:"object",fields:{width:{kind:"number",min:1},sampleStep:{kind:"number",min:.25},surface:{kind:"string",enum:ha},bankingDeg:{kind:"number",min:-30,max:30}},required:["width","surface"]},checkpoints:{kind:"array",items:{kind:"object",fields:{id:{kind:"string",pattern:fa,patternHint:"lowercase-kebab-case"},name:{kind:"string",minLength:1},t:es,width:{kind:"number",min:.5},height:{kind:"number",min:.5}},required:["id","name","t","width","height"]}},surfaces:{kind:"array",minItems:1,items:{kind:"object",fields:{id:{kind:"string",pattern:fa,patternHint:"lowercase-kebab-case"},surface:{kind:"string",enum:ha},from:es,to:es,grip:{kind:"number",min:0,max:1.5},depth:{kind:"number",min:0}},required:["id","surface","from","to","grip"]}},minimap:{kind:"object",fields:{color:{kind:"string",pattern:Zx,patternHint:"hex colour like #e8c547"},path:{kind:"oneOf",options:[{kind:"string",enum:["auto"]},{kind:"vec2array"}]}}},terrain:{kind:"object",fields:{seed:{kind:"number",integer:!0,min:0},relief:{kind:"number",min:0,max:60},resolution:{kind:"number",integer:!0,min:5,max:32},surface:{kind:"string",enum:ha},corridorWidth:{kind:"number",min:4,max:400}}},foliage:{kind:"object",fields:{seed:{kind:"number",integer:!0,min:0},density:{kind:"number",min:0,max:2}}},weather:{kind:"string",enum:Yo}},required:["schemaVersion","id","name","biome","spline","road","start","checkpoints","surfaces"]},pl=1,ts=1e-6,t_=1.5;function ml(n,e){return n==="$"?e:`${n}.${e}`}function gl(n){if(n===null)return"null";if(n===void 0)return"undefined";if(Array.isArray(n))return`array(${n.length})`;if(typeof n=="string"){const e=n.length>48?`${n.slice(0,48)}...`:n;return JSON.stringify(e)}return typeof n=="object"?"object":String(n)}function ct(n,e,t,i){return{path:n,code:e,value:t,message:i}}function n_(n,e){const t=[];return Rs(n,e,"$",t),t.length===0}function Rs(n,e,t,i){switch(e.kind){case"string":{if(typeof n!="string"){i.push(ct(t,"type",n,`expected a string, got ${typeof n}`));return}e.enum&&!e.enum.includes(n)&&i.push(ct(t,"enum",n,`expected one of ${e.enum.join(", ")}`)),e.minLength!==void 0&&n.length<e.minLength&&i.push(ct(t,"range",n,`expected at least ${e.minLength} character(s)`)),e.pattern&&!e.pattern.test(n)&&i.push(ct(t,"format",n,`expected ${e.patternHint??String(e.pattern)}`));return}case"number":{if(typeof n!="number"||!Number.isFinite(n)){i.push(ct(t,"type",n,`expected a finite number, got ${gl(n)}`));return}if(e.integer&&!Number.isInteger(n)){i.push(ct(t,"type",n,"expected an integer"));return}e.min!==void 0&&n<e.min&&i.push(ct(t,"range",n,`expected >= ${e.min}, got ${n}`)),e.max!==void 0&&n>e.max&&i.push(ct(t,"range",n,`expected <= ${e.max}, got ${n}`));return}case"boolean":{typeof n!="boolean"&&i.push(ct(t,"type",n,`expected a boolean, got ${typeof n}`));return}case"vec3":{(!Array.isArray(n)||n.length!==3||!n.every(r=>typeof r=="number"&&Number.isFinite(r)))&&i.push(ct(t,"type",n,"expected [x, y, z] finite numbers"));return}case"vec2array":{if(!Array.isArray(n)){i.push(ct(t,"type",n,"expected an array of [x, y] points"));return}n.forEach((r,s)=>{(!Array.isArray(r)||r.length!==2||!r.every(a=>typeof a=="number"&&Number.isFinite(a)))&&i.push(ct(`${t}[${s}]`,"type",r,"expected [x, y] finite numbers"))});return}case"oneOf":{e.options.some(r=>n_(n,r))||i.push(ct(t,"type",n,"value did not match any allowed shape"));return}case"array":{if(!Array.isArray(n)){i.push(ct(t,"type",n,`expected an array, got ${typeof n}`));return}e.minItems!==void 0&&n.length<e.minItems&&i.push(ct(t,"range",n,`expected at least ${e.minItems} item(s), got ${n.length}`)),n.forEach((r,s)=>Rs(r,e.items,`${t}[${s}]`,i));return}case"object":{if(n===null||typeof n!="object"||Array.isArray(n)){i.push(ct(t,"type",n,`expected an object, got ${gl(n)}`));return}const r=n;for(const s of e.required??[])(r[s]===void 0||r[s]===null)&&i.push(ct(ml(t,s),"required",void 0,"required field is missing"));for(const[s,a]of Object.entries(e.fields))r[s]!==void 0&&Rs(r[s],a,ml(t,s),i);return}}}function i_(n){const e=[];n.schemaVersion!==pl&&e.push(ct("schemaVersion","version",n.schemaVersion,`unsupported schema version ${n.schemaVersion}; this build understands version ${pl}`));const t=new Set;(n.checkpoints??[]).forEach((c,d)=>{t.has(c.id)&&e.push(ct(`checkpoints[${d}].id`,"unique",c.id,`duplicate checkpoint id '${c.id}'`)),t.add(c.id)});const i=n.checkpoints??[];i.forEach((c,d)=>{const f=d>0?i[d-1]:void 0;f&&c.t<f.t&&e.push(ct(`checkpoints[${d}].t`,"ordering",c.t,`checkpoints must be ordered: t=${c.t} comes after t=${f.t}`))});const r=n.finish?.t??1,s=i.at(-1);s&&r<s.t&&e.push(ct("finish.t","ordering",r,`finish (t=${r}) cannot precede the last checkpoint (t=${s.t})`));const a=new Set;n.surfaces.forEach((c,d)=>{a.has(c.id)&&e.push(ct(`surfaces[${d}].id`,"unique",c.id,`duplicate surface id '${c.id}'`)),a.add(c.id),c.from>=c.to&&e.push(ct(`surfaces[${d}].from`,"ordering",c.from,`surface '${c.id}' must have from < to (${c.from} >= ${c.to})`))});const o=[...n.surfaces].sort((c,d)=>c.from-d.from);o.forEach((c,d)=>{const f=d>0?o[d-1]:void 0,u=f?f.to:0;if(Math.abs(c.from-u)>ts){const p=`surfaces[${n.surfaces.indexOf(c)}].from`;e.push(ct(p,"coverage",c.from,f?`surface '${c.id}' must start where '${f.id}' ends (expected ${f.to}, got ${c.from})`:`surface zones must start at 0 (surface '${c.id}' starts at ${c.from})`))}});const l=o.at(-1);if(l&&Math.abs(l.to-1)>ts&&e.push(ct(`surfaces[${n.surfaces.indexOf(l)}].to`,"coverage",l.to,`surface zones must end at 1 (last zone '${l.id}' ends at ${l.to})`)),n.spline.closed){const c=n.spline.points;c.length<3&&e.push(ct("spline.points","range",c.length,"a closed loop needs at least 3 control points"));const d=c[0];if(d){const u=n.start.position[0]-d.x,p=n.start.position[2]-d.z;Math.hypot(u,p)>t_&&e.push(ct("start.position","coverage",n.start.position,`start must sit on the closed centreline (nearest control point [${d.x}, ${d.z}])`))}const f=n.finish?.t??1;f>ts&&Math.abs(f-1)>ts&&e.push(ct("finish.t","coverage",f,"a closed loop's finish must be the seam (t = 0 or 1) so start and finish connect"))}return e}const r_="#e8c547";function s_(n){let e=2166136261;for(let t=0;t<n.length;t+=1)e^=n.charCodeAt(t),e=Math.imul(e,16777619);return e>>>0}function a_(n){const e=n.terrain??{};return{seed:e.seed??s_(n.id),relief:e.relief??6,resolution:e.resolution??15,surface:e.surface??n.road.surface,corridorWidth:e.corridorWidth??34}}function o_(n,e){const t=n.foliage??{};return{seed:t.seed??e.seed,density:t.density??1}}function c_(n){const e=n.weather;return e&&Yo.includes(e)?e:"clear"}function l_(n,e){const t={color:n.minimap?.color??r_,path:n.minimap?.path??"auto"},i=a_(n);return{schemaVersion:1,id:n.id,name:n.name,biome:n.biome,difficulty:n.difficulty??3,start:{position:n.start.position,headingDeg:n.start.headingDeg??0},finish:{t:n.finish?.t??1,gate:n.finish?.gate??{width:n.road.width+3,height:6}},spline:{closed:n.spline.closed??!1,tension:n.spline.tension??.5,points:n.spline.points},road:{width:n.road.width,sampleStep:n.road.sampleStep??2,surface:n.road.surface,bankingDeg:n.road.bankingDeg??0},checkpoints:n.checkpoints??[],surfaces:[...n.surfaces].sort((r,s)=>r.from-s.from),minimap:t,terrain:i,foliage:o_(n,i),weather:c_(n),source:e}}function d_(n,e="<stage>"){const t=[];if(Rs(n,e_,"$",t),t.length===0){const i=n;if(t.push(...i_(i)),t.length===0)return l_(i,e)}throw new Ko(t,e)}function u_(n,e="<stage>"){return d_(n,e)}const h_={x:0,y:1,z:0};function pa(n,e){return{x:n.x+e.x,y:n.y+e.y,z:n.z+e.z}}function po(n,e){return{x:n.x-e.x,y:n.y-e.y,z:n.z-e.z}}function ci(n,e){return{x:n.x*e,y:n.y*e,z:n.z*e}}function lu(n){return Math.hypot(n.x,n.y,n.z)}function ns(n){const e=lu(n);return e>1e-9?ci(n,1/e):{x:0,y:0,z:1}}function f_(n,e){return{x:n.y*e.z-n.z*e.y,y:n.z*e.x-n.x*e.z,z:n.x*e.y-n.y*e.x}}function xl(n,e){return Math.hypot(n.x-e.x,n.y-e.y,n.z-e.z)}function p_(n,e,t,i,r,s){const a=ci(po(t,n),s),o=ci(po(i,e),s),l=r*r,c=l*r,d=2*c-3*l+1,f=c-2*l+r,u=-2*c+3*l,p=c-l;return pa(pa(ci(e,d),ci(a,f)),pa(ci(t,u),ci(o,p)))}function m_(n,e,t){const i=n.length,r=s=>e?n[(s%i+i)%i]:n[Math.min(Math.max(s,0),i-1)];return[r(t-1),r(t),r(t+1),r(t+2)]}function mi(n,e){const t=n.points.map(S=>({x:S.x,y:S.y,z:S.z})),i=n.closed,r=n.tension,s=t.length,a=i?s:s-1,o=[];for(let S=0;S<a;S+=1){const[A,y,m,M]=m_(t,i,S),R=xl(y,m),T=Math.max(4,Math.ceil(R/.5));for(let L=0;L<T;L+=1)o.push(p_(A,y,m,M,L/T,r))}o.push(i?t[0]:t[s-1]);const l=new Float64Array(o.length);for(let S=1;S<o.length;S+=1)l[S]=l[S-1]+xl(o[S-1],o[S]);const c=l[o.length-1],d=e>0?e:1,f=Math.max(2,Math.round(c/d)+1),u=new Float32Array(f*3),p=new Float32Array(f*3),g=new Float32Array(f*3),_=new Float32Array(f),x=new Float32Array(f);let h=0;for(let S=0;S<f;S+=1){const A=c*(S/(f-1));for(;h<o.length-2&&l[h+1]<A;)h+=1;const y=l[h],M=l[h+1]-y,R=M>1e-9?(A-y)/M:0,T=o[h],L=o[Math.min(h+1,o.length-1)],P={x:T.x+(L.x-T.x)*R,y:T.y+(L.y-T.y)*R,z:T.z+(L.z-T.z)*R};u[S*3]=P.x,u[S*3+1]=P.y,u[S*3+2]=P.z,x[S]=A,_[S]=S/(f-1)}const v=S=>({x:u[Math.min(Math.max(S,0),f-1)*3],y:u[Math.min(Math.max(S,0),f-1)*3+1],z:u[Math.min(Math.max(S,0),f-1)*3+2]});for(let S=0;S<f;S+=1){const A=v(S-1),y=v(S+1),m=ns(po(y,A));p[S*3]=m.x,p[S*3+1]=m.y,p[S*3+2]=m.z;let M=ns(f_(h_,m));(!Number.isFinite(M.x)||lu(M)<1e-6)&&(M={x:1,y:0,z:0}),g[S*3]=M.x,g[S*3+1]=M.y,g[S*3+2]=M.z}return{closed:i,length:c,count:f,positions:u,tangents:p,normals:g,ts:_,distances:x,positionAt(S){return Ln(u,ga(S,f))},tangentAt(S){return Ln(p,ga(S,f))},normalAt(S){return Ln(g,ga(S,f))},indexAtT(S){return Math.round(ma(S)*(f-1))},distanceAtT(S){return c*ma(S)},sampleAtT(S){const y=ma(S)*(f-1),m=Math.floor(y),M=Math.min(m+1,f-1),R=y-m,T=xa(Ln(u,m),Ln(u,M),R),L=ns(xa(Ln(p,m),Ln(p,M),R)),P=ns(xa(Ln(g,m),Ln(g,M),R));return{position:T,tangent:L,normal:P,index:m}}}}function ma(n){return Number.isFinite(n)?Math.min(Math.max(n,0),1):0}function ga(n,e){return Math.min(Math.max(Math.round(n),0),e-1)}function Ln(n,e){return{x:n[e*3],y:n[e*3+1],z:n[e*3+2]}}function xa(n,e,t){return{x:n.x+(e.x-n.x)*t,y:n.y+(e.y-n.y)*t,z:n.z+(e.z-n.z)*t}}function g_(n){const e=[];for(let t=0;t<n.count;t+=1){const i=n.positionAt(t);e.push({x:i.x,y:i.z})}return du(e)}function du(n){if(n.length===0)return[];let e=1/0,t=-1/0,i=1/0,r=-1/0;for(const d of n)e=Math.min(e,d.x),t=Math.max(t,d.x),i=Math.min(i,d.y),r=Math.max(r,d.y);const s=t-e||1,a=r-i||1,o=Math.max(s,a),l=(1-s/o)/2,c=(1-a/o)/2;return n.map(d=>({x:l+(d.x-e)/o,y:1-(c+(d.y-i)/o)}))}const x_=1,__="alpine-forest",v_="Alpine Forest",S_="forest",M_=3,y_={position:[0,6,281.6],headingDeg:117.3},b_={t:1,gate:{width:12,height:6}},E_={closed:!0,tension:.5,points:[{x:0,y:6,z:281.6},{x:57.5,y:8.6,z:251.93},{x:89.51,y:10.69,z:185.86},{x:102.56,y:11.85,z:128.61},{x:128.61,y:11.85,z:102.56},{x:185.86,y:10.69,z:89.51},{x:251.93,y:8.6,z:57.5},{x:281.6,y:6,z:0},{x:251.93,y:3.4,z:-57.5},{x:185.86,y:1.31,z:-89.51},{x:128.61,y:.15,z:-102.56},{x:102.56,y:.15,z:-128.61},{x:89.51,y:1.31,z:-185.86},{x:57.5,y:3.4,z:-251.93},{x:0,y:6,z:-281.6},{x:-57.5,y:8.6,z:-251.93},{x:-89.51,y:10.69,z:-185.86},{x:-102.56,y:11.85,z:-128.61},{x:-128.61,y:11.85,z:-102.56},{x:-185.86,y:10.69,z:-89.51},{x:-251.93,y:8.6,z:-57.5},{x:-281.6,y:6,z:0},{x:-251.93,y:3.4,z:57.5},{x:-185.86,y:1.31,z:89.51},{x:-128.61,y:.15,z:102.56},{x:-102.56,y:.15,z:128.61},{x:-89.51,y:1.31,z:185.86},{x:-57.5,y:3.4,z:251.93}]},w_={width:9,sampleStep:2,surface:"gravel",bankingDeg:0},T_=[{id:"cp-crest",name:"Forest Crest",t:.2,width:11,height:6},{id:"cp-hairpin",name:"Hairpin",t:.45,width:11,height:6},{id:"cp-ford",name:"Water Ford",t:.7,width:12,height:6},{id:"cp-runout",name:"Run-out",t:.9,width:11,height:6}],A_=[{id:"sz-start",surface:"tarmac",from:0,to:.12,grip:1},{id:"sz-woods",surface:"gravel",from:.12,to:.55,grip:.72},{id:"sz-ford",surface:"water",from:.55,to:.6,grip:.4,depth:.35},{id:"sz-crest",surface:"gravel",from:.6,to:1,grip:.72}],R_={seed:1337,relief:7,resolution:15,surface:"grass",corridorWidth:36},C_={color:"#5fbf7f",path:"auto"},L_={density:.22},P_={schemaVersion:x_,id:__,name:v_,biome:S_,difficulty:M_,start:y_,finish:b_,spline:E_,road:w_,checkpoints:T_,surfaces:A_,terrain:R_,minimap:C_,foliage:L_},D_=1,I_="canyon-sprint",N_="Canyon Sprint",U_="canyon",F_=4,O_={position:[66.29,10.7,214.3],headingDeg:159.5},B_={t:1,gate:{width:11,height:6}},z_={closed:!0,tension:.55,points:[{x:66.29,y:10.7,z:214.3},{x:90.27,y:11.89,z:150.02},{x:107.05,y:11.74,z:107.49},{x:149.03,y:10.27,z:90.51},{x:213.23,y:7.82,z:66.93},{x:256.14,y:4.96,z:16.03},{x:241.26,y:2.33,z:-43.7},{x:181.65,y:.54,z:-81.3},{x:124.59,y:.01,z:-97.19},{x:97.45,y:.85,z:-123.86},{x:81.69,y:2.86,z:-180.51},{x:44.59,y:5.6,z:-240.5},{x:-14.98,y:8.43,z:-256.42},{x:-66.29,y:10.7,z:-214.3},{x:-90.27,y:11.89,z:-150.02},{x:-107.05,y:11.74,z:-107.49},{x:-149.03,y:10.27,z:-90.51},{x:-213.23,y:7.82,z:-66.93},{x:-256.14,y:4.96,z:-16.03},{x:-241.26,y:2.33,z:43.7},{x:-181.65,y:.54,z:81.3},{x:-124.59,y:.01,z:97.19},{x:-97.45,y:.85,z:123.86},{x:-81.69,y:2.86,z:180.51},{x:-44.59,y:5.6,z:240.5},{x:14.98,y:8.43,z:256.42}]},k_={width:8,sampleStep:2,surface:"gravel",bankingDeg:4},G_=[{id:"cp-mouth",name:"Canyon Mouth",t:.25,width:10,height:6},{id:"cp-narrows",name:"The Narrows",t:.5,width:10,height:6},{id:"cp-overhang",name:"Overhang",t:.7,width:10,height:6},{id:"cp-riverbed",name:"Riverbed",t:.9,width:11,height:6}],H_=[{id:"sz-bench",surface:"gravel",from:0,to:.3,grip:.68},{id:"sz-sand",surface:"sand",from:.3,to:.65,grip:.6},{id:"sz-exit",surface:"gravel",from:.65,to:1,grip:.68}],V_={seed:2451,relief:9,resolution:15,surface:"dirt",corridorWidth:40},W_={color:"#d98c4a",path:"auto"},X_={density:.18},$_={schemaVersion:D_,id:I_,name:N_,biome:U_,difficulty:F_,start:O_,finish:B_,spline:z_,road:k_,checkpoints:G_,surfaces:H_,terrain:V_,minimap:W_,foliage:X_},q_=1,Y_="coastal-cliffs",K_="Coastal Cliffs",Z_="coastal",J_=2,Q_={position:[108.8,11.84,159.03],headingDeg:146.1},j_={t:1,gate:{width:13,height:6}},ev={closed:!0,tension:.45,points:[{x:108.8,y:11.84,z:159.03},{x:134.74,y:10.54,z:120.37},{x:186.66,y:8.2,z:98.96},{x:250.29,y:5.35,z:62.79},{x:280.59,y:2.65,z:1.17},{x:252.15,y:.72,z:-61.04},{x:188.87,y:0,z:-98.13},{x:136.04,y:.65,z:-119.51},{x:109.48,y:2.53,z:-157.21},{x:84.34,y:5.2,z:-219.63},{x:34.21,y:8.06,z:-272.27},{x:-32.04,y:10.44,z:-273.32},{x:-83.1,y:11.81,z:-221.88},{x:-108.8,y:11.84,z:-159.03},{x:-134.74,y:10.54,z:-120.37},{x:-186.66,y:8.2,z:-98.96},{x:-250.29,y:5.35,z:-62.79},{x:-280.59,y:2.65,z:-1.17},{x:-252.15,y:.72,z:61.04},{x:-188.87,y:0,z:98.13},{x:-136.04,y:.65,z:119.51},{x:-109.48,y:2.53,z:157.21},{x:-84.34,y:5.2,z:219.63},{x:-34.21,y:8.06,z:272.27},{x:32.04,y:10.44,z:273.32},{x:83.1,y:11.81,z:221.88}]},tv={width:10,sampleStep:2,surface:"tarmac",bankingDeg:2},nv=[{id:"cp-headland",name:"Headland",t:.25,width:12,height:6},{id:"cp-seafront",name:"Seafront",t:.5,width:12,height:6},{id:"cp-lighthouse",name:"Lighthouse",t:.75,width:12,height:6}],iv=[{id:"sz-clifftop",surface:"tarmac",from:0,to:.7,grip:1.05},{id:"sz-descent",surface:"gravel",from:.7,to:1,grip:.8}],rv={seed:3579,relief:6,resolution:15,surface:"sand",corridorWidth:34},sv={color:"#4aa3d8",path:"auto"},av={density:.24},ov={schemaVersion:q_,id:Y_,name:K_,biome:Z_,difficulty:J_,start:Q_,finish:j_,spline:ev,road:tv,checkpoints:nv,surfaces:iv,terrain:rv,minimap:sv,foliage:av},cv=1,lv="desert-dunes",dv="Desert Dunes",uv="desert",hv=4,fv={position:[120.24,8.56,95.42],headingDeg:101.2},pv={t:1,gate:{width:13,height:6}},mv={closed:!0,tension:.6,points:[{x:120.24,y:8.56,z:95.42},{x:188.91,y:5.51,z:81.88},{x:259.55,y:2.58,z:38.48},{x:264.75,y:.58,z:-30.47},{x:199.12,y:.02,z:-78.7},{x:126.59,y:1.07,z:-93.9},{x:95.42,y:3.44,z:-120.24},{x:81.88,y:6.49,z:-188.91},{x:38.48,y:9.42,z:-259.55},{x:-30.47,y:11.42,z:-264.75},{x:-78.7,y:11.98,z:-199.12},{x:-93.9,y:10.93,z:-126.59},{x:-120.24,y:8.56,z:-95.42},{x:-188.91,y:5.51,z:-81.88},{x:-259.55,y:2.58,z:-38.48},{x:-264.75,y:.58,z:30.47},{x:-199.12,y:.02,z:78.7},{x:-126.59,y:1.07,z:93.9},{x:-95.42,y:3.44,z:120.24},{x:-81.88,y:6.49,z:188.91},{x:-38.48,y:9.42,z:259.55},{x:30.47,y:11.42,z:264.75},{x:78.7,y:11.98,z:199.12},{x:93.9,y:10.93,z:126.59}]},gv={width:11,sampleStep:2,surface:"sand",bankingDeg:0},xv=[{id:"cp-dune1",name:"First Dune",t:.3,width:13,height:6},{id:"cp-dune2",name:"Second Dune",t:.6,width:13,height:6},{id:"cp-oasis",name:"Oasis",t:.8,width:13,height:6}],_v=[{id:"sz-hardpack",surface:"dirt",from:0,to:.25,grip:.62},{id:"sz-dunes",surface:"sand",from:.25,to:.75,grip:.55},{id:"sz-oasis",surface:"gravel",from:.75,to:1,grip:.7}],vv={seed:4693,relief:8,resolution:15,surface:"sand",corridorWidth:44},Sv={color:"#e6c15a",path:"auto"},Mv={density:.26},yv={schemaVersion:cv,id:lv,name:dv,biome:uv,difficulty:hv,start:fv,finish:pv,spline:mv,road:gv,checkpoints:xv,surfaces:_v,terrain:vv,minimap:Sv,foliage:Mv},bv=1,Ev="mountain-pass",wv="Mountain Pass",Tv="alpine",Av=5,Rv={position:[246.57,3.34,95.86],headingDeg:179.8},Cv={t:1,gate:{width:12,height:6}},Lv={closed:!0,tension:.6,points:[{x:246.57,y:3.34,z:95.86},{x:246.82,y:1.27,z:36.39},{x:194.79,y:.14,z:-15.22},{x:156.07,y:.16,z:-48.69},{x:164.17,y:1.35,z:-95.49},{x:178.88,y:3.45,z:-167.04},{x:149.08,y:6.06,z:-220.17},{x:83.13,y:8.66,z:-213.83},{x:25.76,y:10.73,z:-174.73},{x:-13.03,y:11.86,z:-166.77},{x:-63.13,y:11.84,z:-202.35},{x:-130.77,y:10.65,z:-224.83},{x:-175.52,y:8.55,z:-187.95},{x:-170.98,y:5.94,z:-115.77},{x:-154.21,y:3.34,z:-59.95},{x:-178.58,y:1.27,z:-26.33},{x:-233.9,y:.14,z:18.28},{x:-254.42,y:.16,z:79.37},{x:-207.53,y:1.35,z:120.71},{x:-135.4,y:3.45,z:126.44},{x:-92.01,y:6.06,z:135.89},{x:-72.68,y:8.66,z:186.95},{x:-36.96,y:10.73,z:250.67},{x:20.47,y:11.86,z:261.93},{x:64.93,y:11.84,z:208.14},{x:85.42,y:10.65,z:146.87},{x:117.96,y:8.55,z:126.32},{x:185.07,y:5.94,z:125.31}]},Pv={width:8,sampleStep:2,surface:"gravel",bankingDeg:3},Dv=[{id:"cp-lower",name:"Lower Slopes",t:.2,width:10,height:6},{id:"cp-switch",name:"Switchback",t:.4,width:10,height:6},{id:"cp-summit",name:"Summit",t:.6,width:10,height:6},{id:"cp-descent",name:"Descent",t:.8,width:10,height:6}],Iv=[{id:"sz-lower",surface:"gravel",from:0,to:.35,grip:.7},{id:"sz-snowline",surface:"snow",from:.35,to:.7,grip:.5,depth:.05},{id:"sz-descent",surface:"dirt",from:.7,to:1,grip:.65}],Nv={seed:5827,relief:10,resolution:15,surface:"snow",corridorWidth:38},Uv={color:"#cfe3f2",path:"auto"},Fv={density:.18},Ov={schemaVersion:bv,id:Ev,name:wv,biome:Tv,difficulty:Av,start:Rv,finish:Cv,spline:Lv,road:Pv,checkpoints:Dv,surfaces:Iv,terrain:Nv,minimap:Uv,foliage:Fv},Bv=1,zv="valley-rally",kv="Valley Rally",Gv="valley",Hv=3,Vv={position:[225.45,.13,15.99],headingDeg:-130.9},Wv={t:1,gate:{width:13,height:6}},Xv={closed:!0,tension:.5,points:[{x:225.45,y:.13,z:15.99},{x:172.61,y:.22,z:-29.78},{x:155.08,y:1.63,z:-67.87},{x:171.37,y:4.04,z:-131.41},{x:159.31,y:6.9,z:-199.05},{x:99.05,y:9.55,z:-214.12},{x:34.94,y:11.39,z:-180.08},{x:-8.26,y:12,z:-165.03},{x:-58.9,y:11.23,z:-196.17},{x:-127.66,y:9.26,z:-216.21},{x:-170.96,y:6.55,z:-174.54},{x:-164.33,y:3.71,z:-101.69},{x:-155.87,y:1.39,z:-50.35},{x:-193.5,y:.13,z:-13.72},{x:-241.28,y:.22,z:41.63},{x:-229.69,y:1.63,z:100.52},{x:-161.92,y:4.04,z:124.16},{x:-103.13,y:6.9,z:128.86},{x:-77.29,y:9.55,z:167.07},{x:-45.06,y:11.39,z:232.24},{x:12.74,y:12,z:254.44},{x:61.88,y:11.23,z:206.09},{x:85.88,y:9.26,z:145.45},{x:122.93,y:6.55,z:125.51},{x:192.82,y:3.71,z:119.31},{x:243.79,y:1.39,z:78.75}]},$v={width:10,sampleStep:2,surface:"tarmac",bankingDeg:0},qv=[{id:"cp-entry",name:"Valley Entry",t:.3,width:12,height:6},{id:"cp-rapids",name:"Rapids",t:.6,width:12,height:6},{id:"cp-exit",name:"Valley Exit",t:.85,width:12,height:6}],Yv=[{id:"sz-road",surface:"tarmac",from:0,to:.4,grip:1},{id:"sz-track",surface:"gravel",from:.4,to:.8,grip:.72},{id:"sz-woods",surface:"dirt",from:.8,to:1,grip:.66}],Kv={seed:6911,relief:6,resolution:15,surface:"grass",corridorWidth:36},Zv={color:"#e0a34a",path:"auto"},Jv={density:.25},Qv={schemaVersion:Bv,id:zv,name:kv,biome:Gv,difficulty:Hv,start:Vv,finish:Wv,spline:Xv,road:$v,checkpoints:qv,surfaces:Yv,terrain:Kv,minimap:Zv,foliage:Jv},jv={"alpine-forest.json":{default:P_},"canyon-sprint.json":{default:$_},"coastal-cliffs.json":{default:ov},"desert-dunes.json":{default:yv},"mountain-pass.json":{default:Ov},"valley-rally.json":{default:Qv}};function eS(){return Object.entries(jv).map(([n,e])=>({source:n,data:e.default??e})).sort((n,e)=>n.source.localeCompare(e.source))}class tS{circuits=new Map;constructor(e=eS()){for(const t of e){const i=u_(t.data,t.source);if(this.circuits.has(i.id))throw new Error(`duplicate stage id '${i.id}' (from ${t.source})`);this.circuits.set(i.id,i)}if(this.circuits.size===0)throw new Error("no stages found — add a JSON file under src/stage/data/")}get size(){return this.circuits.size}has(e){return this.circuits.has(e)}load(e){const t=this.circuits.get(e);if(!t)throw new Error(`unknown stage: ${e}`);return t}list(){return[...this.circuits.values()].map(e=>({id:e.id,name:e.name,biome:e.biome,difficulty:e.difficulty,lengthM:mi(e.spline,e.road.sampleStep).length,source:e.source})).sort((e,t)=>e.id.localeCompare(t.id))}}const nS={tarmac:4869975,gravel:10259306,dirt:7296058,grass:6257215,water:3108751,sand:14206092,snow:15265522,mud:4930346};function iS(n,e){const t=e.count-1;return n.surfaces.map((i,r)=>{const s=r===n.surfaces.length-1,a=Math.min(Math.round(i.from*t),t),o=s?t:Math.min(Math.round(i.to*t),t);return{id:i.id,surface:i.surface,from:i.from,to:i.to,grip:i.grip,...i.depth!==void 0?{depth:i.depth}:{},startIndex:a,endIndex:Math.max(o,a+(s?0:1))}})}function rS(n,e){const t=Math.min(Math.max(e,0),1);return n.surfaces.find(r=>t>=r.from&&(t<r.to||r.to>=1))?.surface??n.road.surface}function sS(n,e){return n.find(t=>e>=t.startIndex&&e<=t.endIndex)}function aS(n){return n*Math.PI/180}function oS(n,e,t){const i=n.count,r=i*2,s=new Float32Array(r*3),a=new Float32Array(r*3),o=new Float32Array(r*2),l=new Float32Array(r*3),c=e.width/2,d=aS(e.bankingDeg),f=new Fe;for(let g=0;g<i;g+=1){const _=n.positionAt(g),x=new k(n.tangentAt(g).x,n.tangentAt(g).y,n.tangentAt(g).z).normalize(),h=new k(n.normalAt(g).x,n.normalAt(g).y,n.normalAt(g).z).normalize();d!==0&&h.applyAxisAngle(x,d);const v=new k(_.x,_.y,_.z).addScaledVector(h,-c),E=new k(_.x,_.y,_.z).addScaledVector(h,c),S=new k().crossVectors(x,h).normalize(),A=g*2*3,y=A+3;s[A]=v.x,s[A+1]=v.y,s[A+2]=v.z,s[y]=E.x,s[y+1]=E.y,s[y+2]=E.z;for(const T of[A,y])a[T]=S.x,a[T+1]=S.y,a[T+2]=S.z;const m=g*2*2;o[m]=0,o[m+1]=n.distances[g],o[m+2]=1,o[m+3]=n.distances[g];const R=sS(t,g)?.surface??e.surface;f.setHex(nS[R]);for(const T of[A,y])l[T]=f.r,l[T+1]=f.g,l[T+2]=f.b}const u=[];for(let g=0;g<i-1;g+=1){const _=g*2,x=_+1,h=(g+1)*2,v=h+1;u.push(_,h,x),u.push(x,h,v)}const p=new Zt;return p.setAttribute("position",new Vt(s,3)),p.setAttribute("normal",new Vt(a,3)),p.setAttribute("uv",new Vt(o,2)),p.setAttribute("color",new Vt(l,3)),p.setIndex(u),p.computeBoundingSphere(),{geometry:p,spans:t,vertexCount:r}}const vr={clear:{id:"clear",label:"Clear",fogNear:90,fogFar:360,fogColor:724499,sunScale:1,ambientScale:1,skyBlend:0,gripMultiplier:1},rain:{id:"rain",label:"Rain",fogNear:40,fogFar:180,fogColor:2764856,sunScale:.55,ambientScale:.9,skyBlend:.5,gripMultiplier:.65},fog:{id:"fog",label:"Fog",fogNear:18,fogFar:110,fogColor:10134701,sunScale:.5,ambientScale:1.1,skyBlend:.7,gripMultiplier:.8},dusk:{id:"dusk",label:"Dusk",fogNear:60,fogFar:260,fogColor:2892096,sunScale:.85,ambientScale:.9,skyBlend:.35,gripMultiplier:.95,forcesTimeOfDay:"dusk"}};function uu(n){return(vr[n]??vr.clear).gripMultiplier}function _l(n,e){return(Number.isFinite(n)?n:0)*uu(e)}function mo(n){return typeof n=="string"&&Yo.includes(n)}const Cs={midday:.5,dusk:.85},cS=[{at:0,background:329485,sunColor:2832988,sunIntensity:.15,sunDirection:[-40,20,30],ambientSky:1779520,ambientGround:658448,ambientIntensity:.25},{at:.15,background:2898778,sunColor:16757370,sunIntensity:.9,sunDirection:[-80,18,40],ambientSky:9413840,ambientGround:3813670,ambientIntensity:.6},{at:.5,background:9422079,sunColor:16773328,sunIntensity:2,sunDirection:[60,90,40],ambientSky:10339583,ambientGround:3813670,ambientIntensity:.85},{at:.85,background:7031406,sunColor:16751964,sunIntensity:1.35,sunDirection:[-70,26,55],ambientSky:11565702,ambientGround:3023926,ambientIntensity:.5},{at:1,background:329485,sunColor:2832988,sunIntensity:.15,sunDirection:[-40,20,30],ambientSky:1779520,ambientGround:658448,ambientIntensity:.25}];function lS(n){return Number.isFinite(n)?n<0?0:n>1?1:n:0}function gs(n){return typeof n=="number"?lS(n):Cs[n]??Cs.midday}function dS(n){return Math.abs(n-Cs.dusk)<Math.abs(n-Cs.midday)?"dusk":"midday"}function fr(n,e,t){return n+(e-n)*t}const vl=new Fe,Sl=new Fe,Ml=new Fe;function Ni(n,e,t){return vl.setHex(n),Sl.setHex(e),Ml.copy(vl).lerp(Sl,t),Ml.getHex()}function uS(n,e,t){return[fr(n[0],e[0],t),fr(n[1],e[1],t),fr(n[2],e[2],t)]}function hS(n){const e=cS;let t=e[0],i=e[e.length-1];for(let a=0;a<e.length-1;a+=1){const o=e[a],l=e[a+1];if(n>=o.at&&n<=l.at){t=o,i=l;break}}const r=i.at-t.at,s=r>1e-9?(n-t.at)/r:0;return{background:Ni(t.background,i.background,s),sunColor:Ni(t.sunColor,i.sunColor,s),sunIntensity:fr(t.sunIntensity,i.sunIntensity,s),sunDirection:uS(t.sunDirection,i.sunDirection,s),ambientSky:Ni(t.ambientSky,i.ambientSky,s),ambientGround:Ni(t.ambientGround,i.ambientGround,s),ambientIntensity:fr(t.ambientIntensity,i.ambientIntensity,s)}}function yl(n,e="clear"){const t=vr[e]??vr.clear,i=gs(n),r=hS(i);return{timeOfDay:typeof n=="string"?n:dS(i),dayFraction:i,background:Ni(r.background,t.fogColor,t.skyBlend),sunColor:r.sunColor,sunIntensity:r.sunIntensity*t.sunScale,sunDirection:r.sunDirection,ambientSky:Ni(r.ambientSky,t.fogColor,t.skyBlend*.5),ambientGround:r.ambientGround,ambientIntensity:r.ambientIntensity*t.ambientScale,fogColor:t.fogColor,fogNear:t.fogNear,fogFar:t.fogFar,weather:t.id,gripMultiplier:uu(t.id)}}function hu(n,e={}){const t=new $d(10339583,3813670,.85),i=new Kd(16773328,2);i.castShadow=e.shadows??!0;const r=e.shadowMapSize??1024;i.shadow.mapSize.set(r,r),n.add(t),n.add(i),n.add(i.target),n.background instanceof Fe||(n.background=new Fe(724499)),n.fog||(n.fog=new Vi(724499,90,360));let s=gs(e.timeOfDay??"midday"),a=e.weather&&mo(e.weather)?e.weather:"clear",o=yl(s,a);const l=n.fog,c=n.background;function d(){o=yl(s,a),c.setHex(o.background),l.color.setHex(o.fogColor),l.near=o.fogNear,l.far=o.fogFar,i.color.setHex(o.sunColor),i.intensity=o.sunIntensity,i.position.set(o.sunDirection[0],o.sunDirection[1],o.sunDirection[2]),i.target.position.set(0,0,0),i.target.updateMatrixWorld(),t.color.setHex(o.ambientSky),t.groundColor.setHex(o.ambientGround),t.intensity=o.ambientIntensity,n.background=c,n.fog=l}function f(u){if(!mo(u))return o;a=u;const p=vr[u].forcesTimeOfDay;return p&&(s=gs(p)),d(),o}return d(),{scene:n,sun:i,ambient:t,get timeOfDay(){return o.timeOfDay},get weather(){return a},get state(){return o},setTimeOfDay(u){return s=gs(u),d(),o},setWeather:f,dispose(){n.remove(t),n.remove(i),n.remove(i.target)}}}const fS={forest:{ground:3362858,ridge:7308370,roughness:.96,reliefScale:1.4,ridgeHeight:14},alpine:{ground:5333099,ridge:15002865,roughness:.9,reliefScale:1.8,ridgeHeight:22},coastal:{ground:10129258,ridge:13485732,roughness:1,reliefScale:.7,ridgeHeight:9},valley:{ground:5008186,ridge:9415267,roughness:.97,reliefScale:.9,ridgeHeight:11},canyon:{ground:9067068,ridge:13668448,roughness:1,reliefScale:1.6,ridgeHeight:20},desert:{ground:13215850,ridge:15126422,roughness:1,reliefScale:.8,ridgeHeight:8},tundra:{ground:9412776,ridge:15265522,roughness:.92,reliefScale:1.2,ridgeHeight:15}},go={maxTriangles:16e3,maxDrawCalls:4},pS=240,fu=.04;function is(n,e,t){let i=t>>>0^Math.imul(n|0,668265261)^Math.imul(e|0,374761393);return i=Math.imul(i^i>>>15,2246822507),i=Math.imul(i^i>>>13,3266489909),i^=i>>>16,(i>>>0)/4294967296}function xo(n){return n*n*(3-2*n)}function mS(n,e,t){const i=Math.floor(n),r=Math.floor(e),s=xo(n-i),a=xo(e-r),o=is(i,r,t),l=is(i+1,r,t),c=is(i,r+1,t),d=is(i+1,r+1,t),f=o+(l-o)*s,u=c+(d-c)*s;return f+(u-f)*a}function gS(n,e,t,i=4){let r=0,s=.5,a=1,o=0;for(let l=0;l<i;l+=1)r+=mS(n*a,e*a,t+l*1013)*s,o+=s,s*=.5,a*=2;return o>0?r/o:0}function Zo(n,e,t){return Number.isFinite(n)?n<e?e:n>t?t:n:e}function bl(n,e,t,i,r){const s=t.sampleAtT(i),a=n.road.width/2,o=Math.max(n.terrain.corridorWidth,.001),l=Math.max(0,Math.abs(r)-a),c=Zo(l/o,0,1),d=xo(c),f=e.ridgeHeight*d,u=n.terrain.relief*e.reliefScale,p=gS(s.position.x*.015+r*.03,s.position.z*.015,n.terrain.seed),g=u*d*(.35+.65*p);return s.position.y-fu+f+g}function xS(n){const e=Math.max(1,Math.ceil((n.count-1)/(pS-1)));return{sections:Math.max(2,Math.floor((n.count-1)/e)+1),stride:e}}function pu(n,e){const{sections:t}=xS(e);return{sections:t,columns:Zo(Math.round(n.terrain.resolution),5,64)}}function mu(n,e){const{sections:t,columns:i}=pu(n,e);return{vertices:t*i,triangles:(t-1)*(i-1)*2,drawCalls:1,corridorWidth:n.terrain.corridorWidth*2}}function _S(n,e){const t=fS[n.biome],{sections:i,columns:r}=pu(n,e),s=n.terrain.corridorWidth,a=i*r,o=new Float32Array(a*3),l=new Float32Array(a*3),c=new Fe(t.ground),d=new Fe(t.ridge),f=new Fe,u=t.ridgeHeight+n.terrain.relief*t.reliefScale;for(let h=0;h<i;h+=1){const v=i===1?0:h/(i-1),E=e.sampleAtT(v);for(let S=0;S<r;S+=1){const A=r===1?.5:S/(r-1),y=-s+2*s*A,m=bl(n,t,e,v,y),M=(h*r+S)*3;o[M]=E.position.x+E.normal.x*y,o[M+1]=m,o[M+2]=E.position.z+E.normal.z*y;const R=Zo((m-(E.position.y-fu))/Math.max(u,.001),0,1);f.copy(c).lerp(d,R),l[M]=f.r,l[M+1]=f.g,l[M+2]=f.b}}const p=[];for(let h=0;h<i-1;h+=1)for(let v=0;v<r-1;v+=1){const E=h*r+v,S=E+1,A=E+r,y=A+1;p.push(E,A,S),p.push(S,A,y)}const g=new Zt;g.setAttribute("position",new Vt(o,3)),g.setAttribute("color",new Vt(l,3)),g.setIndex(p),g.computeVertexNormals(),g.computeBoundingSphere();const _=new dn({vertexColors:!0,roughness:t.roughness,metalness:0}),x=new Mt(g,_);return x.name="terrain",x.receiveShadow=!0,{mesh:x,stats:mu(n,e),appearance:t,surface:n.terrain.surface,sampleHeight:(h,v)=>bl(n,t,e,h,v)}}function rs(n){n.computeBoundingBox();const e=n.boundingBox,t=e.max.y-e.min.y||1;return n.translate(0,-e.min.y,0),n.scale(1,1/t,1),n.computeBoundingBox(),n}const vS={conifer:()=>rs(new Vo(1,1,7,1)),broadleaf:()=>rs(new Xo(.5,0)),shrub:()=>rs(new $o(.5,0).scale(1,.8,1)),rock:()=>rs(new Wo(.5,0).scale(1,.45,1))},El={forest:{band:.9,species:[{kind:"conifer",color:3104058,height:8,radius:2.2,per100m:46,roughness:.9},{kind:"broadleaf",color:4881478,height:6,radius:2.6,per100m:34,roughness:.85},{kind:"shrub",color:7311167,height:1.2,radius:1.1,per100m:70,roughness:.95}]},alpine:{band:.75,species:[{kind:"conifer",color:2838332,height:10,radius:2,per100m:36,roughness:.9},{kind:"rock",color:9277332,height:1.8,radius:2.4,per100m:26,roughness:.8}]},coastal:{band:.85,species:[{kind:"broadleaf",color:5999182,height:5,radius:2.8,per100m:30,roughness:.85},{kind:"shrub",color:8362578,height:1,radius:1.2,per100m:58,roughness:.95}]},valley:{band:.92,species:[{kind:"broadleaf",color:5406531,height:7,radius:3,per100m:38,roughness:.85},{kind:"shrub",color:7639626,height:1.3,radius:1.2,per100m:66,roughness:.95}]},canyon:{band:.8,species:[{kind:"rock",color:10255196,height:2.6,radius:3,per100m:30,roughness:.82},{kind:"shrub",color:8025154,height:.9,radius:1,per100m:44,roughness:.95}]},desert:{band:.85,species:[{kind:"rock",color:11569758,height:2.2,radius:2.6,per100m:24,roughness:.8},{kind:"shrub",color:9145170,height:.8,radius:.9,per100m:34,roughness:.95}]},tundra:{band:.8,species:[{kind:"conifer",color:3363914,height:6,radius:1.8,per100m:22,roughness:.9},{kind:"rock",color:10133670,height:1.4,radius:2,per100m:30,roughness:.8}]}},SS={conifer:14,broadleaf:20,shrub:8,rock:36},Dn={maxInstancesPerSpecies:1200,maxInstances:3e3,maxDrawCalls:3,maxTriangles:go.maxTriangles};function gu(n){return El[n]??El.valley}function MS(n){let e=n>>>0;return()=>{e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}function yS(n,e,t){const i=n.per100m/100*e*t;return Math.max(1,Math.min(Dn.maxInstancesPerSpecies,Math.round(i)))}function xu(n){return Math.max(0,Math.min(2,n))}function _u(n,e,t){const i=[];let r=Dn.maxInstances;for(const s of n.species){const a=Math.min(yS(s,e,t),r);r-=a,i.push(a)}return{capacities:i,triangles:n.species.map(s=>SS[s.kind]??0)}}function vu(n,e){let t=0,i=0,r=0;return n.species.forEach((s,a)=>{const o=e.capacities[a];t+=o,i+=o*(e.triangles[a]??0),o>0&&(r+=1)}),{instances:t,triangles:i,drawCalls:r,species:n.species.length}}function bS(n,e){const t=gu(n.biome),i=Math.max(e.length,1);return vu(t,_u(t,i,xu(n.foliage.density)))}function ES(n,e,t){const i=gu(n.biome),r=xu(n.foliage.density),s=Math.max(e.length,1),a=n.road.width/2,o=Math.max(n.terrain.corridorWidth,n.road.width+4),l=a+Math.max(1.5,n.road.width*.35),c=Math.max(l,l+(o-l)*i.band),d=new Un;d.name="foliage";const f=MS((n.foliage.seed^2654435769)>>>0),u=_u(i,s,r),p=u.capacities;return i.species.forEach((g,_)=>{const x=vS[g.kind](),h=p[_],v=new dn({color:g.color,roughness:g.roughness,metalness:0,flatShading:!0}),E=new ff(x,v,h);E.name=`foliage:${g.kind}:${_}`,E.count=h,E.castShadow=g.kind!=="shrub"&&g.kind!=="rock",E.receiveShadow=!1,E.frustumCulled=!1;const S=new lt,A=new k,y=new pi,m=new k,M=new k(0,1,0);for(let R=0;R<h;R+=1){const T=h===1?f():(R+f())/h,L=e.sampleAtT(Math.min(.999999,T)),I=(f()<.5?-1:1)*(l+f()*(c-l)),D=t.sampleHeight(Math.min(.999999,T),I),O=g.height*(.75+f()*.5),W=g.radius*(.8+f()*.4);A.set(L.position.x+L.normal.x*I,D,L.position.z+L.normal.z*I),y.setFromAxisAngle(M,f()*Math.PI*2),m.set(W,O,W),S.compose(A,y,m),E.setMatrixAt(R,S)}E.instanceMatrix.needsUpdate=!0,d.add(E)}),{group:d,stats:vu(i,u),capacities:p}}const Li={maxTriangles:go.maxTriangles,maxDrawCalls:go.maxDrawCalls};function wS(n,e,t="midday"){const i=bS(n,e),r=mu(n,e),s={triangles:r.triangles+i.triangles,drawCalls:r.drawCalls+i.drawCalls},a=[];return i.instances>Dn.maxInstances&&a.push(`foliage instances ${i.instances} > ${Dn.maxInstances}`),i.drawCalls>Dn.maxDrawCalls&&a.push(`foliage draw calls ${i.drawCalls} > ${Dn.maxDrawCalls}`),i.triangles>Dn.maxTriangles&&a.push(`foliage triangles ${i.triangles} > ${Dn.maxTriangles}`),s.triangles>Li.maxTriangles&&a.push(`nature triangles ${s.triangles} > ${Li.maxTriangles} (foliage ${i.triangles} + terrain ${r.triangles})`),s.drawCalls>Li.maxDrawCalls&&a.push(`nature draw calls ${s.drawCalls} > ${Li.maxDrawCalls}`),{ok:a.length===0,stageId:n.id,timeOfDay:t,foliage:i,terrain:r,combined:s,limits:{maxTriangles:Li.maxTriangles,maxDrawCalls:Li.maxDrawCalls,foliageMaxTriangles:Dn.maxTriangles},violations:a}}const TS=4;function AS(n,e,t){return Number.isFinite(n)?n<e?e:n>t?t:n:e}function Su(n,e,t=TS){const i=n.road.width/2+Math.max(0,t),r=Math.max(e.count-1,1);function s(o,l){let c=0,d=1/0;for(let _=0;_<e.count;_+=1){const x=e.positionAt(_),h=o-x.x,v=l-x.z,E=h*h+v*v;E<d&&(d=E,c=_)}const f=c/r,u=e.sampleAtT(f),p=(o-u.position.x)*u.normal.x+(l-u.position.z)*u.normal.z,g=Math.atan2(u.tangent.x,u.tangent.z);return{t:f,lateral:p,position:u.position,normal:u.normal,heading:g}}function a(o,l,c){const d=s(o,l),f=d.lateral;if(Math.abs(f)<=i+1e-9)return{contained:!1,lateral:f,limit:i,impact:1,position:{x:o,y:d.position.y,z:l},t:d.t};const u=f>=0?1:-1,p=Math.abs(f)-i,g=AS(1-p/Math.max(i,1),.25,.9);return{contained:!0,lateral:f,limit:i,impact:g,position:{x:d.position.x+d.normal.x*u*i,y:d.position.y,z:d.position.z+d.normal.z*u*i},t:d.t}}return{halfWidth:i,shoulder:Math.max(0,t),project:s,resolve:a,apply(o){const l=o.getState(),c=a(l.x,l.z,l.yaw);return c.contained&&o.setState({x:c.position.x,z:c.position.z,vLat:0,vLong:l.vLong*c.impact}),c}}}function RS(n,e=1){if(n.length===0)return"";const t=n.map(a=>({x:a.x*e,y:a.y*e})),[i,...r]=t,s=r.map(a=>`L ${a.x.toFixed(4)} ${a.y.toFixed(4)}`);return`M ${i.x.toFixed(4)} ${i.y.toFixed(4)} ${s.join(" ")}`.trim()}function CS(n,e){const t=n.path==="auto"?g_(e):du(n.path);return{points:t,d:RS(t)}}const LS=3718648,PS=15911244,DS=16317180;function xs(n,e,t,i){const r=new Mt(new bn(n,e,t),new dn({color:i,roughness:.6,metalness:.05}));return r.castShadow=!0,r.receiveShadow=!0,r}function wl(n,e,t){const i=new Un,r=Math.max(.18,n*.03),s=xs(r,e,r,t);s.position.set(-n/2,e/2,0);const a=xs(r,e,r,t);a.position.set(n/2,e/2,0);const o=xs(n+r,r,r,t);return o.position.set(0,e,0),i.add(s,a,o),i}function Mu(n){return Math.atan2(n.x,n.z)}function Tl(n,e,t,i,r){const s=e.sampleAtT(t.t);return{id:t.id,name:t.name,index:i,kind:r,t:t.t,position:s.position,heading:Mu(s.tangent),width:t.width,height:t.height,surface:rS(n,t.t)}}function _o(n){const e=mi(n.spline,n.road.sampleStep),t=wS(n,e,"midday");if(!t.ok)throw new Error(`stage ${n.id} exceeds the nature budget: ${t.violations.join("; ")}`);const i=iS(n,e),r=oS(e,n.road,i),s=new Un;s.name=`stage:${n.id}`;const a=_S(n,e);s.add(a.mesh);const o=new Mt(r.geometry,new dn({vertexColors:!0,roughness:.95,metalness:0}));o.name="road",o.receiveShadow=!0,s.add(o);const l=e.sampleAtT(0),c=xs(n.road.width,.05,.6,DS);c.name="start-line",c.position.set(l.position.x,l.position.y+.03,l.position.z),c.rotation.y=Mu(l.tangent),s.add(c);const d=[];n.checkpoints.forEach((h,v)=>{const E=Tl(n,e,h,v,"checkpoint"),S=wl(h.width,h.height,LS);S.name=`gate:${h.id}`,S.position.set(E.position.x,E.position.y,E.position.z),S.rotation.y=E.heading,s.add(S),d.push(E)});const f=Tl(n,e,{id:"finish",name:"Finish",t:n.finish.t,width:n.finish.gate.width,height:n.finish.gate.height},d.length,"finish"),u=wl(n.finish.gate.width,n.finish.gate.height,PS);u.name="gate:finish",u.position.set(f.position.x,f.position.y,f.position.z),u.rotation.y=f.heading,s.add(u),d.push(f);const p=ES(n,e,a);s.add(p.group),s.updateMatrixWorld(!0);const g=new Jn().setFromObject(s),_=CS(n.minimap,e),x=Su(n,e);return{circuit:n,group:s,gates:d,surfaces:i,road:o,terrain:a,foliage:p,containment:x,bounds:g,minimap:_}}function vo(n){n.group.traverse(e=>{const t=e;t.geometry&&t.geometry.dispose();const i=t.material;if(Array.isArray(i))for(const r of i)r.dispose();else i&&i.dispose()}),n.group.clear()}function ir(n){return n.map(e=>({id:e.id,x:e.position.x,z:e.position.z,heading:e.heading,width:e.width}))}const IS=18,NS=20,US=3;function FS(n,e){const i=[...n.checkpoints].sort((r,s)=>r.t-s.t).map(r=>({checkpointId:r.id,time:Math.round(Math.max(0,Math.min(1,r.t))*e*1e3)/1e3}));return i.push({checkpointId:"finish",time:e}),i}function OS(n,e=500,t){const i=Math.max(NS,e/IS),r=t!==void 0?Math.max(1,Math.floor(t)):n.spline.closed?US:1,s=[...n.checkpoints].sort((a,o)=>a.t-o.t).map((a,o)=>({id:a.id,index:o,name:a.name}));return{id:n.id,name:n.name,checkpoints:s,finishId:"finish",countdownSeconds:3,penaltySeconds:5,maxPenalties:3,laps:r,opponents:[{name:"Vega",time:Math.round(i*.9*10)/10},{name:"Kovač",time:Math.round(i*1*10)/10},{name:"Rustad",time:Math.round(i*1.1*10)/10}],referenceSplits:FS(n,i)}}function Al(n,e){const t=e.spline.points,i=t[0],r=t[1]??t[0],s=new k(r.x-i.x,0,r.z-i.z);s.lengthSq()<1e-6&&s.set(0,0,1),s.normalize(),n.position.set(i.x-s.x*22,i.y+11,i.z-s.z*22),n.lookAt(i.x+s.x*12,i.y+1,i.z+s.z*12)}function BS(n,e,t={}){const i=new Go;i.background=new Fe(724499),i.fog=new Vi(724499,80,320);const r=new Yt(55,1,.1,3e3),s=hu(i,{shadowMapSize:1024}),a=n.list()[0].id;let o=_o(n.load(a));i.add(o.group),s.setWeather(o.circuit.weather),Al(r,o.circuit);let l=!1,c=null;function d(){c?.dispose(),c=t.player?t.player({scene:i,camera:r,world:o,circuit:o.circuit,spline:mi(o.circuit.spline,o.circuit.road.sampleStep),weather:()=>s.weather}):null}return d(),{scene:i,camera:r,get current(){return o.circuit},get world(){return o},get sky(){return s},get player(){return c},load(f){if(l)throw new Error("stage scene is disposed");const u=n.load(f);return u.id===o.circuit.id||(i.remove(o.group),vo(o),o=_o(u),i.add(o.group),s.setWeather(u.weather),Al(r,u),d()),u},update(f){c?.update(f)},interpolate(f){c?.interpolate(f)},resize(f,u){const p=f>0?f:1,g=u>0?u:1;r.aspect=p/g,r.updateProjectionMatrix()},dispose(){l||(l=!0,c?.dispose(),c=null,vo(o),s.dispose(),i.clear())}}}function zS(n){let e=0;for(const t of n)e+=t.delta;return e}function kS(n,e,t){const i=[{name:n,time:e,isPlayer:!0},...t.map(o=>({name:o.name,time:o.time,isPlayer:!1}))].sort((o,l)=>o.time-l.time),r=[];let s=Number.NEGATIVE_INFINITY,a=0;return i.forEach((o,l)=>{o.time!==s&&(a=l+1),s=o.time,r.push({...o,position:a})}),r}function GS(n){return n.find(e=>e.isPlayer)?.position??null}function HS(n,e){let t=1;for(const i of e)i.time<n&&(t+=1);return t}function So(n,e){if(!n)return null;const t=n.find(i=>i.checkpointId===e);return t?t.time:null}function yu(n,e){const t=So(e,n.checkpointId);return t===null?null:n.time-t}function bu(n){const e=Number.isFinite(n)&&n>0?n:0;return String(Math.round(e))}function VS(n){const e=Number.isFinite(n)?n:0,t=Math.round(e*1e3);if(t===0)return"0.000";const i=t>0?"+":"-",r=Math.abs(t),s=Math.floor(r/1e3),a=r%1e3;return`${i}${s}.${String(a).padStart(3,"0")}`}function sn(n){const e=Number.isFinite(n)&&n>0?n:0,t=Math.round(e*1e3),i=Math.floor(t/6e4),r=Math.floor(t%6e4/1e3),s=t%1e3;return`${i}:${String(r).padStart(2,"0")}.${String(s).padStart(3,"0")}`}const WS=1,_a=1e-9;function XS(n,e){return!Number.isFinite(n)||n<=0?0:Math.min(n,e)}function Rl(n){return Number.isFinite(n)?Math.min(1,Math.max(0,n)):0}class $S{maxDelta;playerName;_phase="stage_select";_stage=null;_countdownRemaining=0;_elapsed=0;_nextIndex=0;_splits=[];_lastSplitTime=0;_penaltySeconds=0;_missedCount=0;_result=null;_laps=1;_currentLap=1;_completedLaps=0;_lapStartTime=0;_lapTimes=[];constructor(e={}){if(this.maxDelta=e.maxDelta??WS,!(this.maxDelta>0))throw new Error("maxDelta must be > 0");this.playerName=e.playerName??"You"}get phase(){return this._phase}get stage(){return this._stage}get totalLaps(){return this._laps}get currentLap(){return this._currentLap}get completedLaps(){return this._completedLaps}get lapTimes(){return[...this._lapTimes]}get elapsed(){return this._elapsed}get inputEnabled(){return this._phase==="racing"}get countdownRemaining(){return this._phase==="countdown"?Math.max(0,Math.ceil(this._countdownRemaining-_a)):0}get nextCheckpoint(){return!this._stage||this._phase!=="racing"?null:this._stage.checkpoints[this._nextIndex]??null}get missedCount(){return this._missedCount}get penaltySeconds(){return this._penaltySeconds}get result(){return this._result}get lastSplit(){return this._splits[this._splits.length-1]??null}get _currentLapLastSplit(){for(let e=this._splits.length-1;e>=0;e-=1){const t=this._splits[e];if((t.lap??1)===this._currentLap)return t}return null}get progressRatio(){if(this._phase==="finished")return 1;if(!this._stage)return 0;const e=this._currentLapLastSplit;if(!e)return 0;const t=this._stage.referenceSplits,i=So(t,this._stage.finishId),r=So(t,e.checkpointId);if(i!==null&&r!==null&&i>0)return Rl(r/i);const s=this._stage.checkpoints.length+1;return Rl((e.index+1)/s)}get projectedPosition(){if(!this._stage||this._phase!=="racing"||!this._currentLapLastSplit)return null;const e=this.progressRatio;if(!(e>0))return null;const t=this._elapsed-this._lapStartTime,i=t/e,r=this._laps-this._currentLap+1,s=this._elapsed-t+r*i;return HS(s,this._stage.opponents)}startStage(e){this._phase==="countdown"||this._phase==="racing"||(this._stage=e,this._laps=Number.isFinite(e.laps)?Math.max(1,Math.floor(e.laps)):1,this._enterCountdown())}update(e){const t=XS(e,this.maxDelta);if(t!==0){if(this._phase==="countdown"){this._countdownRemaining-=t,this._countdownRemaining<=_a&&this._enterRacing();return}this._phase==="racing"&&(this._elapsed+=t)}}crossGate(e){if(this._phase!=="racing"||!this._stage)return;const t=this._stage;if(e===t.finishId){this._completedLaps+1<this._laps?this._completeLap():this._finishRun();return}const i=t.checkpoints.find(r=>r.id===e);i&&(i.index<this._nextIndex||(this._applyMissesUpTo(i.index),this._phase==="racing"&&(this._recordSplit(i.id,i.index),this._nextIndex=i.index+1)))}finish(){this._phase==="racing"&&this._finishRun()}restart(){if(!this._stage){this._phase="stage_select";return}this._enterCountdown()}quit(){this._stage=null,this._phase="stage_select",this._resetRunState()}_enterCountdown(){this._resetRunState(),this._phase="countdown",this._countdownRemaining=this._stage?.countdownSeconds??0,this._countdownRemaining<=_a&&this._enterRacing()}_enterRacing(){this._phase="racing",this._elapsed=0,this._lastSplitTime=0}_resetRunState(){this._countdownRemaining=0,this._elapsed=0,this._nextIndex=0,this._splits=[],this._lastSplitTime=0,this._penaltySeconds=0,this._missedCount=0,this._result=null,this._currentLap=1,this._completedLaps=0,this._lapStartTime=0,this._lapTimes=[]}_applyMissesUpTo(e){const t=this._stage;if(t){for(;this._nextIndex<e;)this._nextIndex+=1,this._missedCount+=1,this._penaltySeconds+=t.penaltySeconds;this._missedCount>t.maxPenalties&&(this._phase="invalidated",this._result=this._buildResult(!1))}}_recordSplit(e,t){this._splits.push({checkpointId:e,index:t,delta:this._elapsed-this._lastSplitTime,time:this._elapsed,lap:this._currentLap}),this._lastSplitTime=this._elapsed}_completeLap(){const e=this._stage;e&&(this._applyMissesUpTo(e.checkpoints.length),this._phase==="racing"&&(this._recordSplit(e.finishId,e.checkpoints.length),this._lapTimes.push(this._elapsed-this._lapStartTime),this._lapStartTime=this._elapsed,this._completedLaps+=1,this._currentLap+=1,this._nextIndex=0))}_finishRun(){const e=this._stage;e&&(this._applyMissesUpTo(e.checkpoints.length),this._phase==="racing"&&(this._recordSplit(e.finishId,e.checkpoints.length),this._lapTimes.push(this._elapsed-this._lapStartTime),this._completedLaps=this._laps,this._currentLap=this._laps,this._phase="finished",this._result=this._buildResult(!0)))}_buildResult(e){const t=zS(this._splits)+this._penaltySeconds;if(!e)return{valid:!1,totalTime:t,splits:[...this._splits],penaltySeconds:this._penaltySeconds,missedCount:this._missedCount,position:null,standings:[],laps:this._completedLaps,lapTimes:[...this._lapTimes]};const i=kS(this.playerName,t,this._stage?.opponents??[]);return{valid:!0,totalTime:t,splits:[...this._splits],penaltySeconds:this._penaltySeconds,missedCount:this._missedCount,position:GS(i),standings:i,laps:this._completedLaps,lapTimes:[...this._lapTimes]}}}class qS{stage;controller;listeners=new Set;lastPhase;constructor(e,t={}){this.stage=e,this.controller=new $S(t),this.lastPhase=this.controller.phase}get phase(){return this.controller.phase}get result(){return this.controller.result}subscribe(e){return this.listeners.add(e),e(this.controller),()=>{this.listeners.delete(e)}}start(){this.controller.startStage(this.stage),this.syncPhase(!0)}startWith(e){this.stage=e,this.controller.startStage(e),this.syncPhase(!0)}update(e){this.controller.update(e),this.syncPhase(!1)}crossGate(e){this.controller.crossGate(e),this.syncPhase(!1)}restart(){this.controller.restart(),this.syncPhase(!0)}quit(){this.controller.quit(),this.syncPhase(!0)}syncPhase(e){if(e||this.controller.phase!==this.lastPhase){this.lastPhase=this.controller.phase;for(const t of this.listeners)t(this.controller)}}}const Cl=5e-4;function YS(n,e){if(n.length===0)return null;if(!Number.isFinite(e))return{x:n[0].x,y:n[0].y};const t=Math.min(1,Math.max(0,e)),i=Math.round(t*(n.length-1)),r=n[i];return{x:r.x,y:r.y}}function KS(n){return n<-Cl?"ahead":n>Cl?"behind":"even"}function ZS(n){return n==="ahead"?"▼":n==="behind"?"▲":"="}function Ll(n){return n===null?"P–":`P${n}`}const JS=[45,85,125,165,205];function QS(n){if(!Number.isFinite(n)||n<1)return 0;let e=1;for(const t of JS)n>=t&&(e+=1);return e}function jS(n){return n<=0?"N":String(n)}function eM(n){return Number.isFinite(n)?n<0?0:n>1?1:n:0}function tM(n,e,t=[]){const i=n.phase,r=e?bu(e.speedKmh):"–",s=e?jS(QS(e.speedKmh)):"–",a=n.elapsed+n.penaltySeconds,o=sn(a),l=n.nextCheckpoint?.name??"to finish",c=e?.progressRatio??n.progressRatio,d=YS(t,c),f=Number.isFinite(c)?eM(c):null,u=f===null?"—":`${Math.round(f*100)}%`,p=n.lastSplit,g=p?yu(p,n.stage?.referenceSplits):null,_=g===null?null:(()=>{const A=KS(g);return{text:VS(g),direction:A,glyph:ZS(A)}})(),x=n.result,h=(i==="finished"||i==="invalidated")&&x?.valid===!0,v=i==="racing"?n.projectedPosition:h?x.position:null,E=i==="finished"||i==="invalidated"?h?Ll(x.position):"P–":Ll(v);return{phase:i,speedText:r,gearText:s,progressText:u,progressFraction:f,timeText:o,positionText:E,nextText:l,split:_,progress:i==="racing"?d:null,srSummary:nM(i,e,o,E,l,_,h,x?.totalTime),srKey:iM(i,n,e,E,h)}}function nM(n,e,t,i,r,s,a,o){if(n==="stage_select")return"Stage select. Choose a stage and press Start.";if(n==="countdown")return"Countdown. Get ready.";if(n==="finished"||n==="invalidated")return a?`Finished. Position ${i.replace("P","")}, total time ${sn(o??0)}.`:"Run invalidated. Too many checkpoints missed.";const l=e?`Speed ${bu(e.speedKmh)} kilometres per hour.`:"Speed unknown.",c=[`Racing. Time ${t}.`,`Position ${i==="P–"?"unknown":i.replace("P","")}.`,l,`Next gate ${r}.`];return s&&c.push(s.direction==="ahead"?`Ahead of pace by ${s.text.replace("-","")} seconds.`:s.direction==="behind"?`Behind pace by ${s.text.replace("+","")} seconds.`:"On pace."),c.join(" ")}function iM(n,e,t,i,r){if(n==="finished"||n==="invalidated")return`${n}|${r?e.result?.position??"":"invalid"}`;const s=e.lastSplit?.index??-1,a=Math.floor((e.elapsed+e.penaltySeconds)/5),o=t&&Number.isFinite(t.speedKmh)?t.speedKmh:-1,l=Math.round(o/20);return`${n}|${s}|${i}|${a}|${l}`}function rM(n,e=3){if(!n||!n.hasNotes)return{visible:!1,nextCall:"",nextDistance:"",following:[],hasNext:!1,srText:""};const t=n.next,i=n.upcoming.slice(1,1+Math.max(0,e)).map(s=>s.call);if(!t)return{visible:!0,nextCall:"Clear",nextDistance:"",following:i,hasNext:!1,srText:"No notes ahead."};const r=Math.max(0,Math.round(n.nextDistance??0));return{visible:!0,nextCall:t.call,nextDistance:`${r} m`,following:i,hasNext:!0,srText:`Next note ${t.call} in ${r} metres.`}}const Pl="apex-shell-tokens",sM=`:root {
  /* --- Type ------------------------------------------------------------ */
  --apex-font-display: "Arial Narrow", "Roboto Condensed", "Helvetica Neue Condensed",
    "Segoe UI", system-ui, sans-serif;
  --apex-font-ui: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --apex-font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;

  --fs-2xs: 0.6875rem;
  --fs-xs: 0.8125rem;
  --fs-sm: 0.9375rem;
  --fs-base: 1rem;
  --fs-lg: 1.25rem;
  --fs-xl: 1.5rem;
  --fs-2xl: 2rem;
  --fs-3xl: 2.75rem;
  --fs-4xl: clamp(2.5rem, 6vw, 4.5rem);

  /* --- Spacing --------------------------------------------------------- */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;
  --space-7: 48px;
  --space-8: 64px;

  /* --- Radii ----------------------------------------------------------- */
  --radius-xs: 4px;
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 20px;
  --radius-pill: 999px;

  /* --- Elevation ------------------------------------------------------- */
  --shadow-1: 0 2px 10px rgba(0, 0, 0, 0.45);
  --shadow-2: 0 16px 48px rgba(0, 0, 0, 0.55);
  --glow-accent: 0 0 0 1px rgba(127, 208, 255, 0.28), 0 0 24px rgba(127, 208, 255, 0.18);

  /* --- Motion ---------------------------------------------------------- */
  --dur-fast: 120ms;
  --dur: 180ms;
  --dur-slow: 320ms;
  --ease-out: cubic-bezier(0.2, 0.7, 0.2, 1);
  --ease-swift: cubic-bezier(0.16, 1, 0.3, 1);

  /* --- Surfaces / art direction --------------------------------------- */
  --apex-asphalt-900: #070a0f;
  --apex-asphalt-800: #0c1016;
  --apex-asphalt-700: #121822;
  --apex-asphalt-600: #1a222e;
  --apex-scrim: rgba(4, 7, 12, 0.55);
  --apex-glass: rgba(8, 12, 19, 0.72);
  --apex-glass-strong: rgba(6, 10, 16, 0.92);
  --apex-hairline: rgba(150, 196, 255, 0.18);
  --apex-hairline-strong: rgba(150, 196, 255, 0.34);
  --apex-amber: #ffb347;
  --apex-grad-vignette: radial-gradient(120% 90% at 50% 6%, rgba(4, 7, 12, 0) 38%, rgba(4, 7, 12, 0.72) 100%);
  --apex-grad-stripe: repeating-linear-gradient(
    115deg,
    var(--apex-amber) 0 14px,
    rgba(26, 18, 6, 0.9) 14px 28px
  );
  --apex-grad-amber: linear-gradient(180deg, #ffd08a, var(--apex-amber));

  /* --- Layout ---------------------------------------------------------- */
  --gutter: clamp(12px, 2.5vw, 40px);
  --maxw-shell: 1280px;
  --safe-t: env(safe-area-inset-top, 0px);
  --safe-r: env(safe-area-inset-right, 0px);
  --safe-b: env(safe-area-inset-bottom, 0px);
  --safe-l: env(safe-area-inset-left, 0px);

  /* --- Focus ----------------------------------------------------------- */
  --focus-width: 3px;
  --focus-offset: 2px;
  --focus-color: var(--apex-good, #6ee7a0);
}

/* The shell root sets the type baseline and honours the scalable-text knob.
   Overlays add \`.apex-shell\` so one multiplier scales every role. */
.apex-shell {
  font-family: var(--apex-font-ui);
  font-size: calc(1rem * var(--apex-text-scale, 1));
  color: var(--apex-fg, #eaf2ff);
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

/* Reduced motion collapses every duration to zero, matching the OS rule and the
   in-app Reduce-motion setting (#APEX-12). One place, every overlay. */
html[data-motion="reduced"] {
  --dur-fast: 0ms;
  --dur: 0ms;
  --dur-slow: 0ms;
}
@media (prefers-reduced-motion: reduce) {
  :root {
    --dur-fast: 0ms;
    --dur: 0ms;
    --dur-slow: 0ms;
  }
  .apex-shell *,
  .apex-shell {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }
}

/* Shared focus treatment. */
.apex-shell :focus-visible {
  outline: var(--focus-width) solid var(--focus-color);
  outline-offset: var(--focus-offset);
}

/* Shared visually-hidden utility (screen-reader only). */
.apex-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

/* --- Shared shell components (one button language across every screen) ---- */
.apex-btn {
  font-family: var(--apex-font-ui);
  font-size: var(--fs-base);
  font-weight: 700;
  letter-spacing: 0.02em;
  line-height: 1.1;
  color: #06121f;
  background: var(--apex-accent, #7fd0ff);
  border: 1px solid transparent;
  border-radius: var(--radius-pill);
  padding: 12px 26px;
  min-height: 44px;
  cursor: pointer;
  transition: transform var(--dur-fast) var(--ease-out),
    box-shadow var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out);
}
.apex-btn:hover {
  box-shadow: var(--glow-accent);
}
.apex-btn:active {
  transform: translateY(1px);
}
.apex-btn.secondary,
.apex-btn--secondary {
  color: #cfe4ff;
  background: rgba(8, 12, 19, 0.6);
  border-color: var(--apex-hairline-strong);
}
.apex-btn--ghost {
  color: var(--apex-muted, #a9bdd6);
  background: transparent;
  border-color: transparent;
}
.apex-btn--ghost:hover {
  color: var(--apex-fg, #eaf2ff);
  box-shadow: none;
}
.apex-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.apex-btn:disabled:hover {
  box-shadow: none;
}
`;function qi(n){const e=n??(typeof document<"u"?document:void 0);if(!e||!e.head||e.getElementById(Pl))return;const t=e.createElement("style");t.id=Pl,t.textContent=sM,e.head.append(t)}const aM=`
.apex-hud, .apex-hud * { box-sizing: border-box; }
.apex-hud {
  --apex-bg: var(--apex-glass);
  --apex-border: var(--apex-hairline);
  --apex-gap: clamp(8px, 1.4vw, 18px);
  --apex-radius: clamp(8px, 1vw, 14px);
  --apex-safe: clamp(8px, 1.6vw, 28px);
  --apex-font: var(--apex-font-mono);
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
  backdrop-filter: blur(5px); box-shadow: var(--shadow-1);
  animation: apex-hud-fade var(--dur) var(--ease-out) both;
}
@keyframes apex-hud-fade { from { opacity: 0; } to { opacity: 1; } }
.apex-select { left: 50%; top: 42%; transform: translate(-50%,-50%); text-align: center; width: min(86vw, 360px); }
.apex-title { font-size: 1.6em; letter-spacing: .12em; margin: 0 0 4px; }
.apex-sub { color: var(--apex-muted); margin: 0 0 16px; }
.apex-hud .apex-btn { pointer-events: auto; margin: 4px; }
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

/* --- #APEX-64 identity --------------------------------------------------- */
/* Telemetry panel carries a warm headlight tick so the cluster reads as a rig. */
.apex-live { border-left: 3px solid transparent; padding-left: clamp(10px, 1.2vw, 20px); }
.apex-live::before {
  content: ""; position: absolute; left: -1px; top: 12%; bottom: 12%; width: 3px;
  border-radius: 2px; background: var(--apex-grad-amber);
}
/* Route progress: a thin amber bar under the timing block. */
.apex-progress {
  margin-top: var(--space-2, 8px); height: 5px; border-radius: var(--radius-pill, 999px);
  background: rgba(150, 196, 255, .16); overflow: hidden;
}
.apex-progress__fill {
  height: 100%; width: 0%; background: var(--apex-grad-amber);
  transition: width var(--dur) linear;
}
.apex-progress__label {
  display: flex; justify-content: space-between; gap: 12px; margin-top: 3px;
  color: var(--apex-muted); font-size: .6em; letter-spacing: .16em; text-transform: uppercase;
}
.apex-progress__label .apex-pct { color: var(--apex-fg); }
/* Speed + gear cluster (bottom-right). */
.apex-speed__row { display: flex; align-items: flex-end; justify-content: flex-end; gap: clamp(8px, 1vw, 18px); }
.apex-gear { text-align: center; }
.apex-gear .apex-gear__value {
  font-size: calc(clamp(20px, 2vw, 52px) * var(--apex-text-scale, 1));
  font-weight: 800; line-height: 1; color: var(--apex-amber);
}
.apex-gear .apex-gear__unit { color: var(--apex-muted); font-size: .5em; letter-spacing: .18em; text-transform: uppercase; }

/* Results: smoked-glass instrument readout with per-gate sparkline bars. */
.apex-results { background: var(--apex-glass-strong); width: min(92vw, 560px); }
.apex-results h2 {
  font-family: var(--apex-font-display); text-transform: uppercase;
  letter-spacing: .1em; font-size: 1.7em; font-weight: 800;
}
.apex-splitbar { display: inline-block; height: 6px; min-width: 2px; max-width: 96px; border-radius: 3px; background: var(--apex-muted); vertical-align: middle; }
.apex-splitbar.ahead { background: var(--apex-good); }
.apex-splitbar.behind { background: var(--apex-bad); }

/* Countdown: a bold amber-on-glass launch cue. */
.apex-countdown { border-color: var(--apex-hairline-strong); box-shadow: var(--glow-accent); }
.apex-countdown .apex-go { color: var(--apex-good); }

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
`;function Ee(n,e,t){const i=document.createElement(n);return e&&(i.className=e),t!==void 0&&(i.textContent=t),i}const oM="http://www.w3.org/2000/svg";function va(n,e){const t=document.createElementNS(oM,n);return e&&t.setAttribute("class",e),t}class cM{handlers;root;selectPanel;countdownPanel;livePanel;minimapPanel;speedPanel;pacePanel;paceCallNode;paceDistanceNode;paceFollowingNode;paceVoiceButton;paceSrNode;resultsPanel;timeNode;livePosNode;nextNode;splitNode;speedNode;gearNode;progressFill;progressPct;mapPath;mapDot;countdownNode;srNode;resultsBody;posNode;keyListener;minimap=null;telemetry=null;paceSource=null;voiceAvailable=!1;voiceEnabled=!1;voiceToggle=null;lastPaceSr="";lastSrKey="";lastSplitIndex=-1;stageSelectEnabled=!0;keyboardEnabled=!0;constructor(e){this.handlers=e,qi(document);const t=Ee("style");t.textContent=aM,this.root=Ee("div","apex-hud apex-shell"),this.root.setAttribute("data-testid","apex-hud"),this.selectPanel=Ee("div","apex-panel apex-select");const i=Ee("h1","apex-title","APEX RALLY"),r=Ee("p","apex-sub","Stage select"),s=Ee("button","apex-btn","Start stage");s.addEventListener("click",()=>this.handlers.onStart()),this.selectPanel.append(i,r,s),this.countdownPanel=Ee("div","apex-panel apex-countdown"),this.countdownNode=Ee("div",void 0,"3"),this.countdownPanel.append(this.countdownNode),this.livePanel=Ee("div","apex-panel apex-live"),this.timeNode=Ee("div","apex-time","0:00.000"),this.livePosNode=Ee("div","apex-row apex-pos","P–"),this.nextNode=Ee("div","apex-row",""),this.splitNode=Ee("span","apex-split apex-hide","");const a=Ee("div","apex-progress");a.setAttribute("aria-hidden","true"),this.progressFill=Ee("div","apex-progress__fill"),a.append(this.progressFill);const o=Ee("div","apex-progress__label");o.append(Ee("span",void 0,"Route")),this.progressPct=Ee("span","apex-pct","0%"),o.append(this.progressPct),this.livePanel.append(this.timeNode,this.livePosNode,this.nextNode,this.splitNode,a,o),this.minimapPanel=Ee("div","apex-panel apex-minimap");const l=va("svg");l.setAttribute("viewBox","0 0 1 1"),l.setAttribute("preserveAspectRatio","xMidYMid meet"),l.setAttribute("aria-hidden","true"),l.setAttribute("focusable","false"),this.mapPath=va("path","apex-map-path"),this.mapDot=va("circle","apex-map-dot"),this.mapDot.setAttribute("r","0.045"),l.append(this.mapPath,this.mapDot),this.minimapPanel.append(l),this.speedPanel=Ee("div","apex-panel apex-speed");const c=Ee("div","apex-speed__row"),d=Ee("div");this.speedNode=Ee("span","apex-speed-value","0");const f=Ee("div","apex-speed-unit","km/h");d.append(this.speedNode,f);const u=Ee("div","apex-gear");this.gearNode=Ee("div","apex-gear__value","N");const p=Ee("div","apex-gear__unit","Gear");u.append(this.gearNode,p),c.append(d,u),this.speedPanel.append(c),this.pacePanel=Ee("div","apex-panel apex-notes apex-hide");const g=Ee("div","apex-notes-caption","Pace notes");this.paceCallNode=Ee("div","apex-notes-call",""),this.paceDistanceNode=Ee("div","apex-notes-distance",""),this.paceFollowingNode=Ee("div","apex-notes-following",""),this.paceVoiceButton=Ee("button","apex-notes-voice","Voice: off"),this.paceVoiceButton.setAttribute("type","button"),this.paceVoiceButton.setAttribute("aria-pressed","false"),this.paceVoiceButton.addEventListener("click",()=>this.toggleVoice()),this.pacePanel.append(g,this.paceCallNode,this.paceDistanceNode,this.paceFollowingNode,this.paceVoiceButton),this.resultsPanel=Ee("div","apex-panel apex-results");const _=Ee("h2",void 0,"Stage result");this.posNode=Ee("p","apex-pos","");const x=Ee("table","apex-table"),h=Ee("thead"),v=Ee("tr");v.append(Ee("th",void 0,"Gate"),Ee("th",void 0,"Split"),Ee("th",void 0,"Time")),h.append(v),this.resultsBody=Ee("tbody"),x.append(h,this.resultsBody);const E=Ee("button","apex-btn","Restart");E.addEventListener("click",()=>this.handlers.onRestart());const S=Ee("button","apex-btn","Next stage");S.addEventListener("click",()=>this.handlers.onNextStage());const A=Ee("button","apex-btn secondary","Quit to stage select");A.addEventListener("click",()=>this.handlers.onQuit());const y=Ee("div","apex-help","keys: W/A/S/D or arrows drive · R restart · Q quit · V voice");this.resultsPanel.append(_,this.posNode,x,E,S,A,y),this.srNode=Ee("div","apex-sr"),this.srNode.setAttribute("role","status"),this.srNode.setAttribute("aria-live","polite"),this.srNode.setAttribute("aria-atomic","true"),this.paceSrNode=Ee("div","apex-sr"),this.paceSrNode.setAttribute("role","status"),this.paceSrNode.setAttribute("aria-live","polite"),this.paceSrNode.setAttribute("aria-atomic","true"),this.root.append(t,this.selectPanel,this.countdownPanel,this.livePanel,this.minimapPanel,this.speedPanel,this.pacePanel,this.resultsPanel,this.srNode,this.paceSrNode),this.keyListener=m=>this.onKey(m)}mount(e){e.append(this.root),document.addEventListener("keydown",this.keyListener)}dispose(){document.removeEventListener("keydown",this.keyListener),this.root.remove()}setTelemetry(e){this.telemetry=e}setStageSelectEnabled(e){this.stageSelectEnabled=e}setKeyboardEnabled(e){this.keyboardEnabled=e}setMinimap(e){this.minimap=e;const t=e!==null&&e.points.length>0;this.minimapPanel.classList.toggle("apex-hide",!t),t&&this.mapPath.setAttribute("d",e.d)}setPaceNotes(e){this.paceSource=e,e===null&&(this.pacePanel.classList.add("apex-hide"),this.paceSrNode.textContent="",this.lastPaceSr="")}setVoice(e){this.voiceAvailable=e?.available??!1,this.voiceEnabled=e?.enabled??!1,this.voiceToggle=e?.onToggle??null,this.paceVoiceButton.classList.toggle("apex-hide",!this.voiceAvailable),this.syncVoiceButton()}syncVoiceButton(){this.paceVoiceButton.textContent=this.voiceEnabled?"Voice: on":"Voice: off",this.paceVoiceButton.setAttribute("aria-pressed",this.voiceEnabled?"true":"false")}toggleVoice(){this.voiceAvailable&&(this.voiceEnabled=!this.voiceEnabled,this.syncVoiceButton(),this.voiceToggle?.(this.voiceEnabled))}render(e){const t=e.phase;this.root.dataset.phase=t,this.toggle(this.selectPanel,t==="stage_select"&&this.stageSelectEnabled),this.toggle(this.countdownPanel,t==="countdown"),this.toggle(this.livePanel,t==="racing"),this.toggle(this.minimapPanel,t==="racing"&&this.minimap!==null),this.toggle(this.speedPanel,t==="racing"),this.toggle(this.pacePanel,!1),this.toggle(this.resultsPanel,t==="finished"||t==="invalidated");const i=tM(e,this.telemetry?this.telemetry():null,this.minimap?.points??[]);if(t==="countdown"){const r=e.countdownRemaining;this.countdownNode.textContent=r>0?String(r):"GO",this.countdownNode.classList.toggle("apex-go",r<=0)}if(t==="racing"){this.timeNode.textContent=i.timeText,this.livePosNode.textContent=i.positionText,this.nextNode.textContent=`next: ${i.nextText}`,e.missedCount>0&&this.nextNode.append(Ee("span","apex-bad",` · +${sn(e.penaltySeconds)} (${e.missedCount} missed)`)),this.speedNode.textContent=i.speedText,this.gearNode.textContent=i.gearText;const r=i.progressFraction===null?0:Math.round(i.progressFraction*100);this.progressFill.style.width=`${r}%`,this.progressPct.textContent=i.progressText;const s=this.paceSource?this.paceSource():null,a=rM(s);this.toggle(this.pacePanel,a.visible),a.visible&&(this.paceCallNode.textContent=a.nextCall,this.paceDistanceNode.textContent=a.nextDistance,this.paceFollowingNode.textContent=a.following.length?`then ${a.following.join(" · ")}`:"",a.srText!==this.lastPaceSr&&(this.lastPaceSr=a.srText,this.paceSrNode.textContent=a.srText));const o=e.lastSplit?.index??-1;i.split?(this.splitNode.textContent=`${i.split.glyph} ${i.split.text}`,this.splitNode.className=`apex-split ${i.split.direction}`,this.splitNode.setAttribute("aria-label",i.split.direction==="ahead"?`Ahead of pace by ${i.split.text.replace("-","")} seconds`:i.split.direction==="behind"?`Behind pace by ${i.split.text.replace("+","")} seconds`:"On pace"),o!==this.lastSplitIndex&&this.splitNode.offsetWidth):(this.splitNode.className="apex-split apex-hide",this.splitNode.textContent="",this.splitNode.removeAttribute("aria-label")),this.lastSplitIndex=o,i.progress&&(this.mapDot.setAttribute("cx",String(i.progress.x)),this.mapDot.setAttribute("cy",String(i.progress.y))),this.mapDot.classList.toggle("apex-hide",i.progress===null)}(t==="finished"||t==="invalidated")&&e.result&&this.renderResults(e),i.srKey!==this.lastSrKey&&(this.lastSrKey=i.srKey,this.srNode.textContent=i.srSummary)}renderResults(e){const t=e.result,i=e.stage?.finishId??"finish";this.resultsBody.replaceChildren();for(const s of t.splits){const a=Ee("tr"),o=s.checkpointId===i?"Finish":s.checkpointId,l=Ee("td"),c=yu(s,e.stage?.referenceSplits);if(c!==null){const d=Ee("span",`apex-splitbar ${c<0?"ahead":c>0?"behind":""}`),f=Math.min(96,Math.max(2,Math.round(Math.abs(c)*12)));d.style.width=`${f}px`,d.setAttribute("aria-hidden","true"),l.append(d,document.createTextNode(" "+sn(s.delta)))}else l.textContent=sn(s.delta);a.append(Ee("td",void 0,o),l,Ee("td",void 0,sn(s.time))),this.resultsBody.append(a)}if(t.penaltySeconds>0){const s=Ee("tr","apex-bad");s.append(Ee("td",void 0,`Penalties (${t.missedCount})`),Ee("td",void 0,`+${sn(t.penaltySeconds)}`),Ee("td",void 0,"+"+sn(t.penaltySeconds))),this.resultsBody.append(s)}const r=Ee("tr","apex-total");r.append(Ee("td",void 0,"Total"),Ee("td",void 0,""),Ee("td",void 0,sn(t.totalTime))),this.resultsBody.append(r);for(const s of t.standings){const a=Ee("tr",s.isPlayer?"me":void 0),o=`${s.position}. ${s.name}`;a.append(Ee("td",void 0,o),Ee("td",void 0,""),Ee("td",void 0,sn(s.time))),this.resultsBody.append(a)}t.valid&&t.position!==null?(this.posNode.textContent=`P${t.position} · ${sn(t.totalTime)}`,this.posNode.classList.remove("invalid")):(this.posNode.textContent="Run invalidated — too many missed checkpoints",this.posNode.classList.add("invalid"))}onKey(e){if(!this.keyboardEnabled||e.repeat)return;const t=e.key.toLowerCase();if(t==="q"){this.handlers.onQuit();return}if(t==="r"){this.handlers.onRestart();return}if(t==="v"){this.toggleVoice();return}if(t==="enter"||t===" "){const i=this.root.dataset.phase;this.stageSelectEnabled&&(i==="stage_select"||i===void 0)&&this.handlers.onStart();return}}toggle(e,t){e.classList.toggle("apex-hide",!t)}}const lM=15,dM=16,uM=25,hM=40,Dl=320,fM=.6;function Jo(n,e,t){return Number.isFinite(n)?Math.min(t,Math.max(e,n)):e}function Il(n){return Jo(n,0,1)}function Nl(n,e,t){return n+(e-n)*t}function pM(n){const e=Math.abs(n);return e>=150?6:e>=100?5:e>=70?4:e>=45?3:e>=25?2:1}function mM(n,e,t){return Math.abs(e)>=130?`Hairpin ${n}`:`${n==="right"?"Right":"Left"} ${t}`}function Ul(n){return(n+540)%360-180}function gM(n,e){const t=n.tangentAt(e);return Math.atan2(t.x,t.z)*180/Math.PI}function xM(n,e,t){if(n.count<3)return[];const r=n.length/(n.count-1),s=Math.max(1,Math.round(t/(r>1e-6?r:1)));if(n.count<=2*s)return[];const a=new Float64Array(n.count);for(let _=0;_<n.count;_+=1)a[_]=gM(n,_);const o=new Float64Array(n.count);for(let _=s;_<=n.count-1-s;_+=1)o[_]=Ul(a[_+s]-a[_-s]);const l=[];let c=-1,d=-1,f=-1,u=0,p=0;const g=()=>{if(c<0)return;const _=Ul(a[d+s]-a[c-s]),x=_!==0?_:p*Math.abs(o[f]);l.push({peakIndex:f,angleDeg:Jo(x,-180,180)}),c=-1,d=-1,f=-1,u=0,p=0};for(let _=s;_<=n.count-1-s;_+=1){const x=Math.abs(o[_]);if(!(x>=e)){g();continue}const v=Math.sign(o[_]);c<0?(c=_,p=v):v!==p&&_-d>s&&(g(),c=_,p=v),d=_,x>u&&(u=x,f=_)}return g(),l}function _M(n,e={}){if(!n||n.count<2||!(n.length>0))return[];const t=e.thresholdDeg??lM,i=e.windowMetres??dM,r=Math.max(0,e.minSpacing??uM),s=Math.max(0,e.labelTolerance??hM),a=e.checkpoints??[],l=xM(n,t,i).sort((f,u)=>n.distances[f.peakIndex]-n.distances[u.peakIndex]).map(f=>{const u=Jo(f.angleDeg,-180,180),p=u>=0?"right":"left",g=pM(u),_=n.distances[f.peakIndex],x=n.ts[f.peakIndex];let h=null,v=s;for(const E of a){const S=n.distanceAtT(E.t),A=Math.abs(S-_);A<=v&&(v=A,h=E.name)}return{distance:_,t:x,direction:p,severity:g,angleDeg:u,label:h,call:mM(p,u,g)}}),c=[];for(const f of l){const u=c[c.length-1];if(u&&f.distance-u.distance<r){f.severity>u.severity&&(c[c.length-1]=f);continue}c.push(f)}let d=0;return c.map((f,u)=>{const p=Math.max(0,f.distance-d);return d=f.distance,{...f,index:u,gap:p}})}function vM(n,e,t){if(!n||n.count<1||!Number.isFinite(e)||!Number.isFinite(t))return 0;let i=0,r=1/0;for(let s=0;s<n.count;s+=1){const a=n.positions[s*3]-e,o=n.positions[s*3+2]-t,l=a*a+o*o;l<r&&(r=l,i=s)}return n.distances[i]}function Fl(n,e){let t=0,i=n.length;for(;t<i;){const r=t+i>>>1;n[r].distance<=e?t=r+1:i=r}return t}function SM(n){return`${Math.max(0,Math.round(n))} m`}class Ol{allNotes;leadDistance;density;distance=0;visible=[];announced=new Set;constructor(e,t={}){this.allNotes=[...e],this.leadDistance=Math.max(0,t.leadDistance??Dl),this.density=Il(t.density??fM),this.rebuildVisible()}get notes(){return this.allNotes}get lead(){return this.leadDistance}get densityValue(){return this.density}setLeadDistance(e){this.leadDistance=Math.max(0,Number.isFinite(e)?e:Dl)}setDensity(e){const t=Il(e);t!==this.density&&(this.density=t,this.rebuildVisible())}setDistance(e){Number.isFinite(e)&&(this.distance=Math.max(0,e))}view(){const e=this.visible.length>0,t=Fl(this.visible,this.distance),i=this.visible[t]??null,r=t>0?this.visible[t-1]:null,s=[];for(let l=t;l<this.visible.length;l+=1){const c=this.visible[l];if(c.distance-this.distance>this.leadDistance)break;s.push(c)}let a;e?i?a=`${i.call} · ${SM(i.distance-this.distance)}`:a="No notes ahead":a="No notes";const o=i?Math.max(0,i.distance-this.distance):null;return{hasNotes:e,current:r,upcoming:s,next:i,nextDistance:o,nextText:a}}pollAnnouncement(){const e=Fl(this.visible,this.distance),t=this.visible[e];return!t||t.distance-this.distance>this.leadDistance||this.announced.has(t.distance)?null:(this.announced.add(t.distance),t)}reset(){this.distance=0,this.announced.clear()}rebuildVisible(){const e=Math.round(Nl(5,1,this.density)),t=Nl(160,15,this.density),i=[];let r=Number.NEGATIVE_INFINITY;for(const s of this.allNotes)s.severity<e||s.distance-r<t||(i.push(s),r=s.distance);this.visible=i}}const MM={available:!1,speak(){},cancel(){}};function yM(n){return n.trim().length===0}function bM(n,e={}){const t=n?.speechSynthesis;if(!t||typeof t.speak!="function"||typeof t.cancel!="function")return MM;const i=e.rate??1.15,r=n?.SpeechSynthesisUtterance,s=a=>{const o=r!==void 0?new r(a):{text:a};return o.rate=i,e.pitch!==void 0&&(o.pitch=e.pitch),e.volume!==void 0&&(o.volume=e.volume),e.lang!==void 0&&(o.lang=e.lang),o};return{available:!0,speak(a){if(!yM(a))try{t.cancel(),t.speak(s(a))}catch{}},cancel(){try{t.cancel()}catch{}}}}const EM={tarmac:{id:"tarmac",label:"Tarmac",lateralGrip:1,longitudinalGrip:1,rollingResistance:.012,color:3817286},gravel:{id:"gravel",label:"Gravel",lateralGrip:.62,longitudinalGrip:.7,rollingResistance:.02,color:9075292},mud:{id:"mud",label:"Mud",lateralGrip:.4,longitudinalGrip:.46,rollingResistance:.035,color:5061158},ice:{id:"ice",label:"Ice",lateralGrip:.14,longitudinalGrip:.18,rollingResistance:.008,color:12575728}};function wM(n){return EM[n]}const TM={speedKmh:0},AM=wM("tarmac"),RM=Math.PI/4;function CM(n){return Number.isFinite(n)?n<0?0:n>1?1:n:0}function LM(n){const e=Math.min(1,Math.abs(n.slipAngle)/RM);return CM(n.drifting?Math.max(e,.8):e)}function PM(n){return{read:()=>{const e=n();return e?{speedKmh:e.telemetry().speedKmh,progressRatio:e.progress}:{...TM}},position:()=>n()?.position()??null,surface:()=>n()?.surface??AM,slip:()=>{const e=n();return e?LM(e.telemetry()):0},dispose:()=>{}}}function Bl(n,e,t){return(e-n.x)*Math.sin(n.heading)+(t-n.z)*Math.cos(n.heading)}function DM(n,e,t){return(e-n.x)*Math.cos(n.heading)-(t-n.z)*Math.sin(n.heading)}class IM{gates;crossed=new Set;hasPrevious=!1;prevX=0;prevZ=0;constructor(e=[]){this.gates=[...e]}setGates(e){this.gates=[...e],this.reset()}reset(){this.crossed.clear(),this.hasPrevious=!1}update(e){if(!e||!Number.isFinite(e.x)||!Number.isFinite(e.z))return[];if(!this.hasPrevious)return this.prevX=e.x,this.prevZ=e.z,this.hasPrevious=!0,[];const t=this.prevX,i=this.prevZ;this.prevX=e.x,this.prevZ=e.z;const r=[];for(const s of this.gates)this.crossed.has(s.id)||this.crosses(s,t,i,e.x,e.z)&&(this.crossed.add(s.id),r.push(s.id));return r}crosses(e,t,i,r,s){const a=Bl(e,t,i),o=Bl(e,r,s);if(!(a<-.001&&o>=0))return!1;const l=a-o,c=l===0?0:a/l,d=t+(r-t)*c,f=i+(s-i)*c,u=DM(e,d,f);return Math.abs(u)<=e.width/2}}function NM(n){const{checkpoints:e,finishId:t,countdownSeconds:i,penaltySeconds:r,maxPenalties:s,opponents:a}=n;if(!n.id)throw new Error("stage.id is required");if(!t)throw new Error("stage.finishId is required");if(e.length===0)throw new Error("a stage needs at least one checkpoint");const o=new Set;if(e.forEach((d,f)=>{if(!d.id)throw new Error(`checkpoint[${f}].id is required`);if(d.id===t)throw new Error(`checkpoint id "${d.id}" collides with the finish id`);if(o.has(d.id))throw new Error(`duplicate checkpoint id "${d.id}"`);if(o.add(d.id),d.index!==f)throw new Error(`checkpoint "${d.id}" has index ${d.index}; expected ${f} (dense ascending)`)}),!(i>=0))throw new Error("countdownSeconds must be >= 0");if(!(r>=0))throw new Error("penaltySeconds must be >= 0");if(!(s>=0))throw new Error("maxPenalties must be >= 0");if(n.laps!==void 0&&(!Number.isInteger(n.laps)||n.laps<1))throw new Error("laps must be a positive integer");for(const d of a){if(!d.name)throw new Error("opponent.name is required");if(!Number.isFinite(d.time)||d.time<0)throw new Error(`opponent "${d.name}" needs a finite time >= 0`)}const l=new Set([...o,t]);let c=Number.NEGATIVE_INFINITY;for(const d of n.referenceSplits??[]){if(!l.has(d.checkpointId))throw new Error(`referenceSplits references unknown gate "${d.checkpointId}"`);if(!Number.isFinite(d.time)||d.time<0)throw new Error(`reference split "${d.checkpointId}" needs a finite time >= 0`);if(d.time<c)throw new Error("referenceSplits times must be non-decreasing (cumulative)");c=d.time}return n}function UM(){return NM({id:"hairpin-hollow",name:"Hairpin Hollow",checkpoints:[{id:"cp-1",index:0,name:"Hairpin"},{id:"cp-2",index:1,name:"Crest"},{id:"cp-3",index:2,name:"Chicane"}],finishId:"finish",countdownSeconds:3,penaltySeconds:5,maxPenalties:3,opponents:[{name:"Vega",time:42.5},{name:"Kovač",time:47.9},{name:"Rustad",time:55.2}],referenceSplits:[{checkpointId:"cp-1",time:12},{checkpointId:"cp-2",time:24},{checkpointId:"cp-3",time:34},{checkpointId:"finish",time:44}]})}function FM(n={}){const e=new qS(n.stage??UM(),{maxDelta:n.maxDelta,playerName:n.playerName}),t=n.gates?new IM(n.gates):null,i=t?e.subscribe(a=>{a.phase==="countdown"&&t.reset()}):null,r={onStart:()=>e.start(),onRestart:()=>e.restart(),onQuit:()=>e.quit(),onNextStage:()=>n.onNextStage?.()},s=new cM(r);return n.stageSelect===!1&&s.setStageSelectEnabled(!1),s.setTelemetry(n.telemetry?()=>n.telemetry.read():null),s.setMinimap(n.minimap??null),typeof document<"u"&&(s.mount(n.hudRoot??document.body),s.render(e.controller)),{session:e,hud:s,update:a=>{if(e.update(a),t&&n.carPosition&&e.controller.inputEnabled){const o=e.controller.currentLap;for(const l of t.update(n.carPosition()))e.crossGate(l);e.controller.currentLap!==o&&t.reset()}s.render(e.controller)},render:()=>s.render(e.controller),setGates:a=>t?.setGates(a),dispose:()=>{i?.(),n.telemetry?.dispose(),s.dispose()}}}const OM=1.6;function zl(n,e){if(!Number.isFinite(n))return 0;const t=e.shape??OM;return e.peak*Math.sin(t*Math.atan(e.stiffness*n))}function Xe(n,e,t){return n<e?e:n>t?t:n}function an(n){return Number.isFinite(n)?Xe(n,0,1):0}function Mo(n){if(!Number.isFinite(n))return 0;const e=Math.PI*2;let t=n%e;return t>Math.PI?t-=e:t<=-Math.PI&&(t+=e),t}function kl(n,e){return 1-Math.exp(-Math.max(n,0)*Math.max(e,0))}const BM={mass:1200,inertia:1500,frontAxleDistance:1.3,rearAxleDistance:1.3,maxEngineForce:9e3,maxReverseForce:4200,maxBrakeForce:12e3,maxSpeed:52,maxSteerAngle:.55,steerSpeedFalloff:.045,steerRate:5.5,tyreStiffness:9,tyreShape:1.6,handbrakeGrip:.42,handbrakeForce:2600,yawDamping:1.4,lateralDamping:.6,dragCoefficient:.42,lowSpeed:2.5,driftThreshold:.18},Sr={throttle:0,brake:0,steer:0,handbrake:!1},Gl=9.81;function zM(n){return{throttle:an(n.throttle),brake:an(n.brake),steer:Xe(n.steer,-1,1),handbrake:!!n.handbrake}}class Eu{config;state={x:0,z:0,yaw:0,vLong:0,vLat:0,yawRate:0};steerAngle=0;slipFront=0;slipRear=0;drift=!1;constructor(e={}){if(this.config={...BM,...e},!(this.config.mass>0))throw new Error("vehicle mass must be > 0");if(!(this.config.inertia>0))throw new Error("vehicle inertia must be > 0");if(!(this.config.frontAxleDistance+this.config.rearAxleDistance>0))throw new Error("vehicle wheelbase must be > 0")}get wheelBase(){return this.config.frontAxleDistance+this.config.rearAxleDistance}getState(){return{...this.state}}setState(e){this.state={...this.state,...e}}reset(e={}){this.state={x:0,z:0,yaw:0,vLong:0,vLat:0,yawRate:0,...e},this.steerAngle=0,this.slipFront=0,this.slipRear=0,this.drift=!1}computeSteerAngle(e,t){const i=1/(1+this.config.steerSpeedFalloff*Math.max(t,0));return this.config.maxSteerAngle*Xe(e,-1,1)*i}telemetry(){const{vLong:e,vLat:t,yawRate:i}=this.state,r=Math.hypot(e,t),s=Math.atan2(t,Math.abs(e)<1e-6?1e-6:e);return{speed:r,speedKmh:r*3.6,forwardSpeed:e,lateralSpeed:t,slipAngle:s,slipAngleFront:this.slipFront,slipAngleRear:this.slipRear,steerAngle:this.steerAngle,yawRate:i,drifting:this.drift}}step(e,t,i){if(!(t>0)||!Number.isFinite(t))return;const r=zM(e),s=this.config,a=this.state,o=Math.hypot(a.vLong,a.vLat),l=this.computeSteerAngle(r.steer,o),c=s.steerRate*t,d=Xe(l-this.steerAngle,-c,c);this.steerAngle+=d;const f=this.steerAngle,u=r.throttle,p=r.brake,g=u-p,_=i.longitudinalGrip,x=1-Xe(Math.abs(a.vLong)/s.maxSpeed,0,1);let h=0;o>s.lowSpeed?(h+=u*s.maxEngineForce*_*x,h-=p*s.maxBrakeForce*_*Math.sign(a.vLong)):g>=0?h+=g*s.maxEngineForce*_:h+=g*s.maxReverseForce*_,r.handbrake&&(h-=Math.sign(a.vLong)*s.handbrakeForce);const v=Math.max(Math.abs(a.vLong),s.lowSpeed),E=Math.atan2(a.vLat+a.yawRate*s.frontAxleDistance,v)-f,S=Math.atan2(a.vLat-a.yawRate*s.rearAxleDistance,v);this.slipFront=E,this.slipRear=S;const A=s.rearAxleDistance/this.wheelBase,y=1-A,m=i.lateralGrip*(r.handbrake?s.handbrakeGrip:1),M=i.lateralGrip*s.mass*Gl*A,R=m*s.mass*Gl*y,T=-zl(E,{peak:M,stiffness:s.tyreStiffness,shape:s.tyreShape}),L=-zl(S,{peak:R,stiffness:s.tyreStiffness,shape:s.tyreShape}),P=T*Math.cos(f)+L,I=s.mass,D=h/I+a.yawRate*a.vLat,O=P/I-a.yawRate*a.vLong,z=(s.frontAxleDistance*T*Math.cos(f)-s.rearAxleDistance*L)/s.inertia;a.vLong+=D*t,a.vLat+=O*t,a.yawRate+=z*t;const $=i.rollingResistance*I*a.vLong,U=s.dragCoefficient*a.vLong*Math.abs(a.vLong);a.vLong-=($+U)/I*t,a.yawRate*=1-kl(s.yawDamping,t),r.handbrake||(a.vLat*=1-kl(s.lateralDamping,t)),o<s.lowSpeed&&Math.abs(g)<.001&&!r.handbrake&&(a.vLong*=.5,a.vLat*=.5,a.yawRate*=.5),a.yaw+=a.yawRate*t;const X=Math.sin(a.yaw),Y=Math.cos(a.yaw);a.x+=(a.vLong*X+a.vLat*Y)*t,a.z+=(a.vLong*Y-a.vLat*X)*t;const ne=Math.abs(a.vLat)>1e-6?Math.atan2(a.vLat,Math.abs(a.vLong)):0;this.drift=r.handbrake||Math.abs(ne)>s.driftThreshold}}const Tr=["throttle","brake","steerLeft","steerRight","handbrake"],rr={throttle:"Accelerate",brake:"Brake / reverse",steerLeft:"Steer left",steerRight:"Steer right",handbrake:"Handbrake"},kM={throttle:0,brake:0,steerLeft:0,steerRight:0,handbrake:0};function wu(){return{...kM}}function ss(n){return Number.isFinite(n)?Math.min(1,Math.max(0,n)):0}function Tu(n){const e=ss(n.steerRight)-ss(n.steerLeft);return{throttle:ss(n.throttle),brake:ss(n.brake),steer:Math.min(1,Math.max(-1,e)),handbrake:n.handbrake>.5}}function Pn(n){return{device:"keyboard",kind:"button",code:n}}function sr(n){return{device:"gamepad",kind:"button",code:n}}function Hl(n){return{device:"gamepad",kind:"axis",code:n}}const gi={throttle:[Pn("KeyW"),Pn("ArrowUp"),sr("7"),sr("0")],brake:[Pn("KeyS"),Pn("ArrowDown"),sr("6"),sr("1")],steerLeft:[Pn("KeyA"),Pn("ArrowLeft"),Hl("0")],steerRight:[Pn("KeyD"),Pn("ArrowRight"),Hl("0")],handbrake:[Pn("Space"),sr("2")]},GM={0:"A / Cross",1:"B / Circle",2:"X / Square",3:"Y / Triangle",4:"LB / L1",5:"RB / R1",6:"LT / L2",7:"RT / R2",8:"Back / Share",9:"Start / Options",10:"D-pad up",11:"D-pad down",12:"D-pad left",13:"D-pad right"};function HM(n){return n.kind==="axis"}function Hi(n){return`${n.device}:${n.kind}:${n.code}`}function ar(n){return n.device==="keyboard"?n.code.replace(/^Key/,"").replace(/^Digit/,""):n.kind==="axis"?`Stick ${n.code}`:GM[n.code]??`Button ${n.code}`}function VM(n){if(typeof n!="object"||n===null)return!1;const e=n;return(e.device==="keyboard"||e.device==="gamepad")&&(e.kind==="button"||e.kind==="axis")&&typeof e.code=="string"&&e.code.length>0}function Au(n){const e=new Set,t=[];for(const i of n){const r=Hi(i);e.has(r)||(e.add(r),t.push(i))}return t}function Ru(n){return{throttle:[...n.throttle],brake:[...n.brake],steerLeft:[...n.steerLeft],steerRight:[...n.steerRight],handbrake:[...n.handbrake]}}function yo(n){const e=typeof n=="object"&&n!==null?n:{},t={};for(const i of Tr){const r=e[i],s=Array.isArray(r)?r.filter(VM):[],a=Au(s);t[i]=a.length>0?a:[...gi[i]]}return t}function WM(n){const e=new Map;for(const i of Tr)for(const r of n[i]){if(HM(r))continue;const s=Hi(r),a=e.get(s);a?a.actions.includes(i)||a.actions.push(i):e.set(s,{binding:r,actions:[i]})}const t=[];for(const i of e.values())i.actions.length>1&&t.push({binding:i.binding,actions:[...i.actions].sort()});return t}function XM(n,e,t){const i=Hi(e);return Tr.filter(r=>r!==t&&n[r].some(s=>Hi(s)===i))}function $M(n,e,t){const i=Ru(n),r=Hi(t);for(const s of Tr)i[s]=i[s].filter(a=>Hi(a)!==r);return i[e]=Au([...i[e],t]),i}function Cu(){return Ru(gi)}function qM(n){return typeof n=="function"?n():n}function YM(n,e=gi){const t=qM(e),i=wu();for(const r of Object.keys(t))for(const s of t[r])s.device!=="keyboard"||!n.has(s.code)||(i[r]=1);return i}function KM(n,e=gi){return Tu(YM(n,e))}function Lu(n,e=gi){const t=new Set,i=a=>{t.add(a.code),(a.code==="Space"||a.code.startsWith("Arrow"))&&a.preventDefault()},r=a=>{t.delete(a.code)},s=()=>{t.clear()};return n.addEventListener("keydown",i),n.addEventListener("keyup",r),n.addEventListener("blur",s),{read:()=>t.size===0?{...Sr}:KM(t,e),dispose:()=>{n.removeEventListener("keydown",i),n.removeEventListener("keyup",r),n.removeEventListener("blur",s),t.clear()}}}const ZM=["Update to the latest version of Chrome, Edge, Firefox, or Safari 16 or newer.","Enable hardware acceleration / WebGL in your browser settings, then reload.","On a virtual machine or remote desktop, enable GPU passthrough or switch to a machine with a supported GPU.","Try a different browser or device — Apex Rally requires a WebGL2-capable GPU."];function JM(n){const e=n.missing.length>0?[...n.missing]:["WebGL2"];return{title:"Apex Rally can't run in this browser",summary:n.reason,reasons:e,steps:[...ZM]}}function QM(n,e,t=document){const i=JM(e),r=t.createElement("div");r.className="support-screen",r.setAttribute("role","alert"),r.setAttribute("data-support",e.level),r.setAttribute("data-missing",i.reasons.join(","));const s=t.createElement("h1");s.className="support-screen__title",s.textContent=i.title,r.appendChild(s);const a=t.createElement("p");a.className="support-screen__summary",a.textContent=i.summary,r.appendChild(a);const o=t.createElement("p");o.className="support-screen__label",o.textContent="Missing requirement",r.appendChild(o);const l=t.createElement("ul");l.className="support-screen__reasons";for(const f of i.reasons){const u=t.createElement("li");u.textContent=f,l.appendChild(u)}r.appendChild(l);const c=t.createElement("p");c.className="support-screen__label",c.textContent="What you can do",r.appendChild(c);const d=t.createElement("ol");d.className="support-screen__steps";for(const f of i.steps){const u=t.createElement("li");u.textContent=f,d.appendChild(u)}return r.appendChild(d),n.replaceChildren(r),{element:r,dispose(){r.parentNode===n&&n.replaceChildren()}}}const jM=["Very easy","Easy","Medium","Hard","Expert"];function Pu(n){return Number.isFinite(n)?Math.min(5,Math.max(1,Math.round(n))):1}function ey(n){return!Number.isFinite(n)||n<=0?"—":n<1e3?`${Math.round(n)} m`:`${(n/1e3).toFixed(1)} km`}function ty(n){const e=Pu(n);return{glyph:"★".repeat(e)+"☆".repeat(5-e),text:jM[e-1]}}function ny(n){const e=Pu(n.difficulty),t=ty(e);return{id:n.id,name:n.name,biome:n.biome,lengthText:ey(n.lengthM),difficulty:e,difficultyText:t.text,difficultyGlyph:t.glyph}}function iy(n){return n.map(ny)}function ry(n,e){if(n.length===0)return e;const t=n.indexOf(e);return n[(t+1)%n.length]}function sy(){return{title:"Apex Rally",tagline:"Point-to-point rally racing",playLabel:"Play",tutorialLabel:"Tutorial",settingsLabel:"Settings"}}function ay(n){const e=Math.min(1,Math.max(0,n.game.volume));return{volumePercent:Math.round(e*100),voice:n.game.voice,reducedMotion:n.accessibility.reducedMotion,tutorialSeen:n.game.tutorialSeen}}const Qo=["auto","on","off"],Du=["default","deuteranopia","protanopia","tritanopia"],bo=1,Eo=2,oy=0,cy=.5,Iu=1,ly="apex.settings.v1",gn={input:{deadzone:.15},accessibility:{reducedMotion:"auto",colorBlindMode:"default",textScale:1},game:{volume:.8,voice:!0,tutorialSeen:!1}};function wo(){return{version:Iu,input:{bindings:Cu(),deadzone:gn.input.deadzone},accessibility:{...gn.accessibility},game:{...gn.game}}}function Vl(n,e,t,i){return typeof n!="number"||!Number.isFinite(n)?i:Math.min(t,Math.max(e,n))}function dy(n,e,t,i){return typeof n!="number"||!Number.isFinite(n)||n<e||n>t?i:n}function Wl(n,e,t){return typeof n=="string"&&e.includes(n)?n:t}function _s(n){const e=typeof n=="object"&&n!==null?n:{},t=typeof e.input=="object"&&e.input!==null?e.input:{},i=typeof e.accessibility=="object"&&e.accessibility!==null?e.accessibility:{},r=typeof e.game=="object"&&e.game!==null?e.game:{};return{version:Iu,input:{bindings:yo(t.bindings),deadzone:dy(t.deadzone,oy,cy,gn.input.deadzone)},accessibility:{reducedMotion:Wl(i.reducedMotion,Qo,gn.accessibility.reducedMotion),colorBlindMode:Wl(i.colorBlindMode,Du,gn.accessibility.colorBlindMode),textScale:Vl(i.textScale,bo,Eo,gn.accessibility.textScale)},game:{volume:Vl(r.volume,0,1,gn.game.volume),voice:typeof r.voice=="boolean"?r.voice:gn.game.voice,tutorialSeen:typeof r.tutorialSeen=="boolean"?r.tutorialSeen:gn.game.tutorialSeen}}}function uy(n=wo()){let e=_s(n);return{load:()=>_s(e),save:t=>{e=_s(t)},persistent:!1}}function hy(n,e=ly){return n?{load:()=>{try{const i=n.getItem(e);return i?_s(JSON.parse(i)):wo()}catch{return wo()}},save:i=>{try{n.setItem(e,JSON.stringify(i))}catch{}},persistent:!0}:uy()}const fy=`
.apex-menu, .apex-menu * { box-sizing: border-box; }
.apex-menu {
  position: fixed; inset: 0; z-index: 20; display: grid; place-items: center;
  padding: calc(var(--gutter) + var(--safe-t)) var(--gutter) calc(var(--gutter) + var(--safe-b));
  overflow: auto;
  background: var(--apex-scrim);
  background-image: var(--apex-grad-vignette);
}
.apex-menu[hidden] { display: none !important; }
.apex-menu__screen { width: min(100%, var(--maxw-shell)); }
.apex-menu__screen[hidden] { display: none !important; }
.apex-menu__screen {
  animation: apex-menu-in var(--dur-slow) var(--ease-swift) both;
}
@keyframes apex-menu-in {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: none; }
}
.apex-menu h1, .apex-menu h2, .apex-menu .apex-menu__tagline { margin: 0; }

/* Home hero ---------------------------------------------------------------- */
.apex-menu__hero {
  width: min(100%, 720px);
  display: grid; gap: var(--space-4);
  background: var(--apex-glass);
  border: 1px solid var(--apex-hairline);
  border-radius: var(--radius-lg);
  padding: clamp(24px, 4vw, 48px);
  box-shadow: var(--shadow-2);
  backdrop-filter: blur(10px);
}
.apex-stripe {
  width: 96px; height: 8px; border-radius: 2px;
  background: var(--apex-grad-stripe);
  box-shadow: 0 0 18px rgba(255, 179, 71, 0.25);
}
.apex-menu__title {
  font-family: var(--apex-font-display);
  text-transform: uppercase;
  font-weight: 800;
  letter-spacing: 0.16em;
  line-height: 0.98;
  font-size: var(--fs-4xl);
  text-shadow: 0 2px 24px rgba(0, 0, 0, 0.55);
}
.apex-menu__title em {
  font-style: normal; color: var(--apex-amber);
}
.apex-menu__tagline {
  color: var(--apex-muted); font-size: var(--fs-sm);
  letter-spacing: 0.14em; text-transform: uppercase;
}
.apex-menu__actions { display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; }
.apex-menu__first-run {
  margin: var(--space-2) 0 0; color: var(--apex-muted); font-size: var(--fs-xs);
  max-width: 56ch; line-height: 1.6;
}
.apex-menu__first-run[hidden] { display: none !important; }
.apex-menu__footer {
  width: min(100%, 720px); margin-top: var(--space-4);
  display: flex; flex-wrap: wrap; gap: var(--space-3); justify-content: space-between;
  color: var(--apex-muted); font-size: var(--fs-2xs); letter-spacing: 0.1em;
  text-transform: uppercase;
}

/* Stage select ------------------------------------------------------------- */
.apex-menu__header {
  display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-4);
  flex-wrap: wrap; margin-bottom: var(--space-5);
}
.apex-menu__header h2 {
  font-family: var(--apex-font-display); text-transform: uppercase;
  letter-spacing: 0.12em; font-size: var(--fs-2xl); font-weight: 800;
}
.apex-cards {
  display: grid; gap: var(--space-3);
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
  margin: 0 0 var(--space-5);
}
.apex-card {
  text-align: left; cursor: pointer; font: inherit; color: var(--apex-fg);
  background: var(--apex-glass); border: 1px solid var(--apex-hairline);
  border-radius: var(--radius-md); padding: var(--space-4);
  display: grid; gap: var(--space-1);
  transition: border-color var(--dur-fast) var(--ease-out),
    transform var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out);
}
.apex-card:hover { border-color: var(--apex-accent); transform: translateY(-2px); }
.apex-card[aria-pressed="true"] {
  border-color: var(--apex-good);
  background: linear-gradient(180deg, rgba(110, 231, 160, 0.12), var(--apex-glass));
  box-shadow: inset 0 0 0 2px rgba(110, 231, 160, 0.5);
}
.apex-card__name {
  font-family: var(--apex-font-display); text-transform: uppercase;
  letter-spacing: 0.06em; font-size: var(--fs-lg); font-weight: 800;
}
.apex-card__meta { color: var(--apex-muted); font-size: var(--fs-xs); }
.apex-card__difficulty { color: var(--apex-amber); letter-spacing: 0.12em; font-size: var(--fs-xs); }
.apex-cards__empty {
  grid-column: 1 / -1; color: var(--apex-muted); padding: var(--space-5);
  border: 1px dashed var(--apex-hairline-strong); border-radius: var(--radius-md); text-align: center;
}
.apex-cards__empty[hidden] { display: none !important; }

/* Settings ----------------------------------------------------------------- */
.apex-settings { display: grid; gap: var(--space-5); max-width: 540px; }
.apex-setting { display: grid; gap: var(--space-1); }
.apex-setting label { font-weight: 700; }
.apex-setting input[type="range"] { width: 100%; accent-color: var(--apex-accent); min-height: 32px; }
.apex-setting .apex-hint { color: var(--apex-muted); font-size: var(--fs-2xs); }

/* Screen-reader live region ------------------------------------------------- */
.apex-menu__sr {
  position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
}

html[data-motion="reduced"] .apex-menu__screen { animation: none !important; }
@media (prefers-reduced-motion: reduce) {
  .apex-menu__screen { animation: none !important; }
  .apex-card:hover { transform: none; }
}
@media (max-width: 480px) {
  .apex-menu__actions .apex-btn { flex: 1 1 100%; }
}
`;function Oe(n,e,t){const i=document.createElement(n);return e&&(i.className=e),t!==void 0&&(i.textContent=t),i}function py(n,e,t,i){qi(document);const r=Oe("style");r.textContent=fy;const s=Oe("div","apex-menu apex-shell");s.setAttribute("data-testid","apex-menu");const a=Oe("div","apex-menu__sr");a.setAttribute("role","status"),a.setAttribute("aria-live","polite"),a.setAttribute("aria-atomic","true");const o=Oe("section","apex-menu__screen");o.setAttribute("aria-label","Main menu");const l=sy(),c=Oe("div","apex-menu__hero"),d=Oe("div","apex-stripe");d.setAttribute("aria-hidden","true");const f=Oe("h1","apex-menu__title");f.append(document.createTextNode("APEX "));const u=Oe("em",void 0,"RALLY");f.append(u);const p=Oe("p","apex-menu__tagline",l.tagline),g=Oe("div","apex-menu__actions"),_=Oe("button","apex-btn apex-btn--primary",l.playLabel);_.type="button",_.setAttribute("data-autofocus","");const x=Oe("button","apex-btn secondary",l.tutorialLabel);x.type="button";const h=Oe("button","apex-btn secondary",l.settingsLabel);h.type="button",g.append(_,x,h);const v=Oe("p","apex-menu__first-run","First time? The tutorial walks you through accelerate, brake, handbrake and steering.");v.setAttribute("role","note"),c.append(d,f,p,g,v);const E=Oe("div","apex-menu__footer"),S=Oe("span",void 0,"Keyboard · Gamepad · Touch"),A=Oe("span",void 0,"Apex Rally");E.append(S,A),o.append(c,E);const y=Oe("section","apex-menu__screen");y.setAttribute("aria-label","Stage select"),y.hidden=!0;const m=Oe("div","apex-menu__header"),M=Oe("h2",void 0,"Choose a stage"),R=Oe("button","apex-btn secondary","Back");R.type="button",m.append(M,R);const T=Oe("div","apex-cards");T.setAttribute("role","group"),T.setAttribute("aria-label","Stages");const L=Oe("p","apex-cards__empty","No stages are installed yet.");L.hidden=!0;const P=Oe("div","apex-menu__actions"),I=Oe("button","apex-btn apex-btn--primary","Race");I.type="button",I.disabled=!0,P.append(I),y.append(m,T,L,P);const D=[];for(const xe of iy(e)){const se=Oe("button","apex-card");se.type="button",se.dataset.stageId=xe.id,se.setAttribute("aria-pressed","false");const Je=Oe("span","apex-card__name",xe.name),Le=Oe("span","apex-card__meta",`${xe.biome} · ${xe.lengthText}`),Ue=Oe("span","apex-card__difficulty",`${xe.difficultyGlyph} ${xe.difficultyText}`);se.append(Je,Le,Ue),se.addEventListener("click",()=>It(xe.id)),T.append(se),D.push({id:xe.id,button:se})}L.hidden=D.length>0;const O=Oe("section","apex-menu__screen");O.setAttribute("aria-label","Settings"),O.hidden=!0;const W=Oe("div","apex-menu__header"),z=Oe("h2",void 0,"Settings"),$=Oe("button","apex-btn secondary","Back");$.type="button",W.append(z,$);const U=Oe("div","apex-settings"),X=Oe("div","apex-setting"),Y=Oe("label",void 0,"Master volume");Y.htmlFor="apex-setting-volume";const ne=Oe("input");ne.type="range",ne.id="apex-setting-volume",ne.min="0",ne.max="100",ne.step="1";const De=Oe("span","apex-hint","");X.append(Y,ne,De);const K=Oe("div","apex-setting"),ce=Oe("label");ce.htmlFor="apex-setting-voice";const le=Oe("input");le.type="checkbox",le.id="apex-setting-voice";const Me=Oe("span",void 0," Co-driver voice");ce.append(le,Me);const re=Oe("span","apex-hint","Read pace notes aloud during a stage.");K.append(ce,re);const we=Oe("div","apex-setting"),ke=Oe("label",void 0,"Reduce motion");ke.htmlFor="apex-setting-motion";const ve=Oe("select");ve.id="apex-setting-motion";for(const xe of Qo){const se=Oe("option");se.value=xe,se.textContent=xe==="auto"?"Auto (follow system)":xe==="on"?"On":"Off",ve.append(se)}const ze=Oe("span","apex-hint","Disable menu, HUD and camera motion.");we.append(ke,ve,ze),U.append(X,K,we),O.append(W,U),s.append(r,a,o,y,O),n.append(s);let Ve="home",Ie=null,Ke=t;function et(){s.classList.toggle("reduced-motion",Ke.accessibility.reducedMotion==="on")}function pt(xe){a.textContent=xe}function Ze(xe){Ve=xe,o.hidden=xe!=="home",y.hidden=xe!=="stage_select",O.hidden=xe!=="settings",s.dataset.screen=xe,xt(),et(),(xe==="stage_select"?Ie&&D.find(Je=>Je.id===Ie)?.button||D[0]?.button:xe==="settings"?ne:_)?.focus(),pt(xe==="home"?"Main menu.":xe==="stage_select"?"Stage select. Choose a stage, then Race.":"Settings.")}function It(xe){Ie=xe;for(const Je of D)Je.button.setAttribute("aria-pressed",Je.id===xe?"true":"false");I.disabled=!1,i.onStageSelected(xe);const se=e.find(Je=>Je.id===xe)?.name??xe;pt(`Selected ${se}. Press Race to start.`)}function ft(xe,se){Ke=xe,i.onSettingsChange(Ke),xt(),et(),pt(se)}function ot(xe){return{...Ke,game:{...Ke.game,...xe}}}function Rt(xe){return{...Ke,accessibility:{...Ke.accessibility,reducedMotion:xe}}}function xt(){const xe=ay(Ke);ne.value=String(xe.volumePercent),De.textContent=`${xe.volumePercent}%`,le.checked=xe.voice,ve.value=xe.reducedMotion,v.hidden=xe.tutorialSeen}function B(xe){Ke=xe,xt(),et()}_.addEventListener("click",()=>Ze("stage_select")),x.addEventListener("click",()=>i.onTutorial()),h.addEventListener("click",()=>Ze("settings")),R.addEventListener("click",()=>Ze("home")),$.addEventListener("click",()=>Ze("home")),I.addEventListener("click",()=>{Ie&&i.onRace(Ie)}),ne.addEventListener("input",()=>ft(ot({volume:Number(ne.value)/100}),`Volume ${ne.value} percent.`)),le.addEventListener("change",()=>ft(ot({voice:le.checked}),le.checked?"Voice on.":"Voice off.")),ve.addEventListener("change",()=>ft(Rt(ve.value),`Reduced motion ${ve.value}.`));const Ct=xe=>{xe.key==="Escape"&&Ve!=="home"&&Ze("home")};s.addEventListener("keydown",Ct),xt(),et(),s.dataset.screen="home";function tt(){Ie=null;for(const xe of D)xe.button.setAttribute("aria-pressed","false");I.disabled=!0,Ze("home")}return{element:s,get screen(){return Ve},get selectedId(){return Ie},showScreen:Ze,setSettings:B,reset:tt,dispose(){s.removeEventListener("keydown",Ct),s.remove()}}}const my=[{id:"accelerate",title:"Accelerate",instruction:"Hold W or ↑ to accelerate.",isSatisfied:n=>n.throttle>0},{id:"brake",title:"Brake",instruction:"Press S or ↓ to brake.",isSatisfied:n=>n.brake>0},{id:"handbrake",title:"Handbrake",instruction:"Press Space to pull the handbrake and slide the tail out.",isSatisfied:n=>n.handbrake},{id:"steer",title:"Steering",instruction:"Steer with A/D or ←/→ while the car is rolling.",isSatisfied:(n,e)=>n.steer!==0&&e>1}];class gy{constructor(e=my){this.lessons=e}lessons;idx=0;get total(){return this.lessons.length}get index(){return this.idx}get lesson(){return this.idx<this.lessons.length?this.lessons[this.idx]:null}get complete(){return this.idx>=this.lessons.length}observe(e,t=0){const i=this.lesson;return!i||!i.isSatisfied(e,t)?!1:(this.idx+=1,!0)}reset(){this.idx=0}get srText(){const e=this.lesson;return e?`Lesson ${this.idx+1} of ${this.total}: ${e.title}. ${e.instruction}`:"Tutorial complete."}}const xy=`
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
`;function mn(n,e,t){const i=document.createElement(n);return e&&(i.className=e),t!==void 0&&(i.textContent=t),i}function _y(n,e){const t=mn("style");t.textContent=xy;const i=mn("div","apex-tutorial");i.setAttribute("data-testid","apex-tutorial"),i.hidden=!0;const r=mn("div","apex-tutorial__step",""),s=mn("div","apex-tutorial__title",""),a=mn("div","apex-tutorial__instruction",""),o=mn("div","apex-tutorial__progress");o.setAttribute("aria-hidden","true");const l=mn("div"),c=mn("button",void 0,"Skip tutorial");c.type="button",c.addEventListener("click",()=>e()),l.append(c);const d=mn("div","apex-tutorial__step");d.setAttribute("role","status"),d.setAttribute("aria-live","polite"),d.setAttribute("aria-atomic","true"),i.append(t,d,r,s,a,o,l),n.append(i);const f=[];function u(g,_,x){for(;f.length<g;){const h=mn("div","apex-tutorial__pip");f.push(h),o.append(h)}f.forEach((h,v)=>{const E=x||v<_,S=!x&&v===_;h.className=`apex-tutorial__pip${E?" done":S?" active":""}`})}let p="";return{element:i,update(g){i.hidden=!1;const _=g.lesson;u(g.total,g.index,g.complete);const x=g.srText;x!==p&&(p=x,_?(r.textContent=`Step ${g.index+1} of ${g.total}`,s.textContent=_.title,a.textContent=_.instruction,d.textContent=x):(r.textContent="",s.textContent="Tutorial complete",a.textContent="Nice driving — you're ready to race.",d.textContent=x))},focus(){c.focus()},dispose(){i.remove()}}}const vy={reduced:!1};function Nu(n,e){return n==="on"?"reduced":n==="off"?"full":e?"reduced":"full"}function Sy(n){return{reduced:n==="reduced"}}function My(n){return Number.isFinite(n)?Math.min(1,Math.max(0,n)):0}function yy(n,e){if(n.reduced)return{shake:0,blur:0};const t=My(e),i=t*t;return{shake:.28*i,blur:2.4*i}}function by(n,e,t=1){if(!(e>0)||!Number.isFinite(e))return{x:0,y:0};const i=Number.isFinite(n)?n:0;return{x:Math.sin(i*37.1+t*1.7)*e,y:Math.sin(i*43.7+t*2.3)*e*.6}}const Ey={tarmac:"tarmac",gravel:"gravel",dirt:"gravel",sand:"gravel",grass:"gravel",snow:"mud",mud:"mud",water:"mud"},wy={tarmac:.012,gravel:.02,mud:.035,ice:.008},Ty={tarmac:"Tarmac",gravel:"Gravel",dirt:"Dirt",grass:"Grass",water:"Water",sand:"Sand",snow:"Snow",mud:"Mud"};function Xl(n,e){const t=Math.min(Math.max(e,.05),1.5),i=Ey[n];return{id:i,stageType:n,grip:t,label:`${Ty[n]} (${i})`,lateralGrip:t,longitudinalGrip:t,rollingResistance:wy[i],color:0}}function Sn(n,e,t="clear"){const i=Math.min(Math.max(e,0),1),r=n.surfaces.find(s=>i>=s.from&&(i<s.to||s.to>=1));return r?Xl(r.surface,_l(r.grip,t)):Xl(n.road.surface,_l(.8,t))}const Ay=9.81,Ry={maxOffsetFraction:.6,cornerCut:12,lateralEfficiency:.78,vMax:40,brakeDecel:8,accel:4.5,offsetSmoothing:5};function To(n,e,t){return n<e?e:n>t?t:n}function Cy(n,e,t){return{x:n.x+e.x*t,y:n.y+e.y*t,z:n.z+e.z*t}}function li(n,e,t){return n+(e-n)*t}function Sa(n,e,t){return{x:li(n.x,e.x,t),y:li(n.y,e.y,t),z:li(n.z,e.z,t)}}function Ly(n,e){const t=n.length;if(e<=1||t<3)return;const i=Math.floor(e/2),r=n.slice();for(let s=0;s<t;s+=1){let a=0,o=0;for(let l=s-i;l<=s+i;l+=1){const c=To(l,0,t-1);a+=r[c],o+=1}n[s]=a/o}}function Py(n,e,t={}){const i={...Ry,...t},r=e.count,s=n.road.width/2,a=i.maxOffsetFraction*s;if(r<2||e.length<=1e-6){const h=e.positionAt(0),v=e.tangentAt(0),E=e.normalAt(0),S={index:0,position:h,tangent:v,normal:E,curvature:0,targetSpeed:i.vMax,offset:0,distance:0};return{points:[S],length:0,halfWidth:s,referenceTime:0,sampleAtDistance:()=>S,indexAtDistance:()=>0}}const o=new Array(r).fill(0),l=new Array(r).fill(0),c=new Array(r).fill(1);for(let h=0;h<r;h+=1){const v=e.ts[h];c[h]=Sn(n,v).grip;const E=Math.max(h-1,0),S=Math.min(h+1,r-1),A=Math.max(e.distances[S]-e.distances[E],1e-6),y=Math.atan2(e.tangentAt(E).x,e.tangentAt(E).z),m=Math.atan2(e.tangentAt(S).x,e.tangentAt(S).z);o[h]=Mo(m-y)/A}for(let h=0;h<r;h+=1){const v=o[h];l[h]=To(-Math.sign(v)*i.cornerCut*Math.abs(v),-a,a)}Ly(l,i.offsetSmoothing);const d=new Array(r).fill(i.vMax);for(let h=0;h<r;h+=1){const v=Math.max(Math.abs(o[h]),1e-4),E=Math.sqrt(c[h]*Ay*i.lateralEfficiency/v);d[h]=Math.min(i.vMax,E)}for(let h=r-2;h>=0;h-=1){const v=Math.max(e.distances[h+1]-e.distances[h],0),E=Math.sqrt(d[h+1]*d[h+1]+2*i.brakeDecel*v);d[h]=Math.min(d[h],E)}for(let h=1;h<r;h+=1){const v=Math.max(e.distances[h]-e.distances[h-1],0),E=Math.sqrt(d[h-1]*d[h-1]+2*i.accel*v);d[h]=Math.min(d[h],E)}const f=new Array(r);let u=0;for(let h=0;h<r;h+=1){const v=e.positionAt(h),E=e.tangentAt(h),S=e.normalAt(h);if(f[h]={index:h,position:Cy(v,S,l[h]),tangent:E,normal:S,curvature:o[h],targetSpeed:d[h],offset:l[h],distance:e.distances[h]},h>0){const A=e.distances[h]-e.distances[h-1],y=(d[h]+d[h-1])/2;u+=y>1e-6?A/y:0}}const p=e.length,g=r-1;function _(h){return To(h/p,0,1)}return{points:f,length:p,halfWidth:s,referenceTime:u,indexAtDistance(h){return Math.round(_(h)*g)},sampleAtDistance(h){const v=_(h)*g,E=Math.floor(v),S=Math.min(E+1,g),A=v-E,y=f[E],m=f[S];return A<=0||E===S?y:{index:E,position:Sa(y.position,m.position,A),tangent:Sa(y.tangent,m.tangent,A),normal:Sa(y.normal,m.normal,A),curvature:li(y.curvature,m.curvature,A),targetSpeed:li(y.targetSpeed,m.targetSpeed,A),offset:li(y.offset,m.offset,A),distance:li(y.distance,m.distance,A)}}}}const $l=.4,dr={lookaheadBase:7,lookaheadSpeed:.7,lookaheadMin:6,lookaheadMax:26,kHeading:1.9,kCross:.17,kThrottle:.3,kBrake:.4,avoidRange:20,avoidLateral:2.6,blockLateral:1.8,minGap:9.5,overtakeGain:.4,edgeEaseStart:.7,edgeEaseDepth:.65,widenGain:.1,edgeGuardBand:2.5,recoveryEdgeStart:.4,recoveryHeading:.08,recoverySteerStart:.8,recoveryBrake:1,separationAim:2,aimLateral:4,emergencyLateral:2.9,emergencyBrake:.4};class Uu{id;vehicle;skill;lineOffset;tuning;progressIndex=0;progressDistance=0;completed=!1;completedAt=null;lastCenterOffset=0;lastCurvature=0;catchUpFactor=1;constructor(e){this.id=e.id,this.skill=Xe(e.skill??1,.5,1.3),this.lineOffset=e.lineOffset??0,this.vehicle=e.vehicle??new Eu,this.tuning={...dr,...e.tuning??{}}}get distance(){return this.progressDistance}get finished(){return this.completed}get finishTime(){return this.completedAt}get centerOffset(){return this.lastCenterOffset}get curvature(){return this.lastCurvature}get catchUp(){return this.catchUpFactor}setCatchUp(e){this.catchUpFactor=Number.isFinite(e)?Xe(e,.5,2):1}position(){const e=this.vehicle.getState();return{x:e.x,z:e.z}}speed(){const e=this.vehicle.getState();return Math.hypot(e.vLong,e.vLat)}placeOnLine(e,t,i=this.lineOffset){const r=e.sampleAtDistance(t),s=r.position.x+r.normal.x*i,a=r.position.z+r.normal.z*i,o=Math.atan2(r.tangent.x,r.tangent.z);this.vehicle.reset({x:s,z:a,yaw:o,vLong:0,vLat:0,yawRate:0}),this.progressIndex=e.indexAtDistance(t),this.progressDistance=t,this.completed=!1,this.completedAt=null}sampleStep=2;setSampleStep(e){this.sampleStep=e>0?e:2}refreshProgress(e){this.project(e)}project(e){const t=this.position(),i=e.points.length,r=Math.max(8,Math.ceil((this.speed()*(1/30)+8)/this.sampleStep)+2),s=Math.max(0,this.progressIndex-2),a=Math.min(i-1,this.progressIndex+r);let o=this.progressIndex,l=1/0;for(let _=s;_<=a;_+=1){const x=e.points[_],h=t.x-x.position.x,v=t.z-x.position.z,E=h*h+v*v;E<l&&(l=E,o=_)}const c=e.points[o],d=t.x-c.position.x,f=t.z-c.position.z,u=d*c.tangent.x+f*c.tangent.z,p=d*c.normal.x+f*c.normal.z,g=c.distance+u;return g>this.progressDistance&&(this.progressDistance=g),this.progressIndex=o,this.lastCenterOffset=c.offset+p,this.lastCurvature=c.curvature,{crossTrack:p,tangentForward:{x:c.tangent.x,z:c.tangent.z},point:c}}control(e,t,i){const r=this.vehicle.getState(),s=this.speed(),{crossTrack:a,point:o}=this.project(e),l=e.length;if(this.completed||this.progressDistance>=l-.25)return{throttle:0,brake:an(s*.15),steer:0,handbrake:!1};const c={x:Math.sin(r.yaw),z:Math.cos(r.yaw)},d={x:Math.cos(r.yaw),z:-Math.sin(r.yaw)},f=Xe(this.tuning.lookaheadBase+this.tuning.lookaheadSpeed*s,this.tuning.lookaheadMin,this.tuning.lookaheadMax),u=e.halfWidth>0?e.halfWidth:1/0;let p=0;for(const re of i){if(re===this||re.finished)continue;const we=re.position(),ke=we.x-r.x,ve=we.z-r.z,ze=ke*c.x+ve*c.z,Ve=ke*d.x+ve*d.z,Ie=Math.abs(Ve);if(Ie>=this.tuning.aimLateral||Math.abs(ze)>=this.tuning.minGap*.85)continue;const Ke=this.tuning.aimLateral-Ie,et=Ve>=0?-1:1,pt=u===1/0?1/0:u-Math.abs(this.lastCenterOffset),It=et*Math.sign(this.lastCenterOffset||1)>0?Math.max(0,pt-this.tuning.edgeGuardBand):1/0;p+=et*Math.min(this.tuning.separationAim,Ke,It)}p=Xe(p,-this.tuning.separationAim,this.tuning.separationAim);const g=e.sampleAtDistance(this.progressDistance+f),x=Xe(g.offset+p,-(u-$l),u-$l)-g.offset,h=g.position.x+g.normal.x*x-r.x,v=g.position.z+g.normal.z*x-r.z,E=Math.atan2(h,v),S=Mo(E-r.yaw),A=a-this.lineOffset;let y=this.tuning.kHeading*S-this.tuning.kCross*A;const m=e.halfWidth>0?e.halfWidth:1/0,M=re=>{if(!(m>0)||re===0)return re;const we=re>0?m-this.lastCenterOffset:m+this.lastCenterOffset;return re*an(we/this.tuning.edgeGuardBand)},R=Xe(1-this.tuning.widenGain*Math.abs(A),.4,1),T=m===1/0?0:Math.abs(this.lastCenterOffset)/m,L=Math.max(1-this.tuning.edgeEaseStart,1e-6),P=Xe(1-this.tuning.edgeEaseDepth*an((T-this.tuning.edgeEaseStart)/L),1-this.tuning.edgeEaseDepth,1);let I=o.targetSpeed*this.skill*this.catchUpFactor*R*P;const O=Math.max(.05,t.lateralGrip)*9.81,W=Math.abs(o.curvature)+2*Math.abs(A)/Math.max(f*f,1),z=Math.sqrt(O/Math.max(W,1e-4));I=Math.min(I,z);const $=[...i].filter(re=>re!==this&&!re.finished).sort((re,we)=>re.id<we.id?-1:re.id>we.id?1:0);for(const re of $){const we=re.position(),ke=we.x-r.x,ve=we.z-r.z,ze=ke*c.x+ve*c.z,Ve=ke*d.x+ve*d.z;if(ze<-1||ze>this.tuning.avoidRange)continue;const Ie=Math.abs(Ve);if(Ie<this.tuning.blockLateral&&ze>.5){const et=re.speed()+(ze-this.tuning.minGap)*.8;I=Math.min(I,Math.max(et,0))}if(Ie<this.tuning.avoidLateral&&ze<this.tuning.minGap+5){const Ke=1-Xe(ze/this.tuning.avoidRange,0,1),et=Xe(1-Ie/this.tuning.avoidLateral,0,1),pt=Ve>=0?-1:1;y+=M(pt*this.tuning.overtakeGain*Ke*et)}if(Ie<this.tuning.emergencyLateral&&Math.abs(ze)<this.tuning.minGap*.85){I=Math.min(I,re.speed()*this.tuning.emergencyBrake);const Ke=Ve>=0?-1:1;y+=M(Ke*1)}}y=Xe(y,-1,1);const U=this.lastCenterOffset>=0?1:-1,X=Math.atan2(o.tangent.x,o.tangent.z),Y=T>=1?1:an(Mo(r.yaw-X)*U/this.tuning.recoveryHeading),ne=an((T-this.tuning.recoveryEdgeStart)/Math.max(1-this.tuning.recoveryEdgeStart,1e-6)),De=an((Math.abs(y)-this.tuning.recoverySteerStart)/Math.max(1-this.tuning.recoverySteerStart,1e-6)),K=ne*Y*De,ce=I-s;let le=0,Me=0;return ce>.2?le=an(ce*this.tuning.kThrottle):ce<-.2?Me=an(-ce*this.tuning.kBrake):le=o.targetSpeed>1?.18:0,K>0&&(le=0,Me=Math.max(Me,this.tuning.recoveryBrake*an(.3+.7*K))),s<4&&I>2&&(le=Math.max(le,.7)),{throttle:le,brake:Me,steer:y,handbrake:!1}}markFinished(e){this.completed||(this.completed=!0,this.completedAt=e)}}function Dy(n){let e=n>>>0;return function(){e|=0,e=e+1831565813|0;let i=Math.imul(e^e>>>15,1|e);return i=i+Math.imul(i^i>>>7,61|i)^i,((i^i>>>14)>>>0)/4294967296}}const Iy=["easy","normal","hard","rally-legend"],Ny=1,Uy={easy:{tier:"easy",label:"Easy",skill:.8,reaction:.9,aggression:.7,catchUp:{maxBoost:.04,maxSlow:.02,fullGapRange:60,skillCap:.83}},normal:{tier:"normal",label:"Normal",skill:.92,reaction:1,aggression:1,catchUp:{maxBoost:.04,maxSlow:.02,fullGapRange:50,skillCap:.955}},hard:{tier:"hard",label:"Hard",skill:1.05,reaction:1.04,aggression:1.1,catchUp:{maxBoost:.03,maxSlow:.015,fullGapRange:45,skillCap:1.07}},"rally-legend":{tier:"rally-legend",label:"Rally Legend",skill:1.06,reaction:1.08,aggression:1.15,catchUp:{maxBoost:.03,maxSlow:.015,fullGapRange:35,skillCap:1.09}}};function Fy(n){return typeof n=="string"&&Iy.includes(n)}function Fu(n){return Fy(n)?n:"normal"}function Oy(n,e){const t=Number.isFinite(n)&&n>0?n:1,i=Number.isFinite(e)&&e>0?e:1;return{kHeading:dr.kHeading*t,kCross:dr.kCross*t,overtakeGain:dr.overtakeGain*i,minGap:dr.minGap/i}}function Ou(n){const e=Fu(n),t=Uy[e];return{...t,driverTuning:Oy(t.reaction,t.aggression)}}const By=1e-9;function zy(n,e,t){if(!Number.isFinite(n)||n<=0)return{factor:1,effectiveSkill:1,ratio:1,capped:!1};const i=n,r=t.fullGapRange>0?t.fullGapRange:1,s=Math.max(0,t.maxBoost),a=Math.max(0,t.maxSlow),o=Number.isFinite(t.skillCap)?t.skillCap:1/0,l=Number.isFinite(e)?Xe(e/r,-1,1):0,c=1+(l>=0?s:a)*l,d=i*c,f=Math.min(d,o),u=f/i;return{factor:c,effectiveSkill:f,ratio:u,capped:d>o+By}}const ky=1/60,Gy=240,Hy=4,Vy=.012,ql=.5,Wy=3,Xy=8,Yl=.015;function Bu(n,e,t,i=0){const r=e.points[e.points.length-1],s=t+3+i*2.8;n.vehicle.setState({x:r.position.x+r.normal.x*s,z:r.position.z+r.normal.z*s,vLong:0,vLat:0,yawRate:0})}function $y(n,e,t){const i=Math.ceil(n/2),r=Xe(e*t,.8,2.2),s=[];for(let a=0;a<n;a+=1){const o=Math.floor(a/2),l=a%2;s.push({distance:(i-1-o)*Xy,lineOffset:l===0?-r:r})}return s}function qy(n){return n.player?n.player.id??"player":null}function zu(n,e={}){const t=e.seed??1,i=mi(n.spline,n.road.sampleStep),r=Py(n,i),s=n.road.sampleStep,a=n.road.width/2,o=e.cars&&e.cars.length>0?e.cars:Array.from({length:Hy},(u,p)=>({id:`cpu-${p+1}`})),l=$y(o.length,a,.42),c=e.tier?Ou(e.tier):null,d=Dy(t),f=o.map((u,p)=>{const g=l[p],_=u.lineOffset??g.lineOffset;let x;u.skill!==void 0?x=u.skill:c?x=Xe(c.skill*(1-Yl+2*Yl*d()),.5,1.3):x=.9+.08*d();const h=u.tuning??(c?c.driverTuning:e.driverTuning),v=new Uu({id:u.id,skill:x,lineOffset:_,tuning:h});return v.setSampleStep(s),v.placeOnLine(r,g.distance,_),v});return{line:r,drivers:f,sampleStep:s,halfWidth:a}}function Kl(n){const e=n.vehicle.getState();return{offSurfaceSamples:0,maxCrossTrack:0,straightSum:0,straightCount:0,cornerSum:0,cornerCount:0,maxSpeedDeltaFromReference:0,maxStepDisplacement:0,prevX:e.x,prevZ:e.z}}function Zl(n,e,t){return{id:n.id,skill:n.skill,finishTime:n.finishTime,offSurfaceSamples:e.offSurfaceSamples,maxCrossTrack:e.maxCrossTrack,straightMeanSpeed:e.straightCount>0?e.straightSum/e.straightCount:0,cornerMeanSpeed:e.cornerCount>0?e.cornerSum/e.cornerCount:0,progress:Xe(n.distance/Math.max(t,1),0,1),maxSpeedDeltaFromReference:e.maxSpeedDeltaFromReference,maxStepDisplacement:e.maxStepDisplacement}}function Jl(n,e,t,i,r,s,a,o,l){n.vehicle.step(e,i,t);const c=n.vehicle.getState(),d=Math.hypot(c.x-s.prevX,c.z-s.prevZ);s.maxStepDisplacement=Math.max(s.maxStepDisplacement,d),n.refreshProgress(o),Math.abs(n.centerOffset)>a+1e-6&&l.apply(n.vehicle).contained&&n.refreshProgress(o);const f=Math.abs(n.centerOffset);s.maxCrossTrack=Math.max(s.maxCrossTrack,f),f>a+1e-6&&(s.offSurfaceSamples+=1);const u=n.vehicle.getState();if(s.prevX=u.x,s.prevZ=u.z,r>=Wy){const p=n.speed();Math.abs(n.curvature)>Vy?(s.cornerSum+=p,s.cornerCount+=1):(s.straightSum+=p,s.straightCount+=1)}}function Yy(n,e={}){const t=e.dt&&e.dt>0?e.dt:ky,i=e.seed??1,r=e.maxSeconds??Gy,s=e.windowLowFactor??.75,a=e.windowHighFactor??1.6,o=e.onStep,l=e.sampleEvery&&e.sampleEvery>0?Math.floor(e.sampleEvery):1,c=qy(e),d=e.tier&&c?Ou(e.tier).catchUp:null,f={...e},{line:u,drivers:p,sampleStep:g,halfWidth:_}=zu(n,f),x=Su(n,mi(n.spline,n.road.sampleStep),0),h=p.map(O=>Kl(O)),v=p.map(()=>!1),E=Math.ceil(r/t);let S=0,A=1/0,y=0,m=1/0,M=0,R=0,T=null,L=null;c!==null&&(T=new Uu({id:c,skill:e.player?.skill??Ny}),T.setSampleStep(g),T.placeOnLine(u,0,0),L=Kl(T));for(let O=0;O<E&&!(p.every($=>$.finished)&&(T===null||T.finished));O+=1){if(T!==null&&L!==null&&!T.finished){const $=Xe(T.distance/Math.max(u.length,1),0,1),U=Sn(n,$),X=T.control(u,U,[]);T.distance>=u.length-ql?T.markFinished(S):Jl(T,X,U,t,S,L,_,u,x)}if(d&&T!==null){const $=T.distance;for(const U of p){if(U.finished){U.setCatchUp(1);continue}const X=$-U.distance,Y=zy(U.skill,X,d);U.setCatchUp(Y.ratio),m=Math.min(m,Y.ratio),M=Math.max(M,Y.ratio),Y.capped&&(R+=1)}}const z=p.map(($,U)=>{if($.finished)return v[U]=!0,{throttle:0,brake:0,steer:0,handbrake:!1};const X=Xe($.distance/Math.max(u.length,1),0,1),Y=$.control(u,Sn(n,X),p);return $.distance>=u.length-ql?($.markFinished(S),Bu($,u,_,U),v[U]=!0,{throttle:0,brake:0,steer:0,handbrake:!1}):Y});for(let $=0;$<p.length;$+=1){const U=p[$],X=Xe(U.distance/Math.max(u.length,1),0,1),Y=Sn(n,X);if(v[$]){U.vehicle.step(z[$],t,Y);continue}Jl(U,z[$],Y,t,S,h[$],_,u,x)}if(T!==null){const $=T.speed();for(let U=0;U<p.length;U+=1){if(v[U])continue;const X=Math.abs(p[U].speed()-$);h[U].maxSpeedDeltaFromReference=Math.max(h[U].maxSpeedDeltaFromReference,X),y=Math.max(y,X)}}for(let $=0;$<p.length;$+=1)if(!v[$])for(let U=$+1;U<p.length;U+=1){if(v[U])continue;const X=p[$].position(),Y=p[U].position(),ne=Math.hypot(X.x-Y.x,X.z-Y.z);ne<A&&(A=ne)}o&&O%l===0&&o({step:O,time:S,cars:p.map($=>{const U=$.vehicle.getState();return{x:U.x,z:U.z,yaw:U.yaw,speed:$.speed(),progress:Xe($.distance/Math.max(u.length,1),0,1)}})}),S+=t}const P=p.map((O,W)=>Zl(O,h[W],u.length)),I=T!==null&&L!==null?Zl(T,L,u.length):null,D=[...P].sort((O,W)=>O.finishTime!==null&&W.finishTime!==null?O.finishTime-W.finishTime:O.finishTime!==null?-1:W.finishTime!==null?1:W.progress-O.progress).map(O=>O.id);return{stageId:n.id,seed:i,dt:t,cars:P,finishOrder:D,minSeparation:Number.isFinite(A)?A:1/0,referenceTime:u.referenceTime,window:[s*u.referenceTime,a*u.referenceTime],complete:P.every(O=>O.finishTime!==null),tier:e.tier??null,playerId:c,reference:I,maxSpeedDelta:c===null?0:y,catchUp:d&&c!==null?{minRatio:Number.isFinite(m)?m:1,maxRatio:M,cappedSteps:R}:null}}const Ky=1,Ma=Math.PI*2;function Zy(n,e,t){let i=(e-n)%Ma;return i>Math.PI&&(i-=Ma),i<-Math.PI&&(i+=Ma),n+i*t}function or(n,e,t){return n+(e-n)*t}function Jy(n,e){const t=n.frames;if(t.length===0)return null;const i=t[0],r=t[t.length-1];if(e<=i.time)return i;if(e>=r.time)return r;let s=0,a=t.length-1;for(;s<a;){const u=s+a+1>>1;t[u].time<=e?s=u:a=u-1}const o=t[s],l=t[s+1],c=l.time-o.time,d=c>1e-12?(e-o.time)/c:0,f=o.cars.map((u,p)=>{const g=l.cars[p];return{x:or(u.x,g.x,d),z:or(u.z,g.z,d),yaw:Zy(u.yaw,g.yaw,d),speed:or(u.speed,g.speed,d),progress:or(u.progress,g.progress,d)}});return{step:o.step,time:or(o.time,l.time,d),cars:f}}function Qy(n,e,t,i){return{version:Ky,generator:"apex-rally",stageId:n.stageId,seed:n.seed,dt:n.dt,sampleEvery:Math.max(1,Math.floor(i.sampleEvery)),referenceTime:n.referenceTime,window:[n.window[0],n.window[1]],finishOrder:[...n.finishOrder],splits:t.map(r=>({...r})),frames:e.map(r=>({step:r.step,time:r.time,cars:r.cars.map(s=>({...s}))}))}}class jy{trace;constructor(e){this.trace=e}poseAt(e){return Jy(this.trace,e)}get finishOrder(){return this.trace.finishOrder}get carCount(){return this.trace.frames[0]?.cars.length??0}get duration(){const e=this.trace.frames;return e.length>0?e[e.length-1].time:0}}function Ao(n=13777980){const e=new Un,t=new Mt(new bn(1.8,.7,3.6),new dn({color:n,roughness:.45,metalness:.25}));t.position.y=.75,t.castShadow=!0,e.add(t);const i=new Mt(new bn(1.4,.6,1.6),new dn({color:1845043,roughness:.3,metalness:.4}));i.position.set(0,1.35,-.2),i.castShadow=!0,e.add(i);for(const[r,s]of[[.9,1.25],[-.9,1.25],[.9,-1.25],[-.9,-1.25]]){const a=new Mt(new yr(.36,.36,.28,20),new dn({color:1316893,roughness:.9}));a.rotation.z=Math.PI/2,a.position.set(r,.36,s),a.castShadow=!0,e.add(a)}return e}const Ql=[13777980,3718648,15911244,6274943,12616956,16486972],eb=1/60;function tb(n,e={}){const t=new Go;t.background=new Fe(724499),t.fog=new Vi(724499,90,360);const i=new Yt(58,1,.1,3e3),r=hu(t,{shadowMapSize:1024,timeOfDay:e.timeOfDay??"midday",weather:e.weather??n.weather}),s=e.motion??vy,a=_o(n);t.add(a.group);const o=mi(n.spline,n.road.sampleStep),l=R=>o.sampleAtT(Xe(R,0,1)).position.y,{line:c,drivers:d}=zu(n,{seed:e.seed??7,tier:e.tier}),f=d.map((R,T)=>{const L=Ao(Ql[T%Ql.length]),P=R.vehicle.getState();return L.position.set(P.x,l(Xe(R.distance/Math.max(c.length,1),0,1)),P.z),L.rotation.y=P.yaw,t.add(L),L}),u=e.ghost?new jy(e.ghost):null,p=u?Array.from({length:u.carCount},()=>{const R=Ao(16119285);return R.traverse(T=>{const L=T.material;L&&(L.transparent=!0,L.opacity=.32,L.depthWrite=!1)}),t.add(R),R}):[];function g(){if(!u)return;const R=u.poseAt(h);if(!R)return;const T=Math.min(p.length,R.cars.length);for(let L=0;L<T;L+=1){const P=R.cars[L];p[L].position.set(P.x,l(Xe(P.progress,0,1)),P.z),p[L].rotation.y=P.yaw}}let _=d.map(R=>{const T=R.vehicle.getState();return{x:T.x,z:T.z,y:l(Xe(R.distance/Math.max(c.length,1),0,1)),yaw:T.yaw}}),x=_.map(R=>({...R})),h=0,v=!1,E={shake:0,blur:0};function S(){return d.reduce((R,T)=>T.distance>R.distance?T:R,d[0])}function A(){const R=d.filter(T=>!T.finished);return R.length>0?R:d}function y(R){const T=A();let L=0,P=0,I=0,D=0,O=1/0,W=-1/0,z=1/0,$=-1/0;for(const ce of T){const le=d.indexOf(ce),Me=_[le],re=x[le],we=Me.x+(re.x-Me.x)*R,ke=Me.z+(re.z-Me.z)*R,ve=Me.yaw+(re.yaw-Me.yaw)*R;L+=we,P+=ke,I+=Math.sin(ve),D+=Math.cos(ve),O=Math.min(O,we),W=Math.max(W,we),z=Math.min(z,ke),$=Math.max($,ke)}const U=T.length;L/=U,P/=U;const X=Math.hypot(I,D);if(X<1e-6){const ce=c.sampleAtDistance(S().distance);I=ce.tangent.x,D=ce.tangent.z}else I/=X,D/=X;const Y=Math.max(W-O,$-z),ne=Xe(13+Y*.8,13,46),De=Xe(6+Y*.45,6,20);i.position.set(L-I*ne,De,P-D*ne),i.lookAt(L+I*6,1.2,P+D*6),E=yy(s,Xe(S().speed()/45,0,1));const K=by(h,E.shake);i.position.x+=K.x,i.position.y+=K.y}const m=new k;function M(){i.updateMatrixWorld();let R=0;for(const T of A()){const L=T.vehicle.getState();m.set(L.x,1,L.z).project(i),m.x>=-1&&m.x<=1&&m.y>=-1&&m.y<=1&&m.z>=-1&&m.z<=1&&(R+=1)}return R}return y(1),g(),{scene:t,camera:i,circuitId:n.id,carCount:d.length,world:a,sky:r,get weather(){return r.weather},setWeather(R){return r.setWeather(R).weather},ghostFinishOrder(){return u?u.finishOrder:null},get simulationTime(){return h},get leaderId(){return S().id},get leaderProgress(){return Xe(S().distance/Math.max(c.length,1),0,1)},cameraEffects(){return E},snapshot(){return{time:h,roadHalfWidth:n.road.width/2,leaderId:S().id,onScreen:M(),cars:d.map(R=>{const T=R.vehicle.getState();return{id:R.id,x:T.x,z:T.z,yaw:T.yaw,speed:R.speed(),centerOffset:R.centerOffset,curvature:R.curvature,progress:Xe(R.distance/Math.max(c.length,1),0,1),finished:R.finished}})}},update(R){if(v)return;const T=R>0&&Number.isFinite(R)?R:eb;h+=T;const L=d.map((P,I)=>{if(P.finished)return{throttle:0,brake:.4,steer:0,handbrake:!1};const D=Xe(P.distance/Math.max(c.length,1),0,1),O=P.control(c,Sn(n,D,r.weather),d);return P.distance>=c.length-.5?(P.markFinished(h),Bu(P,c,n.road.width/2,I),{throttle:0,brake:.4,steer:0,handbrake:!1}):O});_=x,x=d.map((P,I)=>{const D=Xe(P.distance/Math.max(c.length,1),0,1),O=Sn(n,D,r.weather);P.vehicle.step(L[I],T,O),P.finished||a.containment.apply(P.vehicle);const W=P.vehicle.getState();return{x:W.x,z:W.z,y:l(D),yaw:W.yaw}}),g()},interpolate(R){if(v)return;const T=Xe(R,0,1);for(let L=0;L<f.length;L+=1){const P=_[L],I=x[L];f[L].position.set(P.x+(I.x-P.x)*T,P.y+(I.y-P.y)*T,P.z+(I.z-P.z)*T),f[L].rotation.y=P.yaw+(I.yaw-P.yaw)*T}y(T)},resize(R,T){const L=R>0?R:1,P=T>0?T:1;i.aspect=L/P,i.updateProjectionMatrix()},dispose(){if(!v){v=!0,vo(a),r.dispose();for(const R of[...f,...p])R.traverse(T=>{const L=T;L.geometry?.dispose(),L.material?.dispose()});t.clear()}}}}const nb=new k(0,4.5,-10),jl=7,ib=1.2;function as(n,e,t){return n+(e-n)*t}function rb(n){n.traverse(e=>{const t=e;t.geometry&&t.geometry.dispose();const i=t.material;if(Array.isArray(i))for(const r of i)r.dispose();else i&&i.dispose()})}function sb(n,e={}){const{scene:t,camera:i,world:r,circuit:s,spline:a,weather:o}=n,l=new Eu,c=Ao(e.color);t.add(c);const d=s.start.position[0],f=s.start.position[2],u=s.start.headingDeg*Math.PI/180,p=P=>a.sampleAtT(Xe(P,0,1)).position.y;let g={...Sr},_=Sn(s,0,o()),x=0,h=l.telemetry(),v={x:d,y:p(0),z:f,yaw:u},E={...v},S=!1;const A=new k,y=new k;function m(P){c.position.set(P.x,P.y,P.z),c.rotation.y=P.yaw}function M(P){A.copy(nb).applyAxisAngle(new k(0,1,0),P.yaw),i.position.set(P.x+A.x,P.y+A.y,P.z+A.z),y.set(P.x+Math.sin(P.yaw)*jl,P.y+ib,P.z+Math.cos(P.yaw)*jl),i.lookAt(y),i.updateMatrixWorld()}function R(P){m(P),M(P)}function T(P,I,D){l.reset({x:P,z:I,yaw:D}),x=r.containment.project(P,I).t,_=Sn(s,x,o()),h=l.telemetry(),v={x:P,y:p(x),z:I,yaw:D},E={...v},R(E)}function L(){T(d,f,u)}return L(),{vehicle:l,mesh:c,get surface(){return _},get progress(){return x},telemetry(){return h},setInput(P){g={...P}},position(){return{x:E.x,z:E.z}},speedKmh(){return h.speedKmh},place(P,I,D=0){T(P,I,D)},reset:L,update(P){if(S)return;v={...E};const I=l.getState(),D=r.containment.project(I.x,I.z);_=Sn(s,D.t,o());const O=e.input?e.input():g;l.step(O,P,_),r.containment.apply(l);const W=l.getState();x=r.containment.project(W.x,W.z).t,E={x:W.x,y:p(x),z:W.z,yaw:W.yaw},h=l.telemetry(),R(E)},interpolate(P){if(S)return;const I=Xe(P,0,1),D={x:as(v.x,E.x,I),y:as(v.y,E.y,I),z:as(v.z,E.z,I),yaw:as(v.yaw,E.yaw,I)};R(D)},dispose(){S||(S=!0,t.remove(c),rb(c))}}}const ab=6,ob="finish";function cb(n,e={}){const{traceEvery:t,checkpoints:i,...r}=e,s=t&&t>0?Math.floor(t):ab,a=(i??n.checkpoints.map(g=>({id:g.id,t:g.t}))).slice().sort((g,_)=>g.t-_.t),o=[],l=[],c=[],d=Yy(n,{...r,sampleEvery:1,onStep:g=>{for(let _=0;_<g.cars.length;_+=1){c[_]===void 0&&(c[_]=0);const x=g.cars[_];for(;c[_]<a.length&&x.progress>=a[c[_]].t;){const h=a[c[_]];l.push({carIndex:_,checkpointId:h.id,progressT:h.t,time:g.time}),c[_]=c[_]+1}}g.step%s===0&&o.push({step:g.step,time:g.time,cars:g.cars.map(_=>({..._}))})}}),f=[],u={};for(const g of d.cars)u[g.id]=[];for(const g of l){const _=d.cars[g.carIndex];if(!_)continue;const x={carId:_.id,checkpointId:g.checkpointId,progressT:g.progressT,time:g.time};f.push(x),u[_.id].push({checkpointId:x.checkpointId,time:x.time,progressT:x.progressT})}for(const g of d.cars){if(g.finishTime===null)continue;const _={carId:g.id,checkpointId:ob,progressT:1,time:g.finishTime};f.push(_),u[g.id].push({checkpointId:_.checkpointId,time:_.time,progressT:_.progressT})}const p=Qy(d,o,f,{sampleEvery:s});return{result:d,trace:p,splitTable:u}}const Ro={tarmac:{tyresGain:.3,tyresPitch:1,timbre:.18},gravel:{tyresGain:.72,tyresPitch:.8,timbre:.78},mud:{tyresGain:.55,tyresPitch:.68,timbre:.92},ice:{tyresGain:.42,tyresPitch:1.18,timbre:.3}},si={idleRate:.5,rpmSpan:2.6,baseGain:.9,baseLoad:.32,rpmWeight:.4},ed={windRoll:.35},lb={gain:.8},qt={rpm01:0,load01:0,speed01:0,slip01:0,surface:"tarmac",impact01:0},Ui={wind01:0,rain01:0},db=200;function ub(n){return Number.isFinite(n)?n*3.6:0}function td(n){return Gt(n/db)}function Gt(n){return!Number.isFinite(n)||n<=0?0:n>=1?1:n}function ai(n,e){return Number.isFinite(n)?n:e}function hb(n){return Ro[n]??Ro.tarmac}function Co(n,e){const t=Gt(ai(n?.rpm01??qt.rpm01,qt.rpm01)),i=Gt(ai(n?.load01??qt.load01,qt.load01)),r=Gt(ai(n?.speed01??qt.speed01,qt.speed01)),s=Gt(ai(n?.slip01??qt.slip01,qt.slip01)),a=Gt(ai(n?.impact01??qt.impact01,qt.impact01)),o=n?.surface??qt.surface,l=hb(o),c=Gt(ai(e?.wind01??Ui.wind01,Ui.wind01)),d=Gt(ai(e?.rain01??Ui.rain01,Ui.rain01)),f=si.baseGain*(si.baseLoad+(1-si.baseLoad)*i)*(1-si.rpmWeight+si.rpmWeight*t),u=si.idleRate+t*si.rpmSpan,p=Gt(s*.85+r*.15),g=Gt(l.tyresGain*p),_=l.tyresPitch*(.92+.16*s),x=Gt(c*(ed.windRoll+(1-ed.windRoll)*r)),h=Gt(d);return{engine:{gain:Gt(f),pitch:u},tyres:{gain:g,pitch:_},ambience:{wind:x,rain:h},impacts:{gain:Gt(a*lb.gain),pitch:1},surface:l===Ro[o]?o:"tarmac"}}function fb(){return Co(qt,Ui)}class pb{smoothing;live;initialised=!1;constructor(e={}){this.smoothing=Number.isFinite(e.smoothing)&&e.smoothing>=0?e.smoothing:12,this.live=fb()}target(e,t){return Co(e,t)}get current(){return this.live}step(e,t,i){const r=Co(e,t),s=this.initialised?1-Math.exp(-this.smoothing*Math.max(0,i)):1;return this.live.engine.gain+=(r.engine.gain-this.live.engine.gain)*s,this.live.engine.pitch+=(r.engine.pitch-this.live.engine.pitch)*s,this.live.tyres.gain+=(r.tyres.gain-this.live.tyres.gain)*s,this.live.tyres.pitch+=(r.tyres.pitch-this.live.tyres.pitch)*s,this.live.ambience.wind+=(r.ambience.wind-this.live.ambience.wind)*s,this.live.ambience.rain+=(r.ambience.rain-this.live.ambience.rain)*s,this.live.impacts.gain+=(r.impacts.gain-this.live.impacts.gain)*s,this.live.impacts.pitch=r.impacts.pitch,this.live.surface=r.surface,this.initialised=!0,this.live}reset(e=qt,t=Ui){return this.initialised=!1,this.step(e,t,0)}}const Pi={refDistance:8,maxDistance:220,rolloff:1.4};function Yn(n,e){return Number.isFinite(n)?n:e}function mb(n,e,t){return!Number.isFinite(n)||n<=e?e:n>=t?t:n}function gb(n,e={}){const t=Yn(e.refDistance??Pi.refDistance,Pi.refDistance),i=Yn(e.maxDistance??Pi.maxDistance,Pi.maxDistance),r=Yn(e.rolloff??Pi.rolloff,Pi.rolloff),s=Yn(n,0);if(s<=t||i<=t)return 1;if(s>=i)return 0;const a=t/(t+r*(s-t)),o=1-(s-t)/(i-t);return mb(a*o,0,1)}function xb(n,e){return Math.atan2(e.x-n.x,e.z-n.z)}function nd(n,e,t){const i=e??n,r=e?xb(e,n):0;return{x:Yn(i.x,0),y:Yn(i.y??0,0),z:Yn(i.z,0),yaw:Yn(r,0)}}const Ls={muted:!1,volume:.8},_b="apex.audio.settings";function vb(n,e){return Number.isFinite(n)?n<=0?0:n>=1?1:n:e}function ku(n){return{muted:n?.muted===!0,volume:vb(n?.volume??Ls.volume,Ls.volume)}}function Sb(n){let e=null;return{read:()=>e?{...e}:null,write:t=>{e={muted:t.muted,volume:t.volume}}}}function Mb(n,e=_b){return{read(){try{const t=n.getItem(e);if(t===null||t==="")return null;const i=JSON.parse(t);return typeof i!="object"||i===null?null:i}catch{return null}},write(t){try{n.setItem(e,JSON.stringify({muted:t.muted,volume:t.volume}))}catch{}}}}function yb(n){if(!n)return{...Ls};try{return ku(n.read())}catch{return{...Ls}}}function Gu(n,e){const t=ku(e);try{n?.write(t)}catch{}return t}function bb(n,e,t){return Gu(n,{...e,muted:t})}function Eb(n,e,t){return Gu(n,{...e,volume:t})}const wb=5,Tb=4,Ab=.6;function id(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():0}function Pt(n,e){!n||!Number.isFinite(e)||(n.value=e)}function rd(){const n={available:!1,unlocked:!1,buses:0,activeVoices:0,updates:0,updateCostMs:0};return{available:!1,unlocked:!1,unlock(){},setAssets(){},decode:()=>Promise.resolve(null),setSettings(){},setOpponents(){},update(){},stats:()=>({...n}),dispose(){}}}function Di(n,e,t){if(!e||typeof n.createBufferSource!="function")return null;let i;try{i=n.createBufferSource()}catch{return null}i.buffer=e,i.loop=!0,Pt(i.playbackRate,1),i.connect(t);try{i.start(0)}catch{return null}return i}function Rb(n,e={}){const t=n?.AudioContext??n?.webkitAudioContext;if(typeof t!="function")return rd();let i;try{i=new t}catch{return rd()}const r={...e.assets??{}},s=Math.max(0,Math.floor(Number.isFinite(e.maxOpponents)?e.maxOpponents:Tb)),a=Number.isFinite(e.opponentVolume)?e.opponentVolume:Ab,o=i.createGain();o.connect(i.destination);const l=i.createGain(),c=i.createGain(),d=i.createGain(),f=i.createGain(),u=i.createGain();for(const y of[l,c,d,f,u])y.connect(o),y.gain.value=0;o.gain.value=0;const p=[];if(typeof i.createPanner=="function")for(let y=0;y<s;y+=1){const m=i.createPanner();m.panningModel="HRTF",m.distanceModel="inverse",m.refDistance=10,m.maxDistance=220,m.rolloffFactor=0;const M=i.createGain();M.gain.value=0,m.connect(M),M.connect(o),p.push({panner:m,gain:M,source:null,x:0,y:0,z:0,positioned:!1})}let g=!1,_=!1,x=0,h=0;const v={engine:null,tyres:null,wind:null,rain:null,impact:null};function E(y){const m=i.listener;if(!m)return;const M=Math.sin(y.yaw),R=Math.cos(y.yaw);typeof m.setPosition=="function"?m.setPosition(y.x,y.y,y.z):(Pt(m.positionX,y.x),Pt(m.positionY,y.y),Pt(m.positionZ,y.z)),typeof m.setOrientation=="function"&&m.setOrientation(M,0,R,0,1,0)}function S(y){return y.positioned?{x:y.x,y:y.y,z:y.z}:null}function A(){v.engine||(v.engine=Di(i,r.engine,l)),v.tyres||(v.tyres=Di(i,r.tyres,c)),v.wind||(v.wind=Di(i,r.wind,d)),v.rain||(v.rain=Di(i,r.rain,f)),v.impact||(v.impact=Di(i,r.impact,u));for(const y of p)y.source||(y.source=Di(i,r.opponent??r.engine,y.panner))}return{available:!0,get unlocked(){return g},unlock(){if(!(_||g)){try{i.resume?.()}catch{}A(),g=!0}},setAssets(y){_||(Object.assign(r,y),g&&A())},decode(y){if(_||typeof i.decodeAudioData!="function")return Promise.resolve(null);try{return Promise.resolve(i.decodeAudioData(y)).catch(()=>null)}catch{return Promise.resolve(null)}},setSettings(y){Pt(o.gain,y.muted?0:y.volume)},setOpponents(y){for(let m=0;m<p.length;m+=1){const M=p[m],R=y[m];if(!R){M.positioned=!1,sd(M);continue}M.x=Number.isFinite(R.x)?R.x:0;const T=R.y??0;M.y=Number.isFinite(T)?T:0,M.z=Number.isFinite(R.z)?R.z:0,M.positioned=!0,typeof M.panner.setPosition=="function"?M.panner.setPosition(M.x,M.y,M.z):(Pt(M.panner.positionX,M.x),Pt(M.panner.positionY,M.y),Pt(M.panner.positionZ,M.z))}if(y.length===0)for(const m of p)m.positioned=!1},update(y,m){if(_||!g)return;const M=id();Pt(l.gain,y.engine.gain),Pt(c.gain,y.tyres.gain),Pt(d.gain,y.ambience.wind),Pt(f.gain,y.ambience.rain),Pt(u.gain,y.impacts.gain),Pt(v.engine?.playbackRate,y.engine.pitch),Pt(v.tyres?.playbackRate,y.tyres.pitch),E(m);const R=(y.engine.gain+y.tyres.gain)*.5;for(const T of p){const L=S(T);if(!L||!T.source){sd(T);continue}const P=Math.hypot(L.x-m.x,L.z-m.z);Pt(T.gain.gain,gb(P)*a*R)}x+=1,h=Math.max(0,id()-M)},stats(){let y=0;for(const m of[v.engine,v.tyres,v.wind,v.rain,v.impact])m&&(y+=1);for(const m of p)m.source&&m.positioned&&(y+=1);return{available:!0,unlocked:g,buses:wb,activeVoices:y,updates:x,updateCostMs:h}},dispose(){if(_)return;_=!0;const y=[v.engine,v.tyres,v.wind,v.rain,v.impact,...p.map(m=>m.source)];for(const m of y)try{m?.stop(),m?.disconnect()}catch{}try{i.close?.()}catch{}g=!1}}}function sd(n){Pt(n.gain.gain,0)}const Cb={engine:"engine",tyres:"tyres",tyre:"tyres",tires:"tyres",tire:"tyres",wind:"wind",rain:"rain",impact:"impact",opponent:"opponent"};function Lb(n){const e=[];for(const t of n.assets??[]){if(t.kind!=="audio")continue;const i=Cb[t.logicalName.toLowerCase()];i&&e.push({bus:i,logicalName:t.logicalName,url:t.url})}return e}function Hu(n,e){if(/^[a-z][a-z0-9+.-]*:\/\//i.test(n))return n;const t=n.replace(/^\/+/,"");try{return new URL(t,e).href}catch{return n}}async function Pb(n){const e=await fetch(n);if(!e.ok)throw new Error(`audio asset ${n}: HTTP ${e.status}`);return e.arrayBuffer()}async function Db(n,e,t={}){const i=t.fetcher??Pb,r=t.base??(typeof document<"u"?document.baseURI:"http://localhost/"),s={};return await Promise.all(Lb(n).map(async a=>{try{const o=await i(Hu(a.url,r)),l=await e(o);l&&(s[a.bus]=l)}catch{}})),s}const Ib=.15;function Vu(n){return Number.isFinite(n)?Math.min(1,Math.max(0,n)):0}function Nb(n,e){if(!Number.isFinite(n))return 0;const t=Math.min(.95,Math.max(0,e)),i=Math.abs(n);if(i<=t)return 0;const r=(i-t)/(1-t);return Math.sign(n)*Vu(r)}function Ub(n){return!n||!n.connected?null:{connected:!0,buttons:n.buttons,axes:n.axes}}function Fb(n){return typeof n=="function"?n():n}function Ob(n,e=gi,t={}){const i=wu();if(!n||!n.connected)return i;const r=t.deadzone??Ib,s=Fb(e);for(const a of Object.keys(s))for(const o of s[a])if(o.device==="gamepad")if(o.kind==="axis"){const l=Number(o.code);if(!Number.isInteger(l))continue;const c=Nb(n.axes[l]??0,r);a==="steerLeft"?i.steerLeft=Math.max(i.steerLeft,Math.max(0,-c)):a==="steerRight"?i.steerRight=Math.max(i.steerRight,Math.max(0,c)):i[a]=Math.max(i[a],Math.max(0,c))}else{const l=Number(o.code);if(!Number.isInteger(l))continue;const c=n.buttons[l];if(!c)continue;const d=c.pressed?1:Vu(c.value);i[a]=Math.max(i[a],d)}return i}function Bb(n){if(!n)return null;for(const e of n){const t=Ub(e);if(t)return t}return null}const zb={steer:0,throttle:0,brake:0,handbrake:!1};function ad(n){return Number.isFinite(n)?Math.min(1,Math.max(0,n)):0}function kb(n,e){return!Number.isFinite(n)||!Number.isFinite(e)||e<=0?0:Math.min(1,Math.max(-1,n/e))}function Gb(n){return{throttle:ad(n.throttle),brake:ad(n.brake),steer:Math.min(1,Math.max(-1,Number.isFinite(n.steer)?n.steer:0)),handbrake:!!n.handbrake}}function ya(n){return n.throttle===0&&n.brake===0&&n.steer===0&&!n.handbrake}function Hb(n){let e=0,t=0,i=!1,r=0;for(const s of n)e=Math.max(e,s.throttle),t=Math.max(t,s.brake),i=i||s.handbrake,Math.abs(s.steer)>Math.abs(r)&&(r=s.steer);return{throttle:e,brake:t,steer:r,handbrake:i}}function Vb(){if(typeof navigator>"u"||typeof navigator.getGamepads!="function")return null;try{return Bb(navigator.getGamepads())}catch{return null}}function Wb(n={}){let e=yo(n.bindings??gi);const t=n.deadzone??void 0;let i=null;if(n.keyboardTarget!==null){const o=n.keyboardTarget??(typeof window<"u"?window:null);o&&(i=Lu(o,()=>e))}const r=n.gamepadState??Vb,s=n.touch??null;let a="none";return{get activeDevice(){return a},getBindings:()=>e,setBindings:o=>{e=yo(o)},read:()=>{const o=i?i.read():Sr,l=Tu(Ob(r(),e,t===void 0?{}:{deadzone:t})),c=s?s.read():Sr,d=!ya(o),f=!ya(l);return!ya(c)?a="touch":f?a="gamepad":d&&(a="keyboard"),Hb([o,l,c])},dispose:()=>{i?.dispose(),i=null,s?.dispose()}}}const os="#0c1016",Lo={default:{id:"default",label:"Default",colors:{fg:"#eaf2ff",muted:"#a9bdd6",accent:"#7fd0ff",good:"#6ee7a0",bad:"#ff8f6b",panelBg:os}},deuteranopia:{id:"deuteranopia",label:"Deuteranopia (red–green)",colors:{fg:"#eef4ff",muted:"#bcc9dd",accent:"#d9e6ff",good:"#56b4ff",bad:"#ffc046",panelBg:os}},protanopia:{id:"protanopia",label:"Protanopia (red–green)",colors:{fg:"#eef4ff",muted:"#bcc9dd",accent:"#d9e6ff",good:"#3ec9f0",bad:"#ffc046",panelBg:os}},tritanopia:{id:"tritanopia",label:"Tritanopia (blue–yellow)",colors:{fg:"#f3f6ff",muted:"#c2ccdd",accent:"#ffd6e7",good:"#4fd67f",bad:"#ff7ab0",panelBg:os}}};function Xb(n){const e=(Lo[n]??Lo.default).colors;return{"--apex-fg":e.fg,"--apex-muted":e.muted,"--apex-accent":e.accent,"--apex-good":e.good,"--apex-bad":e.bad}}function $b(n){try{return n()?.matches??!1}catch{return!1}}function qb(n,e){const{reducedMotion:t,colorBlindMode:i,textScale:r}=n.accessibility;return{dataset:{motion:Nu(t,e),palette:i,textScale:r.toFixed(2)},cssVars:{"--apex-text-scale":String(r),...Xb(i)}}}function Yb(n,e){for(const[t,i]of Object.entries(e.dataset))n.dataset[t]=i;for(const[t,i]of Object.entries(e.cssVars))n.style.setProperty(t,i)}function od(n,e,t){Yb(n.documentElement,qb(e,t))}const Kb=`
.apex-motion-blur {
  position: fixed; inset: 0; z-index: 15; pointer-events: none;
  backdrop-filter: blur(var(--apex-motion-blur, 0px));
  -webkit-backdrop-filter: blur(var(--apex-motion-blur, 0px));
  -webkit-mask-image: radial-gradient(ellipse at center, transparent 45%, #000 100%);
  mask-image: radial-gradient(ellipse at center, transparent 45%, #000 100%);
}
html[data-motion="reduced"] .apex-motion-blur { display: none; }
`;function Zb(n,e=document){const t=e.createElement("style");t.textContent=Kb;const i=e.createElement("div");return i.className="apex-motion-blur",i.setAttribute("aria-hidden","true"),n.append(t,i),{element:i,setStrength(r){const s=Number.isFinite(r)?Math.min(8,Math.max(0,r)):0;i.style.setProperty("--apex-motion-blur",`${s.toFixed(2)}px`)},dispose(){t.remove(),i.remove()}}}const Jb=`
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
`;function Qb(n,e=document){const t=e.createElement("style");t.textContent=Jb;const i=e.createElement("div");i.className="apex-touch",i.setAttribute("role","group"),i.setAttribute("aria-label","Touch driving controls");const r=e.createElement("div");r.className="apex-touch__steer",r.setAttribute("role","slider"),r.setAttribute("aria-label","Steering"),r.setAttribute("aria-valuemin","-1"),r.setAttribute("aria-valuemax","1"),r.setAttribute("aria-valuenow","0");const s=e.createElement("div");s.className="apex-touch__knob",r.append(s);const a={...zb};let o=null;const l=()=>{r.setAttribute("aria-valuenow",a.steer.toFixed(2)),s.style.transform=`translate(calc(-50% + ${a.steer*30}%), -50%)`},c=_=>{const x=r.getBoundingClientRect(),h=x.width/2||1;a.steer=kb(_.clientX-(x.left+x.width/2),h),l()},d=_=>{o=_.pointerId,r.setPointerCapture?.(_.pointerId),c(_),_.preventDefault()},f=_=>{o===_.pointerId&&c(_)},u=_=>{o===_.pointerId&&(o=null,a.steer=0,l())};r.addEventListener("pointerdown",d),r.addEventListener("pointermove",f),r.addEventListener("pointerup",u),r.addEventListener("pointercancel",u),r.addEventListener("lostpointercapture",u);const p=e.createElement("div");p.className="apex-touch__btns";const g=(_,x,h)=>{const v=e.createElement("button");v.type="button",v.className=`apex-touch__btn ${x}`,v.textContent=_;const E=A=>{v.setPointerCapture?.(A.pointerId),h(!0),A.preventDefault()},S=()=>h(!1);return v.addEventListener("pointerdown",E),v.addEventListener("pointerup",S),v.addEventListener("pointercancel",S),v.addEventListener("pointerleave",S),v.addEventListener("lostpointercapture",S),v};return p.append(g("Throttle","apex-touch__btn--throttle",_=>{a.throttle=_?1:0}),g("Brake","apex-touch__btn--brake",_=>{a.brake=_?1:0}),g("Handbrake","apex-touch__btn--handbrake",_=>{a.handbrake=_})),i.append(t,r,p),i.hidden=!0,n.append(i),l(),{element:i,setVisible(_){i.hidden=!_},read:()=>Gb(a),dispose(){a.steer=0,a.throttle=0,a.brake=0,a.handbrake=!1,i.remove()}}}const jb=`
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
`;function gt(n,e,t,i){const r=n.createElement(e);return t&&(r.className=t),i!==void 0&&(r.textContent=i),r}function cd(n,e,t){return e.map(i=>{const r=n.createElement("option");return r.value=i,r.textContent=t(i),r})}function e1(n,e){const t=e.doc??n.ownerDocument??document;let i=e.settings,r=null,s="";qi(t);const a=t.createElement("style");a.textContent=jb;const o=gt(t,"div","apex-settings-root apex-shell"),l="apex-settings-panel",c=gt(t,"button","apex-settings__toggle","Settings");c.type="button",c.setAttribute("aria-expanded","false"),c.setAttribute("aria-controls",l);const d=gt(t,"section","apex-settings");d.id=l,d.setAttribute("role","region"),d.setAttribute("aria-label","Settings"),d.hidden=!0;const f=gt(t,"h2",void 0,"Settings"),u=gt(t,"label");u.append(gt(t,"span",void 0,"Reduced motion"));const p=t.createElement("select");p.append(...cd(t,Qo,U=>U==="auto"?"System default":U==="on"?"On":"Off")),u.append(p);const g=gt(t,"label");g.append(gt(t,"span",void 0,"Colour vision"));const _=t.createElement("select");_.append(...cd(t,Du,U=>Lo[U].label)),g.append(_);const x=gt(t,"label"),h=gt(t,"span",void 0,"Text size"),v=t.createElement("input");v.type="range",v.min=String(bo*100),v.max=String(Eo*100),v.step="10";const E=gt(t,"output",void 0,"100%");x.append(h,v,E);const S=gt(t,"fieldset");S.append(gt(t,"legend",void 0,"Controls"));const A=gt(t,"div"),y=gt(t,"p","apex-settings__conflict");y.setAttribute("role","status"),y.setAttribute("aria-live","polite"),S.append(A,y);const m=gt(t,"div","apex-settings__actions"),M=gt(t,"button",void 0,"Reset controls");M.type="button";const R=gt(t,"button",void 0,"Close");R.type="button",m.append(M,R);const T=gt(t,"p","apex-sr-only","Tab moves through settings in order. Activate a control's key button, then press the key to bind it. Escape closes the panel.");d.append(f,u,g,x,S,m,T),o.append(a,c,d),n.append(o);const L=U=>{i=U,e.onChange(U),D()},P=()=>{A.replaceChildren();for(const U of Tr){const X=gt(t,"div","apex-bind-row");X.append(gt(t,"span","apex-bind-row__name",rr[U]));for(const Y of i.input.bindings[U])if(Y.device==="keyboard"){const ne=gt(t,"button","apex-bind",ar(Y));ne.type="button",ne.setAttribute("aria-label",`Rebind ${rr[U]} (currently ${ar(Y)})`),ne.addEventListener("click",()=>z(U,ne)),X.append(ne)}else{const ne=gt(t,"span","apex-bind apex-bind--pad",ar(Y));ne.setAttribute("aria-hidden","true"),X.append(ne)}A.append(X)}},I=()=>{const U=WM(i.input.bindings);if(U.length>0){y.setAttribute("data-conflicts",String(U.length)),y.textContent=U.map(X=>`${ar(X.binding)} is bound to ${X.actions.map(Y=>rr[Y]).join(" and ")}.`).join(" ");return}if(s){y.setAttribute("data-conflicts","1"),y.textContent=s;return}y.textContent="",y.setAttribute("data-conflicts","0")},D=()=>{p.value=i.accessibility.reducedMotion,_.value=i.accessibility.colorBlindMode,v.value=String(Math.round(i.accessibility.textScale*100)),E.textContent=`${Math.round(i.accessibility.textScale*100)}%`,P(),I()},O=()=>{r&&(t.removeEventListener("keydown",W,!0),r.button.classList.remove("is-capturing"),r=null,P())};function W(U){if(!r)return;U.preventDefault(),U.stopPropagation();const{action:X}=r;if(O(),U.key==="Escape")return;const Y={device:"keyboard",kind:"button",code:U.code},ne=XM(i.input.bindings,Y,X);s=ne.length>0?`Conflict resolved: ${ar(Y)} was reassigned to ${rr[X]} from ${ne.map(K=>rr[K]).join(", ")}.`:"";const De=$M(i.input.bindings,X,Y);L({...i,input:{...i.input,bindings:De}})}const z=(U,X)=>{O(),r={action:U,button:X},X.textContent="Press a key…",X.classList.add("is-capturing"),t.addEventListener("keydown",W,!0)},$=U=>{d.hidden=!U,c.setAttribute("aria-expanded",U?"true":"false"),U?p.focus():(O(),c.focus())};return c.addEventListener("click",()=>$(d.hidden)),R.addEventListener("click",()=>$(!1)),d.addEventListener("keydown",U=>{U.key==="Escape"&&!r&&$(!1)}),p.addEventListener("change",()=>L({...i,accessibility:{...i.accessibility,reducedMotion:p.value}})),_.addEventListener("change",()=>L({...i,accessibility:{...i.accessibility,colorBlindMode:_.value}})),v.addEventListener("input",()=>L({...i,accessibility:{...i.accessibility,textScale:Math.min(Eo,Math.max(bo,Number(v.value)/100))}})),M.addEventListener("click",()=>{s="",L({...i,input:{...i.input,bindings:Cu()}})}),D(),{element:o,update(U){i=U,D()},dispose(){O(),o.remove()}}}const t1=`
.apex-frame-budget {
  position: fixed; top: max(8px, env(safe-area-inset-top)); left: max(8px, env(safe-area-inset-left));
  z-index: 30; pointer-events: none; padding: 6px 10px; border-radius: 8px;
  background: rgba(9, 13, 20, .82); border: 1px solid rgba(150, 196, 255, .3);
  color: #eaf2ff; font: 12px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace;
  white-space: nowrap; max-width: calc(100vw - 16px); overflow: hidden; text-overflow: ellipsis;
}
.apex-frame-budget[hidden] { display: none !important; }
.apex-frame-budget[data-frame-budget="over"] { border-color: #ff9b6b; }
`;function n1(n,e,t){const i=n.p50>0?1e3/n.p50:0,r=n.ok?"within":"OVER",s=[`frame budget ${n.budgetMs.toFixed(1)} ms`,`${i.toFixed(0)} fps`,`p50 ${n.p50.toFixed(1)} ms`,`p95 ${n.p95.toFixed(1)} ms`,`${n.overBudget}/${n.samples} over`,`${n.spikes}/${n.samples} spikes (${(n.spikeRatio*100).toFixed(1)}%)`,`${r} · ${e}`];return t&&s.push(`calls ${t.drawCalls} · tris ${t.triangles} · geo ${t.geometries} · tex ${t.textures}`),s.join(" · ")}function i1(n,e,t){return{"data-frame-budget":n.ok?"ok":"over","data-preset":e,"data-p50-ms":n.p50.toFixed(2),"data-p95-ms":n.p95.toFixed(2),"data-max-ms":n.max.toFixed(2),"data-budget-ms":n.budgetMs.toFixed(2),"data-over-budget":String(n.overBudget),"data-spikes":String(n.spikes),"data-spike-ratio":n.spikeRatio.toFixed(4),"data-spike-budget":Ox(n)?"ok":"over","data-samples":String(n.samples),"data-draw-calls":String(t?.drawCalls??0),"data-triangles":String(t?.triangles??0),"data-memory-geometries":String(t?.geometries??0),"data-memory-textures":String(t?.textures??0)}}function r1(n,e,t,i,r){const s=n1(t,i,r);n.textContent!==s&&(n.textContent=s);for(const[a,o]of Object.entries(i1(t,i,r)))e.setAttribute(a,o)}function ba(n,e,t){const i=n.createElement(e);return t&&(i.className=t),i}function s1(n,e){const t=ba(e,"style");t.textContent=t1;const i=ba(e,"div","apex-frame-budget");i.setAttribute("data-testid","apex-frame-budget"),i.setAttribute("aria-hidden","true"),i.hidden=!0;const r=ba(e,"span","apex-frame-budget__text");r.textContent="frame budget warming up…",i.append(t,r),n.append(i);let s=!1;return{element:i,get visible(){return s},update(a,o,l){r1(r,i,a,o,l)},setVisible(a){s=a,i.hidden=!a},dispose(){i.remove(),s=!1}}}const ld=["Brake before the corner, throttle through it.","Lift on the entry, commit on the exit.","Left-foot braking rotates the car.","Trust the co-driver — the calls are early on purpose.","Cut the apex; the rally line is rarely the shortest.","Handbrake for hairpins, not for everything."],a1=`
.apex-loading {
  position: fixed; inset: 0; z-index: 40;
  display: grid; place-items: center;
  padding: calc(var(--gutter) + var(--safe-t)) var(--gutter) calc(var(--gutter) + var(--safe-b));
  background: var(--apex-scrim);
  background-image: var(--apex-grad-vignette);
  color: var(--apex-fg, #eaf2ff);
  opacity: 1;
  transition: opacity var(--dur-slow) var(--ease-out);
}
.apex-loading[hidden] { display: none !important; }
.apex-loading.is-hiding { opacity: 0; pointer-events: none; }
.apex-loading__panel {
  width: min(92vw, 520px); display: grid; gap: var(--space-4);
  background: var(--apex-glass-strong); border: 1px solid var(--apex-hairline-strong);
  border-radius: var(--radius-lg); padding: var(--space-6);
  box-shadow: var(--shadow-2); text-align: center;
  animation: apex-shell-rise var(--dur-slow) var(--ease-swift) both;
}
.apex-loading__brand {
  font-family: var(--apex-font-display); text-transform: uppercase;
  letter-spacing: 0.22em; font-size: var(--fs-2xl); font-weight: 800; margin: 0;
}
.apex-loading__status { margin: 0; color: var(--apex-muted, #a9bdd6); font-size: var(--fs-sm); }
.apex-loading__bar {
  position: relative; height: 6px; border-radius: var(--radius-pill);
  background: rgba(150, 196, 255, 0.16); overflow: hidden;
}
.apex-loading__bar::after {
  content: ""; position: absolute; inset: 0 auto 0 0; width: 38%;
  border-radius: inherit; background: var(--apex-grad-amber);
  animation: apex-loading-sweep 1.1s var(--ease-out) infinite;
}
.apex-loading__tip { margin: 0; color: var(--apex-fg, #eaf2ff); font-size: var(--fs-sm); opacity: 0.9; }
.apex-loading__tip::before {
  content: "TIP"; display: block; font-size: var(--fs-2xs); letter-spacing: 0.22em;
  color: var(--apex-amber); margin-bottom: var(--space-1);
}
@keyframes apex-loading-sweep {
  0% { transform: translateX(-120%); }
  100% { transform: translateX(300%); }
}
@keyframes apex-shell-rise {
  from { opacity: 0; transform: translateY(10px) scale(0.99); }
  to { opacity: 1; transform: none; }
}
html[data-motion="reduced"] .apex-loading__bar::after,
html[data-motion="reduced"] .apex-loading__panel {
  animation: none !important;
}
html[data-motion="reduced"] .apex-loading__bar::after {
  width: 100%; opacity: 0.6;
}
@media (prefers-reduced-motion: reduce) {
  .apex-loading__bar::after, .apex-loading__panel { animation: none !important; }
  .apex-loading__bar::after { width: 100%; opacity: 0.6; }
}
`;function oi(n,e,t,i){const r=n.createElement(e);return t&&(r.className=t),i!==void 0&&(r.textContent=i),r}function o1(n,e=document){qi(e);const t=oi(e,"style");t.textContent=a1;const i=oi(e,"div","apex-loading apex-shell");i.setAttribute("data-testid","apex-loading"),i.setAttribute("aria-busy","true"),i.hidden=!0;const r=oi(e,"div","apex-loading__panel"),s=oi(e,"h1","apex-loading__brand","Apex Rally"),a=oi(e,"p","apex-loading__status","Loading…");a.setAttribute("role","status"),a.setAttribute("aria-live","polite"),a.setAttribute("aria-atomic","true");const o=oi(e,"div","apex-loading__bar");o.setAttribute("role","progressbar"),o.setAttribute("aria-label","Loading");const l=oi(e,"p","apex-loading__tip");r.append(s,a,o,l),i.append(t,r),n.append(i);let c=0,d=null;function f(){l.textContent=ld[c%ld.length]}function u(g){d!==null&&(clearTimeout(d),d=null),a.textContent=g??"Loading…",f(),c+=1,i.hidden=!1,i.classList.remove("is-hiding"),i.setAttribute("aria-busy","true")}function p(){if(i.hidden)return;i.classList.add("is-hiding"),i.setAttribute("aria-busy","false"),d=window.setTimeout(()=>{i.hidden=!0,i.classList.remove("is-hiding"),d=null},340)}return{element:i,get visible(){return!i.hidden},show:u,hide:p,dispose(){d!==null&&clearTimeout(d),i.remove()}}}const c1=`
.apex-pause {
  position: fixed; inset: 0; z-index: 35;
  display: grid; place-items: center;
  padding: calc(var(--gutter) + var(--safe-t)) var(--gutter) calc(var(--gutter) + var(--safe-b));
  background: var(--apex-scrim);
  backdrop-filter: blur(6px);
}
.apex-pause[hidden] { display: none !important; }
.apex-pause__panel {
  width: min(92vw, 420px); display: grid; gap: var(--space-4);
  background: var(--apex-glass-strong); border: 1px solid var(--apex-hairline-strong);
  border-radius: var(--radius-lg); padding: var(--space-6);
  box-shadow: var(--shadow-2);
  animation: apex-pause-in var(--dur) var(--ease-swift) both;
}
.apex-pause__title {
  margin: 0; font-family: var(--apex-font-display); text-transform: uppercase;
  letter-spacing: 0.16em; font-size: var(--fs-2xl); font-weight: 800;
}
.apex-pause__sub { margin: 0; color: var(--apex-muted, #a9bdd6); font-size: var(--fs-sm); }
.apex-pause__actions { display: grid; gap: var(--space-2); }
.apex-pause__hint {
  margin: 0; color: var(--apex-muted, #a9bdd6); font-size: var(--fs-2xs);
  letter-spacing: 0.04em; text-align: center;
}
@keyframes apex-pause-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}
html[data-motion="reduced"] .apex-pause__panel { animation: none !important; }
@media (prefers-reduced-motion: reduce) {
  .apex-pause__panel { animation: none !important; }
}
`;function rn(n,e,t,i){const r=n.createElement(e);return t&&(r.className=t),i!==void 0&&(r.textContent=i),r}function l1(n,e,t=document){qi(t);const i=rn(t,"style");i.textContent=c1;const r=rn(t,"div","apex-pause apex-shell");r.setAttribute("data-testid","apex-pause"),r.hidden=!0;const s=rn(t,"div","apex-pause__panel");s.setAttribute("role","dialog"),s.setAttribute("aria-modal","true"),s.setAttribute("aria-labelledby","apex-pause-title");const a=rn(t,"h2","apex-pause__title","Paused");a.id="apex-pause-title";const o=rn(t,"p","apex-pause__sub","Stage time is stopped."),l=rn(t,"div","apex-pause__actions"),c=rn(t,"button","apex-btn apex-btn--primary","Resume"),d=rn(t,"button","apex-btn","Restart stage"),f=rn(t,"button","apex-btn","Settings"),u=rn(t,"button","apex-btn apex-btn--ghost","Quit to menu");for(const E of[c,d,f,u])E.type="button",l.append(E);const p=rn(t,"p","apex-pause__hint","Esc resumes · R restarts · Q quits");s.append(a,o,l,p),r.append(i,s),n.append(r);let g=null;const _=()=>[c,d,f,u];function x(E){if(!r.hidden&&E.key==="Tab"){const S=_(),A=S[0],y=S[S.length-1];E.shiftKey&&t.activeElement===A?(E.preventDefault(),y.focus()):!E.shiftKey&&t.activeElement===y&&(E.preventDefault(),A.focus());return}}c.addEventListener("click",()=>e.onResume()),d.addEventListener("click",()=>e.onRestart()),f.addEventListener("click",()=>e.onSettings()),u.addEventListener("click",()=>e.onQuit());function h(){r.hidden&&(g=t.activeElement instanceof HTMLElement?t.activeElement:null,r.hidden=!1,c.focus())}function v(){r.hidden||(r.hidden=!0,(g&&t.contains(g)?g:t.body)?.focus())}return r.addEventListener("keydown",x),{element:r,get visible(){return!r.hidden},open:h,close:v,dispose(){r.removeEventListener("keydown",x),r.remove()}}}const Wu=document.getElementById("app");if(!(Wu instanceof HTMLCanvasElement))throw new Error('Apex Rally boot failed: <canvas id="app"> not found.');const cs=Wu;function d1(){const n=navigator;return{deviceMemory:n.deviceMemory,hardwareConcurrency:n.hardwareConcurrency}}function u1(){try{return Mb(window.localStorage)}catch{return Sb()}}function h1(){try{const n=document.createElement("canvas"),e=cu(n),t=ul(e);return e?.getExtension("WEBGL_lose_context")?.loseContext(),t}catch{return ul(null)}}function f1(){return new URLSearchParams(location.search).get("forceUnsupported")==="1"?wx():Ax(h1(),d1())}function dd(n){document.body.setAttribute("data-support","unsupported");const e=document.getElementById("support")??document.body;QM(e,n),window.apexStage={support:n}}function p1(){try{return window.localStorage}catch{return null}}function m1(n){const e=Rx(n);document.body.setAttribute("data-support",n.level),cs.setAttribute("data-support",n.level),document.body.setAttribute("data-quality",e.id),cs.setAttribute("data-quality",e.id);const t=hy(p1());let i=t.load();const s=$b(()=>typeof window.matchMedia=="function"?window.matchMedia("(prefers-reduced-motion: reduce)"):null),a=Q=>{i=Q,t.save(Q),od(document,Q,s),c.setBindings(Q.input.bindings)},l="ontouchstart"in window||(navigator.maxTouchPoints??0)>0?Qb(document.body,document):null;l?.setVisible(!0);const c=Wb({bindings:i.input.bindings,deadzone:i.input.deadzone,touch:l});od(document,i,s),qi(document);const d=o1(document.body,document);d.show("Preparing stage…");const f=(Q,ee)=>{d.show(Q),ee(),requestAnimationFrame(()=>requestAnimationFrame(()=>d.hide()))};let u=!1;const p=new tS,g=new URLSearchParams(window.location.search),_=g.get("race"),x=_&&p.has(_)?_:null,h=new URLSearchParams(window.location.search).get("difficulty"),v=Fu(h),E=Sy(Nu(i.accessibility.reducedMotion,s)),S=g.get("time"),A=S==="midday"||S==="dusk"?S:S!==null&&S.trim()!==""&&Number.isFinite(Number(S))?Number(S):void 0,y=g.get("weather"),m=mo(y)?y:void 0,M=x?g.get("ghost"):null;let R;if(M&&M!=="0"){const Q=Number.parseInt(M,10),ee=Number.isFinite(Q)?Q:7;R=cb(p.load(x),{seed:ee}).trace}const T=x?tb(p.load(x),{motion:E,ghost:R,tier:v,timeOfDay:A,weather:m}):null,L=T?p.load(T.circuitId):null,P=T?Zb(document.body,document):null,I=T?null:BS(p,void 0,{player:Q=>sb(Q,{input:()=>u?{...Sr}:c.read()})});I&&(A!==void 0&&I.sky.setTimeOfDay(A),m&&I.sky.setWeather(m));const D=T??I,O=p.list(),W=O.map(Q=>Q.id),z=Q=>OS(p.load(Q),O.find(ee=>ee.id===Q)?.lengthM),$=()=>I?.player??null,U=PM(()=>I?.player??null),X=(Q,ee,be=0)=>{$()?.place(Q,ee,be)},Y=Q=>{Q.player?.reset()};I&&Y(I);let ne=null;T||(ne=FM({telemetry:U,stage:z(I.current.id),minimap:I.world.minimap,gates:ir(I.world.gates),carPosition:()=>$()?.position()??null,stageSelect:!1,onNextStage:()=>{!I||!ne||f("Loading next stage…",()=>{const Q=ry(W,I.current.id);I.load(Q),Y(I),ne.setGates(ir(I.world.gates)),ne.session.startWith(z(Q))})}}));const De=Q=>mi(Q.current.spline,Q.current.road.sampleStep),K=Q=>_M(De(Q),{checkpoints:Q.current.checkpoints});let ce=I?De(I):null,le=I?new Ol(K(I)):null;const Me=bM(window);let re=i.game.voice&&Me.available;const we=u1();let ke=yb(we);const ve=Rb(window,{maxOpponents:T?T.carCount:4});ve.setSettings(ke);const ze=new pb,Ve={wind01:0,rain01:0},Ie=()=>ve.unlock();window.addEventListener("pointerdown",Ie,{once:!0}),window.addEventListener("keydown",Ie,{once:!0});const et={port:ve,controls:{get settings(){return ke},setMuted(Q){return ke=bb(we,ke,Q),ve.setSettings(ke),ke},setVolume(Q){return ke=Eb(we,ke,Q),ve.setSettings(ke),ke}},mixer:ze,env:Ve};(async()=>{try{const Q=Hu("assets/manifest.json",document.baseURI),ee=await fetch(Q);if(!ee.ok)return;const be=await ee.json(),Ne=await Db(be,pe=>ve.decode(pe),{base:document.baseURI});ve.setAssets(Ne)}catch{}})();const Ze=(Q,ee,be=Math.min(1,Q*.7))=>({rpm01:Q,load01:Math.min(1,Q*1.2),speed01:Q,slip01:be,surface:ee,impact01:0}),It=Q=>{if(!T)return;const ee=T.snapshot(),be=ee.cars.find(hn=>hn.id===T.leaderId)??ee.cars[0];if(!be)return;const Ne=td(ub(be.speed)),pe=L?Sn(L,be.progress).id:"tarmac",nt=ze.step(Ze(Ne,pe),Ve,Q),dt=T.camera.position,un=nd({x:be.x,z:be.z},{x:dt.x,y:dt.y,z:dt.z});ve.setOpponents(ee.cars.filter(hn=>hn.id!==be.id).map(hn=>({id:hn.id,x:hn.x,z:hn.z}))),ve.update(nt,un)},ft=()=>{ne?.hud.setVoice({available:Me.available,enabled:re,onToggle:Q=>{re=Q,Q||Me.cancel()}})};ne&&le&&(ne.hud.setPaceNotes(()=>le.view()),ft());let ot=null,Rt=null;const xt=Q=>{a(Q),ot?.setSettings(Q),Rt?.update(Q),re=Q.game.voice&&Me.available,ft(),re||Me.cancel()};let B=I?.current.id??"";const Ct=()=>{!ne||!I||I.current.id!==B&&(B=I.current.id,ce=De(I),le=new Ol(K(I)),ne.hud.setMinimap(I.world.minimap),ne.setGates(ir(I.world.gates)),Y(I))};let tt=null,xe=null,se=null,Je=!1,Le=!1;function Ue(Q=!0){!Je&&!Le||(Je=!1,Le=!1,se?.dispose(),se=null,xe?.dispose(),xe=null,Q&&xt({...i,game:{...i.game,tutorialSeen:!0}}),ot&&(ot.element.hidden=!1,ot.showScreen("home")))}function C(){T||!ot||(tt=new gy,xe=_y(document.body,()=>Ue()),se=Lu(window),Je=!0,Le=!1,ot.element.hidden=!0,xe.update(tt),xe.focus())}const b=new Wx({budget:{targetMs:Dx,toleranceMs:1},initialPreset:e.id}),G=s1(document.body,document);G.setVisible(g.get("perf")==="1"||g.get("perf")==="on"||g.get("debug")==="1");const ae=()=>typeof performance<"u"?performance.now():Date.now();let ie=ae();const ue=Q=>{const ee=ae(),be=Q??ee-ie;ie=ee;const Ne=b.push(be);if(!Ne||(G.update(Ne.stats,Ne.preset,N()),!Ne.degraded))return;const pe=As[Ne.preset];de.renderer.setQuality?.(pe),de.resize(),document.body.setAttribute("data-quality",pe.id),cs.setAttribute("data-quality",pe.id)},me=Q=>{Q.code==="F3"&&(Q.preventDefault(),G.setVisible(!G.visible))};window.addEventListener("keydown",me);let J=!1;const j=()=>{J||(J=!0,d.hide())},de=Yx(cs,{sceneHandle:D,renderer:{quality:e,maxPixelRatio:e.maxPixelRatio},onUpdate:ne?Q=>{if(u)return;if(ne.update(Q),Je&&tt&&se&&xe&&tt.observe(se.read(),U.read().speedKmh)&&(xe.update(tt),tt.complete&&!Le&&(Le=!0,window.setTimeout(()=>Ue(),1200))),le&&ne.session.phase==="countdown"&&le.reset(),le&&ce&&U.position){const dt=U.position();dt&&le.setDistance(vM(ce,dt.x,dt.z))}const ee=td(U.read().speedKmh),be=U.surface?.().id??"tarmac",Ne=U.slip?.()??Math.min(1,ee*.7),pe=ze.step(Ze(ee,be,Ne),Ve,Q),nt=U.position?.()??null;ve.update(pe,nt?nd(nt):{x:0,y:0,z:0,yaw:0})}:T?Q=>It(Q):void 0,onRender:T?()=>{P?.setStrength(T.cameraEffects().blur),j(),ue()}:ne?()=>{if(Ct(),ne.render(),j(),re&&ne.session.phase==="racing"){const Q=le?.pollAnnouncement();Q&&Me.speak(Q.call)}ue()}:()=>{j(),ue()}}),N=()=>{const Q=de.renderer.info;return{drawCalls:Q?.render.calls??0,triangles:Q?.render.triangles??0,geometries:Q?.memory.geometries??0,textures:Q?.memory.textures??0}};de.start(),window.apexFrameBudget={monitor:b,overlay:G,get stats(){return b.stats},get counters(){return N()},setVisible:Q=>G.setVisible(Q),sampleFrame:Q=>ue(Q)},Rt=e1(document.body,{settings:i,onChange:xt});const te=()=>{!ne||!I||(Y(I),ne.setGates(ir(I.world.gates)),ne.session.restart())},Z=()=>{ne&&(oe(!1),ne.session.quit())},he=T?null:l1(document.body,{onResume:()=>oe(!1),onRestart:()=>{oe(!1),te()},onSettings:()=>{oe(!1);const Q=document.querySelector(".apex-settings__toggle");Q instanceof HTMLElement&&Q.click()},onQuit:()=>Z()},document);function oe(Q){he&&(u=Q,u?(d.hide(),he.open()):he.close())}const fe=Q=>{Je||!ne||u||Q.key!=="Escape"&&Q.key.toLowerCase()!=="p"||Q.repeat||ne.session.phase!=="racing"||(Q.preventDefault(),oe(!0))},Pe=Q=>{!u||Q.key!=="Escape"||(Q.preventDefault(),oe(!1))};if(T||(window.addEventListener("keydown",fe),window.addEventListener("keydown",Pe)),T)window.apexRace={library:p,scene:T,app:de,audio:et};else{const Q=document.getElementById("menu")??document.body;ot=py(Q,O,i,{onStageSelected:ee=>f("Loading stage…",()=>I.load(ee)),onRace:ee=>{f("Starting race…",()=>{I.load(ee),Y(I),ne.setGates(ir(I.world.gates)),ne.session.startWith(z(ee))})},onSettingsChange:ee=>xt(ee),onTutorial:()=>C()}),ne.session.subscribe(ee=>{!ot||Je||(ee.phase!=="racing"&&u&&oe(!1),ne.hud.setKeyboardEnabled(ee.phase!=="stage_select"),ee.phase==="countdown"&&I?.player?.reset(),ee.phase==="stage_select"?(ot.reset(),ot.element.hidden=!1):ot.element.hidden=!0)}),ne.session.startWith(z(I.current.id)),window.apexStage={library:p,scene:I,app:de,race:ne,support:n,quality:e,input:c,get player(){return I?.player??null},pace:{get tracker(){return le},voice:Me},menu:ot,get settings(){return i},startTutorial:C,get tutorial(){return tt},audio:et,placeCar:X,shell:{loading:d,pause:he,setPaused:oe,get paused(){return u},restartRace:te,quitRace:Z}}}}const ls=f1();if(ls.level==="unsupported")dd(ls);else try{m1(ls)}catch(n){dd({...ls,level:"unsupported",reason:`Apex Rally failed to start: ${String(n)}`,missing:["WebGL2"]})}
//# sourceMappingURL=index-D16eV1rR.js.map
