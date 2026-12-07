(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();const dh=1/60,uh=.25,hh=1e-9;function fh(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function ph(n){return requestAnimationFrame(n)}function mh(n){cancelAnimationFrame(n)}class gh{fixedDelta;maxDelta;callbacks;now;requestFrame;cancelFrame;accumulator=0;_steps=0;_running=!1;_disposed=!1;lastTime=null;frameHandle=null;stepAbort=!1;inTick=!1;constructor(e,t={}){if(this.callbacks=e,this.fixedDelta=t.fixedDelta??dh,this.maxDelta=t.maxDelta??uh,!(this.fixedDelta>0))throw new Error("fixedDelta must be > 0");if(!(this.maxDelta>0))throw new Error("maxDelta must be > 0");this.now=t.now??fh,this.requestFrame=t.requestFrame??ph,this.cancelFrame=t.cancelFrame??mh}get running(){return this._running}get steps(){return this._steps}get alpha(){return this.accumulator/this.fixedDelta}tick(e){if(this._disposed)return 0;const t=Number.isFinite(e)&&e>0?e:0,i=Math.min(t,this.maxDelta);this.accumulator+=i;let s=0;const r=Math.ceil(this.maxDelta/this.fixedDelta)+1;this.inTick=!0,this.stepAbort=!1;try{for(;this.accumulator>=this.fixedDelta-hh&&s<r&&!this.stepAbort&&!this._disposed;)this.callbacks.update(this.fixedDelta),this.accumulator-=this.fixedDelta,s+=1}finally{this.inTick=!1,this.stepAbort=!1}return this.accumulator<0&&(this.accumulator=0),this._steps+=s,this._disposed||this.callbacks.render(this.alpha),s}start(){if(this._disposed||this._running)return;this._running=!0,this.lastTime=this.now();const e=t=>{if(!this._running||this._disposed)return;const i=this.lastTime??t;this.lastTime=t,this.tick((t-i)/1e3),this._running&&!this._disposed?this.frameHandle=this.requestFrame(e):this.frameHandle=null};this.frameHandle=this.requestFrame(e)}stop(){this._running&&(this._running=!1,this.inTick&&(this.stepAbort=!0),this.frameHandle!==null&&(this.cancelFrame(this.frameHandle),this.frameHandle=null),this.lastTime=null)}dispose(){this.stop(),this._disposed=!0,this.inTick&&(this.stepAbort=!0)}}class xh{renderer;sceneHandle;loop;resizeObserver=null;windowListener=null;disposed=!1;constructor(e){this.renderer=e.renderer,this.sceneHandle=e.sceneHandle,this.loop=new gh({update:t=>{this.sceneHandle.update(t),e.onUpdate?.(t)},render:t=>{this.sceneHandle.interpolate(t),this.renderer.render(this.sceneHandle.scene,this.sceneHandle.camera),e.onRender?.(t)}},{fixedDelta:e.fixedDelta,maxDelta:e.maxDelta,now:e.now,requestFrame:e.requestFrame,cancelFrame:e.cancelFrame})}get running(){return this.loop.running}get steps(){return this.loop.steps}get alpha(){return this.loop.alpha}tick(e){return this.disposed?0:this.loop.tick(e)}start(){if(this.disposed||this.loop.running)return;this.resize();const e=this.renderer.domElement;typeof ResizeObserver<"u"?(this.resizeObserver=new ResizeObserver(()=>this.resize()),this.resizeObserver.observe(e)):typeof window<"u"&&(this.windowListener=()=>this.resize(),window.addEventListener("resize",this.windowListener)),this.loop.start()}stop(){this.loop.stop()}resize(){if(this.disposed)return;const e=this.renderer.domElement,t=e.clientWidth||e.width||1,i=e.clientHeight||e.height||1;this.renderer.setSize(t,i),this.sceneHandle.resize(t,i)}dispose(){this.disposed||(this.disposed=!0,this.loop.dispose(),this.resizeObserver?.disconnect(),this.resizeObserver=null,this.windowListener&&typeof window<"u"&&(window.removeEventListener("resize",this.windowListener),this.windowListener=null),this.sceneHandle.dispose(),this.renderer.dispose())}}const Oo="187",_h=0,yc=1,vh=2,xs=1,Td=2,ps=3,gi=0,Zt=1,On=2,Wi=0,_s=1,Mc=2,bc=3,Ec=4,Sh=5,ki=100,yh=101,Mh=102,bh=103,Eh=104,wh=200,Th=201,Ah=202,Rh=203,Ad=204,Rd=205,Ch=206,Lh=207,Ph=208,Dh=209,Nh=210,Ih=211,Uh=212,Fh=213,Oh=214,Na=0,Ia=1,Ua=2,Ss=3,Fa=4,Oa=5,za=6,Ba=7,Cd=0,zh=1,Bh=2,kn=0,Ld=1,Pd=2,Dd=3,Nd=4,Id=5,Ud=6,Fd=7,Od=300,$i=301,ys=302,Vr=303,Wr=304,ka=1e3,zn=1001,Ga=1002,Ft=1003,kh=1004,Us=1005,Yt=1006,Xr=1007,Zn=1008,en=1009,zd=1010,Bd=1011,Ms=1012,zo=1013,wn=1014,pn=1015,Tn=1016,Bo=1017,ko=1018,qi=1020,kd=35902,Gd=35899,Hd=1021,Vd=1022,bn=1023,ei=1026,Jn=1027,Go=1028,Ho=1029,xi=1030,Vo=1031,Wo=1033,gr=33776,xr=33777,_r=33778,vr=33779,Ha=35840,Va=35841,Wa=35842,Xa=35843,$a=36196,qa=37492,Ya=37496,Ka=37488,Za=37489,wr=37490,Ja=37491,Qa=37808,ja=37809,eo=37810,to=37811,no=37812,io=37813,so=37814,ro=37815,ao=37816,oo=37817,co=37818,lo=37819,uo=37820,ho=37821,fo=36492,po=36494,mo=36495,go=36283,xo=36284,Tr=36285,_o=36286,Gh=3200,vo=0,Hh=1,Kn="",rn="srgb",Ar="srgb-linear",Rr="linear",ct="srgb",$r=7680,Vh=519,Wh=512,Xh=513,$h=514,Wd=515,qh=516,Yh=517,Xd=518,$d=519,Kh=35044,wc="300 es",mn=2e3,bs=2001;function Zh(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function Cr(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Jh(){const n=Cr("canvas");return n.style.display="block",n}const Tc={};function Ac(...n){const e="THREE."+n.shift();console.log(e,...n)}function qd(n){const e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Be(...n){n=qd(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function st(...n){n=qd(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function Sr(...n){const e=n.join(" ");e in Tc||(Tc[e]=!0,Be(...n))}function Qh(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}const jh={[Na]:Na,[Ua]:za,[Fa]:Fa,[Ss]:Oa,[Ia]:Ia,[za]:Ua,[Ba]:Ba,[Oa]:Ss};class vi{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){const i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){const i=this._listeners;if(i===void 0)return;const s=i[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const i=t[e.type];if(i!==void 0){e.target=this;const s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const Bt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],qr=Math.PI/180,So=180/Math.PI;function As(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Bt[n&255]+Bt[n>>8&255]+Bt[n>>16&255]+Bt[n>>24&255]+"-"+Bt[e&255]+Bt[e>>8&255]+"-"+Bt[e>>16&15|64]+Bt[e>>24&255]+"-"+Bt[t&63|128]+Bt[t>>8&255]+"-"+Bt[t>>16&255]+Bt[t>>24&255]+Bt[i&255]+Bt[i>>8&255]+Bt[i>>16&255]+Bt[i>>24&255]).toLowerCase()}function tt(n,e,t){return Math.max(e,Math.min(t,n))}function ef(n,e){return(n%e+e)%e}function Yr(n,e,t){return(1-t)*n+t*e}function tf(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Xo(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function nf(n,e){if(e.constructor===Float32Array)return n;const t=Xo(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function sf(n,e){if(e.constructor===Float32Array)return n;const t=Xo(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}class Je{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=tt(this.x,e.x,t.x),this.y=tt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=tt(this.x,e,t),this.y=tt(this.y,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(tt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(tt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Si{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],d=i[s+2],f=i[s+3],u=r[a+0],p=r[a+1],g=r[a+2],v=r[a+3];if(f!==v||l!==u||c!==p||d!==g){let x=l*u+c*p+d*g+f*v;x<0&&(u=-u,p=-p,g=-g,v=-v,x=-x);let h=1-o;if(x<.9995){const _=Math.acos(x),b=Math.sin(_);h=Math.sin(h*_)/b,o=Math.sin(o*_)/b,l=l*h+u*o,c=c*h+p*o,d=d*h+g*o,f=f*h+v*o}else{l=l*h+u*o,c=c*h+p*o,d=d*h+g*o,f=f*h+v*o;const _=1/Math.sqrt(l*l+c*c+d*d+f*f);l*=_,c*=_,d*=_,f*=_}}e[t]=l,e[t+1]=c,e[t+2]=d,e[t+3]=f}static multiplyQuaternionsFlat(e,t,i,s,r,a){const o=i[s],l=i[s+1],c=i[s+2],d=i[s+3],f=r[a],u=r[a+1],p=r[a+2],g=r[a+3];return e[t]=o*g+d*f+l*p-c*u,e[t+1]=l*g+d*u+c*f-o*p,e[t+2]=c*g+d*p+o*u-l*f,e[t+3]=d*g-o*f-l*u-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),d=o(s/2),f=o(r/2),u=l(i/2),p=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=u*d*f+c*p*g,this._y=c*p*f-u*d*g,this._z=c*d*g+u*p*f,this._w=c*d*f-u*p*g;break;case"YXZ":this._x=u*d*f+c*p*g,this._y=c*p*f-u*d*g,this._z=c*d*g-u*p*f,this._w=c*d*f+u*p*g;break;case"ZXY":this._x=u*d*f-c*p*g,this._y=c*p*f+u*d*g,this._z=c*d*g+u*p*f,this._w=c*d*f-u*p*g;break;case"ZYX":this._x=u*d*f-c*p*g,this._y=c*p*f+u*d*g,this._z=c*d*g-u*p*f,this._w=c*d*f+u*p*g;break;case"YZX":this._x=u*d*f+c*p*g,this._y=c*p*f+u*d*g,this._z=c*d*g-u*p*f,this._w=c*d*f-u*p*g;break;case"XZY":this._x=u*d*f-c*p*g,this._y=c*p*f-u*d*g,this._z=c*d*g+u*p*f,this._w=c*d*f+u*p*g;break;default:Be("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],d=t[6],f=t[10],u=i+o+f;if(u>0){const p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(d-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(i>o&&i>f){const p=2*Math.sqrt(1+i-o-f);this._w=(d-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>f){const p=2*Math.sqrt(1+o-i-f);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+d)/p}else{const p=2*Math.sqrt(1+f-i-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+d)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(tt(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,d=t._w;return this._x=i*d+a*o+s*c-r*l,this._y=s*d+a*l+r*o-i*c,this._z=r*d+a*c+i*l-s*o,this._w=a*d-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){const c=Math.acos(o),d=Math.sin(c);l=Math.sin(l*c)/d,t=Math.sin(t*c)/d,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class G{static{this.prototype.isVector3=!0}constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Rc.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Rc.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),d=2*(o*t-r*s),f=2*(r*i-a*t);return this.x=t+l*c+a*f-o*d,this.y=i+l*d+o*c-r*f,this.z=s+l*f+r*d-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=tt(this.x,e.x,t.x),this.y=tt(this.y,e.y,t.y),this.z=tt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=tt(this.x,e,t),this.y=tt(this.y,e,t),this.z=tt(this.z,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(tt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Kr.copy(this).projectOnVector(e),this.sub(Kr)}reflect(e){return this.sub(Kr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(tt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Kr=new G,Rc=new Si;class He{static{this.prototype.isMatrix3=!0}constructor(e,t,i,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){const d=this.elements;return d[0]=e,d[1]=s,d[2]=o,d[3]=t,d[4]=r,d[5]=l,d[6]=i,d[7]=a,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],d=i[4],f=i[7],u=i[2],p=i[5],g=i[8],v=s[0],x=s[3],h=s[6],_=s[1],b=s[4],S=s[7],w=s[2],y=s[5],m=s[8];return r[0]=a*v+o*_+l*w,r[3]=a*x+o*b+l*y,r[6]=a*h+o*S+l*m,r[1]=c*v+d*_+f*w,r[4]=c*x+d*b+f*y,r[7]=c*h+d*S+f*m,r[2]=u*v+p*_+g*w,r[5]=u*x+p*b+g*y,r[8]=u*h+p*S+g*m,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8];return t*a*d-t*o*c-i*r*d+i*o*l+s*r*c-s*a*l}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],f=d*a-o*c,u=o*l-d*r,p=c*r-a*l,g=t*f+i*u+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return e[0]=f*v,e[1]=(s*c-d*i)*v,e[2]=(o*i-s*a)*v,e[3]=u*v,e[4]=(d*t-s*l)*v,e[5]=(s*r-o*t)*v,e[6]=p*v,e[7]=(i*l-c*t)*v,e[8]=(a*t-i*r)*v,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return Sr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Zr.makeScale(e,t)),this}rotate(e){return Sr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Zr.makeRotation(-e)),this}translate(e,t){return Sr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Zr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Zr=new He,Cc=new He().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Lc=new He().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function rf(){const n={enabled:!0,workingColorSpace:Ar,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ct&&(s.r=Gn(s.r),s.g=Gn(s.g),s.b=Gn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ct&&(s.r=Xi(s.r),s.g=Xi(s.g),s.b=Xi(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Kn?Rr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Ar]:{primaries:e,whitePoint:i,transfer:Rr,toXYZ:Cc,fromXYZ:Lc,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:rn},outputColorSpaceConfig:{drawingBufferColorSpace:rn}},[rn]:{primaries:e,whitePoint:i,transfer:ct,toXYZ:Cc,fromXYZ:Lc,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:rn}}}),n}const et=rf();function Gn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Xi(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let Ei;class af{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{Ei===void 0&&(Ei=Cr("canvas")),Ei.width=e.width,Ei.height=e.height;const s=Ei.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=Ei}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Cr("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Gn(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Gn(t[i]/255)*255):t[i]=Gn(t[i]);return{data:t,width:e.width,height:e.height}}else return Be("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let of=0;class $o{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:of++}),this.uuid=As(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Jr(s[a].image)):r.push(Jr(s[a]))}else r=Jr(s);i.url=r}return t||(e.images[this.uuid]=i),i}}function Jr(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?af.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Be("Texture: Unable to serialize Texture."),{})}let cf=0;const Qr=new G;class Vt extends vi{constructor(e=Vt.DEFAULT_IMAGE,t=Vt.DEFAULT_MAPPING,i=zn,s=zn,r=Yt,a=Zn,o=bn,l=en,c=Vt.DEFAULT_ANISOTROPY,d=Kn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:cf++}),this.uuid=As(),this.name="",this.source=new $o(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Je(0,0),this.repeat=new Je(1,1),this.center=new Je(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new He,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Qr).x}get height(){return this.source.getSize(Qr).y}get depth(){return this.source.getSize(Qr).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const i=e[t];if(i===void 0){Be(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Be(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Od)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ka:e.x=e.x-Math.floor(e.x);break;case zn:e.x=e.x<0?0:1;break;case Ga:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ka:e.y=e.y-Math.floor(e.y);break;case zn:e.y=e.y<0?0:1;break;case Ga:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Vt.DEFAULT_IMAGE=null;Vt.DEFAULT_MAPPING=Od;Vt.DEFAULT_ANISOTROPY=1;class Mt{static{this.prototype.isVector4=!0}constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r;const l=e.elements,c=l[0],d=l[4],f=l[8],u=l[1],p=l[5],g=l[9],v=l[2],x=l[6],h=l[10];if(Math.abs(d-u)<.01&&Math.abs(f-v)<.01&&Math.abs(g-x)<.01){if(Math.abs(d+u)<.1&&Math.abs(f+v)<.1&&Math.abs(g+x)<.1&&Math.abs(c+p+h-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const b=(c+1)/2,S=(p+1)/2,w=(h+1)/2,y=(d+u)/4,m=(f+v)/4,M=(g+x)/4;return b>S&&b>w?b<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(b),s=y/i,r=m/i):S>w?S<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(S),i=y/s,r=M/s):w<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(w),i=m/r,s=M/r),this.set(i,s,r,t),this}let _=Math.sqrt((x-g)*(x-g)+(f-v)*(f-v)+(u-d)*(u-d));return Math.abs(_)<.001&&(_=1),this.x=(x-g)/_,this.y=(f-v)/_,this.z=(u-d)/_,this.w=Math.acos((c+p+h-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=tt(this.x,e.x,t.x),this.y=tt(this.y,e.y,t.y),this.z=tt(this.z,e.z,t.z),this.w=tt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=tt(this.x,e,t),this.y=tt(this.y,e,t),this.z=tt(this.z,e,t),this.w=tt(this.w,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(tt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class lf extends vi{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Yt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Mt(0,0,e,t),this.scissorTest=!1,this.viewport=new Mt(0,0,e,t),this.textures=[];const s=i.count;for(let r=0;r<s;r++)this.textures[r]=new Vt({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:Yt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new $o(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class En extends lf{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class Yd extends Vt{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Ft,this.minFilter=Ft,this.wrapR=zn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class df extends Vt{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Ft,this.minFilter=Ft,this.wrapR=zn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}class ut{static{this.prototype.isMatrix4=!0}constructor(e,t,i,s,r,a,o,l,c,d,f,u,p,g,v,x){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,d,f,u,p,g,v,x)}set(e,t,i,s,r,a,o,l,c,d,f,u,p,g,v,x){const h=this.elements;return h[0]=e,h[4]=t,h[8]=i,h[12]=s,h[1]=r,h[5]=a,h[9]=o,h[13]=l,h[2]=c,h[6]=d,h[10]=f,h[14]=u,h[3]=p,h[7]=g,h[11]=v,h[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ut().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,i=e.elements,s=1/wi.setFromMatrixColumn(e,0).length(),r=1/wi.setFromMatrixColumn(e,1).length(),a=1/wi.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),d=Math.cos(r),f=Math.sin(r);if(e.order==="XYZ"){const u=a*d,p=a*f,g=o*d,v=o*f;t[0]=l*d,t[4]=-l*f,t[8]=c,t[1]=p+g*c,t[5]=u-v*c,t[9]=-o*l,t[2]=v-u*c,t[6]=g+p*c,t[10]=a*l}else if(e.order==="YXZ"){const u=l*d,p=l*f,g=c*d,v=c*f;t[0]=u+v*o,t[4]=g*o-p,t[8]=a*c,t[1]=a*f,t[5]=a*d,t[9]=-o,t[2]=p*o-g,t[6]=v+u*o,t[10]=a*l}else if(e.order==="ZXY"){const u=l*d,p=l*f,g=c*d,v=c*f;t[0]=u-v*o,t[4]=-a*f,t[8]=g+p*o,t[1]=p+g*o,t[5]=a*d,t[9]=v-u*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const u=a*d,p=a*f,g=o*d,v=o*f;t[0]=l*d,t[4]=g*c-p,t[8]=u*c+v,t[1]=l*f,t[5]=v*c+u,t[9]=p*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const u=a*l,p=a*c,g=o*l,v=o*c;t[0]=l*d,t[4]=v-u*f,t[8]=g*f+p,t[1]=f,t[5]=a*d,t[9]=-o*d,t[2]=-c*d,t[6]=p*f+g,t[10]=u-v*f}else if(e.order==="XZY"){const u=a*l,p=a*c,g=o*l,v=o*c;t[0]=l*d,t[4]=-f,t[8]=c*d,t[1]=u*f+v,t[5]=a*d,t[9]=p*f-g,t[2]=g*f-p,t[6]=o*d,t[10]=v*f+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(uf,e,hf)}lookAt(e,t,i){const s=this.elements;return Jt.subVectors(e,t),Jt.lengthSq()===0&&(Jt.z=1),Jt.normalize(),Vn.crossVectors(i,Jt),Vn.lengthSq()===0&&(Math.abs(i.z)===1?Jt.x+=1e-4:Jt.z+=1e-4,Jt.normalize(),Vn.crossVectors(i,Jt)),Vn.normalize(),Fs.crossVectors(Jt,Vn),s[0]=Vn.x,s[4]=Fs.x,s[8]=Jt.x,s[1]=Vn.y,s[5]=Fs.y,s[9]=Jt.y,s[2]=Vn.z,s[6]=Fs.z,s[10]=Jt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],d=i[1],f=i[5],u=i[9],p=i[13],g=i[2],v=i[6],x=i[10],h=i[14],_=i[3],b=i[7],S=i[11],w=i[15],y=s[0],m=s[4],M=s[8],R=s[12],A=s[1],L=s[5],P=s[9],I=s[13],D=s[2],k=s[6],X=s[10],O=s[14],H=s[3],U=s[7],B=s[11],Y=s[15];return r[0]=a*y+o*A+l*D+c*H,r[4]=a*m+o*L+l*k+c*U,r[8]=a*M+o*P+l*X+c*B,r[12]=a*R+o*I+l*O+c*Y,r[1]=d*y+f*A+u*D+p*H,r[5]=d*m+f*L+u*k+p*U,r[9]=d*M+f*P+u*X+p*B,r[13]=d*R+f*I+u*O+p*Y,r[2]=g*y+v*A+x*D+h*H,r[6]=g*m+v*L+x*k+h*U,r[10]=g*M+v*P+x*X+h*B,r[14]=g*R+v*I+x*O+h*Y,r[3]=_*y+b*A+S*D+w*H,r[7]=_*m+b*L+S*k+w*U,r[11]=_*M+b*P+S*X+w*B,r[15]=_*R+b*I+S*O+w*Y,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],d=e[2],f=e[6],u=e[10],p=e[14],g=e[3],v=e[7],x=e[11],h=e[15],_=l*p-c*u,b=o*p-c*f,S=o*u-l*f,w=a*p-c*d,y=a*u-l*d,m=a*f-o*d;return t*(v*_-x*b+h*S)-i*(g*_-x*w+h*y)+s*(g*b-v*w+h*m)-r*(g*S-v*y+x*m)}determinantAffine(){const e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],d=e[10];return t*(a*d-o*c)-i*(r*d-o*l)+s*(r*c-a*l)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],f=e[9],u=e[10],p=e[11],g=e[12],v=e[13],x=e[14],h=e[15],_=t*o-i*a,b=t*l-s*a,S=t*c-r*a,w=i*l-s*o,y=i*c-r*o,m=s*c-r*l,M=d*v-f*g,R=d*x-u*g,A=d*h-p*g,L=f*x-u*v,P=f*h-p*v,I=u*h-p*x,D=_*I-b*P+S*L+w*A-y*R+m*M;if(D===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const k=1/D;return e[0]=(o*I-l*P+c*L)*k,e[1]=(s*P-i*I-r*L)*k,e[2]=(v*m-x*y+h*w)*k,e[3]=(u*y-f*m-p*w)*k,e[4]=(l*A-a*I-c*R)*k,e[5]=(t*I-s*A+r*R)*k,e[6]=(x*S-g*m-h*b)*k,e[7]=(d*m-u*S+p*b)*k,e[8]=(a*P-o*A+c*M)*k,e[9]=(i*A-t*P-r*M)*k,e[10]=(g*y-v*S+h*_)*k,e[11]=(f*S-d*y-p*_)*k,e[12]=(o*R-a*L-l*M)*k,e[13]=(t*L-i*R+s*M)*k,e[14]=(v*b-g*w-x*_)*k,e[15]=(d*w-f*b+u*_)*k,this}scale(e){const t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,d=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,d*o+i,d*l-s*a,0,c*l-s*o,d*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){const s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,d=a+a,f=o+o,u=r*c,p=r*d,g=r*f,v=a*d,x=a*f,h=o*f,_=l*c,b=l*d,S=l*f,w=i.x,y=i.y,m=i.z;return s[0]=(1-(v+h))*w,s[1]=(p+S)*w,s[2]=(g-b)*w,s[3]=0,s[4]=(p-S)*y,s[5]=(1-(u+h))*y,s[6]=(x+_)*y,s[7]=0,s[8]=(g+b)*m,s[9]=(x-_)*m,s[10]=(1-(u+v))*m,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){const s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];const r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let a=wi.set(s[0],s[1],s[2]).length();const o=wi.set(s[4],s[5],s[6]).length(),l=wi.set(s[8],s[9],s[10]).length();r<0&&(a=-a),cn.copy(this);const c=1/a,d=1/o,f=1/l;return cn.elements[0]*=c,cn.elements[1]*=c,cn.elements[2]*=c,cn.elements[4]*=d,cn.elements[5]*=d,cn.elements[6]*=d,cn.elements[8]*=f,cn.elements[9]*=f,cn.elements[10]*=f,t.setFromRotationMatrix(cn),i.x=a,i.y=o,i.z=l,this}makePerspective(e,t,i,s,r,a,o=mn,l=!1){const c=this.elements,d=2*r/(t-e),f=2*r/(i-s),u=(t+e)/(t-e),p=(i+s)/(i-s);let g,v;if(l)g=r/(a-r),v=a*r/(a-r);else if(o===mn)g=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===bs)g=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=f,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=mn,l=!1){const c=this.elements,d=2/(t-e),f=2/(i-s),u=-(t+e)/(t-e),p=-(i+s)/(i-s);let g,v;if(l)g=1/(a-r),v=a/(a-r);else if(o===mn)g=-2/(a-r),v=-(a+r)/(a-r);else if(o===bs)g=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=f,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}}const wi=new G,cn=new ut,uf=new G(0,0,0),hf=new G(1,1,1),Vn=new G,Fs=new G,Jt=new G,Pc=new ut,Dc=new Si;class ti{constructor(e=0,t=0,i=0,s=ti.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],d=s[9],f=s[2],u=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(tt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-tt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(tt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-tt(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(tt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-tt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-d,p),this._y=0);break;default:Be("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Pc.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Pc,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Dc.setFromEuler(this),this.setFromQuaternion(Dc,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}ti.DEFAULT_ORDER="XYZ";class Kd{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let ff=0;const Nc=new G,Ti=new Si,Cn=new ut,Os=new G,ns=new G,pf=new G,mf=new Si,Ic=new G(1,0,0),Uc=new G(0,1,0),Fc=new G(0,0,1),Oc={type:"added"},gf={type:"removed"},Ai={type:"childadded",child:null},jr={type:"childremoved",child:null};class Dt extends vi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ff++}),this.uuid=As(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Dt.DEFAULT_UP.clone();const e=new G,t=new ti,i=new Si,s=new G(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ut},normalMatrix:{value:new He}}),this.matrix=new ut,this.matrixWorld=new ut,this.matrixAutoUpdate=Dt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Dt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Kd,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ti.setFromAxisAngle(e,t),this.quaternion.multiply(Ti),this}rotateOnWorldAxis(e,t){return Ti.setFromAxisAngle(e,t),this.quaternion.premultiply(Ti),this}rotateX(e){return this.rotateOnAxis(Ic,e)}rotateY(e){return this.rotateOnAxis(Uc,e)}rotateZ(e){return this.rotateOnAxis(Fc,e)}translateOnAxis(e,t){return Nc.copy(e).applyQuaternion(this.quaternion),this.position.add(Nc.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ic,e)}translateY(e){return this.translateOnAxis(Uc,e)}translateZ(e){return this.translateOnAxis(Fc,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Cn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Os.copy(e):Os.set(e,t,i);const s=this.parent;this.updateWorldMatrix(!0,!1),ns.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Cn.lookAt(ns,Os,this.up):Cn.lookAt(Os,ns,this.up),this.quaternion.setFromRotationMatrix(Cn),s&&(Cn.extractRotation(s.matrixWorld),Ti.setFromRotationMatrix(Cn),this.quaternion.premultiply(Ti.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(st("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Oc),Ai.child=e,this.dispatchEvent(Ai),Ai.child=null):st("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(gf),jr.child=e,this.dispatchEvent(jr),jr.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Cn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Cn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Cn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Oc),Ai.child=e,this.dispatchEvent(Ai),Ai.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){const a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ns,e,pf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ns,mf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){const s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){const r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){const f=l[c];r(e.shapes,f)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),d=a(e.images),f=a(e.shapes),u=a(e.skeletons),p=a(e.animations),g=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),d.length>0&&(i.images=d),f.length>0&&(i.shapes=f),u.length>0&&(i.skeletons=u),p.length>0&&(i.animations=p),g.length>0&&(i.nodes=g)}return i.object=s,i;function a(o){const l=[];for(const c in o){const d=o[c];delete d.metadata,l.push(d)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}Dt.DEFAULT_UP=new G(0,1,0);Dt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Dt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class Bn extends Dt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const xf={type:"move"};class ea{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Bn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Bn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new G,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new G),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Bn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new G,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new G,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const v of e.hand.values()){const x=t.getJointPose(v,i),h=this._getHandJoint(c,v);x!==null&&(h.matrix.fromArray(x.transform.matrix),h.matrix.decompose(h.position,h.quaternion,h.scale),h.matrixWorldNeedsUpdate=!0,h.jointRadius=x.radius),h.visible=x!==null}const d=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],u=d.position.distanceTo(f.position),p=.02,g=.005;c.inputState.pinching&&u>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(xf)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new Bn;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}const Zd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Wn={h:0,s:0,l:0},zs={h:0,s:0,l:0};function ta(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class Fe{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=rn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,et.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=et.workingColorSpace){return this.r=e,this.g=t,this.b=i,et.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=et.workingColorSpace){if(e=ef(e,1),t=tt(t,0,1),i=tt(i,0,1),t===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=ta(a,r,e+1/3),this.g=ta(a,r,e),this.b=ta(a,r,e-1/3)}return et.colorSpaceToWorking(this,s),this}setStyle(e,t=rn){function i(r){r!==void 0&&parseFloat(r)<1&&Be("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Be("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Be("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=rn){const i=Zd[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Be("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Gn(e.r),this.g=Gn(e.g),this.b=Gn(e.b),this}copyLinearToSRGB(e){return this.r=Xi(e.r),this.g=Xi(e.g),this.b=Xi(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=rn){return et.workingToColorSpace(kt.copy(this),e),Math.round(tt(kt.r*255,0,255))*65536+Math.round(tt(kt.g*255,0,255))*256+Math.round(tt(kt.b*255,0,255))}getHexString(e=rn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=et.workingColorSpace){et.workingToColorSpace(kt.copy(this),t);const i=kt.r,s=kt.g,r=kt.b,a=Math.max(i,s,r),o=Math.min(i,s,r);let l,c;const d=(o+a)/2;if(o===a)l=0,c=0;else{const f=a-o;switch(c=d<=.5?f/(a+o):f/(2-a-o),a){case i:l=(s-r)/f+(s<r?6:0);break;case s:l=(r-i)/f+2;break;case r:l=(i-s)/f+4;break}l/=6}return e.h=l,e.s=c,e.l=d,e}getRGB(e,t=et.workingColorSpace){return et.workingToColorSpace(kt.copy(this),t),e.r=kt.r,e.g=kt.g,e.b=kt.b,e}getStyle(e=rn){et.workingToColorSpace(kt.copy(this),e);const t=kt.r,i=kt.g,s=kt.b;return e!==rn?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Wn),this.setHSL(Wn.h+e,Wn.s+t,Wn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Wn),e.getHSL(zs);const i=Yr(Wn.h,zs.h,t),s=Yr(Wn.s,zs.s,t),r=Yr(Wn.l,zs.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const kt=new Fe;Fe.NAMES=Zd;class yi{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new Fe(e),this.near=t,this.far=i}clone(){return new yi(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Br extends Dt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ti,this.environmentIntensity=1,this.environmentRotation=new ti,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const ln=new G,Ln=new G,na=new G,Pn=new G,Ri=new G,Ci=new G,zc=new G,ia=new G,sa=new G,ra=new G,aa=new Mt,oa=new Mt,ca=new Mt;class fn{constructor(e=new G,t=new G,i=new G){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),ln.subVectors(e,t),s.cross(ln);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){ln.subVectors(s,t),Ln.subVectors(i,t),na.subVectors(e,t);const a=ln.dot(ln),o=ln.dot(Ln),l=ln.dot(na),c=Ln.dot(Ln),d=Ln.dot(na),f=a*c-o*o;if(f===0)return r.set(0,0,0),null;const u=1/f,p=(c*l-o*d)*u,g=(a*d-o*l)*u;return r.set(1-p-g,g,p)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,Pn)===null?!1:Pn.x>=0&&Pn.y>=0&&Pn.x+Pn.y<=1}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,Pn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Pn.x),l.addScaledVector(a,Pn.y),l.addScaledVector(o,Pn.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return aa.setScalar(0),oa.setScalar(0),ca.setScalar(0),aa.fromBufferAttribute(e,t),oa.fromBufferAttribute(e,i),ca.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(aa,r.x),a.addScaledVector(oa,r.y),a.addScaledVector(ca,r.z),a}static isFrontFacing(e,t,i,s){return ln.subVectors(i,t),Ln.subVectors(e,t),ln.cross(Ln).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ln.subVectors(this.c,this.b),Ln.subVectors(this.a,this.b),ln.cross(Ln).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return fn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return fn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return fn.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return fn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return fn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,s=this.b,r=this.c;let a,o;Ri.subVectors(s,i),Ci.subVectors(r,i),ia.subVectors(e,i);const l=Ri.dot(ia),c=Ci.dot(ia);if(l<=0&&c<=0)return t.copy(i);sa.subVectors(e,s);const d=Ri.dot(sa),f=Ci.dot(sa);if(d>=0&&f<=d)return t.copy(s);const u=l*f-d*c;if(u<=0&&l>=0&&d<=0&&l-d>0)return a=l/(l-d),t.copy(i).addScaledVector(Ri,a);ra.subVectors(e,r);const p=Ri.dot(ra),g=Ci.dot(ra);if(g>=0&&p<=g)return t.copy(r);const v=p*c-l*g;if(v<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(i).addScaledVector(Ci,o);const x=d*g-p*f;if(x<=0&&f-d>=0&&p-g>=0)return zc.subVectors(r,s),o=(f-d)/(f-d+(p-g)),t.copy(s).addScaledVector(zc,o);const h=1/(x+v+u);return a=v*h,o=u*h,t.copy(i).addScaledVector(Ri,a).addScaledVector(Ci,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class ni{constructor(e=new G(1/0,1/0,1/0),t=new G(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(dn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(dn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=dn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,dn):dn.fromBufferAttribute(r,a),dn.applyMatrix4(e.matrixWorld),this.expandByPoint(dn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Bs.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Bs.copy(i.boundingBox)),Bs.applyMatrix4(e.matrixWorld),this.union(Bs)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,dn),dn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(is),ks.subVectors(this.max,is),Li.subVectors(e.a,is),Pi.subVectors(e.b,is),Di.subVectors(e.c,is),Xn.subVectors(Pi,Li),$n.subVectors(Di,Pi),oi.subVectors(Li,Di);let t=[0,-Xn.z,Xn.y,0,-$n.z,$n.y,0,-oi.z,oi.y,Xn.z,0,-Xn.x,$n.z,0,-$n.x,oi.z,0,-oi.x,-Xn.y,Xn.x,0,-$n.y,$n.x,0,-oi.y,oi.x,0];return!la(t,Li,Pi,Di,ks)||(t=[1,0,0,0,1,0,0,0,1],!la(t,Li,Pi,Di,ks))?!1:(Gs.crossVectors(Xn,$n),t=[Gs.x,Gs.y,Gs.z],la(t,Li,Pi,Di,ks))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,dn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(dn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Dn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Dn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Dn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Dn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Dn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Dn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Dn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Dn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Dn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const Dn=[new G,new G,new G,new G,new G,new G,new G,new G],dn=new G,Bs=new ni,Li=new G,Pi=new G,Di=new G,Xn=new G,$n=new G,oi=new G,is=new G,ks=new G,Gs=new G,ci=new G;function la(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){ci.fromArray(n,r);const o=s.x*Math.abs(ci.x)+s.y*Math.abs(ci.y)+s.z*Math.abs(ci.z),l=e.dot(ci),c=t.dot(ci),d=i.dot(ci);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>o)return!1}return!0}const wt=new G,Hs=new Je;let _f=0;class Kt extends vi{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:_f++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Kh,this.updateRanges=[],this.gpuType=pn,this.version=0,this._normalizationScale=e!==void 0?Xo(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Hs.fromBufferAttribute(this,t),Hs.applyMatrix3(e),this.setXY(t,Hs.x,Hs.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)wt.fromBufferAttribute(this,t),wt.applyMatrix3(e),this.setXYZ(t,wt.x,wt.y,wt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)wt.fromBufferAttribute(this,t),wt.applyMatrix4(e),this.setXYZ(t,wt.x,wt.y,wt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)wt.fromBufferAttribute(this,t),wt.applyNormalMatrix(e),this.setXYZ(t,wt.x,wt.y,wt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)wt.fromBufferAttribute(this,t),wt.transformDirection(e),this.setXYZ(t,wt.x,wt.y,wt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):nf(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):sf(e,this.array)}}class Jd extends Kt{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class Qd extends Kt{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class At extends Kt{constructor(e,t,i){super(new Float32Array(e),t,i)}}const vf=new ni,ss=new G,da=new G;class Ji{constructor(e=new G,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):vf.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ss.subVectors(e,this.center);const t=ss.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(ss,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(da.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ss.copy(e.center).add(da)),this.expandByPoint(ss.copy(e.center).sub(da))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let Sf=0;const nn=new ut,ua=new Dt,Ni=new G,Qt=new ni,rs=new ni,Pt=new G;class tn extends vi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Sf++}),this.uuid=As(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Zh(e)?Qd:Jd)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new He().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return nn.makeRotationFromQuaternion(e),this.applyMatrix4(nn),this}rotateX(e){return nn.makeRotationX(e),this.applyMatrix4(nn),this}rotateY(e){return nn.makeRotationY(e),this.applyMatrix4(nn),this}rotateZ(e){return nn.makeRotationZ(e),this.applyMatrix4(nn),this}translate(e,t,i){return nn.makeTranslation(e,t,i),this.applyMatrix4(nn),this}scale(e,t,i){return nn.makeScale(e,t,i),this.applyMatrix4(nn),this}lookAt(e){return ua.lookAt(e),ua.updateMatrix(),this.applyMatrix4(ua.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ni).negate(),this.translate(Ni.x,Ni.y,Ni.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const i=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new At(i,3))}else{const i=Math.min(e.length,t.count);for(let s=0;s<i;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Be("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ni);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){st("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new G(-1/0,-1/0,-1/0),new G(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){const r=t[i];Qt.setFromBufferAttribute(r),this.morphTargetsRelative?(Pt.addVectors(this.boundingBox.min,Qt.min),this.boundingBox.expandByPoint(Pt),Pt.addVectors(this.boundingBox.max,Qt.max),this.boundingBox.expandByPoint(Pt)):(this.boundingBox.expandByPoint(Qt.min),this.boundingBox.expandByPoint(Qt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&st('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ji);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){st("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new G,1/0);return}if(e){const i=this.boundingSphere.center;if(Qt.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];rs.setFromBufferAttribute(o),this.morphTargetsRelative?(Pt.addVectors(Qt.min,rs.min),Qt.expandByPoint(Pt),Pt.addVectors(Qt.max,rs.max),Qt.expandByPoint(Pt)):(Qt.expandByPoint(rs.min),Qt.expandByPoint(rs.max))}Qt.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)Pt.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Pt));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],l=this.morphTargetsRelative;for(let c=0,d=o.count;c<d;c++)Pt.fromBufferAttribute(o,c),l&&(Ni.fromBufferAttribute(e,c),Pt.add(Ni)),s=Math.max(s,i.distanceToSquared(Pt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&st('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){st("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.position,s=t.normal,r=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new Kt(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));const o=[],l=[],c=new Uint8Array(i.count);for(let R=0;R<i.count;R++)o[R]=new G,l[R]=new G;const d=new G,f=new G,u=new G,p=new Je,g=new Je,v=new Je,x=new G,h=new G;function _(R,A,L){c[R]=c[A]=c[L]=1,d.fromBufferAttribute(i,R),f.fromBufferAttribute(i,A),u.fromBufferAttribute(i,L),p.fromBufferAttribute(r,R),g.fromBufferAttribute(r,A),v.fromBufferAttribute(r,L),f.sub(d),u.sub(d),g.sub(p),v.sub(p);const P=1/(g.x*v.y-v.x*g.y);isFinite(P)&&(x.copy(f).multiplyScalar(v.y).addScaledVector(u,-g.y).multiplyScalar(P),h.copy(u).multiplyScalar(g.x).addScaledVector(f,-v.x).multiplyScalar(P),o[R].add(x),o[A].add(x),o[L].add(x),l[R].add(h),l[A].add(h),l[L].add(h))}let b=this.groups;b.length===0&&(b=[{start:0,count:e.count}]);for(let R=0,A=b.length;R<A;++R){const L=b[R],P=L.start,I=L.count;for(let D=P,k=P+I;D<k;D+=3)_(e.getX(D+0),e.getX(D+1),e.getX(D+2))}const S=new G,w=new G,y=new G,m=new G;function M(R){y.fromBufferAttribute(s,R),m.copy(y);const A=o[R];S.copy(A),S.sub(y.multiplyScalar(y.dot(A))).normalize(),w.crossVectors(m,A);const P=w.dot(l[R])<0?-1:1;a.setXYZW(R,S.x,S.y,S.z,P)}for(let R=0,A=i.count;R<A;++R)c[R]&&M(R);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new Kt(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let u=0,p=i.count;u<p;u++)i.setXYZ(u,0,0,0);const s=new G,r=new G,a=new G,o=new G,l=new G,c=new G,d=new G,f=new G;if(e)for(let u=0,p=e.count;u<p;u+=3){const g=e.getX(u+0),v=e.getX(u+1),x=e.getX(u+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,v),a.fromBufferAttribute(t,x),d.subVectors(a,r),f.subVectors(s,r),d.cross(f),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,x),o.add(d),l.add(d),c.add(d),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(x,c.x,c.y,c.z)}else for(let u=0,p=t.count;u<p;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),d.subVectors(a,r),f.subVectors(s,r),d.cross(f),i.setXYZ(u+0,d.x,d.y,d.z),i.setXYZ(u+1,d.x,d.y,d.z),i.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Pt.fromBufferAttribute(e,t),Pt.normalize(),e.setXYZ(t,Pt.x,Pt.y,Pt.z)}toNonIndexed(){function e(o,l){const c=o.array,d=o.itemSize,f=o.normalized,u=new c.constructor(l.length*d);let p=0,g=0;for(let v=0,x=l.length;v<x;v++){o.isInterleavedBufferAttribute?p=l[v]*o.data.stride+o.offset:p=l[v]*d;for(let h=0;h<d;h++)u[g++]=c[p++]}return new Kt(u,d,f)}if(this.index===null)return Be("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new tn,i=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,i);t.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let d=0,f=c.length;d<f;d++){const u=c[d],p=e(u,i);l.push(p)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const l in i){const c=i[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],d=[];for(let f=0,u=c.length;f<u;f++){const p=c[f];d.push(p.toJSON(e.data))}d.length>0&&(s[l]=d,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone());const s=e.attributes;for(const c in s){const d=s[c];this.setAttribute(c,d.clone(t))}const r=e.morphAttributes;for(const c in r){const d=[],f=r[c];for(let u=0,p=f.length;u<p;u++)d.push(f[u].clone(t));this.morphAttributes[c]=d}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,d=a.length;c<d;c++){const f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const ha=new G,yf=new G,Mf=new He;class Yn{constructor(e=new G(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const s=ha.subVectors(i,t).cross(yf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){const s=e.delta(ha),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||Mf.getNormalMatrix(e),s=this.coplanarPoint(ha).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let bf=0;class Qi extends vi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:bf++}),this.uuid=As(),this.name="",this.type="Material",this.blending=_s,this.side=gi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ad,this.blendDst=Rd,this.blendEquation=ki,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Fe(0,0,0),this.blendAlpha=0,this.depthFunc=Ss,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Vh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=$r,this.stencilZFail=$r,this.stencilZPass=$r,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){Be(`Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Be(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Fe().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new Yn().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Je().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Je().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const Nn=new G,fa=new G,Vs=new G,Ws=new G;class jd{constructor(e=new G,t=new G(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Nn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Nn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Nn.copy(this.origin).addScaledVector(this.direction,t),Nn.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){fa.copy(e).add(t).multiplyScalar(.5),Vs.copy(t).sub(e).normalize(),Ws.copy(this.origin).sub(fa);const r=e.distanceTo(t)*.5,a=-this.direction.dot(Vs),o=Ws.dot(this.direction),l=-Ws.dot(Vs),c=Ws.lengthSq(),d=Math.abs(1-a*a);let f,u,p,g;if(d>0)if(f=a*l-o,u=a*o-l,g=r*d,f>=0)if(u>=-g)if(u<=g){const v=1/d;f*=v,u*=v,p=f*(f+a*u+2*o)+u*(a*f+u+2*l)+c}else u=r,f=Math.max(0,-(a*u+o)),p=-f*f+u*(u+2*l)+c;else u=-r,f=Math.max(0,-(a*u+o)),p=-f*f+u*(u+2*l)+c;else u<=-g?(f=Math.max(0,-(-a*r+o)),u=f>0?-r:Math.min(Math.max(-r,-l),r),p=-f*f+u*(u+2*l)+c):u<=g?(f=0,u=Math.min(Math.max(-r,-l),r),p=u*(u+2*l)+c):(f=Math.max(0,-(a*r+o)),u=f>0?r:Math.min(Math.max(-r,-l),r),p=-f*f+u*(u+2*l)+c);else u=a>0?-r:r,f=Math.max(0,-(a*u+o)),p=-f*f+u*(u+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(fa).addScaledVector(Vs,u),p}intersectSphere(e,t){if(e.radius<0)return null;Nn.subVectors(e.center,this.origin);const i=Nn.dot(this.direction),s=Nn.dot(Nn)-i*i,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l;const c=1/this.direction.x,d=1/this.direction.y,f=1/this.direction.z,u=this.origin;return c>=0?(i=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(i=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),d>=0?(r=(e.min.y-u.y)*d,a=(e.max.y-u.y)*d):(r=(e.max.y-u.y)*d,a=(e.min.y-u.y)*d),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),f>=0?(o=(e.min.z-u.z)*f,l=(e.max.z-u.z)*f):(o=(e.max.z-u.z)*f,l=(e.min.z-u.z)*f),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Nn)!==null}intersectTriangle(e,t,i,s,r){const a=this.origin,o=this.direction,l=o.x,c=o.y,d=o.z,f=e.x-a.x,u=e.y-a.y,p=e.z-a.z,g=t.x-a.x,v=t.y-a.y,x=t.z-a.z,h=i.x-a.x,_=i.y-a.y,b=i.z-a.z,S=Math.abs(l),w=Math.abs(c),y=Math.abs(d);let m,M,R,A,L,P,I,D,k,X,O,H;if(S>=w&&S>=y?(R=l,P=f,k=g,H=h,l>=0?(m=c,M=d,A=u,L=p,I=v,D=x,X=_,O=b):(m=d,M=c,A=p,L=u,I=x,D=v,X=b,O=_)):w>=y?(R=c,P=u,k=v,H=_,c>=0?(m=d,M=l,A=p,L=f,I=x,D=g,X=b,O=h):(m=l,M=d,A=f,L=p,I=g,D=x,X=h,O=b)):(R=d,P=p,k=x,H=b,d>=0?(m=l,M=c,A=f,L=u,I=g,D=v,X=h,O=_):(m=c,M=l,A=u,L=f,I=v,D=g,X=_,O=h)),R===0)return null;const U=m/R,B=M/R,Y=1/R,re=A-U*P,pe=L-B*P,j=I-U*k,le=D-B*k,ve=X-U*H,ge=O-B*H,ie=ve*le-ge*j,be=re*ge-pe*ve,$e=j*pe-le*re;if(s){if(ie<0||be<0||$e<0)return null}else if((ie<0||be<0||$e<0)&&(ie>0||be>0||$e>0))return null;const Se=ie+be+$e;if(Se===0)return null;const Ne=Y*(ie*P+be*k+$e*H);return(Se>0?Ne<0:Ne>0)?null:this.at(Ne/Se,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Ef extends Qi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Fe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ti,this.combine=Cd,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Bc=new ut,li=new jd,Xs=new Ji,kc=new G,$s=new G,qs=new G,Ys=new G,pa=new G,Ks=new G,Gc=new G,Zs=new G;class Tt extends Dt{constructor(e=new tn,t=new Ef){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){const i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);const o=this.morphTargetInfluences;if(r&&o){Ks.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const d=o[l],f=r[l];d!==0&&(pa.fromBufferAttribute(f,e),a?Ks.addScaledVector(pa,d):Ks.addScaledVector(pa.sub(t),d))}t.add(Ks)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Xs.copy(i.boundingSphere),Xs.applyMatrix4(r),li.copy(e.ray).recast(e.near),!(Xs.containsPoint(li.origin)===!1&&(li.intersectSphere(Xs,kc)===null||li.origin.distanceToSquared(kc)>(e.far-e.near)**2))&&(Bc.copy(r).invert(),li.copy(e.ray).applyMatrix4(Bc),!(i.boundingBox!==null&&li.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,li)))}_computeIntersections(e,t,i){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,d=r.attributes.uv1,f=r.attributes.normal,u=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=u.length;g<v;g++){const x=u[g],h=a[x.materialIndex],_=Math.max(x.start,p.start),b=Math.min(o.count,Math.min(x.start+x.count,p.start+p.count));for(let S=_,w=b;S<w;S+=3){const y=o.getX(S),m=o.getX(S+1),M=o.getX(S+2);s=Js(this,h,e,i,c,d,f,y,m,M),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=x.materialIndex,t.push(s))}}else{const g=Math.max(0,p.start),v=Math.min(o.count,p.start+p.count);for(let x=g,h=v;x<h;x+=3){const _=o.getX(x),b=o.getX(x+1),S=o.getX(x+2);s=Js(this,a,e,i,c,d,f,_,b,S),s&&(s.faceIndex=Math.floor(x/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,v=u.length;g<v;g++){const x=u[g],h=a[x.materialIndex],_=Math.max(x.start,p.start),b=Math.min(l.count,Math.min(x.start+x.count,p.start+p.count));for(let S=_,w=b;S<w;S+=3){const y=S,m=S+1,M=S+2;s=Js(this,h,e,i,c,d,f,y,m,M),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=x.materialIndex,t.push(s))}}else{const g=Math.max(0,p.start),v=Math.min(l.count,p.start+p.count);for(let x=g,h=v;x<h;x+=3){const _=x,b=x+1,S=x+2;s=Js(this,a,e,i,c,d,f,_,b,S),s&&(s.faceIndex=Math.floor(x/3),t.push(s))}}}}function wf(n,e,t,i,s,r,a,o){let l;if(e.side===Zt?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===gi,o),l===null)return null;Zs.copy(o),Zs.applyMatrix4(n.matrixWorld);const c=t.ray.origin.distanceTo(Zs);return c<t.near||c>t.far?null:{distance:c,point:Zs.clone(),object:n}}function Js(n,e,t,i,s,r,a,o,l,c){n.getVertexPosition(o,$s),n.getVertexPosition(l,qs),n.getVertexPosition(c,Ys);const d=wf(n,e,t,i,$s,qs,Ys,Gc);if(d){const f=new G;fn.getBarycoord(Gc,$s,qs,Ys,f),s&&(d.uv=fn.getInterpolatedAttribute(s,o,l,c,f,new Je)),r&&(d.uv1=fn.getInterpolatedAttribute(r,o,l,c,f,new Je)),a&&(d.normal=fn.getInterpolatedAttribute(a,o,l,c,f,new G),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));const u={a:o,b:l,c,normal:new G,materialIndex:0};fn.getNormal($s,qs,Ys,u.normal),d.face=u,d.barycoord=f}return d}class eu extends Vt{constructor(e=null,t=1,i=1,s,r,a,o,l,c=Ft,d=Ft,f,u){super(null,a,o,l,c,d,s,r,f,u),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Hc extends Kt{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Ii=new ut,Vc=new ut,Qs=[],Wc=new ni,Tf=new ut,as=new Tt,os=new Ji;class Af extends Tt{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Hc(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Tf)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ni),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Ii),Wc.copy(e.boundingBox).applyMatrix4(Ii),this.boundingBox.union(Wc)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ji),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Ii),os.copy(e.boundingSphere).applyMatrix4(Ii),this.boundingSphere.union(os)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,t){const i=this.matrixWorld,s=this.count;if(as.geometry=this.geometry,as.material=this.material,as.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),os.copy(this.boundingSphere),os.applyMatrix4(i),e.ray.intersectsSphere(os)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ii),Vc.multiplyMatrices(i,Ii),as.matrixWorld=Vc,as.raycast(e,Qs);for(let a=0,o=Qs.length;a<o;a++){const l=Qs[a];l.instanceId=r,l.object=this,t.push(l)}Qs.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Hc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){const i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new eu(new Float32Array(s*this.count),s,this.count,Go,pn));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<i.length;c++)a+=i[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const di=new Ji,Rf=new Je(.5,.5),js=new G;class Es{constructor(e=new Yn,t=new Yn,i=new Yn,s=new Yn,r=new Yn,a=new Yn){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=mn,i=!1){const s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],d=r[4],f=r[5],u=r[6],p=r[7],g=r[8],v=r[9],x=r[10],h=r[11],_=r[12],b=r[13],S=r[14],w=r[15];if(s[0].setComponents(c-a,p-d,h-g,w-_).normalize(),s[1].setComponents(c+a,p+d,h+g,w+_).normalize(),s[2].setComponents(c+o,p+f,h+v,w+b).normalize(),s[3].setComponents(c-o,p-f,h-v,w-b).normalize(),i)s[4].setComponents(l,u,x,S).normalize(),s[5].setComponents(c-l,p-u,h-x,w-S).normalize();else if(s[4].setComponents(c-l,p-u,h-x,w-S).normalize(),t===mn)s[5].setComponents(c+l,p+u,h+x,w+S).normalize();else if(t===bs)s[5].setComponents(l,u,x,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),di.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),di.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(di)}intersectsSprite(e){di.center.set(0,0,0);const t=Rf.distanceTo(e.center);return di.radius=.7071067811865476+t,di.applyMatrix4(e.matrixWorld),this.intersectsSphere(di)}intersectsSphere(e){const t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const s=t[i];if(js.x=s.normal.x>0?e.max.x:e.min.x,js.y=s.normal.y>0?e.max.y:e.min.y,js.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(js)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const Xc=new ut;class qo{constructor(){this.coordinateSystem=mn,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){const r=t[s];Xc.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new Es),i[s].setFromProjectionMatrix(Xc,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Es),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new qo().copy(this)}}class tu extends Qi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Fe(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const Lr=new G,Pr=new G,$c=new ut,cs=new jd,er=new Ji,ma=new G,qc=new G;class Cf extends Dt{constructor(e=new tn,t=new tu){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)Lr.fromBufferAttribute(t,s-1),Pr.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=Lr.distanceTo(Pr);e.setAttribute("lineDistance",new At(i,1))}else Be("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),er.copy(i.boundingSphere),er.applyMatrix4(s),er.radius+=r,e.ray.intersectsSphere(er)===!1)return;$c.copy(s).invert(),cs.copy(e.ray).applyMatrix4($c);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,d=i.index,u=i.attributes.position;if(d!==null){const p=Math.max(0,a.start),g=Math.min(d.count,a.start+a.count);for(let v=p,x=g-1;v<x;v+=c){const h=d.getX(v),_=d.getX(v+1),b=tr(this,e,cs,l,h,_,v);b&&t.push(b)}if(this.isLineLoop){const v=d.getX(g-1),x=d.getX(p),h=tr(this,e,cs,l,v,x,g-1);h&&t.push(h)}}else{const p=Math.max(0,a.start),g=Math.min(u.count,a.start+a.count);for(let v=p,x=g-1;v<x;v+=c){const h=tr(this,e,cs,l,v,v+1,v);h&&t.push(h)}if(this.isLineLoop){const v=tr(this,e,cs,l,g-1,p,g-1);v&&t.push(v)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function tr(n,e,t,i,s,r,a){const o=n.geometry.attributes.position;if(Lr.fromBufferAttribute(o,s),Pr.fromBufferAttribute(o,r),t.distanceSqToSegment(Lr,Pr,ma,qc)>i)return;ma.applyMatrix4(n.matrixWorld);const c=e.ray.origin.distanceTo(ma);if(!(c<e.near||c>e.far))return{distance:c,point:qc.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}const Yc=new G,Kc=new G;class Lf extends Cf{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,i=[];for(let s=0,r=t.count;s<r;s+=2)Yc.fromBufferAttribute(t,s),Kc.fromBufferAttribute(t,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+Yc.distanceTo(Kc);e.setAttribute("lineDistance",new At(i,1))}else Be("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class nu extends Vt{constructor(e=[],t=$i,i,s,r,a,o,l,c,d){super(e,t,i,s,r,a,o,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Yi extends Vt{constructor(e,t,i=wn,s,r,a,o=Ft,l=Ft,c,d=ei,f=1){if(d!==ei&&d!==Jn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const u={width:e,height:t,depth:f};super(u,s,r,a,o,l,d,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new $o(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class iu extends Yi{constructor(e,t=wn,i=$i,s,r,a=Ft,o=Ft,l,c=ei){const d={width:e,height:e,depth:1},f=[d,d,d,d,d,d];super(e,e,t,i,s,r,a,o,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class su extends Vt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class An extends tn{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],d=[],f=[];let u=0,p=0;g("z","y","x",-1,-1,i,t,e,a,r,0),g("z","y","x",1,-1,i,t,-e,a,r,1),g("x","z","y",1,1,e,i,t,s,a,2),g("x","z","y",1,-1,e,i,-t,s,a,3),g("x","y","z",1,-1,e,t,i,s,r,4),g("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new At(c,3)),this.setAttribute("normal",new At(d,3)),this.setAttribute("uv",new At(f,2));function g(v,x,h,_,b,S,w,y,m,M,R){const A=S/m,L=w/M,P=S/2,I=w/2,D=y/2,k=m+1,X=M+1;let O=0,H=0;const U=new G;for(let B=0;B<X;B++){const Y=B*L-I;for(let re=0;re<k;re++){const pe=re*A-P;U[v]=pe*_,U[x]=Y*b,U[h]=D,c.push(U.x,U.y,U.z),U[v]=0,U[x]=0,U[h]=y>0?1:-1,d.push(U.x,U.y,U.z),f.push(re/m),f.push(1-B/M),O+=1}}for(let B=0;B<M;B++)for(let Y=0;Y<m;Y++){const re=u+Y+k*B,pe=u+Y+k*(B+1),j=u+(Y+1)+k*(B+1),le=u+(Y+1)+k*B;l.push(re,pe,le),l.push(pe,j,le),H+=6}o.addGroup(p,H,R),p+=H,u+=O}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new An(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class Rs extends tn{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const d=[],f=[],u=[],p=[];let g=0;const v=[],x=i/2;let h=0;_(),a===!1&&(e>0&&b(!0),t>0&&b(!1)),this.setIndex(d),this.setAttribute("position",new At(f,3)),this.setAttribute("normal",new At(u,3)),this.setAttribute("uv",new At(p,2));function _(){const S=new G,w=new G;let y=0;const m=(t-e)/i;for(let M=0;M<=r;M++){const R=[],A=M/r,L=A*(t-e)+e;for(let P=0;P<=s;P++){const I=P/s,D=I*l+o,k=Math.sin(D),X=Math.cos(D);w.x=L*k,w.y=-A*i+x,w.z=L*X,f.push(w.x,w.y,w.z),S.set(k,m,X).normalize(),u.push(S.x,S.y,S.z),p.push(I,1-A),R.push(g++)}v.push(R)}for(let M=0;M<s;M++)for(let R=0;R<r;R++){const A=v[R][M],L=v[R+1][M],P=v[R+1][M+1],I=v[R][M+1];(e>0||R!==0)&&(d.push(A,L,I),y+=3),(t>0||R!==r-1)&&(d.push(L,P,I),y+=3)}c.addGroup(h,y,0),h+=y}function b(S){const w=g,y=new Je,m=new G;let M=0;const R=S===!0?e:t,A=S===!0?1:-1;for(let P=1;P<=s;P++)f.push(0,x*A,0),u.push(0,A,0),p.push(.5,.5),g++;const L=g;for(let P=0;P<=s;P++){const D=P/s*l+o,k=Math.cos(D),X=Math.sin(D);m.x=R*X,m.y=x*A,m.z=R*k,f.push(m.x,m.y,m.z),u.push(0,A,0),y.x=k*.5+.5,y.y=X*.5*A+.5,p.push(y.x,y.y),g++}for(let P=0;P<s;P++){const I=w+P,D=L+P;S===!0?d.push(D,D+1,I):d.push(D+1,D,I),M+=3}c.addGroup(h,M,S===!0?1:2),h+=M}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Rs(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Yo extends Rs{constructor(e=1,t=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new Yo(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Cs extends tn{constructor(e=[],t=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:s};const r=[],a=[];o(s),c(i),d(),this.setAttribute("position",new At(r,3)),this.setAttribute("normal",new At(r.slice(),3)),this.setAttribute("uv",new At(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(_){const b=new G,S=new G,w=new G;for(let y=0;y<t.length;y+=3)p(t[y+0],b),p(t[y+1],S),p(t[y+2],w),l(b,S,w,_)}function l(_,b,S,w){const y=w+1,m=[];for(let M=0;M<=y;M++){m[M]=[];const R=_.clone().lerp(S,M/y),A=b.clone().lerp(S,M/y),L=y-M;for(let P=0;P<=L;P++)P===0&&M===y?m[M][P]=R:m[M][P]=R.clone().lerp(A,P/L)}for(let M=0;M<y;M++)for(let R=0;R<2*(y-M)-1;R++){const A=Math.floor(R/2);R%2===0?(u(m[M][A+1]),u(m[M+1][A]),u(m[M][A])):(u(m[M][A+1]),u(m[M+1][A+1]),u(m[M+1][A]))}}function c(_){const b=new G;for(let S=0;S<r.length;S+=3)b.x=r[S+0],b.y=r[S+1],b.z=r[S+2],b.normalize().multiplyScalar(_),r[S+0]=b.x,r[S+1]=b.y,r[S+2]=b.z}function d(){const _=new G;for(let b=0;b<r.length;b+=3){_.x=r[b+0],_.y=r[b+1],_.z=r[b+2];const S=x(_)/2/Math.PI+.5,w=h(_)/Math.PI+.5;a.push(S,1-w)}g(),f()}function f(){for(let _=0;_<a.length;_+=6){const b=a[_+0],S=a[_+2],w=a[_+4],y=Math.max(b,S,w),m=Math.min(b,S,w);y>.9&&m<.1&&(b<.2&&(a[_+0]+=1),S<.2&&(a[_+2]+=1),w<.2&&(a[_+4]+=1))}}function u(_){r.push(_.x,_.y,_.z)}function p(_,b){const S=_*3;b.x=e[S+0],b.y=e[S+1],b.z=e[S+2]}function g(){const _=new G,b=new G,S=new G,w=new G,y=new Je,m=new Je,M=new Je;for(let R=0,A=0;R<r.length;R+=9,A+=6){_.set(r[R+0],r[R+1],r[R+2]),b.set(r[R+3],r[R+4],r[R+5]),S.set(r[R+6],r[R+7],r[R+8]),y.set(a[A+0],a[A+1]),m.set(a[A+2],a[A+3]),M.set(a[A+4],a[A+5]),w.copy(_).add(b).add(S).divideScalar(3);const L=x(w);v(y,A+0,_,L),v(m,A+2,b,L),v(M,A+4,S,L)}}function v(_,b,S,w){w<0&&_.x===1&&(a[b]=_.x-1),S.x===0&&S.z===0&&(a[b]=w/2/Math.PI+.5)}function x(_){return Math.atan2(_.z,-_.x)}function h(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Cs(e.vertices,e.indices,e.radius,e.detail)}}class Ko extends Cs{constructor(e=1,t=0){const i=(1+Math.sqrt(5))/2,s=1/i,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-i,0,-s,i,0,s,-i,0,s,i,-s,-i,0,-s,i,0,s,-i,0,s,i,0,-i,0,-s,i,0,-s,-i,0,s,i,0,s],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Ko(e.radius,e.detail)}}class Zo extends Cs{constructor(e=1,t=0){const i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Zo(e.radius,e.detail)}}class Jo extends Cs{constructor(e=1,t=0){const i=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(i,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Jo(e.radius,e.detail)}}class Ls extends tn{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};const r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,d=l+1,f=e/o,u=t/l,p=[],g=[],v=[],x=[];for(let h=0;h<d;h++){const _=h*u-a;for(let b=0;b<c;b++){const S=b*f-r;g.push(S,-_,0),v.push(0,0,1),x.push(b/o),x.push(1-h/l)}}for(let h=0;h<l;h++)for(let _=0;_<o;_++){const b=_+c*h,S=_+c*(h+1),w=_+1+c*(h+1),y=_+1+c*h;p.push(b,S,y),p.push(S,w,y)}this.setIndex(p),this.setAttribute("position",new At(g,3)),this.setAttribute("normal",new At(v,3)),this.setAttribute("uv",new At(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ls(e.width,e.height,e.widthSegments,e.heightSegments)}}function Ki(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const s=n[t][i];if(Zc(s))s.isRenderTargetTexture?(Be("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(Zc(s[0])){const r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function Ht(n){const e={};for(let t=0;t<n.length;t++){const i=Ki(n[t]);for(const s in i)e[s]=i[s]}return e}function Zc(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Pf(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function ru(n){const e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:et.workingColorSpace}const Df={clone:Ki,merge:Ht};var Nf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,If=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class _i extends Qi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Nf,this.fragmentShader=If,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ki(e.uniforms),this.uniformsGroups=Pf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const i in e.uniforms){const s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new Fe().setHex(s.value);break;case"v2":this.uniforms[i].value=new Je().fromArray(s.value);break;case"v3":this.uniforms[i].value=new G().fromArray(s.value);break;case"v4":this.uniforms[i].value=new Mt().fromArray(s.value);break;case"m3":this.uniforms[i].value=new He().fromArray(s.value);break;case"m4":this.uniforms[i].value=new ut().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class Uf extends _i{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class gn extends Qi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Fe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Fe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=vo,this.normalScale=new Je(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ti,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Ff extends Qi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Gh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Of extends Qi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class au extends Dt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Fe(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class ou extends au{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Dt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Fe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const ga=new ut,Jc=new G,Qc=new G;class zf{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Je(512,512),this.mapType=en,this.map=null,this.mapPass=null,this.matrix=new ut,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Es,this._frameExtents=new Je(1,1),this._viewportCount=1,this._viewports=[new Mt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;Jc.setFromMatrixPosition(e.matrixWorld),t.position.copy(Jc),Qc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Qc),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,s){ga.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(ga,e.coordinateSystem,e.reversedDepth);const r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===bs||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(ga)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const nr=new G,ir=new Si,_n=new G;class cu extends Dt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ut,this.projectionMatrix=new ut,this.projectionMatrixInverse=new ut,this.coordinateSystem=mn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(nr,ir,_n),_n.x===1&&_n.y===1&&_n.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(nr,ir,_n.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(nr,ir,_n),_n.x===1&&_n.y===1&&_n.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(nr,ir,_n.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const qn=new G,jc=new Je,el=new Je;class qt extends cu{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=So*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(qr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return So*2*Math.atan(Math.tan(qr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){qn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(qn.x,qn.y).multiplyScalar(-e/qn.z),qn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(qn.x,qn.y).multiplyScalar(-e/qn.z)}getViewSize(e,t){return this.getViewBounds(e,jc,el),t.subVectors(el,jc)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(qr*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class lu extends cu{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=d*this.view.offsetY,l=o-d*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Bf extends zf{constructor(){super(new lu(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class du extends au{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Dt.DEFAULT_UP),this.updateMatrix(),this.target=new Dt,this.shadow=new Bf}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const Ui=-90,Fi=1;class yo extends Dt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new qt(Ui,Fi,e,t);s.layers=this.layers,this.add(s);const r=new qt(Ui,Fi,e,t);r.layers=this.layers,this.add(r);const a=new qt(Ui,Fi,e,t);a.layers=this.layers,this.add(a);const o=new qt(Ui,Fi,e,t);o.layers=this.layers,this.add(o);const l=new qt(Ui,Fi,e,t);l.layers=this.layers,this.add(l);const c=new qt(Ui,Fi,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(const c of t)this.remove(c);if(e===mn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===bs)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,d]=this.children,f=e.getRenderTarget(),u=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const v=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let x=!1;e.isWebGLRenderer===!0?x=e.state.buffers.depth.getReversed():x=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,2,s),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,3,s),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,s),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=v,e.setRenderTarget(i,5,s),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,d),e.setRenderTarget(f,u,p),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class kf extends qt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}class Gf extends Lf{constructor(e=10,t=10,i=4473924,s=8947848){i=new Fe(i),s=new Fe(s);const r=t/2,a=e/t,o=e/2,l=[],c=[];for(let u=0,p=0,g=-o;u<=t;u++,g+=a){l.push(-o,0,g,o,0,g),l.push(g,0,-o,g,0,o);const v=u===r?i:s;v.toArray(c,p),p+=3,v.toArray(c,p),p+=3,v.toArray(c,p),p+=3,v.toArray(c,p),p+=3}const d=new tn;d.setAttribute("position",new At(l,3)),d.setAttribute("color",new At(c,3));const f=new tu({vertexColors:!0,toneMapped:!1});super(d,f),this.type="GridHelper"}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}}function tl(n,e,t,i){const s=Hf(i);switch(t){case Hd:return n*e;case Go:return n*e/s.components*s.byteLength;case Ho:return n*e/s.components*s.byteLength;case xi:return n*e*2/s.components*s.byteLength;case Vo:return n*e*2/s.components*s.byteLength;case Vd:return n*e*3/s.components*s.byteLength;case bn:return n*e*4/s.components*s.byteLength;case Wo:return n*e*4/s.components*s.byteLength;case gr:case xr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case _r:case vr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Va:case Xa:return Math.max(n,16)*Math.max(e,8)/4;case Ha:case Wa:return Math.max(n,8)*Math.max(e,8)/2;case $a:case qa:case Ka:case Za:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Ya:case wr:case Ja:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Qa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case ja:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case eo:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case to:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case no:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case io:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case so:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case ro:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case ao:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case oo:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case co:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case lo:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case uo:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case ho:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case fo:case po:case mo:return Math.ceil(n/4)*Math.ceil(e/4)*16;case go:case xo:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Tr:case _o:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Hf(n){switch(n){case en:case zd:return{byteLength:1,components:1};case Ms:case Bd:case Tn:return{byteLength:2,components:1};case Bo:case ko:return{byteLength:2,components:4};case wn:case zo:case pn:return{byteLength:4,components:1};case kd:case Gd:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Oo}}));typeof window<"u"&&(window.__THREE__?Be("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Oo);function uu(){let n=null,e=!1,t=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function Vf(n){const e=new WeakMap;function t(o,l){const c=o.array,d=o.usage,f=c.byteLength,u=n.createBuffer();n.bindBuffer(l,u),n.bufferData(l,c,d),o.onUploadCallback();let p;if(c instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=n.SHORT;else if(c instanceof Uint32Array)p=n.UNSIGNED_INT;else if(c instanceof Int32Array)p=n.INT;else if(c instanceof Int8Array)p=n.BYTE;else if(c instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:f}}function i(o,l,c){const d=l.array,f=l.updateRanges;if(n.bindBuffer(c,o),f.length===0)n.bufferSubData(c,0,d);else{f.sort((p,g)=>p.start-g.start);let u=0;for(let p=1;p<f.length;p++){const g=f[u],v=f[p];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++u,f[u]=v)}f.length=u+1;for(let p=0,g=f.length;p<g;p++){const v=f[p];n.bufferSubData(c,v.start*d.BYTES_PER_ELEMENT,d,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const d=e.get(o);(!d||d.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var Wf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Xf=`#ifdef USE_ALPHAHASH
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
#endif`,$f=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,qf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Yf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Kf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Zf=`#ifdef USE_AOMAP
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
#endif`,Jf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Qf=`#ifdef USE_BATCHING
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
#endif`,jf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,ep=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,tp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,np=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,ip=`#ifdef USE_IRIDESCENCE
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
#endif`,sp=`#ifdef USE_BUMPMAP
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
#endif`,rp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,ap=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,op=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,cp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,lp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,dp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,up=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,hp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,fp=`#define PI 3.141592653589793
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
} // validated`,pp=`vec3 transformedNormal = objectNormal;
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
#endif`,mp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,gp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,xp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,_p=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,vp="gl_FragColor = linearToOutputTexel( gl_FragColor );",Sp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,yp=`#ifdef USE_ENVMAP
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
#endif`,Mp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,bp=`#ifdef USE_ENVMAP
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
#endif`,Ep=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,wp=`#ifdef USE_ENVMAP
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
#endif`,Tp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ap=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Rp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Cp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Lp=`#ifdef USE_GRADIENTMAP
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
}`,Pp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Dp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Np=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ip=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Up=`#ifdef USE_ENVMAP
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
#endif`,Fp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Op=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,zp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Bp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,kp=`PhysicalMaterial material;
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
#endif`,Gp=`uniform sampler2D dfgLUT;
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
}`,Hp=`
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
#endif`,Vp=`#if defined( RE_IndirectDiffuse )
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
#endif`,Wp=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Xp=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,$p=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,qp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Yp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Kp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Zp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Jp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Qp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,jp=`#if defined( USE_POINTS_UV )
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
#endif`,em=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,tm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,nm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,im=`#if defined( USE_MORPHCOLORS )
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
#endif`,sm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,rm=`#ifdef USE_MORPHTARGETS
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
#endif`,am=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,om=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,cm=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,lm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,dm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,um=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,hm=`#ifdef USE_NORMALMAP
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
#endif`,fm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,pm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,mm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,gm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,xm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,_m=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,vm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Sm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,ym=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Mm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,bm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Em=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,wm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Tm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Am=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Rm=`float getShadowMask() {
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
}`,Cm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Lm=`#ifdef USE_SKINNING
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
#endif`,Pm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Dm=`#ifdef USE_SKINNING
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
#endif`,Nm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Im=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Um=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Fm=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Om=`#ifdef USE_TRANSMISSION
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
#endif`,zm=`#ifdef USE_TRANSMISSION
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
#endif`,Bm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,km=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Gm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Hm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Vm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Wm=`uniform sampler2D t2D;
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
}`,Xm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$m=`uniform float backgroundBlurriness;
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
}`,qm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ym=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Km=`#include <common>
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
}`,Zm=`#if DEPTH_PACKING == 3200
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
}`,Jm=`#define DISTANCE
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
}`,Qm=`#define DISTANCE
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
}`,jm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,eg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,tg=`uniform float scale;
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
}`,ng=`uniform vec3 diffuse;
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
}`,ig=`#include <common>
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
}`,sg=`uniform vec3 diffuse;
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
}`,rg=`#define LAMBERT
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
}`,ag=`#define LAMBERT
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
}`,og=`#define MATCAP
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
}`,cg=`#define MATCAP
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
}`,lg=`#define NORMAL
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
}`,dg=`#define NORMAL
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
}`,ug=`#define PHONG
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
}`,hg=`#define PHONG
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
}`,fg=`#define STANDARD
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
}`,pg=`#define STANDARD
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
}`,mg=`#define TOON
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
}`,gg=`#define TOON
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
}`,xg=`uniform float size;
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
}`,_g=`uniform vec3 diffuse;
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
}`,vg=`#include <common>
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
}`,Sg=`uniform vec3 color;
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
}`,yg=`uniform float rotation;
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
}`,Mg=`uniform vec3 diffuse;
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
}`,Xe={alphahash_fragment:Wf,alphahash_pars_fragment:Xf,alphamap_fragment:$f,alphamap_pars_fragment:qf,alphatest_fragment:Yf,alphatest_pars_fragment:Kf,aomap_fragment:Zf,aomap_pars_fragment:Jf,batching_pars_vertex:Qf,batching_vertex:jf,begin_vertex:ep,beginnormal_vertex:tp,bsdfs:np,iridescence_fragment:ip,bumpmap_pars_fragment:sp,clipping_planes_fragment:rp,clipping_planes_pars_fragment:ap,clipping_planes_pars_vertex:op,clipping_planes_vertex:cp,color_fragment:lp,color_pars_fragment:dp,color_pars_vertex:up,color_vertex:hp,common:fp,defaultnormal_vertex:pp,displacementmap_pars_vertex:mp,displacementmap_vertex:gp,emissivemap_fragment:xp,emissivemap_pars_fragment:_p,colorspace_fragment:vp,colorspace_pars_fragment:Sp,envmap_fragment:yp,envmap_common_pars_fragment:Mp,envmap_pars_fragment:bp,envmap_pars_vertex:Ep,envmap_physical_pars_fragment:Up,envmap_vertex:wp,fog_vertex:Tp,fog_pars_vertex:Ap,fog_fragment:Rp,fog_pars_fragment:Cp,gradientmap_pars_fragment:Lp,lightmap_pars_fragment:Pp,lights_lambert_fragment:Dp,lights_lambert_pars_fragment:Np,lights_pars_begin:Ip,lights_toon_fragment:Fp,lights_toon_pars_fragment:Op,lights_phong_fragment:zp,lights_phong_pars_fragment:Bp,lights_physical_fragment:kp,lights_physical_pars_fragment:Gp,lights_fragment_begin:Hp,lights_fragment_maps:Vp,lights_fragment_end:Wp,lightprobes_pars_fragment:Xp,logdepthbuf_fragment:$p,logdepthbuf_pars_fragment:qp,logdepthbuf_pars_vertex:Yp,logdepthbuf_vertex:Kp,map_fragment:Zp,map_pars_fragment:Jp,map_particle_fragment:Qp,map_particle_pars_fragment:jp,metalnessmap_fragment:em,metalnessmap_pars_fragment:tm,morphinstance_vertex:nm,morphcolor_vertex:im,morphnormal_vertex:sm,morphtarget_pars_vertex:rm,morphtarget_vertex:am,normal_fragment_begin:om,normal_fragment_maps:cm,normal_pars_fragment:lm,normal_pars_vertex:dm,normal_vertex:um,normalmap_pars_fragment:hm,clearcoat_normal_fragment_begin:fm,clearcoat_normal_fragment_maps:pm,clearcoat_pars_fragment:mm,iridescence_pars_fragment:gm,opaque_fragment:xm,packing:_m,premultiplied_alpha_fragment:vm,project_vertex:Sm,dithering_fragment:ym,dithering_pars_fragment:Mm,roughnessmap_fragment:bm,roughnessmap_pars_fragment:Em,shadowmap_pars_fragment:wm,shadowmap_pars_vertex:Tm,shadowmap_vertex:Am,shadowmask_pars_fragment:Rm,skinbase_vertex:Cm,skinning_pars_vertex:Lm,skinning_vertex:Pm,skinnormal_vertex:Dm,specularmap_fragment:Nm,specularmap_pars_fragment:Im,tonemapping_fragment:Um,tonemapping_pars_fragment:Fm,transmission_fragment:Om,transmission_pars_fragment:zm,uv_pars_fragment:Bm,uv_pars_vertex:km,uv_vertex:Gm,worldpos_vertex:Hm,background_vert:Vm,background_frag:Wm,backgroundCube_vert:Xm,backgroundCube_frag:$m,cube_vert:qm,cube_frag:Ym,depth_vert:Km,depth_frag:Zm,distance_vert:Jm,distance_frag:Qm,equirect_vert:jm,equirect_frag:eg,linedashed_vert:tg,linedashed_frag:ng,meshbasic_vert:ig,meshbasic_frag:sg,meshlambert_vert:rg,meshlambert_frag:ag,meshmatcap_vert:og,meshmatcap_frag:cg,meshnormal_vert:lg,meshnormal_frag:dg,meshphong_vert:ug,meshphong_frag:hg,meshphysical_vert:fg,meshphysical_frag:pg,meshtoon_vert:mg,meshtoon_frag:gg,points_vert:xg,points_frag:_g,shadow_vert:vg,shadow_frag:Sg,sprite_vert:yg,sprite_frag:Mg},ye={common:{diffuse:{value:new Fe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new He}},envmap:{envMap:{value:null},envMapRotation:{value:new He},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new He}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new He}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new He},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new He},normalScale:{value:new Je(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new He},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new He}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new He}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new He}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Fe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Fe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0},uvTransform:{value:new He}},sprite:{diffuse:{value:new Fe(16777215)},opacity:{value:1},center:{value:new Je(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}}},Mn={basic:{uniforms:Ht([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.fog]),vertexShader:Xe.meshbasic_vert,fragmentShader:Xe.meshbasic_frag},lambert:{uniforms:Ht([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,ye.lights,{emissive:{value:new Fe(0)},envMapIntensity:{value:1}}]),vertexShader:Xe.meshlambert_vert,fragmentShader:Xe.meshlambert_frag},phong:{uniforms:Ht([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,ye.lights,{emissive:{value:new Fe(0)},specular:{value:new Fe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphong_vert,fragmentShader:Xe.meshphong_frag},standard:{uniforms:Ht([ye.common,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.roughnessmap,ye.metalnessmap,ye.fog,ye.lights,{emissive:{value:new Fe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag},toon:{uniforms:Ht([ye.common,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.gradientmap,ye.fog,ye.lights,{emissive:{value:new Fe(0)}}]),vertexShader:Xe.meshtoon_vert,fragmentShader:Xe.meshtoon_frag},matcap:{uniforms:Ht([ye.common,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,{matcap:{value:null}}]),vertexShader:Xe.meshmatcap_vert,fragmentShader:Xe.meshmatcap_frag},points:{uniforms:Ht([ye.points,ye.fog]),vertexShader:Xe.points_vert,fragmentShader:Xe.points_frag},dashed:{uniforms:Ht([ye.common,ye.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xe.linedashed_vert,fragmentShader:Xe.linedashed_frag},depth:{uniforms:Ht([ye.common,ye.displacementmap]),vertexShader:Xe.depth_vert,fragmentShader:Xe.depth_frag},normal:{uniforms:Ht([ye.common,ye.bumpmap,ye.normalmap,ye.displacementmap,{opacity:{value:1}}]),vertexShader:Xe.meshnormal_vert,fragmentShader:Xe.meshnormal_frag},sprite:{uniforms:Ht([ye.sprite,ye.fog]),vertexShader:Xe.sprite_vert,fragmentShader:Xe.sprite_frag},background:{uniforms:{uvTransform:{value:new He},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xe.background_vert,fragmentShader:Xe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new He}},vertexShader:Xe.backgroundCube_vert,fragmentShader:Xe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xe.cube_vert,fragmentShader:Xe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xe.equirect_vert,fragmentShader:Xe.equirect_frag},distance:{uniforms:Ht([ye.common,ye.displacementmap,{referencePosition:{value:new G},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xe.distance_vert,fragmentShader:Xe.distance_frag},shadow:{uniforms:Ht([ye.lights,ye.fog,{color:{value:new Fe(0)},opacity:{value:1}}]),vertexShader:Xe.shadow_vert,fragmentShader:Xe.shadow_frag}};Mn.physical={uniforms:Ht([Mn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new He},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new He},clearcoatNormalScale:{value:new Je(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new He},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new He},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new He},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new He},sheen:{value:0},sheenColor:{value:new Fe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new He},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new He},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new He},transmissionSamplerSize:{value:new Je},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new He},attenuationDistance:{value:0},attenuationColor:{value:new Fe(0)},specularColor:{value:new Fe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new He},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new He},anisotropyVector:{value:new Je},anisotropyMap:{value:null},anisotropyMapTransform:{value:new He}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag};const sr={r:0,b:0,g:0},bg=new ut,hu=new He;hu.set(-1,0,0,0,1,0,0,0,1);function Eg(n,e,t,i,s,r){const a=new Fe(0);let o=s===!0?0:1,l,c,d=null,f=0,u=null;function p(_){let b=_.isScene===!0?_.background:null;if(b&&b.isTexture){const S=_.backgroundBlurriness>0;b=e.get(b,S)}return b}function g(_){let b=!1;const S=p(_);S===null?x(a,o):S&&S.isColor&&(x(S,1),b=!0);const w=n.xr.getEnvironmentBlendMode();w==="additive"?t.buffers.color.setClear(0,0,0,1,r):w==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||b)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function v(_,b){const S=p(b);S&&S.isCubeTexture?(c===void 0&&(c=new Tt(new An(1,1,1),new _i({name:"BackgroundCubeMaterial",uniforms:Ki(Mn.backgroundCube.uniforms),vertexShader:Mn.backgroundCube.vertexShader,fragmentShader:Mn.backgroundCube.fragmentShader,side:Zt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(w,y,m){this.matrixWorld.copyPosition(m.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=S,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(bg.makeRotationFromEuler(b.backgroundRotation)).transpose(),S.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(hu),c.material.toneMapped=et.getTransfer(S.colorSpace)!==ct,(d!==S||f!==S.version||u!==n.toneMapping)&&(c.material.needsUpdate=!0,d=S,f=S.version,u=n.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null)):S&&S.isTexture&&(l===void 0&&(l=new Tt(new Ls(2,2),new _i({name:"BackgroundMaterial",uniforms:Ki(Mn.background.uniforms),vertexShader:Mn.background.vertexShader,fragmentShader:Mn.background.fragmentShader,side:gi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=S,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=et.getTransfer(S.colorSpace)!==ct,S.matrixAutoUpdate===!0&&S.updateMatrix(),l.material.uniforms.uvTransform.value.copy(S.matrix),(d!==S||f!==S.version||u!==n.toneMapping)&&(l.material.needsUpdate=!0,d=S,f=S.version,u=n.toneMapping),l.layers.enableAll(),_.unshift(l,l.geometry,l.material,0,0,null))}function x(_,b){_.getRGB(sr,ru(n)),t.buffers.color.setClear(sr.r,sr.g,sr.b,b,r)}function h(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(_,b=1){a.set(_),o=b,x(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(_){o=_,x(a,o)},render:g,addToRenderList:v,dispose:h}}function wg(n,e){const t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=u(null);let r=s,a=!1;function o(L,P,I,D,k){let X=!1;const O=f(L,D,I,P);r!==O&&(r=O,c(r.object)),X=p(L,D,I,k),X&&g(L,D,I,k),k!==null&&e.update(k,n.ELEMENT_ARRAY_BUFFER),(X||a)&&(a=!1,S(L,P,I,D),k!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(k).buffer))}function l(){return n.createVertexArray()}function c(L){return n.bindVertexArray(L)}function d(L){return n.deleteVertexArray(L)}function f(L,P,I,D){const k=D.wireframe===!0;let X=i[P.id];X===void 0&&(X={},i[P.id]=X);const O=L.isInstancedMesh===!0?L.id:0;let H=X[O];H===void 0&&(H={},X[O]=H);let U=H[I.id];U===void 0&&(U={},H[I.id]=U);let B=U[k];return B===void 0&&(B=u(l()),U[k]=B),B}function u(L){const P=[],I=[],D=[];for(let k=0;k<t;k++)P[k]=0,I[k]=0,D[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:I,attributeDivisors:D,object:L,attributes:{},index:null}}function p(L,P,I,D){const k=r.attributes,X=P.attributes;let O=0;const H=I.getAttributes();for(const U in H)if(H[U].location>=0){const Y=k[U];let re=X[U];if(re===void 0&&(U==="instanceMatrix"&&L.instanceMatrix&&(re=L.instanceMatrix),U==="instanceColor"&&L.instanceColor&&(re=L.instanceColor)),Y===void 0||Y.attribute!==re||re&&Y.data!==re.data)return!0;O++}return r.attributesNum!==O||r.index!==D}function g(L,P,I,D){const k={},X=P.attributes;let O=0;const H=I.getAttributes();for(const U in H)if(H[U].location>=0){let Y=X[U];Y===void 0&&(U==="instanceMatrix"&&L.instanceMatrix&&(Y=L.instanceMatrix),U==="instanceColor"&&L.instanceColor&&(Y=L.instanceColor));const re={};re.attribute=Y,Y&&Y.data&&(re.data=Y.data),k[U]=re,O++}r.attributes=k,r.attributesNum=O,r.index=D}function v(){const L=r.newAttributes;for(let P=0,I=L.length;P<I;P++)L[P]=0}function x(L){h(L,0)}function h(L,P){const I=r.newAttributes,D=r.enabledAttributes,k=r.attributeDivisors;I[L]=1,D[L]===0&&(n.enableVertexAttribArray(L),D[L]=1),k[L]!==P&&(n.vertexAttribDivisor(L,P),k[L]=P)}function _(){const L=r.newAttributes,P=r.enabledAttributes;for(let I=0,D=P.length;I<D;I++)P[I]!==L[I]&&(n.disableVertexAttribArray(I),P[I]=0)}function b(L,P,I,D,k,X,O){O===!0?n.vertexAttribIPointer(L,P,I,k,X):n.vertexAttribPointer(L,P,I,D,k,X)}function S(L,P,I,D){v();const k=D.attributes,X=I.getAttributes(),O=P.defaultAttributeValues;for(const H in X){const U=X[H];if(U.location>=0){let B=k[H];if(B===void 0&&(H==="instanceMatrix"&&L.instanceMatrix&&(B=L.instanceMatrix),H==="instanceColor"&&L.instanceColor&&(B=L.instanceColor)),B!==void 0){const Y=B.normalized,re=B.itemSize,pe=e.get(B);if(pe===void 0)continue;const j=pe.buffer,le=pe.type,ve=pe.bytesPerElement,ge=le===n.INT||le===n.UNSIGNED_INT||B.gpuType===zo;if(B.isInterleavedBufferAttribute){const ie=B.data,be=ie.isInterleavedBuffer===!0?ie.stride:ie.itemSize,$e=B.offset;if(ie.isInstancedInterleavedBuffer||ie.isInstancedBufferAttribute){for(let Se=0;Se<U.locationSize;Se++)h(U.location+Se,ie.meshPerAttribute);L.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=ie.meshPerAttribute*ie.count)}else for(let Se=0;Se<U.locationSize;Se++)x(U.location+Se);n.bindBuffer(n.ARRAY_BUFFER,j);for(let Se=0;Se<U.locationSize;Se++)b(U.location+Se,re/U.locationSize,le,Y,be*ve,($e+re/U.locationSize*Se)*ve,ge)}else{if(B.isInstancedBufferAttribute){for(let ie=0;ie<U.locationSize;ie++)h(U.location+ie,B.meshPerAttribute);L.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=B.meshPerAttribute*B.count)}else for(let ie=0;ie<U.locationSize;ie++)x(U.location+ie);n.bindBuffer(n.ARRAY_BUFFER,j);for(let ie=0;ie<U.locationSize;ie++)b(U.location+ie,re/U.locationSize,le,Y,re*ve,re/U.locationSize*ie*ve,ge)}}else if(O!==void 0){const Y=O[H];if(Y!==void 0)switch(Y.length){case 2:n.vertexAttrib2fv(U.location,Y);break;case 3:n.vertexAttrib3fv(U.location,Y);break;case 4:n.vertexAttrib4fv(U.location,Y);break;default:n.vertexAttrib1fv(U.location,Y)}}}}_()}function w(){R();for(const L in i){const P=i[L];for(const I in P){const D=P[I];for(const k in D){const X=D[k];for(const O in X)d(X[O].object),delete X[O];delete D[k]}}delete i[L]}}function y(L){if(i[L.id]===void 0)return;const P=i[L.id];for(const I in P){const D=P[I];for(const k in D){const X=D[k];for(const O in X)d(X[O].object),delete X[O];delete D[k]}}delete i[L.id]}function m(L){for(const P in i){const I=i[P];for(const D in I){const k=I[D];if(k[L.id]===void 0)continue;const X=k[L.id];for(const O in X)d(X[O].object),delete X[O];delete k[L.id]}}}function M(L){for(const P in i){const I=i[P],D=L.isInstancedMesh===!0?L.id:0,k=I[D];if(k!==void 0){for(const X in k){const O=k[X];for(const H in O)d(O[H].object),delete O[H];delete k[X]}delete I[D],Object.keys(I).length===0&&delete i[P]}}}function R(){A(),a=!0,r!==s&&(r=s,c(r.object))}function A(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:R,resetDefaultState:A,dispose:w,releaseStatesOfGeometry:y,releaseStatesOfObject:M,releaseStatesOfProgram:m,initAttributes:v,enableAttribute:x,disableUnusedAttributes:_}}function Tg(n,e,t){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function a(l,c,d){d!==0&&(n.drawArraysInstanced(i,l,c,d),t.update(c,i,d))}function o(l,c,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,d);let u=0;for(let p=0;p<d;p++)u+=c[p];t.update(u,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Ag(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const m=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(m.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(m){return!(m!==bn&&i.convert(m)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(m){const M=m===Tn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(m!==en&&m!==pn&&!M&&i.convert(m)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(m){if(m==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";m="mediump"}return m==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const d=l(c);d!==c&&(Be("WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);const f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=t.logarithmicDepthBuffer===!0&&f===!1;t.reversedDepthBuffer===!0&&f===!1&&Be("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&f===!0&&Be("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=n.getParameter(n.MAX_TEXTURE_SIZE),x=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),h=n.getParameter(n.MAX_VERTEX_ATTRIBS),_=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),b=n.getParameter(n.MAX_VARYING_VECTORS),S=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),w=n.getParameter(n.MAX_SAMPLES),y=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:x,maxAttributes:h,maxVertexUniforms:_,maxVaryings:b,maxFragmentUniforms:S,maxSamples:w,samples:y}}function Rg(n){const e=this;let t=null,i=0,s=!1,r=!1;const a=new Yn,o=new He,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){const p=f.length!==0||u||i!==0||s;return s=u,i=f.length,p},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,u){t=d(f,u,0)},this.setState=function(f,u,p){const g=f.clippingPlanes,v=f.clipIntersection,x=f.clipShadows,h=n.get(f);if(!s||g===null||g.length===0||r&&!x)r?d(null):c();else{const _=r?0:i,b=_*4;let S=h.clippingState||null;l.value=S,S=d(g,u,b,p);for(let w=0;w!==b;++w)S[w]=t[w];h.clippingState=S,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=_}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function d(f,u,p,g){const v=f!==null?f.length:0;let x=null;if(v!==0){if(x=l.value,g!==!0||x===null){const h=p+v*4,_=u.matrixWorldInverse;o.getNormalMatrix(_),(x===null||x.length<h)&&(x=new Float32Array(h));for(let b=0,S=p;b!==v;++b,S+=4)a.copy(f[b]).applyMatrix4(_,o),a.normal.toArray(x,S),x[S+3]=a.constant}l.value=x,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,x}}class Qo extends En{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new nu(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new An(5,5,5),r=new _i({name:"CubemapFromEquirect",uniforms:Ki(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Zt,blending:Wi});r.uniforms.tEquirect.value=t;const a=new Tt(s,r),o=t.minFilter;return t.minFilter===Zn&&(t.minFilter=Yt),new yo(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}}const nl=256,Cg=3,Lg=20,fu=256,pu=16,Pg=3,Dg=new G,Ng=new Fe;class Dr{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new yo(1,10,null),this._boxMesh=new Tt(new An(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){const{size:a=256,position:o=Dg}=r,l=this._renderer;this._setSize(a);const c=this._allocateTarget(),d=this._getSourceTarget(!0);t>0&&(d.texture.mipmapsAutoUpdate=!1);const f=l.autoClear,u=l.autoClearColor,p=l.autoClearDepth,g=l.autoClearStencil,v=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(e.background=l.getClearColor(Ng));const x=new yo(i,s,d);return x.position.copy(o),x.update(l,e),l.autoClear=f,l.autoClearColor=u,l.autoClearDepth=p,l.autoClearStencil=g,e.background=v,t>0&&(d.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=rl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=sl(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(nl,tf(e))}_fromTexture(e,t){e.mapping===$i||e.mapping===ys?this._setSize(e.image.length===0?nl:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const i=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(i),i}_allocateTarget(){const e=this._cubeSize,t=il(e,!1,!1),i=Math.log2(e)-Cg;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=il(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,i){const s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;const a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===$i||e.mapping===ys?(this._cubemapMaterial===null&&(this._cubemapMaterial=rl()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=sl()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Ig(),this._integrationMaterial=Ug());const t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/pu);for(let a=0;a<=i;a++){const o=Dr.lodToRoughness(a,i);if(a>i-Pg)r.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{const l=o>0?Math.log2(t)+.5*Math.log2(6/(fu*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Fg());const i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,i),s.envMap.value=e.texture,this._renderCube(r,0,i)}}function il(n,e,t){return new Qo(n,{minFilter:Zn,generateMipmaps:e,type:Tn,colorSpace:Ar,depthBuffer:t})}function Ps(n,e,t){return new _i({name:n,uniforms:e,vertexShader:Xe.cube_vert,fragmentShader:t,side:Zt,blending:Wi,depthTest:!1,depthWrite:!1})}function Ig(){return Ps("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${fu}u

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
	`)}function Ug(){return Ps("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:pu}},`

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
	`)}function Fg(){return Ps("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Lg}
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
	`)}function sl(){return Ps("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function rl(){return Ps("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Og(n){let e=new WeakMap,t=new WeakMap,i=null;function s(u,p=!1){return u==null?null:p?a(u):r(u)}function r(u){if(u&&u.isTexture){const p=u.mapping;if(p===Vr||p===Wr)if(e.has(u)){const g=e.get(u).texture;return o(g,u.mapping)}else{const g=u.image;if(g&&g.height>0){const v=new Qo(g.height);return v.fromEquirectangularTexture(n,u),e.set(u,v),u.addEventListener("dispose",c),o(v.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){const p=u.mapping,g=p===Vr||p===Wr,v=p===$i||p===ys;if(g||v){let x=t.get(u);const h=x!==void 0?x.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==h)return i===null&&(i=new Dr(n)),x=g?i.fromEquirectangular(u,x):i.fromCubemap(u,x),x.texture.pmremVersion=u.pmremVersion,t.set(u,x),x.texture;if(x!==void 0)return x.texture;{const _=u.image;return g&&_&&_.height>0||v&&_&&l(_)?(i===null&&(i=new Dr(n)),x=g?i.fromEquirectangular(u):i.fromCubemap(u),x.texture.pmremVersion=u.pmremVersion,t.set(u,x),u.addEventListener("dispose",d),x.texture):null}}}return u}function o(u,p){return p===Vr?u.mapping=$i:p===Wr&&(u.mapping=ys),u}function l(u){let p=0;const g=6;for(let v=0;v<g;v++)u[v]!==void 0&&p++;return p===g}function c(u){const p=u.target;p.removeEventListener("dispose",c);const g=e.get(p);g!==void 0&&(e.delete(p),g.dispose())}function d(u){const p=u.target;p.removeEventListener("dispose",d);const g=t.get(p);g!==void 0&&(t.delete(p),g.dispose())}function f(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:f}}function zg(n){const e={};function t(i){if(e[i]!==void 0)return e[i];const s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const s=t(i);return s===null&&Sr("WebGLRenderer: "+i+" extension not supported."),s}}}function Bg(n,e,t,i){const s={},r=new WeakMap,a=new FinalizationRegistry(g=>delete s[g]);function o(g){l(g.target)}function l(g){g.index!==null&&e.remove(g.index);for(const x in g.attributes)e.remove(g.attributes[x]);g.removeEventListener("dispose",o),delete s[g.id],a.unregister(g);const v=r.get(g);v&&(e.remove(v),r.delete(g)),i.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,t.memory.geometries--}function c(g,v){return s[v.id]!==void 0||(v.addEventListener("dispose",o),s[v.id]=new WeakRef(v),a.register(v,v.id,v),t.memory.geometries++),v}function d(g){const v=g.attributes;for(const x in v)e.update(v[x],n.ARRAY_BUFFER)}function f(g){const v=g.index,x=g.attributes.position;let h=0;if(x===void 0)return;const _=v!==null?v.array.length:x.array.length/3-1,b=x.count>=65535?Qd:Jd,S=new b(Math.ceil(_/3)*6,1),w=S.array;if(v!==null){const m=v.array;h=v.version;for(let M=0,R=0;M<_;M+=3){const A=m[M+0],L=m[M+1],P=m[M+2];w[R++]=A,w[R++]=L,w[R++]=L,w[R++]=P,w[R++]=P,w[R++]=A}}else{h=x.version;for(let m=0,M=0;m<_;m+=3){const R=m+0,A=m+1,L=m+2;w[M++]=R,w[M++]=A,w[M++]=A,w[M++]=L,w[M++]=L,w[M++]=R}}S.version=h;const y=r.get(g);y&&e.remove(y),r.set(g,S)}function u(g){const v=r.get(g);if(v){const x=g.index;x!==null&&v.version<x.version&&f(g)}else f(g);return r.get(g)}function p(){for(const g in s){const v=s[g].deref();v!==void 0&&l(v)}}return{get:c,update:d,getWireframeAttribute:u,dispose:p}}function kg(n,e,t){let i;function s(f){i=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,u){n.drawElements(i,u,r,f*a),t.update(u,i,1)}function c(f,u,p){p!==0&&(n.drawElementsInstanced(i,u,r,f*a,p),t.update(u,i,p))}function d(f,u,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,u,0,r,f,0,p);let v=0;for(let x=0;x<p;x++)v+=u[x];t.update(v,i,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=d}function Gg(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:st("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function Hg(n,e,t){const i=new WeakMap,s=new Mt;function r(a,o,l){const c=a.morphTargetInfluences,d=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=d!==void 0?d.length:0;let u=i.get(o);if(u===void 0||u.count!==f){let A=function(){M.dispose(),i.delete(o),o.removeEventListener("dispose",A)};var p=A;u!==void 0&&u.texture.dispose();const g=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,h=o.morphAttributes.position||[],_=o.morphAttributes.normal||[],b=o.morphAttributes.color||[];let S=0;g===!0&&(S=1),v===!0&&(S=2),x===!0&&(S=3);let w=o.attributes.position.count*S,y=1;w>e.maxTextureSize&&(y=Math.ceil(w/e.maxTextureSize),w=e.maxTextureSize);const m=new Float32Array(w*y*4*f),M=new Yd(m,w,y,f);M.type=pn,M.needsUpdate=!0;const R=S*4;for(let L=0;L<f;L++){const P=h[L],I=_[L],D=b[L],k=w*y*4*L;for(let X=0;X<P.count;X++){const O=X*R;g===!0&&(s.fromBufferAttribute(P,X),m[k+O+0]=s.x,m[k+O+1]=s.y,m[k+O+2]=s.z,m[k+O+3]=0),v===!0&&(s.fromBufferAttribute(I,X),m[k+O+4]=s.x,m[k+O+5]=s.y,m[k+O+6]=s.z,m[k+O+7]=0),x===!0&&(s.fromBufferAttribute(D,X),m[k+O+8]=s.x,m[k+O+9]=s.y,m[k+O+10]=s.z,m[k+O+11]=D.itemSize===4?s.w:1)}}u={count:f,texture:M,size:new Je(w,y)},i.set(o,u),o.addEventListener("dispose",A)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let g=0;for(let x=0;x<c.length;x++)g+=c[x];const v=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(n,"morphTargetBaseInfluence",v),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",u.size)}return{update:r}}function Vg(n,e,t,i,s){let r=new WeakMap;function a(c){const d=s.render.frame,f=c.geometry,u=e.get(c,f);if(r.get(u)!==d&&(e.update(u),r.set(u,d)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==d&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,d))),c.isSkinnedMesh){const p=c.skeleton;r.get(p)!==d&&(p.update(),r.set(p,d))}return u}function o(){r=new WeakMap}function l(c){const d=c.target;d.removeEventListener("dispose",l),i.releaseStatesOfObject(d),t.remove(d.instanceMatrix),d.instanceColor!==null&&t.remove(d.instanceColor)}return{update:a,dispose:o}}const Wg={[Ld]:"LINEAR_TONE_MAPPING",[Pd]:"REINHARD_TONE_MAPPING",[Dd]:"CINEON_TONE_MAPPING",[Nd]:"ACES_FILMIC_TONE_MAPPING",[Ud]:"AGX_TONE_MAPPING",[Fd]:"NEUTRAL_TONE_MAPPING",[Id]:"CUSTOM_TONE_MAPPING"};function Xg(n,e,t,i,s,r){const a=new En(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const d=new tn;d.setAttribute("position",new At([-1,3,0,-1,-1,0,3,-1,0],3)),d.setAttribute("uv",new At([0,2,0,0,2,0],2));const f=new Uf({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),u=new Tt(d,f),p=new lu(-1,1,1,-1,0,1);let g=null,v=null,x=!1,h,_=null,b=[],S=!1;this.setSize=function(w,y){a.setSize(w,y),o!==null&&o.setSize(w,y),l!==null&&l.setSize(w,y);for(let m=0;m<b.length;m++){const M=b[m];M.setSize&&M.setSize(w,y)}},this.setEffects=function(w){b=w,S=b.length>0&&b[0].isRenderPass===!0;const y=a.width,m=a.height;b.length>0&&o===null&&(o=new En(y,m,{type:Tn,depthBuffer:!1,stencilBuffer:!1}),l=new En(y,m,{type:Tn,depthBuffer:!1,stencilBuffer:!1}));const M=s===!0&&b.some(R=>R.needsDepthTexture===!0);M!==(a.depthTexture!==null)&&(M===!0&&c===null&&(c=new Yi(y,m),r===!0&&(c.format=Jn,c.type=qi)),a.dispose(),a.depthTexture=M?c:null,a.resolveDepthBuffer=M,a.storeMultisampledDepthBuffer=M);for(let R=0;R<b.length;R++){const A=b[R];A.setSize&&A.setSize(y,m),M&&A.needsDepthTexture===!0&&A.setDepthTexture&&A.setDepthTexture(c)}},this.begin=function(w,y){if(x||w.toneMapping===kn&&b.length===0)return!1;if(_=y,y!==null){const m=y.width,M=y.height;(a.width!==m||a.height!==M)&&this.setSize(m,M)}return S===!1&&w.setRenderTarget(a),h=w.toneMapping,w.toneMapping=kn,!0},this.hasRenderPass=function(){return S},this.end=function(w,y){w.toneMapping=h,x=!0;let m=a,M=o;for(let R=0;R<b.length;R++){const A=b[R];A.enabled!==!1&&(A.render(w,M,m,y),A.needsSwap!==!1&&(m=M,M=M===o?l:o))}if(g!==w.outputColorSpace||v!==w.toneMapping){g=w.outputColorSpace,v=w.toneMapping,f.defines={},et.getTransfer(g)===ct&&(f.defines.SRGB_TRANSFER="");const R=Wg[v];R&&(f.defines[R]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=m.texture,w.setRenderTarget(_),w.render(u,p),_=null,x=!1},this.isCompositing=function(){return x},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),d.dispose(),f.dispose()}}const mu=new Vt,gu=new Yi(1,1),xu=new iu(1),_u=new Yd,vu=new df,Su=new nu,al=[],ol=[],cl=new Float32Array(16),ll=new Float32Array(9),dl=new Float32Array(4);function ji(n,e,t){const i=n[0];if(i<=0||i>0)return n;const s=e*t;let r=al[s];if(r===void 0&&(r=new Float32Array(s),al[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function Rt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Ct(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function kr(n,e){let t=ol[e];t===void 0&&(t=new Int32Array(e),ol[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function $g(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function qg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;n.uniform2fv(this.addr,e),Ct(t,e)}}function Yg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Rt(t,e))return;n.uniform3fv(this.addr,e),Ct(t,e)}}function Kg(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;n.uniform4fv(this.addr,e),Ct(t,e)}}function Zg(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Rt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Ct(t,e)}else{if(Rt(t,i))return;dl.set(i),n.uniformMatrix2fv(this.addr,!1,dl),Ct(t,i)}}function Jg(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Rt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Ct(t,e)}else{if(Rt(t,i))return;ll.set(i),n.uniformMatrix3fv(this.addr,!1,ll),Ct(t,i)}}function Qg(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Rt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Ct(t,e)}else{if(Rt(t,i))return;cl.set(i),n.uniformMatrix4fv(this.addr,!1,cl),Ct(t,i)}}function jg(n,e){const t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function e0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;n.uniform2iv(this.addr,e),Ct(t,e)}}function t0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Rt(t,e))return;n.uniform3iv(this.addr,e),Ct(t,e)}}function n0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;n.uniform4iv(this.addr,e),Ct(t,e)}}function i0(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function s0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;n.uniform2uiv(this.addr,e),Ct(t,e)}}function r0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Rt(t,e))return;n.uniform3uiv(this.addr,e),Ct(t,e)}}function a0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;n.uniform4uiv(this.addr,e),Ct(t,e)}}function Gr(n){return n.version===0&&(n.compareFunction=$d,n.needsUpdate=!0),n}function o0(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=Gr(gu):r=mu,t.setTexture2D(e||r,s)}function c0(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||vu,s)}function l0(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=Gr(xu):r=Su,t.setTextureCube(e||r,s)}function d0(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||_u,s)}function u0(n){switch(n){case 5126:return $g;case 35664:return qg;case 35665:return Yg;case 35666:return Kg;case 35674:return Zg;case 35675:return Jg;case 35676:return Qg;case 5124:case 35670:return jg;case 35667:case 35671:return e0;case 35668:case 35672:return t0;case 35669:case 35673:return n0;case 5125:return i0;case 36294:return s0;case 36295:return r0;case 36296:return a0;case 35678:case 36198:case 36298:case 36306:case 35682:return o0;case 35679:case 36299:case 36307:return c0;case 35680:case 36300:case 36308:case 36293:return l0;case 36289:case 36303:case 36311:case 36292:return d0}}function h0(n,e){n.uniform1fv(this.addr,e)}function f0(n,e){const t=ji(e,this.size,2);n.uniform2fv(this.addr,t)}function p0(n,e){const t=ji(e,this.size,3);n.uniform3fv(this.addr,t)}function m0(n,e){const t=ji(e,this.size,4);n.uniform4fv(this.addr,t)}function g0(n,e){const t=ji(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function x0(n,e){const t=ji(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function _0(n,e){const t=ji(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function v0(n,e){n.uniform1iv(this.addr,e)}function S0(n,e){n.uniform2iv(this.addr,e)}function y0(n,e){n.uniform3iv(this.addr,e)}function M0(n,e){n.uniform4iv(this.addr,e)}function b0(n,e){n.uniform1uiv(this.addr,e)}function E0(n,e){n.uniform2uiv(this.addr,e)}function w0(n,e){n.uniform3uiv(this.addr,e)}function T0(n,e){n.uniform4uiv(this.addr,e)}function A0(n,e,t){const i=this.cache,s=e.length,r=kr(t,s);Rt(i,r)||(n.uniform1iv(this.addr,r),Ct(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=Gr(gu):a=mu;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function R0(n,e,t){const i=this.cache,s=e.length,r=kr(t,s);Rt(i,r)||(n.uniform1iv(this.addr,r),Ct(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||vu,r[a])}function C0(n,e,t){const i=this.cache,s=e.length,r=kr(t,s);Rt(i,r)||(n.uniform1iv(this.addr,r),Ct(i,r));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=Gr(xu):a=Su;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function L0(n,e,t){const i=this.cache,s=e.length,r=kr(t,s);Rt(i,r)||(n.uniform1iv(this.addr,r),Ct(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||_u,r[a])}function P0(n){switch(n){case 5126:return h0;case 35664:return f0;case 35665:return p0;case 35666:return m0;case 35674:return g0;case 35675:return x0;case 35676:return _0;case 5124:case 35670:return v0;case 35667:case 35671:return S0;case 35668:case 35672:return y0;case 35669:case 35673:return M0;case 5125:return b0;case 36294:return E0;case 36295:return w0;case 36296:return T0;case 35678:case 36198:case 36298:case 36306:case 35682:return A0;case 35679:case 36299:case 36307:return R0;case 35680:case 36300:case 36308:case 36293:return C0;case 36289:case 36303:case 36311:case 36292:return L0}}class D0{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=u0(t.type)}}class N0{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=P0(t.type)}}class I0{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(e,t[o.id],i)}}}const xa=/(\w+)(\])?(\[|\.)?/g;function ul(n,e){n.seq.push(e),n.map[e.id]=e}function U0(n,e,t){const i=n.name,s=i.length;for(xa.lastIndex=0;;){const r=xa.exec(i),a=xa.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){ul(t,c===void 0?new D0(o,n,e):new N0(o,n,e));break}else{let f=t.map[o];f===void 0&&(f=new I0(o),ul(t,f)),t=f}}}class yr{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){const o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);U0(o,l,this)}const s=[],r=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){const r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){const s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){const o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const i=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&i.push(a)}return i}}function hl(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const F0=37297;let O0=0;function z0(n,e){const t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}const fl=new He;function B0(n){et._getMatrix(fl,et.workingColorSpace,n);const e=`mat3( ${fl.elements.map(t=>t.toFixed(4))} )`;switch(et.getTransfer(n)){case Rr:return[e,"LinearTransferOETF"];case ct:return[e,"sRGBTransferOETF"];default:return Be("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function pl(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+z0(n.getShaderSource(e),o)}else return r}function k0(n,e){const t=B0(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const G0={[Ld]:"Linear",[Pd]:"Reinhard",[Dd]:"Cineon",[Nd]:"ACESFilmic",[Ud]:"AgX",[Fd]:"Neutral",[Id]:"Custom"};function H0(n,e){const t=G0[e];return t===void 0?(Be("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const rr=new G;function V0(){et.getLuminanceCoefficients(rr);const n=rr.x.toFixed(4),e=rr.y.toFixed(4),t=rr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function W0(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ms).join(`
`)}function X0(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function $0(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(e,s),a=r.name;let o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function ms(n){return n!==""}function ml(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function gl(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const q0=/^[ \t]*#include +<([\w\d./]+)>/gm;function Mo(n){return n.replace(q0,Y0)}function Y0(n,e){const t=Xe[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Mo(t)}const K0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function xl(n){return n.replace(K0,Z0)}function Z0(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function _l(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}const J0={[xs]:"SHADOWMAP_TYPE_PCF",[ps]:"SHADOWMAP_TYPE_VSM"};function Q0(n){return J0[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const j0={[ys]:"ENVMAP_MODE_REFRACTION"};function ex(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":j0[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}const tx={[Cd]:"ENVMAP_BLENDING_MULTIPLY",[zh]:"ENVMAP_BLENDING_MIX",[Bh]:"ENVMAP_BLENDING_ADD"};function nx(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":tx[n.combine]||"ENVMAP_BLENDING_NONE"}function ix(n,e,t,i){const s=n.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=Q0(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",d=ex(t),f=nx(t),u=W0(t),p=X0(r),g=s.createProgram();let v,x,h=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(v=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(ms).join(`
`),v.length>0&&(v+=`
`),x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(ms).join(`
`),x.length>0&&(x+=`
`)):(v=[_l(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ms).join(`
`),x=[_l(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+d:"",t.envMap?"#define "+f:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==kn?"#define TONE_MAPPING":"",t.toneMapping!==kn?Xe.tonemapping_pars_fragment:"",t.toneMapping!==kn?H0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Xe.colorspace_pars_fragment,k0("linearToOutputTexel",t.outputColorSpace),V0(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ms).join(`
`)),a=Mo(a),a=ml(a,t),a=gl(a,t),o=Mo(o),o=ml(o,t),o=gl(o,t),a=xl(a),o=xl(o),t.isRawShaderMaterial!==!0&&(h=`#version 300 es
`,v=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,x=["#define varying in",t.glslVersion===wc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===wc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);const _=h+v+a,b=h+x+o,S=hl(s,s.VERTEX_SHADER,_),w=hl(s,s.FRAGMENT_SHADER,b);s.attachShader(g,S),s.attachShader(g,w),t.index0AttributeName!==void 0?s.bindAttribLocation(g,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function y(A){if(n.debug.checkShaderErrors){const L=s.getProgramInfoLog(g)||"",P=s.getShaderInfoLog(S)||"",I=s.getShaderInfoLog(w)||"",D=L.trim(),k=P.trim(),X=I.trim();let O=!0,H=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(O=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,g,S,w);else{const U=pl(s,S,"vertex"),B=pl(s,w,"fragment");st("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+D+`
`+U+`
`+B)}else D!==""?Be("WebGLProgram: Program Info Log:",D):(k===""||X==="")&&(H=!1);H&&(A.diagnostics={runnable:O,programLog:D,vertexShader:{log:k,prefix:v},fragmentShader:{log:X,prefix:x}})}s.deleteShader(S),s.deleteShader(w),m=new yr(s,g),M=$0(s,g)}let m;this.getUniforms=function(){return m===void 0&&y(this),m};let M;this.getAttributes=function(){return M===void 0&&y(this),M};let R=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=s.getProgramParameter(g,F0)),R},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=O0++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=S,this.fragmentShader=w,this}let sx=0;class rx{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){const s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new ax(e),t.set(e,i)),i}}class ax{constructor(e){this.id=sx++,this.code=e,this.usedTimes=0}}function ox(n){return n===xi||n===wr||n===Tr}function cx(n,e,t,i,s,r){const a=new Kd,o=new rx,l=new Set,c=[],d=new Map,f=i.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(m){return l.add(m),m===0?"uv":`uv${m}`}function g(m,M,R,A,L,P){const I=A.fog,D=L.geometry,k=m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial?A.environment:null,X=m.isMeshStandardMaterial||m.isMeshLambertMaterial&&!m.envMap||m.isMeshPhongMaterial&&!m.envMap,O=e.get(m.envMap||k,X),H=u[m.type];let U=i.precision;m.precision!==null&&(U=i.getMaxPrecision(m.precision),U!==m.precision&&Be("WebGLProgram.getParameters:",m.precision,"not supported, using",U,"instead."));const B=D.morphAttributes.position||D.morphAttributes.normal||D.morphAttributes.color,Y=B!==void 0?B.length:0;let re=0;D.morphAttributes.position!==void 0&&(re=1),D.morphAttributes.normal!==void 0&&(re=2),D.morphAttributes.color!==void 0&&(re=3);let pe,j,le,ve;if(H){const se=Mn[H];pe=se.vertexShader,j=se.fragmentShader}else{pe=m.vertexShader,j=m.fragmentShader;const se=o.getVertexShaderStage(m),Oe=o.getFragmentShaderStage(m);o.update(m,se,Oe),le=se.id,ve=Oe.id}const ge=n.getRenderTarget(),ie=n.state.buffers.depth.getReversed(),be=L.isInstancedMesh===!0,$e=L.isBatchedMesh===!0,Se=!!m.map,Ne=!!m.matcap,Ve=!!O,Ue=Ve&&O.isPMREMTexture===!0,rt=!!m.aoMap,Qe=!!m.lightMap,_t=!!m.bumpMap&&m.wireframe===!1,at=!!m.normalMap,gt=!!m.displacementMap,ht=!!m.emissiveMap,xt=!!m.metalnessMap,qe=!!m.roughnessMap,yt=m.anisotropy>0,z=m.clearcoat>0,Nt=m.diffuseRoughness>0,lt=m.dispersion>0,Ye=m.retroreflectivity>0,de=m.iridescence>0,ft=m.sheen>0,Te=m.transmission>0,Ie=yt&&!!m.anisotropyMap,C=z&&!!m.clearcoatMap,E=z&&!!m.clearcoatNormalMap,W=z&&!!m.clearcoatRoughnessMap,V=Nt&&!!m.diffuseRoughnessMap,K=de&&!!m.iridescenceMap,ae=de&&!!m.iridescenceThicknessMap,ue=ft&&!!m.sheenColorMap,ee=ft&&!!m.sheenRoughnessMap,te=!!m.specularMap,he=!!m.specularColorMap,N=!!m.specularIntensityMap,ne=Te&&!!m.transmissionMap,J=Te&&!!m.thicknessMap,me=!!m.gradientMap,ce=!!m.alphaMap,fe=m.alphaTest>0,Ce=!!m.alphaHash,ze=!!m.extensions;let oe=kn;m.toneMapped&&(ge===null||ge.isXRRenderTarget===!0)&&(oe=n.toneMapping);const Pe=Ue?O.isCompressedCubeTexture?O.image[0].mipmaps:O.mipmaps:null,Q={shaderID:H,shaderType:m.type,shaderName:m.name,vertexShader:pe,fragmentShader:j,defines:m.defines,customVertexShaderID:le,customFragmentShaderID:ve,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:U,batching:$e,batchingColor:$e&&L._colorsTexture!==null,instancing:be,instancingColor:be&&L.instanceColor!==null,instancingMorph:be&&L.morphTexture!==null,outputColorSpace:ge===null?n.outputColorSpace:ge.isXRRenderTarget===!0?ge.texture.colorSpace:et.workingColorSpace,alphaToCoverage:!!m.alphaToCoverage,map:Se,matcap:Ne,envMap:Ve,envMapMode:Ve&&O.mapping,envMapPMREM:Ue,envMapMaxLod:Ue?Pe.length-1:null,envMapSize:Ue?Pe[0].width:null,aoMap:rt,lightMap:Qe,bumpMap:_t,normalMap:at,displacementMap:gt,emissiveMap:ht,normalMapObjectSpace:at&&m.normalMapType===Hh,normalMapTangentSpace:at&&m.normalMapType===vo,packedNormalMap:at&&m.normalMapType===vo&&ox(m.normalMap.format),metalnessMap:xt,roughnessMap:qe,anisotropy:yt,anisotropyMap:Ie,clearcoat:z,clearcoatMap:C,clearcoatNormalMap:E,clearcoatRoughnessMap:W,diffuseRoughness:Nt,diffuseRoughnessMap:V,dispersion:lt,retroreflection:Ye,iridescence:de,iridescenceMap:K,iridescenceThicknessMap:ae,sheen:ft,sheenColorMap:ue,sheenRoughnessMap:ee,specularMap:te,specularColorMap:he,specularIntensityMap:N,transmission:Te,transmissionMap:ne,thicknessMap:J,gradientMap:me,opaque:m.transparent===!1&&m.blending===_s&&m.alphaToCoverage===!1,alphaMap:ce,alphaTest:fe,alphaHash:Ce,combine:m.combine,mapUv:Se&&p(m.map.channel),aoMapUv:rt&&p(m.aoMap.channel),lightMapUv:Qe&&p(m.lightMap.channel),bumpMapUv:_t&&p(m.bumpMap.channel),normalMapUv:at&&p(m.normalMap.channel),displacementMapUv:gt&&p(m.displacementMap.channel),emissiveMapUv:ht&&p(m.emissiveMap.channel),metalnessMapUv:xt&&p(m.metalnessMap.channel),roughnessMapUv:qe&&p(m.roughnessMap.channel),anisotropyMapUv:Ie&&p(m.anisotropyMap.channel),clearcoatMapUv:C&&p(m.clearcoatMap.channel),clearcoatNormalMapUv:E&&p(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:W&&p(m.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:V&&p(m.diffuseRoughnessMap.channel),iridescenceMapUv:K&&p(m.iridescenceMap.channel),iridescenceThicknessMapUv:ae&&p(m.iridescenceThicknessMap.channel),sheenColorMapUv:ue&&p(m.sheenColorMap.channel),sheenRoughnessMapUv:ee&&p(m.sheenRoughnessMap.channel),specularMapUv:te&&p(m.specularMap.channel),specularColorMapUv:he&&p(m.specularColorMap.channel),specularIntensityMapUv:N&&p(m.specularIntensityMap.channel),transmissionMapUv:ne&&p(m.transmissionMap.channel),thicknessMapUv:J&&p(m.thicknessMap.channel),alphaMapUv:ce&&p(m.alphaMap.channel),vertexTangents:!!D.attributes.tangent&&(at||yt),vertexNormals:!!D.attributes.normal,vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!D.attributes.color&&D.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!D.attributes.uv&&(Se||ce),fog:!!I,useFog:m.fog===!0,fogExp2:!!I&&I.isFogExp2,flatShading:m.wireframe===!1&&(m.flatShading===!0||D.attributes.normal===void 0&&at===!1&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)),sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:ie,skinning:L.isSkinnedMesh===!0,hasPositionAttribute:D.attributes.position!==void 0,morphTargets:D.morphAttributes.position!==void 0,morphNormals:D.morphAttributes.normal!==void 0,morphColors:D.morphAttributes.color!==void 0,morphTargetsCount:Y,morphTextureStride:re,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numLightProbeGrids:P.filter(se=>se.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:m.dithering,shadowMapEnabled:n.shadowMap.enabled&&R.length>0,shadowMapType:n.shadowMap.type,toneMapping:oe,decodeVideoTexture:Se&&m.map.isVideoTexture===!0&&et.getTransfer(m.map.colorSpace)===ct,decodeVideoTextureEmissive:ht&&m.emissiveMap.isVideoTexture===!0&&et.getTransfer(m.emissiveMap.colorSpace)===ct,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===On,flipSided:m.side===Zt,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionClipCullDistance:ze&&m.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ze&&m.extensions.multiDraw===!0||$e)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()};return Q.vertexUv1s=l.has(1),Q.vertexUv2s=l.has(2),Q.vertexUv3s=l.has(3),l.clear(),Q}function v(m){const M=[];if(m.shaderID?M.push(m.shaderID):(M.push(m.customVertexShaderID),M.push(m.customFragmentShaderID)),m.defines!==void 0)for(const R in m.defines)M.push(R),M.push(m.defines[R]);return m.isRawShaderMaterial===!1&&(x(M,m),h(M,m),M.push(n.outputColorSpace)),M.push(m.customProgramCacheKey),M.join()}function x(m,M){m.push(M.precision),m.push(M.outputColorSpace),m.push(M.envMapMode),m.push(M.envMapPMREM),m.push(M.envMapMaxLod),m.push(M.envMapSize),m.push(M.mapUv),m.push(M.alphaMapUv),m.push(M.lightMapUv),m.push(M.aoMapUv),m.push(M.bumpMapUv),m.push(M.normalMapUv),m.push(M.displacementMapUv),m.push(M.emissiveMapUv),m.push(M.metalnessMapUv),m.push(M.roughnessMapUv),m.push(M.anisotropyMapUv),m.push(M.clearcoatMapUv),m.push(M.clearcoatNormalMapUv),m.push(M.clearcoatRoughnessMapUv),m.push(M.diffuseRoughnessMapUv),m.push(M.iridescenceMapUv),m.push(M.iridescenceThicknessMapUv),m.push(M.sheenColorMapUv),m.push(M.sheenRoughnessMapUv),m.push(M.specularMapUv),m.push(M.specularColorMapUv),m.push(M.specularIntensityMapUv),m.push(M.transmissionMapUv),m.push(M.thicknessMapUv),m.push(M.combine),m.push(M.fogExp2),m.push(M.sizeAttenuation),m.push(M.morphTargetsCount),m.push(M.numSunLights),m.push(M.numDirLights),m.push(M.numPointLights),m.push(M.numSpotLights),m.push(M.numSpotLightMaps),m.push(M.numHemiLights),m.push(M.numRectAreaLights),m.push(M.numSunLightShadows),m.push(M.numDirLightShadows),m.push(M.numPointLightShadows),m.push(M.numSpotLightShadows),m.push(M.numSpotLightShadowsWithMaps),m.push(M.numLightProbes),m.push(M.numLightProbeGrids),m.push(M.shadowMapType),m.push(M.toneMapping),m.push(M.numClippingPlanes),m.push(M.numClipIntersection),m.push(M.depthPacking)}function h(m,M){a.disableAll(),M.instancing&&a.enable(0),M.instancingColor&&a.enable(1),M.instancingMorph&&a.enable(2),M.matcap&&a.enable(3),M.envMap&&a.enable(4),M.normalMapObjectSpace&&a.enable(5),M.normalMapTangentSpace&&a.enable(6),M.clearcoat&&a.enable(7),M.iridescence&&a.enable(8),M.alphaTest&&a.enable(9),M.vertexColors&&a.enable(10),M.vertexAlphas&&a.enable(11),M.vertexUv1s&&a.enable(12),M.vertexUv2s&&a.enable(13),M.vertexUv3s&&a.enable(14),M.vertexTangents&&a.enable(15),M.anisotropy&&a.enable(16),M.alphaHash&&a.enable(17),M.batching&&a.enable(18),M.dispersion&&a.enable(19),M.retroreflection&&a.enable(24),M.diffuseRoughness&&a.enable(25),M.batchingColor&&a.enable(20),M.gradientMap&&a.enable(21),M.packedNormalMap&&a.enable(22),M.vertexNormals&&a.enable(23),m.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reversedDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),M.numLightProbeGrids>0&&a.enable(22),M.hasPositionAttribute&&a.enable(23),m.push(a.mask)}function _(m){const M=u[m.type];let R;if(M){const A=Mn[M];R=Df.clone(A.uniforms)}else R=m.uniforms;return R}function b(m,M){let R=d.get(M);return R!==void 0?++R.usedTimes:(R=new ix(n,M,m,s),c.push(R),d.set(M,R)),R}function S(m){if(--m.usedTimes===0){const M=c.indexOf(m);c[M]=c[c.length-1],c.pop(),d.delete(m.cacheKey),m.destroy()}}function w(m){o.remove(m)}function y(){o.dispose()}return{getParameters:g,getProgramCacheKey:v,getUniforms:_,acquireProgram:b,releaseProgram:S,releaseShaderCache:w,programs:c,dispose:y}}function lx(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function dx(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function vl(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Sl(){const n=[];let e=0;const t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(u){let p=0;return u.isInstancedMesh&&(p+=2),u.isSkinnedMesh&&(p+=1),p}function o(u,p,g,v,x,h){let _=n[e];return _===void 0?(_={id:u.id,object:u,geometry:p,material:g,materialVariant:a(u),groupOrder:v,renderOrder:u.renderOrder,z:x,group:h},n[e]=_):(_.id=u.id,_.object=u,_.geometry=p,_.material=g,_.materialVariant=a(u),_.groupOrder=v,_.renderOrder=u.renderOrder,_.z=x,_.group=h),e++,_}function l(u,p,g,v,x,h,_){_.reversedDepth===!0&&(x=-x);const b=o(u,p,g,v,x,h);g.transmission>0?i.push(b):g.transparent===!0?s.push(b):t.push(b)}function c(u,p,g,v,x,h){const _=o(u,p,g,v,x,h);g.transmission>0?i.unshift(_):g.transparent===!0?s.unshift(_):t.unshift(_)}function d(u,p){t.length>1&&t.sort(u||dx),i.length>1&&i.sort(p||vl),s.length>1&&s.sort(p||vl)}function f(){for(let u=e,p=n.length;u<p;u++){const g=n[u];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:f,sort:d}}function ux(){let n=new WeakMap;function e(i,s){const r=n.get(i);let a;return r===void 0?(a=new Sl,n.set(i,[a])):s>=r.length?(a=new Sl,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function hx(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new G,color:new Fe};break;case"SpotLight":t={position:new G,direction:new G,color:new Fe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new G,color:new Fe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new G,skyColor:new Fe,groundColor:new Fe};break;case"RectAreaLight":t={color:new Fe,position:new G,halfWidth:new G,halfHeight:new G};break}return n[e.id]=t,t}}}function fx(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let px=0;function mx(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function gx(n){const e=new hx,t=fx(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new G);const s=new G,r=new ut,a=new ut;function o(c){let d=0,f=0,u=0;for(let P=0;P<9;P++)i.probe[P].set(0,0,0);let p=0,g=0,v=0,x=0,h=0,_=0,b=0,S=0,w=0,y=0,m=0,M=0,R=0,A=0;c.sort(mx);for(let P=0,I=c.length;P<I;P++){const D=c[P],k=D.color,X=D.intensity,O=D.distance;let H=null;if(D.shadow&&D.shadow.map&&(D.shadow.map.texture.format===xi?H=D.shadow.map.texture:H=D.shadow.map.depthTexture||D.shadow.map.texture),D.isAmbientLight)d+=k.r*X,f+=k.g*X,u+=k.b*X;else if(D.isLightProbe){for(let U=0;U<9;U++)i.probe[U].addScaledVector(D.sh.coefficients[U],X);A++}else if(D.isSunLight){const U=e.get(D);if(U.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const B=D.shadow,Y=t.get(D);Y.shadowIntensity=B.intensity,Y.shadowBias=B.bias,Y.shadowNormalBias=B.normalBias,Y.shadowRadius=B.radius,Y.shadowMapSize.copy(B.mapSize).multiply(B.getFrameExtents()),i.sunShadow[g]=Y,i.sunShadowMap[g]=H;const re=B.getViewportCount();for(let pe=0;pe<re;pe++)i.sunShadowMatrix[v+pe]=B.getMatrix(pe),i.sunShadowCascade[v+pe]=B._cascadeData[pe];v+=re,g++}i.sun[p]=U,p++}else if(D.isDirectionalLight){const U=e.get(D);if(U.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const B=D.shadow,Y=t.get(D);Y.shadowIntensity=B.intensity,Y.shadowBias=B.bias,Y.shadowNormalBias=B.normalBias,Y.shadowRadius=B.radius,Y.shadowMapSize=B.mapSize,i.directionalShadow[x]=Y,i.directionalShadowMap[x]=H,i.directionalShadowMatrix[x]=D.shadow.matrix,w++}i.directional[x]=U,x++}else if(D.isSpotLight){const U=e.get(D);U.position.setFromMatrixPosition(D.matrixWorld),U.color.copy(k).multiplyScalar(X),U.distance=O,U.coneCos=Math.cos(D.angle),U.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),U.decay=D.decay,i.spot[_]=U;const B=D.shadow;if(D.map&&(i.spotLightMap[M]=D.map,M++,B.updateMatrices(D),D.castShadow&&R++),i.spotLightMatrix[_]=B.matrix,D.castShadow){const Y=t.get(D);Y.shadowIntensity=B.intensity,Y.shadowBias=B.bias,Y.shadowNormalBias=B.normalBias,Y.shadowRadius=B.radius,Y.shadowMapSize=B.mapSize,i.spotShadow[_]=Y,i.spotShadowMap[_]=H,m++}_++}else if(D.isRectAreaLight){const U=e.get(D);U.color.copy(k).multiplyScalar(X),U.halfWidth.set(D.width*.5,0,0),U.halfHeight.set(0,D.height*.5,0),i.rectArea[b]=U,b++}else if(D.isPointLight){const U=e.get(D);if(U.color.copy(D.color).multiplyScalar(D.intensity),U.distance=D.distance,U.decay=D.decay,D.castShadow){const B=D.shadow,Y=t.get(D);Y.shadowIntensity=B.intensity,Y.shadowBias=B.bias,Y.shadowNormalBias=B.normalBias,Y.shadowRadius=B.radius,Y.shadowMapSize=B.mapSize,Y.shadowCameraNear=B.camera.near,Y.shadowCameraFar=B.camera.far,i.pointShadow[h]=Y,i.pointShadowMap[h]=H,i.pointShadowMatrix[h]=D.shadow.matrix,y++}i.point[h]=U,h++}else if(D.isHemisphereLight){const U=e.get(D);U.skyColor.copy(D.color).multiplyScalar(X),U.groundColor.copy(D.groundColor).multiplyScalar(X),i.hemi[S]=U,S++}}b>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ye.LTC_FLOAT_1,i.rectAreaLTC2=ye.LTC_FLOAT_2):(i.rectAreaLTC1=ye.LTC_HALF_1,i.rectAreaLTC2=ye.LTC_HALF_2)),i.ambient[0]=d,i.ambient[1]=f,i.ambient[2]=u;const L=i.hash;(L.sunLength!==p||L.directionalLength!==x||L.pointLength!==h||L.spotLength!==_||L.rectAreaLength!==b||L.hemiLength!==S||L.numSunShadows!==g||L.numDirectionalShadows!==w||L.numPointShadows!==y||L.numSpotShadows!==m||L.numSpotMaps!==M||L.numLightProbes!==A)&&(i.sun.length=p,i.directional.length=x,i.spot.length=_,i.rectArea.length=b,i.point.length=h,i.hemi.length=S,i.sunShadow.length=g,i.sunShadowMap.length=g,i.sunShadowMatrix.length=v,i.sunShadowCascade.length=v,i.directionalShadow.length=w,i.directionalShadowMap.length=w,i.directionalShadowMatrix.length=w,i.pointShadow.length=y,i.pointShadowMap.length=y,i.pointShadowMatrix.length=y,i.spotShadow.length=m,i.spotShadowMap.length=m,i.spotLightMatrix.length=m+M-R,i.spotLightMap.length=M,i.numSpotLightShadowsWithMaps=R,i.numLightProbes=A,L.sunLength=p,L.directionalLength=x,L.pointLength=h,L.spotLength=_,L.rectAreaLength=b,L.hemiLength=S,L.numSunShadows=g,L.numDirectionalShadows=w,L.numPointShadows=y,L.numSpotShadows=m,L.numSpotMaps=M,L.numLightProbes=A,i.version=px++)}function l(c,d){let f=0,u=0,p=0,g=0,v=0,x=0;const h=d.matrixWorldInverse;for(let _=0,b=c.length;_<b;_++){const S=c[_];if(S.isSunLight){const w=i.sun[f];w.direction.setFromMatrixPosition(S.matrixWorld),w.direction.transformDirection(h),f++}else if(S.isDirectionalLight){const w=i.directional[u];w.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(h),u++}else if(S.isSpotLight){const w=i.spot[g];w.position.setFromMatrixPosition(S.matrixWorld),w.position.applyMatrix4(h),w.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(h),g++}else if(S.isRectAreaLight){const w=i.rectArea[v];w.position.setFromMatrixPosition(S.matrixWorld),w.position.applyMatrix4(h),a.identity(),r.copy(S.matrixWorld),r.premultiply(h),a.extractRotation(r),w.halfWidth.set(S.width*.5,0,0),w.halfHeight.set(0,S.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),v++}else if(S.isPointLight){const w=i.point[p];w.position.setFromMatrixPosition(S.matrixWorld),w.position.applyMatrix4(h),p++}else if(S.isHemisphereLight){const w=i.hemi[x];w.direction.setFromMatrixPosition(S.matrixWorld),w.direction.transformDirection(h),x++}}}return{setup:o,setupView:l,state:i}}function yl(n){const e=new gx(n),t=[],i=[],s=[];function r(f){d.camera=f,t.length=0,i.length=0,s.length=0}function a(f){f.isLightProbeGrid?s.push(f):t.push(f)}function o(f){i.push(f)}function l(){e.setup(t),s.sort((f,u)=>f.priority-u.priority||f.id-u.id)}function c(f){e.setupView(t,f)}const d={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:d,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function xx(n){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let o;return a===void 0?(o=new yl(n),e.set(s,[o])):r>=a.length?(o=new yl(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}const _x=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,vx=`uniform sampler2D shadow_pass;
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
}`,Sx=[new G(1,0,0),new G(-1,0,0),new G(0,1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1)],yx=[new G(0,-1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1),new G(0,-1,0),new G(0,-1,0)],Ml=new ut,ls=new G,_a=new G;function Mx(n,e,t){let i=new Es;const s=new Je,r=new Je,a=new Mt,o=new Ff,l=new Of,c={},d=t.maxTextureSize,f={[gi]:Zt,[Zt]:gi,[On]:On},u=new _i({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Je},radius:{value:4}},vertexShader:_x,fragmentShader:vx}),p=u.clone();p.defines.HORIZONTAL_PASS=1;const g=new tn;g.setAttribute("position",new Kt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new Tt(g,u),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=xs;let h=this.type;this.render=function(y,m,M){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||y.length===0)return;this.type===Td&&(Be("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=xs);const R=n.getRenderTarget(),A=n.getActiveCubeFace(),L=n.getActiveMipmapLevel(),P=n.state;P.setBlending(Wi),P.buffers.depth.getReversed()===!0?P.buffers.color.setClear(0,0,0,0):P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);const I=h!==this.type;I&&m.traverse(function(D){D.material&&(Array.isArray(D.material)?D.material.forEach(k=>k.needsUpdate=!0):D.material.needsUpdate=!0)});for(let D=0,k=y.length;D<k;D++){const X=y[D],O=X.shadow;if(O===void 0){Be("WebGLShadowMap:",X,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);const H=O.getFrameExtents();s.multiply(H),r.copy(O.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/H.x),s.x=r.x*H.x,O.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/H.y),s.y=r.y*H.y,O.mapSize.y=r.y));const U=n.state.buffers.depth.getReversed();if(O.camera._reversedDepth=U,O.map===null||I===!0){if(O.map!==null&&(O.map.depthTexture!==null&&(O.map.depthTexture.dispose(),O.map.depthTexture=null),O.map.dispose()),this.type===ps){if(X.isPointLight){Be("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}O.map=new En(s.x,s.y,{format:xi,type:Tn,minFilter:Yt,magFilter:Yt,generateMipmaps:!1}),O.map.texture.name=X.name+".shadowMap",O.map.depthTexture=new Yi(s.x,s.y,pn),O.map.depthTexture.name=X.name+".shadowMapDepth",O.map.depthTexture.format=ei,O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Ft,O.map.depthTexture.magFilter=Ft}else X.isPointLight?(O.map=new Qo(s.x),O.map.depthTexture=new iu(s.x,wn)):(O.map=new En(s.x,s.y),O.map.depthTexture=new Yi(s.x,s.y,wn)),O.map.depthTexture.name=X.name+".shadowMap",O.map.depthTexture.format=ei,this.type===xs?(O.map.depthTexture.compareFunction=U?Xd:Wd,O.map.depthTexture.minFilter=Yt,O.map.depthTexture.magFilter=Yt):(O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Ft,O.map.depthTexture.magFilter=Ft);O.camera.updateProjectionMatrix()}O.map.isWebGLCubeRenderTarget!==!0&&(O.map.width!==s.x||O.map.height!==s.y)&&O.map.setSize(s.x,s.y);const B=O.map.isWebGLCubeRenderTarget?6:O.getViewportCount();X.isPointLight!==!0&&O.updateMatrices(X,M);const Y=(O.camera.layers.mask&4294967294)!==0?O.camera.layers:M.layers;for(let re=0;re<B;re++){const pe=O.getCamera(re);if(X.isPointLight){const j=O.camera,le=O.matrix,ve=X.distance||j.far;ve!==j.far&&(j.far=ve,j.updateProjectionMatrix()),ls.setFromMatrixPosition(X.matrixWorld),j.position.copy(ls),_a.copy(j.position),_a.add(Sx[re]),j.up.copy(yx[re]),j.lookAt(_a),j.updateMatrixWorld(),le.makeTranslation(-ls.x,-ls.y,-ls.z),Ml.multiplyMatrices(j.projectionMatrix,j.matrixWorldInverse),O._frustum.setFromProjectionMatrix(Ml,j.coordinateSystem,j.reversedDepth)}if(O.map.isWebGLCubeRenderTarget)n.setRenderTarget(O.map,re),n.clear();else{re===0&&(n.setRenderTarget(O.map),n.clear());const j=O.getViewport(re);a.set(r.x*j.x,r.y*j.y,r.x*j.z,r.y*j.w),P.viewport(a)}i=O.getFrustum(re),S(m,M,pe,X,Y,this.type)}O.isPointLightShadow!==!0&&this.type===ps&&_(O,M),O.needsUpdate=!1}h=this.type,x.needsUpdate=!1,n.setRenderTarget(R,A,L)};function _(y,m){const M=e.update(v);u.defines.VSM_SAMPLES!==y.blurSamples&&(u.defines.VSM_SAMPLES=y.blurSamples,p.defines.VSM_SAMPLES=y.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),y.mapPass===null?y.mapPass=new En(s.x,s.y,{format:xi,type:Tn}):(y.mapPass.width!==y.map.width||y.mapPass.height!==y.map.height)&&y.mapPass.setSize(y.map.width,y.map.height),u.uniforms.shadow_pass.value=y.map.depthTexture,u.uniforms.resolution.value.set(y.map.width,y.map.height),u.uniforms.radius.value=y.radius,n.setRenderTarget(y.mapPass),n.clear(),n.renderBufferDirect(m,null,M,u,v,null),p.uniforms.shadow_pass.value=y.mapPass.texture,p.uniforms.resolution.value.set(y.map.width,y.map.height),p.uniforms.radius.value=y.radius,n.setRenderTarget(y.map),n.clear(),n.renderBufferDirect(m,null,M,p,v,null)}function b(y,m,M,R){let A=null;const L=M.isPointLight===!0?y.customDistanceMaterial:y.customDepthMaterial;if(L!==void 0)A=L;else if(A=M.isPointLight===!0?l:o,n.localClippingEnabled&&m.clipShadows===!0&&Array.isArray(m.clippingPlanes)&&m.clippingPlanes.length!==0||m.displacementMap&&m.displacementScale!==0||m.alphaMap&&m.alphaTest>0||m.map&&m.alphaTest>0||m.alphaToCoverage===!0){const P=A.uuid,I=m.uuid;let D=c[P];D===void 0&&(D={},c[P]=D);let k=D[I];k===void 0&&(k=A.clone(),D[I]=k,m.addEventListener("dispose",w)),A=k}if(A.visible=m.visible,A.wireframe=m.wireframe,R===ps?A.side=m.shadowSide!==null?m.shadowSide:m.side:A.side=m.shadowSide!==null?m.shadowSide:f[m.side],A.alphaMap=m.alphaMap,A.alphaTest=m.alphaToCoverage===!0?.5:m.alphaTest,A.map=m.map,A.clipShadows=m.clipShadows,A.clippingPlanes=m.clippingPlanes,A.clipIntersection=m.clipIntersection,A.displacementMap=m.displacementMap,A.displacementScale=m.displacementScale,A.displacementBias=m.displacementBias,A.wireframeLinewidth=m.wireframeLinewidth,A.linewidth=m.linewidth,M.isPointLight===!0&&A.isMeshDistanceMaterial===!0){const P=n.properties.get(A);P.light=M}return A}function S(y,m,M,R,A,L){if(y.visible===!1)return;if(y.layers.test(A)&&(y.isMesh||y.isLine||y.isPoints)&&(y.castShadow||y.receiveShadow&&L===ps)&&(!y.frustumCulled||y.intersectsFrustum(i))){y.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,y.matrixWorld);const D=e.update(y),k=y.material;if(Array.isArray(k)){const X=D.groups;for(let O=0,H=X.length;O<H;O++){const U=X[O],B=k[U.materialIndex];if(B&&B.visible){const Y=b(y,B,R,L);y.onBeforeShadow(n,y,m,M,D,Y,U),n.renderBufferDirect(M,null,D,Y,y,U),y.onAfterShadow(n,y,m,M,D,Y,U)}}}else if(k.visible){const X=b(y,k,R,L);y.onBeforeShadow(n,y,m,M,D,X,null),n.renderBufferDirect(M,null,D,X,y,null),y.onAfterShadow(n,y,m,M,D,X,null)}}const I=y.children;for(let D=0,k=I.length;D<k;D++)S(I[D],m,M,R,A,L)}function w(y){y.target.removeEventListener("dispose",w);for(const M in c){const R=c[M],A=y.target.uuid;A in R&&(R[A].dispose(),delete R[A])}}}function bx(n,e){function t(){let N=!1;const ne=new Mt;let J=null;const me=new Mt(0,0,0,0);return{setMask:function(ce){J!==ce&&!N&&(n.colorMask(ce,ce,ce,ce),J=ce)},setLocked:function(ce){N=ce},setClear:function(ce,fe,Ce,ze,oe){oe===!0&&(ce*=ze,fe*=ze,Ce*=ze),ne.set(ce,fe,Ce,ze),me.equals(ne)===!1&&(n.clearColor(ce,fe,Ce,ze),me.copy(ne))},reset:function(){N=!1,J=null,me.set(-1,0,0,0)}}}function i(){let N=!1,ne=!1,J=null,me=null,ce=null;return{setReversed:function(fe){if(ne!==fe){const Ce=e.get("EXT_clip_control");fe?Ce.clipControlEXT(Ce.LOWER_LEFT_EXT,Ce.ZERO_TO_ONE_EXT):Ce.clipControlEXT(Ce.LOWER_LEFT_EXT,Ce.NEGATIVE_ONE_TO_ONE_EXT),ne=fe;const ze=ce;ce=null,this.setClear(ze)}},getReversed:function(){return ne},setTest:function(fe){fe?ie(n.DEPTH_TEST):be(n.DEPTH_TEST)},setMask:function(fe){J!==fe&&!N&&(n.depthMask(fe),J=fe)},setFunc:function(fe){if(ne&&(fe=jh[fe]),me!==fe){switch(fe){case Na:n.depthFunc(n.NEVER);break;case Ia:n.depthFunc(n.ALWAYS);break;case Ua:n.depthFunc(n.LESS);break;case Ss:n.depthFunc(n.LEQUAL);break;case Fa:n.depthFunc(n.EQUAL);break;case Oa:n.depthFunc(n.GEQUAL);break;case za:n.depthFunc(n.GREATER);break;case Ba:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}me=fe}},setLocked:function(fe){N=fe},setClear:function(fe){ce!==fe&&(ce=fe,ne&&(fe=1-fe),n.clearDepth(fe))},reset:function(){N=!1,J=null,me=null,ce=null,ne=!1}}}function s(){let N=!1,ne=null,J=null,me=null,ce=null,fe=null,Ce=null,ze=null,oe=null;return{setTest:function(Pe){N||(Pe?ie(n.STENCIL_TEST):be(n.STENCIL_TEST))},setMask:function(Pe){ne!==Pe&&!N&&(n.stencilMask(Pe),ne=Pe)},setFunc:function(Pe,Q,se){(J!==Pe||me!==Q||ce!==se)&&(n.stencilFunc(Pe,Q,se),J=Pe,me=Q,ce=se)},setOp:function(Pe,Q,se){(fe!==Pe||Ce!==Q||ze!==se)&&(n.stencilOp(Pe,Q,se),fe=Pe,Ce=Q,ze=se)},setLocked:function(Pe){N=Pe},setClear:function(Pe){oe!==Pe&&(n.clearStencil(Pe),oe=Pe)},reset:function(){N=!1,ne=null,J=null,me=null,ce=null,fe=null,Ce=null,ze=null,oe=null}}}const r=new t,a=new i,o=new s;let l={};const c=new WeakMap;let d={},f={},u={},p=new WeakMap,g=[],v=null,x=!1,h=null,_=null,b=null,S=null,w=null,y=null,m=null,M=new Fe(0,0,0),R=0,A=!1,L=null,P=null,I=null,D=null,k=null;const X=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let O=!1,H=0;const U=n.getParameter(n.VERSION);U.indexOf("WebGL")!==-1?(H=parseFloat(/^WebGL (\d)/.exec(U)[1]),O=H>=1):U.indexOf("OpenGL ES")!==-1&&(H=parseFloat(/^OpenGL ES (\d)/.exec(U)[1]),O=H>=2);let B=null,Y={};const re=n.getParameter(n.SCISSOR_BOX),pe=n.getParameter(n.VIEWPORT),j=new Mt().fromArray(re),le=new Mt().fromArray(pe);function ve(N,ne,J,me){const ce=new Uint8Array(4),fe=n.createTexture();n.bindTexture(N,fe),n.texParameteri(N,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(N,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ce=0;Ce<J;Ce++)N===n.TEXTURE_3D||N===n.TEXTURE_2D_ARRAY?n.texImage3D(ne,0,n.RGBA,1,1,me,0,n.RGBA,n.UNSIGNED_BYTE,ce):n.texImage2D(ne+Ce,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ce);return fe}const ge={};ge[n.TEXTURE_2D]=ve(n.TEXTURE_2D,n.TEXTURE_2D,1),ge[n.TEXTURE_CUBE_MAP]=ve(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),ge[n.TEXTURE_2D_ARRAY]=ve(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),ge[n.TEXTURE_3D]=ve(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ie(n.DEPTH_TEST),a.setFunc(Ss),_t(!1),at(yc),ie(n.CULL_FACE),rt(Wi);function ie(N){d[N]!==!0&&(n.enable(N),d[N]=!0)}function be(N){d[N]!==!1&&(n.disable(N),d[N]=!1)}function $e(N,ne){return u[N]!==ne?(n.bindFramebuffer(N,ne),u[N]=ne,N===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=ne),N===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=ne),!0):!1}function Se(N,ne){let J=g,me=!1;if(N){J=p.get(ne),J===void 0&&(J=[],p.set(ne,J));const ce=N.textures;if(J.length!==ce.length||J[0]!==n.COLOR_ATTACHMENT0){for(let fe=0,Ce=ce.length;fe<Ce;fe++)J[fe]=n.COLOR_ATTACHMENT0+fe;J.length=ce.length,me=!0}}else J[0]!==n.BACK&&(J[0]=n.BACK,me=!0);me&&n.drawBuffers(J)}function Ne(N){return v!==N?(n.useProgram(N),v=N,!0):!1}const Ve={[ki]:n.FUNC_ADD,[yh]:n.FUNC_SUBTRACT,[Mh]:n.FUNC_REVERSE_SUBTRACT};Ve[bh]=n.MIN,Ve[Eh]=n.MAX;const Ue={[wh]:n.ZERO,[Th]:n.ONE,[Ah]:n.SRC_COLOR,[Ad]:n.SRC_ALPHA,[Nh]:n.SRC_ALPHA_SATURATE,[Ph]:n.DST_COLOR,[Ch]:n.DST_ALPHA,[Rh]:n.ONE_MINUS_SRC_COLOR,[Rd]:n.ONE_MINUS_SRC_ALPHA,[Dh]:n.ONE_MINUS_DST_COLOR,[Lh]:n.ONE_MINUS_DST_ALPHA,[Ih]:n.CONSTANT_COLOR,[Uh]:n.ONE_MINUS_CONSTANT_COLOR,[Fh]:n.CONSTANT_ALPHA,[Oh]:n.ONE_MINUS_CONSTANT_ALPHA};function rt(N,ne,J,me,ce,fe,Ce,ze,oe,Pe){if(N===Wi){x===!0&&(be(n.BLEND),x=!1);return}if(x===!1&&(ie(n.BLEND),x=!0),N!==Sh){if(N!==h||Pe!==A){if((_!==ki||w!==ki)&&(n.blendEquation(n.FUNC_ADD),_=ki,w=ki),Pe)switch(N){case _s:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Mc:n.blendFunc(n.ONE,n.ONE);break;case bc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Ec:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:st("WebGLState: Invalid blending: ",N);break}else switch(N){case _s:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Mc:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case bc:st("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ec:st("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:st("WebGLState: Invalid blending: ",N);break}b=null,S=null,y=null,m=null,M.set(0,0,0),R=0,h=N,A=Pe}return}ce=ce||ne,fe=fe||J,Ce=Ce||me,(ne!==_||ce!==w)&&(n.blendEquationSeparate(Ve[ne],Ve[ce]),_=ne,w=ce),(J!==b||me!==S||fe!==y||Ce!==m)&&(n.blendFuncSeparate(Ue[J],Ue[me],Ue[fe],Ue[Ce]),b=J,S=me,y=fe,m=Ce),(ze.equals(M)===!1||oe!==R)&&(n.blendColor(ze.r,ze.g,ze.b,oe),M.copy(ze),R=oe),h=N,A=!1}function Qe(N,ne){N.side===On?be(n.CULL_FACE):ie(n.CULL_FACE);let J=N.side===Zt;ne&&(J=!J),_t(J),N.blending===_s&&N.transparent===!1?rt(Wi):rt(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),a.setFunc(N.depthFunc),a.setTest(N.depthTest),a.setMask(N.depthWrite),r.setMask(N.colorWrite);const me=N.stencilWrite;o.setTest(me),me&&(o.setMask(N.stencilWriteMask),o.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),o.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),ht(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?ie(n.SAMPLE_ALPHA_TO_COVERAGE):be(n.SAMPLE_ALPHA_TO_COVERAGE)}function _t(N){L!==N&&(N?n.frontFace(n.CW):n.frontFace(n.CCW),L=N)}function at(N){N!==_h?(ie(n.CULL_FACE),N!==P&&(N===yc?n.cullFace(n.BACK):N===vh?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):be(n.CULL_FACE),P=N}function gt(N){N!==I&&(O&&n.lineWidth(N),I=N)}function ht(N,ne,J){N?(ie(n.POLYGON_OFFSET_FILL),(D!==ne||k!==J)&&(D=ne,k=J,a.getReversed()&&(ne=-ne,J=-J),n.polygonOffset(ne,J))):be(n.POLYGON_OFFSET_FILL)}function xt(N){N?ie(n.SCISSOR_TEST):be(n.SCISSOR_TEST)}function qe(N){N===void 0&&(N=n.TEXTURE0+X-1),B!==N&&(n.activeTexture(N),B=N)}function yt(N,ne,J){J===void 0&&(B===null?J=n.TEXTURE0+X-1:J=B);let me=Y[J];me===void 0&&(me={type:void 0,texture:void 0},Y[J]=me),(me.type!==N||me.texture!==ne)&&(B!==J&&(n.activeTexture(J),B=J),n.bindTexture(N,ne||ge[N]),me.type=N,me.texture=ne)}function z(){const N=Y[B];N!==void 0&&N.type!==void 0&&(n.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function Nt(){try{n.compressedTexImage2D(...arguments)}catch(N){st("WebGLState:",N)}}function lt(){try{n.compressedTexImage3D(...arguments)}catch(N){st("WebGLState:",N)}}function Ye(){try{n.texSubImage2D(...arguments)}catch(N){st("WebGLState:",N)}}function de(){try{n.texSubImage3D(...arguments)}catch(N){st("WebGLState:",N)}}function ft(){try{n.compressedTexSubImage2D(...arguments)}catch(N){st("WebGLState:",N)}}function Te(){try{n.compressedTexSubImage3D(...arguments)}catch(N){st("WebGLState:",N)}}function Ie(){try{n.texStorage2D(...arguments)}catch(N){st("WebGLState:",N)}}function C(){try{n.texStorage3D(...arguments)}catch(N){st("WebGLState:",N)}}function E(){try{n.texImage2D(...arguments)}catch(N){st("WebGLState:",N)}}function W(){try{n.texImage3D(...arguments)}catch(N){st("WebGLState:",N)}}function V(N){return f[N]!==void 0?f[N]:n.getParameter(N)}function K(N,ne){f[N]!==ne&&(n.pixelStorei(N,ne),f[N]=ne)}function ae(N){j.equals(N)===!1&&(n.scissor(N.x,N.y,N.z,N.w),j.copy(N))}function ue(N){le.equals(N)===!1&&(n.viewport(N.x,N.y,N.z,N.w),le.copy(N))}function ee(N,ne){let J=c.get(ne);J===void 0&&(J=new WeakMap,c.set(ne,J));let me=J.get(N);me===void 0&&(me=n.getUniformBlockIndex(ne,N.name),n.uniformBlockBinding(ne,me,me),J.set(N,me))}function te(N,ne,J){const ce=c.get(ne).get(N);l[ce]!==J&&(n.bindBufferBase(n.UNIFORM_BUFFER,ce,J),l[ce]=J)}function he(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),d={},f={},B=null,Y={},u={},l={},p=new WeakMap,g=[],v=null,x=!1,h=null,_=null,b=null,S=null,w=null,y=null,m=null,M=new Fe(0,0,0),R=0,A=!1,L=null,P=null,I=null,D=null,k=null,j.set(0,0,n.canvas.width,n.canvas.height),le.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ie,disable:be,bindFramebuffer:$e,drawBuffers:Se,useProgram:Ne,setBlending:rt,setMaterial:Qe,setFlipSided:_t,setCullFace:at,setLineWidth:gt,setPolygonOffset:ht,setScissorTest:xt,activeTexture:qe,bindTexture:yt,unbindTexture:z,compressedTexImage2D:Nt,compressedTexImage3D:lt,texImage2D:E,texImage3D:W,pixelStorei:K,getParameter:V,updateUBOMapping:ee,uniformBlockBinding:te,texStorage2D:Ie,texStorage3D:C,texSubImage2D:Ye,texSubImage3D:de,compressedTexSubImage2D:ft,compressedTexSubImage3D:Te,scissor:ae,viewport:ue,reset:he}}function Ex(n,e,t,i,s,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Je,d=new WeakMap,f=new Set;let u;const p=new WeakMap,g=new Set,v=new FinalizationRegistry(C=>g.delete(C));let x=!1;try{x=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function h(C,E){return x?new OffscreenCanvas(C,E):Cr("canvas")}function _(C,E,W){let V=1;const K=Ie(C);if((K.width>W||K.height>W)&&(V=W/Math.max(K.width,K.height)),V<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){const ae=Math.floor(V*K.width),ue=Math.floor(V*K.height);u===void 0&&(u=h(ae,ue));const ee=E?h(ae,ue):u;return ee.width=ae,ee.height=ue,ee.getContext("2d").drawImage(C,0,0,ae,ue),Be("WebGLRenderer: Texture has been resized from ("+K.width+"x"+K.height+") to ("+ae+"x"+ue+")."),ee}else return"data"in C&&Be("WebGLRenderer: Image in DataTexture is too big ("+K.width+"x"+K.height+")."),C;return C}function b(C){return C.generateMipmaps}function S(C){n.generateMipmap(C)}function w(C){return C.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?n.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function y(C,E,W,V,K,ae=!1){if(C!==null){if(n[C]!==void 0)return n[C];Be("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let ue;V&&(ue=e.get("EXT_texture_norm16"),ue||Be("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ee=E;if(E===n.RED&&(W===n.FLOAT&&(ee=n.R32F),W===n.HALF_FLOAT&&(ee=n.R16F),W===n.UNSIGNED_BYTE&&(ee=n.R8),W===n.UNSIGNED_SHORT&&ue&&(ee=ue.R16_EXT),W===n.SHORT&&ue&&(ee=ue.R16_SNORM_EXT)),E===n.RED_INTEGER&&(W===n.UNSIGNED_BYTE&&(ee=n.R8UI),W===n.UNSIGNED_SHORT&&(ee=n.R16UI),W===n.UNSIGNED_INT&&(ee=n.R32UI),W===n.BYTE&&(ee=n.R8I),W===n.SHORT&&(ee=n.R16I),W===n.INT&&(ee=n.R32I)),E===n.RG&&(W===n.FLOAT&&(ee=n.RG32F),W===n.HALF_FLOAT&&(ee=n.RG16F),W===n.UNSIGNED_BYTE&&(ee=n.RG8),W===n.UNSIGNED_SHORT&&ue&&(ee=ue.RG16_EXT),W===n.SHORT&&ue&&(ee=ue.RG16_SNORM_EXT)),E===n.RG_INTEGER&&(W===n.UNSIGNED_BYTE&&(ee=n.RG8UI),W===n.UNSIGNED_SHORT&&(ee=n.RG16UI),W===n.UNSIGNED_INT&&(ee=n.RG32UI),W===n.BYTE&&(ee=n.RG8I),W===n.SHORT&&(ee=n.RG16I),W===n.INT&&(ee=n.RG32I)),E===n.RGB_INTEGER&&(W===n.UNSIGNED_BYTE&&(ee=n.RGB8UI),W===n.UNSIGNED_SHORT&&(ee=n.RGB16UI),W===n.UNSIGNED_INT&&(ee=n.RGB32UI),W===n.BYTE&&(ee=n.RGB8I),W===n.SHORT&&(ee=n.RGB16I),W===n.INT&&(ee=n.RGB32I)),E===n.RGBA_INTEGER&&(W===n.UNSIGNED_BYTE&&(ee=n.RGBA8UI),W===n.UNSIGNED_SHORT&&(ee=n.RGBA16UI),W===n.UNSIGNED_INT&&(ee=n.RGBA32UI),W===n.BYTE&&(ee=n.RGBA8I),W===n.SHORT&&(ee=n.RGBA16I),W===n.INT&&(ee=n.RGBA32I)),E===n.RGB&&(W===n.UNSIGNED_SHORT&&ue&&(ee=ue.RGB16_EXT),W===n.SHORT&&ue&&(ee=ue.RGB16_SNORM_EXT),W===n.UNSIGNED_INT_5_9_9_9_REV&&(ee=n.RGB9_E5),W===n.UNSIGNED_INT_10F_11F_11F_REV&&(ee=n.R11F_G11F_B10F)),E===n.RGBA){const te=ae?Rr:et.getTransfer(K);W===n.FLOAT&&(ee=n.RGBA32F),W===n.HALF_FLOAT&&(ee=n.RGBA16F),W===n.UNSIGNED_BYTE&&(ee=te===ct?n.SRGB8_ALPHA8:n.RGBA8),W===n.UNSIGNED_SHORT&&ue&&(ee=ue.RGBA16_EXT),W===n.SHORT&&ue&&(ee=ue.RGBA16_SNORM_EXT),W===n.UNSIGNED_SHORT_4_4_4_4&&(ee=n.RGBA4),W===n.UNSIGNED_SHORT_5_5_5_1&&(ee=n.RGB5_A1)}return(ee===n.R16F||ee===n.R32F||ee===n.RG16F||ee===n.RG32F||ee===n.RGBA16F||ee===n.RGBA32F)&&e.get("EXT_color_buffer_float"),ee}function m(C,E){let W;return C?E===null||E===wn||E===qi?W=n.DEPTH24_STENCIL8:E===pn?W=n.DEPTH32F_STENCIL8:E===Ms&&(W=n.DEPTH24_STENCIL8,Be("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===wn||E===qi?W=n.DEPTH_COMPONENT24:E===pn?W=n.DEPTH_COMPONENT32F:E===Ms&&(W=n.DEPTH_COMPONENT16),W}function M(C,E){return b(C)===!0||C.isFramebufferTexture&&C.minFilter!==Ft&&C.minFilter!==Yt?Math.log2(Math.max(E.width,E.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?E.mipmaps.length:1}function R(C){const E=new WeakRef(C);i.get(C).__ref=E,g.add(E),v.register(C,E,E)}function A(C){const E=i.get(C).__ref;E!==void 0&&(g.delete(E),v.unregister(E))}function L(C){I(C.target)}function P(C){D(C.target)}function I(C){C.removeEventListener("dispose",L),A(C),X(C),C.isVideoTexture&&d.delete(C),C.isHTMLTexture&&f.delete(C)}function D(C){C.removeEventListener("dispose",P),A(C),H(C)}function k(){for(const C of g){const E=C.deref();E!==void 0&&(E.isRenderTarget===!0?D(E):I(E))}g.clear(),f.clear()}function X(C){const E=i.get(C);if(E.__webglInit===void 0)return;const W=C.source,V=p.get(W);if(V){const K=V[E.__cacheKey];K.usedTimes--,K.usedTimes===0&&O(C),Object.keys(V).length===0&&p.delete(W)}i.remove(C)}function O(C){const E=i.get(C);n.deleteTexture(E.__webglTexture);const W=C.source,V=p.get(W);delete V[E.__cacheKey],a.memory.textures--}function H(C){const E=i.get(C);E.__depthDisposeCallback&&E.__depthDisposeCallback();const W=C.depthTexture;if(W&&W.renderTarget===C&&I(W),C.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(E.__webglFramebuffer[K]))for(let ae=0;ae<E.__webglFramebuffer[K].length;ae++)n.deleteFramebuffer(E.__webglFramebuffer[K][ae]);else n.deleteFramebuffer(E.__webglFramebuffer[K]);E.__webglDepthbuffer&&n.deleteRenderbuffer(E.__webglDepthbuffer[K])}else{if(Array.isArray(E.__webglFramebuffer))for(let K=0;K<E.__webglFramebuffer.length;K++)n.deleteFramebuffer(E.__webglFramebuffer[K]);else n.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&n.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&n.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let K=0;K<E.__webglColorRenderbuffer.length;K++)E.__webglColorRenderbuffer[K]&&n.deleteRenderbuffer(E.__webglColorRenderbuffer[K]);E.__webglDepthRenderbuffer&&n.deleteRenderbuffer(E.__webglDepthRenderbuffer)}const V=C.textures;for(let K=0,ae=V.length;K<ae;K++){const ue=i.get(V[K]);ue.__webglTexture&&(n.deleteTexture(ue.__webglTexture),a.memory.textures--),i.remove(V[K])}i.remove(C)}let U=0;function B(){U=0}function Y(){return U}function re(C){U=C}function pe(){const C=U;return C>=s.maxTextures&&Be("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+s.maxTextures),U+=1,C}function j(C){const E=[];return E.push(C.wrapS),E.push(C.wrapT),E.push(C.wrapR||0),E.push(C.magFilter),E.push(C.minFilter),E.push(C.anisotropy),E.push(C.internalFormat),E.push(C.format),E.push(C.type),E.push(C.generateMipmaps),E.push(C.mipmapsAutoUpdate),E.push(C.premultiplyAlpha),E.push(C.flipY),E.push(C.unpackAlignment),E.push(C.colorSpace),E.join()}function le(C,E){const W=i.get(C);if(C.isVideoTexture&&ft(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&W.__version!==C.version){const V=C.image;if(V===null)Be("WebGLRenderer: Texture marked for update but no image data found.");else if(V.complete===!1)Be("WebGLRenderer: Texture marked for update but image is incomplete");else{Qe(W,C,E);return}}else C.isExternalTexture&&(W.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,W.__webglTexture,n.TEXTURE0+E)}function ve(C,E){const W=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&W.__version!==C.version){Qe(W,C,E);return}else C.isExternalTexture&&(W.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,W.__webglTexture,n.TEXTURE0+E)}function ge(C,E){const W=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&W.__version!==C.version){Qe(W,C,E);return}t.bindTexture(n.TEXTURE_3D,W.__webglTexture,n.TEXTURE0+E)}function ie(C,E){const W=i.get(C);if(C.version>0&&W.__version!==C.version){_t(W,C,E);return}t.bindTexture(n.TEXTURE_CUBE_MAP,W.__webglTexture,n.TEXTURE0+E)}const be={[ka]:n.REPEAT,[zn]:n.CLAMP_TO_EDGE,[Ga]:n.MIRRORED_REPEAT},$e={[Ft]:n.NEAREST,[kh]:n.NEAREST_MIPMAP_NEAREST,[Us]:n.NEAREST_MIPMAP_LINEAR,[Yt]:n.LINEAR,[Xr]:n.LINEAR_MIPMAP_NEAREST,[Zn]:n.LINEAR_MIPMAP_LINEAR},Se={[Wh]:n.NEVER,[$d]:n.ALWAYS,[Xh]:n.LESS,[Wd]:n.LEQUAL,[$h]:n.EQUAL,[Xd]:n.GEQUAL,[qh]:n.GREATER,[Yh]:n.NOTEQUAL};function Ne(C,E){if(E.type===pn&&e.has("OES_texture_float_linear")===!1&&(E.magFilter===Yt||E.magFilter===Xr||E.magFilter===Us||E.magFilter===Zn||E.minFilter===Yt||E.minFilter===Xr||E.minFilter===Us||E.minFilter===Zn)&&Be("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(C,n.TEXTURE_WRAP_S,be[E.wrapS]),n.texParameteri(C,n.TEXTURE_WRAP_T,be[E.wrapT]),(C===n.TEXTURE_3D||C===n.TEXTURE_2D_ARRAY)&&n.texParameteri(C,n.TEXTURE_WRAP_R,be[E.wrapR]),n.texParameteri(C,n.TEXTURE_MAG_FILTER,$e[E.magFilter]),n.texParameteri(C,n.TEXTURE_MIN_FILTER,$e[E.minFilter]),E.compareFunction&&(n.texParameteri(C,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(C,n.TEXTURE_COMPARE_FUNC,Se[E.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===Ft||E.minFilter!==Us&&E.minFilter!==Zn||E.type===pn&&e.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||i.get(E).__currentAnisotropy){const W=e.get("EXT_texture_filter_anisotropic");n.texParameterf(C,W.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),i.get(E).__currentAnisotropy=E.anisotropy}}}function Ve(C,E){let W=!1;C.__webglInit===void 0&&(C.__webglInit=!0,E.addEventListener("dispose",L),R(E));const V=E.source;let K=p.get(V);K===void 0&&(K={},p.set(V,K));const ae=j(E);if(ae!==C.__cacheKey){K[ae]===void 0&&(K[ae]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,W=!0),K[ae].usedTimes++;const ue=K[C.__cacheKey];ue!==void 0&&(K[C.__cacheKey].usedTimes--,ue.usedTimes===0&&O(E)),C.__cacheKey=ae,C.__webglTexture=K[ae].texture}return W}function Ue(C,E,W){return Math.floor(Math.floor(C/W)/E)}function rt(C,E,W,V){const ae=C.updateRanges;if(ae.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,E.width,E.height,W,V,E.data);else{ae.sort((N,ne)=>N.start-ne.start);let ue=0;for(let N=1;N<ae.length;N++){const ne=ae[ue],J=ae[N],me=ne.start+ne.count,ce=Ue(J.start,E.width,4),fe=Ue(ne.start,E.width,4);J.start<=me+1&&ce===fe&&Ue(J.start+J.count-1,E.width,4)===ce?ne.count=Math.max(ne.count,J.start+J.count-ne.start):(++ue,ae[ue]=J)}ae.length=ue+1;const ee=t.getParameter(n.UNPACK_ROW_LENGTH),te=t.getParameter(n.UNPACK_SKIP_PIXELS),he=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,E.width);for(let N=0,ne=ae.length;N<ne;N++){const J=ae[N],me=Math.floor(J.start/4),ce=Math.ceil(J.count/4),fe=me%E.width,Ce=Math.floor(me/E.width),ze=ce,oe=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,fe),t.pixelStorei(n.UNPACK_SKIP_ROWS,Ce),t.texSubImage2D(n.TEXTURE_2D,0,fe,Ce,ze,oe,W,V,E.data)}C.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,ee),t.pixelStorei(n.UNPACK_SKIP_PIXELS,te),t.pixelStorei(n.UNPACK_SKIP_ROWS,he)}}function Qe(C,E,W){let V=n.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(V=n.TEXTURE_2D_ARRAY),E.isData3DTexture&&(V=n.TEXTURE_3D);const K=Ve(C,E),ae=E.source;t.bindTexture(V,C.__webglTexture,n.TEXTURE0+W);const ue=i.get(ae);if(ae.version!==ue.__version||K===!0){if(t.activeTexture(n.TEXTURE0+W),(typeof ImageBitmap<"u"&&E.image instanceof ImageBitmap)===!1){const oe=et.getPrimaries(et.workingColorSpace),Pe=E.colorSpace===Kn?null:et.getPrimaries(E.colorSpace),Q=E.colorSpace===Kn||oe===Pe?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,E.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Q)}t.pixelStorei(n.UNPACK_ALIGNMENT,E.unpackAlignment);let te=_(E.image,!1,s.maxTextureSize);te=Te(E,te);const he=r.convert(E.format,E.colorSpace),N=r.convert(E.type);let ne=y(E.internalFormat,he,N,E.normalized,E.colorSpace,E.isVideoTexture);Ne(V,E);let J;const me=E.mipmaps,ce=E.isVideoTexture!==!0,fe=ue.__version===void 0||K===!0,Ce=ae.dataReady,ze=M(E,te);if(E.isDepthTexture)ne=m(E.format===Jn,E.type),fe&&(ce?t.texStorage2D(n.TEXTURE_2D,1,ne,te.width,te.height):t.texImage2D(n.TEXTURE_2D,0,ne,te.width,te.height,0,he,N,null));else if(E.isDataTexture)if(me.length>0){ce&&fe&&t.texStorage2D(n.TEXTURE_2D,ze,ne,me[0].width,me[0].height);for(let oe=0,Pe=me.length;oe<Pe;oe++)J=me[oe],ce?Ce&&t.texSubImage2D(n.TEXTURE_2D,oe,0,0,J.width,J.height,he,N,J.data):t.texImage2D(n.TEXTURE_2D,oe,ne,J.width,J.height,0,he,N,J.data);E.generateMipmaps=!1}else ce?(fe&&t.texStorage2D(n.TEXTURE_2D,ze,ne,te.width,te.height),Ce&&rt(E,te,he,N)):t.texImage2D(n.TEXTURE_2D,0,ne,te.width,te.height,0,he,N,te.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){ce&&fe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ze,ne,me[0].width,me[0].height,te.depth);for(let oe=0,Pe=me.length;oe<Pe;oe++)if(J=me[oe],E.format!==bn)if(he!==null)if(ce){if(Ce)if(E.layerUpdates.size>0){const Q=tl(J.width,J.height,E.format,E.type);for(const se of E.layerUpdates){const Oe=J.data.subarray(se*Q/J.data.BYTES_PER_ELEMENT,(se+1)*Q/J.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,oe,0,0,se,J.width,J.height,1,he,Oe)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,oe,0,0,0,J.width,J.height,te.depth,he,J.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,oe,ne,J.width,J.height,te.depth,0,J.data,0,0);else Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ce?Ce&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,oe,0,0,0,J.width,J.height,te.depth,he,N,J.data):t.texImage3D(n.TEXTURE_2D_ARRAY,oe,ne,J.width,J.height,te.depth,0,he,N,J.data);E.layerUpdates.size>0&&E.clearLayerUpdates()}else{ce&&fe&&t.texStorage2D(n.TEXTURE_2D,ze,ne,me[0].width,me[0].height);for(let oe=0,Pe=me.length;oe<Pe;oe++)J=me[oe],E.format!==bn?he!==null?ce?Ce&&t.compressedTexSubImage2D(n.TEXTURE_2D,oe,0,0,J.width,J.height,he,J.data):t.compressedTexImage2D(n.TEXTURE_2D,oe,ne,J.width,J.height,0,J.data):Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ce?Ce&&t.texSubImage2D(n.TEXTURE_2D,oe,0,0,J.width,J.height,he,N,J.data):t.texImage2D(n.TEXTURE_2D,oe,ne,J.width,J.height,0,he,N,J.data)}else if(E.isDataArrayTexture)if(ce){if(fe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ze,ne,te.width,te.height,te.depth),Ce)if(E.layerUpdates.size>0){const oe=tl(te.width,te.height,E.format,E.type);for(const Pe of E.layerUpdates){const Q=te.data.subarray(Pe*oe/te.data.BYTES_PER_ELEMENT,(Pe+1)*oe/te.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Pe,te.width,te.height,1,he,N,Q)}E.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,te.width,te.height,te.depth,he,N,te.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,ne,te.width,te.height,te.depth,0,he,N,te.data);else if(E.isData3DTexture)ce?(fe&&t.texStorage3D(n.TEXTURE_3D,ze,ne,te.width,te.height,te.depth),Ce&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,te.width,te.height,te.depth,he,N,te.data)):t.texImage3D(n.TEXTURE_3D,0,ne,te.width,te.height,te.depth,0,he,N,te.data);else if(E.isFramebufferTexture){if(fe)if(ce)t.texStorage2D(n.TEXTURE_2D,ze,ne,te.width,te.height);else{let oe=te.width,Pe=te.height;for(let Q=0;Q<ze;Q++)t.texImage2D(n.TEXTURE_2D,Q,ne,oe,Pe,0,he,N,null),oe>>=1,Pe>>=1}}else if(E.isHTMLTexture){if("texElementImage2D"in n){const oe=n.canvas;if(oe.hasAttribute("layoutsubtree")||oe.setAttribute("layoutsubtree","true"),te.parentNode!==oe){oe.appendChild(te),f.add(E),oe.onpaint=Pe=>{const Q=Pe.changedElements;for(const se of f)Q.includes(se.image)&&(se.needsUpdate=!0)},oe.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,te);else{const Q=n.RGBA,se=n.RGBA,Oe=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,Q,se,Oe,te)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(me.length>0){if(ce&&fe){const oe=Ie(me[0]);t.texStorage2D(n.TEXTURE_2D,ze,ne,oe.width,oe.height)}for(let oe=0,Pe=me.length;oe<Pe;oe++)J=me[oe],ce?Ce&&t.texSubImage2D(n.TEXTURE_2D,oe,0,0,he,N,J):t.texImage2D(n.TEXTURE_2D,oe,ne,he,N,J);E.generateMipmaps=!1}else if(ce){if(fe){const oe=Ie(te);t.texStorage2D(n.TEXTURE_2D,ze,ne,oe.width,oe.height)}Ce&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,he,N,te)}else t.texImage2D(n.TEXTURE_2D,0,ne,he,N,te);b(E)&&E.mipmapsAutoUpdate===!0&&S(V),ue.__version=ae.version,E.onUpdate&&E.onUpdate(E)}C.__version=E.version}function _t(C,E,W){if(E.image.length!==6)return;const V=Ve(C,E),K=E.source;t.bindTexture(n.TEXTURE_CUBE_MAP,C.__webglTexture,n.TEXTURE0+W);const ae=i.get(K);if(K.version!==ae.__version||V===!0){t.activeTexture(n.TEXTURE0+W);const ue=et.getPrimaries(et.workingColorSpace),ee=E.colorSpace===Kn?null:et.getPrimaries(E.colorSpace),te=E.colorSpace===Kn||ue===ee?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,E.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,E.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,te);const he=E.isCompressedTexture||E.image[0].isCompressedTexture,N=E.image[0]&&E.image[0].isDataTexture,ne=[];for(let se=0;se<6;se++)!he&&!N?ne[se]=_(E.image[se],!0,s.maxCubemapSize):ne[se]=N?E.image[se].image:E.image[se],ne[se]=Te(E,ne[se]);const J=ne[0],me=r.convert(E.format,E.colorSpace),ce=r.convert(E.type);let fe=y(E.internalFormat,me,ce,E.normalized,E.colorSpace);const Ce=E.isVideoTexture!==!0,ze=ae.__version===void 0||V===!0,oe=K.dataReady;let Pe=M(E,J);Ne(n.TEXTURE_CUBE_MAP,E);let Q;if(E.isDepthTexture){if(fe=m(E.format===Jn,E.type),ze)if(Ce)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,fe,J.width,J.height);else for(let se=0;se<6;se++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,fe,J.width,J.height,0,me,ce,null)}else if(he){Ce&&ze&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Pe,fe,J.width,J.height);for(let se=0;se<6;se++){Q=ne[se].mipmaps;for(let Oe=0;Oe<Q.length;Oe++){const je=Q[Oe];E.format!==bn?me!==null?Ce?oe&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Oe,0,0,je.width,je.height,me,je.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Oe,fe,je.width,je.height,0,je.data):Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ce?oe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Oe,0,0,je.width,je.height,me,ce,je.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Oe,fe,je.width,je.height,0,me,ce,je.data)}}}else{if(Q=E.mipmaps,Ce&&ze){Q.length>0&&Pe++;const se=Ie(ne[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Pe,fe,se.width,se.height)}for(let se=0;se<6;se++)if(N){Ce?oe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,0,0,ne[se].width,ne[se].height,me,ce,ne[se].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,fe,ne[se].width,ne[se].height,0,me,ce,ne[se].data);for(let Oe=0;Oe<Q.length;Oe++){const We=Q[Oe].image[se].image;Ce?oe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Oe+1,0,0,We.width,We.height,me,ce,We.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Oe+1,fe,We.width,We.height,0,me,ce,We.data)}}else{Ce?oe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,0,0,me,ce,ne[se]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,fe,me,ce,ne[se]);for(let Oe=0;Oe<Q.length;Oe++){const je=Q[Oe];Ce?oe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Oe+1,0,0,me,ce,je.image[se]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+se,Oe+1,fe,me,ce,je.image[se])}}}b(E)&&E.mipmapsAutoUpdate===!0&&S(n.TEXTURE_CUBE_MAP),ae.__version=K.version,E.onUpdate&&E.onUpdate(E)}C.__version=E.version}function at(C,E,W,V,K,ae){const ue=r.convert(W.format,W.colorSpace),ee=r.convert(W.type),te=y(W.internalFormat,ue,ee,W.normalized,W.colorSpace),he=i.get(E),N=i.get(W);if(N.__renderTarget=E,!he.__hasExternalTextures){const ne=Math.max(1,E.width>>ae),J=Math.max(1,E.height>>ae);K===n.TEXTURE_3D||K===n.TEXTURE_2D_ARRAY?t.texImage3D(K,ae,te,ne,J,E.depth,0,ue,ee,null):t.texImage2D(K,ae,te,ne,J,0,ue,ee,null)}t.bindFramebuffer(n.FRAMEBUFFER,C),de(E)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,V,K,N.__webglTexture,0,Ye(E)):(K===n.TEXTURE_2D||K>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&K<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,V,K,N.__webglTexture,ae),t.bindFramebuffer(n.FRAMEBUFFER,null)}function gt(C,E,W){if(n.bindRenderbuffer(n.RENDERBUFFER,C),E.depthBuffer){const V=E.depthTexture,K=V&&V.isDepthTexture?V.type:null,ae=m(E.stencilBuffer,K),ue=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;de(E)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ye(E),ae,E.width,E.height):W?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ye(E),ae,E.width,E.height):n.renderbufferStorage(n.RENDERBUFFER,ae,E.width,E.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,ue,n.RENDERBUFFER,C)}else{const V=E.textures;for(let K=0;K<V.length;K++){const ae=V[K],ue=r.convert(ae.format,ae.colorSpace),ee=r.convert(ae.type),te=y(ae.internalFormat,ue,ee,ae.normalized,ae.colorSpace);de(E)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ye(E),te,E.width,E.height):W?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ye(E),te,E.width,E.height):n.renderbufferStorage(n.RENDERBUFFER,te,E.width,E.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function ht(C,E,W){const V=E.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,C),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const K=i.get(E.depthTexture);K.__renderTarget=E;const ae=V?E.depthTexture.image[0]:E.depthTexture.image;(!K.__webglTexture||ae.width!==E.width||ae.height!==E.height)&&(ae.width=E.width,ae.height=E.height,E.depthTexture.needsUpdate=!0),V?ie(E.depthTexture,0):le(E.depthTexture,0);const ue=K.__webglTexture,ee=Ye(E),te=V?n.TEXTURE_CUBE_MAP_POSITIVE_X+W:n.TEXTURE_2D,he=E.depthTexture.format===Jn?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(E.depthTexture.format===ei)de(E)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,he,te,ue,0,ee):n.framebufferTexture2D(n.FRAMEBUFFER,he,te,ue,0);else if(E.depthTexture.format===Jn)de(E)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,he,te,ue,0,ee):n.framebufferTexture2D(n.FRAMEBUFFER,he,te,ue,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function xt(C){const E=i.get(C),W=C.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==C.depthTexture){const V=C.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),V){const K=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,V.removeEventListener("dispose",K)};V.addEventListener("dispose",K),E.__depthDisposeCallback=K}E.__boundDepthTexture=V}if(C.depthTexture&&!E.__autoAllocateDepthBuffer)if(W)for(let V=0;V<6;V++)ht(E.__webglFramebuffer[V],C,V);else C.texture.mipmaps.length>0?ht(E.__webglFramebuffer[0],C,0):ht(E.__webglFramebuffer,C,0);else if(W){E.__webglDepthbuffer=[];for(let V=0;V<6;V++)if(t.bindFramebuffer(n.FRAMEBUFFER,E.__webglFramebuffer[V]),E.__webglDepthbuffer[V]===void 0)E.__webglDepthbuffer[V]=n.createRenderbuffer(),gt(E.__webglDepthbuffer[V],C,!1);else{const K=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ae=E.__webglDepthbuffer[V];n.bindRenderbuffer(n.RENDERBUFFER,ae),n.framebufferRenderbuffer(n.FRAMEBUFFER,K,n.RENDERBUFFER,ae)}}else if(C.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,E.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=n.createRenderbuffer(),gt(E.__webglDepthbuffer,C,!1);else{const K=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ae=E.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,ae),n.framebufferRenderbuffer(n.FRAMEBUFFER,K,n.RENDERBUFFER,ae)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function qe(C,E,W){const V=i.get(C);E!==void 0&&at(V.__webglFramebuffer,C,C.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),W!==void 0&&xt(C)}function yt(C){const E=C.texture,W=i.get(C),V=i.get(E);C.addEventListener("dispose",P),R(C);const K=C.textures,ae=C.isWebGLCubeRenderTarget===!0,ue=K.length>1;if(ue||(V.__webglTexture===void 0&&(V.__webglTexture=n.createTexture()),V.__version=E.version,a.memory.textures++),ae){W.__webglFramebuffer=[];for(let ee=0;ee<6;ee++)if(E.mipmaps.length>0){W.__webglFramebuffer[ee]=[];for(let te=0;te<E.mipmaps.length;te++)W.__webglFramebuffer[ee][te]=n.createFramebuffer()}else W.__webglFramebuffer[ee]=n.createFramebuffer()}else{if(E.mipmaps.length>0){W.__webglFramebuffer=[];for(let ee=0;ee<E.mipmaps.length;ee++)W.__webglFramebuffer[ee]=n.createFramebuffer()}else W.__webglFramebuffer=n.createFramebuffer();if(ue)for(let ee=0,te=K.length;ee<te;ee++){const he=i.get(K[ee]);he.__webglTexture===void 0&&(he.__webglTexture=n.createTexture(),a.memory.textures++)}if(C.samples>0&&de(C)===!1){W.__webglMultisampledFramebuffer=n.createFramebuffer(),W.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let ee=0;ee<K.length;ee++){const te=K[ee];W.__webglColorRenderbuffer[ee]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,W.__webglColorRenderbuffer[ee]);const he=r.convert(te.format,te.colorSpace),N=r.convert(te.type),ne=y(te.internalFormat,he,N,te.normalized,te.colorSpace,C.isXRRenderTarget===!0),J=Ye(C);n.renderbufferStorageMultisample(n.RENDERBUFFER,J,ne,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ee,n.RENDERBUFFER,W.__webglColorRenderbuffer[ee])}n.bindRenderbuffer(n.RENDERBUFFER,null),C.depthBuffer&&(W.__webglDepthRenderbuffer=n.createRenderbuffer(),gt(W.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(ae){t.bindTexture(n.TEXTURE_CUBE_MAP,V.__webglTexture),Ne(n.TEXTURE_CUBE_MAP,E);for(let ee=0;ee<6;ee++)if(E.mipmaps.length>0)for(let te=0;te<E.mipmaps.length;te++)at(W.__webglFramebuffer[ee][te],C,E,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ee,te);else at(W.__webglFramebuffer[ee],C,E,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0);b(E)?S(n.TEXTURE_CUBE_MAP):E.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),t.unbindTexture()}else if(ue){for(let ee=0,te=K.length;ee<te;ee++){const he=K[ee],N=i.get(he);let ne=n.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(ne=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ne,N.__webglTexture),Ne(ne,he),at(W.__webglFramebuffer,C,he,n.COLOR_ATTACHMENT0+ee,ne,0),b(he)&&S(ne)}t.unbindTexture()}else{let ee=n.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(ee=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ee,V.__webglTexture),Ne(ee,E),E.mipmaps.length>0)for(let te=0;te<E.mipmaps.length;te++)at(W.__webglFramebuffer[te],C,E,n.COLOR_ATTACHMENT0,ee,te);else at(W.__webglFramebuffer,C,E,n.COLOR_ATTACHMENT0,ee,0);b(E)?S(ee):E.mipmaps.length>0&&n.texParameteri(ee,n.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),t.unbindTexture()}C.depthBuffer&&xt(C)}function z(C){const E=C.textures;for(let W=0,V=E.length;W<V;W++){const K=E[W];if(b(K)&&K.mipmapsAutoUpdate===!0){const ae=w(C),ue=i.get(K).__webglTexture;t.bindTexture(ae,ue),S(ae),t.unbindTexture()}}}const Nt=[];function lt(C){if(C.samples>0){if(de(C)===!1){const E=C.textures,W=C.width,V=C.height;let K=n.COLOR_BUFFER_BIT;const ae=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ue=i.get(C),ee=E.length>1;if(ee)for(let he=0;he<E.length;he++)t.bindFramebuffer(n.FRAMEBUFFER,ue.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+he,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,ue.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+he,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,ue.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ue.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ue.__webglFramebuffer);for(let he=0;he<E.length;he++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(K|=n.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(K|=n.STENCIL_BUFFER_BIT)),ee){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,ue.__webglColorRenderbuffer[he]);const N=i.get(E[he]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,N,0)}n.blitFramebuffer(0,0,W,V,0,0,W,V,K,n.NEAREST),l===!0&&(Nt.length=0,Nt.push(n.COLOR_ATTACHMENT0+he),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&Nt.push(ae),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Nt))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),ee)for(let he=0;he<E.length;he++){t.bindFramebuffer(n.FRAMEBUFFER,ue.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+he,n.RENDERBUFFER,ue.__webglColorRenderbuffer[he]);const N=i.get(E[he]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,ue.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+he,n.TEXTURE_2D,N,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ue.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&l){const E=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[E])}}}function Ye(C){return Math.min(s.maxSamples,C.samples)}function de(C){const E=i.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function ft(C){const E=a.render.frame;d.get(C)!==E&&(d.set(C,E),C.update())}function Te(C,E){const W=C.colorSpace,V=C.format,K=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||W!==Ar&&W!==Kn&&(et.getTransfer(W)===ct?(V!==bn||K!==en)&&Be("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):st("WebGLTextures: Unsupported texture color space:",W)),E}function Ie(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=pe,this.resetTextureUnits=B,this.getTextureUnits=Y,this.setTextureUnits=re,this.setTexture2D=le,this.setTexture2DArray=ve,this.setTexture3D=ge,this.setTextureCube=ie,this.rebindTextures=qe,this.setupRenderTarget=yt,this.updateRenderTargetMipmap=z,this.updateMultisampleRenderTarget=lt,this.setupDepthRenderbuffer=xt,this.setupFrameBufferTexture=at,this.useMultisampledRTT=de,this.dispose=k}function wx(n,e){function t(i,s=Kn){let r;const a=et.getTransfer(s);if(i===en)return n.UNSIGNED_BYTE;if(i===Bo)return n.UNSIGNED_SHORT_4_4_4_4;if(i===ko)return n.UNSIGNED_SHORT_5_5_5_1;if(i===kd)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Gd)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===zd)return n.BYTE;if(i===Bd)return n.SHORT;if(i===Ms)return n.UNSIGNED_SHORT;if(i===zo)return n.INT;if(i===wn)return n.UNSIGNED_INT;if(i===pn)return n.FLOAT;if(i===Tn)return n.HALF_FLOAT;if(i===Hd)return n.ALPHA;if(i===Vd)return n.RGB;if(i===bn)return n.RGBA;if(i===ei)return n.DEPTH_COMPONENT;if(i===Jn)return n.DEPTH_STENCIL;if(i===Go)return n.RED;if(i===Ho)return n.RED_INTEGER;if(i===xi)return n.RG;if(i===Vo)return n.RG_INTEGER;if(i===Wo)return n.RGBA_INTEGER;if(i===gr||i===xr||i===_r||i===vr)if(a===ct)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===gr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===xr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===_r)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===vr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===gr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===xr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===_r)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===vr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Ha||i===Va||i===Wa||i===Xa)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Ha)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Va)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Wa)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Xa)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===$a||i===qa||i===Ya||i===Ka||i===Za||i===wr||i===Ja)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===$a||i===qa)return a===ct?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Ya)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Ka)return r.COMPRESSED_R11_EAC;if(i===Za)return r.COMPRESSED_SIGNED_R11_EAC;if(i===wr)return r.COMPRESSED_RG11_EAC;if(i===Ja)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Qa||i===ja||i===eo||i===to||i===no||i===io||i===so||i===ro||i===ao||i===oo||i===co||i===lo||i===uo||i===ho)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Qa)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===ja)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===eo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===to)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===no)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===io)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===so)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===ro)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===ao)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===oo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===co)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===lo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===uo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===ho)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===fo||i===po||i===mo)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===fo)return a===ct?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===po)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===mo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===go||i===xo||i===Tr||i===_o)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===go)return r.COMPRESSED_RED_RGTC1_EXT;if(i===xo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Tr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===_o)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===qi?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}const Tx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ax=`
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

}`;class Rx{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const i=new su(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,i=new _i({vertexShader:Tx,fragmentShader:Ax,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Tt(new Ls(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Cx extends vi{constructor(e,t){super();const i=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,d=null,f=null,u=null,p=null,g=null;const v=typeof XRWebGLBinding<"u",x=new Rx,h={},_=t.getContextAttributes();let b=null,S=null;const w=[],y=[],m=new Je;let M=null,R=null;const A=new qt;A.viewport=new Mt;const L=new qt;L.viewport=new Mt;const P=[A,L],I=new kf;let D=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(j){let le=w[j];return le===void 0&&(le=new ea,w[j]=le),le.getTargetRaySpace()},this.getControllerGrip=function(j){let le=w[j];return le===void 0&&(le=new ea,w[j]=le),le.getGripSpace()},this.getHand=function(j){let le=w[j];return le===void 0&&(le=new ea,w[j]=le),le.getHandSpace()};function X(j){const le=y.indexOf(j.inputSource);if(le===-1)return;const ve=w[le];ve!==void 0&&(ve.update(j.inputSource,j.frame,c||a),ve.dispatchEvent({type:j.type,data:j.inputSource}))}function O(){s.removeEventListener("select",X),s.removeEventListener("selectstart",X),s.removeEventListener("selectend",X),s.removeEventListener("squeeze",X),s.removeEventListener("squeezestart",X),s.removeEventListener("squeezeend",X),s.removeEventListener("end",O),s.removeEventListener("inputsourceschange",H);for(let j=0;j<w.length;j++){const le=y[j];le!==null&&(y[j]=null,w[j].disconnect(le))}D=null,k=null,x.reset();for(const j in h)delete h[j];if(e.setRenderTarget(b),p=null,u=null,f=null,s=null,S=null,pe.stop(),i.isPresenting=!1,e.setPixelRatio(M),e.setSize(m.width,m.height,!1),R!==null){const j=R.camera;j.fov=R.fov,j.zoom=R.zoom,j.updateProjectionMatrix(),R=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(j){r=j,i.isPresenting===!0&&Be("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(j){o=j,i.isPresenting===!0&&Be("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(j){c=j},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return f===null&&v&&(f=new XRWebGLBinding(s,t)),f},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(j){if(s=j,s!==null){if(b=e.getRenderTarget(),s.addEventListener("select",X),s.addEventListener("selectstart",X),s.addEventListener("selectend",X),s.addEventListener("squeeze",X),s.addEventListener("squeezestart",X),s.addEventListener("squeezeend",X),s.addEventListener("end",O),s.addEventListener("inputsourceschange",H),_.xrCompatible!==!0&&await t.makeXRCompatible(),M=e.getPixelRatio(),e.getSize(m),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let ve=null,ge=null,ie=null;_.depth&&(ie=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ve=_.stencil?Jn:ei,ge=_.stencil?qi:wn);const be={colorFormat:t.RGBA8,depthFormat:ie,scaleFactor:r};f=this.getBinding(),u=f.createProjectionLayer(be),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),S=new En(u.textureWidth,u.textureHeight,{format:bn,type:en,depthTexture:new Yi(u.textureWidth,u.textureHeight,ge,void 0,void 0,void 0,void 0,void 0,void 0,ve),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{const ve={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,ve),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),S=new En(p.framebufferWidth,p.framebufferHeight,{format:bn,type:en,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),pe.setContext(s),pe.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function H(j){for(let le=0;le<j.removed.length;le++){const ve=j.removed[le],ge=y.indexOf(ve);ge>=0&&(y[ge]=null,w[ge].disconnect(ve))}for(let le=0;le<j.added.length;le++){const ve=j.added[le];let ge=y.indexOf(ve);if(ge===-1){for(let be=0;be<w.length;be++)if(be>=y.length){y.push(ve),ge=be;break}else if(y[be]===null){y[be]=ve,ge=be;break}if(ge===-1)break}const ie=w[ge];ie&&ie.connect(ve)}}function U(j,le){le===null?j.matrixWorld.copy(j.matrix):j.matrixWorld.multiplyMatrices(le.matrixWorld,j.matrix),j.matrixWorldInverse.copy(j.matrixWorld).invert()}this.updateCamera=function(j){if(s===null)return;let le=j.near,ve=j.far;x.texture!==null&&(x.depthNear>0&&(le=x.depthNear),x.depthFar>0&&(ve=x.depthFar)),I.near=L.near=A.near=le,I.far=L.far=A.far=ve,(D!==I.near||k!==I.far)&&(s.updateRenderState({depthNear:I.near,depthFar:I.far}),D=I.near,k=I.far),I.layers.mask=j.layers.mask|6,A.layers.mask=I.layers.mask&-5,L.layers.mask=I.layers.mask&-3;const ge=j.parent,ie=I.cameras;U(I,ge);for(let be=0;be<ie.length;be++)U(ie[be],ge);I.projectionMatrix.copy(A.projectionMatrix),I.projectionMatrixInverse.copy(A.projectionMatrixInverse),R===null&&j.isPerspectiveCamera&&(R={camera:j,fov:j.fov,zoom:j.zoom}),B(j,I,ge)};function B(j,le,ve){ve===null?j.matrix.copy(le.matrixWorld):(j.matrix.copy(ve.matrixWorld),j.matrix.invert(),j.matrix.multiply(le.matrixWorld)),j.matrix.decompose(j.position,j.quaternion,j.scale),j.updateMatrixWorld(!0),j.projectionMatrix.copy(le.projectionMatrix),j.projectionMatrixInverse.copy(le.projectionMatrixInverse),j.isPerspectiveCamera&&(j.fov=So*2*Math.atan(1/j.projectionMatrix.elements[5]),j.zoom=1)}this.getCamera=function(){return I},this.getFoveation=function(){if(!(u===null&&p===null))return l},this.setFoveation=function(j){l=j,u!==null&&(u.fixedFoveation=j),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=j)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(I)},this.getCameraTexture=function(j){return h[j]};let Y=null;function re(j,le){if(d=le.getViewerPose(c||a),g=le,d!==null){const ve=d.views;p!==null&&(e.setRenderTargetFramebuffer(S,p.framebuffer),e.setRenderTarget(S));let ge=!1;ve.length!==I.cameras.length&&(I.cameras.length=0,ge=!0);for(let Se=0;Se<ve.length;Se++){const Ne=ve[Se];let Ve=null;if(p!==null)Ve=p.getViewport(Ne);else{const rt=f.getViewSubImage(u,Ne);Ve=rt.viewport,Se===0&&(e.setRenderTargetTextures(S,rt.colorTexture,rt.depthStencilTexture),e.setRenderTarget(S))}let Ue=P[Se];Ue===void 0&&(Ue=new qt,Ue.layers.enable(Se),Ue.viewport=new Mt,P[Se]=Ue),Ue.matrix.fromArray(Ne.transform.matrix),Ue.matrix.decompose(Ue.position,Ue.quaternion,Ue.scale),Ue.projectionMatrix.fromArray(Ne.projectionMatrix),Ue.projectionMatrixInverse.copy(Ue.projectionMatrix).invert(),Ue.viewport.set(Ve.x,Ve.y,Ve.width,Ve.height),Se===0&&(I.matrix.copy(Ue.matrix),I.matrix.decompose(I.position,I.quaternion,I.scale)),ge===!0&&I.cameras.push(Ue)}const ie=s.enabledFeatures;if(ie&&ie.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){f=i.getBinding();const Se=f.getDepthInformation(ve[0]);Se&&Se.isValid&&Se.texture&&x.init(Se,s.renderState)}if(ie&&ie.includes("camera-access")&&v){e.state.unbindTexture(),f=i.getBinding();for(let Se=0;Se<ve.length;Se++){const Ne=ve[Se].camera;if(Ne){let Ve=h[Ne];Ve||(Ve=new su,h[Ne]=Ve);const Ue=f.getCameraImage(Ne);Ve.sourceTexture=Ue}}}}for(let ve=0;ve<w.length;ve++){const ge=y[ve],ie=w[ve];ge!==null&&ie!==void 0&&ie.update(ge,le,c||a)}Y&&Y(j,le),le.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:le}),g=null}const pe=new uu;pe.setAnimationLoop(re),this.setAnimationLoop=function(j){Y=j},this.dispose=function(){}}}const Lx=new ut,yu=new He;yu.set(-1,0,0,0,1,0,0,0,1);function Px(n,e){function t(x,h){x.matrixAutoUpdate===!0&&x.updateMatrix(),h.value.copy(x.matrix)}function i(x,h){h.color.getRGB(x.fogColor.value,ru(n)),h.isFog?(x.fogNear.value=h.near,x.fogFar.value=h.far):h.isFogExp2&&(x.fogDensity.value=h.density)}function s(x,h,_,b,S){h.isNodeMaterial?h.uniformsNeedUpdate=!1:h.isMeshBasicMaterial?r(x,h):h.isMeshLambertMaterial?(r(x,h),h.envMap&&(x.envMapIntensity.value=h.envMapIntensity)):h.isMeshToonMaterial?(r(x,h),f(x,h)):h.isMeshPhongMaterial?(r(x,h),d(x,h),h.envMap&&(x.envMapIntensity.value=h.envMapIntensity)):h.isMeshStandardMaterial?(r(x,h),u(x,h),h.isMeshPhysicalMaterial&&p(x,h,S)):h.isMeshMatcapMaterial?(r(x,h),g(x,h)):h.isMeshDepthMaterial?r(x,h):h.isMeshDistanceMaterial?(r(x,h),v(x,h)):h.isMeshNormalMaterial?r(x,h):h.isLineBasicMaterial?(a(x,h),h.isLineDashedMaterial&&o(x,h)):h.isPointsMaterial?l(x,h,_,b):h.isSpriteMaterial?c(x,h):h.isShadowMaterial?(x.color.value.copy(h.color),x.opacity.value=h.opacity):h.isShaderMaterial&&(h.uniformsNeedUpdate=!1)}function r(x,h){x.opacity.value=h.opacity,h.color&&x.diffuse.value.copy(h.color),h.emissive&&x.emissive.value.copy(h.emissive).multiplyScalar(h.emissiveIntensity),h.map&&(x.map.value=h.map,t(h.map,x.mapTransform)),h.alphaMap&&(x.alphaMap.value=h.alphaMap,t(h.alphaMap,x.alphaMapTransform)),h.bumpMap&&(x.bumpMap.value=h.bumpMap,t(h.bumpMap,x.bumpMapTransform),x.bumpScale.value=h.bumpScale,h.side===Zt&&(x.bumpScale.value*=-1)),h.normalMap&&(x.normalMap.value=h.normalMap,t(h.normalMap,x.normalMapTransform),x.normalScale.value.copy(h.normalScale),h.side===Zt&&x.normalScale.value.negate()),h.displacementMap&&(x.displacementMap.value=h.displacementMap,t(h.displacementMap,x.displacementMapTransform),x.displacementScale.value=h.displacementScale,x.displacementBias.value=h.displacementBias),h.emissiveMap&&(x.emissiveMap.value=h.emissiveMap,t(h.emissiveMap,x.emissiveMapTransform)),h.specularMap&&(x.specularMap.value=h.specularMap,t(h.specularMap,x.specularMapTransform)),h.alphaTest>0&&(x.alphaTest.value=h.alphaTest);const _=e.get(h),b=_.envMap,S=_.envMapRotation;b&&(x.envMap.value=b,x.envMapRotation.value.setFromMatrix4(Lx.makeRotationFromEuler(S)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&x.envMapRotation.value.premultiply(yu),x.reflectivity.value=h.reflectivity,x.ior.value=h.ior,x.refractionRatio.value=h.refractionRatio),h.lightMap&&(x.lightMap.value=h.lightMap,x.lightMapIntensity.value=h.lightMapIntensity,t(h.lightMap,x.lightMapTransform)),h.aoMap&&(x.aoMap.value=h.aoMap,x.aoMapIntensity.value=h.aoMapIntensity,t(h.aoMap,x.aoMapTransform))}function a(x,h){x.diffuse.value.copy(h.color),x.opacity.value=h.opacity,h.map&&(x.map.value=h.map,t(h.map,x.mapTransform))}function o(x,h){x.dashSize.value=h.dashSize,x.totalSize.value=h.dashSize+h.gapSize,x.scale.value=h.scale}function l(x,h,_,b){x.diffuse.value.copy(h.color),x.opacity.value=h.opacity,x.size.value=h.size*_,x.scale.value=b*.5,h.map&&(x.map.value=h.map,t(h.map,x.uvTransform)),h.alphaMap&&(x.alphaMap.value=h.alphaMap,t(h.alphaMap,x.alphaMapTransform)),h.alphaTest>0&&(x.alphaTest.value=h.alphaTest)}function c(x,h){x.diffuse.value.copy(h.color),x.opacity.value=h.opacity,x.rotation.value=h.rotation,h.map&&(x.map.value=h.map,t(h.map,x.mapTransform)),h.alphaMap&&(x.alphaMap.value=h.alphaMap,t(h.alphaMap,x.alphaMapTransform)),h.alphaTest>0&&(x.alphaTest.value=h.alphaTest)}function d(x,h){x.specular.value.copy(h.specular),x.shininess.value=Math.max(h.shininess,1e-4)}function f(x,h){h.gradientMap&&(x.gradientMap.value=h.gradientMap)}function u(x,h){x.metalness.value=h.metalness,h.metalnessMap&&(x.metalnessMap.value=h.metalnessMap,t(h.metalnessMap,x.metalnessMapTransform)),x.roughness.value=h.roughness,h.roughnessMap&&(x.roughnessMap.value=h.roughnessMap,t(h.roughnessMap,x.roughnessMapTransform)),h.envMap&&(x.envMapIntensity.value=h.envMapIntensity)}function p(x,h,_){x.ior.value=h.ior,h.diffuseRoughness>0&&(x.diffuseRoughness.value=h.diffuseRoughness,h.diffuseRoughnessMap&&(x.diffuseRoughnessMap.value=h.diffuseRoughnessMap,t(h.diffuseRoughnessMap,x.diffuseRoughnessMapTransform))),h.sheen>0&&(x.sheenColor.value.copy(h.sheenColor).multiplyScalar(h.sheen),x.sheenRoughness.value=h.sheenRoughness,h.sheenColorMap&&(x.sheenColorMap.value=h.sheenColorMap,t(h.sheenColorMap,x.sheenColorMapTransform)),h.sheenRoughnessMap&&(x.sheenRoughnessMap.value=h.sheenRoughnessMap,t(h.sheenRoughnessMap,x.sheenRoughnessMapTransform))),h.clearcoat>0&&(x.clearcoat.value=h.clearcoat,x.clearcoatRoughness.value=h.clearcoatRoughness,h.clearcoatMap&&(x.clearcoatMap.value=h.clearcoatMap,t(h.clearcoatMap,x.clearcoatMapTransform)),h.clearcoatRoughnessMap&&(x.clearcoatRoughnessMap.value=h.clearcoatRoughnessMap,t(h.clearcoatRoughnessMap,x.clearcoatRoughnessMapTransform)),h.clearcoatNormalMap&&(x.clearcoatNormalMap.value=h.clearcoatNormalMap,t(h.clearcoatNormalMap,x.clearcoatNormalMapTransform),x.clearcoatNormalScale.value.copy(h.clearcoatNormalScale),h.side===Zt&&x.clearcoatNormalScale.value.negate())),h.dispersion>0&&(x.dispersion.value=h.dispersion),h.retroreflectivity>0&&(x.retroreflectivity.value=h.retroreflectivity),h.iridescence>0&&(x.iridescence.value=h.iridescence,x.iridescenceIOR.value=h.iridescenceIOR,x.iridescenceThicknessMinimum.value=h.iridescenceThicknessMinimum,x.iridescenceThicknessMaximum.value=h.iridescenceThicknessMaximum,h.iridescenceMap&&(x.iridescenceMap.value=h.iridescenceMap,t(h.iridescenceMap,x.iridescenceMapTransform)),h.iridescenceThicknessMap&&(x.iridescenceThicknessMap.value=h.iridescenceThicknessMap,t(h.iridescenceThicknessMap,x.iridescenceThicknessMapTransform))),h.transmission>0&&(x.transmission.value=h.transmission,x.transmissionSamplerMap.value=_.texture,x.transmissionSamplerSize.value.set(_.width,_.height),h.transmissionMap&&(x.transmissionMap.value=h.transmissionMap,t(h.transmissionMap,x.transmissionMapTransform)),x.thickness.value=h.thickness,h.thicknessMap&&(x.thicknessMap.value=h.thicknessMap,t(h.thicknessMap,x.thicknessMapTransform)),x.attenuationDistance.value=h.attenuationDistance,x.attenuationColor.value.copy(h.attenuationColor)),h.anisotropy>0&&(x.anisotropyVector.value.set(h.anisotropy*Math.cos(h.anisotropyRotation),h.anisotropy*Math.sin(h.anisotropyRotation)),h.anisotropyMap&&(x.anisotropyMap.value=h.anisotropyMap,t(h.anisotropyMap,x.anisotropyMapTransform))),x.specularIntensity.value=h.specularIntensity,x.specularColor.value.copy(h.specularColor),h.specularColorMap&&(x.specularColorMap.value=h.specularColorMap,t(h.specularColorMap,x.specularColorMapTransform)),h.specularIntensityMap&&(x.specularIntensityMap.value=h.specularIntensityMap,t(h.specularIntensityMap,x.specularIntensityMapTransform))}function g(x,h){h.matcap&&(x.matcap.value=h.matcap)}function v(x,h){const _=e.get(h).light;x.referencePosition.value.setFromMatrixPosition(_.matrixWorld),x.nearDistance.value=_.shadow.camera.near,x.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function Dx(n,e,t,i){let s={},r={};function a(_,b){const S=b.program;i.uniformBlockBinding(_,S,s[_.id])}function o(_,b){let S=s[_.id];S===void 0&&(g(_),S=l(_),s[_.id]=S,_.addEventListener("dispose",x));const w=b.program;i.updateUBOMapping(_,w);const y=e.render.frame;r[_.id]!==y&&(c(_),r[_.id]=y)}function l(_){const b=n.createBuffer(),S=_.__size,w=_.usage;return n.bindBuffer(n.UNIFORM_BUFFER,b),n.bufferData(n.UNIFORM_BUFFER,S,w),n.bindBuffer(n.UNIFORM_BUFFER,null),b}function c(_){const b=s[_.id],S=_.uniforms,w=_.__cache;n.bindBuffer(n.UNIFORM_BUFFER,b);for(let y=0,m=S.length;y<m;y++){const M=S[y];if(Array.isArray(M))for(let R=0,A=M.length;R<A;R++)d(M[R],y,R,w);else d(M,y,0,w)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function d(_,b,S,w){if(u(_,b,S,w)===!0){const y=_.__offset,m=_.value;if(Array.isArray(m)){let M=0;for(let R=0;R<m.length;R++){const A=m[R],L=v(A,!0);f(A,_.__data,M),M+=L.storage/Float32Array.BYTES_PER_ELEMENT}}else f(m,_.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,y,_.__data)}}function f(_,b,S){typeof _=="number"||typeof _=="boolean"?b[S]=_:_.isMatrix3?(b[S]=_.elements[0],b[S+1]=_.elements[1],b[S+2]=_.elements[2],b[S+3]=0,b[S+4]=_.elements[3],b[S+5]=_.elements[4],b[S+6]=_.elements[5],b[S+7]=0,b[S+8]=_.elements[6],b[S+9]=_.elements[7],b[S+10]=_.elements[8],b[S+11]=0):ArrayBuffer.isView(_)?b.set(_.subarray(0,b.length-S),S):_.toArray(b,S)}function u(_,b,S,w){const y=_.value,m=b+"_"+S;if(Array.isArray(y)){w[m]===void 0&&(w[m]=[]);const M=w[m];let R=!1;for(let A=0;A<y.length;A++)p(y[A],M,A)===!0&&(R=!0);return R}return p(y,w,m)}function p(_,b,S){if(b[S]===void 0)return typeof _=="number"||typeof _=="boolean"?b[S]=_:ArrayBuffer.isView(_)?b[S]=_.slice():b[S]=_.clone(),!0;{const w=b[S];if(typeof _=="number"||typeof _=="boolean"){if(w!==_)return b[S]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(w.equals(_)===!1)return w.copy(_),!0}}return!1}function g(_){const b=_.uniforms;let S=0;const w=16;for(let m=0,M=b.length;m<M;m++){const R=Array.isArray(b[m])?b[m]:[b[m]];for(let A=0,L=R.length;A<L;A++){const P=R[A],I=Array.isArray(P.value)?P.value:[P.value],D=Array.isArray(b[m])||Array.isArray(P.value);let k=S;for(let O=0,H=I.length;O<H;O++){const U=I[O],B=v(U,D),Y=S%w,re=Y%B.boundary,pe=Y+re;S+=re,pe!==0&&w-pe<B.storage&&(S+=w-pe),O===0&&(k=S),S+=B.storage}const X=P.type==="int"?Int32Array:P.type==="uint"?Uint32Array:Float32Array;P.__data=new X((S-k)/Float32Array.BYTES_PER_ELEMENT),P.__offset=k}}const y=S%w;return y>0&&(S+=w-y),_.__size=S,_.__cache={},this}function v(_,b){const S={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(S.boundary=4,S.storage=4):_.isVector2?(S.boundary=8,S.storage=8):_.isVector3||_.isColor?(S.boundary=16,S.storage=12):_.isVector4?(S.boundary=16,S.storage=16):_.isMatrix3?(S.boundary=16,S.storage=48):_.isMatrix4?(S.boundary=16,S.storage=64):_.isTexture?Be("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(_)?(S.boundary=16,S.storage=_.byteLength):Be("WebGLRenderer: Unsupported uniform value type.",_),b===!0&&(S.boundary=16,S.storage=Math.ceil(S.storage/16)*16),S}function x(_){const b=_.target;b.removeEventListener("dispose",x),n.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function h(){for(const _ in s)n.deleteBuffer(s[_]);s={},r={}}return{bind:a,update:o,dispose:h}}const Nx=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let vn=null;function Ix(){return vn===null&&(vn=new eu(Nx,16,16,xi,Tn),vn.name="DFG_LUT",vn.minFilter=Yt,vn.magFilter=Yt,vn.wrapS=zn,vn.wrapT=zn,vn.generateMipmaps=!1,vn.needsUpdate=!0),vn}class Ux{constructor(e={}){const{canvas:t=Jh(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:u=!1,outputBufferType:p=en}=e;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=a;const v=p,x=new Set([Wo,Vo,Ho]),h=new Set([en,wn,Ms,qi,Bo,ko]),_=new Uint32Array(4),b=new Int32Array(4),S={textures:[],min:[],max:[],resolution:[]};let w=null,y=null;const m=[],M=[];let R=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=kn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const A=this;let L=!1,P=null,I=null,D=null,k=null;this._outputColorSpace=rn;let X=0,O=0,H=null,U=-1,B=null;const Y=new Mt,re=new Mt;let pe=null;const j=new Fe(0);let le=0,ve=t.width,ge=t.height,ie=1,be=null,$e=null;const Se=new Mt(0,0,ve,ge),Ne=new Mt(0,0,ve,ge);let Ve=!1;const Ue=new Es,rt=new qo;let Qe=!1,_t=!1;const at=new ut,gt=new G,ht=new Mt,xt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let qe=!1;function yt(){return H===null?ie:1}let z=i;function Nt(T,F){return t.getContext(T,F)}let lt,Ye,de,ft,Te,Ie,C,E,W,V,K,ae,ue,ee,te,he,N,ne,J,me,ce,fe,Ce;try{const T={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:f};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Oo}`),t.addEventListener("webglcontextlost",Pe,!1),t.addEventListener("webglcontextrestored",Q,!1),t.addEventListener("webglcontextcreationerror",se,!1),z===null){const F="webgl2";if(z=Nt(F,T),z===null)throw Nt(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ze()}catch(T){throw t.removeEventListener("webglcontextlost",Pe,!1),t.removeEventListener("webglcontextrestored",Q,!1),t.removeEventListener("webglcontextcreationerror",se,!1),st("WebGLRenderer: "+T.message),T}function ze(){lt=new zg(z),lt.init(),ce=new wx(z,lt),Ye=new Ag(z,lt,e,ce),de=new bx(z,lt),Ye.reversedDepthBuffer&&u&&de.buffers.depth.setReversed(!0),I=z.createFramebuffer(),D=z.createFramebuffer(),k=z.createFramebuffer(),ft=new Gg(z),Te=new lx,Ie=new Ex(z,lt,de,Te,Ye,ce,ft),C=new Og(A),E=new Vf(z),fe=new wg(z,E),W=new Bg(z,E,ft,fe),V=new Vg(z,W,E,fe,ft),ne=new Hg(z,Ye,Ie),te=new Rg(Te),K=new cx(A,C,lt,Ye,fe,te),ae=new Px(A,Te),ue=new ux,ee=new xx(lt),N=new Eg(A,C,de,V,g,l),he=new Mx(A,V,Ye),Ce=new Dx(z,ft,Ye,de),J=new Tg(z,lt,ft),me=new kg(z,lt,ft),ft.programs=K.programs,A.capabilities=Ye,A.extensions=lt,A.properties=Te,A.renderLists=ue,A.shadowMap=he,A.state=de,A.info=ft}v!==en&&(R=new Xg(v,t.width,t.height,o,s,r));const oe=new Cx(A,z);this.xr=oe,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){const T=lt.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){const T=lt.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return ie},this.setPixelRatio=function(T){T!==void 0&&(ie=T,this.setSize(ve,ge,!1))},this.getSize=function(T){return T.set(ve,ge)},this.setSize=function(T,F,Z=!0){if(oe.isPresenting){Be("WebGLRenderer: Can't change size while VR device is presenting.");return}ve=T,ge=F,t.width=Math.floor(T*ie),t.height=Math.floor(F*ie),Z===!0&&(t.style.width=T+"px",t.style.height=F+"px"),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,T,F)},this.getDrawingBufferSize=function(T){return T.set(ve*ie,ge*ie).floor()},this.setDrawingBufferSize=function(T,F,Z){ve=T,ge=F,ie=Z,t.width=Math.floor(T*Z),t.height=Math.floor(F*Z),this.setViewport(0,0,T,F)},this.setEffects=function(T){if(v===en){st("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let F=0;F<T.length;F++)if(T[F].isOutputPass===!0){Be("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(Y)},this.getViewport=function(T){return T.copy(Se)},this.setViewport=function(T,F,Z,$){T.isVector4?Se.set(T.x,T.y,T.z,T.w):Se.set(T,F,Z,$),de.viewport(Y.copy(Se).multiplyScalar(yt()).round())},this.getScissor=function(T){return T.copy(Ne)},this.setScissor=function(T,F,Z,$){T.isVector4?Ne.set(T.x,T.y,T.z,T.w):Ne.set(T,F,Z,$),de.scissor(re.copy(Ne).multiplyScalar(yt()).round())},this.getScissorTest=function(){return Ve},this.setScissorTest=function(T){de.setScissorTest(Ve=T)},this.setOpaqueSort=function(T){be=T},this.setTransparentSort=function(T){$e=T},this.getClearColor=function(T){return T.copy(N.getClearColor())},this.setClearColor=function(){N.setClearColor(...arguments)},this.getClearAlpha=function(){return N.getClearAlpha()},this.setClearAlpha=function(){N.setClearAlpha(...arguments)},this.clear=function(T=!0,F=!0,Z=!0){let $=0;if(T){let q=!1;if(H!==null){const _e=H.texture.format;q=x.has(_e)}if(q){const _e=H.texture.type,we=h.has(_e),xe=N.getClearColor(),Me=N.getClearAlpha(),Le=xe.r,Ge=xe.g,Ke=xe.b;we?(_[0]=Le,_[1]=Ge,_[2]=Ke,_[3]=Me,z.clearBufferuiv(z.COLOR,0,_)):(b[0]=Le,b[1]=Ge,b[2]=Ke,b[3]=Me,z.clearBufferiv(z.COLOR,0,b))}else $|=z.COLOR_BUFFER_BIT}F&&($|=z.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Z&&($|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),$!==0&&z.clear($)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),P=T},this.dispose=function(){t.removeEventListener("webglcontextlost",Pe,!1),t.removeEventListener("webglcontextrestored",Q,!1),t.removeEventListener("webglcontextcreationerror",se,!1),N.dispose(),ue.dispose(),ee.dispose(),Ie.dispose(),Te.dispose(),C.dispose(),V.dispose(),W.dispose(),fe.dispose(),Ce.dispose(),K.dispose(),oe.dispose(),oe.removeEventListener("sessionstart",xn),oe.removeEventListener("sessionend",hc),si.stop()};function Pe(T){T.preventDefault(),Ac("WebGLRenderer: Context Lost."),L=!0}function Q(){Ac("WebGLRenderer: Context Restored."),L=!1;const T=ft.autoReset,F=he.enabled,Z=he.autoUpdate,$=he.needsUpdate,q=he.type;ze(),ft.autoReset=T,he.enabled=F,he.autoUpdate=Z,he.needsUpdate=$,he.type=q}function se(T){st("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function Oe(T){const F=T.target;F.removeEventListener("dispose",Oe),je(F)}function je(T){We(T),Te.remove(T)}function We(T){const F=Te.get(T).programs;F!==void 0&&(F.forEach(function(Z){K.releaseProgram(Z)}),T.isShaderMaterial&&K.releaseShaderCache(T))}this.renderBufferDirect=function(T,F,Z,$,q,_e){F===null&&(F=xt);const we=q.isMesh&&q.matrixWorld.determinantAffine()<0,xe=oh(T,F,Z,$,q);de.setMaterial($,we);let Me=Z.index,Le=1;if($.wireframe===!0){if(Me=W.getWireframeAttribute(Z),Me===void 0)return;Le=2}const Ge=Z.drawRange,Ke=Z.attributes.position;let Ae=Ge.start*Le,Ze=(Ge.start+Ge.count)*Le;_e!==null&&(Ae=Math.max(Ae,_e.start*Le),Ze=Math.min(Ze,(_e.start+_e.count)*Le)),Me!==null?(Ae=Math.max(Ae,0),Ze=Math.min(Ze,Me.count)):Ke!=null&&(Ae=Math.max(Ae,0),Ze=Math.min(Ze,Ke.count));const Et=Ze-Ae;if(Et<0||Et===1/0)return;fe.setup(q,$,xe,Z,Me);let mt,pt=J;if(Me!==null&&(mt=E.get(Me),pt=me,pt.setIndex(mt)),q.isMesh)$.wireframe===!0?(de.setLineWidth($.wireframeLinewidth*yt()),pt.setMode(z.LINES)):pt.setMode(z.TRIANGLES);else if(q.isLine){let Ot=$.linewidth;Ot===void 0&&(Ot=1),de.setLineWidth(Ot*yt()),q.isLineSegments?pt.setMode(z.LINES):q.isLineLoop?pt.setMode(z.LINE_LOOP):pt.setMode(z.LINE_STRIP)}else q.isPoints?pt.setMode(z.POINTS):q.isSprite&&pt.setMode(z.TRIANGLES);if(q.isBatchedMesh)if(lt.get("WEBGL_multi_draw"))pt.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{const Ot=q._multiDrawStarts,Re=q._multiDrawCounts,Gt=q._multiDrawCount,it=Me?E.get(Me).bytesPerElement:1,ri=Te.get($).currentProgram.getUniforms();for(let zt=0;zt<Gt;zt++)ri.setValue(z,"_gl_DrawID",zt),pt.render(Ot[zt]/it,Re[zt])}else if(q.isInstancedMesh)pt.renderInstances(Ae,Et,q.count);else if(Z.isInstancedBufferGeometry){const Ot=Z._maxInstanceCount!==void 0?Z._maxInstanceCount:1/0,Re=Math.min(Z.instanceCount,Ot);pt.renderInstances(Ae,Et,Re)}else pt.render(Ae,Et)};function Wt(T,F,Z,$){P!==null&&T.isNodeMaterial&&P.setObject($,T),Qe===!0&&te.setState(T,Z,!1),T.transparent===!0&&T.side===On&&T.forceSinglePass===!1?(T.side=Zt,T.needsUpdate=!0,ts(T,F,$),T.side=gi,T.needsUpdate=!0,ts(T,F,$),T.side=On):ts(T,F,$)}this.compile=function(T,F,Z=null){Z===null&&(Z=T),P!==null&&P.renderStart(T,F,Z),y=ee.get(Z),y.init(F),M.push(y),Z.traverseVisible(function(q){q.isLight&&q.layers.test(F.layers)&&(y.pushLight(q),q.castShadow&&y.pushShadow(q))}),T!==Z&&T.traverseVisible(function(q){q.isLight&&q.layers.test(F.layers)&&(y.pushLight(q),q.castShadow&&y.pushShadow(q))}),y.setupLights(),P!==null&&P.updateLights(y.state.lightsArray),_t=this.localClippingEnabled,Qe=te.init(this.clippingPlanes,_t),Qe===!0&&te.setGlobalState(this.clippingPlanes,F),P!==null&&he.render(y.state.shadowsArray,Z,F);const $=new Set;return T.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;const _e=q.material;if(_e)if(Array.isArray(_e))for(let we=0;we<_e.length;we++){const xe=_e[we];Wt(xe,Z,F,q),$.add(xe)}else Wt(_e,Z,F,q),$.add(_e)}),y=M.pop(),P!==null&&P.renderEnd(),$},this.compileAsync=function(T,F,Z=null){const $=this.compile(T,F,Z);return new Promise(q=>{function _e(){if($.forEach(function(we){const Me=Te.get(we).currentProgram;(Me===void 0||Me.isReady())&&$.delete(we)}),$.size===0){q(T);return}setTimeout(_e,10)}lt.get("KHR_parallel_shader_compile")!==null?_e():setTimeout(_e,10)})};let bt=null;function bi(T){bt&&bt(T)}function xn(){si.stop()}function hc(){si.start()}const si=new uu;si.setAnimationLoop(bi),typeof self<"u"&&si.setContext(self),this.setAnimationLoop=function(T){bt=T,oe.setAnimationLoop(T),T===null?si.stop():si.start()},oe.addEventListener("sessionstart",xn),oe.addEventListener("sessionend",hc),this.render=function(T,F){if(F!==void 0&&F.isCamera!==!0){st("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;P!==null&&P.renderStart(T,F);const Z=oe.enabled===!0&&oe.isPresenting===!0,$=R!==null&&(H===null||Z)&&R.begin(A,H);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),oe.enabled===!0&&oe.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(oe.cameraAutoUpdate===!0&&oe.updateCamera(F),F=oe.getCamera()),T.isScene===!0&&T.onBeforeRender(A,T,F,H),y=ee.get(T,M.length),y.init(F),y.state.textureUnits=Ie.getTextureUnits(),M.push(y),at.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera?rt.setFromArrayCamera(F):Ue.setFromProjectionMatrix(at,mn,F.reversedDepth),_t=this.localClippingEnabled,Qe=te.init(this.clippingPlanes,_t),w=ue.get(T,m.length),w.init(),m.push(w),this.info.render.frame++,oe.enabled===!0&&oe.isPresenting===!0){const we=A.xr.getDepthSensingMesh();we!==null&&Hr(we,F,-1/0,A.sortObjects)}Hr(T,F,0,A.sortObjects),w.finish(),P!==null&&P.updateLights(y.state.lightsArray),A.sortObjects===!0&&w.sort(be,$e),qe=oe.enabled===!1||oe.isPresenting===!1||oe.hasDepthSensing()===!1,qe&&N.addToRenderList(w,T),this.info.autoReset===!0&&this.info.reset(),Qe===!0&&te.beginShadows();const q=y.state.shadowsArray;if(he.render(q,T,F),Qe===!0&&te.endShadows(),($&&R.hasRenderPass())===!1){const we=w.opaque,xe=w.transmissive;if(y.setupLights(),F.isArrayCamera){const Me=F.cameras;if(xe.length>0)for(let Le=0,Ge=Me.length;Le<Ge;Le++){const Ke=Me[Le];pc(we,xe,T,Ke)}qe&&N.render(T);for(let Le=0,Ge=Me.length;Le<Ge;Le++){const Ke=Me[Le];fc(w,T,Ke,Ke.viewport)}}else xe.length>0&&pc(we,xe,T,F),qe&&N.render(T),fc(w,T,F)}H!==null&&O===0&&(Ie.updateMultisampleRenderTarget(H),Ie.updateRenderTargetMipmap(H)),$&&R.end(A),T.isScene===!0&&T.onAfterRender(A,T,F),fe.resetDefaultState(),U=-1,B=null,M.pop(),M.length>0?(y=M[M.length-1],Ie.setTextureUnits(y.state.textureUnits),Qe===!0&&te.setGlobalState(A.clippingPlanes,y.state.camera)):y=null,m.pop(),m.length>0?w=m[m.length-1]:w=null,P!==null&&P.renderEnd()};function Hr(T,F,Z,$){if(T.visible===!1)return;if(T.layers.test(F.layers)){if(T.isGroup)Z=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(F);else if(T.isLight)y.pushLight(T),T.castShadow&&y.pushShadow(T);else if(T.isSprite){const we=F.isArrayCamera?rt:Ue;if(!T.frustumCulled||T.intersectsFrustum(we)){$&&ht.setFromMatrixPosition(T.matrixWorld).applyMatrix4(at);const xe=V.update(T),Me=T.material;Me.visible&&w.push(T,xe,Me,Z,ht.z,null,F)}}else if(T.isMesh||T.isLine||T.isPoints){const we=F.isArrayCamera?rt:Ue;if(!T.frustumCulled||T.intersectsFrustum(we)){const xe=V.update(T),Me=T.material;if($&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),ht.copy(T.boundingSphere.center)):(xe.boundingSphere===null&&xe.computeBoundingSphere(),ht.copy(xe.boundingSphere.center)),ht.applyMatrix4(T.matrixWorld).applyMatrix4(at)),Array.isArray(Me)){const Le=xe.groups;for(let Ge=0,Ke=Le.length;Ge<Ke;Ge++){const Ae=Le[Ge],Ze=Me[Ae.materialIndex];Ze&&Ze.visible&&w.push(T,xe,Ze,Z,ht.z,Ae,F)}}else Me.visible&&w.push(T,xe,Me,Z,ht.z,null,F)}}}const _e=T.children;for(let we=0,xe=_e.length;we<xe;we++)Hr(_e[we],F,Z,$)}function fc(T,F,Z,$){const{opaque:q,transmissive:_e,transparent:we}=T;y.setupLightsView(Z),Qe===!0&&te.setGlobalState(A.clippingPlanes,Z),$&&de.viewport(Y.copy($)),q.length>0&&Ns(q,F,Z),_e.length>0&&Ns(_e,F,Z),we.length>0&&Ns(we,F,Z),de.buffers.depth.setTest(!0),de.buffers.depth.setMask(!0),de.buffers.color.setMask(!0),de.setPolygonOffset(!1)}function pc(T,F,Z,$){if((Z.isScene===!0?Z.overrideMaterial:null)!==null)return;if(y.state.transmissionRenderTarget[$.id]===void 0){const Ae=lt.has("EXT_color_buffer_half_float")||lt.has("EXT_color_buffer_float");y.state.transmissionRenderTarget[$.id]=new En(1,1,{generateMipmaps:!0,type:Ae?Tn:en,minFilter:Zn,samples:Math.max(4,Ye.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:et.workingColorSpace})}const _e=y.state.transmissionRenderTarget[$.id],we=$.viewport||Y;_e.setSize(we.z*A.transmissionResolutionScale,we.w*A.transmissionResolutionScale);const xe=A.getRenderTarget(),Me=A.getActiveCubeFace(),Le=A.getActiveMipmapLevel();A.setRenderTarget(_e),A.getClearColor(j),le=A.getClearAlpha(),le<1&&A.setClearColor(16777215,.5),A.clear(),qe&&N.render(Z);const Ge=A.toneMapping;A.toneMapping=kn;const Ke=$.viewport;if($.viewport!==void 0&&($.viewport=void 0),y.setupLightsView($),Qe===!0&&te.setGlobalState(A.clippingPlanes,$),Ns(T,Z,$),Ie.updateMultisampleRenderTarget(_e),Ie.updateRenderTargetMipmap(_e),lt.has("WEBGL_multisampled_render_to_texture")===!1){let Ae=!1;for(let Ze=0,Et=F.length;Ze<Et;Ze++){const mt=F[Ze],{object:pt,geometry:Ot,material:Re,group:Gt}=mt;if(Re.side===On&&pt.layers.test($.layers)){const it=Re.side;Re.side=Zt,Re.needsUpdate=!0,mc(pt,Z,$,Ot,Re,Gt),Re.side=it,Re.needsUpdate=!0,Ae=!0}}Ae===!0&&(Ie.updateMultisampleRenderTarget(_e),Ie.updateRenderTargetMipmap(_e))}A.setRenderTarget(xe,Me,Le),A.setClearColor(j,le),Ke!==void 0&&($.viewport=Ke),A.toneMapping=Ge}function Ns(T,F,Z){const $=F.isScene===!0?F.overrideMaterial:null;for(let q=0,_e=T.length;q<_e;q++){const we=T[q],{object:xe,geometry:Me,group:Le}=we;let Ge=we.material;Ge.allowOverride===!0&&$!==null&&(Ge=$),xe.layers.test(Z.layers)&&mc(xe,F,Z,Me,Ge,Le)}}function mc(T,F,Z,$,q,_e){P!==null&&q.isNodeMaterial&&P.setObject(T,q),T.onBeforeRender(A,F,Z,$,q,_e),T.modelViewMatrix.multiplyMatrices(Z.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),q.onBeforeRender(A,F,Z,$,T,_e),q.transparent===!0&&q.side===On&&q.forceSinglePass===!1?(q.side=Zt,q.needsUpdate=!0,A.renderBufferDirect(Z,F,$,q,T,_e),q.side=gi,q.needsUpdate=!0,A.renderBufferDirect(Z,F,$,q,T,_e),q.side=On):A.renderBufferDirect(Z,F,$,q,T,_e),T.onAfterRender(A,F,Z,$,q,_e)}function gc(T){let F=0;for(const Z of T)Z.texture!==null&&F++;return F}function ts(T,F,Z){F.isScene!==!0&&(F=xt);const $=Te.get(T),q=y.state.lights,_e=y.state.shadowsArray,we=q.state.version,xe=K.getParameters(T,q.state,_e,F,Z,y.state.lightProbeGridArray),Me=K.getProgramCacheKey(xe);let Le=$.programs;$.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?F.environment:null,$.fog=F.fog;const Ge=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;$.envMap=C.get(T.envMap||$.environment,Ge),$.envMapRotation=$.environment!==null&&T.envMap===null?F.environmentRotation:T.envMapRotation,Le===void 0&&(T.addEventListener("dispose",Oe),Le=new Map,$.programs=Le,$.programVariants=new Map);let Ke=Le.get(Me);if(Ke!==void 0){if($.currentProgram===Ke&&$.lightsStateVersion===we)return _c(T,xe),Ke}else xe.uniforms=K.getUniforms(T),P!==null&&T.isNodeMaterial&&P.build(T,Z,xe),T.onBeforeCompile(xe,A),Ke=K.acquireProgram(xe,Me),Le.set(Me,Ke),$.uniforms=xe.uniforms;const Ae=$.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Ae.clippingPlanes=te.uniform),_c(T,xe),$.needsLights=lh(T),$.lightsStateVersion=we,$.needsLights&&(Ae.ambientLightColor.value=q.state.ambient,Ae.lightProbe.value=q.state.probe,Ae.sunLights.value=q.state.sun,Ae.sunLightShadows.value=q.state.sunShadow,Ae.directionalLights.value=q.state.directional,Ae.directionalLightShadows.value=q.state.directionalShadow,Ae.spotLights.value=q.state.spot,Ae.spotLightShadows.value=q.state.spotShadow,Ae.rectAreaLights.value=q.state.rectArea,Ae.ltc_1.value=q.state.rectAreaLTC1,Ae.ltc_2.value=q.state.rectAreaLTC2,Ae.pointLights.value=q.state.point,Ae.pointLightShadows.value=q.state.pointShadow,Ae.hemisphereLights.value=q.state.hemi,Ae.sunShadowMatrix.value=q.state.sunShadowMatrix,Ae.sunShadowCascade.value=q.state.sunShadowCascade,Ae.directionalShadowMatrix.value=q.state.directionalShadowMatrix,Ae.spotLightMatrix.value=q.state.spotLightMatrix,Ae.spotLightMap.value=q.state.spotLightMap,Ae.pointShadowMatrix.value=q.state.pointShadowMatrix),$.numLightProbeGrids=gc(y.state.lightProbeGridArray),$.currentProgram=Ke,$.uniformsList=null,Ke}function ah(T,F,Z,$,q){const _e=Te.get(T),we=_e.currentProgram.id+","+$+","+q;let xe=_e.programVariants.get(we);return xe===void 0?(xe=ts(T,F,Z),_e.programVariants.set(we,xe)):(_e.currentProgram=xe,_e.uniformsList=null,_e.outputColorSpace=$,_e.toneMapping=q),xe}function xc(T){if(T.uniformsList===null){const F=T.currentProgram.getUniforms();T.uniformsList=yr.seqWithValue(F.seq,T.uniforms)}return T.uniformsList}function _c(T,F){const Z=Te.get(T);Z.outputColorSpace=F.outputColorSpace,Z.batching=F.batching,Z.batchingColor=F.batchingColor,Z.instancing=F.instancing,Z.instancingColor=F.instancingColor,Z.instancingMorph=F.instancingMorph,Z.skinning=F.skinning,Z.morphTargets=F.morphTargets,Z.morphNormals=F.morphNormals,Z.morphColors=F.morphColors,Z.morphTargetsCount=F.morphTargetsCount,Z.numClippingPlanes=F.numClippingPlanes,Z.numIntersection=F.numClipIntersection,Z.vertexAlphas=F.vertexAlphas,Z.vertexTangents=F.vertexTangents,Z.toneMapping=F.toneMapping}function oh(T,F,Z,$,q){F.isScene!==!0&&(F=xt),Ie.resetTextureUnits();const _e=F.fog,we=$.isMeshStandardMaterial||$.isMeshLambertMaterial||$.isMeshPhongMaterial?F.environment:null,xe=H===null?A.outputColorSpace:H.isXRRenderTarget===!0?H.texture.colorSpace:et.workingColorSpace,Me=$.isMeshStandardMaterial||$.isMeshLambertMaterial&&!$.envMap||$.isMeshPhongMaterial&&!$.envMap,Le=C.get($.envMap||we,Me),Ge=$.vertexColors===!0&&!!Z.attributes.color&&Z.attributes.color.itemSize===4,Ke=!!Z.attributes.tangent&&(!!$.normalMap||$.anisotropy>0),Ae=!!Z.morphAttributes.position,Ze=!!Z.morphAttributes.normal,Et=!!Z.morphAttributes.color;let mt=kn;$.toneMapped&&(H===null||H.isXRRenderTarget===!0)&&(mt=A.toneMapping);const pt=Z.morphAttributes.position||Z.morphAttributes.normal||Z.morphAttributes.color,Ot=pt!==void 0?pt.length:0,Re=Te.get($),Gt=y.state.lights;if(Qe===!0&&(_t===!0||T!==B)){const vt=T===B&&$.id===U;te.setState($,T,vt)}let it=!1,ri=!1;$.version===Re.__version?Re.needsLights&&Re.lightsStateVersion!==Gt.state.version||q.isBatchedMesh&&Re.batching===!1||!q.isBatchedMesh&&Re.batching===!0||q.isBatchedMesh&&Re.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&Re.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&Re.instancing===!1||!q.isInstancedMesh&&Re.instancing===!0||q.isSkinnedMesh&&Re.skinning===!1||!q.isSkinnedMesh&&Re.skinning===!0||q.isInstancedMesh&&Re.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&Re.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&Re.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&Re.instancingMorph===!1&&q.morphTexture!==null||Re.envMap!==Le||$.fog===!0&&Re.fog!==_e||Re.numClippingPlanes!==void 0&&(Re.numClippingPlanes!==te.numPlanes||Re.numIntersection!==te.numIntersection)||Re.vertexAlphas!==Ge||Re.vertexTangents!==Ke||Re.morphTargets!==Ae||Re.morphNormals!==Ze||Re.morphColors!==Et||Re.morphTargetsCount!==Ot||Re.numLightProbeGrids!==gc(y.state.lightProbeGridArray)?it=!0:(Re.outputColorSpace!==xe||Re.toneMapping!==mt)&&(ri=!0):(it=!0,Re.__version=$.version);let zt=Re.currentProgram;(it===!0||ri===!0)&&(zt=ri===!0?ah($,F,q,xe,mt):ts($,F,q),P&&$.isNodeMaterial&&P.onUpdateProgram($,zt,Re));let Is=!1,Hn=!1,ai=!1;const nt=zt.getUniforms(),It=Re.uniforms;if(de.useProgram(zt.program)&&(Is=!0,Hn=!0,ai=!0),$.id!==U&&(U=$.id,Hn=!0),Is||B!==T){de.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),nt.setValue(z,"projectionMatrix",T.projectionMatrix),nt.setValue(z,"viewMatrix",T.matrixWorldInverse);const Lt=nt.map.cameraPosition;Lt!==void 0&&Lt.setValue(z,gt.setFromMatrixPosition(T.matrixWorld)),Ye.logarithmicDepthBuffer&&nt.setValue(z,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),($.isMeshPhongMaterial||$.isMeshToonMaterial||$.isMeshLambertMaterial||$.isMeshBasicMaterial||$.isMeshStandardMaterial||$.isShaderMaterial)&&nt.setValue(z,"isOrthographic",T.isOrthographicCamera===!0),B!==T&&(B=T,Hn=!0,ai=!0)}if(Re.needsLights&&(Gt.state.sunShadowMap.length>0&&nt.setValue(z,"sunShadowMap",Gt.state.sunShadowMap,Ie),Gt.state.directionalShadowMap.length>0&&nt.setValue(z,"directionalShadowMap",Gt.state.directionalShadowMap,Ie),Gt.state.spotShadowMap.length>0&&nt.setValue(z,"spotShadowMap",Gt.state.spotShadowMap,Ie),Gt.state.pointShadowMap.length>0&&nt.setValue(z,"pointShadowMap",Gt.state.pointShadowMap,Ie)),q.isSkinnedMesh){nt.setOptional(z,q,"bindMatrix"),nt.setOptional(z,q,"bindMatrixInverse");const vt=q.skeleton;vt&&(vt.boneTexture===null&&vt.computeBoneTexture(),nt.setValue(z,"boneTexture",vt.boneTexture,Ie))}q.isBatchedMesh&&(nt.setOptional(z,q,"batchingTexture"),nt.setValue(z,"batchingTexture",q._matricesTexture,Ie),nt.setOptional(z,q,"batchingIdTexture"),nt.setValue(z,"batchingIdTexture",q._indirectTexture,Ie),nt.setOptional(z,q,"batchingColorTexture"),q._colorsTexture!==null&&nt.setValue(z,"batchingColorTexture",q._colorsTexture,Ie));const on=Z.morphAttributes;if((on.position!==void 0||on.normal!==void 0||on.color!==void 0)&&ne.update(q,Z,zt),(Hn||Re.receiveShadow!==q.receiveShadow)&&(Re.receiveShadow=q.receiveShadow,nt.setValue(z,"receiveShadow",q.receiveShadow)),($.isMeshStandardMaterial||$.isMeshLambertMaterial||$.isMeshPhongMaterial)&&$.envMap===null&&F.environment!==null&&(It.envMapIntensity.value=F.environmentIntensity),It.dfgLUT!==void 0&&(It.dfgLUT.value=Ix()),Hn){if(nt.setValue(z,"toneMappingExposure",A.toneMappingExposure),Re.needsLights&&ch(It,ai),_e&&$.fog===!0&&ae.refreshFogUniforms(It,_e),ae.refreshMaterialUniforms(It,$,ie,ge,y.state.transmissionRenderTarget[T.id]),Re.needsLights&&Re.numLightProbeGrids>0){const vt=S;let Lt=0;for(const Rn of y.state.lightProbeGridArray)Rn.texture!==null&&(vt.textures[Lt]=Rn.texture,vt.min[Lt]=Rn.boundingBox.min,vt.max[Lt]=Rn.boundingBox.max,vt.resolution[Lt]=Rn.resolution,Lt++);for(const Rn in vt)vt[Rn].length=Lt;It.probesSH.value=vt.textures,It.probesMin.value=vt.min,It.probesMax.value=vt.max,It.probesResolution.value=vt.resolution}yr.upload(z,xc(Re),It,Ie)}if($.isShaderMaterial&&$.uniformsNeedUpdate===!0&&(yr.upload(z,xc(Re),It,Ie),$.uniformsNeedUpdate=!1),$.isSpriteMaterial&&nt.setValue(z,"center",q.center),nt.setValue(z,"modelViewMatrix",q.modelViewMatrix),nt.setValue(z,"normalMatrix",q.normalMatrix),nt.setValue(z,"modelMatrix",q.matrixWorld),$.uniformsGroups!==void 0){const vt=$.uniformsGroups;for(let Lt=0,Rn=vt.length;Lt<Rn;Lt++){const Sc=vt[Lt];Ce.update(Sc,zt),Ce.bind(Sc,zt)}}return zt}function ch(T,F){T.ambientLightColor.needsUpdate=F,T.lightProbe.needsUpdate=F,T.sunLights.needsUpdate=F,T.sunLightShadows.needsUpdate=F,T.directionalLights.needsUpdate=F,T.directionalLightShadows.needsUpdate=F,T.pointLights.needsUpdate=F,T.pointLightShadows.needsUpdate=F,T.spotLights.needsUpdate=F,T.spotLightShadows.needsUpdate=F,T.rectAreaLights.needsUpdate=F,T.hemisphereLights.needsUpdate=F}function lh(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return X},this.getActiveMipmapLevel=function(){return O},this.getRenderTarget=function(){return H},this.setRenderTargetTextures=function(T,F,Z){const $=Te.get(T);$.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,$.__autoAllocateDepthBuffer===!1&&($.__useRenderToTexture=!1),Te.get(T.texture).__webglTexture=F,Te.get(T.depthTexture).__webglTexture=$.__autoAllocateDepthBuffer?void 0:Z,$.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,F){const Z=Te.get(T);Z.__webglFramebuffer=F,Z.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(T,F=0,Z=0){H=T,X=F,O=Z;let $=null,q=!1,_e=!1;if(T){const xe=Te.get(T);if(xe.__useDefaultFramebuffer!==void 0){de.bindFramebuffer(z.FRAMEBUFFER,xe.__webglFramebuffer),Y.copy(T.viewport),re.copy(T.scissor),pe=T.scissorTest,de.viewport(Y),de.scissor(re),de.setScissorTest(pe),U=-1;return}else if(xe.__webglFramebuffer===void 0)Ie.setupRenderTarget(T);else if(xe.__hasExternalTextures)Ie.rebindTextures(T,Te.get(T.texture).__webglTexture,Te.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){const Ge=T.depthTexture;if(xe.__boundDepthTexture!==Ge){if(Ge!==null&&Te.has(Ge)&&(T.width!==Ge.image.width||T.height!==Ge.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ie.setupDepthRenderbuffer(T)}}const Me=T.texture;(Me.isData3DTexture||Me.isDataArrayTexture||Me.isCompressedArrayTexture)&&(_e=!0);const Le=Te.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Le[F])?$=Le[F][Z]:$=Le[F],q=!0):T.samples>0&&Ie.useMultisampledRTT(T)===!1?$=Te.get(T).__webglMultisampledFramebuffer:Array.isArray(Le)?$=Le[Z]:$=Le,Y.copy(T.viewport),re.copy(T.scissor),pe=T.scissorTest}else Y.copy(Se).multiplyScalar(ie).floor(),re.copy(Ne).multiplyScalar(ie).floor(),pe=Ve;if(Z!==0&&($=I),de.bindFramebuffer(z.FRAMEBUFFER,$)&&de.drawBuffers(T,$),de.viewport(Y),de.scissor(re),de.setScissorTest(pe),q){const xe=Te.get(T.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+F,xe.__webglTexture,Z)}else if(_e){const xe=F;for(let Me=0;Me<T.textures.length;Me++){const Le=Te.get(T.textures[Me]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+Me,Le.__webglTexture,Z,xe)}}else if(T!==null&&Z!==0){const xe=Te.get(T.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,xe.__webglTexture,Z)}U=-1};function vc(T){const F=Te.get(T);return(F.__readFormat!==T.format||F.__readType!==T.type)&&(F.__readFormat=T.format,F.__readType=T.type,F.__formatReadable=Ye.textureFormatReadable(T.format),F.__typeReadable=Ye.textureTypeReadable(T.type)),F}this.readRenderTargetPixels=function(T,F,Z,$,q,_e,we,xe=0){if(!(T&&T.isWebGLRenderTarget)){st("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Me=Te.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&we!==void 0&&(Me=Me[we],Array.isArray(Me)&&(Me=Me[0])),Me){de.bindFramebuffer(z.FRAMEBUFFER,Me);try{const Le=T.textures[xe],Ge=Le.format,Ke=Le.type;T.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+xe);const Ae=vc(Le);if(Ae.__formatReadable===!1){st("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ae.__typeReadable===!1){st("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=T.width-$&&Z>=0&&Z<=T.height-q&&z.readPixels(F,Z,$,q,ce.convert(Ge),ce.convert(Ke),_e)}finally{const Le=H!==null?Te.get(H).__webglFramebuffer:null;de.bindFramebuffer(z.FRAMEBUFFER,Le)}}},this.readRenderTargetPixelsAsync=async function(T,F,Z,$,q,_e,we,xe=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Me=Te.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&we!==void 0&&(Me=Me[we],Array.isArray(Me)&&(Me=Me[0])),Me)if(F>=0&&F<=T.width-$&&Z>=0&&Z<=T.height-q){de.bindFramebuffer(z.FRAMEBUFFER,Me);const Le=T.textures[xe],Ge=Le.format,Ke=Le.type;T.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+xe);const Ae=vc(Le);if(Ae.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ae.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Ze=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,Ze),z.bufferData(z.PIXEL_PACK_BUFFER,_e.byteLength,z.STREAM_READ),z.readPixels(F,Z,$,q,ce.convert(Ge),ce.convert(Ke),0),z.bindBuffer(z.PIXEL_PACK_BUFFER,null);const Et=H!==null?Te.get(H).__webglFramebuffer:null;de.bindFramebuffer(z.FRAMEBUFFER,Et);const mt=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await Qh(z,mt,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,Ze),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,_e),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),z.deleteBuffer(Ze),z.deleteSync(mt),_e}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,F=null,Z=0){const $=Math.pow(2,-Z),q=Math.floor(T.image.width*$),_e=Math.floor(T.image.height*$),we=F!==null?F.x:0,xe=F!==null?F.y:0;Ie.setTexture2D(T,0),z.copyTexSubImage2D(z.TEXTURE_2D,Z,0,0,we,xe,q,_e),de.unbindTexture()},this.copyTextureToTexture=function(T,F,Z=null,$=null,q=0,_e=0){let we,xe,Me,Le,Ge,Ke,Ae,Ze,Et;const mt=T.isCompressedTexture?T.mipmaps[_e]:T.image;if(Z!==null)we=Z.max.x-Z.min.x,xe=Z.max.y-Z.min.y,Me=Z.isBox3?Z.max.z-Z.min.z:1,Le=Z.min.x,Ge=Z.min.y,Ke=Z.isBox3?Z.min.z:0;else{const nt=Math.pow(2,-q);we=Math.floor(mt.width*nt),xe=Math.floor(mt.height*nt),T.isDataArrayTexture?Me=mt.depth:T.isData3DTexture?Me=Math.floor(mt.depth*nt):Me=1,Le=0,Ge=0,Ke=0}$!==null?(Ae=$.x,Ze=$.y,Et=$.z):(Ae=0,Ze=0,Et=0);const pt=ce.convert(F.format),Ot=ce.convert(F.type);let Re;F.isData3DTexture?(Ie.setTexture3D(F,0),Re=z.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(Ie.setTexture2DArray(F,0),Re=z.TEXTURE_2D_ARRAY):(Ie.setTexture2D(F,0),Re=z.TEXTURE_2D),de.activeTexture(z.TEXTURE0),de.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,F.flipY),de.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),de.pixelStorei(z.UNPACK_ALIGNMENT,F.unpackAlignment);const Gt=de.getParameter(z.UNPACK_ROW_LENGTH),it=de.getParameter(z.UNPACK_IMAGE_HEIGHT),ri=de.getParameter(z.UNPACK_SKIP_PIXELS),zt=de.getParameter(z.UNPACK_SKIP_ROWS),Is=de.getParameter(z.UNPACK_SKIP_IMAGES);de.pixelStorei(z.UNPACK_ROW_LENGTH,mt.width),de.pixelStorei(z.UNPACK_IMAGE_HEIGHT,mt.height),de.pixelStorei(z.UNPACK_SKIP_PIXELS,Le),de.pixelStorei(z.UNPACK_SKIP_ROWS,Ge),de.pixelStorei(z.UNPACK_SKIP_IMAGES,Ke);const Hn=T.isDataArrayTexture||T.isData3DTexture,ai=F.isDataArrayTexture||F.isData3DTexture;if(T.isDepthTexture){const nt=Te.get(T),It=Te.get(F),on=Te.get(nt.__renderTarget),vt=Te.get(It.__renderTarget);de.bindFramebuffer(z.READ_FRAMEBUFFER,on.__webglFramebuffer),de.bindFramebuffer(z.DRAW_FRAMEBUFFER,vt.__webglFramebuffer);for(let Lt=0;Lt<Me;Lt++)Hn&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Te.get(T).__webglTexture,q,Ke+Lt),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Te.get(F).__webglTexture,_e,Et+Lt)),z.blitFramebuffer(Le,Ge,Le+we,Ge+xe,Ae,Ze,Ae+we,Ze+xe,z.DEPTH_BUFFER_BIT,z.NEAREST);de.bindFramebuffer(z.READ_FRAMEBUFFER,null),de.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(q!==0||T.isRenderTargetTexture||Te.has(T)){const nt=Te.get(T),It=Te.get(F);de.bindFramebuffer(z.READ_FRAMEBUFFER,D),de.bindFramebuffer(z.DRAW_FRAMEBUFFER,k);for(let on=0;on<Me;on++)Hn?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,nt.__webglTexture,q,Ke+on):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,nt.__webglTexture,q),ai?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,It.__webglTexture,_e,Et+on):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,It.__webglTexture,_e),q!==0?z.blitFramebuffer(Le,Ge,Le+we,Ge+xe,Ae,Ze,Ae+we,Ze+xe,z.COLOR_BUFFER_BIT,z.NEAREST):ai?z.copyTexSubImage3D(Re,_e,Ae,Ze,Et+on,Le,Ge,we,xe):z.copyTexSubImage2D(Re,_e,Ae,Ze,Le,Ge,we,xe);de.bindFramebuffer(z.READ_FRAMEBUFFER,null),de.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else ai?T.isDataTexture||T.isData3DTexture?z.texSubImage3D(Re,_e,Ae,Ze,Et,we,xe,Me,pt,Ot,mt.data):F.isCompressedArrayTexture?z.compressedTexSubImage3D(Re,_e,Ae,Ze,Et,we,xe,Me,pt,mt.data):z.texSubImage3D(Re,_e,Ae,Ze,Et,we,xe,Me,pt,Ot,mt):T.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,_e,Ae,Ze,we,xe,pt,Ot,mt.data):T.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,_e,Ae,Ze,mt.width,mt.height,pt,mt.data):z.texSubImage2D(z.TEXTURE_2D,_e,Ae,Ze,we,xe,pt,Ot,mt);de.pixelStorei(z.UNPACK_ROW_LENGTH,Gt),de.pixelStorei(z.UNPACK_IMAGE_HEIGHT,it),de.pixelStorei(z.UNPACK_SKIP_PIXELS,ri),de.pixelStorei(z.UNPACK_SKIP_ROWS,zt),de.pixelStorei(z.UNPACK_SKIP_IMAGES,Is),_e===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0&&z.generateMipmap(Re),de.unbindTexture()},this.initRenderTarget=function(T){Te.get(T).__webglFramebuffer===void 0&&Ie.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?Ie.setTextureCube(T,0):T.isData3DTexture?Ie.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?Ie.setTexture2DArray(T,0):Ie.setTexture2D(T,0),de.unbindTexture()},this.resetState=function(){X=0,O=0,H=null,de.reset(),fe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return mn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=et._getDrawingBufferColorSpace(e),t.unpackColorSpace=et._getUnpackColorSpace()}}const Fx=["WEBGL_compressed_texture_etc","WEBGL_compressed_texture_s3tc","WEBGL_compressed_texture_astc","EXT_texture_compression_bptc"],Ox="EXT_texture_filter_anisotropic",zx="EXT_color_buffer_float",Nr={high:{id:"high",maxPixelRatio:2,antialias:!0,shadows:"soft",shadowMapSize:2048,anisotropy:8},medium:{id:"medium",maxPixelRatio:1.5,antialias:!0,shadows:"basic",shadowMapSize:1024,anisotropy:4},low:{id:"low",maxPixelRatio:1,antialias:!1,shadows:!1,shadowMapSize:512,anisotropy:1}},Mu={level:"unsupported",reason:"This browser or device does not provide WebGL2, which Apex Rally requires.",missing:["WebGL2"],degraded:[],preset:"low"};function Bx(n="WebGL2 is disabled by the forced-unsupported profile."){return{...Mu,reason:n,missing:["WebGL2"]}}function bl(n){if(!n)return{webgl2:!1,extensions:[],maxTextureSize:0,vendor:"",renderer:""};let e=[];try{e=[...n.getSupportedExtensions()??[]]}catch{e=[]}let t=0;try{t=Number(n.getParameter(n.MAX_TEXTURE_SIZE))||0}catch{t=0}let i="unknown",s="unknown";try{const r=n.getExtension("WEBGL_debug_renderer_info");r&&(i=String(n.getParameter(r.UNMASKED_VENDOR_WEBGL)??"unknown"),s=String(n.getParameter(r.UNMASKED_RENDERER_WEBGL)??"unknown"))}catch{}return{webgl2:!0,extensions:e,maxTextureSize:t,vendor:i,renderer:s}}function kx(n){return Fx.some(e=>n.extensions.includes(e))}function Gx(n,e={}){if(!n.webgl2)return{...Mu};const t=[];kx(n)||t.push("compressed-texture decoding (KTX2/Basis)"),n.extensions.includes(zx)||t.push("float render targets"),n.extensions.includes(Ox)||t.push("anisotropic texture filtering");const i=e.deviceMemory,s=e.hardwareConcurrency,r=i!==void 0&&i<=1||s!==void 0&&s<=1;(i!==void 0&&i<=2||s!==void 0&&s<=2)&&t.push("limited device memory / CPU");const o=t.length>0?"reduced":"full",l=r?"low":o==="full"?"high":"medium",c=o==="full"?"WebGL2 and all recommended capabilities are available.":`Running with reduced quality: ${t.join(", ")} unavailable.`;return{level:o,reason:c,missing:[],degraded:t,preset:l}}function Hx(n){return Nr[n.preset]??Nr.low}function El(n,e,t){n.setPixelRatio(Math.min(t||1,e.maxPixelRatio)),n.shadowMap.enabled=e.shadows!==!1,n.shadowMap.type=e.shadows==="basic"?xs:Td,n.shadowMap.needsUpdate=!0}function bu(n,e=!0){return n.getContext("webgl2",{antialias:e,alpha:!1,powerPreference:"high-performance"})}function Vx(n,e,t){const i=t.quality,s=i??Nr.high,r=t.maxPixelRatio??s.maxPixelRatio,a=i?.antialias??!0,o=new Ux({canvas:n,context:e,antialias:a,alpha:!1}),l=()=>(typeof globalThis.devicePixelRatio=="number"?globalThis.devicePixelRatio:1)||1;El(o,{...s,maxPixelRatio:r},l());let c=i;return{domElement:n,get quality(){return c},get info(){return o.info},render(d,f){o.render(d,f)},setSize(d,f){o.setSize(d,f,!1)},setQuality(d){c=d,El(o,d,l())},dispose(){o.dispose(),o.forceContextLoss()}}}function Wx(n,e={}){const t=e.quality?.antialias??!0;let i=null;try{i=bu(n,t)}catch(s){return{ok:!1,error:`WebGL2 context creation threw: ${String(s)}`}}if(!i)return{ok:!1,error:"The canvas could not create a WebGL2 context."};try{return{ok:!0,renderer:Vx(n,i,e)}}catch(s){return{ok:!1,error:`WebGL2 renderer construction failed: ${String(s)}`}}}function Xx(n,e={}){const t=Wx(n,e);if(!t.ok)throw new Error(`Apex Rally needs a WebGL2 context: ${t.error}`);return t.renderer}const $x=1e3/60,qx=2,Yx=.01;function wl(n,e){if(n.length===0)return 0;const i=Math.min(100,Math.max(0,e))/100*(n.length-1),s=Math.floor(i),r=Math.ceil(i);if(s===r)return n[s];const a=i-s;return n[s]*(1-a)+n[r]*a}function Kx(n,e){const t=n.filter(a=>Number.isFinite(a)&&a>=0).slice().sort((a,o)=>a-o);if(t.length===0)return{samples:0,mean:0,p50:0,p95:0,max:0,overBudget:0,spikes:0,spikeRatio:0,budgetMs:e,ok:!1};const i=t.reduce((a,o)=>a+o,0),s=wl(t,95),r=t.filter(a=>a>Zx(e)).length;return{samples:t.length,mean:i/t.length,p50:wl(t,50),p95:s,max:t[t.length-1],overBudget:t.filter(a=>a>e).length,spikes:r,spikeRatio:r/t.length,budgetMs:e,ok:s<=e}}function Zx(n){return n*qx}function Jx(n){return n.spikeRatio<=Yx}function Qx(n){return n.targetMs+n.toleranceMs}const jx=120,e_=2,t_=1e3,va=["high","medium","low"];function n_(n){const e=va.indexOf(n);return e<0||e===va.length-1?null:va[e+1]??null}function i_(n){return Number.isFinite(n)&&n>0&&n<=t_}class s_{budgetMsValue;windowSize;degradeAfter;samples=[];_preset;_stats=null;consecutiveOver=0;constructor(e){this.budgetMsValue=Qx(e.budget),this.windowSize=Math.max(1,Math.floor(e.windowSize??jx)),this.degradeAfter=Math.max(1,Math.floor(e.degradeAfter??e_)),this._preset=e.initialPreset??"high"}get budgetMs(){return this.budgetMsValue}get preset(){return this._preset}get stats(){return this._stats}push(e){if(!i_(e)||(this.samples.push(e),this.samples.length<this.windowSize))return null;const t=Kx(this.samples,this.budgetMsValue);if(this.samples.length=0,this._stats=t,t.samples===0)return this.consecutiveOver=0,{stats:t,preset:this._preset,degraded:!1,consecutiveOverBudget:0};if(t.ok)return this.consecutiveOver=0,{stats:t,preset:this._preset,degraded:!1,consecutiveOverBudget:0};if(this.consecutiveOver+=1,this.consecutiveOver<this.degradeAfter)return{stats:t,preset:this._preset,degraded:!1,consecutiveOverBudget:this.consecutiveOver};const i=n_(this._preset);return i?(this._preset=i,this.consecutiveOver=0,{stats:t,preset:i,degraded:!0,consecutiveOverBudget:0}):(this.consecutiveOver=0,{stats:t,preset:this._preset,degraded:!1,consecutiveOverBudget:0})}}const r_=.6;function a_(n){n.traverse(e=>{const t=e;t.geometry&&t.geometry.dispose();const i=t.material;if(Array.isArray(i))for(const s of i)s.dispose();else i&&i.dispose()})}function o_(){const n=new Br;n.background=new Fe(724499),n.fog=new yi(724499,18,55);const e=new qt(55,1,.1,200);e.position.set(6,4,9),e.lookAt(0,.6,0);const t=new ou(9750271,2760984,.9);n.add(t);const i=new du(16773846,2.2);i.position.set(8,12,6),i.castShadow=!0,i.shadow.mapSize.set(1024,1024),n.add(i);const s=new Tt(new Ls(120,120),new gn({color:3885615,roughness:1,metalness:0}));s.rotation.x=-Math.PI/2,s.receiveShadow=!0,n.add(s);const r=new Gf(120,60,9347946,5925701);r.material.transparent=!0,r.material.opacity=.35,r.position.y=.002,n.add(r);const a=new Bn,o=new Tt(new An(1.8,.7,3.6),new gn({color:13777980,roughness:.45,metalness:.25}));o.position.y=.75,o.castShadow=!0,a.add(o);const l=new Tt(new An(1.4,.6,1.6),new gn({color:1845043,roughness:.3,metalness:.4}));l.position.set(0,1.35,-.2),l.castShadow=!0,a.add(l);for(const[u,p]of[[.9,1.25],[-.9,1.25],[.9,-1.25],[-.9,-1.25]]){const g=new Tt(new Rs(.36,.36,.28,20),new gn({color:1316893,roughness:.9}));g.rotation.z=Math.PI/2,g.position.set(u,.36,p),g.castShadow=!0,a.add(g)}a.position.y=.02,n.add(a);let c=0,d=0,f=!1;return{scene:n,camera:e,update(u){f||(c=d,d+=u*r_)},interpolate(u){const p=Math.min(Math.max(u,0),1);a.rotation.y=c+(d-c)*p},resize(u,p){const g=u>0?u:1,v=p>0?p:1;e.aspect=g/v,e.updateProjectionMatrix()},dispose(){f||(f=!0,a_(n),n.clear())}}}function c_(n,e={}){const t=e.rendererHandle??Xx(n,e.renderer),i=e.sceneHandle??o_();return new xh({renderer:t,sceneHandle:i,fixedDelta:e.fixedDelta,maxDelta:e.maxDelta,now:e.now,requestFrame:e.requestFrame,cancelFrame:e.cancelFrame,onUpdate:e.onUpdate,onRender:e.onRender})}const Sa=["tarmac","gravel","dirt","grass","water","sand","snow","mud"],l_=["forest","alpine","coastal","valley","canyon","desert","tundra"],jo=["clear","rain","fog","dusk"];class ec extends Error{issues;source;constructor(e,t="<stage>"){const i=e.length===1?`Invalid stage '${t}': 1 problem`:`Invalid stage '${t}': ${e.length} problems`,s=e.map(r=>`  - ${r.path}: ${r.message} (${r.code})`).join(`
`);super(`${i}
${s}`),this.name="StageValidationError",this.issues=e,this.source=t,Object.setPrototypeOf(this,ec.prototype)}get path(){return this.issues[0]?.path??"$"}has(e){return this.issues.some(t=>t.path===e)}}const ya=/^[a-z0-9]+(?:-[a-z0-9]+)*$/,d_=/^#[0-9a-fA-F]{6}$/,u_={kind:"vec3"},h_={kind:"object",fields:{x:{kind:"number"},y:{kind:"number"},z:{kind:"number"}},required:["x","z"]},f_={kind:"object",fields:{width:{kind:"number",min:.5},height:{kind:"number",min:.5}},required:["width","height"]},ar={kind:"number",min:0,max:1},p_={kind:"object",fields:{schemaVersion:{kind:"number",integer:!0},id:{kind:"string",pattern:ya,patternHint:"lowercase-kebab-case"},name:{kind:"string",minLength:1},biome:{kind:"string",enum:l_},difficulty:{kind:"number",min:1,max:5},start:{kind:"object",fields:{position:u_,headingDeg:{kind:"number"}},required:["position"]},finish:{kind:"object",fields:{t:ar,gate:f_},required:["gate"]},spline:{kind:"object",fields:{closed:{kind:"boolean"},tension:{kind:"number",min:0,max:1},points:{kind:"array",minItems:2,items:h_}},required:["points"]},road:{kind:"object",fields:{width:{kind:"number",min:1},sampleStep:{kind:"number",min:.25},surface:{kind:"string",enum:Sa},bankingDeg:{kind:"number",min:-30,max:30}},required:["width","surface"]},checkpoints:{kind:"array",items:{kind:"object",fields:{id:{kind:"string",pattern:ya,patternHint:"lowercase-kebab-case"},name:{kind:"string",minLength:1},t:ar,width:{kind:"number",min:.5},height:{kind:"number",min:.5}},required:["id","name","t","width","height"]}},surfaces:{kind:"array",minItems:1,items:{kind:"object",fields:{id:{kind:"string",pattern:ya,patternHint:"lowercase-kebab-case"},surface:{kind:"string",enum:Sa},from:ar,to:ar,grip:{kind:"number",min:0,max:1.5},depth:{kind:"number",min:0}},required:["id","surface","from","to","grip"]}},minimap:{kind:"object",fields:{color:{kind:"string",pattern:d_,patternHint:"hex colour like #e8c547"},path:{kind:"oneOf",options:[{kind:"string",enum:["auto"]},{kind:"vec2array"}]}}},terrain:{kind:"object",fields:{seed:{kind:"number",integer:!0,min:0},relief:{kind:"number",min:0,max:60},resolution:{kind:"number",integer:!0,min:5,max:32},surface:{kind:"string",enum:Sa},corridorWidth:{kind:"number",min:4,max:400}}},foliage:{kind:"object",fields:{seed:{kind:"number",integer:!0,min:0},density:{kind:"number",min:0,max:2}}},weather:{kind:"string",enum:jo}},required:["schemaVersion","id","name","biome","spline","road","start","checkpoints","surfaces"]},Tl=1,or=1e-6,m_=1.5;function Al(n,e){return n==="$"?e:`${n}.${e}`}function Rl(n){if(n===null)return"null";if(n===void 0)return"undefined";if(Array.isArray(n))return`array(${n.length})`;if(typeof n=="string"){const e=n.length>48?`${n.slice(0,48)}...`:n;return JSON.stringify(e)}return typeof n=="object"?"object":String(n)}function dt(n,e,t,i){return{path:n,code:e,value:t,message:i}}function g_(n,e){const t=[];return Ir(n,e,"$",t),t.length===0}function Ir(n,e,t,i){switch(e.kind){case"string":{if(typeof n!="string"){i.push(dt(t,"type",n,`expected a string, got ${typeof n}`));return}e.enum&&!e.enum.includes(n)&&i.push(dt(t,"enum",n,`expected one of ${e.enum.join(", ")}`)),e.minLength!==void 0&&n.length<e.minLength&&i.push(dt(t,"range",n,`expected at least ${e.minLength} character(s)`)),e.pattern&&!e.pattern.test(n)&&i.push(dt(t,"format",n,`expected ${e.patternHint??String(e.pattern)}`));return}case"number":{if(typeof n!="number"||!Number.isFinite(n)){i.push(dt(t,"type",n,`expected a finite number, got ${Rl(n)}`));return}if(e.integer&&!Number.isInteger(n)){i.push(dt(t,"type",n,"expected an integer"));return}e.min!==void 0&&n<e.min&&i.push(dt(t,"range",n,`expected >= ${e.min}, got ${n}`)),e.max!==void 0&&n>e.max&&i.push(dt(t,"range",n,`expected <= ${e.max}, got ${n}`));return}case"boolean":{typeof n!="boolean"&&i.push(dt(t,"type",n,`expected a boolean, got ${typeof n}`));return}case"vec3":{(!Array.isArray(n)||n.length!==3||!n.every(s=>typeof s=="number"&&Number.isFinite(s)))&&i.push(dt(t,"type",n,"expected [x, y, z] finite numbers"));return}case"vec2array":{if(!Array.isArray(n)){i.push(dt(t,"type",n,"expected an array of [x, y] points"));return}n.forEach((s,r)=>{(!Array.isArray(s)||s.length!==2||!s.every(a=>typeof a=="number"&&Number.isFinite(a)))&&i.push(dt(`${t}[${r}]`,"type",s,"expected [x, y] finite numbers"))});return}case"oneOf":{e.options.some(s=>g_(n,s))||i.push(dt(t,"type",n,"value did not match any allowed shape"));return}case"array":{if(!Array.isArray(n)){i.push(dt(t,"type",n,`expected an array, got ${typeof n}`));return}e.minItems!==void 0&&n.length<e.minItems&&i.push(dt(t,"range",n,`expected at least ${e.minItems} item(s), got ${n.length}`)),n.forEach((s,r)=>Ir(s,e.items,`${t}[${r}]`,i));return}case"object":{if(n===null||typeof n!="object"||Array.isArray(n)){i.push(dt(t,"type",n,`expected an object, got ${Rl(n)}`));return}const s=n;for(const r of e.required??[])(s[r]===void 0||s[r]===null)&&i.push(dt(Al(t,r),"required",void 0,"required field is missing"));for(const[r,a]of Object.entries(e.fields))s[r]!==void 0&&Ir(s[r],a,Al(t,r),i);return}}}function x_(n){const e=[];n.schemaVersion!==Tl&&e.push(dt("schemaVersion","version",n.schemaVersion,`unsupported schema version ${n.schemaVersion}; this build understands version ${Tl}`));const t=new Set;(n.checkpoints??[]).forEach((c,d)=>{t.has(c.id)&&e.push(dt(`checkpoints[${d}].id`,"unique",c.id,`duplicate checkpoint id '${c.id}'`)),t.add(c.id)});const i=n.checkpoints??[];i.forEach((c,d)=>{const f=d>0?i[d-1]:void 0;f&&c.t<f.t&&e.push(dt(`checkpoints[${d}].t`,"ordering",c.t,`checkpoints must be ordered: t=${c.t} comes after t=${f.t}`))});const s=n.finish?.t??1,r=i.at(-1);r&&s<r.t&&e.push(dt("finish.t","ordering",s,`finish (t=${s}) cannot precede the last checkpoint (t=${r.t})`));const a=new Set;n.surfaces.forEach((c,d)=>{a.has(c.id)&&e.push(dt(`surfaces[${d}].id`,"unique",c.id,`duplicate surface id '${c.id}'`)),a.add(c.id),c.from>=c.to&&e.push(dt(`surfaces[${d}].from`,"ordering",c.from,`surface '${c.id}' must have from < to (${c.from} >= ${c.to})`))});const o=[...n.surfaces].sort((c,d)=>c.from-d.from);o.forEach((c,d)=>{const f=d>0?o[d-1]:void 0,u=f?f.to:0;if(Math.abs(c.from-u)>or){const p=`surfaces[${n.surfaces.indexOf(c)}].from`;e.push(dt(p,"coverage",c.from,f?`surface '${c.id}' must start where '${f.id}' ends (expected ${f.to}, got ${c.from})`:`surface zones must start at 0 (surface '${c.id}' starts at ${c.from})`))}});const l=o.at(-1);if(l&&Math.abs(l.to-1)>or&&e.push(dt(`surfaces[${n.surfaces.indexOf(l)}].to`,"coverage",l.to,`surface zones must end at 1 (last zone '${l.id}' ends at ${l.to})`)),n.spline.closed){const c=n.spline.points;c.length<3&&e.push(dt("spline.points","range",c.length,"a closed loop needs at least 3 control points"));const d=c[0];if(d){const u=n.start.position[0]-d.x,p=n.start.position[2]-d.z;Math.hypot(u,p)>m_&&e.push(dt("start.position","coverage",n.start.position,`start must sit on the closed centreline (nearest control point [${d.x}, ${d.z}])`))}const f=n.finish?.t??1;f>or&&Math.abs(f-1)>or&&e.push(dt("finish.t","coverage",f,"a closed loop's finish must be the seam (t = 0 or 1) so start and finish connect"))}return e}const __="#e8c547";function v_(n){let e=2166136261;for(let t=0;t<n.length;t+=1)e^=n.charCodeAt(t),e=Math.imul(e,16777619);return e>>>0}function S_(n){const e=n.terrain??{};return{seed:e.seed??v_(n.id),relief:e.relief??6,resolution:e.resolution??15,surface:e.surface??n.road.surface,corridorWidth:e.corridorWidth??34}}function y_(n,e){const t=n.foliage??{};return{seed:t.seed??e.seed,density:t.density??1}}function M_(n){const e=n.weather;return e&&jo.includes(e)?e:"clear"}function b_(n,e){const t={color:n.minimap?.color??__,path:n.minimap?.path??"auto"},i=S_(n);return{schemaVersion:1,id:n.id,name:n.name,biome:n.biome,difficulty:n.difficulty??3,start:{position:n.start.position,headingDeg:n.start.headingDeg??0},finish:{t:n.finish?.t??1,gate:n.finish?.gate??{width:n.road.width+3,height:6}},spline:{closed:n.spline.closed??!1,tension:n.spline.tension??.5,points:n.spline.points},road:{width:n.road.width,sampleStep:n.road.sampleStep??2,surface:n.road.surface,bankingDeg:n.road.bankingDeg??0},checkpoints:n.checkpoints??[],surfaces:[...n.surfaces].sort((s,r)=>s.from-r.from),minimap:t,terrain:i,foliage:y_(n,i),weather:M_(n),source:e}}function E_(n,e="<stage>"){const t=[];if(Ir(n,p_,"$",t),t.length===0){const i=n;if(t.push(...x_(i)),t.length===0)return b_(i,e)}throw new ec(t,e)}function w_(n,e="<stage>"){return E_(n,e)}const T_={x:0,y:1,z:0};function Ma(n,e){return{x:n.x+e.x,y:n.y+e.y,z:n.z+e.z}}function bo(n,e){return{x:n.x-e.x,y:n.y-e.y,z:n.z-e.z}}function pi(n,e){return{x:n.x*e,y:n.y*e,z:n.z*e}}function Eu(n){return Math.hypot(n.x,n.y,n.z)}function cr(n){const e=Eu(n);return e>1e-9?pi(n,1/e):{x:0,y:0,z:1}}function A_(n,e){return{x:n.y*e.z-n.z*e.y,y:n.z*e.x-n.x*e.z,z:n.x*e.y-n.y*e.x}}function Cl(n,e){return Math.hypot(n.x-e.x,n.y-e.y,n.z-e.z)}function R_(n,e,t,i,s,r){const a=pi(bo(t,n),r),o=pi(bo(i,e),r),l=s*s,c=l*s,d=2*c-3*l+1,f=c-2*l+s,u=-2*c+3*l,p=c-l;return Ma(Ma(pi(e,d),pi(a,f)),Ma(pi(t,u),pi(o,p)))}function C_(n,e,t){const i=n.length,s=r=>e?n[(r%i+i)%i]:n[Math.min(Math.max(r,0),i-1)];return[s(t-1),s(t),s(t+1),s(t+2)]}function ii(n,e){const t=n.points.map(S=>({x:S.x,y:S.y,z:S.z})),i=n.closed,s=n.tension,r=t.length,a=i?r:r-1,o=[];for(let S=0;S<a;S+=1){const[w,y,m,M]=C_(t,i,S),R=Cl(y,m),A=Math.max(4,Math.ceil(R/.5));for(let L=0;L<A;L+=1)o.push(R_(w,y,m,M,L/A,s))}o.push(i?t[0]:t[r-1]);const l=new Float64Array(o.length);for(let S=1;S<o.length;S+=1)l[S]=l[S-1]+Cl(o[S-1],o[S]);const c=l[o.length-1],d=e>0?e:1,f=Math.max(2,Math.round(c/d)+1),u=new Float32Array(f*3),p=new Float32Array(f*3),g=new Float32Array(f*3),v=new Float32Array(f),x=new Float32Array(f);let h=0;for(let S=0;S<f;S+=1){const w=c*(S/(f-1));for(;h<o.length-2&&l[h+1]<w;)h+=1;const y=l[h],M=l[h+1]-y,R=M>1e-9?(w-y)/M:0,A=o[h],L=o[Math.min(h+1,o.length-1)],P={x:A.x+(L.x-A.x)*R,y:A.y+(L.y-A.y)*R,z:A.z+(L.z-A.z)*R};u[S*3]=P.x,u[S*3+1]=P.y,u[S*3+2]=P.z,x[S]=w,v[S]=S/(f-1)}const _=S=>({x:u[Math.min(Math.max(S,0),f-1)*3],y:u[Math.min(Math.max(S,0),f-1)*3+1],z:u[Math.min(Math.max(S,0),f-1)*3+2]});for(let S=0;S<f;S+=1){const w=_(S-1),y=_(S+1),m=cr(bo(y,w));p[S*3]=m.x,p[S*3+1]=m.y,p[S*3+2]=m.z;let M=cr(A_(T_,m));(!Number.isFinite(M.x)||Eu(M)<1e-6)&&(M={x:1,y:0,z:0}),g[S*3]=M.x,g[S*3+1]=M.y,g[S*3+2]=M.z}return{closed:i,length:c,count:f,positions:u,tangents:p,normals:g,ts:v,distances:x,positionAt(S){return In(u,Ea(S,f))},tangentAt(S){return In(p,Ea(S,f))},normalAt(S){return In(g,Ea(S,f))},indexAtT(S){return Math.round(ba(S)*(f-1))},distanceAtT(S){return c*ba(S)},sampleAtT(S){const y=ba(S)*(f-1),m=Math.floor(y),M=Math.min(m+1,f-1),R=y-m,A=wa(In(u,m),In(u,M),R),L=cr(wa(In(p,m),In(p,M),R)),P=cr(wa(In(g,m),In(g,M),R));return{position:A,tangent:L,normal:P,index:m}}}}function ba(n){return Number.isFinite(n)?Math.min(Math.max(n,0),1):0}function Ea(n,e){return Math.min(Math.max(Math.round(n),0),e-1)}function In(n,e){return{x:n[e*3],y:n[e*3+1],z:n[e*3+2]}}function wa(n,e,t){return{x:n.x+(e.x-n.x)*t,y:n.y+(e.y-n.y)*t,z:n.z+(e.z-n.z)*t}}function L_(n){const e=[];for(let t=0;t<n.count;t+=1){const i=n.positionAt(t);e.push({x:i.x,y:i.z})}return wu(e)}function wu(n){if(n.length===0)return[];let e=1/0,t=-1/0,i=1/0,s=-1/0;for(const d of n)e=Math.min(e,d.x),t=Math.max(t,d.x),i=Math.min(i,d.y),s=Math.max(s,d.y);const r=t-e||1,a=s-i||1,o=Math.max(r,a),l=(1-r/o)/2,c=(1-a/o)/2;return n.map(d=>({x:l+(d.x-e)/o,y:1-(c+(d.y-i)/o)}))}const P_=1,D_="alpine-forest",N_="Alpine Forest",I_="forest",U_=3,F_={position:[0,6,281.6],headingDeg:117.3},O_={t:1,gate:{width:12,height:6}},z_={closed:!0,tension:.5,points:[{x:0,y:6,z:281.6},{x:57.5,y:8.6,z:251.93},{x:89.51,y:10.69,z:185.86},{x:102.56,y:11.85,z:128.61},{x:128.61,y:11.85,z:102.56},{x:185.86,y:10.69,z:89.51},{x:251.93,y:8.6,z:57.5},{x:281.6,y:6,z:0},{x:251.93,y:3.4,z:-57.5},{x:185.86,y:1.31,z:-89.51},{x:128.61,y:.15,z:-102.56},{x:102.56,y:.15,z:-128.61},{x:89.51,y:1.31,z:-185.86},{x:57.5,y:3.4,z:-251.93},{x:0,y:6,z:-281.6},{x:-57.5,y:8.6,z:-251.93},{x:-89.51,y:10.69,z:-185.86},{x:-102.56,y:11.85,z:-128.61},{x:-128.61,y:11.85,z:-102.56},{x:-185.86,y:10.69,z:-89.51},{x:-251.93,y:8.6,z:-57.5},{x:-281.6,y:6,z:0},{x:-251.93,y:3.4,z:57.5},{x:-185.86,y:1.31,z:89.51},{x:-128.61,y:.15,z:102.56},{x:-102.56,y:.15,z:128.61},{x:-89.51,y:1.31,z:185.86},{x:-57.5,y:3.4,z:251.93}]},B_={width:9,sampleStep:2,surface:"gravel",bankingDeg:0},k_=[{id:"cp-crest",name:"Forest Crest",t:.2,width:11,height:6},{id:"cp-hairpin",name:"Hairpin",t:.45,width:11,height:6},{id:"cp-ford",name:"Water Ford",t:.7,width:12,height:6},{id:"cp-runout",name:"Run-out",t:.9,width:11,height:6}],G_=[{id:"sz-start",surface:"tarmac",from:0,to:.12,grip:1},{id:"sz-woods",surface:"gravel",from:.12,to:.55,grip:.72},{id:"sz-ford",surface:"water",from:.55,to:.6,grip:.4,depth:.35},{id:"sz-crest",surface:"gravel",from:.6,to:1,grip:.72}],H_={seed:1337,relief:7,resolution:15,surface:"grass",corridorWidth:36},V_={color:"#5fbf7f",path:"auto"},W_={density:.22},X_={schemaVersion:P_,id:D_,name:N_,biome:I_,difficulty:U_,start:F_,finish:O_,spline:z_,road:B_,checkpoints:k_,surfaces:G_,terrain:H_,minimap:V_,foliage:W_},$_=1,q_="canyon-sprint",Y_="Canyon Sprint",K_="canyon",Z_=4,J_={position:[66.29,10.7,214.3],headingDeg:159.5},Q_={t:1,gate:{width:11,height:6}},j_={closed:!0,tension:.55,points:[{x:66.29,y:10.7,z:214.3},{x:90.27,y:11.89,z:150.02},{x:107.05,y:11.74,z:107.49},{x:149.03,y:10.27,z:90.51},{x:213.23,y:7.82,z:66.93},{x:256.14,y:4.96,z:16.03},{x:241.26,y:2.33,z:-43.7},{x:181.65,y:.54,z:-81.3},{x:124.59,y:.01,z:-97.19},{x:97.45,y:.85,z:-123.86},{x:81.69,y:2.86,z:-180.51},{x:44.59,y:5.6,z:-240.5},{x:-14.98,y:8.43,z:-256.42},{x:-66.29,y:10.7,z:-214.3},{x:-90.27,y:11.89,z:-150.02},{x:-107.05,y:11.74,z:-107.49},{x:-149.03,y:10.27,z:-90.51},{x:-213.23,y:7.82,z:-66.93},{x:-256.14,y:4.96,z:-16.03},{x:-241.26,y:2.33,z:43.7},{x:-181.65,y:.54,z:81.3},{x:-124.59,y:.01,z:97.19},{x:-97.45,y:.85,z:123.86},{x:-81.69,y:2.86,z:180.51},{x:-44.59,y:5.6,z:240.5},{x:14.98,y:8.43,z:256.42}]},ev={width:8,sampleStep:2,surface:"gravel",bankingDeg:4},tv=[{id:"cp-mouth",name:"Canyon Mouth",t:.25,width:10,height:6},{id:"cp-narrows",name:"The Narrows",t:.5,width:10,height:6},{id:"cp-overhang",name:"Overhang",t:.7,width:10,height:6},{id:"cp-riverbed",name:"Riverbed",t:.9,width:11,height:6}],nv=[{id:"sz-bench",surface:"gravel",from:0,to:.3,grip:.68},{id:"sz-sand",surface:"sand",from:.3,to:.65,grip:.6},{id:"sz-exit",surface:"gravel",from:.65,to:1,grip:.68}],iv={seed:2451,relief:9,resolution:15,surface:"dirt",corridorWidth:40},sv={color:"#d98c4a",path:"auto"},rv={density:.18},av={schemaVersion:$_,id:q_,name:Y_,biome:K_,difficulty:Z_,start:J_,finish:Q_,spline:j_,road:ev,checkpoints:tv,surfaces:nv,terrain:iv,minimap:sv,foliage:rv},ov=1,cv="coastal-cliffs",lv="Coastal Cliffs",dv="coastal",uv=2,hv={position:[108.8,11.84,159.03],headingDeg:146.1},fv={t:1,gate:{width:13,height:6}},pv={closed:!0,tension:.45,points:[{x:108.8,y:11.84,z:159.03},{x:134.74,y:10.54,z:120.37},{x:186.66,y:8.2,z:98.96},{x:250.29,y:5.35,z:62.79},{x:280.59,y:2.65,z:1.17},{x:252.15,y:.72,z:-61.04},{x:188.87,y:0,z:-98.13},{x:136.04,y:.65,z:-119.51},{x:109.48,y:2.53,z:-157.21},{x:84.34,y:5.2,z:-219.63},{x:34.21,y:8.06,z:-272.27},{x:-32.04,y:10.44,z:-273.32},{x:-83.1,y:11.81,z:-221.88},{x:-108.8,y:11.84,z:-159.03},{x:-134.74,y:10.54,z:-120.37},{x:-186.66,y:8.2,z:-98.96},{x:-250.29,y:5.35,z:-62.79},{x:-280.59,y:2.65,z:-1.17},{x:-252.15,y:.72,z:61.04},{x:-188.87,y:0,z:98.13},{x:-136.04,y:.65,z:119.51},{x:-109.48,y:2.53,z:157.21},{x:-84.34,y:5.2,z:219.63},{x:-34.21,y:8.06,z:272.27},{x:32.04,y:10.44,z:273.32},{x:83.1,y:11.81,z:221.88}]},mv={width:10,sampleStep:2,surface:"tarmac",bankingDeg:2},gv=[{id:"cp-headland",name:"Headland",t:.25,width:12,height:6},{id:"cp-seafront",name:"Seafront",t:.5,width:12,height:6},{id:"cp-lighthouse",name:"Lighthouse",t:.75,width:12,height:6}],xv=[{id:"sz-clifftop",surface:"tarmac",from:0,to:.7,grip:1.05},{id:"sz-descent",surface:"gravel",from:.7,to:1,grip:.8}],_v={seed:3579,relief:6,resolution:15,surface:"sand",corridorWidth:34},vv={color:"#4aa3d8",path:"auto"},Sv={density:.24},yv={schemaVersion:ov,id:cv,name:lv,biome:dv,difficulty:uv,start:hv,finish:fv,spline:pv,road:mv,checkpoints:gv,surfaces:xv,terrain:_v,minimap:vv,foliage:Sv},Mv=1,bv="desert-dunes",Ev="Desert Dunes",wv="desert",Tv=4,Av={position:[120.24,8.56,95.42],headingDeg:101.2},Rv={t:1,gate:{width:13,height:6}},Cv={closed:!0,tension:.6,points:[{x:120.24,y:8.56,z:95.42},{x:188.91,y:5.51,z:81.88},{x:259.55,y:2.58,z:38.48},{x:264.75,y:.58,z:-30.47},{x:199.12,y:.02,z:-78.7},{x:126.59,y:1.07,z:-93.9},{x:95.42,y:3.44,z:-120.24},{x:81.88,y:6.49,z:-188.91},{x:38.48,y:9.42,z:-259.55},{x:-30.47,y:11.42,z:-264.75},{x:-78.7,y:11.98,z:-199.12},{x:-93.9,y:10.93,z:-126.59},{x:-120.24,y:8.56,z:-95.42},{x:-188.91,y:5.51,z:-81.88},{x:-259.55,y:2.58,z:-38.48},{x:-264.75,y:.58,z:30.47},{x:-199.12,y:.02,z:78.7},{x:-126.59,y:1.07,z:93.9},{x:-95.42,y:3.44,z:120.24},{x:-81.88,y:6.49,z:188.91},{x:-38.48,y:9.42,z:259.55},{x:30.47,y:11.42,z:264.75},{x:78.7,y:11.98,z:199.12},{x:93.9,y:10.93,z:126.59}]},Lv={width:11,sampleStep:2,surface:"sand",bankingDeg:0},Pv=[{id:"cp-dune1",name:"First Dune",t:.3,width:13,height:6},{id:"cp-dune2",name:"Second Dune",t:.6,width:13,height:6},{id:"cp-oasis",name:"Oasis",t:.8,width:13,height:6}],Dv=[{id:"sz-hardpack",surface:"dirt",from:0,to:.25,grip:.62},{id:"sz-dunes",surface:"sand",from:.25,to:.75,grip:.55},{id:"sz-oasis",surface:"gravel",from:.75,to:1,grip:.7}],Nv={seed:4693,relief:8,resolution:15,surface:"sand",corridorWidth:44},Iv={color:"#e6c15a",path:"auto"},Uv={density:.26},Fv={schemaVersion:Mv,id:bv,name:Ev,biome:wv,difficulty:Tv,start:Av,finish:Rv,spline:Cv,road:Lv,checkpoints:Pv,surfaces:Dv,terrain:Nv,minimap:Iv,foliage:Uv},Ov=1,zv="mountain-pass",Bv="Mountain Pass",kv="alpine",Gv=5,Hv={position:[246.57,3.34,95.86],headingDeg:179.8},Vv={t:1,gate:{width:12,height:6}},Wv={closed:!0,tension:.6,points:[{x:246.57,y:3.34,z:95.86},{x:246.82,y:1.27,z:36.39},{x:194.79,y:.14,z:-15.22},{x:156.07,y:.16,z:-48.69},{x:164.17,y:1.35,z:-95.49},{x:178.88,y:3.45,z:-167.04},{x:149.08,y:6.06,z:-220.17},{x:83.13,y:8.66,z:-213.83},{x:25.76,y:10.73,z:-174.73},{x:-13.03,y:11.86,z:-166.77},{x:-63.13,y:11.84,z:-202.35},{x:-130.77,y:10.65,z:-224.83},{x:-175.52,y:8.55,z:-187.95},{x:-170.98,y:5.94,z:-115.77},{x:-154.21,y:3.34,z:-59.95},{x:-178.58,y:1.27,z:-26.33},{x:-233.9,y:.14,z:18.28},{x:-254.42,y:.16,z:79.37},{x:-207.53,y:1.35,z:120.71},{x:-135.4,y:3.45,z:126.44},{x:-92.01,y:6.06,z:135.89},{x:-72.68,y:8.66,z:186.95},{x:-36.96,y:10.73,z:250.67},{x:20.47,y:11.86,z:261.93},{x:64.93,y:11.84,z:208.14},{x:85.42,y:10.65,z:146.87},{x:117.96,y:8.55,z:126.32},{x:185.07,y:5.94,z:125.31}]},Xv={width:8,sampleStep:2,surface:"gravel",bankingDeg:3},$v=[{id:"cp-lower",name:"Lower Slopes",t:.2,width:10,height:6},{id:"cp-switch",name:"Switchback",t:.4,width:10,height:6},{id:"cp-summit",name:"Summit",t:.6,width:10,height:6},{id:"cp-descent",name:"Descent",t:.8,width:10,height:6}],qv=[{id:"sz-lower",surface:"gravel",from:0,to:.35,grip:.7},{id:"sz-snowline",surface:"snow",from:.35,to:.7,grip:.5,depth:.05},{id:"sz-descent",surface:"dirt",from:.7,to:1,grip:.65}],Yv={seed:5827,relief:10,resolution:15,surface:"snow",corridorWidth:38},Kv={color:"#cfe3f2",path:"auto"},Zv={density:.18},Jv={schemaVersion:Ov,id:zv,name:Bv,biome:kv,difficulty:Gv,start:Hv,finish:Vv,spline:Wv,road:Xv,checkpoints:$v,surfaces:qv,terrain:Yv,minimap:Kv,foliage:Zv},Qv=1,jv="valley-rally",eS="Valley Rally",tS="valley",nS=3,iS={position:[225.45,.13,15.99],headingDeg:-130.9},sS={t:1,gate:{width:13,height:6}},rS={closed:!0,tension:.5,points:[{x:225.45,y:.13,z:15.99},{x:172.61,y:.22,z:-29.78},{x:155.08,y:1.63,z:-67.87},{x:171.37,y:4.04,z:-131.41},{x:159.31,y:6.9,z:-199.05},{x:99.05,y:9.55,z:-214.12},{x:34.94,y:11.39,z:-180.08},{x:-8.26,y:12,z:-165.03},{x:-58.9,y:11.23,z:-196.17},{x:-127.66,y:9.26,z:-216.21},{x:-170.96,y:6.55,z:-174.54},{x:-164.33,y:3.71,z:-101.69},{x:-155.87,y:1.39,z:-50.35},{x:-193.5,y:.13,z:-13.72},{x:-241.28,y:.22,z:41.63},{x:-229.69,y:1.63,z:100.52},{x:-161.92,y:4.04,z:124.16},{x:-103.13,y:6.9,z:128.86},{x:-77.29,y:9.55,z:167.07},{x:-45.06,y:11.39,z:232.24},{x:12.74,y:12,z:254.44},{x:61.88,y:11.23,z:206.09},{x:85.88,y:9.26,z:145.45},{x:122.93,y:6.55,z:125.51},{x:192.82,y:3.71,z:119.31},{x:243.79,y:1.39,z:78.75}]},aS={width:10,sampleStep:2,surface:"tarmac",bankingDeg:0},oS=[{id:"cp-entry",name:"Valley Entry",t:.3,width:12,height:6},{id:"cp-rapids",name:"Rapids",t:.6,width:12,height:6},{id:"cp-exit",name:"Valley Exit",t:.85,width:12,height:6}],cS=[{id:"sz-road",surface:"tarmac",from:0,to:.4,grip:1},{id:"sz-track",surface:"gravel",from:.4,to:.8,grip:.72},{id:"sz-woods",surface:"dirt",from:.8,to:1,grip:.66}],lS={seed:6911,relief:6,resolution:15,surface:"grass",corridorWidth:36},dS={color:"#e0a34a",path:"auto"},uS={density:.25},hS={schemaVersion:Qv,id:jv,name:eS,biome:tS,difficulty:nS,start:iS,finish:sS,spline:rS,road:aS,checkpoints:oS,surfaces:cS,terrain:lS,minimap:dS,foliage:uS},fS={"alpine-forest.json":{default:X_},"canyon-sprint.json":{default:av},"coastal-cliffs.json":{default:yv},"desert-dunes.json":{default:Fv},"mountain-pass.json":{default:Jv},"valley-rally.json":{default:hS}};function pS(){return Object.entries(fS).map(([n,e])=>({source:n,data:e.default??e})).sort((n,e)=>n.source.localeCompare(e.source))}class mS{circuits=new Map;constructor(e=pS()){for(const t of e){const i=w_(t.data,t.source);if(this.circuits.has(i.id))throw new Error(`duplicate stage id '${i.id}' (from ${t.source})`);this.circuits.set(i.id,i)}if(this.circuits.size===0)throw new Error("no stages found — add a JSON file under src/stage/data/")}get size(){return this.circuits.size}has(e){return this.circuits.has(e)}load(e){const t=this.circuits.get(e);if(!t)throw new Error(`unknown stage: ${e}`);return t}list(){return[...this.circuits.values()].map(e=>({id:e.id,name:e.name,biome:e.biome,difficulty:e.difficulty,lengthM:ii(e.spline,e.road.sampleStep).length,source:e.source})).sort((e,t)=>e.id.localeCompare(t.id))}}const gS={tarmac:4869975,gravel:10259306,dirt:7296058,grass:6257215,water:3108751,sand:14206092,snow:15265522,mud:4930346};function xS(n,e){const t=e.count-1;return n.surfaces.map((i,s)=>{const r=s===n.surfaces.length-1,a=Math.min(Math.round(i.from*t),t),o=r?t:Math.min(Math.round(i.to*t),t);return{id:i.id,surface:i.surface,from:i.from,to:i.to,grip:i.grip,...i.depth!==void 0?{depth:i.depth}:{},startIndex:a,endIndex:Math.max(o,a+(r?0:1))}})}function _S(n,e){const t=Math.min(Math.max(e,0),1);return n.surfaces.find(s=>t>=s.from&&(t<s.to||s.to>=1))?.surface??n.road.surface}function vS(n,e){return n.find(t=>e>=t.startIndex&&e<=t.endIndex)}function SS(n){return n*Math.PI/180}function yS(n,e,t){const i=n.count,s=i*2,r=new Float32Array(s*3),a=new Float32Array(s*3),o=new Float32Array(s*2),l=new Float32Array(s*3),c=e.width/2,d=SS(e.bankingDeg),f=new Fe;for(let g=0;g<i;g+=1){const v=n.positionAt(g),x=new G(n.tangentAt(g).x,n.tangentAt(g).y,n.tangentAt(g).z).normalize(),h=new G(n.normalAt(g).x,n.normalAt(g).y,n.normalAt(g).z).normalize();d!==0&&h.applyAxisAngle(x,d);const _=new G(v.x,v.y,v.z).addScaledVector(h,-c),b=new G(v.x,v.y,v.z).addScaledVector(h,c),S=new G().crossVectors(x,h).normalize(),w=g*2*3,y=w+3;r[w]=_.x,r[w+1]=_.y,r[w+2]=_.z,r[y]=b.x,r[y+1]=b.y,r[y+2]=b.z;for(const A of[w,y])a[A]=S.x,a[A+1]=S.y,a[A+2]=S.z;const m=g*2*2;o[m]=0,o[m+1]=n.distances[g],o[m+2]=1,o[m+3]=n.distances[g];const R=vS(t,g)?.surface??e.surface;f.setHex(gS[R]);for(const A of[w,y])l[A]=f.r,l[A+1]=f.g,l[A+2]=f.b}const u=[];for(let g=0;g<i-1;g+=1){const v=g*2,x=v+1,h=(g+1)*2,_=h+1;u.push(v,h,x),u.push(x,h,_)}const p=new tn;return p.setAttribute("position",new Kt(r,3)),p.setAttribute("normal",new Kt(a,3)),p.setAttribute("uv",new Kt(o,2)),p.setAttribute("color",new Kt(l,3)),p.setIndex(u),p.computeBoundingSphere(),{geometry:p,spans:t,vertexCount:s}}const ws={clear:{id:"clear",label:"Clear",fogNear:90,fogFar:360,fogColor:724499,sunScale:1,ambientScale:1,skyBlend:0,gripMultiplier:1},rain:{id:"rain",label:"Rain",fogNear:40,fogFar:180,fogColor:2764856,sunScale:.55,ambientScale:.9,skyBlend:.5,gripMultiplier:.65},fog:{id:"fog",label:"Fog",fogNear:18,fogFar:110,fogColor:10134701,sunScale:.5,ambientScale:1.1,skyBlend:.7,gripMultiplier:.8},dusk:{id:"dusk",label:"Dusk",fogNear:60,fogFar:260,fogColor:2892096,sunScale:.85,ambientScale:.9,skyBlend:.35,gripMultiplier:.95,forcesTimeOfDay:"dusk"}};function Tu(n){return(ws[n]??ws.clear).gripMultiplier}function Ll(n,e){return(Number.isFinite(n)?n:0)*Tu(e)}function Eo(n){return typeof n=="string"&&jo.includes(n)}const Ur={midday:.5,dusk:.85},MS=[{at:0,background:329485,sunColor:2832988,sunIntensity:.15,sunDirection:[-40,20,30],ambientSky:1779520,ambientGround:658448,ambientIntensity:.25},{at:.15,background:2898778,sunColor:16757370,sunIntensity:.9,sunDirection:[-80,18,40],ambientSky:9413840,ambientGround:3813670,ambientIntensity:.6},{at:.5,background:9422079,sunColor:16773328,sunIntensity:2,sunDirection:[60,90,40],ambientSky:10339583,ambientGround:3813670,ambientIntensity:.85},{at:.85,background:7031406,sunColor:16751964,sunIntensity:1.35,sunDirection:[-70,26,55],ambientSky:11565702,ambientGround:3023926,ambientIntensity:.5},{at:1,background:329485,sunColor:2832988,sunIntensity:.15,sunDirection:[-40,20,30],ambientSky:1779520,ambientGround:658448,ambientIntensity:.25}];function bS(n){return Number.isFinite(n)?n<0?0:n>1?1:n:0}function Mr(n){return typeof n=="number"?bS(n):Ur[n]??Ur.midday}function ES(n){return Math.abs(n-Ur.dusk)<Math.abs(n-Ur.midday)?"dusk":"midday"}function vs(n,e,t){return n+(e-n)*t}const Pl=new Fe,Dl=new Fe,Nl=new Fe;function Hi(n,e,t){return Pl.setHex(n),Dl.setHex(e),Nl.copy(Pl).lerp(Dl,t),Nl.getHex()}function wS(n,e,t){return[vs(n[0],e[0],t),vs(n[1],e[1],t),vs(n[2],e[2],t)]}function TS(n){const e=MS;let t=e[0],i=e[e.length-1];for(let a=0;a<e.length-1;a+=1){const o=e[a],l=e[a+1];if(n>=o.at&&n<=l.at){t=o,i=l;break}}const s=i.at-t.at,r=s>1e-9?(n-t.at)/s:0;return{background:Hi(t.background,i.background,r),sunColor:Hi(t.sunColor,i.sunColor,r),sunIntensity:vs(t.sunIntensity,i.sunIntensity,r),sunDirection:wS(t.sunDirection,i.sunDirection,r),ambientSky:Hi(t.ambientSky,i.ambientSky,r),ambientGround:Hi(t.ambientGround,i.ambientGround,r),ambientIntensity:vs(t.ambientIntensity,i.ambientIntensity,r)}}function Il(n,e="clear"){const t=ws[e]??ws.clear,i=Mr(n),s=TS(i);return{timeOfDay:typeof n=="string"?n:ES(i),dayFraction:i,background:Hi(s.background,t.fogColor,t.skyBlend),sunColor:s.sunColor,sunIntensity:s.sunIntensity*t.sunScale,sunDirection:s.sunDirection,ambientSky:Hi(s.ambientSky,t.fogColor,t.skyBlend*.5),ambientGround:s.ambientGround,ambientIntensity:s.ambientIntensity*t.ambientScale,fogColor:t.fogColor,fogNear:t.fogNear,fogFar:t.fogFar,weather:t.id,gripMultiplier:Tu(t.id)}}function tc(n,e={}){const t=new ou(10339583,3813670,.85),i=new du(16773328,2);i.castShadow=e.shadows??!0;const s=e.shadowMapSize??1024;i.shadow.mapSize.set(s,s),n.add(t),n.add(i),n.add(i.target),n.background instanceof Fe||(n.background=new Fe(724499)),n.fog||(n.fog=new yi(724499,90,360));let r=Mr(e.timeOfDay??"midday"),a=e.weather&&Eo(e.weather)?e.weather:"clear",o=Il(r,a);const l=n.fog,c=n.background;function d(){o=Il(r,a),c.setHex(o.background),l.color.setHex(o.fogColor),l.near=o.fogNear,l.far=o.fogFar,i.color.setHex(o.sunColor),i.intensity=o.sunIntensity,i.position.set(o.sunDirection[0],o.sunDirection[1],o.sunDirection[2]),i.target.position.set(0,0,0),i.target.updateMatrixWorld(),t.color.setHex(o.ambientSky),t.groundColor.setHex(o.ambientGround),t.intensity=o.ambientIntensity,n.background=c,n.fog=l}function f(u){if(!Eo(u))return o;a=u;const p=ws[u].forcesTimeOfDay;return p&&(r=Mr(p)),d(),o}return d(),{scene:n,sun:i,ambient:t,get timeOfDay(){return o.timeOfDay},get weather(){return a},get state(){return o},setTimeOfDay(u){return r=Mr(u),d(),o},setWeather:f,dispose(){n.remove(t),n.remove(i),n.remove(i.target)}}}const AS={forest:{ground:3362858,ridge:7308370,roughness:.96,reliefScale:1.4,ridgeHeight:14},alpine:{ground:5333099,ridge:15002865,roughness:.9,reliefScale:1.8,ridgeHeight:22},coastal:{ground:10129258,ridge:13485732,roughness:1,reliefScale:.7,ridgeHeight:9},valley:{ground:5008186,ridge:9415267,roughness:.97,reliefScale:.9,ridgeHeight:11},canyon:{ground:9067068,ridge:13668448,roughness:1,reliefScale:1.6,ridgeHeight:20},desert:{ground:13215850,ridge:15126422,roughness:1,reliefScale:.8,ridgeHeight:8},tundra:{ground:9412776,ridge:15265522,roughness:.92,reliefScale:1.2,ridgeHeight:15}},wo={maxTriangles:16e3,maxDrawCalls:4},RS=240,Au=.04;function lr(n,e,t){let i=t>>>0^Math.imul(n|0,668265261)^Math.imul(e|0,374761393);return i=Math.imul(i^i>>>15,2246822507),i=Math.imul(i^i>>>13,3266489909),i^=i>>>16,(i>>>0)/4294967296}function To(n){return n*n*(3-2*n)}function CS(n,e,t){const i=Math.floor(n),s=Math.floor(e),r=To(n-i),a=To(e-s),o=lr(i,s,t),l=lr(i+1,s,t),c=lr(i,s+1,t),d=lr(i+1,s+1,t),f=o+(l-o)*r,u=c+(d-c)*r;return f+(u-f)*a}function LS(n,e,t,i=4){let s=0,r=.5,a=1,o=0;for(let l=0;l<i;l+=1)s+=CS(n*a,e*a,t+l*1013)*r,o+=r,r*=.5,a*=2;return o>0?s/o:0}function nc(n,e,t){return Number.isFinite(n)?n<e?e:n>t?t:n:e}function Ul(n,e,t,i,s){const r=t.sampleAtT(i),a=n.road.width/2,o=Math.max(n.terrain.corridorWidth,.001),l=Math.max(0,Math.abs(s)-a),c=nc(l/o,0,1),d=To(c),f=e.ridgeHeight*d,u=n.terrain.relief*e.reliefScale,p=LS(r.position.x*.015+s*.03,r.position.z*.015,n.terrain.seed),g=u*d*(.35+.65*p);return r.position.y-Au+f+g}function PS(n){const e=Math.max(1,Math.ceil((n.count-1)/(RS-1)));return{sections:Math.max(2,Math.floor((n.count-1)/e)+1),stride:e}}function Ru(n,e){const{sections:t}=PS(e);return{sections:t,columns:nc(Math.round(n.terrain.resolution),5,64)}}function Cu(n,e){const{sections:t,columns:i}=Ru(n,e);return{vertices:t*i,triangles:(t-1)*(i-1)*2,drawCalls:1,corridorWidth:n.terrain.corridorWidth*2}}function DS(n,e){const t=AS[n.biome],{sections:i,columns:s}=Ru(n,e),r=n.terrain.corridorWidth,a=i*s,o=new Float32Array(a*3),l=new Float32Array(a*3),c=new Fe(t.ground),d=new Fe(t.ridge),f=new Fe,u=t.ridgeHeight+n.terrain.relief*t.reliefScale;for(let h=0;h<i;h+=1){const _=i===1?0:h/(i-1),b=e.sampleAtT(_);for(let S=0;S<s;S+=1){const w=s===1?.5:S/(s-1),y=-r+2*r*w,m=Ul(n,t,e,_,y),M=(h*s+S)*3;o[M]=b.position.x+b.normal.x*y,o[M+1]=m,o[M+2]=b.position.z+b.normal.z*y;const R=nc((m-(b.position.y-Au))/Math.max(u,.001),0,1);f.copy(c).lerp(d,R),l[M]=f.r,l[M+1]=f.g,l[M+2]=f.b}}const p=[];for(let h=0;h<i-1;h+=1)for(let _=0;_<s-1;_+=1){const b=h*s+_,S=b+1,w=b+s,y=w+1;p.push(b,w,S),p.push(S,w,y)}const g=new tn;g.setAttribute("position",new Kt(o,3)),g.setAttribute("color",new Kt(l,3)),g.setIndex(p),g.computeVertexNormals(),g.computeBoundingSphere();const v=new gn({vertexColors:!0,roughness:t.roughness,metalness:0}),x=new Tt(g,v);return x.name="terrain",x.receiveShadow=!0,{mesh:x,stats:Cu(n,e),appearance:t,surface:n.terrain.surface,sampleHeight:(h,_)=>Ul(n,t,e,h,_)}}function dr(n){n.computeBoundingBox();const e=n.boundingBox,t=e.max.y-e.min.y||1;return n.translate(0,-e.min.y,0),n.scale(1,1/t,1),n.computeBoundingBox(),n}const NS={conifer:()=>dr(new Yo(1,1,7,1)),broadleaf:()=>dr(new Zo(.5,0)),shrub:()=>dr(new Jo(.5,0).scale(1,.8,1)),rock:()=>dr(new Ko(.5,0).scale(1,.45,1))},Fl={forest:{band:.9,species:[{kind:"conifer",color:3104058,height:8,radius:2.2,per100m:46,roughness:.9},{kind:"broadleaf",color:4881478,height:6,radius:2.6,per100m:34,roughness:.85},{kind:"shrub",color:7311167,height:1.2,radius:1.1,per100m:70,roughness:.95}]},alpine:{band:.75,species:[{kind:"conifer",color:2838332,height:10,radius:2,per100m:36,roughness:.9},{kind:"rock",color:9277332,height:1.8,radius:2.4,per100m:26,roughness:.8}]},coastal:{band:.85,species:[{kind:"broadleaf",color:5999182,height:5,radius:2.8,per100m:30,roughness:.85},{kind:"shrub",color:8362578,height:1,radius:1.2,per100m:58,roughness:.95}]},valley:{band:.92,species:[{kind:"broadleaf",color:5406531,height:7,radius:3,per100m:38,roughness:.85},{kind:"shrub",color:7639626,height:1.3,radius:1.2,per100m:66,roughness:.95}]},canyon:{band:.8,species:[{kind:"rock",color:10255196,height:2.6,radius:3,per100m:30,roughness:.82},{kind:"shrub",color:8025154,height:.9,radius:1,per100m:44,roughness:.95}]},desert:{band:.85,species:[{kind:"rock",color:11569758,height:2.2,radius:2.6,per100m:24,roughness:.8},{kind:"shrub",color:9145170,height:.8,radius:.9,per100m:34,roughness:.95}]},tundra:{band:.8,species:[{kind:"conifer",color:3363914,height:6,radius:1.8,per100m:22,roughness:.9},{kind:"rock",color:10133670,height:1.4,radius:2,per100m:30,roughness:.8}]}},IS={conifer:14,broadleaf:20,shrub:8,rock:36},Fn={maxInstancesPerSpecies:1200,maxInstances:3e3,maxDrawCalls:3,maxTriangles:wo.maxTriangles};function Lu(n){return Fl[n]??Fl.valley}function US(n){let e=n>>>0;return()=>{e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}function FS(n,e,t){const i=n.per100m/100*e*t;return Math.max(1,Math.min(Fn.maxInstancesPerSpecies,Math.round(i)))}function Pu(n){return Math.max(0,Math.min(2,n))}function Du(n,e,t){const i=[];let s=Fn.maxInstances;for(const r of n.species){const a=Math.min(FS(r,e,t),s);s-=a,i.push(a)}return{capacities:i,triangles:n.species.map(r=>IS[r.kind]??0)}}function Nu(n,e){let t=0,i=0,s=0;return n.species.forEach((r,a)=>{const o=e.capacities[a];t+=o,i+=o*(e.triangles[a]??0),o>0&&(s+=1)}),{instances:t,triangles:i,drawCalls:s,species:n.species.length}}function OS(n,e){const t=Lu(n.biome),i=Math.max(e.length,1);return Nu(t,Du(t,i,Pu(n.foliage.density)))}function zS(n,e,t){const i=Lu(n.biome),s=Pu(n.foliage.density),r=Math.max(e.length,1),a=n.road.width/2,o=Math.max(n.terrain.corridorWidth,n.road.width+4),l=a+Math.max(1.5,n.road.width*.35),c=Math.max(l,l+(o-l)*i.band),d=new Bn;d.name="foliage";const f=US((n.foliage.seed^2654435769)>>>0),u=Du(i,r,s),p=u.capacities;return i.species.forEach((g,v)=>{const x=NS[g.kind](),h=p[v],_=new gn({color:g.color,roughness:g.roughness,metalness:0,flatShading:!0}),b=new Af(x,_,h);b.name=`foliage:${g.kind}:${v}`,b.count=h,b.castShadow=g.kind!=="shrub"&&g.kind!=="rock",b.receiveShadow=!1,b.frustumCulled=!1;const S=new ut,w=new G,y=new Si,m=new G,M=new G(0,1,0);for(let R=0;R<h;R+=1){const A=h===1?f():(R+f())/h,L=e.sampleAtT(Math.min(.999999,A)),I=(f()<.5?-1:1)*(l+f()*(c-l)),D=t.sampleHeight(Math.min(.999999,A),I),k=g.height*(.75+f()*.5),X=g.radius*(.8+f()*.4);w.set(L.position.x+L.normal.x*I,D,L.position.z+L.normal.z*I),y.setFromAxisAngle(M,f()*Math.PI*2),m.set(X,k,X),S.compose(w,y,m),b.setMatrixAt(R,S)}b.instanceMatrix.needsUpdate=!0,d.add(b)}),{group:d,stats:Nu(i,u),capacities:p}}const Oi={maxTriangles:wo.maxTriangles,maxDrawCalls:wo.maxDrawCalls};function BS(n,e,t="midday"){const i=OS(n,e),s=Cu(n,e),r={triangles:s.triangles+i.triangles,drawCalls:s.drawCalls+i.drawCalls},a=[];return i.instances>Fn.maxInstances&&a.push(`foliage instances ${i.instances} > ${Fn.maxInstances}`),i.drawCalls>Fn.maxDrawCalls&&a.push(`foliage draw calls ${i.drawCalls} > ${Fn.maxDrawCalls}`),i.triangles>Fn.maxTriangles&&a.push(`foliage triangles ${i.triangles} > ${Fn.maxTriangles}`),r.triangles>Oi.maxTriangles&&a.push(`nature triangles ${r.triangles} > ${Oi.maxTriangles} (foliage ${i.triangles} + terrain ${s.triangles})`),r.drawCalls>Oi.maxDrawCalls&&a.push(`nature draw calls ${r.drawCalls} > ${Oi.maxDrawCalls}`),{ok:a.length===0,stageId:n.id,timeOfDay:t,foliage:i,terrain:s,combined:r,limits:{maxTriangles:Oi.maxTriangles,maxDrawCalls:Oi.maxDrawCalls,foliageMaxTriangles:Fn.maxTriangles},violations:a}}const kS=4;function GS(n,e,t){return Number.isFinite(n)?n<e?e:n>t?t:n:e}function ic(n,e,t=kS){const i=n.road.width/2+Math.max(0,t),s=Math.max(e.count-1,1);function r(o,l){let c=0,d=1/0;for(let v=0;v<e.count;v+=1){const x=e.positionAt(v),h=o-x.x,_=l-x.z,b=h*h+_*_;b<d&&(d=b,c=v)}const f=c/s,u=e.sampleAtT(f),p=(o-u.position.x)*u.normal.x+(l-u.position.z)*u.normal.z,g=Math.atan2(u.tangent.x,u.tangent.z);return{t:f,lateral:p,position:u.position,normal:u.normal,heading:g}}function a(o,l,c){const d=r(o,l),f=d.lateral;if(Math.abs(f)<=i+1e-9)return{contained:!1,lateral:f,limit:i,impact:1,position:{x:o,y:d.position.y,z:l},t:d.t};const u=f>=0?1:-1,p=Math.abs(f)-i,g=GS(1-p/Math.max(i,1),.25,.9);return{contained:!0,lateral:f,limit:i,impact:g,position:{x:d.position.x+d.normal.x*u*i,y:d.position.y,z:d.position.z+d.normal.z*u*i},t:d.t}}return{halfWidth:i,shoulder:Math.max(0,t),project:r,resolve:a,apply(o){const l=o.getState(),c=a(l.x,l.z,l.yaw);return c.contained&&o.setState({x:c.position.x,z:c.position.z,vLat:0,vLong:l.vLong*c.impact}),c}}}function HS(n,e=1){if(n.length===0)return"";const t=n.map(a=>({x:a.x*e,y:a.y*e})),[i,...s]=t,r=s.map(a=>`L ${a.x.toFixed(4)} ${a.y.toFixed(4)}`);return`M ${i.x.toFixed(4)} ${i.y.toFixed(4)} ${r.join(" ")}`.trim()}function VS(n,e){const t=n.path==="auto"?L_(e):wu(n.path);return{points:t,d:HS(t)}}const WS=3718648,XS=15911244,$S=16317180;function br(n,e,t,i){const s=new Tt(new An(n,e,t),new gn({color:i,roughness:.6,metalness:.05}));return s.castShadow=!0,s.receiveShadow=!0,s}function Ol(n,e,t){const i=new Bn,s=Math.max(.18,n*.03),r=br(s,e,s,t);r.position.set(-n/2,e/2,0);const a=br(s,e,s,t);a.position.set(n/2,e/2,0);const o=br(n+s,s,s,t);return o.position.set(0,e,0),i.add(r,a,o),i}function Iu(n){return Math.atan2(n.x,n.z)}function zl(n,e,t,i,s){const r=e.sampleAtT(t.t);return{id:t.id,name:t.name,index:i,kind:s,t:t.t,position:r.position,heading:Iu(r.tangent),width:t.width,height:t.height,surface:_S(n,t.t)}}function Fr(n){const e=ii(n.spline,n.road.sampleStep),t=BS(n,e,"midday");if(!t.ok)throw new Error(`stage ${n.id} exceeds the nature budget: ${t.violations.join("; ")}`);const i=xS(n,e),s=yS(e,n.road,i),r=new Bn;r.name=`stage:${n.id}`;const a=DS(n,e);r.add(a.mesh);const o=new Tt(s.geometry,new gn({vertexColors:!0,roughness:.95,metalness:0}));o.name="road",o.receiveShadow=!0,r.add(o);const l=e.sampleAtT(0),c=br(n.road.width,.05,.6,$S);c.name="start-line",c.position.set(l.position.x,l.position.y+.03,l.position.z),c.rotation.y=Iu(l.tangent),r.add(c);const d=[];n.checkpoints.forEach((h,_)=>{const b=zl(n,e,h,_,"checkpoint"),S=Ol(h.width,h.height,WS);S.name=`gate:${h.id}`,S.position.set(b.position.x,b.position.y,b.position.z),S.rotation.y=b.heading,r.add(S),d.push(b)});const f=zl(n,e,{id:"finish",name:"Finish",t:n.finish.t,width:n.finish.gate.width,height:n.finish.gate.height},d.length,"finish"),u=Ol(n.finish.gate.width,n.finish.gate.height,XS);u.name="gate:finish",u.position.set(f.position.x,f.position.y,f.position.z),u.rotation.y=f.heading,r.add(u),d.push(f);const p=zS(n,e,a);r.add(p.group),r.updateMatrixWorld(!0);const g=new ni().setFromObject(r),v=VS(n.minimap,e),x=ic(n,e);return{circuit:n,group:r,gates:d,surfaces:i,road:o,terrain:a,foliage:p,containment:x,bounds:g,minimap:v}}function Or(n){n.group.traverse(e=>{const t=e;t.geometry&&t.geometry.dispose();const i=t.material;if(Array.isArray(i))for(const s of i)s.dispose();else i&&i.dispose()}),n.group.clear()}function Gi(n){return n.map(e=>({id:e.id,x:e.position.x,z:e.position.z,heading:e.heading,width:e.width}))}const qS=18,YS=20,KS=3;function ZS(n,e){const i=[...n.checkpoints].sort((s,r)=>s.t-r.t).map(s=>({checkpointId:s.id,time:Math.round(Math.max(0,Math.min(1,s.t))*e*1e3)/1e3}));return i.push({checkpointId:"finish",time:e}),i}function Uu(n,e=500,t){const i=Math.max(YS,e/qS),s=t!==void 0?Math.max(1,Math.floor(t)):n.spline.closed?KS:1,r=[...n.checkpoints].sort((a,o)=>a.t-o.t).map((a,o)=>({id:a.id,index:o,name:a.name}));return{id:n.id,name:n.name,checkpoints:r,finishId:"finish",countdownSeconds:3,penaltySeconds:5,maxPenalties:3,laps:s,opponents:[{name:"Vega",time:Math.round(i*.9*10)/10},{name:"Kovač",time:Math.round(i*1*10)/10},{name:"Rustad",time:Math.round(i*1.1*10)/10}],referenceSplits:ZS(n,i)}}function Bl(n,e){const t=e.spline.points,i=t[0],s=t[1]??t[0],r=new G(s.x-i.x,0,s.z-i.z);r.lengthSq()<1e-6&&r.set(0,0,1),r.normalize(),n.position.set(i.x-r.x*22,i.y+11,i.z-r.z*22),n.lookAt(i.x+r.x*12,i.y+1,i.z+r.z*12)}function JS(n,e,t={}){const i=new Br;i.background=new Fe(724499),i.fog=new yi(724499,80,320);const s=new qt(55,1,.1,3e3),r=tc(i,{shadowMapSize:1024}),a=n.list()[0].id;let o=Fr(n.load(a));i.add(o.group),r.setWeather(o.circuit.weather),Bl(s,o.circuit);let l=!1,c=null;function d(){c?.dispose(),c=t.player?t.player({scene:i,camera:s,world:o,circuit:o.circuit,spline:ii(o.circuit.spline,o.circuit.road.sampleStep),weather:()=>r.weather}):null}return d(),{scene:i,camera:s,get current(){return o.circuit},get world(){return o},get sky(){return r},get player(){return c},load(f){if(l)throw new Error("stage scene is disposed");const u=n.load(f);return u.id===o.circuit.id||(i.remove(o.group),Or(o),o=Fr(u),i.add(o.group),r.setWeather(u.weather),Bl(s,u),d()),u},update(f){c?.update(f)},interpolate(f){c?.interpolate(f)},resize(f,u){const p=f>0?f:1,g=u>0?u:1;s.aspect=p/g,s.updateProjectionMatrix()},dispose(){l||(l=!0,c?.dispose(),c=null,Or(o),r.dispose(),i.clear())}}}function QS(n){let e=0;for(const t of n)e+=t.delta;return e}function jS(n,e,t){const i=[{name:n,time:e,isPlayer:!0},...t.map(o=>({name:o.name,time:o.time,isPlayer:!1}))].sort((o,l)=>o.time-l.time),s=[];let r=Number.NEGATIVE_INFINITY,a=0;return i.forEach((o,l)=>{o.time!==r&&(a=l+1),r=o.time,s.push({...o,position:a})}),s}function ey(n){return n.find(e=>e.isPlayer)?.position??null}function ty(n,e){let t=1;for(const i of e)i.time<n&&(t+=1);return t}function Ao(n,e){if(!n)return null;const t=n.find(i=>i.checkpointId===e);return t?t.time:null}function Fu(n,e){const t=Ao(e,n.checkpointId);return t===null?null:n.time-t}function Ou(n){const e=Number.isFinite(n)&&n>0?n:0;return String(Math.round(e))}function ny(n){const e=Number.isFinite(n)?n:0,t=Math.round(e*1e3);if(t===0)return"0.000";const i=t>0?"+":"-",s=Math.abs(t),r=Math.floor(s/1e3),a=s%1e3;return`${i}${r}.${String(a).padStart(3,"0")}`}function $t(n){const e=Number.isFinite(n)&&n>0?n:0,t=Math.round(e*1e3),i=Math.floor(t/6e4),s=Math.floor(t%6e4/1e3),r=t%1e3;return`${i}:${String(s).padStart(2,"0")}.${String(r).padStart(3,"0")}`}const iy=1,Ta=1e-9;function sy(n,e){return!Number.isFinite(n)||n<=0?0:Math.min(n,e)}function kl(n){return Number.isFinite(n)?Math.min(1,Math.max(0,n)):0}class zu{maxDelta;playerName;_phase="stage_select";_stage=null;_countdownRemaining=0;_elapsed=0;_nextIndex=0;_splits=[];_lastSplitTime=0;_penaltySeconds=0;_missedCount=0;_result=null;_laps=1;_currentLap=1;_completedLaps=0;_lapStartTime=0;_lapTimes=[];constructor(e={}){if(this.maxDelta=e.maxDelta??iy,!(this.maxDelta>0))throw new Error("maxDelta must be > 0");this.playerName=e.playerName??"You"}get phase(){return this._phase}get stage(){return this._stage}get totalLaps(){return this._laps}get currentLap(){return this._currentLap}get completedLaps(){return this._completedLaps}get lapTimes(){return[...this._lapTimes]}get elapsed(){return this._elapsed}get inputEnabled(){return this._phase==="racing"}get countdownRemaining(){return this._phase==="countdown"?Math.max(0,Math.ceil(this._countdownRemaining-Ta)):0}get nextCheckpoint(){return!this._stage||this._phase!=="racing"?null:this._stage.checkpoints[this._nextIndex]??null}get missedCount(){return this._missedCount}get penaltySeconds(){return this._penaltySeconds}get result(){return this._result}get lastSplit(){return this._splits[this._splits.length-1]??null}get _currentLapLastSplit(){for(let e=this._splits.length-1;e>=0;e-=1){const t=this._splits[e];if((t.lap??1)===this._currentLap)return t}return null}get progressRatio(){if(this._phase==="finished")return 1;if(!this._stage)return 0;const e=this._currentLapLastSplit;if(!e)return 0;const t=this._stage.referenceSplits,i=Ao(t,this._stage.finishId),s=Ao(t,e.checkpointId);if(i!==null&&s!==null&&i>0)return kl(s/i);const r=this._stage.checkpoints.length+1;return kl((e.index+1)/r)}get projectedPosition(){if(!this._stage||this._phase!=="racing"||!this._currentLapLastSplit)return null;const e=this.progressRatio;if(!(e>0))return null;const t=this._elapsed-this._lapStartTime,i=t/e,s=this._laps-this._currentLap+1,r=this._elapsed-t+s*i;return ty(r,this._stage.opponents)}startStage(e){this._phase==="countdown"||this._phase==="racing"||(this._stage=e,this._laps=Number.isFinite(e.laps)?Math.max(1,Math.floor(e.laps)):1,this._enterCountdown())}update(e){const t=sy(e,this.maxDelta);if(t!==0){if(this._phase==="countdown"){this._countdownRemaining-=t,this._countdownRemaining<=Ta&&this._enterRacing();return}this._phase==="racing"&&(this._elapsed+=t)}}crossGate(e){if(this._phase!=="racing"||!this._stage)return;const t=this._stage;if(e===t.finishId){this._completedLaps+1<this._laps?this._completeLap():this._finishRun();return}const i=t.checkpoints.find(s=>s.id===e);i&&(i.index<this._nextIndex||(this._applyMissesUpTo(i.index),this._phase==="racing"&&(this._recordSplit(i.id,i.index),this._nextIndex=i.index+1)))}finish(){this._phase==="racing"&&this._finishRun()}restart(){if(!this._stage){this._phase="stage_select";return}this._enterCountdown()}quit(){this._stage=null,this._phase="stage_select",this._resetRunState()}_enterCountdown(){this._resetRunState(),this._phase="countdown",this._countdownRemaining=this._stage?.countdownSeconds??0,this._countdownRemaining<=Ta&&this._enterRacing()}_enterRacing(){this._phase="racing",this._elapsed=0,this._lastSplitTime=0}_resetRunState(){this._countdownRemaining=0,this._elapsed=0,this._nextIndex=0,this._splits=[],this._lastSplitTime=0,this._penaltySeconds=0,this._missedCount=0,this._result=null,this._currentLap=1,this._completedLaps=0,this._lapStartTime=0,this._lapTimes=[]}_applyMissesUpTo(e){const t=this._stage;if(t){for(;this._nextIndex<e;)this._nextIndex+=1,this._missedCount+=1,this._penaltySeconds+=t.penaltySeconds;this._missedCount>t.maxPenalties&&(this._phase="invalidated",this._result=this._buildResult(!1))}}_recordSplit(e,t){this._splits.push({checkpointId:e,index:t,delta:this._elapsed-this._lastSplitTime,time:this._elapsed,lap:this._currentLap}),this._lastSplitTime=this._elapsed}_completeLap(){const e=this._stage;e&&(this._applyMissesUpTo(e.checkpoints.length),this._phase==="racing"&&(this._recordSplit(e.finishId,e.checkpoints.length),this._lapTimes.push(this._elapsed-this._lapStartTime),this._lapStartTime=this._elapsed,this._completedLaps+=1,this._currentLap+=1,this._nextIndex=0))}_finishRun(){const e=this._stage;e&&(this._applyMissesUpTo(e.checkpoints.length),this._phase==="racing"&&(this._recordSplit(e.finishId,e.checkpoints.length),this._lapTimes.push(this._elapsed-this._lapStartTime),this._completedLaps=this._laps,this._currentLap=this._laps,this._phase="finished",this._result=this._buildResult(!0)))}_buildResult(e){const t=QS(this._splits)+this._penaltySeconds;if(!e)return{valid:!1,totalTime:t,splits:[...this._splits],penaltySeconds:this._penaltySeconds,missedCount:this._missedCount,position:null,standings:[],laps:this._completedLaps,lapTimes:[...this._lapTimes]};const i=jS(this.playerName,t,this._stage?.opponents??[]);return{valid:!0,totalTime:t,splits:[...this._splits],penaltySeconds:this._penaltySeconds,missedCount:this._missedCount,position:ey(i),standings:i,laps:this._completedLaps,lapTimes:[...this._lapTimes]}}}class ry{stage;controller;listeners=new Set;lastPhase;constructor(e,t={}){this.stage=e,this.controller=new zu(t),this.lastPhase=this.controller.phase}get phase(){return this.controller.phase}get result(){return this.controller.result}subscribe(e){return this.listeners.add(e),e(this.controller),()=>{this.listeners.delete(e)}}start(){this.controller.startStage(this.stage),this.syncPhase(!0)}startWith(e){this.stage=e,this.controller.startStage(e),this.syncPhase(!0)}update(e){this.controller.update(e),this.syncPhase(!1)}crossGate(e){this.controller.crossGate(e),this.syncPhase(!1)}restart(){this.controller.restart(),this.syncPhase(!0)}quit(){this.controller.quit(),this.syncPhase(!0)}syncPhase(e){if(e||this.controller.phase!==this.lastPhase){this.lastPhase=this.controller.phase;for(const t of this.listeners)t(this.controller)}}}const Gl=5e-4;function ay(n,e){if(n.length===0)return null;if(!Number.isFinite(e))return{x:n[0].x,y:n[0].y};const t=Math.min(1,Math.max(0,e)),i=Math.round(t*(n.length-1)),s=n[i];return{x:s.x,y:s.y}}function oy(n){return n<-Gl?"ahead":n>Gl?"behind":"even"}function cy(n){return n==="ahead"?"▼":n==="behind"?"▲":"="}function Hl(n){return n===null?"P–":`P${n}`}const ly=[45,85,125,165,205];function dy(n){if(!Number.isFinite(n)||n<1)return 0;let e=1;for(const t of ly)n>=t&&(e+=1);return e}function uy(n){return n<=0?"N":String(n)}function hy(n){return Number.isFinite(n)?n<0?0:n>1?1:n:0}function fy(n,e,t=[]){const i=n.phase,s=e?Ou(e.speedKmh):"–",r=e?uy(dy(e.speedKmh)):"–",a=n.elapsed+n.penaltySeconds,o=$t(a),l=n.nextCheckpoint?.name??"to finish",c=e?.progressRatio??n.progressRatio,d=ay(t,c),f=Number.isFinite(c)?hy(c):null,u=f===null?"—":`${Math.round(f*100)}%`,p=n.lastSplit,g=p?Fu(p,n.stage?.referenceSplits):null,v=g===null?null:(()=>{const w=oy(g);return{text:ny(g),direction:w,glyph:cy(w)}})(),x=n.result,h=(i==="finished"||i==="invalidated")&&x?.valid===!0,_=i==="racing"?n.projectedPosition:h?x.position:null,b=i==="finished"||i==="invalidated"?h?Hl(x.position):"P–":Hl(_);return{phase:i,speedText:s,gearText:r,progressText:u,progressFraction:f,timeText:o,positionText:b,nextText:l,split:v,progress:i==="racing"?d:null,srSummary:py(i,e,o,b,l,v,h,x?.totalTime),srKey:my(i,n,e,b,h)}}function py(n,e,t,i,s,r,a,o){if(n==="stage_select")return"Stage select. Choose a stage and press Start.";if(n==="countdown")return"Countdown. Get ready.";if(n==="finished"||n==="invalidated")return a?`Finished. Position ${i.replace("P","")}, total time ${$t(o??0)}.`:"Run invalidated. Too many checkpoints missed.";const l=e?`Speed ${Ou(e.speedKmh)} kilometres per hour.`:"Speed unknown.",c=[`Racing. Time ${t}.`,`Position ${i==="P–"?"unknown":i.replace("P","")}.`,l,`Next gate ${s}.`];return r&&c.push(r.direction==="ahead"?`Ahead of pace by ${r.text.replace("-","")} seconds.`:r.direction==="behind"?`Behind pace by ${r.text.replace("+","")} seconds.`:"On pace."),c.join(" ")}function my(n,e,t,i,s){if(n==="finished"||n==="invalidated")return`${n}|${s?e.result?.position??"":"invalid"}`;const r=e.lastSplit?.index??-1,a=Math.floor((e.elapsed+e.penaltySeconds)/5),o=t&&Number.isFinite(t.speedKmh)?t.speedKmh:-1,l=Math.round(o/20);return`${n}|${r}|${i}|${a}|${l}`}function gy(n,e=3){if(!n||!n.hasNotes)return{visible:!1,nextCall:"",nextDistance:"",following:[],hasNext:!1,srText:""};const t=n.next,i=n.upcoming.slice(1,1+Math.max(0,e)).map(r=>r.call);if(!t)return{visible:!0,nextCall:"Clear",nextDistance:"",following:i,hasNext:!1,srText:"No notes ahead."};const s=Math.max(0,Math.round(n.nextDistance??0));return{visible:!0,nextCall:t.call,nextDistance:`${s} m`,following:i,hasNext:!0,srText:`Next note ${t.call} in ${s} metres.`}}const Vl="apex-shell-tokens",xy=`:root {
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
`;function es(n){const e=n??(typeof document<"u"?document:void 0);if(!e||!e.head||e.getElementById(Vl))return;const t=e.createElement("style");t.id=Vl,t.textContent=xy,e.head.append(t)}const _y=`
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
`;function Ee(n,e,t){const i=document.createElement(n);return e&&(i.className=e),t!==void 0&&(i.textContent=t),i}const vy="http://www.w3.org/2000/svg";function Aa(n,e){const t=document.createElementNS(vy,n);return e&&t.setAttribute("class",e),t}class Sy{handlers;root;selectPanel;countdownPanel;livePanel;minimapPanel;speedPanel;pacePanel;paceCallNode;paceDistanceNode;paceFollowingNode;paceVoiceButton;paceSrNode;resultsPanel;timeNode;livePosNode;nextNode;splitNode;speedNode;gearNode;progressFill;progressPct;mapPath;mapDot;countdownNode;srNode;resultsBody;posNode;keyListener;minimap=null;telemetry=null;paceSource=null;voiceAvailable=!1;voiceEnabled=!1;voiceToggle=null;lastPaceSr="";lastSrKey="";lastSplitIndex=-1;stageSelectEnabled=!0;keyboardEnabled=!0;constructor(e){this.handlers=e,es(document);const t=Ee("style");t.textContent=_y,this.root=Ee("div","apex-hud apex-shell"),this.root.setAttribute("data-testid","apex-hud"),this.selectPanel=Ee("div","apex-panel apex-select");const i=Ee("h1","apex-title","APEX RALLY"),s=Ee("p","apex-sub","Stage select"),r=Ee("button","apex-btn","Start stage");r.addEventListener("click",()=>this.handlers.onStart()),this.selectPanel.append(i,s,r),this.countdownPanel=Ee("div","apex-panel apex-countdown"),this.countdownNode=Ee("div",void 0,"3"),this.countdownPanel.append(this.countdownNode),this.livePanel=Ee("div","apex-panel apex-live"),this.timeNode=Ee("div","apex-time","0:00.000"),this.livePosNode=Ee("div","apex-row apex-pos","P–"),this.nextNode=Ee("div","apex-row",""),this.splitNode=Ee("span","apex-split apex-hide","");const a=Ee("div","apex-progress");a.setAttribute("aria-hidden","true"),this.progressFill=Ee("div","apex-progress__fill"),a.append(this.progressFill);const o=Ee("div","apex-progress__label");o.append(Ee("span",void 0,"Route")),this.progressPct=Ee("span","apex-pct","0%"),o.append(this.progressPct),this.livePanel.append(this.timeNode,this.livePosNode,this.nextNode,this.splitNode,a,o),this.minimapPanel=Ee("div","apex-panel apex-minimap");const l=Aa("svg");l.setAttribute("viewBox","0 0 1 1"),l.setAttribute("preserveAspectRatio","xMidYMid meet"),l.setAttribute("aria-hidden","true"),l.setAttribute("focusable","false"),this.mapPath=Aa("path","apex-map-path"),this.mapDot=Aa("circle","apex-map-dot"),this.mapDot.setAttribute("r","0.045"),l.append(this.mapPath,this.mapDot),this.minimapPanel.append(l),this.speedPanel=Ee("div","apex-panel apex-speed");const c=Ee("div","apex-speed__row"),d=Ee("div");this.speedNode=Ee("span","apex-speed-value","0");const f=Ee("div","apex-speed-unit","km/h");d.append(this.speedNode,f);const u=Ee("div","apex-gear");this.gearNode=Ee("div","apex-gear__value","N");const p=Ee("div","apex-gear__unit","Gear");u.append(this.gearNode,p),c.append(d,u),this.speedPanel.append(c),this.pacePanel=Ee("div","apex-panel apex-notes apex-hide");const g=Ee("div","apex-notes-caption","Pace notes");this.paceCallNode=Ee("div","apex-notes-call",""),this.paceDistanceNode=Ee("div","apex-notes-distance",""),this.paceFollowingNode=Ee("div","apex-notes-following",""),this.paceVoiceButton=Ee("button","apex-notes-voice","Voice: off"),this.paceVoiceButton.setAttribute("type","button"),this.paceVoiceButton.setAttribute("aria-pressed","false"),this.paceVoiceButton.addEventListener("click",()=>this.toggleVoice()),this.pacePanel.append(g,this.paceCallNode,this.paceDistanceNode,this.paceFollowingNode,this.paceVoiceButton),this.resultsPanel=Ee("div","apex-panel apex-results");const v=Ee("h2",void 0,"Stage result");this.posNode=Ee("p","apex-pos","");const x=Ee("table","apex-table"),h=Ee("thead"),_=Ee("tr");_.append(Ee("th",void 0,"Gate"),Ee("th",void 0,"Split"),Ee("th",void 0,"Time")),h.append(_),this.resultsBody=Ee("tbody"),x.append(h,this.resultsBody);const b=Ee("button","apex-btn","Restart");b.addEventListener("click",()=>this.handlers.onRestart());const S=Ee("button","apex-btn","Next stage");S.addEventListener("click",()=>this.handlers.onNextStage());const w=Ee("button","apex-btn secondary","Quit to stage select");w.addEventListener("click",()=>this.handlers.onQuit());const y=Ee("div","apex-help","keys: W/A/S/D or arrows drive · R restart · Q quit · V voice");this.resultsPanel.append(v,this.posNode,x,b,S,w,y),this.srNode=Ee("div","apex-sr"),this.srNode.setAttribute("role","status"),this.srNode.setAttribute("aria-live","polite"),this.srNode.setAttribute("aria-atomic","true"),this.paceSrNode=Ee("div","apex-sr"),this.paceSrNode.setAttribute("role","status"),this.paceSrNode.setAttribute("aria-live","polite"),this.paceSrNode.setAttribute("aria-atomic","true"),this.root.append(t,this.selectPanel,this.countdownPanel,this.livePanel,this.minimapPanel,this.speedPanel,this.pacePanel,this.resultsPanel,this.srNode,this.paceSrNode),this.keyListener=m=>this.onKey(m)}mount(e){e.append(this.root),document.addEventListener("keydown",this.keyListener)}dispose(){document.removeEventListener("keydown",this.keyListener),this.root.remove()}setTelemetry(e){this.telemetry=e}setStageSelectEnabled(e){this.stageSelectEnabled=e}setKeyboardEnabled(e){this.keyboardEnabled=e}setMinimap(e){this.minimap=e;const t=e!==null&&e.points.length>0;this.minimapPanel.classList.toggle("apex-hide",!t),t&&this.mapPath.setAttribute("d",e.d)}setPaceNotes(e){this.paceSource=e,e===null&&(this.pacePanel.classList.add("apex-hide"),this.paceSrNode.textContent="",this.lastPaceSr="")}setVoice(e){this.voiceAvailable=e?.available??!1,this.voiceEnabled=e?.enabled??!1,this.voiceToggle=e?.onToggle??null,this.paceVoiceButton.classList.toggle("apex-hide",!this.voiceAvailable),this.syncVoiceButton()}syncVoiceButton(){this.paceVoiceButton.textContent=this.voiceEnabled?"Voice: on":"Voice: off",this.paceVoiceButton.setAttribute("aria-pressed",this.voiceEnabled?"true":"false")}toggleVoice(){this.voiceAvailable&&(this.voiceEnabled=!this.voiceEnabled,this.syncVoiceButton(),this.voiceToggle?.(this.voiceEnabled))}render(e){const t=e.phase;this.root.dataset.phase=t,this.toggle(this.selectPanel,t==="stage_select"&&this.stageSelectEnabled),this.toggle(this.countdownPanel,t==="countdown"),this.toggle(this.livePanel,t==="racing"),this.toggle(this.minimapPanel,t==="racing"&&this.minimap!==null),this.toggle(this.speedPanel,t==="racing"),this.toggle(this.pacePanel,!1),this.toggle(this.resultsPanel,t==="finished"||t==="invalidated");const i=fy(e,this.telemetry?this.telemetry():null,this.minimap?.points??[]);if(t==="countdown"){const s=e.countdownRemaining;this.countdownNode.textContent=s>0?String(s):"GO",this.countdownNode.classList.toggle("apex-go",s<=0)}if(t==="racing"){this.timeNode.textContent=i.timeText,this.livePosNode.textContent=i.positionText,this.nextNode.textContent=`next: ${i.nextText}`,e.missedCount>0&&this.nextNode.append(Ee("span","apex-bad",` · +${$t(e.penaltySeconds)} (${e.missedCount} missed)`)),this.speedNode.textContent=i.speedText,this.gearNode.textContent=i.gearText;const s=i.progressFraction===null?0:Math.round(i.progressFraction*100);this.progressFill.style.width=`${s}%`,this.progressPct.textContent=i.progressText;const r=this.paceSource?this.paceSource():null,a=gy(r);this.toggle(this.pacePanel,a.visible),a.visible&&(this.paceCallNode.textContent=a.nextCall,this.paceDistanceNode.textContent=a.nextDistance,this.paceFollowingNode.textContent=a.following.length?`then ${a.following.join(" · ")}`:"",a.srText!==this.lastPaceSr&&(this.lastPaceSr=a.srText,this.paceSrNode.textContent=a.srText));const o=e.lastSplit?.index??-1;i.split?(this.splitNode.textContent=`${i.split.glyph} ${i.split.text}`,this.splitNode.className=`apex-split ${i.split.direction}`,this.splitNode.setAttribute("aria-label",i.split.direction==="ahead"?`Ahead of pace by ${i.split.text.replace("-","")} seconds`:i.split.direction==="behind"?`Behind pace by ${i.split.text.replace("+","")} seconds`:"On pace"),o!==this.lastSplitIndex&&this.splitNode.offsetWidth):(this.splitNode.className="apex-split apex-hide",this.splitNode.textContent="",this.splitNode.removeAttribute("aria-label")),this.lastSplitIndex=o,i.progress&&(this.mapDot.setAttribute("cx",String(i.progress.x)),this.mapDot.setAttribute("cy",String(i.progress.y))),this.mapDot.classList.toggle("apex-hide",i.progress===null)}(t==="finished"||t==="invalidated")&&e.result&&this.renderResults(e),i.srKey!==this.lastSrKey&&(this.lastSrKey=i.srKey,this.srNode.textContent=i.srSummary)}renderResults(e){const t=e.result,i=e.stage?.finishId??"finish";this.resultsBody.replaceChildren();for(const r of t.splits){const a=Ee("tr"),o=r.checkpointId===i?"Finish":r.checkpointId,l=Ee("td"),c=Fu(r,e.stage?.referenceSplits);if(c!==null){const d=Ee("span",`apex-splitbar ${c<0?"ahead":c>0?"behind":""}`),f=Math.min(96,Math.max(2,Math.round(Math.abs(c)*12)));d.style.width=`${f}px`,d.setAttribute("aria-hidden","true"),l.append(d,document.createTextNode(" "+$t(r.delta)))}else l.textContent=$t(r.delta);a.append(Ee("td",void 0,o),l,Ee("td",void 0,$t(r.time))),this.resultsBody.append(a)}if(t.penaltySeconds>0){const r=Ee("tr","apex-bad");r.append(Ee("td",void 0,`Penalties (${t.missedCount})`),Ee("td",void 0,`+${$t(t.penaltySeconds)}`),Ee("td",void 0,"+"+$t(t.penaltySeconds))),this.resultsBody.append(r)}const s=Ee("tr","apex-total");s.append(Ee("td",void 0,"Total"),Ee("td",void 0,""),Ee("td",void 0,$t(t.totalTime))),this.resultsBody.append(s);for(const r of t.standings){const a=Ee("tr",r.isPlayer?"me":void 0),o=`${r.position}. ${r.name}`;a.append(Ee("td",void 0,o),Ee("td",void 0,""),Ee("td",void 0,$t(r.time))),this.resultsBody.append(a)}t.valid&&t.position!==null?(this.posNode.textContent=`P${t.position} · ${$t(t.totalTime)}`,this.posNode.classList.remove("invalid")):(this.posNode.textContent="Run invalidated — too many missed checkpoints",this.posNode.classList.add("invalid"))}onKey(e){if(!this.keyboardEnabled||e.repeat)return;const t=e.key.toLowerCase();if(t==="q"){this.handlers.onQuit();return}if(t==="r"){this.handlers.onRestart();return}if(t==="v"){this.toggleVoice();return}if(t==="enter"||t===" "){const i=this.root.dataset.phase;this.stageSelectEnabled&&(i==="stage_select"||i===void 0)&&this.handlers.onStart();return}}toggle(e,t){e.classList.toggle("apex-hide",!t)}}const yy=15,My=16,by=25,Ey=40,Wl=320,wy=.6;function sc(n,e,t){return Number.isFinite(n)?Math.min(t,Math.max(e,n)):e}function Xl(n){return sc(n,0,1)}function $l(n,e,t){return n+(e-n)*t}function Ty(n){const e=Math.abs(n);return e>=150?6:e>=100?5:e>=70?4:e>=45?3:e>=25?2:1}function Ay(n,e,t){return Math.abs(e)>=130?`Hairpin ${n}`:`${n==="right"?"Right":"Left"} ${t}`}function ql(n){return(n+540)%360-180}function Ry(n,e){const t=n.tangentAt(e);return Math.atan2(t.x,t.z)*180/Math.PI}function Cy(n,e,t){if(n.count<3)return[];const s=n.length/(n.count-1),r=Math.max(1,Math.round(t/(s>1e-6?s:1)));if(n.count<=2*r)return[];const a=new Float64Array(n.count);for(let v=0;v<n.count;v+=1)a[v]=Ry(n,v);const o=new Float64Array(n.count);for(let v=r;v<=n.count-1-r;v+=1)o[v]=ql(a[v+r]-a[v-r]);const l=[];let c=-1,d=-1,f=-1,u=0,p=0;const g=()=>{if(c<0)return;const v=ql(a[d+r]-a[c-r]),x=v!==0?v:p*Math.abs(o[f]);l.push({peakIndex:f,angleDeg:sc(x,-180,180)}),c=-1,d=-1,f=-1,u=0,p=0};for(let v=r;v<=n.count-1-r;v+=1){const x=Math.abs(o[v]);if(!(x>=e)){g();continue}const _=Math.sign(o[v]);c<0?(c=v,p=_):_!==p&&v-d>r&&(g(),c=v,p=_),d=v,x>u&&(u=x,f=v)}return g(),l}function Ly(n,e={}){if(!n||n.count<2||!(n.length>0))return[];const t=e.thresholdDeg??yy,i=e.windowMetres??My,s=Math.max(0,e.minSpacing??by),r=Math.max(0,e.labelTolerance??Ey),a=e.checkpoints??[],l=Cy(n,t,i).sort((f,u)=>n.distances[f.peakIndex]-n.distances[u.peakIndex]).map(f=>{const u=sc(f.angleDeg,-180,180),p=u>=0?"right":"left",g=Ty(u),v=n.distances[f.peakIndex],x=n.ts[f.peakIndex];let h=null,_=r;for(const b of a){const S=n.distanceAtT(b.t),w=Math.abs(S-v);w<=_&&(_=w,h=b.name)}return{distance:v,t:x,direction:p,severity:g,angleDeg:u,label:h,call:Ay(p,u,g)}}),c=[];for(const f of l){const u=c[c.length-1];if(u&&f.distance-u.distance<s){f.severity>u.severity&&(c[c.length-1]=f);continue}c.push(f)}let d=0;return c.map((f,u)=>{const p=Math.max(0,f.distance-d);return d=f.distance,{...f,index:u,gap:p}})}function Py(n,e,t){if(!n||n.count<1||!Number.isFinite(e)||!Number.isFinite(t))return 0;let i=0,s=1/0;for(let r=0;r<n.count;r+=1){const a=n.positions[r*3]-e,o=n.positions[r*3+2]-t,l=a*a+o*o;l<s&&(s=l,i=r)}return n.distances[i]}function Yl(n,e){let t=0,i=n.length;for(;t<i;){const s=t+i>>>1;n[s].distance<=e?t=s+1:i=s}return t}function Dy(n){return`${Math.max(0,Math.round(n))} m`}class Kl{allNotes;leadDistance;density;distance=0;visible=[];announced=new Set;constructor(e,t={}){this.allNotes=[...e],this.leadDistance=Math.max(0,t.leadDistance??Wl),this.density=Xl(t.density??wy),this.rebuildVisible()}get notes(){return this.allNotes}get lead(){return this.leadDistance}get densityValue(){return this.density}setLeadDistance(e){this.leadDistance=Math.max(0,Number.isFinite(e)?e:Wl)}setDensity(e){const t=Xl(e);t!==this.density&&(this.density=t,this.rebuildVisible())}setDistance(e){Number.isFinite(e)&&(this.distance=Math.max(0,e))}view(){const e=this.visible.length>0,t=Yl(this.visible,this.distance),i=this.visible[t]??null,s=t>0?this.visible[t-1]:null,r=[];for(let l=t;l<this.visible.length;l+=1){const c=this.visible[l];if(c.distance-this.distance>this.leadDistance)break;r.push(c)}let a;e?i?a=`${i.call} · ${Dy(i.distance-this.distance)}`:a="No notes ahead":a="No notes";const o=i?Math.max(0,i.distance-this.distance):null;return{hasNotes:e,current:s,upcoming:r,next:i,nextDistance:o,nextText:a}}pollAnnouncement(){const e=Yl(this.visible,this.distance),t=this.visible[e];return!t||t.distance-this.distance>this.leadDistance||this.announced.has(t.distance)?null:(this.announced.add(t.distance),t)}reset(){this.distance=0,this.announced.clear()}rebuildVisible(){const e=Math.round($l(5,1,this.density)),t=$l(160,15,this.density),i=[];let s=Number.NEGATIVE_INFINITY;for(const r of this.allNotes)r.severity<e||r.distance-s<t||(i.push(r),s=r.distance);this.visible=i}}const Ny={available:!1,speak(){},cancel(){}};function Iy(n){return n.trim().length===0}function Uy(n,e={}){const t=n?.speechSynthesis;if(!t||typeof t.speak!="function"||typeof t.cancel!="function")return Ny;const i=e.rate??1.15,s=n?.SpeechSynthesisUtterance,r=a=>{const o=s!==void 0?new s(a):{text:a};return o.rate=i,e.pitch!==void 0&&(o.pitch=e.pitch),e.volume!==void 0&&(o.volume=e.volume),e.lang!==void 0&&(o.lang=e.lang),o};return{available:!0,speak(a){if(!Iy(a))try{t.cancel(),t.speak(r(a))}catch{}},cancel(){try{t.cancel()}catch{}}}}const Fy={tarmac:{id:"tarmac",label:"Tarmac",lateralGrip:1,longitudinalGrip:1,rollingResistance:.012,color:3817286},gravel:{id:"gravel",label:"Gravel",lateralGrip:.62,longitudinalGrip:.7,rollingResistance:.02,color:9075292},mud:{id:"mud",label:"Mud",lateralGrip:.4,longitudinalGrip:.46,rollingResistance:.035,color:5061158},ice:{id:"ice",label:"Ice",lateralGrip:.14,longitudinalGrip:.18,rollingResistance:.008,color:12575728}};function Oy(n){return Fy[n]}const zy={speedKmh:0},By=Oy("tarmac"),ky=Math.PI/4;function Gy(n){return Number.isFinite(n)?n<0?0:n>1?1:n:0}function Hy(n){const e=Math.min(1,Math.abs(n.slipAngle)/ky);return Gy(n.drifting?Math.max(e,.8):e)}function Vy(n){return{read:()=>{const e=n();return e?{speedKmh:e.telemetry().speedKmh,progressRatio:e.progress}:{...zy}},position:()=>n()?.position()??null,surface:()=>n()?.surface??By,slip:()=>{const e=n();return e?Hy(e.telemetry()):0},dispose:()=>{}}}function Zl(n,e,t){return(e-n.x)*Math.sin(n.heading)+(t-n.z)*Math.cos(n.heading)}function Wy(n,e,t){return(e-n.x)*Math.cos(n.heading)-(t-n.z)*Math.sin(n.heading)}class Bu{gates;crossed=new Set;hasPrevious=!1;prevX=0;prevZ=0;constructor(e=[]){this.gates=[...e]}setGates(e){this.gates=[...e],this.reset()}reset(){this.crossed.clear(),this.hasPrevious=!1}update(e){if(!e||!Number.isFinite(e.x)||!Number.isFinite(e.z))return[];if(!this.hasPrevious)return this.prevX=e.x,this.prevZ=e.z,this.hasPrevious=!0,[];const t=this.prevX,i=this.prevZ;this.prevX=e.x,this.prevZ=e.z;const s=[];for(const r of this.gates)this.crossed.has(r.id)||this.crosses(r,t,i,e.x,e.z)&&(this.crossed.add(r.id),s.push(r.id));return s}crosses(e,t,i,s,r){const a=Zl(e,t,i),o=Zl(e,s,r);if(!(a<-.001&&o>=0))return!1;const l=a-o,c=l===0?0:a/l,d=t+(s-t)*c,f=i+(r-i)*c,u=Wy(e,d,f);return Math.abs(u)<=e.width/2}}const Xy=1.6;function Jl(n,e){if(!Number.isFinite(n))return 0;const t=e.shape??Xy;return e.peak*Math.sin(t*Math.atan(e.stiffness*n))}function ke(n,e,t){return n<e?e:n>t?t:n}function hn(n){return Number.isFinite(n)?ke(n,0,1):0}function Ro(n){if(!Number.isFinite(n))return 0;const e=Math.PI*2;let t=n%e;return t>Math.PI?t-=e:t<=-Math.PI&&(t+=e),t}function Ql(n,e){return 1-Math.exp(-Math.max(n,0)*Math.max(e,0))}const $y={mass:1200,inertia:1500,frontAxleDistance:1.3,rearAxleDistance:1.3,maxEngineForce:9e3,maxReverseForce:4200,maxBrakeForce:12e3,maxSpeed:52,maxSteerAngle:.55,steerSpeedFalloff:.045,steerRate:5.5,tyreStiffness:9,tyreShape:1.6,handbrakeGrip:.42,handbrakeForce:2600,yawDamping:1.4,lateralDamping:.6,dragCoefficient:.42,lowSpeed:2.5,driftThreshold:.18},jn={throttle:0,brake:0,steer:0,handbrake:!1},jl=9.81;function qy(n){return{throttle:hn(n.throttle),brake:hn(n.brake),steer:ke(n.steer,-1,1),handbrake:!!n.handbrake}}class rc{config;state={x:0,z:0,yaw:0,vLong:0,vLat:0,yawRate:0};steerAngle=0;slipFront=0;slipRear=0;drift=!1;constructor(e={}){if(this.config={...$y,...e},!(this.config.mass>0))throw new Error("vehicle mass must be > 0");if(!(this.config.inertia>0))throw new Error("vehicle inertia must be > 0");if(!(this.config.frontAxleDistance+this.config.rearAxleDistance>0))throw new Error("vehicle wheelbase must be > 0")}get wheelBase(){return this.config.frontAxleDistance+this.config.rearAxleDistance}getState(){return{...this.state}}setState(e){this.state={...this.state,...e}}reset(e={}){this.state={x:0,z:0,yaw:0,vLong:0,vLat:0,yawRate:0,...e},this.steerAngle=0,this.slipFront=0,this.slipRear=0,this.drift=!1}computeSteerAngle(e,t){const i=1/(1+this.config.steerSpeedFalloff*Math.max(t,0));return this.config.maxSteerAngle*ke(e,-1,1)*i}telemetry(){const{vLong:e,vLat:t,yawRate:i}=this.state,s=Math.hypot(e,t),r=Math.atan2(t,Math.abs(e)<1e-6?1e-6:e);return{speed:s,speedKmh:s*3.6,forwardSpeed:e,lateralSpeed:t,slipAngle:r,slipAngleFront:this.slipFront,slipAngleRear:this.slipRear,steerAngle:this.steerAngle,yawRate:i,drifting:this.drift}}step(e,t,i){if(!(t>0)||!Number.isFinite(t))return;const s=qy(e),r=this.config,a=this.state,o=Math.hypot(a.vLong,a.vLat),l=this.computeSteerAngle(s.steer,o),c=r.steerRate*t,d=ke(l-this.steerAngle,-c,c);this.steerAngle+=d;const f=this.steerAngle,u=s.throttle,p=s.brake,g=u-p,v=i.longitudinalGrip,x=1-ke(Math.abs(a.vLong)/r.maxSpeed,0,1);let h=0;o>r.lowSpeed?(h+=u*r.maxEngineForce*v*x,h-=p*r.maxBrakeForce*v*Math.sign(a.vLong)):g>=0?h+=g*r.maxEngineForce*v:h+=g*r.maxReverseForce*v,s.handbrake&&(h-=Math.sign(a.vLong)*r.handbrakeForce);const _=Math.max(Math.abs(a.vLong),r.lowSpeed),b=Math.atan2(a.vLat+a.yawRate*r.frontAxleDistance,_)-f,S=Math.atan2(a.vLat-a.yawRate*r.rearAxleDistance,_);this.slipFront=b,this.slipRear=S;const w=r.rearAxleDistance/this.wheelBase,y=1-w,m=i.lateralGrip*(s.handbrake?r.handbrakeGrip:1),M=i.lateralGrip*r.mass*jl*w,R=m*r.mass*jl*y,A=-Jl(b,{peak:M,stiffness:r.tyreStiffness,shape:r.tyreShape}),L=-Jl(S,{peak:R,stiffness:r.tyreStiffness,shape:r.tyreShape}),P=A*Math.cos(f)+L,I=r.mass,D=h/I+a.yawRate*a.vLat,k=P/I-a.yawRate*a.vLong,O=(r.frontAxleDistance*A*Math.cos(f)-r.rearAxleDistance*L)/r.inertia;a.vLong+=D*t,a.vLat+=k*t,a.yawRate+=O*t;const H=i.rollingResistance*I*a.vLong,U=r.dragCoefficient*a.vLong*Math.abs(a.vLong);a.vLong-=(H+U)/I*t,a.yawRate*=1-Ql(r.yawDamping,t),s.handbrake||(a.vLat*=1-Ql(r.lateralDamping,t)),o<r.lowSpeed&&Math.abs(g)<.001&&!s.handbrake&&(a.vLong*=.5,a.vLat*=.5,a.yawRate*=.5),a.yaw+=a.yawRate*t;const B=Math.sin(a.yaw),Y=Math.cos(a.yaw);a.x+=(a.vLong*B+a.vLat*Y)*t,a.z+=(a.vLong*Y-a.vLat*B)*t;const re=Math.abs(a.vLat)>1e-6?Math.atan2(a.vLat,Math.abs(a.vLong)):0;this.drift=s.handbrake||Math.abs(re)>r.driftThreshold}}const Yy={tarmac:"tarmac",gravel:"gravel",dirt:"gravel",sand:"gravel",grass:"gravel",snow:"mud",mud:"mud",water:"mud"},Ky={tarmac:.012,gravel:.02,mud:.035,ice:.008},Zy={tarmac:"Tarmac",gravel:"Gravel",dirt:"Dirt",grass:"Grass",water:"Water",sand:"Sand",snow:"Snow",mud:"Mud"};function ed(n,e){const t=Math.min(Math.max(e,.05),1.5),i=Yy[n];return{id:i,stageType:n,grip:t,label:`${Zy[n]} (${i})`,lateralGrip:t,longitudinalGrip:t,rollingResistance:Ky[i],color:0}}function an(n,e,t="clear"){const i=Math.min(Math.max(e,0),1),s=n.surfaces.find(r=>i>=r.from&&(i<r.to||r.to>=1));return s?ed(s.surface,Ll(s.grip,t)):ed(n.road.surface,Ll(.8,t))}const Jy=9.81,Qy={maxOffsetFraction:.6,cornerCut:12,lateralEfficiency:.78,vMax:40,brakeDecel:8,accel:4.5,offsetSmoothing:5};function Co(n,e,t){return n<e?e:n>t?t:n}function jy(n,e,t){return{x:n.x+e.x*t,y:n.y+e.y*t,z:n.z+e.z*t}}function mi(n,e,t){return n+(e-n)*t}function Ra(n,e,t){return{x:mi(n.x,e.x,t),y:mi(n.y,e.y,t),z:mi(n.z,e.z,t)}}function eM(n,e){const t=n.length;if(e<=1||t<3)return;const i=Math.floor(e/2),s=n.slice();for(let r=0;r<t;r+=1){let a=0,o=0;for(let l=r-i;l<=r+i;l+=1){const c=Co(l,0,t-1);a+=s[c],o+=1}n[r]=a/o}}function tM(n,e,t={}){const i={...Qy,...t},s=e.count,r=n.road.width/2,a=i.maxOffsetFraction*r;if(s<2||e.length<=1e-6){const h=e.positionAt(0),_=e.tangentAt(0),b=e.normalAt(0),S={index:0,position:h,tangent:_,normal:b,curvature:0,targetSpeed:i.vMax,offset:0,distance:0};return{points:[S],length:0,halfWidth:r,referenceTime:0,sampleAtDistance:()=>S,indexAtDistance:()=>0}}const o=new Array(s).fill(0),l=new Array(s).fill(0),c=new Array(s).fill(1);for(let h=0;h<s;h+=1){const _=e.ts[h];c[h]=an(n,_).grip;const b=Math.max(h-1,0),S=Math.min(h+1,s-1),w=Math.max(e.distances[S]-e.distances[b],1e-6),y=Math.atan2(e.tangentAt(b).x,e.tangentAt(b).z),m=Math.atan2(e.tangentAt(S).x,e.tangentAt(S).z);o[h]=Ro(m-y)/w}for(let h=0;h<s;h+=1){const _=o[h];l[h]=Co(-Math.sign(_)*i.cornerCut*Math.abs(_),-a,a)}eM(l,i.offsetSmoothing);const d=new Array(s).fill(i.vMax);for(let h=0;h<s;h+=1){const _=Math.max(Math.abs(o[h]),1e-4),b=Math.sqrt(c[h]*Jy*i.lateralEfficiency/_);d[h]=Math.min(i.vMax,b)}for(let h=s-2;h>=0;h-=1){const _=Math.max(e.distances[h+1]-e.distances[h],0),b=Math.sqrt(d[h+1]*d[h+1]+2*i.brakeDecel*_);d[h]=Math.min(d[h],b)}for(let h=1;h<s;h+=1){const _=Math.max(e.distances[h]-e.distances[h-1],0),b=Math.sqrt(d[h-1]*d[h-1]+2*i.accel*_);d[h]=Math.min(d[h],b)}const f=new Array(s);let u=0;for(let h=0;h<s;h+=1){const _=e.positionAt(h),b=e.tangentAt(h),S=e.normalAt(h);if(f[h]={index:h,position:jy(_,S,l[h]),tangent:b,normal:S,curvature:o[h],targetSpeed:d[h],offset:l[h],distance:e.distances[h]},h>0){const w=e.distances[h]-e.distances[h-1],y=(d[h]+d[h-1])/2;u+=y>1e-6?w/y:0}}const p=e.length,g=s-1;function v(h){return Co(h/p,0,1)}return{points:f,length:p,halfWidth:r,referenceTime:u,indexAtDistance(h){return Math.round(v(h)*g)},sampleAtDistance(h){const _=v(h)*g,b=Math.floor(_),S=Math.min(b+1,g),w=_-b,y=f[b],m=f[S];return w<=0||b===S?y:{index:b,position:Ra(y.position,m.position,w),tangent:Ra(y.tangent,m.tangent,w),normal:Ra(y.normal,m.normal,w),curvature:mi(y.curvature,m.curvature,w),targetSpeed:mi(y.targetSpeed,m.targetSpeed,w),offset:mi(y.offset,m.offset,w),distance:mi(y.distance,m.distance,w)}}}}const td=.4,gs={lookaheadBase:7,lookaheadSpeed:.7,lookaheadMin:6,lookaheadMax:26,kHeading:1.9,kCross:.17,kThrottle:.3,kBrake:.4,avoidRange:20,avoidLateral:2.6,blockLateral:1.8,minGap:9.5,overtakeGain:.4,edgeEaseStart:.7,edgeEaseDepth:.65,widenGain:.1,edgeGuardBand:2.5,recoveryEdgeStart:.4,recoveryHeading:.08,recoverySteerStart:.8,recoveryBrake:1,separationAim:2,aimLateral:4,emergencyLateral:2.9,emergencyBrake:.4};class ac{id;vehicle;skill;lineOffset;tuning;progressIndex=0;progressDistance=0;completed=!1;completedAt=null;lastCenterOffset=0;lastCurvature=0;catchUpFactor=1;constructor(e){this.id=e.id,this.skill=ke(e.skill??1,.5,1.3),this.lineOffset=e.lineOffset??0,this.vehicle=e.vehicle??new rc,this.tuning={...gs,...e.tuning??{}}}get distance(){return this.progressDistance}get finished(){return this.completed}get finishTime(){return this.completedAt}get centerOffset(){return this.lastCenterOffset}get curvature(){return this.lastCurvature}get catchUp(){return this.catchUpFactor}setCatchUp(e){this.catchUpFactor=Number.isFinite(e)?ke(e,.5,2):1}position(){const e=this.vehicle.getState();return{x:e.x,z:e.z}}speed(){const e=this.vehicle.getState();return Math.hypot(e.vLong,e.vLat)}placeOnLine(e,t,i=this.lineOffset){const s=e.sampleAtDistance(t),r=s.position.x+s.normal.x*i,a=s.position.z+s.normal.z*i,o=Math.atan2(s.tangent.x,s.tangent.z);this.vehicle.reset({x:r,z:a,yaw:o,vLong:0,vLat:0,yawRate:0}),this.progressIndex=e.indexAtDistance(t),this.progressDistance=t,this.completed=!1,this.completedAt=null}sampleStep=2;setSampleStep(e){this.sampleStep=e>0?e:2}refreshProgress(e){this.project(e)}project(e){const t=this.position(),i=e.points.length,s=Math.max(8,Math.ceil((this.speed()*(1/30)+8)/this.sampleStep)+2),r=Math.max(0,this.progressIndex-2),a=Math.min(i-1,this.progressIndex+s);let o=this.progressIndex,l=1/0;for(let v=r;v<=a;v+=1){const x=e.points[v],h=t.x-x.position.x,_=t.z-x.position.z,b=h*h+_*_;b<l&&(l=b,o=v)}const c=e.points[o],d=t.x-c.position.x,f=t.z-c.position.z,u=d*c.tangent.x+f*c.tangent.z,p=d*c.normal.x+f*c.normal.z,g=c.distance+u;return g>this.progressDistance&&(this.progressDistance=g),this.progressIndex=o,this.lastCenterOffset=c.offset+p,this.lastCurvature=c.curvature,{crossTrack:p,tangentForward:{x:c.tangent.x,z:c.tangent.z},point:c}}control(e,t,i){const s=this.vehicle.getState(),r=this.speed(),{crossTrack:a,point:o}=this.project(e),l=e.length;if(this.completed||this.progressDistance>=l-.25)return{throttle:0,brake:hn(r*.15),steer:0,handbrake:!1};const c={x:Math.sin(s.yaw),z:Math.cos(s.yaw)},d={x:Math.cos(s.yaw),z:-Math.sin(s.yaw)},f=ke(this.tuning.lookaheadBase+this.tuning.lookaheadSpeed*r,this.tuning.lookaheadMin,this.tuning.lookaheadMax),u=e.halfWidth>0?e.halfWidth:1/0;let p=0;for(const ie of i){if(ie===this||ie.finished)continue;const be=ie.position(),$e=be.x-s.x,Se=be.z-s.z,Ne=$e*c.x+Se*c.z,Ve=$e*d.x+Se*d.z,Ue=Math.abs(Ve);if(Ue>=this.tuning.aimLateral||Math.abs(Ne)>=this.tuning.minGap*.85)continue;const rt=this.tuning.aimLateral-Ue,Qe=Ve>=0?-1:1,_t=u===1/0?1/0:u-Math.abs(this.lastCenterOffset),gt=Qe*Math.sign(this.lastCenterOffset||1)>0?Math.max(0,_t-this.tuning.edgeGuardBand):1/0;p+=Qe*Math.min(this.tuning.separationAim,rt,gt)}p=ke(p,-this.tuning.separationAim,this.tuning.separationAim);const g=e.sampleAtDistance(this.progressDistance+f),x=ke(g.offset+p,-(u-td),u-td)-g.offset,h=g.position.x+g.normal.x*x-s.x,_=g.position.z+g.normal.z*x-s.z,b=Math.atan2(h,_),S=Ro(b-s.yaw),w=a-this.lineOffset;let y=this.tuning.kHeading*S-this.tuning.kCross*w;const m=e.halfWidth>0?e.halfWidth:1/0,M=ie=>{if(!(m>0)||ie===0)return ie;const be=ie>0?m-this.lastCenterOffset:m+this.lastCenterOffset;return ie*hn(be/this.tuning.edgeGuardBand)},R=ke(1-this.tuning.widenGain*Math.abs(w),.4,1),A=m===1/0?0:Math.abs(this.lastCenterOffset)/m,L=Math.max(1-this.tuning.edgeEaseStart,1e-6),P=ke(1-this.tuning.edgeEaseDepth*hn((A-this.tuning.edgeEaseStart)/L),1-this.tuning.edgeEaseDepth,1);let I=o.targetSpeed*this.skill*this.catchUpFactor*R*P;const k=Math.max(.05,t.lateralGrip)*9.81,X=Math.abs(o.curvature)+2*Math.abs(w)/Math.max(f*f,1),O=Math.sqrt(k/Math.max(X,1e-4));I=Math.min(I,O);const H=[...i].filter(ie=>ie!==this&&!ie.finished).sort((ie,be)=>ie.id<be.id?-1:ie.id>be.id?1:0);for(const ie of H){const be=ie.position(),$e=be.x-s.x,Se=be.z-s.z,Ne=$e*c.x+Se*c.z,Ve=$e*d.x+Se*d.z;if(Ne<-1||Ne>this.tuning.avoidRange)continue;const Ue=Math.abs(Ve);if(Ue<this.tuning.blockLateral&&Ne>.5){const Qe=ie.speed()+(Ne-this.tuning.minGap)*.8;I=Math.min(I,Math.max(Qe,0))}if(Ue<this.tuning.avoidLateral&&Ne<this.tuning.minGap+5){const rt=1-ke(Ne/this.tuning.avoidRange,0,1),Qe=ke(1-Ue/this.tuning.avoidLateral,0,1),_t=Ve>=0?-1:1;y+=M(_t*this.tuning.overtakeGain*rt*Qe)}if(Ue<this.tuning.emergencyLateral&&Math.abs(Ne)<this.tuning.minGap*.85){I=Math.min(I,ie.speed()*this.tuning.emergencyBrake);const rt=Ve>=0?-1:1;y+=M(rt*1)}}y=ke(y,-1,1);const U=this.lastCenterOffset>=0?1:-1,B=Math.atan2(o.tangent.x,o.tangent.z),Y=A>=1?1:hn(Ro(s.yaw-B)*U/this.tuning.recoveryHeading),re=hn((A-this.tuning.recoveryEdgeStart)/Math.max(1-this.tuning.recoveryEdgeStart,1e-6)),pe=hn((Math.abs(y)-this.tuning.recoverySteerStart)/Math.max(1-this.tuning.recoverySteerStart,1e-6)),j=re*Y*pe,le=I-r;let ve=0,ge=0;return le>.2?ve=hn(le*this.tuning.kThrottle):le<-.2?ge=hn(-le*this.tuning.kBrake):ve=o.targetSpeed>1?.18:0,j>0&&(ve=0,ge=Math.max(ge,this.tuning.recoveryBrake*hn(.3+.7*j))),r<4&&I>2&&(ve=Math.max(ve,.7)),{throttle:ve,brake:ge,steer:y,handbrake:!1}}markFinished(e){this.completed||(this.completed=!0,this.completedAt=e)}}function nM(n){let e=n>>>0;return function(){e|=0,e=e+1831565813|0;let i=Math.imul(e^e>>>15,1|e);return i=i+Math.imul(i^i>>>7,61|i)^i,((i^i>>>14)>>>0)/4294967296}}const ku=["easy","normal","hard","rally-legend"],Gu=1,iM={easy:{tier:"easy",label:"Easy",skill:.8,reaction:.9,aggression:.7,catchUp:{maxBoost:.04,maxSlow:.02,fullGapRange:60,skillCap:.83}},normal:{tier:"normal",label:"Normal",skill:.92,reaction:1,aggression:1,catchUp:{maxBoost:.04,maxSlow:.02,fullGapRange:50,skillCap:.955}},hard:{tier:"hard",label:"Hard",skill:1.05,reaction:1.04,aggression:1.1,catchUp:{maxBoost:.03,maxSlow:.015,fullGapRange:45,skillCap:1.07}},"rally-legend":{tier:"rally-legend",label:"Rally Legend",skill:1.06,reaction:1.08,aggression:1.15,catchUp:{maxBoost:.03,maxSlow:.015,fullGapRange:35,skillCap:1.09}}};function sM(n){return typeof n=="string"&&ku.includes(n)}function oc(n){return sM(n)?n:"normal"}function rM(n,e){const t=Number.isFinite(n)&&n>0?n:1,i=Number.isFinite(e)&&e>0?e:1;return{kHeading:gs.kHeading*t,kCross:gs.kCross*t,overtakeGain:gs.overtakeGain*i,minGap:gs.minGap/i}}function cc(n){const e=oc(n),t=iM[e];return{...t,driverTuning:rM(t.reaction,t.aggression)}}const aM=1e-9;function oM(n,e,t){if(!Number.isFinite(n)||n<=0)return{factor:1,effectiveSkill:1,ratio:1,capped:!1};const i=n,s=t.fullGapRange>0?t.fullGapRange:1,r=Math.max(0,t.maxBoost),a=Math.max(0,t.maxSlow),o=Number.isFinite(t.skillCap)?t.skillCap:1/0,l=Number.isFinite(e)?ke(e/s,-1,1):0,c=1+(l>=0?r:a)*l,d=i*c,f=Math.min(d,o),u=f/i;return{factor:c,effectiveSkill:f,ratio:u,capped:d>o+aM}}const cM=1/60,lM=240,dM=4,uM=.012,nd=.5,hM=3,fM=8,id=.015;function lc(n,e,t,i=0){const s=e.points[e.points.length-1],r=t+3+i*2.8;n.vehicle.setState({x:s.position.x+s.normal.x*r,z:s.position.z+s.normal.z*r,vLong:0,vLat:0,yawRate:0})}function pM(n,e,t){const i=Math.ceil(n/2),s=ke(e*t,.8,2.2),r=[];for(let a=0;a<n;a+=1){const o=Math.floor(a/2),l=a%2;r.push({distance:(i-1-o)*fM,lineOffset:l===0?-s:s})}return r}function mM(n){return n.player?n.player.id??"player":null}function dc(n,e={}){const t=e.seed??1,i=ii(n.spline,n.road.sampleStep),s=tM(n,i),r=n.road.sampleStep,a=n.road.width/2,o=e.cars&&e.cars.length>0?e.cars:Array.from({length:dM},(u,p)=>({id:`cpu-${p+1}`})),l=pM(o.length,a,.42),c=e.tier?cc(e.tier):null,d=nM(t),f=o.map((u,p)=>{const g=l[p],v=u.lineOffset??g.lineOffset;let x;u.skill!==void 0?x=u.skill:c?x=ke(c.skill*(1-id+2*id*d()),.5,1.3):x=.9+.08*d();const h=u.tuning??(c?c.driverTuning:e.driverTuning),_=new ac({id:u.id,skill:x,lineOffset:v,tuning:h});return _.setSampleStep(r),_.placeOnLine(s,g.distance,v),_});return{line:s,drivers:f,sampleStep:r,halfWidth:a}}function sd(n){const e=n.vehicle.getState();return{offSurfaceSamples:0,maxCrossTrack:0,straightSum:0,straightCount:0,cornerSum:0,cornerCount:0,maxSpeedDeltaFromReference:0,maxStepDisplacement:0,prevX:e.x,prevZ:e.z}}function rd(n,e,t){return{id:n.id,skill:n.skill,finishTime:n.finishTime,offSurfaceSamples:e.offSurfaceSamples,maxCrossTrack:e.maxCrossTrack,straightMeanSpeed:e.straightCount>0?e.straightSum/e.straightCount:0,cornerMeanSpeed:e.cornerCount>0?e.cornerSum/e.cornerCount:0,progress:ke(n.distance/Math.max(t,1),0,1),maxSpeedDeltaFromReference:e.maxSpeedDeltaFromReference,maxStepDisplacement:e.maxStepDisplacement}}function ad(n,e,t,i,s,r,a,o,l){n.vehicle.step(e,i,t);const c=n.vehicle.getState(),d=Math.hypot(c.x-r.prevX,c.z-r.prevZ);r.maxStepDisplacement=Math.max(r.maxStepDisplacement,d),n.refreshProgress(o),Math.abs(n.centerOffset)>a+1e-6&&l.apply(n.vehicle).contained&&n.refreshProgress(o);const f=Math.abs(n.centerOffset);r.maxCrossTrack=Math.max(r.maxCrossTrack,f),f>a+1e-6&&(r.offSurfaceSamples+=1);const u=n.vehicle.getState();if(r.prevX=u.x,r.prevZ=u.z,s>=hM){const p=n.speed();Math.abs(n.curvature)>uM?(r.cornerSum+=p,r.cornerCount+=1):(r.straightSum+=p,r.straightCount+=1)}}function gM(n,e={}){const t=e.dt&&e.dt>0?e.dt:cM,i=e.seed??1,s=e.maxSeconds??lM,r=e.windowLowFactor??.75,a=e.windowHighFactor??1.6,o=e.onStep,l=e.sampleEvery&&e.sampleEvery>0?Math.floor(e.sampleEvery):1,c=mM(e),d=e.tier&&c?cc(e.tier).catchUp:null,f={...e},{line:u,drivers:p,sampleStep:g,halfWidth:v}=dc(n,f),x=ic(n,ii(n.spline,n.road.sampleStep),0),h=p.map(k=>sd(k)),_=p.map(()=>!1),b=Math.ceil(s/t);let S=0,w=1/0,y=0,m=1/0,M=0,R=0,A=null,L=null;c!==null&&(A=new ac({id:c,skill:e.player?.skill??Gu}),A.setSampleStep(g),A.placeOnLine(u,0,0),L=sd(A));for(let k=0;k<b&&!(p.every(H=>H.finished)&&(A===null||A.finished));k+=1){if(A!==null&&L!==null&&!A.finished){const H=ke(A.distance/Math.max(u.length,1),0,1),U=an(n,H),B=A.control(u,U,[]);A.distance>=u.length-nd?A.markFinished(S):ad(A,B,U,t,S,L,v,u,x)}if(d&&A!==null){const H=A.distance;for(const U of p){if(U.finished){U.setCatchUp(1);continue}const B=H-U.distance,Y=oM(U.skill,B,d);U.setCatchUp(Y.ratio),m=Math.min(m,Y.ratio),M=Math.max(M,Y.ratio),Y.capped&&(R+=1)}}const O=p.map((H,U)=>{if(H.finished)return _[U]=!0,{throttle:0,brake:0,steer:0,handbrake:!1};const B=ke(H.distance/Math.max(u.length,1),0,1),Y=H.control(u,an(n,B),p);return H.distance>=u.length-nd?(H.markFinished(S),lc(H,u,v,U),_[U]=!0,{throttle:0,brake:0,steer:0,handbrake:!1}):Y});for(let H=0;H<p.length;H+=1){const U=p[H],B=ke(U.distance/Math.max(u.length,1),0,1),Y=an(n,B);if(_[H]){U.vehicle.step(O[H],t,Y);continue}ad(U,O[H],Y,t,S,h[H],v,u,x)}if(A!==null){const H=A.speed();for(let U=0;U<p.length;U+=1){if(_[U])continue;const B=Math.abs(p[U].speed()-H);h[U].maxSpeedDeltaFromReference=Math.max(h[U].maxSpeedDeltaFromReference,B),y=Math.max(y,B)}}for(let H=0;H<p.length;H+=1)if(!_[H])for(let U=H+1;U<p.length;U+=1){if(_[U])continue;const B=p[H].position(),Y=p[U].position(),re=Math.hypot(B.x-Y.x,B.z-Y.z);re<w&&(w=re)}o&&k%l===0&&o({step:k,time:S,cars:p.map(H=>{const U=H.vehicle.getState();return{x:U.x,z:U.z,yaw:U.yaw,speed:H.speed(),progress:ke(H.distance/Math.max(u.length,1),0,1)}})}),S+=t}const P=p.map((k,X)=>rd(k,h[X],u.length)),I=A!==null&&L!==null?rd(A,L,u.length):null,D=[...P].sort((k,X)=>k.finishTime!==null&&X.finishTime!==null?k.finishTime-X.finishTime:k.finishTime!==null?-1:X.finishTime!==null?1:X.progress-k.progress).map(k=>k.id);return{stageId:n.id,seed:i,dt:t,cars:P,finishOrder:D,minSeparation:Number.isFinite(w)?w:1/0,referenceTime:u.referenceTime,window:[r*u.referenceTime,a*u.referenceTime],complete:P.every(k=>k.finishTime!==null),tier:e.tier??null,playerId:c,reference:I,maxSpeedDelta:c===null?0:y,catchUp:d&&c!==null?{minRatio:Number.isFinite(m)?m:1,maxRatio:M,cappedSteps:R}:null}}function xM(n,e,t,i){if(!Number.isFinite(n.distance)||!(n.distance>0))return null;const s=t>0?t:1;let r;return n.finished&&e.finished&&n.finishTime!==null&&e.finishTime!==null?r=n.finishTime-e.finishTime:r=(e.distance-n.distance)/s,ke(r,-i,i)}function od(n,e){const t=Number.isFinite(e.maxGapSeconds)?Math.max(0,e.maxGapSeconds):0,i=[...n].sort((r,a)=>{if(r.lap!==a.lap)return a.lap-r.lap;if(r.distance!==a.distance)return a.distance-r.distance;if(r.finished!==a.finished)return r.finished?-1:1;if(r.finished&&a.finished){const o=(r.finishTime??1/0)-(a.finishTime??1/0);return o!==0?o:r.id<a.id?-1:r.id>a.id?1:0}return r.id<a.id?-1:r.id>a.id?1:0}),s=i[0];return i.map(r=>({...r,gap:xM(r,s,e.referencePace,t)}))}function _M(n){return n.map(e=>e.id)}function vM(n,e){const t=n.findIndex(i=>i.id===e);return t<0?null:t+1}function SM(n){const e=n.valid?vM(n.standings,n.playerId):null;return{valid:n.valid,standings:n.standings.map(t=>({...t})),player:{position:e,totalTime:n.playerTotalTime,penaltySeconds:n.playerPenaltySeconds},finishOrder:_M(n.standings)}}const yM=.5,MM=240,bM=4,EM=1;function wM(n,e,t){const i=n.points.length;if(i<1||!Number.isFinite(e)||!Number.isFinite(t))return 0;let s=0,r=1/0;for(let l=0;l<i;l+=1){const c=n.points[l],d=c.position.x-e,f=c.position.z-t,u=d*d+f*f;u<r&&(r=u,s=l)}const a=n.points[s],o=(e-a.position.x)*a.tangent.x+(t-a.position.z)*a.tangent.z;return ke(a.distance+o,0,Math.max(n.length,0))}class TM{constructor(e,t){this.vehicle=e,this.hasFinished=t}vehicle;hasFinished;id="player";get finished(){return this.hasFinished()}position(){const e=this.vehicle.getState();return{x:e.x,z:e.z}}speed(){const e=this.vehicle.getState();return Math.hypot(e.vLong,e.vLat)}}function AM(n,e){return{...Uu(n,e,1),opponents:[]}}function RM(n){const e=n.circuit,t=oc(n.tier),i=n.seed??1,s=Number.isFinite(n.opponentCount)?Math.max(1,Math.floor(n.opponentCount)):bM,r=n.maxSeconds??MM,a=n.playerName??"You",o=n.input??(()=>({...jn})),l=n.weather??"clear",c=n.autopilot??null,d=Array.from({length:s},(O,H)=>({id:`cpu-${H+1}`})),f=ii(e.spline,e.road.sampleStep),u=e.road.sampleStep,p=ic(e,f,0),g=new zu({playerName:a}),v=new Bu(n.gates),x=new rc,h=new TM(x,()=>g.phase==="finished");let _=[],b=null,S=0,w=0,y=null,m=null,M=0;function R(){const O=b.referenceTime;return{referencePace:O>0?b.length/O:0,maxGapSeconds:O}}function A(){const O=dc(e,{cars:[...d],seed:i,tier:t});_=O.drivers,b=O.line,S=O.halfWidth;const U=_.reduce((B,Y)=>Math.max(B,Y.distance),0)+(c?.headStart??0);if(M=U,c){const B=new ac({id:"player",skill:c.skill??Gu,vehicle:x});B.setSampleStep(u),B.placeOnLine(b,U,0),y=B}else{const B=b.sampleAtDistance(U);x.reset({x:B.position.x,z:B.position.z,yaw:Math.atan2(B.tangent.x,B.tangent.z)}),y=null}}A();function L(O){return an(e,ke(O/Math.max(b.length,1),0,1),l)}function P(O){const H=[..._,h],U=new Array(_.length);for(let B=0;B<_.length;B+=1){const Y=_[B];if(Y.finished){U[B]=jn;continue}const re=Y.control(b,L(Y.distance),H);Y.distance>=b.length-yM?(Y.markFinished(w),lc(Y,b,S,B),U[B]=jn):U[B]=re}for(let B=0;B<_.length;B+=1){const Y=_[B];if(Y.finished){Y.vehicle.step(U[B],O,L(Y.distance));continue}Y.vehicle.step(U[B],O,L(Y.distance)),Y.refreshProgress(b),p.apply(Y.vehicle),Y.refreshProgress(b)}}function I(O){const H=x.getState(),U=ke(p.project(H.x,H.z).t,0,1),B=an(e,U,l),Y=y!==null?y.control(b,B,_):o();x.step(Y,O,B),p.apply(x);const re=x.getState();M=Math.max(M,wM(b,re.x,re.z));for(const pe of v.update({x:re.x,z:re.z}))g.crossGate(pe),m=pe}function D(){const O=g.phase==="finished";return{id:h.id,name:a,isPlayer:!0,lap:g.currentLap,distance:O?b.length:ke(M,0,b.length),finishTime:O&&g.result?g.result.totalTime:null,finished:O}}function k(){return _.map(O=>({id:O.id,name:O.id,isPlayer:!1,lap:1,distance:ke(O.distance,0,b.length),finishTime:O.finishTime,finished:O.finished}))}function X(){if(g.phase!=="finished"&&g.phase!=="invalidated")return null;const O=od([D(),...k()],R()),H=g.result;return SM({valid:g.phase==="finished",standings:O,playerTotalTime:H?H.totalTime:0,playerPenaltySeconds:H?H.penaltySeconds:0,playerId:h.id})}return{get phase(){return g.phase},get playerVehicle(){return x},get drivers(){return _},get line(){return b},get countdownRemaining(){return g.countdownRemaining},get lastGateId(){return m},get standings(){return od([D(),...k()],R())},get result(){return X()},start(){A(),v.reset(),w=0,m=null,g.startStage(AM(e,b.length))},update(O){const H=O>0&&Number.isFinite(O)?Math.min(O,EM):0;if(H===0)return;g.update(H);const U=g.phase;if(!(U==="countdown"||U==="stage_select")){if(U==="racing"){P(H),I(H),w+=H;return}w>=r||_.every(B=>B.finished)||(P(H),w+=H)}},crossGate(O){g.crossGate(O)},restart(){A(),v.reset(),w=0,m=null,g.restart()},quit(){g.quit(),w=0,m=null,v.reset()}}}const CM=`
.apex-vscpu, .apex-vscpu * { box-sizing: border-box; }
.apex-vscpu {
  --fg: #eaf2ff; --muted: #a9bdd6; --accent: #7fd0ff; --good: #6ee7a0; --bad: #ff8f6b;
  --bg: rgba(9, 13, 20, .86); --border: rgba(150, 196, 255, .25);
  position: fixed; inset: 0; pointer-events: none;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--fg);
  font-size: clamp(12px, .8vw + 6px, 22px); line-height: 1.4;
}
.apex-vscpu .panel {
  pointer-events: auto; position: absolute; background: var(--bg); border: 1px solid var(--border);
  border-radius: 10px; padding: 12px 16px;
}
.apex-vscpu .countdown { left: 50%; top: 40%; transform: translate(-50%,-50%); font-size: clamp(48px, 9vw, 130px); font-weight: 800; }
.apex-vscpu .countdown.go { color: var(--good); }
.apex-vscpu .standings { left: 14px; top: 14px; min-width: 200px; }
.apex-vscpu .standings h2 { margin: 0 0 6px; font-size: .8em; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }
.apex-vscpu ol { list-style: none; margin: 0; padding: 0; }
.apex-vscpu li { display: flex; justify-content: space-between; gap: 14px; white-space: nowrap; }
.apex-vscpu li.me { color: var(--accent); font-weight: 700; }
.apex-vscpu .pos { color: var(--good); width: 2ch; }
.apex-vscpu .gap { color: var(--muted); }
.apex-vscpu .results { left: 50%; top: 46%; transform: translate(-50%,-50%); width: min(92vw, 520px); max-height: 88vh; overflow: auto; }
.apex-vscpu .results h2 { margin: 0 0 8px; font-size: 1.4em; }
.apex-vscpu .results .posline { margin: 0 0 10px; color: var(--good); font-size: 1.1em; }
.apex-vscpu .results .posline.invalid { color: var(--bad); }
.apex-vscpu table { width: 100%; border-collapse: collapse; }
.apex-vscpu th { text-align: left; color: var(--muted); font-weight: 600; padding: 0 8px 6px; }
.apex-vscpu th.num { text-align: right; }
.apex-vscpu td { padding: 3px 8px; border-bottom: 1px solid rgba(150,196,255,.14); }
.apex-vscpu td.num { text-align: right; }
.apex-vscpu tr.me td { color: var(--accent); font-weight: 700; }
.apex-vscpu .help { color: var(--muted); margin-top: 12px; font-size: .82em; }
.apex-vscpu .btn {
  pointer-events: auto; cursor: pointer; font: inherit; color: #06121f; background: var(--accent);
  border: 0; border-radius: 6px; padding: 8px 14px; margin: 10px 8px 0 0; font-weight: 700;
}
.apex-vscpu .btn.secondary { background: transparent; color: #cfe4ff; border: 1px solid rgba(150,196,255,.4); }
.apex-vscpu .hide { display: none !important; }
`;function ot(n,e,t){const i=document.createElement(n);return e&&(i.className=e),t!==void 0&&(i.textContent=t),i}function cd(n){if(n.gap===null)return"—";const e=n.gap;return Math.abs(e)<.005?"LEAD":`${e>0?"+":"-"}${$t(Math.abs(e))}`}class LM{handlers;root;countdown;standingsPanel;standingsList;resultsPanel;resultsBody;posLine;keyListener;keyboardEnabled=!0;constructor(e){this.handlers=e;const t=ot("style");t.textContent=CM,this.root=ot("div","apex-vscpu"),this.root.setAttribute("data-testid","apex-vscpu"),this.countdown=ot("div","panel countdown","3"),this.standingsPanel=ot("div","panel standings"),this.standingsPanel.append(ot("h2",void 0,"Standings")),this.standingsList=ot("ol"),this.standingsPanel.append(this.standingsList),this.resultsPanel=ot("div","panel results"),this.resultsPanel.append(ot("h2",void 0,"Race result")),this.posLine=ot("p","posline","");const i=ot("table"),s=ot("thead"),r=ot("tr");r.append(ot("th",void 0,"Pos"),ot("th",void 0,"Driver"),ot("th","num","Gap"),ot("th","num","Time")),s.append(r),this.resultsBody=ot("tbody"),i.append(s,this.resultsBody);const a=ot("button","btn","Restart");a.addEventListener("click",()=>this.handlers.onRestart());const o=ot("button","btn secondary","Quit");o.addEventListener("click",()=>this.handlers.onQuit());const l=ot("div","help","keys: W/A/S/D or arrows drive · R restart · Q quit");this.resultsPanel.append(this.posLine,i,a,o,l),this.root.append(t,this.countdown,this.standingsPanel,this.resultsPanel),this.keyListener=c=>this.onKey(c)}mount(e){e.append(this.root),document.addEventListener("keydown",this.keyListener)}dispose(){document.removeEventListener("keydown",this.keyListener),this.root.remove()}setKeyboardEnabled(e){this.keyboardEnabled=e}render(e){const t=e.phase;this.root.dataset.phase=t,this.countdown.classList.toggle("hide",t!=="countdown"),this.standingsPanel.classList.toggle("hide",t!=="racing");const i=t==="finished"||t==="invalidated";if(this.resultsPanel.classList.toggle("hide",!i),t==="countdown"){const s=e.countdownRemaining;this.countdown.textContent=s>0?String(s):"GO",this.countdown.classList.toggle("go",s<=0)}if(t==="racing"||t==="countdown"){const s=e.standings;this.standingsList.replaceChildren(),s.forEach((r,a)=>{const o=ot("li",r.isPlayer?"me":void 0),l=ot("span","pos",`${a+1}`),c=ot("span",void 0,r.isPlayer?"You":r.name),d=ot("span","gap",cd(r));o.append(l,c,d),this.standingsList.append(o)})}if(i){const s=e.result;if(this.resultsBody.replaceChildren(),s){s.standings.forEach((a,o)=>{const l=ot("tr",a.isPlayer?"me":void 0);l.append(ot("td",void 0,`${o+1}`),ot("td",void 0,a.isPlayer?"You":a.name),ot("td","num",cd(a)),ot("td","num",a.finishTime!==null?$t(a.finishTime):"—")),this.resultsBody.append(l)});const r=s.player.position;s.valid&&r!==null?(this.posLine.textContent=`P${r} · ${$t(s.player.totalTime)}`,this.posLine.classList.remove("invalid")):(this.posLine.textContent="Run invalidated — too many missed gates",this.posLine.classList.add("invalid"))}}}onKey(e){if(!this.keyboardEnabled||e.repeat)return;const t=e.key.toLowerCase();t==="q"?this.handlers.onQuit():t==="r"&&this.handlers.onRestart()}}function PM(n){const{checkpoints:e,finishId:t,countdownSeconds:i,penaltySeconds:s,maxPenalties:r,opponents:a}=n;if(!n.id)throw new Error("stage.id is required");if(!t)throw new Error("stage.finishId is required");if(e.length===0)throw new Error("a stage needs at least one checkpoint");const o=new Set;if(e.forEach((d,f)=>{if(!d.id)throw new Error(`checkpoint[${f}].id is required`);if(d.id===t)throw new Error(`checkpoint id "${d.id}" collides with the finish id`);if(o.has(d.id))throw new Error(`duplicate checkpoint id "${d.id}"`);if(o.add(d.id),d.index!==f)throw new Error(`checkpoint "${d.id}" has index ${d.index}; expected ${f} (dense ascending)`)}),!(i>=0))throw new Error("countdownSeconds must be >= 0");if(!(s>=0))throw new Error("penaltySeconds must be >= 0");if(!(r>=0))throw new Error("maxPenalties must be >= 0");if(n.laps!==void 0&&(!Number.isInteger(n.laps)||n.laps<1))throw new Error("laps must be a positive integer");for(const d of a){if(!d.name)throw new Error("opponent.name is required");if(!Number.isFinite(d.time)||d.time<0)throw new Error(`opponent "${d.name}" needs a finite time >= 0`)}const l=new Set([...o,t]);let c=Number.NEGATIVE_INFINITY;for(const d of n.referenceSplits??[]){if(!l.has(d.checkpointId))throw new Error(`referenceSplits references unknown gate "${d.checkpointId}"`);if(!Number.isFinite(d.time)||d.time<0)throw new Error(`reference split "${d.checkpointId}" needs a finite time >= 0`);if(d.time<c)throw new Error("referenceSplits times must be non-decreasing (cumulative)");c=d.time}return n}function DM(){return PM({id:"hairpin-hollow",name:"Hairpin Hollow",checkpoints:[{id:"cp-1",index:0,name:"Hairpin"},{id:"cp-2",index:1,name:"Crest"},{id:"cp-3",index:2,name:"Chicane"}],finishId:"finish",countdownSeconds:3,penaltySeconds:5,maxPenalties:3,opponents:[{name:"Vega",time:42.5},{name:"Kovač",time:47.9},{name:"Rustad",time:55.2}],referenceSplits:[{checkpointId:"cp-1",time:12},{checkpointId:"cp-2",time:24},{checkpointId:"cp-3",time:34},{checkpointId:"finish",time:44}]})}function NM(n={}){const e=new ry(n.stage??DM(),{maxDelta:n.maxDelta,playerName:n.playerName}),t=n.gates?new Bu(n.gates):null,i=t?e.subscribe(a=>{a.phase==="countdown"&&t.reset()}):null,s={onStart:()=>e.start(),onRestart:()=>e.restart(),onQuit:()=>e.quit(),onNextStage:()=>n.onNextStage?.()},r=new Sy(s);return n.stageSelect===!1&&r.setStageSelectEnabled(!1),r.setTelemetry(n.telemetry?()=>n.telemetry.read():null),r.setMinimap(n.minimap??null),typeof document<"u"&&(r.mount(n.hudRoot??document.body),r.render(e.controller)),{session:e,hud:r,update:a=>{if(e.update(a),t&&n.carPosition&&e.controller.inputEnabled){const o=e.controller.currentLap;for(const l of t.update(n.carPosition()))e.crossGate(l);e.controller.currentLap!==o&&t.reset()}r.render(e.controller)},render:()=>r.render(e.controller),setGates:a=>t?.setGates(a),dispose:()=>{i?.(),n.telemetry?.dispose(),r.dispose()}}}const Ds=["throttle","brake","steerLeft","steerRight","handbrake"],ds={throttle:"Accelerate",brake:"Brake / reverse",steerLeft:"Steer left",steerRight:"Steer right",handbrake:"Handbrake"},IM={throttle:0,brake:0,steerLeft:0,steerRight:0,handbrake:0};function Hu(){return{...IM}}function ur(n){return Number.isFinite(n)?Math.min(1,Math.max(0,n)):0}function Vu(n){const e=ur(n.steerRight)-ur(n.steerLeft);return{throttle:ur(n.throttle),brake:ur(n.brake),steer:Math.min(1,Math.max(-1,e)),handbrake:n.handbrake>.5}}function Un(n){return{device:"keyboard",kind:"button",code:n}}function us(n){return{device:"gamepad",kind:"button",code:n}}function ld(n){return{device:"gamepad",kind:"axis",code:n}}const Mi={throttle:[Un("KeyW"),Un("ArrowUp"),us("7"),us("0")],brake:[Un("KeyS"),Un("ArrowDown"),us("6"),us("1")],steerLeft:[Un("KeyA"),Un("ArrowLeft"),ld("0")],steerRight:[Un("KeyD"),Un("ArrowRight"),ld("0")],handbrake:[Un("Space"),us("2")]},UM={0:"A / Cross",1:"B / Circle",2:"X / Square",3:"Y / Triangle",4:"LB / L1",5:"RB / R1",6:"LT / L2",7:"RT / R2",8:"Back / Share",9:"Start / Options",10:"D-pad up",11:"D-pad down",12:"D-pad left",13:"D-pad right"};function FM(n){return n.kind==="axis"}function Zi(n){return`${n.device}:${n.kind}:${n.code}`}function hs(n){return n.device==="keyboard"?n.code.replace(/^Key/,"").replace(/^Digit/,""):n.kind==="axis"?`Stick ${n.code}`:UM[n.code]??`Button ${n.code}`}function OM(n){if(typeof n!="object"||n===null)return!1;const e=n;return(e.device==="keyboard"||e.device==="gamepad")&&(e.kind==="button"||e.kind==="axis")&&typeof e.code=="string"&&e.code.length>0}function Wu(n){const e=new Set,t=[];for(const i of n){const s=Zi(i);e.has(s)||(e.add(s),t.push(i))}return t}function Xu(n){return{throttle:[...n.throttle],brake:[...n.brake],steerLeft:[...n.steerLeft],steerRight:[...n.steerRight],handbrake:[...n.handbrake]}}function Lo(n){const e=typeof n=="object"&&n!==null?n:{},t={};for(const i of Ds){const s=e[i],r=Array.isArray(s)?s.filter(OM):[],a=Wu(r);t[i]=a.length>0?a:[...Mi[i]]}return t}function zM(n){const e=new Map;for(const i of Ds)for(const s of n[i]){if(FM(s))continue;const r=Zi(s),a=e.get(r);a?a.actions.includes(i)||a.actions.push(i):e.set(r,{binding:s,actions:[i]})}const t=[];for(const i of e.values())i.actions.length>1&&t.push({binding:i.binding,actions:[...i.actions].sort()});return t}function BM(n,e,t){const i=Zi(e);return Ds.filter(s=>s!==t&&n[s].some(r=>Zi(r)===i))}function kM(n,e,t){const i=Xu(n),s=Zi(t);for(const r of Ds)i[r]=i[r].filter(a=>Zi(a)!==s);return i[e]=Wu([...i[e],t]),i}function $u(){return Xu(Mi)}function GM(n){return typeof n=="function"?n():n}function HM(n,e=Mi){const t=GM(e),i=Hu();for(const s of Object.keys(t))for(const r of t[s])r.device!=="keyboard"||!n.has(r.code)||(i[s]=1);return i}function VM(n,e=Mi){return Vu(HM(n,e))}function qu(n,e=Mi){const t=new Set,i=a=>{t.add(a.code),(a.code==="Space"||a.code.startsWith("Arrow"))&&a.preventDefault()},s=a=>{t.delete(a.code)},r=()=>{t.clear()};return n.addEventListener("keydown",i),n.addEventListener("keyup",s),n.addEventListener("blur",r),{read:()=>t.size===0?{...jn}:VM(t,e),dispose:()=>{n.removeEventListener("keydown",i),n.removeEventListener("keyup",s),n.removeEventListener("blur",r),t.clear()}}}const WM=["Update to the latest version of Chrome, Edge, Firefox, or Safari 16 or newer.","Enable hardware acceleration / WebGL in your browser settings, then reload.","On a virtual machine or remote desktop, enable GPU passthrough or switch to a machine with a supported GPU.","Try a different browser or device — Apex Rally requires a WebGL2-capable GPU."];function XM(n){const e=n.missing.length>0?[...n.missing]:["WebGL2"];return{title:"Apex Rally can't run in this browser",summary:n.reason,reasons:e,steps:[...WM]}}function $M(n,e,t=document){const i=XM(e),s=t.createElement("div");s.className="support-screen",s.setAttribute("role","alert"),s.setAttribute("data-support",e.level),s.setAttribute("data-missing",i.reasons.join(","));const r=t.createElement("h1");r.className="support-screen__title",r.textContent=i.title,s.appendChild(r);const a=t.createElement("p");a.className="support-screen__summary",a.textContent=i.summary,s.appendChild(a);const o=t.createElement("p");o.className="support-screen__label",o.textContent="Missing requirement",s.appendChild(o);const l=t.createElement("ul");l.className="support-screen__reasons";for(const f of i.reasons){const u=t.createElement("li");u.textContent=f,l.appendChild(u)}s.appendChild(l);const c=t.createElement("p");c.className="support-screen__label",c.textContent="What you can do",s.appendChild(c);const d=t.createElement("ol");d.className="support-screen__steps";for(const f of i.steps){const u=t.createElement("li");u.textContent=f,d.appendChild(u)}return s.appendChild(d),n.replaceChildren(s),{element:s,dispose(){s.parentNode===n&&n.replaceChildren()}}}function qM(){return[{id:"time-trial",label:"Time Trial",description:"Race the clock on the stage you chose."},{id:"vs-cpu",label:"Race vs CPU",description:"Head-to-head against seeded CPU drivers."}]}function YM(){return ku.map(n=>({id:n,label:cc(n).label}))}const KM=["Very easy","Easy","Medium","Hard","Expert"];function Yu(n){return Number.isFinite(n)?Math.min(5,Math.max(1,Math.round(n))):1}function ZM(n){return!Number.isFinite(n)||n<=0?"—":n<1e3?`${Math.round(n)} m`:`${(n/1e3).toFixed(1)} km`}function JM(n){const e=Yu(n);return{glyph:"★".repeat(e)+"☆".repeat(5-e),text:KM[e-1]}}function QM(n){const e=Yu(n.difficulty),t=JM(e);return{id:n.id,name:n.name,biome:n.biome,lengthText:ZM(n.lengthM),difficulty:e,difficultyText:t.text,difficultyGlyph:t.glyph}}function jM(n){return n.map(QM)}function eb(n,e){if(n.length===0)return e;const t=n.indexOf(e);return n[(t+1)%n.length]}function tb(){return{title:"Apex Rally",tagline:"Point-to-point rally racing",playLabel:"Play",tutorialLabel:"Tutorial",settingsLabel:"Settings"}}function nb(n){const e=Math.min(1,Math.max(0,n.game.volume));return{volumePercent:Math.round(e*100),voice:n.game.voice,reducedMotion:n.accessibility.reducedMotion,tutorialSeen:n.game.tutorialSeen}}const uc=["auto","on","off"],Ku=["default","deuteranopia","protanopia","tritanopia"],Po=1,Do=2,ib=0,sb=.5,Zu=1,rb="apex.settings.v1",yn={input:{deadzone:.15},accessibility:{reducedMotion:"auto",colorBlindMode:"default",textScale:1},game:{volume:.8,voice:!0,tutorialSeen:!1}};function No(){return{version:Zu,input:{bindings:$u(),deadzone:yn.input.deadzone},accessibility:{...yn.accessibility},game:{...yn.game}}}function dd(n,e,t,i){return typeof n!="number"||!Number.isFinite(n)?i:Math.min(t,Math.max(e,n))}function ab(n,e,t,i){return typeof n!="number"||!Number.isFinite(n)||n<e||n>t?i:n}function ud(n,e,t){return typeof n=="string"&&e.includes(n)?n:t}function Er(n){const e=typeof n=="object"&&n!==null?n:{},t=typeof e.input=="object"&&e.input!==null?e.input:{},i=typeof e.accessibility=="object"&&e.accessibility!==null?e.accessibility:{},s=typeof e.game=="object"&&e.game!==null?e.game:{};return{version:Zu,input:{bindings:Lo(t.bindings),deadzone:ab(t.deadzone,ib,sb,yn.input.deadzone)},accessibility:{reducedMotion:ud(i.reducedMotion,uc,yn.accessibility.reducedMotion),colorBlindMode:ud(i.colorBlindMode,Ku,yn.accessibility.colorBlindMode),textScale:dd(i.textScale,Po,Do,yn.accessibility.textScale)},game:{volume:dd(s.volume,0,1,yn.game.volume),voice:typeof s.voice=="boolean"?s.voice:yn.game.voice,tutorialSeen:typeof s.tutorialSeen=="boolean"?s.tutorialSeen:yn.game.tutorialSeen}}}function ob(n=No()){let e=Er(n);return{load:()=>Er(e),save:t=>{e=Er(t)},persistent:!1}}function cb(n,e=rb){return n?{load:()=>{try{const i=n.getItem(e);return i?Er(JSON.parse(i)):No()}catch{return No()}},save:i=>{try{n.setItem(e,JSON.stringify(i))}catch{}},persistent:!0}:ob()}const lb=`
.apex-menu, .apex-menu * { box-sizing: border-box; }
.apex-menu {
  position: fixed; inset: 0; z-index: 20; display: grid;
  padding: calc(var(--gutter) + var(--safe-t)) var(--gutter) calc(var(--gutter) + var(--safe-b));
  overflow: auto;
  background: var(--apex-scrim);
  background-image: var(--apex-grad-vignette);
}
.apex-menu[hidden] { display: none !important; }
/* Centre a screen when it fits; stack it below the safe area when it overflows, so a
   tall menu (the stage select on a phone) can never clip its header above the
   viewport (#APEX-66). */
.apex-menu__screen { width: min(100%, var(--maxw-shell)); margin: auto; }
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

/* Race mode + difficulty (#APEX-63) ----------------------------------------- */
.apex-modes { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--space-3); margin: 0 0 var(--space-4); }
.apex-mode {
  text-align: left; cursor: pointer; font: inherit; color: var(--apex-fg);
  background: var(--apex-glass); border: 1px solid var(--apex-hairline);
  border-radius: var(--radius-md); padding: var(--space-3) var(--space-4);
  display: grid; gap: var(--space-1);
}
.apex-mode:hover { border-color: var(--apex-accent); }
.apex-mode[aria-pressed="true"] { border-color: var(--apex-good); box-shadow: inset 0 0 0 2px rgba(110,231,160,.5); }
.apex-mode__label { font-weight: 700; }
.apex-mode__desc { color: var(--apex-muted); font-size: var(--fs-xs); }
.apex-difficulty { display: flex; align-items: center; gap: var(--space-3); flex-wrap: wrap; margin: 0 0 var(--space-5); }
.apex-difficulty label { font-weight: 700; }
.apex-difficulty select { font: inherit; color: var(--apex-fg); background: var(--apex-glass); border: 1px solid var(--apex-hairline); border-radius: var(--radius-sm); padding: var(--space-2) var(--space-3); }
.apex-difficulty[hidden] { display: none !important; }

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
`;function De(n,e,t){const i=document.createElement(n);return e&&(i.className=e),t!==void 0&&(i.textContent=t),i}function db(n,e,t,i){es(document);const s=De("style");s.textContent=lb;const r=De("div","apex-menu apex-shell");r.setAttribute("data-testid","apex-menu");const a=De("div","apex-menu__sr");a.setAttribute("role","status"),a.setAttribute("aria-live","polite"),a.setAttribute("aria-atomic","true");const o=De("section","apex-menu__screen");o.setAttribute("aria-label","Main menu");const l=tb(),c=De("div","apex-menu__hero"),d=De("div","apex-stripe");d.setAttribute("aria-hidden","true");const f=De("h1","apex-menu__title");f.append(document.createTextNode("APEX "));const u=De("em",void 0,"RALLY");f.append(u);const p=De("p","apex-menu__tagline",l.tagline),g=De("div","apex-menu__actions"),v=De("button","apex-btn apex-btn--primary",l.playLabel);v.type="button",v.setAttribute("data-autofocus","");const x=De("button","apex-btn secondary",l.tutorialLabel);x.type="button";const h=De("button","apex-btn secondary",l.settingsLabel);h.type="button",g.append(v,x,h);const _=De("p","apex-menu__first-run","First time? The tutorial walks you through accelerate, brake, handbrake and steering.");_.setAttribute("role","note"),c.append(d,f,p,g,_);const b=De("div","apex-menu__footer"),S=De("span",void 0,"Keyboard · Gamepad · Touch"),w=De("span",void 0,"Apex Rally");b.append(S,w),o.append(c,b);const y=De("section","apex-menu__screen");y.setAttribute("aria-label","Stage select"),y.hidden=!0;const m=De("div","apex-menu__header"),M=De("h2",void 0,"Choose a stage"),R=De("button","apex-btn secondary","Back");R.type="button",m.append(M,R);const A=De("div","apex-cards");A.setAttribute("role","group"),A.setAttribute("aria-label","Stages");const L=De("p","apex-cards__empty","No stages are installed yet.");L.hidden=!0;const P=De("div","apex-modes");P.setAttribute("role","group"),P.setAttribute("aria-label","Race mode");const I=[];for(const V of qM()){const K=De("button","apex-mode");K.type="button",K.dataset.mode=V.id,K.setAttribute("aria-pressed",V.id==="time-trial"?"true":"false"),K.append(De("span","apex-mode__label",V.label),De("span","apex-mode__desc",V.description)),K.addEventListener("click",()=>lt(V.id)),P.append(K),I.push({id:V.id,button:K})}const D=De("div","apex-difficulty"),k=De("label",void 0,"Difficulty");k.htmlFor="apex-mode-difficulty";const X=De("select");X.id="apex-mode-difficulty";for(const V of YM()){const K=De("option");K.value=V.id,K.textContent=V.label,X.append(K)}D.append(k,X),D.hidden=!0;const O=De("div","apex-menu__actions"),H=De("button","apex-btn apex-btn--primary","Race");H.type="button",H.disabled=!0,O.append(H),y.append(m,A,L,P,D,O);const U=[];for(const V of jM(e)){const K=De("button","apex-card");K.type="button",K.dataset.stageId=V.id,K.setAttribute("aria-pressed","false");const ae=De("span","apex-card__name",V.name),ue=De("span","apex-card__meta",`${V.biome} · ${V.lengthText}`),ee=De("span","apex-card__difficulty",`${V.difficultyGlyph} ${V.difficultyText}`);K.append(ae,ue,ee),K.addEventListener("click",()=>Nt(V.id)),A.append(K),U.push({id:V.id,button:K})}L.hidden=U.length>0;const B=De("section","apex-menu__screen");B.setAttribute("aria-label","Settings"),B.hidden=!0;const Y=De("div","apex-menu__header"),re=De("h2",void 0,"Settings"),pe=De("button","apex-btn secondary","Back");pe.type="button",Y.append(re,pe);const j=De("div","apex-settings"),le=De("div","apex-setting"),ve=De("label",void 0,"Master volume");ve.htmlFor="apex-setting-volume";const ge=De("input");ge.type="range",ge.id="apex-setting-volume",ge.min="0",ge.max="100",ge.step="1";const ie=De("span","apex-hint","");le.append(ve,ge,ie);const be=De("div","apex-setting"),$e=De("label");$e.htmlFor="apex-setting-voice";const Se=De("input");Se.type="checkbox",Se.id="apex-setting-voice";const Ne=De("span",void 0," Co-driver voice");$e.append(Se,Ne);const Ve=De("span","apex-hint","Read pace notes aloud during a stage.");be.append($e,Ve);const Ue=De("div","apex-setting"),rt=De("label",void 0,"Reduce motion");rt.htmlFor="apex-setting-motion";const Qe=De("select");Qe.id="apex-setting-motion";for(const V of uc){const K=De("option");K.value=V,K.textContent=V==="auto"?"Auto (follow system)":V==="on"?"On":"Off",Qe.append(K)}const _t=De("span","apex-hint","Disable menu, HUD and camera motion.");Ue.append(rt,Qe,_t),j.append(le,be,Ue),B.append(Y,j),r.append(s,a,o,y,B),n.append(r);let at="home",gt=null,ht="time-trial",xt=t;function qe(){r.classList.toggle("reduced-motion",xt.accessibility.reducedMotion==="on")}function yt(V){a.textContent=V}function z(V){at=V,o.hidden=V!=="home",y.hidden=V!=="stage_select",B.hidden=V!=="settings",r.dataset.screen=V,Te(),qe(),(V==="stage_select"?gt&&U.find(ae=>ae.id===gt)?.button||U[0]?.button:V==="settings"?ge:v)?.focus(),yt(V==="home"?"Main menu.":V==="stage_select"?"Stage select. Choose a stage, then Race.":"Settings.")}function Nt(V){gt=V;for(const ae of U)ae.button.setAttribute("aria-pressed",ae.id===V?"true":"false");H.disabled=!1,i.onStageSelected(V);const K=e.find(ae=>ae.id===V)?.name??V;yt(`Selected ${K}. Press Race to start.`)}function lt(V){ht=V;for(const K of I)K.button.setAttribute("aria-pressed",K.id===V?"true":"false");D.hidden=V!=="vs-cpu",yt(V==="vs-cpu"?"Race vs CPU. Choose a difficulty, then Race.":"Time Trial. Press Race to start.")}function Ye(V,K){xt=V,i.onSettingsChange(xt),Te(),qe(),yt(K)}function de(V){return{...xt,game:{...xt.game,...V}}}function ft(V){return{...xt,accessibility:{...xt.accessibility,reducedMotion:V}}}function Te(){const V=nb(xt);ge.value=String(V.volumePercent),ie.textContent=`${V.volumePercent}%`,Se.checked=V.voice,Qe.value=V.reducedMotion,_.hidden=V.tutorialSeen}function Ie(){for(const V of I)V.button.setAttribute("aria-pressed",V.id===ht?"true":"false");D.hidden=ht!=="vs-cpu"}function C(V){xt=V,Te(),qe()}v.addEventListener("click",()=>z("stage_select")),x.addEventListener("click",()=>i.onTutorial()),h.addEventListener("click",()=>z("settings")),R.addEventListener("click",()=>z("home")),pe.addEventListener("click",()=>z("home")),H.addEventListener("click",()=>{gt&&(ht==="vs-cpu"?i.onRaceVsCpu(gt,X.value):i.onRace(gt))}),ge.addEventListener("input",()=>Ye(de({volume:Number(ge.value)/100}),`Volume ${ge.value} percent.`)),Se.addEventListener("change",()=>Ye(de({voice:Se.checked}),Se.checked?"Voice on.":"Voice off.")),Qe.addEventListener("change",()=>Ye(ft(Qe.value),`Reduced motion ${Qe.value}.`));const E=V=>{V.key==="Escape"&&at!=="home"&&z("home")};r.addEventListener("keydown",E),Te(),qe(),r.dataset.screen="home";function W(){gt=null;for(const V of U)V.button.setAttribute("aria-pressed","false");ht="time-trial",Ie(),H.disabled=!0,z("home")}return{element:r,get screen(){return at},get selectedId(){return gt},get mode(){return ht},get tier(){return X.value},showScreen:z,setSettings:C,reset:W,dispose(){r.removeEventListener("keydown",E),r.remove()}}}const ub=[{id:"accelerate",title:"Accelerate",instruction:"Hold W or ↑ to accelerate.",isSatisfied:n=>n.throttle>0},{id:"brake",title:"Brake",instruction:"Press S or ↓ to brake.",isSatisfied:n=>n.brake>0},{id:"handbrake",title:"Handbrake",instruction:"Press Space to pull the handbrake and slide the tail out.",isSatisfied:n=>n.handbrake},{id:"steer",title:"Steering",instruction:"Steer with A/D or ←/→ while the car is rolling.",isSatisfied:(n,e)=>n.steer!==0&&e>1}];class hb{constructor(e=ub){this.lessons=e}lessons;idx=0;get total(){return this.lessons.length}get index(){return this.idx}get lesson(){return this.idx<this.lessons.length?this.lessons[this.idx]:null}get complete(){return this.idx>=this.lessons.length}observe(e,t=0){const i=this.lesson;return!i||!i.isSatisfied(e,t)?!1:(this.idx+=1,!0)}reset(){this.idx=0}get srText(){const e=this.lesson;return e?`Lesson ${this.idx+1} of ${this.total}: ${e.title}. ${e.instruction}`:"Tutorial complete."}}const fb=`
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
`;function Sn(n,e,t){const i=document.createElement(n);return e&&(i.className=e),t!==void 0&&(i.textContent=t),i}function pb(n,e){const t=Sn("style");t.textContent=fb;const i=Sn("div","apex-tutorial");i.setAttribute("data-testid","apex-tutorial"),i.hidden=!0;const s=Sn("div","apex-tutorial__step",""),r=Sn("div","apex-tutorial__title",""),a=Sn("div","apex-tutorial__instruction",""),o=Sn("div","apex-tutorial__progress");o.setAttribute("aria-hidden","true");const l=Sn("div"),c=Sn("button",void 0,"Skip tutorial");c.type="button",c.addEventListener("click",()=>e()),l.append(c);const d=Sn("div","apex-tutorial__step");d.setAttribute("role","status"),d.setAttribute("aria-live","polite"),d.setAttribute("aria-atomic","true"),i.append(t,d,s,r,a,o,l),n.append(i);const f=[];function u(g,v,x){for(;f.length<g;){const h=Sn("div","apex-tutorial__pip");f.push(h),o.append(h)}f.forEach((h,_)=>{const b=x||_<v,S=!x&&_===v;h.className=`apex-tutorial__pip${b?" done":S?" active":""}`})}let p="";return{element:i,update(g){i.hidden=!1;const v=g.lesson;u(g.total,g.index,g.complete);const x=g.srText;x!==p&&(p=x,v?(s.textContent=`Step ${g.index+1} of ${g.total}`,r.textContent=v.title,a.textContent=v.instruction,d.textContent=x):(s.textContent="",r.textContent="Tutorial complete",a.textContent="Nice driving — you're ready to race.",d.textContent=x))},focus(){c.focus()},dispose(){i.remove()}}}const Ju={reduced:!1};function Qu(n,e){return n==="on"?"reduced":n==="off"?"full":e?"reduced":"full"}function mb(n){return{reduced:n==="reduced"}}function gb(n){return Number.isFinite(n)?Math.min(1,Math.max(0,n)):0}function ju(n,e){if(n.reduced)return{shake:0,blur:0};const t=gb(e),i=t*t;return{shake:.28*i,blur:2.4*i}}function eh(n,e,t=1){if(!(e>0)||!Number.isFinite(e))return{x:0,y:0};const i=Number.isFinite(n)?n:0;return{x:Math.sin(i*37.1+t*1.7)*e,y:Math.sin(i*43.7+t*2.3)*e*.6}}const xb=1,Ca=Math.PI*2;function _b(n,e,t){let i=(e-n)%Ca;return i>Math.PI&&(i-=Ca),i<-Math.PI&&(i+=Ca),n+i*t}function fs(n,e,t){return n+(e-n)*t}function vb(n,e){const t=n.frames;if(t.length===0)return null;const i=t[0],s=t[t.length-1];if(e<=i.time)return i;if(e>=s.time)return s;let r=0,a=t.length-1;for(;r<a;){const u=r+a+1>>1;t[u].time<=e?r=u:a=u-1}const o=t[r],l=t[r+1],c=l.time-o.time,d=c>1e-12?(e-o.time)/c:0,f=o.cars.map((u,p)=>{const g=l.cars[p];return{x:fs(u.x,g.x,d),z:fs(u.z,g.z,d),yaw:_b(u.yaw,g.yaw,d),speed:fs(u.speed,g.speed,d),progress:fs(u.progress,g.progress,d)}});return{step:o.step,time:fs(o.time,l.time,d),cars:f}}function Sb(n,e,t,i){return{version:xb,generator:"apex-rally",stageId:n.stageId,seed:n.seed,dt:n.dt,sampleEvery:Math.max(1,Math.floor(i.sampleEvery)),referenceTime:n.referenceTime,window:[n.window[0],n.window[1]],finishOrder:[...n.finishOrder],splits:t.map(s=>({...s})),frames:e.map(s=>({step:s.step,time:s.time,cars:s.cars.map(r=>({...r}))}))}}class yb{trace;constructor(e){this.trace=e}poseAt(e){return vb(this.trace,e)}get finishOrder(){return this.trace.finishOrder}get carCount(){return this.trace.frames[0]?.cars.length??0}get duration(){const e=this.trace.frames;return e.length>0?e[e.length-1].time:0}}function Ts(n=13777980){const e=new Bn,t=new Tt(new An(1.8,.7,3.6),new gn({color:n,roughness:.45,metalness:.25}));t.position.y=.75,t.castShadow=!0,e.add(t);const i=new Tt(new An(1.4,.6,1.6),new gn({color:1845043,roughness:.3,metalness:.4}));i.position.set(0,1.35,-.2),i.castShadow=!0,e.add(i);for(const[s,r]of[[.9,1.25],[-.9,1.25],[.9,-1.25],[-.9,-1.25]]){const a=new Tt(new Rs(.36,.36,.28,20),new gn({color:1316893,roughness:.9}));a.rotation.z=Math.PI/2,a.position.set(s,.36,r),a.castShadow=!0,e.add(a)}return e}const hd=[13777980,3718648,15911244,6274943,12616956,16486972],Mb=1/60;function bb(n,e={}){const t=new Br;t.background=new Fe(724499),t.fog=new yi(724499,90,360);const i=new qt(58,1,.1,3e3),s=tc(t,{shadowMapSize:1024,timeOfDay:e.timeOfDay??"midday",weather:e.weather??n.weather}),r=e.motion??Ju,a=Fr(n);t.add(a.group);const o=ii(n.spline,n.road.sampleStep),l=R=>o.sampleAtT(ke(R,0,1)).position.y,{line:c,drivers:d}=dc(n,{seed:e.seed??7,tier:e.tier}),f=d.map((R,A)=>{const L=Ts(hd[A%hd.length]),P=R.vehicle.getState();return L.position.set(P.x,l(ke(R.distance/Math.max(c.length,1),0,1)),P.z),L.rotation.y=P.yaw,t.add(L),L}),u=e.ghost?new yb(e.ghost):null,p=u?Array.from({length:u.carCount},()=>{const R=Ts(16119285);return R.traverse(A=>{const L=A.material;L&&(L.transparent=!0,L.opacity=.32,L.depthWrite=!1)}),t.add(R),R}):[];function g(){if(!u)return;const R=u.poseAt(h);if(!R)return;const A=Math.min(p.length,R.cars.length);for(let L=0;L<A;L+=1){const P=R.cars[L];p[L].position.set(P.x,l(ke(P.progress,0,1)),P.z),p[L].rotation.y=P.yaw}}let v=d.map(R=>{const A=R.vehicle.getState();return{x:A.x,z:A.z,y:l(ke(R.distance/Math.max(c.length,1),0,1)),yaw:A.yaw}}),x=v.map(R=>({...R})),h=0,_=!1,b={shake:0,blur:0};function S(){return d.reduce((R,A)=>A.distance>R.distance?A:R,d[0])}function w(){const R=d.filter(A=>!A.finished);return R.length>0?R:d}function y(R){const A=w();let L=0,P=0,I=0,D=0,k=1/0,X=-1/0,O=1/0,H=-1/0;for(const le of A){const ve=d.indexOf(le),ge=v[ve],ie=x[ve],be=ge.x+(ie.x-ge.x)*R,$e=ge.z+(ie.z-ge.z)*R,Se=ge.yaw+(ie.yaw-ge.yaw)*R;L+=be,P+=$e,I+=Math.sin(Se),D+=Math.cos(Se),k=Math.min(k,be),X=Math.max(X,be),O=Math.min(O,$e),H=Math.max(H,$e)}const U=A.length;L/=U,P/=U;const B=Math.hypot(I,D);if(B<1e-6){const le=c.sampleAtDistance(S().distance);I=le.tangent.x,D=le.tangent.z}else I/=B,D/=B;const Y=Math.max(X-k,H-O),re=ke(13+Y*.8,13,46),pe=ke(6+Y*.45,6,20);i.position.set(L-I*re,pe,P-D*re),i.lookAt(L+I*6,1.2,P+D*6),b=ju(r,ke(S().speed()/45,0,1));const j=eh(h,b.shake);i.position.x+=j.x,i.position.y+=j.y}const m=new G;function M(){i.updateMatrixWorld();let R=0;for(const A of w()){const L=A.vehicle.getState();m.set(L.x,1,L.z).project(i),m.x>=-1&&m.x<=1&&m.y>=-1&&m.y<=1&&m.z>=-1&&m.z<=1&&(R+=1)}return R}return y(1),g(),{scene:t,camera:i,circuitId:n.id,carCount:d.length,world:a,sky:s,get weather(){return s.weather},setWeather(R){return s.setWeather(R).weather},ghostFinishOrder(){return u?u.finishOrder:null},get simulationTime(){return h},get leaderId(){return S().id},get leaderProgress(){return ke(S().distance/Math.max(c.length,1),0,1)},cameraEffects(){return b},snapshot(){return{time:h,roadHalfWidth:n.road.width/2,leaderId:S().id,onScreen:M(),cars:d.map(R=>{const A=R.vehicle.getState();return{id:R.id,x:A.x,z:A.z,yaw:A.yaw,speed:R.speed(),centerOffset:R.centerOffset,curvature:R.curvature,progress:ke(R.distance/Math.max(c.length,1),0,1),finished:R.finished}})}},update(R){if(_)return;const A=R>0&&Number.isFinite(R)?R:Mb;h+=A;const L=d.map((P,I)=>{if(P.finished)return{throttle:0,brake:.4,steer:0,handbrake:!1};const D=ke(P.distance/Math.max(c.length,1),0,1),k=P.control(c,an(n,D,s.weather),d);return P.distance>=c.length-.5?(P.markFinished(h),lc(P,c,n.road.width/2,I),{throttle:0,brake:.4,steer:0,handbrake:!1}):k});v=x,x=d.map((P,I)=>{const D=ke(P.distance/Math.max(c.length,1),0,1),k=an(n,D,s.weather);P.vehicle.step(L[I],A,k),P.finished||a.containment.apply(P.vehicle);const X=P.vehicle.getState();return{x:X.x,z:X.z,y:l(D),yaw:X.yaw}}),g()},interpolate(R){if(_)return;const A=ke(R,0,1);for(let L=0;L<f.length;L+=1){const P=v[L],I=x[L];f[L].position.set(P.x+(I.x-P.x)*A,P.y+(I.y-P.y)*A,P.z+(I.z-P.z)*A),f[L].rotation.y=P.yaw+(I.yaw-P.yaw)*A}y(A)},resize(R,A){const L=R>0?R:1,P=A>0?A:1;i.aspect=L/P,i.updateProjectionMatrix()},dispose(){if(!_){_=!0,Or(a),s.dispose();for(const R of[...f,...p])R.traverse(A=>{const L=A;L.geometry?.dispose(),L.material?.dispose()});t.clear()}}}}const Eb=new G(0,4.5,-10),fd=7,wb=1.2;function hr(n,e,t){return n+(e-n)*t}function Tb(n){n.traverse(e=>{const t=e;t.geometry&&t.geometry.dispose();const i=t.material;if(Array.isArray(i))for(const s of i)s.dispose();else i&&i.dispose()})}function Ab(n,e={}){const{scene:t,camera:i,world:s,circuit:r,spline:a,weather:o}=n,l=new rc,c=Ts(e.color);t.add(c);const d=r.start.position[0],f=r.start.position[2],u=r.start.headingDeg*Math.PI/180,p=P=>a.sampleAtT(ke(P,0,1)).position.y;let g={...jn},v=an(r,0,o()),x=0,h=l.telemetry(),_={x:d,y:p(0),z:f,yaw:u},b={..._},S=!1;const w=new G,y=new G;function m(P){c.position.set(P.x,P.y,P.z),c.rotation.y=P.yaw}function M(P){w.copy(Eb).applyAxisAngle(new G(0,1,0),P.yaw),i.position.set(P.x+w.x,P.y+w.y,P.z+w.z),y.set(P.x+Math.sin(P.yaw)*fd,P.y+wb,P.z+Math.cos(P.yaw)*fd),i.lookAt(y),i.updateMatrixWorld()}function R(P){m(P),M(P)}function A(P,I,D){l.reset({x:P,z:I,yaw:D}),x=s.containment.project(P,I).t,v=an(r,x,o()),h=l.telemetry(),_={x:P,y:p(x),z:I,yaw:D},b={..._},R(b)}function L(){A(d,f,u)}return L(),{vehicle:l,mesh:c,get surface(){return v},get progress(){return x},telemetry(){return h},setInput(P){g={...P}},position(){return{x:b.x,z:b.z}},speedKmh(){return h.speedKmh},place(P,I,D=0){A(P,I,D)},reset:L,update(P){if(S)return;_={...b};const I=l.getState(),D=s.containment.project(I.x,I.z);v=an(r,D.t,o());const k=e.input?e.input():g;l.step(k,P,v),s.containment.apply(l);const X=l.getState();x=s.containment.project(X.x,X.z).t,b={x:X.x,y:p(x),z:X.z,yaw:X.yaw},h=l.telemetry(),R(b)},interpolate(P){if(S)return;const I=ke(P,0,1),D={x:hr(_.x,b.x,I),y:hr(_.y,b.y,I),z:hr(_.z,b.z,I),yaw:hr(_.yaw,b.yaw,I)};R(D)},dispose(){S||(S=!0,t.remove(c),Tb(c))}}}const Rb=6,Cb="finish";function Lb(n,e={}){const{traceEvery:t,checkpoints:i,...s}=e,r=t&&t>0?Math.floor(t):Rb,a=(i??n.checkpoints.map(g=>({id:g.id,t:g.t}))).slice().sort((g,v)=>g.t-v.t),o=[],l=[],c=[],d=gM(n,{...s,sampleEvery:1,onStep:g=>{for(let v=0;v<g.cars.length;v+=1){c[v]===void 0&&(c[v]=0);const x=g.cars[v];for(;c[v]<a.length&&x.progress>=a[c[v]].t;){const h=a[c[v]];l.push({carIndex:v,checkpointId:h.id,progressT:h.t,time:g.time}),c[v]=c[v]+1}}g.step%r===0&&o.push({step:g.step,time:g.time,cars:g.cars.map(v=>({...v}))})}}),f=[],u={};for(const g of d.cars)u[g.id]=[];for(const g of l){const v=d.cars[g.carIndex];if(!v)continue;const x={carId:v.id,checkpointId:g.checkpointId,progressT:g.progressT,time:g.time};f.push(x),u[v.id].push({checkpointId:x.checkpointId,time:x.time,progressT:x.progressT})}for(const g of d.cars){if(g.finishTime===null)continue;const v={carId:g.id,checkpointId:Cb,progressT:1,time:g.finishTime};f.push(v),u[g.id].push({checkpointId:v.checkpointId,time:v.time,progressT:v.progressT})}const p=Sb(d,o,f,{sampleEvery:r});return{result:d,trace:p,splitTable:u}}const pd=[3718648,15911244,6274943,12616956,16486972,16020150,3003583,16498468],Pb=13777980;function sn(n,e,t){return n+(e-n)*t}function Db(n,e={}){const t=new Br;t.background=new Fe(724499),t.fog=new yi(724499,90,360);const i=new qt(58,1,.1,3e3),s=tc(t,{shadowMapSize:1024}),r=Fr(n);t.add(r.group);const a=RM({circuit:n,seed:e.seed??1,opponentCount:e.opponentCount,tier:e.tier??"normal",playerName:e.playerName,gates:Gi(r.gates),input:e.input,weather:r.circuit.weather}),o=Ts(Pb);t.add(o);const l=a.drivers.map((w,y)=>{const m=Ts(pd[y%pd.length]);return t.add(m),m}),c=()=>{const w=a.playerVehicle.getState();return{x:w.x,y:r.containment.project(w.x,w.z).position.y,z:w.z,yaw:w.yaw}},d=w=>{const y=w.vehicle.getState();return{x:y.x,y:r.containment.project(y.x,y.z).position.y,z:y.z,yaw:y.yaw}};let f=c(),u={...f},p=a.drivers.map(d),g=p.map(w=>({...w}));function v(w){o.position.set(w.x,w.y,w.z),o.rotation.y=w.yaw}function x(w,y){l[w]?.position.set(y.x,y.y,y.z),l[w]?.rotation.set(0,y.yaw,0)}const h=e.motion??Ju;let _={shake:0},b=!1;function S(w){const y=new G(0,4.5,-10).applyAxisAngle(new G(0,1,0),w.yaw);i.position.set(w.x+y.x,w.y+y.y,w.z+y.z),i.lookAt(w.x+Math.sin(w.yaw)*7,w.y+1.2,w.z+Math.cos(w.yaw)*7);const m=a.playerVehicle.getState();_=ju(h,ke(Math.hypot(m.vLong,m.vLat)/45,0,1));const M=eh(0,_.shake);i.position.x+=M.x,i.position.y+=M.y}return v(u),a.drivers.forEach((w,y)=>x(y,g[y])),S(u),{scene:t,camera:i,controller:a,world:r,sky:s,get playerVehicle(){return a.playerVehicle},get playerMesh(){return o},update(w){b||(a.update(w),f={...u},u=c(),p=g.map(y=>({...y})),g=a.drivers.map(d))},interpolate(w){if(b)return;const y=ke(w,0,1);v({x:sn(f.x,u.x,y),y:sn(f.y,u.y,y),z:sn(f.z,u.z,y),yaw:sn(f.yaw,u.yaw,y)});for(let m=0;m<l.length;m+=1){const M=p[m],R=g[m];!M||!R||x(m,{x:sn(M.x,R.x,y),y:sn(M.y,R.y,y),z:sn(M.z,R.z,y),yaw:sn(M.yaw,R.yaw,y)})}S({x:sn(f.x,u.x,y),y:sn(f.y,u.y,y),z:sn(f.z,u.z,y),yaw:sn(f.yaw,u.yaw,y)})},resize(w,y){const m=w>0?w:1,M=y>0?y:1;i.aspect=m/M,i.updateProjectionMatrix()},dispose(){if(!b){b=!0,Or(r),s.dispose();for(const w of[o,...l])w.traverse(y=>{const m=y;m.geometry?.dispose();const M=m.material;if(Array.isArray(M))for(const R of M)R.dispose();else M?.dispose()});t.clear()}}}}const Io={tarmac:{tyresGain:.3,tyresPitch:1,timbre:.18},gravel:{tyresGain:.72,tyresPitch:.8,timbre:.78},mud:{tyresGain:.55,tyresPitch:.68,timbre:.92},ice:{tyresGain:.42,tyresPitch:1.18,timbre:.3}},ui={idleRate:.5,rpmSpan:2.6,baseGain:.9,baseLoad:.32,rpmWeight:.4},md={windRoll:.35},Nb={gain:.8},jt={rpm01:0,load01:0,speed01:0,slip01:0,surface:"tarmac",impact01:0},Vi={wind01:0,rain01:0},Ib=200;function gd(n){return Number.isFinite(n)?n*3.6:0}function La(n){return Xt(n/Ib)}function Xt(n){return!Number.isFinite(n)||n<=0?0:n>=1?1:n}function hi(n,e){return Number.isFinite(n)?n:e}function Ub(n){return Io[n]??Io.tarmac}function Uo(n,e){const t=Xt(hi(n?.rpm01??jt.rpm01,jt.rpm01)),i=Xt(hi(n?.load01??jt.load01,jt.load01)),s=Xt(hi(n?.speed01??jt.speed01,jt.speed01)),r=Xt(hi(n?.slip01??jt.slip01,jt.slip01)),a=Xt(hi(n?.impact01??jt.impact01,jt.impact01)),o=n?.surface??jt.surface,l=Ub(o),c=Xt(hi(e?.wind01??Vi.wind01,Vi.wind01)),d=Xt(hi(e?.rain01??Vi.rain01,Vi.rain01)),f=ui.baseGain*(ui.baseLoad+(1-ui.baseLoad)*i)*(1-ui.rpmWeight+ui.rpmWeight*t),u=ui.idleRate+t*ui.rpmSpan,p=Xt(r*.85+s*.15),g=Xt(l.tyresGain*p),v=l.tyresPitch*(.92+.16*r),x=Xt(c*(md.windRoll+(1-md.windRoll)*s)),h=Xt(d);return{engine:{gain:Xt(f),pitch:u},tyres:{gain:g,pitch:v},ambience:{wind:x,rain:h},impacts:{gain:Xt(a*Nb.gain),pitch:1},surface:l===Io[o]?o:"tarmac"}}function Fb(){return Uo(jt,Vi)}class Ob{smoothing;live;initialised=!1;constructor(e={}){this.smoothing=Number.isFinite(e.smoothing)&&e.smoothing>=0?e.smoothing:12,this.live=Fb()}target(e,t){return Uo(e,t)}get current(){return this.live}step(e,t,i){const s=Uo(e,t),r=this.initialised?1-Math.exp(-this.smoothing*Math.max(0,i)):1;return this.live.engine.gain+=(s.engine.gain-this.live.engine.gain)*r,this.live.engine.pitch+=(s.engine.pitch-this.live.engine.pitch)*r,this.live.tyres.gain+=(s.tyres.gain-this.live.tyres.gain)*r,this.live.tyres.pitch+=(s.tyres.pitch-this.live.tyres.pitch)*r,this.live.ambience.wind+=(s.ambience.wind-this.live.ambience.wind)*r,this.live.ambience.rain+=(s.ambience.rain-this.live.ambience.rain)*r,this.live.impacts.gain+=(s.impacts.gain-this.live.impacts.gain)*r,this.live.impacts.pitch=s.impacts.pitch,this.live.surface=s.surface,this.initialised=!0,this.live}reset(e=jt,t=Vi){return this.initialised=!1,this.step(e,t,0)}}const zi={refDistance:8,maxDistance:220,rolloff:1.4};function Qn(n,e){return Number.isFinite(n)?n:e}function zb(n,e,t){return!Number.isFinite(n)||n<=e?e:n>=t?t:n}function Bb(n,e={}){const t=Qn(e.refDistance??zi.refDistance,zi.refDistance),i=Qn(e.maxDistance??zi.maxDistance,zi.maxDistance),s=Qn(e.rolloff??zi.rolloff,zi.rolloff),r=Qn(n,0);if(r<=t||i<=t)return 1;if(r>=i)return 0;const a=t/(t+s*(r-t)),o=1-(r-t)/(i-t);return zb(a*o,0,1)}function kb(n,e){return Math.atan2(e.x-n.x,e.z-n.z)}function xd(n,e,t){const i=e??n,s=e?kb(e,n):0;return{x:Qn(i.x,0),y:Qn(i.y??0,0),z:Qn(i.z,0),yaw:Qn(s,0)}}const zr={muted:!1,volume:.8},Gb="apex.audio.settings";function Hb(n,e){return Number.isFinite(n)?n<=0?0:n>=1?1:n:e}function th(n){return{muted:n?.muted===!0,volume:Hb(n?.volume??zr.volume,zr.volume)}}function Vb(n){let e=null;return{read:()=>e?{...e}:null,write:t=>{e={muted:t.muted,volume:t.volume}}}}function Wb(n,e=Gb){return{read(){try{const t=n.getItem(e);if(t===null||t==="")return null;const i=JSON.parse(t);return typeof i!="object"||i===null?null:i}catch{return null}},write(t){try{n.setItem(e,JSON.stringify({muted:t.muted,volume:t.volume}))}catch{}}}}function Xb(n){if(!n)return{...zr};try{return th(n.read())}catch{return{...zr}}}function nh(n,e){const t=th(e);try{n?.write(t)}catch{}return t}function $b(n,e,t){return nh(n,{...e,muted:t})}function qb(n,e,t){return nh(n,{...e,volume:t})}const Yb=5,Kb=4,Zb=.6;function _d(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():0}function Ut(n,e){!n||!Number.isFinite(e)||(n.value=e)}function vd(){const n={available:!1,unlocked:!1,buses:0,activeVoices:0,updates:0,updateCostMs:0};return{available:!1,unlocked:!1,unlock(){},setAssets(){},decode:()=>Promise.resolve(null),setSettings(){},setOpponents(){},update(){},stats:()=>({...n}),dispose(){}}}function Bi(n,e,t){if(!e||typeof n.createBufferSource!="function")return null;let i;try{i=n.createBufferSource()}catch{return null}i.buffer=e,i.loop=!0,Ut(i.playbackRate,1),i.connect(t);try{i.start(0)}catch{return null}return i}function Jb(n,e={}){const t=n?.AudioContext??n?.webkitAudioContext;if(typeof t!="function")return vd();let i;try{i=new t}catch{return vd()}const s={...e.assets??{}},r=Math.max(0,Math.floor(Number.isFinite(e.maxOpponents)?e.maxOpponents:Kb)),a=Number.isFinite(e.opponentVolume)?e.opponentVolume:Zb,o=i.createGain();o.connect(i.destination);const l=i.createGain(),c=i.createGain(),d=i.createGain(),f=i.createGain(),u=i.createGain();for(const y of[l,c,d,f,u])y.connect(o),y.gain.value=0;o.gain.value=0;const p=[];if(typeof i.createPanner=="function")for(let y=0;y<r;y+=1){const m=i.createPanner();m.panningModel="HRTF",m.distanceModel="inverse",m.refDistance=10,m.maxDistance=220,m.rolloffFactor=0;const M=i.createGain();M.gain.value=0,m.connect(M),M.connect(o),p.push({panner:m,gain:M,source:null,x:0,y:0,z:0,positioned:!1})}let g=!1,v=!1,x=0,h=0;const _={engine:null,tyres:null,wind:null,rain:null,impact:null};function b(y){const m=i.listener;if(!m)return;const M=Math.sin(y.yaw),R=Math.cos(y.yaw);typeof m.setPosition=="function"?m.setPosition(y.x,y.y,y.z):(Ut(m.positionX,y.x),Ut(m.positionY,y.y),Ut(m.positionZ,y.z)),typeof m.setOrientation=="function"&&m.setOrientation(M,0,R,0,1,0)}function S(y){return y.positioned?{x:y.x,y:y.y,z:y.z}:null}function w(){_.engine||(_.engine=Bi(i,s.engine,l)),_.tyres||(_.tyres=Bi(i,s.tyres,c)),_.wind||(_.wind=Bi(i,s.wind,d)),_.rain||(_.rain=Bi(i,s.rain,f)),_.impact||(_.impact=Bi(i,s.impact,u));for(const y of p)y.source||(y.source=Bi(i,s.opponent??s.engine,y.panner))}return{available:!0,get unlocked(){return g},unlock(){if(!(v||g)){try{i.resume?.()}catch{}w(),g=!0}},setAssets(y){v||(Object.assign(s,y),g&&w())},decode(y){if(v||typeof i.decodeAudioData!="function")return Promise.resolve(null);try{return Promise.resolve(i.decodeAudioData(y)).catch(()=>null)}catch{return Promise.resolve(null)}},setSettings(y){Ut(o.gain,y.muted?0:y.volume)},setOpponents(y){for(let m=0;m<p.length;m+=1){const M=p[m],R=y[m];if(!R){M.positioned=!1,Sd(M);continue}M.x=Number.isFinite(R.x)?R.x:0;const A=R.y??0;M.y=Number.isFinite(A)?A:0,M.z=Number.isFinite(R.z)?R.z:0,M.positioned=!0,typeof M.panner.setPosition=="function"?M.panner.setPosition(M.x,M.y,M.z):(Ut(M.panner.positionX,M.x),Ut(M.panner.positionY,M.y),Ut(M.panner.positionZ,M.z))}if(y.length===0)for(const m of p)m.positioned=!1},update(y,m){if(v||!g)return;const M=_d();Ut(l.gain,y.engine.gain),Ut(c.gain,y.tyres.gain),Ut(d.gain,y.ambience.wind),Ut(f.gain,y.ambience.rain),Ut(u.gain,y.impacts.gain),Ut(_.engine?.playbackRate,y.engine.pitch),Ut(_.tyres?.playbackRate,y.tyres.pitch),b(m);const R=(y.engine.gain+y.tyres.gain)*.5;for(const A of p){const L=S(A);if(!L||!A.source){Sd(A);continue}const P=Math.hypot(L.x-m.x,L.z-m.z);Ut(A.gain.gain,Bb(P)*a*R)}x+=1,h=Math.max(0,_d()-M)},stats(){let y=0;for(const m of[_.engine,_.tyres,_.wind,_.rain,_.impact])m&&(y+=1);for(const m of p)m.source&&m.positioned&&(y+=1);return{available:!0,unlocked:g,buses:Yb,activeVoices:y,updates:x,updateCostMs:h}},dispose(){if(v)return;v=!0;const y=[_.engine,_.tyres,_.wind,_.rain,_.impact,...p.map(m=>m.source)];for(const m of y)try{m?.stop(),m?.disconnect()}catch{}try{i.close?.()}catch{}g=!1}}}function Sd(n){Ut(n.gain.gain,0)}const Qb={engine:"engine",tyres:"tyres",tyre:"tyres",tires:"tyres",tire:"tyres",wind:"wind",rain:"rain",impact:"impact",opponent:"opponent"};function jb(n){const e=[];for(const t of n.assets??[]){if(t.kind!=="audio")continue;const i=Qb[t.logicalName.toLowerCase()];i&&e.push({bus:i,logicalName:t.logicalName,url:t.url})}return e}function ih(n,e){if(/^[a-z][a-z0-9+.-]*:\/\//i.test(n))return n;const t=n.replace(/^\/+/,"");try{return new URL(t,e).href}catch{return n}}async function e1(n){const e=await fetch(n);if(!e.ok)throw new Error(`audio asset ${n}: HTTP ${e.status}`);return e.arrayBuffer()}async function t1(n,e,t={}){const i=t.fetcher??e1,s=t.base??(typeof document<"u"?document.baseURI:"http://localhost/"),r={};return await Promise.all(jb(n).map(async a=>{try{const o=await i(ih(a.url,s)),l=await e(o);l&&(r[a.bus]=l)}catch{}})),r}const n1=.15;function sh(n){return Number.isFinite(n)?Math.min(1,Math.max(0,n)):0}function i1(n,e){if(!Number.isFinite(n))return 0;const t=Math.min(.95,Math.max(0,e)),i=Math.abs(n);if(i<=t)return 0;const s=(i-t)/(1-t);return Math.sign(n)*sh(s)}function s1(n){return!n||!n.connected?null:{connected:!0,buttons:n.buttons,axes:n.axes}}function r1(n){return typeof n=="function"?n():n}function a1(n,e=Mi,t={}){const i=Hu();if(!n||!n.connected)return i;const s=t.deadzone??n1,r=r1(e);for(const a of Object.keys(r))for(const o of r[a])if(o.device==="gamepad")if(o.kind==="axis"){const l=Number(o.code);if(!Number.isInteger(l))continue;const c=i1(n.axes[l]??0,s);a==="steerLeft"?i.steerLeft=Math.max(i.steerLeft,Math.max(0,-c)):a==="steerRight"?i.steerRight=Math.max(i.steerRight,Math.max(0,c)):i[a]=Math.max(i[a],Math.max(0,c))}else{const l=Number(o.code);if(!Number.isInteger(l))continue;const c=n.buttons[l];if(!c)continue;const d=c.pressed?1:sh(c.value);i[a]=Math.max(i[a],d)}return i}function o1(n){if(!n)return null;for(const e of n){const t=s1(e);if(t)return t}return null}const c1={steer:0,throttle:0,brake:0,handbrake:!1};function yd(n){return Number.isFinite(n)?Math.min(1,Math.max(0,n)):0}function l1(n,e){return!Number.isFinite(n)||!Number.isFinite(e)||e<=0?0:Math.min(1,Math.max(-1,n/e))}function d1(n){return{throttle:yd(n.throttle),brake:yd(n.brake),steer:Math.min(1,Math.max(-1,Number.isFinite(n.steer)?n.steer:0)),handbrake:!!n.handbrake}}function Pa(n){return n.throttle===0&&n.brake===0&&n.steer===0&&!n.handbrake}function u1(n){let e=0,t=0,i=!1,s=0;for(const r of n)e=Math.max(e,r.throttle),t=Math.max(t,r.brake),i=i||r.handbrake,Math.abs(r.steer)>Math.abs(s)&&(s=r.steer);return{throttle:e,brake:t,steer:s,handbrake:i}}function h1(){if(typeof navigator>"u"||typeof navigator.getGamepads!="function")return null;try{return o1(navigator.getGamepads())}catch{return null}}function f1(n={}){let e=Lo(n.bindings??Mi);const t=n.deadzone??void 0;let i=null;if(n.keyboardTarget!==null){const o=n.keyboardTarget??(typeof window<"u"?window:null);o&&(i=qu(o,()=>e))}const s=n.gamepadState??h1,r=n.touch??null;let a="none";return{get activeDevice(){return a},getBindings:()=>e,setBindings:o=>{e=Lo(o)},read:()=>{const o=i?i.read():jn,l=Vu(a1(s(),e,t===void 0?{}:{deadzone:t})),c=r?r.read():jn,d=!Pa(o),f=!Pa(l);return!Pa(c)?a="touch":f?a="gamepad":d&&(a="keyboard"),u1([o,l,c])},dispose:()=>{i?.dispose(),i=null,r?.dispose()}}}const fr="#0c1016",Fo={default:{id:"default",label:"Default",colors:{fg:"#eaf2ff",muted:"#a9bdd6",accent:"#7fd0ff",good:"#6ee7a0",bad:"#ff8f6b",panelBg:fr}},deuteranopia:{id:"deuteranopia",label:"Deuteranopia (red–green)",colors:{fg:"#eef4ff",muted:"#bcc9dd",accent:"#d9e6ff",good:"#56b4ff",bad:"#ffc046",panelBg:fr}},protanopia:{id:"protanopia",label:"Protanopia (red–green)",colors:{fg:"#eef4ff",muted:"#bcc9dd",accent:"#d9e6ff",good:"#3ec9f0",bad:"#ffc046",panelBg:fr}},tritanopia:{id:"tritanopia",label:"Tritanopia (blue–yellow)",colors:{fg:"#f3f6ff",muted:"#c2ccdd",accent:"#ffd6e7",good:"#4fd67f",bad:"#ff7ab0",panelBg:fr}}};function p1(n){const e=(Fo[n]??Fo.default).colors;return{"--apex-fg":e.fg,"--apex-muted":e.muted,"--apex-accent":e.accent,"--apex-good":e.good,"--apex-bad":e.bad}}function m1(n){try{return n()?.matches??!1}catch{return!1}}function g1(n,e){const{reducedMotion:t,colorBlindMode:i,textScale:s}=n.accessibility;return{dataset:{motion:Qu(t,e),palette:i,textScale:s.toFixed(2)},cssVars:{"--apex-text-scale":String(s),...p1(i)}}}function x1(n,e){for(const[t,i]of Object.entries(e.dataset))n.dataset[t]=i;for(const[t,i]of Object.entries(e.cssVars))n.style.setProperty(t,i)}function Md(n,e,t){x1(n.documentElement,g1(e,t))}const _1=`
.apex-motion-blur {
  position: fixed; inset: 0; z-index: 15; pointer-events: none;
  backdrop-filter: blur(var(--apex-motion-blur, 0px));
  -webkit-backdrop-filter: blur(var(--apex-motion-blur, 0px));
  -webkit-mask-image: radial-gradient(ellipse at center, transparent 45%, #000 100%);
  mask-image: radial-gradient(ellipse at center, transparent 45%, #000 100%);
}
html[data-motion="reduced"] .apex-motion-blur { display: none; }
`;function v1(n,e=document){const t=e.createElement("style");t.textContent=_1;const i=e.createElement("div");return i.className="apex-motion-blur",i.setAttribute("aria-hidden","true"),n.append(t,i),{element:i,setStrength(s){const r=Number.isFinite(s)?Math.min(8,Math.max(0,s)):0;i.style.setProperty("--apex-motion-blur",`${r.toFixed(2)}px`)},dispose(){t.remove(),i.remove()}}}const S1=`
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
`;function y1(n,e=document){const t=e.createElement("style");t.textContent=S1;const i=e.createElement("div");i.className="apex-touch",i.setAttribute("role","group"),i.setAttribute("aria-label","Touch driving controls");const s=e.createElement("div");s.className="apex-touch__steer",s.setAttribute("role","slider"),s.setAttribute("aria-label","Steering"),s.setAttribute("aria-valuemin","-1"),s.setAttribute("aria-valuemax","1"),s.setAttribute("aria-valuenow","0");const r=e.createElement("div");r.className="apex-touch__knob",s.append(r);const a={...c1};let o=null;const l=()=>{s.setAttribute("aria-valuenow",a.steer.toFixed(2)),r.style.transform=`translate(calc(-50% + ${a.steer*30}%), -50%)`},c=v=>{const x=s.getBoundingClientRect(),h=x.width/2||1;a.steer=l1(v.clientX-(x.left+x.width/2),h),l()},d=v=>{o=v.pointerId,s.setPointerCapture?.(v.pointerId),c(v),v.preventDefault()},f=v=>{o===v.pointerId&&c(v)},u=v=>{o===v.pointerId&&(o=null,a.steer=0,l())};s.addEventListener("pointerdown",d),s.addEventListener("pointermove",f),s.addEventListener("pointerup",u),s.addEventListener("pointercancel",u),s.addEventListener("lostpointercapture",u);const p=e.createElement("div");p.className="apex-touch__btns";const g=(v,x,h)=>{const _=e.createElement("button");_.type="button",_.className=`apex-touch__btn ${x}`,_.textContent=v;const b=w=>{_.setPointerCapture?.(w.pointerId),h(!0),w.preventDefault()},S=()=>h(!1);return _.addEventListener("pointerdown",b),_.addEventListener("pointerup",S),_.addEventListener("pointercancel",S),_.addEventListener("pointerleave",S),_.addEventListener("lostpointercapture",S),_};return p.append(g("Throttle","apex-touch__btn--throttle",v=>{a.throttle=v?1:0}),g("Brake","apex-touch__btn--brake",v=>{a.brake=v?1:0}),g("Handbrake","apex-touch__btn--handbrake",v=>{a.handbrake=v})),i.append(t,s,p),i.hidden=!0,n.append(i),l(),{element:i,setVisible(v){i.hidden=!v},read:()=>d1(a),dispose(){a.steer=0,a.throttle=0,a.brake=0,a.handbrake=!1,i.remove()}}}const M1=`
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
`;function St(n,e,t,i){const s=n.createElement(e);return t&&(s.className=t),i!==void 0&&(s.textContent=i),s}function bd(n,e,t){return e.map(i=>{const s=n.createElement("option");return s.value=i,s.textContent=t(i),s})}function b1(n,e){const t=e.doc??n.ownerDocument??document;let i=e.settings,s=null,r="";es(t);const a=t.createElement("style");a.textContent=M1;const o=St(t,"div","apex-settings-root apex-shell"),l="apex-settings-panel",c=St(t,"button","apex-settings__toggle","Settings");c.type="button",c.setAttribute("aria-expanded","false"),c.setAttribute("aria-controls",l);const d=St(t,"section","apex-settings");d.id=l,d.setAttribute("role","region"),d.setAttribute("aria-label","Settings"),d.hidden=!0;const f=St(t,"h2",void 0,"Settings"),u=St(t,"label");u.append(St(t,"span",void 0,"Reduced motion"));const p=t.createElement("select");p.append(...bd(t,uc,U=>U==="auto"?"System default":U==="on"?"On":"Off")),u.append(p);const g=St(t,"label");g.append(St(t,"span",void 0,"Colour vision"));const v=t.createElement("select");v.append(...bd(t,Ku,U=>Fo[U].label)),g.append(v);const x=St(t,"label"),h=St(t,"span",void 0,"Text size"),_=t.createElement("input");_.type="range",_.min=String(Po*100),_.max=String(Do*100),_.step="10";const b=St(t,"output",void 0,"100%");x.append(h,_,b);const S=St(t,"fieldset");S.append(St(t,"legend",void 0,"Controls"));const w=St(t,"div"),y=St(t,"p","apex-settings__conflict");y.setAttribute("role","status"),y.setAttribute("aria-live","polite"),S.append(w,y);const m=St(t,"div","apex-settings__actions"),M=St(t,"button",void 0,"Reset controls");M.type="button";const R=St(t,"button",void 0,"Close");R.type="button",m.append(M,R);const A=St(t,"p","apex-sr-only","Tab moves through settings in order. Activate a control's key button, then press the key to bind it. Escape closes the panel.");d.append(f,u,g,x,S,m,A),o.append(a,c,d),n.append(o);const L=U=>{i=U,e.onChange(U),D()},P=()=>{w.replaceChildren();for(const U of Ds){const B=St(t,"div","apex-bind-row");B.append(St(t,"span","apex-bind-row__name",ds[U]));for(const Y of i.input.bindings[U])if(Y.device==="keyboard"){const re=St(t,"button","apex-bind",hs(Y));re.type="button",re.setAttribute("aria-label",`Rebind ${ds[U]} (currently ${hs(Y)})`),re.addEventListener("click",()=>O(U,re)),B.append(re)}else{const re=St(t,"span","apex-bind apex-bind--pad",hs(Y));re.setAttribute("aria-hidden","true"),B.append(re)}w.append(B)}},I=()=>{const U=zM(i.input.bindings);if(U.length>0){y.setAttribute("data-conflicts",String(U.length)),y.textContent=U.map(B=>`${hs(B.binding)} is bound to ${B.actions.map(Y=>ds[Y]).join(" and ")}.`).join(" ");return}if(r){y.setAttribute("data-conflicts","1"),y.textContent=r;return}y.textContent="",y.setAttribute("data-conflicts","0")},D=()=>{p.value=i.accessibility.reducedMotion,v.value=i.accessibility.colorBlindMode,_.value=String(Math.round(i.accessibility.textScale*100)),b.textContent=`${Math.round(i.accessibility.textScale*100)}%`,P(),I()},k=()=>{s&&(t.removeEventListener("keydown",X,!0),s.button.classList.remove("is-capturing"),s=null,P())};function X(U){if(!s)return;U.preventDefault(),U.stopPropagation();const{action:B}=s;if(k(),U.key==="Escape")return;const Y={device:"keyboard",kind:"button",code:U.code},re=BM(i.input.bindings,Y,B);r=re.length>0?`Conflict resolved: ${hs(Y)} was reassigned to ${ds[B]} from ${re.map(j=>ds[j]).join(", ")}.`:"";const pe=kM(i.input.bindings,B,Y);L({...i,input:{...i.input,bindings:pe}})}const O=(U,B)=>{k(),s={action:U,button:B},B.textContent="Press a key…",B.classList.add("is-capturing"),t.addEventListener("keydown",X,!0)},H=U=>{d.hidden=!U,c.setAttribute("aria-expanded",U?"true":"false"),U?p.focus():(k(),c.focus())};return c.addEventListener("click",()=>H(d.hidden)),R.addEventListener("click",()=>H(!1)),d.addEventListener("keydown",U=>{U.key==="Escape"&&!s&&H(!1)}),p.addEventListener("change",()=>L({...i,accessibility:{...i.accessibility,reducedMotion:p.value}})),v.addEventListener("change",()=>L({...i,accessibility:{...i.accessibility,colorBlindMode:v.value}})),_.addEventListener("input",()=>L({...i,accessibility:{...i.accessibility,textScale:Math.min(Do,Math.max(Po,Number(_.value)/100))}})),M.addEventListener("click",()=>{r="",L({...i,input:{...i.input,bindings:$u()}})}),D(),{element:o,update(U){i=U,D()},dispose(){k(),o.remove()}}}const E1=`
.apex-frame-budget {
  position: fixed; top: max(8px, env(safe-area-inset-top)); left: max(8px, env(safe-area-inset-left));
  z-index: 30; pointer-events: none; padding: 6px 10px; border-radius: 8px;
  background: rgba(9, 13, 20, .82); border: 1px solid rgba(150, 196, 255, .3);
  color: #eaf2ff; font: 12px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace;
  white-space: nowrap; max-width: calc(100vw - 16px); overflow: hidden; text-overflow: ellipsis;
}
.apex-frame-budget[hidden] { display: none !important; }
.apex-frame-budget[data-frame-budget="over"] { border-color: #ff9b6b; }
`;function w1(n,e,t){const i=n.p50>0?1e3/n.p50:0,s=n.ok?"within":"OVER",r=[`frame budget ${n.budgetMs.toFixed(1)} ms`,`${i.toFixed(0)} fps`,`p50 ${n.p50.toFixed(1)} ms`,`p95 ${n.p95.toFixed(1)} ms`,`${n.overBudget}/${n.samples} over`,`${n.spikes}/${n.samples} spikes (${(n.spikeRatio*100).toFixed(1)}%)`,`${s} · ${e}`];return t&&r.push(`calls ${t.drawCalls} · tris ${t.triangles} · geo ${t.geometries} · tex ${t.textures}`),r.join(" · ")}function T1(n,e,t){return{"data-frame-budget":n.ok?"ok":"over","data-preset":e,"data-p50-ms":n.p50.toFixed(2),"data-p95-ms":n.p95.toFixed(2),"data-max-ms":n.max.toFixed(2),"data-budget-ms":n.budgetMs.toFixed(2),"data-over-budget":String(n.overBudget),"data-spikes":String(n.spikes),"data-spike-ratio":n.spikeRatio.toFixed(4),"data-spike-budget":Jx(n)?"ok":"over","data-samples":String(n.samples),"data-draw-calls":String(t?.drawCalls??0),"data-triangles":String(t?.triangles??0),"data-memory-geometries":String(t?.geometries??0),"data-memory-textures":String(t?.textures??0)}}function A1(n,e,t,i,s){const r=w1(t,i,s);n.textContent!==r&&(n.textContent=r);for(const[a,o]of Object.entries(T1(t,i,s)))e.setAttribute(a,o)}function Da(n,e,t){const i=n.createElement(e);return t&&(i.className=t),i}function R1(n,e){const t=Da(e,"style");t.textContent=E1;const i=Da(e,"div","apex-frame-budget");i.setAttribute("data-testid","apex-frame-budget"),i.setAttribute("aria-hidden","true"),i.hidden=!0;const s=Da(e,"span","apex-frame-budget__text");s.textContent="frame budget warming up…",i.append(t,s),n.append(i);let r=!1;return{element:i,get visible(){return r},update(a,o,l){A1(s,i,a,o,l)},setVisible(a){r=a,i.hidden=!a},dispose(){i.remove(),r=!1}}}const Ed=["Brake before the corner, throttle through it.","Lift on the entry, commit on the exit.","Left-foot braking rotates the car.","Trust the co-driver — the calls are early on purpose.","Cut the apex; the rally line is rarely the shortest.","Handbrake for hairpins, not for everything."],C1=`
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
`;function fi(n,e,t,i){const s=n.createElement(e);return t&&(s.className=t),i!==void 0&&(s.textContent=i),s}function L1(n,e=document){es(e);const t=fi(e,"style");t.textContent=C1;const i=fi(e,"div","apex-loading apex-shell");i.setAttribute("data-testid","apex-loading"),i.setAttribute("aria-busy","true"),i.hidden=!0;const s=fi(e,"div","apex-loading__panel"),r=fi(e,"h1","apex-loading__brand","Apex Rally"),a=fi(e,"p","apex-loading__status","Loading…");a.setAttribute("role","status"),a.setAttribute("aria-live","polite"),a.setAttribute("aria-atomic","true");const o=fi(e,"div","apex-loading__bar");o.setAttribute("role","progressbar"),o.setAttribute("aria-label","Loading");const l=fi(e,"p","apex-loading__tip");s.append(r,a,o,l),i.append(t,s),n.append(i);let c=0,d=null;function f(){l.textContent=Ed[c%Ed.length]}function u(g){d!==null&&(clearTimeout(d),d=null),a.textContent=g??"Loading…",f(),c+=1,i.hidden=!1,i.classList.remove("is-hiding"),i.setAttribute("aria-busy","true")}function p(){if(i.hidden)return;i.classList.add("is-hiding"),i.setAttribute("aria-busy","false"),d=window.setTimeout(()=>{i.hidden=!0,i.classList.remove("is-hiding"),d=null},340)}return{element:i,get visible(){return!i.hidden},show:u,hide:p,dispose(){d!==null&&clearTimeout(d),i.remove()}}}const P1=`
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
`;function un(n,e,t,i){const s=n.createElement(e);return t&&(s.className=t),i!==void 0&&(s.textContent=i),s}function D1(n,e,t=document){es(t);const i=un(t,"style");i.textContent=P1;const s=un(t,"div","apex-pause apex-shell");s.setAttribute("data-testid","apex-pause"),s.hidden=!0;const r=un(t,"div","apex-pause__panel");r.setAttribute("role","dialog"),r.setAttribute("aria-modal","true"),r.setAttribute("aria-labelledby","apex-pause-title");const a=un(t,"h2","apex-pause__title","Paused");a.id="apex-pause-title";const o=un(t,"p","apex-pause__sub","Stage time is stopped."),l=un(t,"div","apex-pause__actions"),c=un(t,"button","apex-btn apex-btn--primary","Resume"),d=un(t,"button","apex-btn","Restart stage"),f=un(t,"button","apex-btn","Settings"),u=un(t,"button","apex-btn apex-btn--ghost","Quit to menu");for(const b of[c,d,f,u])b.type="button",l.append(b);const p=un(t,"p","apex-pause__hint","Esc resumes · R restarts · Q quits");r.append(a,o,l,p),s.append(i,r),n.append(s);let g=null;const v=()=>[c,d,f,u];function x(b){if(!s.hidden&&b.key==="Tab"){const S=v(),w=S[0],y=S[S.length-1];b.shiftKey&&t.activeElement===w?(b.preventDefault(),y.focus()):!b.shiftKey&&t.activeElement===y&&(b.preventDefault(),w.focus());return}}c.addEventListener("click",()=>e.onResume()),d.addEventListener("click",()=>e.onRestart()),f.addEventListener("click",()=>e.onSettings()),u.addEventListener("click",()=>e.onQuit());function h(){s.hidden&&(g=t.activeElement instanceof HTMLElement?t.activeElement:null,s.hidden=!1,c.focus())}function _(){s.hidden||(s.hidden=!0,(g&&t.contains(g)?g:t.body)?.focus())}return s.addEventListener("keydown",x),{element:s,get visible(){return!s.hidden},open:h,close:_,dispose(){s.removeEventListener("keydown",x),s.remove()}}}const rh=document.getElementById("app");if(!(rh instanceof HTMLCanvasElement))throw new Error('Apex Rally boot failed: <canvas id="app"> not found.');const pr=rh;function N1(){const n=navigator;return{deviceMemory:n.deviceMemory,hardwareConcurrency:n.hardwareConcurrency}}function I1(){try{return Wb(window.localStorage)}catch{return Vb()}}function U1(){try{const n=document.createElement("canvas"),e=bu(n),t=bl(e);return e?.getExtension("WEBGL_lose_context")?.loseContext(),t}catch{return bl(null)}}function F1(){return new URLSearchParams(location.search).get("forceUnsupported")==="1"?Bx():Gx(U1(),N1())}function wd(n){document.body.setAttribute("data-support","unsupported");const e=document.getElementById("support")??document.body;$M(e,n),window.apexStage={support:n}}function O1(){try{return window.localStorage}catch{return null}}function z1(n){const e=Hx(n);document.body.setAttribute("data-support",n.level),pr.setAttribute("data-support",n.level),document.body.setAttribute("data-quality",e.id),pr.setAttribute("data-quality",e.id);const t=cb(O1());let i=t.load();const r=m1(()=>typeof window.matchMedia=="function"?window.matchMedia("(prefers-reduced-motion: reduce)"):null),a=Q=>{i=Q,t.save(Q),Md(document,Q,r),c.setBindings(Q.input.bindings)},l="ontouchstart"in window||(navigator.maxTouchPoints??0)>0?y1(document.body,document):null,c=f1({bindings:i.input.bindings,deadzone:i.input.deadzone,touch:l});Md(document,i,r),es(document);const d=L1(document.body,document);d.show("Preparing stage…");const f=(Q,se)=>{d.show(Q),se(),requestAnimationFrame(()=>requestAnimationFrame(()=>d.hide()))};let u=!1;const p=new mS,g=new URLSearchParams(window.location.search),v=g.get("race"),x=v&&p.has(v)?v:null,h=new URLSearchParams(window.location.search).get("difficulty"),_=oc(h),b=mb(Qu(i.accessibility.reducedMotion,r)),S=g.get("time"),w=S==="midday"||S==="dusk"?S:S!==null&&S.trim()!==""&&Number.isFinite(Number(S))?Number(S):void 0,y=g.get("weather"),m=Eo(y)?y:void 0,M=x?g.get("ghost"):null;let R;if(M&&M!=="0"){const Q=Number.parseInt(M,10),se=Number.isFinite(Q)?Q:7;R=Lb(p.load(x),{seed:se}).trace}const A=x?bb(p.load(x),{motion:b,ghost:R,tier:_,timeOfDay:w,weather:m}):null,L=A?p.load(A.circuitId):null,P=A?v1(document.body,document):null,I=A?null:JS(p,void 0,{player:Q=>Ab(Q,{input:()=>u?{...jn}:c.read()})});I&&(w!==void 0&&I.sky.setTimeOfDay(w),m&&I.sky.setWeather(m));let D=A??I;const k={get scene(){return D.scene},get camera(){return D.camera},update(Q){D.update(Q)},interpolate(Q){D.interpolate(Q)},resize(Q,se){D.resize(Q,se)},dispose(){D.dispose()}},X=p.list(),O=X.map(Q=>Q.id),H=Q=>Uu(p.load(Q),X.find(se=>se.id===Q)?.lengthM),U=()=>I?.player??null,B=Vy(()=>I?.player??null),Y=(Q,se,Oe=0)=>{U()?.place(Q,se,Oe)},re=Q=>{Q.player?.reset()};I&&re(I);let pe=null;A||(pe=NM({telemetry:B,stage:H(I.current.id),minimap:I.world.minimap,gates:Gi(I.world.gates),carPosition:()=>U()?.position()??null,stageSelect:!1,onNextStage:()=>{!I||!pe||f("Loading next stage…",()=>{const Q=eb(O,I.current.id);I.load(Q),re(I),pe.setGates(Gi(I.world.gates)),pe.session.startWith(H(Q))})}}));const j=Q=>ii(Q.current.spline,Q.current.road.sampleStep),le=Q=>Ly(j(Q),{checkpoints:Q.current.checkpoints});let ve=I?j(I):null,ge=I?new Kl(le(I)):null;const ie=Uy(window);let be=i.game.voice&&ie.available;const $e=I1();let Se=Xb($e);const Ne=Jb(window,{maxOpponents:A?A.carCount:4});Ne.setSettings(Se);const Ve=new Ob,Ue={wind01:0,rain01:0},rt=()=>Ne.unlock();window.addEventListener("pointerdown",rt,{once:!0}),window.addEventListener("keydown",rt,{once:!0});const _t={port:Ne,controls:{get settings(){return Se},setMuted(Q){return Se=$b($e,Se,Q),Ne.setSettings(Se),Se},setVolume(Q){return Se=qb($e,Se,Q),Ne.setSettings(Se),Se}},mixer:Ve,env:Ue};(async()=>{try{const Q=ih("assets/manifest.json",document.baseURI),se=await fetch(Q);if(!se.ok)return;const Oe=await se.json(),je=await t1(Oe,We=>Ne.decode(We),{base:document.baseURI});Ne.setAssets(je)}catch{}})();const gt=(Q,se,Oe=Math.min(1,Q*.7))=>({rpm01:Q,load01:Math.min(1,Q*1.2),speed01:Q,slip01:Oe,surface:se,impact01:0}),ht=Q=>{if(!A)return;const se=A.snapshot(),Oe=se.cars.find(xn=>xn.id===A.leaderId)??se.cars[0];if(!Oe)return;const je=La(gd(Oe.speed)),We=L?an(L,Oe.progress).id:"tarmac",Wt=Ve.step(gt(je,We),Ue,Q),bt=A.camera.position,bi=xd({x:Oe.x,z:Oe.z},{x:bt.x,y:bt.y,z:bt.z});Ne.setOpponents(se.cars.filter(xn=>xn.id!==Oe.id).map(xn=>({id:xn.id,x:xn.x,z:xn.z}))),Ne.update(Wt,bi)},xt=()=>{pe?.hud.setVoice({available:ie.available,enabled:be,onToggle:Q=>{be=Q,Q||ie.cancel()}})};pe&&ge&&(pe.hud.setPaceNotes(()=>ge.view()),xt());let qe=null,yt=null;const z=Q=>{a(Q),qe?.setSettings(Q),yt?.update(Q),be=Q.game.voice&&ie.available,xt(),be||ie.cancel()};let Nt=I?.current.id??"";const lt=()=>{!pe||!I||I.current.id!==Nt&&(Nt=I.current.id,ve=j(I),ge=new Kl(le(I)),pe.hud.setMinimap(I.world.minimap),pe.setGates(Gi(I.world.gates)),re(I))};let Ye=null,de=null,ft=null,Te=!1,Ie=!1;function C(Q=!0){!Te&&!Ie||(Te=!1,Ie=!1,ft?.dispose(),ft=null,de?.dispose(),de=null,Q&&z({...i,game:{...i.game,tutorialSeen:!0}}),qe&&(qe.element.hidden=!1,qe.showScreen("home")))}function E(){A||!qe||(Ye=new hb,de=pb(document.body,()=>C()),ft=qu(window),Te=!0,Ie=!1,qe.element.hidden=!0,de.update(Ye),de.focus())}const W=new s_({budget:{targetMs:$x,toleranceMs:1},initialPreset:e.id}),V=R1(document.body,document);V.setVisible(g.get("perf")==="1"||g.get("perf")==="on"||g.get("debug")==="1");const K=()=>typeof performance<"u"?performance.now():Date.now();let ae=K();const ue=Q=>{const se=K(),Oe=Q??se-ae;ae=se;const je=W.push(Oe);if(!je||(V.update(je.stats,je.preset,me()),!je.degraded))return;const We=Nr[je.preset];J.renderer.setQuality?.(We),J.resize(),document.body.setAttribute("data-quality",We.id),pr.setAttribute("data-quality",We.id)},ee=Q=>{Q.code==="F3"&&(Q.preventDefault(),V.setVisible(!V.visible))};window.addEventListener("keydown",ee);let te=!1;const he=()=>{te||(te=!0,d.hide())};let N=null;const ne=Q=>{if(!N)return;const se=N.scene.controller.playerVehicle.getState(),Oe=Math.hypot(se.vLong,se.vLat),je=Ve.step(gt(La(gd(Oe)),"tarmac"),Ue,Q);Ne.setOpponents(N.scene.controller.drivers.map(Wt=>{const bt=Wt.vehicle.getState();return{id:Wt.id,x:bt.x,z:bt.z}}));const We=N.scene.camera.position;Ne.update(je,{x:We.x,y:We.y,z:We.z,yaw:0})},J=c_(pr,{sceneHandle:k,renderer:{quality:e,maxPixelRatio:e.maxPixelRatio},onUpdate:Q=>{if(A){ht(Q);return}if(N){ne(Q);return}if(!pe||u)return;if(pe.update(Q),Te&&Ye&&ft&&de&&Ye.observe(ft.read(),B.read().speedKmh)&&(de.update(Ye),Ye.complete&&!Ie&&(Ie=!0,window.setTimeout(()=>C(),1200))),ge&&pe.session.phase==="countdown"&&ge.reset(),ge&&ve&&B.position){const bt=B.position();bt&&ge.setDistance(Py(ve,bt.x,bt.z))}const se=La(B.read().speedKmh),Oe=B.surface?.().id??"tarmac",je=B.slip?.()??Math.min(1,se*.7),We=Ve.step(gt(se,Oe,je),Ue,Q),Wt=B.position?.()??null;Ne.update(We,Wt?xd(Wt):{x:0,y:0,z:0,yaw:0})},onRender:()=>{if(A){P?.setStrength(A.cameraEffects().blur),he(),ue();return}if(N){N.hud.render(N.scene.controller),he(),ue();return}if(!pe){he(),ue();return}if(lt(),pe.render(),he(),be&&pe.session.phase==="racing"){const Q=ge?.pollAnnouncement();Q&&ie.speak(Q.call)}ue()}}),me=()=>{const Q=J.renderer.info;return{drawCalls:Q?.render.calls??0,triangles:Q?.render.triangles??0,geometries:Q?.memory.geometries??0,textures:Q?.memory.textures??0}};J.start(),window.apexFrameBudget={monitor:W,overlay:V,get stats(){return W.stats},get counters(){return me()},setVisible:Q=>V.setVisible(Q),sampleFrame:Q=>ue(Q)},yt=b1(document.body,{settings:i,onChange:z});const ce=()=>{!pe||!I||(re(I),pe.setGates(Gi(I.world.gates)),pe.session.restart())},fe=()=>{pe&&(ze(!1),pe.session.quit())},Ce=A?null:D1(document.body,{onResume:()=>ze(!1),onRestart:()=>{ze(!1),ce()},onSettings:()=>{ze(!1);const Q=document.querySelector(".apex-settings__toggle");Q instanceof HTMLElement&&Q.click()},onQuit:()=>fe()},document);function ze(Q){Ce&&(u=Q,u?(d.hide(),Ce.open()):Ce.close())}const oe=Q=>{Te||!pe||u||Q.key!=="Escape"&&Q.key.toLowerCase()!=="p"||Q.repeat||pe.session.phase!=="racing"||(Q.preventDefault(),ze(!0))},Pe=Q=>{!u||Q.key!=="Escape"||(Q.preventDefault(),ze(!1))};if(A||(window.addEventListener("keydown",oe),window.addEventListener("keydown",Pe)),A)window.apexRace={library:p,scene:A,app:J,audio:_t};else{const Q=(We,Wt)=>{if(!I)return;N?.hud.dispose(),N?.scene.dispose();const bt=Db(p.load(We),{tier:Wt,motion:b,input:()=>c.read()}),bi=new LM({onRestart:()=>bt.controller.restart(),onQuit:()=>se()});bi.mount(document.body),N={scene:bt,hud:bi},D=bt,bt.controller.start(),J.resize(),qe&&(qe.element.hidden=!0)},se=()=>{N&&(N.hud.dispose(),N.scene.dispose(),N=null,D=I,J.resize(),qe?.reset(),qe&&(qe.element.hidden=!1))},Oe=document.getElementById("menu")??document.body;qe=db(Oe,X,i,{onStageSelected:We=>f("Loading stage…",()=>I.load(We)),onRace:We=>{f("Starting race…",()=>{I.load(We),re(I),pe.setGates(Gi(I.world.gates)),pe.session.startWith(H(We))})},onRaceVsCpu:(We,Wt)=>Q(We,Wt),onSettingsChange:We=>z(We),onTutorial:()=>E()});const je=()=>{if(!qe)return;const We=qe.element.hidden;yt.element.hidden=!We,l?.setVisible(We)};je(),new MutationObserver(je).observe(qe.element,{attributes:!0,attributeFilter:["hidden"]}),pe.session.subscribe(We=>{!qe||Te||(We.phase!=="racing"&&u&&ze(!1),pe.hud.setKeyboardEnabled(We.phase!=="stage_select"),We.phase==="countdown"&&I?.player?.reset(),We.phase==="stage_select"?(qe.reset(),qe.element.hidden=!1):qe.element.hidden=!0)}),window.apexStage={library:p,scene:I,app:J,race:pe,support:n,quality:e,input:c,get player(){return I?.player??null},pace:{get tracker(){return ge},voice:ie},menu:qe,get settings(){return i},startTutorial:E,get tutorial(){return Ye},audio:_t,placeCar:Y,shell:{loading:d,pause:Ce,setPaused:ze,get paused(){return u},restartRace:ce,quitRace:fe},get vsCpu(){return N?.scene??null}}}}const mr=F1();if(mr.level==="unsupported")wd(mr);else try{z1(mr)}catch(n){wd({...mr,level:"unsupported",reason:`Apex Rally failed to start: ${String(n)}`,missing:["WebGL2"]})}
//# sourceMappingURL=index-DIvobkkm.js.map
