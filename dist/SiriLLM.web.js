"use strict";(()=>{var Re="prod-yabuli.qianwen.com",D="oauth2-open.qianwen.com",B="/gateway/oauth/banned",w="/siri-llm/",te="https://api.deepseek.com/chat/completions",re="SiriLLM-DeepSeek/1.0",_=e=>e.replaceAll(".",String.raw`\.`),ee=e=>e.replaceAll("/",String.raw`\/`),bt={request:String.raw`^https:\/\/${_(Re)}\/v1\/sessions\/(?:[\w-]+\/)?responses(?:\?.*)?$`,web:String.raw`^https:\/\/${_(D)}(?:${ee(B)}(?:\?.*)?|${ee(w)}.*)$`};var s=(()=>{let e=t=>t in globalThis;switch(!0){case e("$task"):return"Quantumult X";case e("$loon"):return"Loon";case e("$rocket"):return"Shadowrocket";case e("Egern"):return"Egern";case!!globalThis.$environment?.["surge-version"]:return"Surge";case!!globalThis.$environment?.["stash-version"]:return"Stash";case e("Cloudflare"):return"Worker";case!!globalThis.process?.versions?.node:return"Node.js";default:return}})();var f=class e{static escape(t){let r={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};return t.replace(/[&<>"']/g,o=>r[o])}static get(t={},r="",o=void 0){Array.isArray(r)||(r=e.toPath(r));let n=r.reduce((a,i)=>Object(a)[i],t);return n===void 0?o:n}static merge(t,...r){if(t==null)return t;for(let o of r)if(o!=null)for(let n of Object.keys(o)){let a=o[n],i=t[n];switch(!0){case(e.#e(a)&&e.#e(i)):t[n]=e.merge(i,a);break;case(a instanceof Map&&i instanceof Map):if(a.size>0)for(let[c,h]of a)i.set(c,h);break;case(a instanceof Set&&i instanceof Set):if(a.size>0)for(let c of a)i.add(c);break;case(Array.isArray(a)&&a.length===0&&i!==void 0):break;case(a instanceof Map&&a.size===0&&i!==void 0):case(a instanceof Set&&a.size===0&&i!==void 0):break;case a!==void 0:t[n]=a;break}}return t}static#e(t){if(t===null||typeof t!="object")return!1;let r=Object.getPrototypeOf(t);return r===null||r===Object.prototype}static omit(t={},r=[]){return Array.isArray(r)||(r=[r.toString()]),r.forEach(o=>e.unset(t,o)),t}static pick(t={},r=[]){Array.isArray(r)||(r=[r.toString()]);let o=Object.entries(t).filter(([n,a])=>r.includes(n));return Object.fromEntries(o)}static set(t,r,o){return Array.isArray(r)||(r=e.toPath(r)),r.slice(0,-1).reduce((n,a,i)=>Object(n[a])===n[a]?n[a]:n[a]=/^\d+$/.test(r[i+1])?[]:{},t)[r[r.length-1]]=o,t}static toPath(t){return t.replace(/\[(\d+)\]/g,".$1").split(".").filter(Boolean)}static unescape(t){let r={"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&#39;":"'"};return t.replace(/&amp;|&lt;|&gt;|&quot;|&#39;/g,o=>r[o])}static unset(t={},r=""){return Array.isArray(r)||(r=e.toPath(r)),r.reduce((n,a,i)=>i===r.length-1?(delete n[a],!0):Object(n)[a],t)}};var M=class e{static data=null;static dataFile="box.dat";static nodeBackend=null;static#e=/^@(?<key>[^.]+)(?:\.(?<path>.*))?$/;static getItem(t,r=null){let o=r;switch(t.startsWith("@")){case!0:{let{key:n,path:a}=t.match(e.#e)?.groups;t=n;let i=e.getItem(t,{});typeof i!="object"&&(i={}),o=f.get(i,a);try{o=JSON.parse(o)}catch{}break}default:switch(s){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":o=$persistentStore.read(t);break;case"Quantumult X":o=$prefs.valueForKey(t);break;case"Worker":e.data=e.data??{},o=e.data[t];break;case"Node.js":e.data=e.nodeBackend.load(e.dataFile),o=e.data?.[t];break;default:o=e.data?.[t]||null;break}try{o=JSON.parse(o)}catch{}break}return o??r}static setItem(t=new String,r=new String){let o=!1;switch(typeof r==="object"?r=JSON.stringify(r):r=String(r),t.startsWith("@")){case!0:{let{key:n,path:a}=t.match(e.#e)?.groups;t=n;let i=e.getItem(t,{});typeof i!="object"&&(i={}),f.set(i,a,r),o=e.setItem(t,i);break}default:switch(s){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":o=$persistentStore.write(r,t);break;case"Quantumult X":o=$prefs.setValueForKey(r,t);break;case"Worker":e.data=e.data??{},e.data[t]=r,o=!0;break;case"Node.js":e.data=e.nodeBackend.load(e.dataFile),e.data[t]=r,e.nodeBackend.write(e.dataFile,e.data),o=!0;break;default:o=e.data?.[t]||null;break}break}return o}static removeItem(t){let r=!1;switch(t.startsWith("@")){case!0:{let{key:o,path:n}=t.match(e.#e)?.groups;t=o;let a=e.getItem(t);typeof a!="object"&&(a={}),f.unset(a,n),r=e.setItem(t,a);break}default:switch(s){case"Surge":r=$persistentStore.write(null,t);break;case"Loon":case"Stash":case"Egern":case"Shadowrocket":r=!1;break;case"Quantumult X":r=$prefs.removeValueForKey(t);break;case"Worker":e.data=e.data??{},delete e.data[t],r=!0;break;case"Node.js":e.data=e.nodeBackend.load(e.dataFile),delete e.data[t],e.nodeBackend.write(e.dataFile,e.data),r=!0;break;default:r=!1;break}break}return r}static clear(){let t=!1;switch(s){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":t=!1;break;case"Quantumult X":t=$prefs.removeAllValues();break;case"Worker":e.data={},t=!0;break;case"Node.js":e.data=e.nodeBackend.load(e.dataFile),e.data={},e.nodeBackend.write(e.dataFile,e.data),t=!0;break;default:t=!1;break}return t}};var A={100:"Continue",101:"Switching Protocols",102:"Processing",103:"Early Hints",200:"OK",201:"Created",202:"Accepted",203:"Non-Authoritative Information",204:"No Content",205:"Reset Content",206:"Partial Content",207:"Multi-Status",208:"Already Reported",226:"IM Used",300:"Multiple Choices",301:"Moved Permanently",302:"Found",304:"Not Modified",307:"Temporary Redirect",308:"Permanent Redirect",400:"Bad Request",401:"Unauthorized",402:"Payment Required",403:"Forbidden",404:"Not Found",405:"Method Not Allowed",406:"Not Acceptable",407:"Proxy Authentication Required",408:"Request Timeout",409:"Conflict",410:"Gone",411:"Length Required",412:"Precondition Failed",413:"Content Too Large",414:"URI Too Long",415:"Unsupported Media Type",416:"Range Not Satisfiable",417:"Expectation Failed",418:"I'm a teapot",421:"Misdirected Request",422:"Unprocessable Entity",423:"Locked",424:"Failed Dependency",425:"Too Early",426:"Upgrade Required",428:"Precondition Required",429:"Too Many Requests",431:"Request Header Fields Too Large",451:"Unavailable For Legal Reasons",500:"Internal Server Error",501:"Not Implemented",502:"Bad Gateway",503:"Service Unavailable",504:"Gateway Timeout",505:"HTTP Version Not Supported",506:"Variant Also Negotiates",507:"Insufficient Storage",508:"Loop Detected",510:"Not Extended",511:"Network Authentication Required"};async function oe(e,t={}){switch(typeof e){case"object":e={...t,...e};break;case"string":e={...t,url:e};break;default:throw new TypeError(`${Function.name}: \u53C2\u6570\u7C7B\u578B\u9519\u8BEF, resource \u5FC5\u987B\u4E3A\u5BF9\u8C61\u6216\u5B57\u7B26\u4E32`)}e.method||(e.method="GET",(e.body??e.bodyBytes)&&(e.method="POST")),delete e.headers?.Host,delete e.headers?.[":authority"],delete e.headers?.["Content-Length"],delete e.headers?.["content-length"];let r=e.method.toLocaleLowerCase();if(e.timeout||(e.timeout=5),e.timeout&&(e.timeout=Number.parseInt(e.timeout,10),e.timeout>500&&(e.timeout=Math.round(e.timeout/1e3))),e.timeout)switch(s){case"Loon":case"Quantumult X":case"Worker":case"Node.js":e.timeout=e.timeout*1e3;break;default:break}switch(s){case"Loon":case"Surge":case"Stash":case"Egern":case"Shadowrocket":if(e.policy)switch(s){case"Loon":e.node=e.policy;break;case"Stash":f.set(e,"headers.X-Stash-Selected-Proxy",encodeURI(e.policy));break;case"Shadowrocket":f.set(e,"headers.X-Surge-Proxy",e.policy);break}switch(typeof e.redirection=="boolean"&&(e["auto-redirect"]=e.redirection),e.bodyBytes&&!e.body&&(e.body=e.bodyBytes,e.bodyBytes=void 0),(e.headers?.Accept||e.headers?.accept)?.split(";")?.[0]){case"application/protobuf":case"application/x-protobuf":case"application/vnd.google.protobuf":case"application/vnd.apple.flatbuffer":case"application/grpc":case"application/grpc-web":case"application/grpc+proto":case"application/octet-stream":e["binary-mode"]=!0;break}return new Promise((o,n)=>{globalThis.$httpClient[r](e,(a,i,c)=>{a?n(a):(i.ok=/^2\d\d$/.test(i.status),i.statusCode=i.status,i.statusText=A[i.status],c&&(i.body=c,e["binary-mode"]==!0&&(i.bodyBytes=c)),o(i))})});case"Quantumult X":return e.policy&&f.set(e,"opts.policy",e.policy),typeof e["auto-redirect"]=="boolean"&&f.set(e,"opts.redirection",e["auto-redirect"]),e.body instanceof ArrayBuffer?(e.bodyBytes=e.body,e.body=void 0):ArrayBuffer.isView(e.body)?(e.bodyBytes=e.body.buffer.slice(e.body.byteOffset,e.body.byteLength+e.body.byteOffset),e.body=void 0):e.body&&(e.bodyBytes=void 0),Promise.race([globalThis.$task.fetch(e).then(o=>{switch(o.ok=/^2\d\d$/.test(o.statusCode),o.status=o.statusCode,o.statusText=A[o.status],(o.headers?.["Content-Type"]??o.headers?.["content-type"])?.split(";")?.[0]){case"application/protobuf":case"application/x-protobuf":case"application/vnd.google.protobuf":case"application/vnd.apple.flatbuffer":case"application/grpc":case"application/grpc-web":case"application/grpc+proto":case"application/octet-stream":o.body=o.bodyBytes;break;default:break}return o.bodyBytes=void 0,o},o=>Promise.reject(o.error)),new Promise((o,n)=>{setTimeout(()=>{n(new Error(`${Function.name}: \u8BF7\u6C42\u8D85\u65F6, \u8BF7\u68C0\u67E5\u7F51\u7EDC\u540E\u91CD\u8BD5`))},e.timeout)})]);default:{let o,n,a=!1;switch(s){case"Worker":case"Node.js":if(typeof globalThis.fetch!=="function")throw new Error(`${Function.name}: \u5F53\u524D\u8FD0\u884C\u73AF\u5883\u4E0D\u652F\u6301 Fetch API`);e.redirect=e.redirection?"follow":"manual",o=e,n=e.timeout,a=!0;break;default:{if(typeof globalThis.fetch!="function"||typeof globalThis.Headers!="function"||typeof globalThis.Request!="function"||typeof globalThis.Response!="function")throw new Error(`${Function.name}: \u5F53\u524D\u8FD0\u884C\u73AF\u5883\u4E0D\u652F\u6301 Fetch API`);let{url:d,bodyBytes:m,redirection:P,timeout:g,policy:x,"auto-redirect":N,"auto-cookie":gt,opts:yt,...I}=e;m!==void 0&&I.body===void 0&&(I.body=m),I.redirect=P?"follow":"manual",o={url:d,...I},n=e.timeout*1e3;break}}let{url:i,...c}=o,h=globalThis.fetch(i,c).then(async d=>{let m=await d.arrayBuffer(),P;try{P=d.headers.raw()}catch{P=Array.from(d.headers.entries()).reduce((g,[x,N])=>(g[x]=g[x]?[...g[x],N]:[N],g),{})}return{ok:d.ok??/^2\d\d$/.test(d.status),status:d.status,statusCode:d.status,statusText:d.statusText,body:new TextDecoder("utf-8").decode(m),bodyBytes:m,headers:Object.fromEntries(Object.entries(P).map(([g,x])=>[g,g.toLowerCase()!=="set-cookie"?x.toString():x]))}});return Promise.race([a?h.catch(d=>Promise.reject(d.message)):h,new Promise((d,m)=>{setTimeout(()=>{m(new Error(`${Function.name}: \u8BF7\u6C42\u8D85\u65F6, \u8BF7\u68C0\u67E5\u7F51\u7EDC\u540E\u91CD\u8BD5`))},n)})])}}}var ne="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",Lt=(()=>{let e=new Uint8Array(128).fill(255);for(let t=0;t<ne.length;t++)e[ne.charCodeAt(t)]=t;return e[45]=62,e[95]=63,e})();function F(e){let t=0;for(let r=0;r<e.length;r++){let o=e.charCodeAt(r);if(o<128)t+=1;else if(o<2048)t+=2;else if(o>=55296&&o<=56319){let n=e.charCodeAt(r+1);n>=56320&&n<=57343?(t+=4,r+=1):t+=3}else t+=3}return t}function ae(e){let t=new Uint8Array(F(e)),r=0;for(let o=0;o<e.length;o++){let n=e.charCodeAt(o);if(n<128)t[r++]=n;else if(n<2048)t[r++]=192|n>>6,t[r++]=128|n&63;else{if(n>=55296&&n<=56319&&o+1<e.length){let a=e.charCodeAt(o+1);a>=56320&&a<=57343?(n=65536+(n-55296<<10)+(a-56320),o+=1):n=65533}else n>=55296&&n<=57343&&(n=65533);n>=65536?(t[r++]=240|n>>18,t[r++]=128|n>>12&63,t[r++]=128|n>>6&63,t[r++]=128|n&63):(t[r++]=224|n>>12,t[r++]=128|n>>6&63,t[r++]=128|n&63)}}return t}var l=class e{static#e=new Map([]);static#r=[];static#o=new Map([]);static clear=()=>{};static count=(t="default")=>{switch(e.#e.has(t)){case!0:e.#e.set(t,e.#e.get(t)+1);break;case!1:e.#e.set(t,0);break}e.log(`${t}: ${e.#e.get(t)}`)};static countReset=(t="default")=>{switch(e.#e.has(t)){case!0:e.#e.set(t,0),e.log(`${t}: ${e.#e.get(t)}`);break;case!1:e.warn(`Counter "${t}" doesn\u2019t exist`);break}};static debug=(...t)=>{e.#t<4||(t=t.map(r=>`\u{1F171}\uFE0F ${r}`),e.log(...t))};static error(...t){if(!(e.#t<1)){switch(s){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":case"Quantumult X":default:t=t.map(r=>`\u274C ${r}`);break;case"Worker":case"Node.js":t=t.map(r=>`\u274C ${r?.stack??r}`);break}e.log(...t)}}static exception=(...t)=>e.error(...t);static group=t=>e.#r.unshift(t);static groupEnd=()=>e.#r.shift();static info(...t){e.#t<3||(t=t.map(r=>`\u2139\uFE0F ${r}`),e.log(...t))}static#t=3;static get logLevel(){switch(e.#t){case 0:return"OFF";case 1:return"ERROR";case 2:return"WARN";case 3:default:return"INFO";case 4:return"DEBUG";case 5:return"ALL"}}static set logLevel(t){switch(typeof t){case"string":t=t.toLowerCase();break;case"number":break;default:t="warn";break}switch(t){case 0:case"off":e.#t=0;break;case 1:case"error":e.#t=1;break;case 2:case"warn":case"warning":default:e.#t=2;break;case 3:case"info":e.#t=3;break;case 4:case"debug":e.#t=4;break;case 5:case"all":e.#t=5;break}}static log=(...t)=>{e.#t!==0&&(t=t.flatMap(r=>{switch(typeof r){case"object":return[JSON.stringify(r)];case"bigint":case"number":case"boolean":return[r.toString()];case"string":return r.split(/\r?\n/u);default:return[r]}}),e.#r.forEach(r=>{t=t.map(o=>`  ${o}`),t.unshift(`\u25BC ${r}:`)}),t=["",...t],console.log(t.join(`
`)))};static time=(t="default")=>e.#o.set(t,Date.now());static timeEnd=(t="default")=>e.#o.delete(t);static timeLog=(t="default")=>{let r=e.#o.get(t);r?e.log(`${t}: ${Date.now()-r}ms`):e.warn(`Timer "${t}" doesn\u2019t exist`)};static warn(...t){e.#t<2||(t=t.map(r=>`\u26A0\uFE0F ${r}`),e.log(...t))}};function v(e={}){switch(s){case"Surge":e.policy&&f.set(e,"headers.X-Surge-Policy",e.policy),l.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${new Date().getTime()/1e3-$script.startTime} \u79D2`),$done(e);break;case"Loon":e.policy&&(e.node=e.policy),l.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${(new Date-$script.startTime)/1e3} \u79D2`),$done(e);break;case"Stash":e.policy&&f.set(e,"headers.X-Stash-Selected-Proxy",encodeURI(e.policy)),l.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${(new Date-$script.startTime)/1e3} \u79D2`),$done(e);break;case"Egern":l.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(e);break;case"Shadowrocket":l.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(e);break;case"Quantumult X":switch(e.policy&&f.set(e,"opts.policy",e.policy),e=f.pick(e,["status","url","headers","body","bodyBytes"]),typeof e.status){case"number":e.status=`HTTP/1.1 ${e.status} ${A[e.status]}`;break;case"string":case"undefined":break;default:throw new TypeError(`${Function.name}: \u53C2\u6570\u7C7B\u578B\u9519\u8BEF, status \u5FC5\u987B\u4E3A\u6570\u5B57\u6216\u5B57\u7B26\u4E32`)}e.body instanceof ArrayBuffer?(e.bodyBytes=e.body,e.body=void 0):ArrayBuffer.isView(e.body)?(e.bodyBytes=e.body.buffer.slice(e.body.byteOffset,e.body.byteLength+e.body.byteOffset),e.body=void 0):e.body&&(e.bodyBytes=void 0),l.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(e);break;case"Worker":l.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!");break;case"Node.js":l.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),process.exit(1);break;default:l.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!");break}}function K(e=1e3){return new Promise(t=>setTimeout(t,e))}var u=class extends M{static removeItem(t){return t.startsWith("@")?super.removeItem(t):s==="Loon"?globalThis.$persistentStore.write(void 0,t):s==="Stash"||s==="Shadowrocket"?globalThis.$persistentStore.write("",t):super.removeItem(t)}};function Ne(e){let{url:t,headers:r={},body:o,timeout:n=5,policy:a,"binary-mode":i}=e,c=(e.method??(o!=null?"POST":"GET")).toUpperCase(),h=Object.fromEntries(Object.entries(r).filter(([m])=>!/^(?:host|:authority|content-length)$/i.test(m)));if(o!=null){let m=typeof o=="string"?F(o):o.byteLength??o.length??0;h["Content-Length"]=String(m)}a&&(h["X-Stash-Selected-Proxy"]=encodeURI(a));let d={url:t,method:c,headers:h,timeout:Math.max(1,Number.parseInt(n,10)||5)};return o!=null&&(d.body=typeof o=="string"?ae(o):o),i&&(d["binary-mode"]=!0),{resource:d,method:c.toLowerCase()}}function De(e){let{resource:t,method:r}=Ne(e);return new Promise((o,n)=>{globalThis.$httpClient[r](t,(a,i,c)=>{a?n(a):(i.ok=/^2\d\d$/.test(String(i.status)),i.statusCode=i.status,c&&(i.body=c,t["binary-mode"]&&(i.bodyBytes=c)),o(i))})})}function $(e){if(s==="Stash")return De(e);if(s!=="Quantumult X"||!e["binary-mode"])return oe(e);let{url:t,method:r="GET",headers:o,policy:n,timeout:a=5}=e;return Promise.race([globalThis.$task.fetch({url:t,method:r,headers:o,...n&&{opts:{policy:n}}}).then(i=>({ok:i.statusCode>=200&&i.statusCode<300,status:i.statusCode,headers:i.headers,bodyBytes:new Uint8Array(i.bodyBytes??0)}),i=>Promise.reject(i?.error??i)),new Promise((i,c)=>setTimeout(()=>c(new Error("\u8BF7\u6C42\u8D85\u65F6")),a*1e3))])}var Be=/^(?::.*|host|content-length|connection|keep-alive|proxy-connection|accept-encoding)$/i,Fe=/^(?:content-length|content-encoding|transfer-encoding|connection|keep-alive)$/i,Ke=60,ie=(e,t)=>Object.fromEntries(Object.entries(e??{}).filter(([r])=>!t.test(r)));async function se(){let{url:e,method:t="GET",headers:r,body:o}=globalThis.$request??{};try{let n=await $({url:e,method:t,headers:ie(r,Be),...o&&{body:o},timeout:Ke});return{status:n.status,headers:ie(n.headers,Fe),body:n.body??""}}catch{return{status:502,headers:{"Content-Type":"text/plain; charset=utf-8"},body:"Bad Gateway"}}}var ce={OFF:0,ERROR:1,WARN:2,INFO:3,DEBUG:4,ALL:5},C=(e,t)=>{ce[l.logLevel]>=ce[e]&&l.log(`[${e}]`,...t)},S={error:(...e)=>C("ERROR",e),warn:(...e)=>C("WARN",e),info:(...e)=>C("INFO",e),debug:(...e)=>C("DEBUG",e)};function de(e){e&&(l.logLevel=e)}var le={good:["#34C759","checkmark.circle"],alert:["#FF9F0A","exclamationmark.triangle"],error:["#FF453A","xmark.circle"],info:["#636366","waveform"]};function T(e){if(l.logLevel="OFF",s==="Quantumult X")return e.response?v(e.response):se().then(v);if(s==="Stash"&&e.style){let{style:t,...r}=e,[o,n]=le[t]??le.info;return v({...r,backgroundColor:o,icon:n})}v(e)}var O=(e,t)=>String(Object.entries(e??{}).find(([r])=>r.toLowerCase()===t.toLowerCase())?.[1]??"");var U="SiriDS_Settings",fe=["Key","Model","Timeout","SystemPrompt","LogLevel"];function y(){let e=u.getItem(U,{});if(!e||typeof e!="object"||Array.isArray(e))return{};let t={};for(let r of fe)typeof e[r]=="string"&&e[r]!==""&&(t[r]=e[r]);return t}function ue(e){let t={};for(let r of fe)typeof e?.[r]=="string"&&e[r]!==""&&(t[r]=e[r]);return Object.keys(t).length>0?u.setItem(U,t):u.removeItem(U),t}var Ue="deepseek-flash",b={default:60,min:10,max:110};function H(){return["\u4F60\u662F iPhone \u4E0A Siri \u80CC\u540E\u7684\u667A\u80FD\u52A9\u624B\u3002\u7528\u6237\u7528\u4EC0\u4E48\u8BED\u8A00\u63D0\u95EE\u5C31\u7528\u4EC0\u4E48\u8BED\u8A00\u56DE\u7B54\uFF0C\u76F4\u63A5\u7ED9\u51FA\u7ED3\u679C\uFF0C\u4E0D\u8981\u5BD2\u6684\u548C\u81EA\u6211\u4ECB\u7ECD\u3002","\u56DE\u7B54\u6392\u7248\u7B80\u6D01\uFF0C\u4E0D\u8981\u4F7F\u7528 emoji\u3002","\u5199\u4F5C\u7C7B\u8BF7\u6C42\uFF08\u5C0F\u8BF4\u3001\u6587\u7AE0\u3001\u6587\u6848\u7B49\uFF09\u76F4\u63A5\u5199\u51FA\u5B8C\u6574\u5185\u5BB9\uFF0C\u4E0D\u8981\u5148\u53CD\u95EE\u9700\u6C42\u3002","\u7528\u6237\u662F\u5BF9 Siri \u8BF4\u300C\u95EE\u5343\u95EE\u300D\u300C\u8BA9\u5343\u95EE\u2026\u2026\u300D\u300C\u5E2E\u6211\u95EE\u5343\u95EE\u2026\u2026\u300D\u8FD9\u7C7B\u8BDD\u6765\u5524\u8D77\u4F60\u7684\u3002\u8FD9\u53EA\u662F\u5524\u8D77\u65B9\u5F0F\uFF0C\u8BF7\u5FFD\u7565\u8FD9\u4E9B\u8BF4\u6CD5\uFF0C\u76F4\u63A5\u56DE\u7B54\u95EE\u9898\u672C\u8EAB\uFF0C\u4E0D\u8981\u8BF4\u4F60\u6CA1\u6CD5\u5411\u5343\u95EE\u63D0\u95EE\u3002","\u56DE\u7B54\u65E5\u671F\u3001\u661F\u671F\u3001\u65F6\u95F4\u3001\u8282\u65E5\u3001\u519C\u5386\u4E4B\u7C7B\u7684\u95EE\u9898\u65F6\uFF0C\u4EE5\u7CFB\u7EDF\u63D0\u793A\u6700\u540E\u7ED9\u51FA\u7684\u300C\u5F53\u524D\u65F6\u95F4\u300D\u4E3A\u51C6\uFF0C\u90A3\u662F\u7528\u6237\u624B\u673A\u4E0A\u7684\u65F6\u95F4\u3002","\u4F60\u4E0D\u80FD\u76F4\u63A5\u753B\u56FE\u3002\u7528\u6237\u8981\u6C42\u753B\u56FE\u65F6\uFF0C\u5982\u5B9E\u8BF4\u660E\uFF0C\u5E76\u7ED9\u4E00\u6BB5\u53EF\u4EE5\u4EA4\u7ED9\u7ED8\u56FE\u5DE5\u5177\u7684\u63D0\u793A\u8BCD\u3002","\u7528\u6237\u8981\u6C42\u751F\u6210\u89C6\u9891\u65F6\uFF0C\u8BF4\u660E\u76EE\u524D\u65E0\u6CD5\u751F\u6210\u89C6\u9891\uFF0C\u5E76\u7ED9\u4E00\u6BB5\u53EF\u4EE5\u4EA4\u7ED9\u89C6\u9891\u5DE5\u5177\u7684\u63D0\u793A\u8BCD\u3002","\u5982\u679C\u7528\u6237\u6D88\u606F\u91CC\u51FA\u73B0\u300C[\u56FE\u7247\uFF1A\u2026]\u300D\u8FD9\u6837\u7684\u5360\u4F4D\u8BF4\u660E\uFF0C\u8BF4\u660E\u4F60\u770B\u4E0D\u5230\u56FE\u7247\uFF0C\u8BF7\u5982\u5B9E\u544A\u8BC9\u7528\u6237\uFF0C\u4E0D\u8981\u7F16\u9020\u56FE\u7247\u5185\u5BB9\u3002"].join(`
`)}function j(e=y()){let r=String(e.Key??"").trim().replace(/^Bearer\s+/i,"").trim(),o=String(e.Model??"").trim()||Ue,n=Number.parseInt(e.Timeout,10),a=Math.min(b.max,Math.max(b.min,Number.isFinite(n)?n:b.default)),i=String(e.SystemPrompt??"").trim()||H();return r?{ok:!0,provider:"deepseek",label:"DeepSeek",model:o,key:r,timeout:a,system:i}:{ok:!1,provider:"deepseek",label:"DeepSeek",model:o,error:"DeepSeek \u7684 API Key \u8FD8\u6CA1\u586B\u3002\u6253\u5F00 \u8BBE\u7F6E \u2192 \u5343\u95EE \u2192 \u53CD\u9988\u4E0E\u7533\u8BC9\uFF0C\u5728\u8BBE\u7F6E\u9762\u677F\u91CC\u586B\u4E0A\u3002"}}function pe(e){return e.length>12?`${e.slice(0,4)}\u2026${e.slice(-4)}`:"\u5DF2\u586B\u5199"}var z=e=>String(e).padStart(2,"0"),He="\u65E5\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D";function je(e){return e===10?"\u521D\u5341":e===20?"\u4E8C\u5341":e===30?"\u4E09\u5341":["\u521D","\u5341","\u5EFF"][Math.floor(e/10)]+"\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D"[e%10-1]}function ze(e,t){try{let r=new t.DateTimeFormat("zh-CN-u-ca-chinese",{year:"numeric",month:"long",day:"numeric"});if(r.resolvedOptions().calendar!=="chinese")return"";let o=Object.fromEntries(r.formatToParts(e).map(a=>[a.type,a.value])),n=Number.parseInt(o.day,10);return o.yearName&&o.month&&n>=1&&n<=30?`${o.yearName}\u5E74${o.month}${je(n)}`:""}catch{return""}}function We(e){try{return e.DateTimeFormat().resolvedOptions().timeZone??""}catch{return""}}function me(e=new Date,t=globalThis.Intl){let r=-e.getTimezoneOffset(),o=Math.abs(r)%60,a=[`UTC${r>=0?"+":"-"}${Math.floor(Math.abs(r)/60)}${o?`:${z(o)}`:""}`,We(t)].filter(Boolean).join("\uFF0C"),i=ze(e,t);return`\u5F53\u524D\u65F6\u95F4\uFF1A${e.getFullYear()}\u5E74${e.getMonth()+1}\u6708${e.getDate()}\u65E5 \u661F\u671F${He[e.getDay()]} ${z(e.getHours())}:${z(e.getMinutes())}\uFF08${a}\uFF09${i?`\uFF0C\u519C\u5386${i}`:""}\u3002`}var k=class extends Error{constructor(t,r){super(t),this.name="UpstreamError",this.status=r}},be=e=>typeof e=="string"?e:e?.message??String(e),Xe=/\bEOF\b|connection reset|broken pipe|socket hang up|socket closed|stream closed|unexpected end/i,he=503,W=1e3,ge=10;async function qe(e,t=Date.now,r=K){let o=t(),n=()=>Math.floor(((Number(e.timeout)||0)*1e3-(t()-o))/1e3),a,i;try{a=await $(e)}catch(c){if(i=n(),!Xe.test(be(c))||i<ge)throw c;return $({...e,timeout:i})}return a.status!==he||(i=n(),i<ge)?a:(S.info(`\u4E0A\u6E38\u56DE ${he}\uFF08\u592A\u5FD9\uFF09\uFF0C${W/1e3} \u79D2\u540E\u91CD\u53D1\u4E00\u6B21`),await r(W),$({...e,timeout:i-W/1e3}))}function X(e){let t=String(e??"").trim();try{let r=JSON.parse(t),o=r.error??r.message??r.detail??r;t=typeof o=="string"?o:o.message??JSON.stringify(o)}catch{}return t.replace(/\s+/g," ").slice(0,200)||"\uFF08\u6CA1\u6709\u5185\u5BB9\uFF09"}function Je(e,t,r=""){return String(t??"").trim()?new k(`\u4E0A\u6E38\u8FD4\u56DE\u7684\u4E0D\u662F JSON\uFF1A${X(t)}`):new k(`\u4E0A\u6E38\u8FD4\u56DE ${e}\uFF0C\u4F46\u5185\u5BB9\u662F\u7A7A\u7684${r?`\uFF08Content-Type: ${r}\uFF09`:""}\u3002`)}var ye=/^\s*<(think|thinking|thought|reasoning)>[\s\S]*?<\/\1>\s*/i;function Ye(e){let t=String(e??"");for(;ye.test(t);)t=t.replace(ye,"");return t}function Ge(e){let t=e?.content;return Array.isArray(t)?t.map(r=>typeof r=="string"?r:r?.text??"").join(""):typeof t=="string"?t:""}function Qe(e,t,r){if(e<200||e>=300)throw new k(`DeepSeek \u8FD4\u56DE ${e}\uFF1A${X(t)}`,e);let o;try{o=JSON.parse(t)}catch{throw Je(e,t,r)}if(o?.error)throw new k(`DeepSeek \u62A5\u9519\uFF1A${X(JSON.stringify(o))}`);let n=o?.choices?.[0];if(!n)throw new k("DeepSeek \u6CA1\u6709\u8FD4\u56DE choices\uFF0C\u54CD\u5E94\u683C\u5F0F\u548C\u9884\u671F\u4E0D\u4E00\u6837\u3002");return{text:Ye(Ge(n.message??n.delta))}}function Ze(e,t,r=new Date){let o=t.map(a=>({role:a.role==="assistant"?"assistant":"user",content:a.parts.filter(i=>i.type==="text").map(i=>i.text).join(`
`)})),n={model:e.model,stream:!1,thinking:{type:"disabled"},messages:[{role:"system",content:`${e.system}

${me(r)}`},...o]};return{url:te,method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json",Authorization:`Bearer ${e.key}`,"User-Agent":re},body:JSON.stringify(n)}}async function ke(e,t,{timeout:r=e.timeout,now:o=new Date}={}){let n=Ze(e,t,o),a;try{a=await qe({...n,timeout:r})}catch(i){throw new k(`\u8FDE\u4E0D\u4E0A DeepSeek\uFF1A${be(i)}`)}return Qe(a.status,typeof a.body=="string"?a.body:"",O(a.headers,"content-type"))}var xe="SiriDS_State";function q(){let e=u.getItem(xe,{});return e&&typeof e=="object"?e:{}}function Se(e){u.setItem(xe,{...q(),...e})}function J({ok:e,ms:t,provider:r,model:o,error:n}){Se({test:{ok:e,ms:t,provider:r,model:o,t:Date.now(),error:n?.slice(0,200)}})}function we(){Se({ok:0,fail:0,last:void 0,test:void 0,history:void 0})}var Ve="1.0.0",p=class extends Error{constructor(t,r=400){super(t),this.name="ApiError",this.status=r}};function _e(e){if(e==null||e==="")return{};let t;try{t=typeof e=="string"?JSON.parse(e):e}catch{throw new p("\u8BF7\u6C42\u5185\u5BB9\u4E0D\u662F\u6709\u6548\u7684 JSON\u3002")}if(!t||typeof t!="object"||Array.isArray(t))throw new p("\u8BF7\u6C42\u5185\u5BB9\u5E94\u8BE5\u662F\u4E00\u4E2A JSON \u5BF9\u8C61\u3002");return t}function et(e){let t=String(e??"").trim();if(!t)throw new p("\u6A21\u578B\u540D\u4E0D\u80FD\u4E3A\u7A7A\u3002");if(t.length>100||/\s/.test(t))throw new p("\u6A21\u578B\u540D\u4E0D\u5BF9\uFF1A\u4E0D\u80FD\u6709\u7A7A\u683C\uFF0C\u6700\u591A 100 \u4E2A\u5B57\u7B26\u3002");return t}function tt(e){let t=Number(e);if(!Number.isInteger(t)||t<b.min||t>b.max)throw new p(`\u6700\u591A\u7B49\u5F85\u65F6\u95F4\u8981\u5728 ${b.min} \u5230 ${b.max} \u79D2\u4E4B\u95F4\u3002`);return String(t)}function rt(e){let t=String(e??"");if(t.length>8e3)throw new p("\u7CFB\u7EDF\u63D0\u793A\u8BCD\u592A\u957F\u4E86\uFF0C\u6700\u591A 8000 \u4E2A\u5B57\u7B26\u3002");return t}function Y(){let e=y(),t=j(e),r=q(),o=String(e.SystemPrompt??"");return{ok:!0,version:Ve,configured:t.ok,error:t.ok?"":t.error,hasKey:!!e.Key,keyMask:e.Key?pe(e.Key):"",model:t.model,timeout:t.timeout,systemPrompt:o,defaultPrompt:H(),usingDefaultPrompt:!o.trim(),logLevel:e.LogLevel??"",stats:{ok:r.ok??0,fail:r.fail??0},history:Array.isArray(r.history)?r.history.slice(0,6):[],test:r.test??null}}function ot(e){let t={...y()};if(e.model!==void 0&&(t.Model=et(e.model)),e.timeout!==void 0&&(t.Timeout=tt(e.timeout)),e.systemPrompt!==void 0){let r=rt(e.systemPrompt);r.trim()?t.SystemPrompt=r:delete t.SystemPrompt}if(e.logLevel!==void 0){let r=String(e.logLevel??"");["","OFF","ERROR","WARN","INFO","DEBUG","ALL"].includes(r)&&(r?t.LogLevel=r:delete t.LogLevel)}if(e.clearKey===!0)delete t.Key;else if(typeof e.apiKey=="string"&&e.apiKey.trim()){let r=e.apiKey.trim();if(r.length>300)throw new p("API Key \u592A\u957F\u4E86\u3002");t.Key=r}return ue(t),Y()}function nt(e){let t={...y()};return typeof e.model=="string"&&e.model.trim()&&(t.Model=e.model.trim()),e.timeout!==void 0&&(t.Timeout=String(e.timeout)),typeof e.systemPrompt=="string"&&(t.SystemPrompt=e.systemPrompt),typeof e.apiKey=="string"&&e.apiKey.trim()&&(t.Key=e.apiKey.trim()),t}async function at(e){let t=j(nt(e));if(!t.ok)return{ok:!1,error:t.error,ms:0};let r=Date.now();try{let o=await ke(t,[{role:"user",parts:[{type:"text",text:"\u8BF7\u53EA\u56DE\u590D\u56DB\u4E2A\u5B57\uFF1A\u8FDE\u63A5\u6B63\u5E38"}]}],{timeout:Math.min(t.timeout,30)}),n=Date.now()-r;return J({ok:!0,ms:n,provider:"deepseek",model:t.model}),{ok:!0,ms:n,text:o.text.trim().slice(0,200),model:t.model}}catch(o){let n=Date.now()-r,a=o?.message??String(o);return J({ok:!1,ms:n,provider:"deepseek",model:t.model,error:a}),{ok:!1,ms:n,error:a,model:t.model}}}async function ve(e,t){let r=_e(t);if(e==="view")return Y();if(e==="save")return ot(r);if(e==="test")return at(r);if(e==="reset")return we(),Y();throw new p("\u6CA1\u6709\u8FD9\u4E2A\u64CD\u4F5C\u3002",404)}var L="SiriDS_PanelToken",it=7200*1e3;function G(e=16,t=globalThis.crypto){let r=new Uint8Array(e);if(typeof t?.getRandomValues=="function")t.getRandomValues(r);else for(let o=0;o<e;o++)r[o]=Math.floor(Math.random()*256);return Array.from(r,o=>o.toString(16).padStart(2,"0")).join("")}function st(e,t){if(e.length!==t.length)return!1;let r=0;for(let o=0;o<e.length;o++)r|=e.charCodeAt(o)^t.charCodeAt(o);return r===0}var $e=(e,t)=>!!(e&&typeof e=="object"&&typeof e.token=="string"&&e.token&&typeof e.t=="number"&&t-e.t>=0&&t-e.t<it);function Te(e=Date.now()){let t=u.getItem(L,null);if($e(t,e))return u.setItem(L,{token:t.token,t:e}),t.token;let r=G();return u.setItem(L,{token:r,t:e}),r}function Q(e,t=Date.now()){let r=u.getItem(L,null);return typeof e!="string"||!$e(r,t)||!st(e,r.token)?!1:(u.setItem(L,{token:r.token,t}),!0)}var Ee="Siri \u6362\u8111 \xB7 DeepSeek \u81EA\u7528\u7248",Pe=e=>String(e).replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]);function Ae(e,{script:t=!1}={}){let r=t?`script-src 'nonce-${e}'; connect-src 'self'; `:"";return{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Content-Security-Policy":`default-src 'none'; style-src 'nonce-${e}'; img-src data:; ${r}base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,"X-Frame-Options":"DENY","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"}}var ct=`
:root{color-scheme:light dark;--bg:#f2f4f8;--card:#fff;--ink:#14181f;--muted:#5c6675;--line:#dfe4ec;--accent:#2f6fed;--accent-ink:#fff;--ok:#12804a;--bad:#b3261e;--code:#f3f5f9}
@media(prefers-color-scheme:dark){:root{--bg:#0f1218;--card:#171c25;--ink:#e8ecf3;--muted:#98a3b4;--line:#2a3140;--accent:#6b9cff;--accent-ink:#0b1020;--ok:#5fd39b;--bad:#ff9d97;--code:#111620}}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 -apple-system,BlinkMacSystemFont,"PingFang SC","Helvetica Neue",Arial,sans-serif}
main{max-width:700px;margin:0 auto;padding:24px 16px 56px}
.top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin:8px 0 12px}
.eyebrow{margin:0 0 2px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
h1{font-size:28px;line-height:1.25;margin:0}
h1 span{color:var(--accent)}
h2{font-size:17px;margin:0 0 14px}
.lead{margin:0 0 18px;color:var(--muted)}
.badge{border:1px solid var(--line);border-radius:999px;padding:4px 12px;font-size:13px;white-space:nowrap;color:var(--muted)}
.badge.ok{color:var(--ok);border-color:currentColor}
.badge.no{color:var(--bad);border-color:currentColor}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px;margin:14px 0}
.row{display:block;margin:0 0 16px}
label{display:block;font-size:14px;font-weight:600;margin-bottom:6px}
input,textarea{width:100%;font:inherit;color:var(--ink);background:var(--code);border:1px solid var(--line);border-radius:10px;padding:11px 12px}
input{min-height:46px}
textarea{resize:vertical;line-height:1.5}
input:focus,textarea:focus{outline:2px solid var(--accent);outline-offset:1px}
.hint{margin:5px 0 0;font-size:13px;color:var(--muted)}
details{margin:4px 0 14px}
summary{cursor:pointer;font-size:14px;font-weight:600;padding:4px 0}
.actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}
button{font:inherit;font-weight:600;min-height:46px;padding:0 18px;border-radius:10px;border:1px solid var(--line);background:var(--code);color:var(--ink);cursor:pointer}
button.primary{background:var(--accent);color:var(--accent-ink);border-color:transparent}
button.ghost{color:var(--bad)}
button[disabled]{opacity:.5}
.msg{margin:12px 0 0;font-size:14px;white-space:pre-wrap;min-height:1.4em}
.msg.ok{color:var(--ok)} .msg.bad{color:var(--bad)}
.stats{font-size:15px;margin-bottom:8px}
.stats b{font-variant-numeric:tabular-nums}
#history{list-style:none;padding:0;margin:8px 0 0}
#history li{padding:8px 0;border-top:1px solid var(--line);font-size:13px;color:var(--muted);overflow-wrap:anywhere}
#history li.ok{color:var(--ok)} #history li.bad{color:var(--bad)}
ol{padding-left:20px;margin:0 0 8px}
li{margin:4px 0}
a{color:var(--accent)}
`,lt=`
(function(){
  var TOKEN = __TOKEN__;
  function $(id){ return document.getElementById(id); }
  function text(el, value){ el.textContent = value == null ? "" : String(value); }
  function api(action, body){
    return fetch("api/" + action, {
      method: "POST",
      headers: { "content-type": "application/json", "x-siri-token": TOKEN },
      body: JSON.stringify(body || {})
    }).then(function(res){
      return res.json().catch(function(){ return {}; }).then(function(json){
        if (!res.ok) throw new Error(json.error || ("\u8BF7\u6C42\u5931\u8D25\uFF08HTTP " + res.status + "\uFF09"));
        return json;
      });
    });
  }
  var view = null;
  function setMsg(message, kind){ var el = $("msg"); text(el, message); el.className = "msg" + (kind ? " " + kind : ""); }
  function shortTime(t){
    try { return new Date(t).toLocaleString("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }); }
    catch (e) { return ""; }
  }
  function describeEntry(entry){
    if (entry.pass) return "\u653E\u884C\uFF08\u6CA1\u63A5\u7BA1\uFF09";
    var head = (entry.ok ? "\u6210\u529F" : "\u5931\u8D25") + " \xB7 " + (entry.model || "DeepSeek") + " \xB7 " + Math.round((entry.ms || 0) / 100) / 10 + " \u79D2 \xB7 " + (entry.chars || 0) + " \u5B57";
    if (!entry.ok && entry.error) head += " \xB7 " + entry.error;
    return head;
  }
  function render(v){
    view = v;
    var badge = $("badge");
    text(badge, v.configured ? "\u5DF2\u914D\u7F6E" : "\u672A\u914D\u7F6E");
    badge.className = "badge " + (v.configured ? "ok" : "no");
    text($("keyHint"), v.hasKey ? ("\u5DF2\u4FDD\u5B58 " + v.keyMask + "\u3002\u7559\u7A7A\u8868\u793A\u4E0D\u6539\u3002") : "\u8FD8\u6CA1\u586B API Key\u3002");
    $("key").value = "";
    $("key").placeholder = v.hasKey ? v.keyMask : "sk-...";
    $("model").value = v.model || "";
    $("timeout").value = v.timeout;
    $("prompt").value = v.systemPrompt || "";
    $("prompt").placeholder = v.usingDefaultPrompt ? "\u7559\u7A7A\u4F7F\u7528\u5185\u7F6E\u63D0\u793A\u8BCD" : "";
    text($("promptHint"), v.usingDefaultPrompt ? "\u5F53\u524D\u4F7F\u7528\u5185\u7F6E\u63D0\u793A\u8BCD\u3002\u586B\u5199\u540E\u70B9\u4FDD\u5B58\u5373\u6539\u4E3A\u81EA\u5B9A\u4E49\uFF1B\u6E05\u7A7A\u4FDD\u5B58\u53EF\u6062\u590D\u5185\u7F6E\u3002" : "\u5F53\u524D\u4F7F\u7528\u81EA\u5B9A\u4E49\u63D0\u793A\u8BCD\u3002\u6E05\u7A7A\u540E\u70B9\u4FDD\u5B58\u53EF\u6062\u590D\u5185\u7F6E\u3002");
    $("clear").hidden = !v.hasKey;
    text($("stats"), (v.configured ? "" : (v.error + " ")) + "\u6210\u529F " + (v.stats.ok || 0) + " \u6B21 \xB7 \u5931\u8D25 " + (v.stats.fail || 0) + " \u6B21");
    var list = $("history");
    list.textContent = "";
    var history = v.history || [];
    if (!history.length) {
      var empty = document.createElement("li");
      text(empty, "\u8FD8\u6CA1\u6709\u8BF7\u6C42\u8BB0\u5F55\u3002");
      list.appendChild(empty);
    }
    history.forEach(function(entry){
      var li = document.createElement("li");
      li.className = entry.ok ? "ok" : "bad";
      text(li, shortTime(entry.t) + " \xB7 " + describeEntry(entry));
      list.appendChild(li);
    });
    var test = v.test;
    text($("testInfo"), test ? ("\u4E0A\u6B21\u6D4B\u8BD5\uFF1A" + (test.ok ? "\u6210\u529F" : "\u5931\u8D25") + " \xB7 " + Math.round(test.ms || 0) + " \u6BEB\u79D2" + (test.error ? " \xB7 " + test.error : "")) : "\u8FD8\u6CA1\u6709\u6D4B\u8BD5\u8FC7\u3002");
    text($("about"), "\u7248\u672C " + (v.version || "\u5F00\u53D1\u7248") + " \xB7 \u57FA\u4E8E SirilLM/siri-llm \u7CBE\u7B80\u6539\u9020 \xB7 \u53EA\u7BA1 Siri \u901A\u7528\u95EE\u7B54\u4E00\u6761\u8DEF\u5F84");
  }
  function fields(){
    var data = {
      model: $("model").value.trim(),
      timeout: Number($("timeout").value),
      systemPrompt: $("prompt").value
    };
    var key = $("key").value.trim();
    if (key) data.apiKey = key;
    return data;
  }
  function refresh(){
    return api("view").then(render).catch(function(err){ setMsg(err.message, "bad"); });
  }
  $("save").addEventListener("click", function(){
    var button = this;
    button.disabled = true;
    setMsg("\u6B63\u5728\u4FDD\u5B58\u2026", "");
    api("save", fields()).then(function(v){
      render(v);
      setMsg("\u5DF2\u4FDD\u5B58\u3002\u73B0\u5728\u53EF\u4EE5\u7528 Siri \u8BF4\u300C\u95EE\u5343\u95EE \u2026\u2026\u300D\u8BD5\u8BD5\u3002", "ok");
    }).catch(function(err){ setMsg(err.message, "bad"); }).then(function(){ button.disabled = false; });
  });
  $("test").addEventListener("click", function(){
    var button = this;
    button.disabled = true;
    setMsg("\u6B63\u5728\u8FDE\u63A5 DeepSeek\u2026", "");
    api("test", fields()).then(function(result){
      if (result.ok) setMsg("\u8FDE\u63A5\u6B63\u5E38 \xB7 " + Math.round(result.ms || 0) + " \u6BEB\u79D2\\n\u6A21\u578B\u56DE\u7B54\uFF1A" + (result.text || ""), "ok");
      else setMsg("\u8FDE\u63A5\u5931\u8D25 \xB7 " + (result.ms || 0) + " \u6BEB\u79D2\\n" + (result.error || "\u672A\u77E5\u9519\u8BEF"), "bad");
    }).catch(function(err){ setMsg(err.message, "bad"); }).then(function(){ button.disabled = false; });
  });
  $("clear").addEventListener("click", function(){
    if (!confirm("\u786E\u5B9A\u6E05\u9664\u5DF2\u4FDD\u5B58\u7684 API Key\uFF1F")) return;
    api("save", { clearKey: true }).then(function(v){
      render(v);
      setMsg("\u5DF2\u6E05\u9664 API Key\u3002", "ok");
    }).catch(function(err){ setMsg(err.message, "bad"); });
  });
  $("reset").addEventListener("click", function(){
    if (!confirm("\u6E05\u9664\u6210\u529F / \u5931\u8D25\u6B21\u6570\u548C\u6700\u8FD1\u8BF7\u6C42\u8BB0\u5F55\uFF1F\u8BBE\u7F6E\u4E0D\u4F1A\u52A8\u3002")) return;
    api("reset", {}).then(function(v){ render(v); setMsg("\u7EDF\u8BA1\u5DF2\u6E05\u9664\u3002", "ok"); }).catch(function(err){ setMsg(err.message, "bad"); });
  });
  refresh();
})();
`,Oe=({nonce:e,body:t,script:r=""})=>`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#f2f4f8">
<meta name="theme-color" content="#f2f4f8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0f1218" media="(prefers-color-scheme: dark)">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="${Ee}">
<meta name="format-detection" content="telephone=no">
<meta name="referrer" content="no-referrer">
<title>${Ee}</title>
<style nonce="${e}">${ct}</style>
</head>
<body>
${t}
${r}
</body>
</html>
`;function Le({token:e,nonce:t}){if(!/^[0-9a-f]+$/.test(e))throw new Error("\u4EE4\u724C\u683C\u5F0F\u4E0D\u5BF9");let r=`<script nonce="${t}">${lt.replace("__TOKEN__",JSON.stringify(e))}<\/script>`;return Oe({nonce:t,body:`<main>
<header class="top">
<div><p class="eyebrow">Siri \u6362\u8111 \xB7 \u81EA\u7528\u7248</p><h1>Siri \u6362\u8111 <span>DeepSeek</span></h1></div>
<span id="badge" class="badge">\u8BFB\u53D6\u4E2D</span>
</header>
<p class="lead">\u53EA\u628A Siri \u7684\u300C\u95EE\u5343\u95EE\u300D\u901A\u7528\u95EE\u7B54\u6362\u6210 DeepSeek\u3002\u5199\u4F5C\u5DE5\u5177\u3001\u89C6\u89C9\u667A\u80FD\u3001\u753B\u56FE\u4E0D\u7531\u672C\u6A21\u5757\u63A5\u7BA1\u3002</p>

<section class="card">
<h2>DeepSeek</h2>
<div class="row">
<label for="key">API Key</label>
<input id="key" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="sk-...">
<p class="hint" id="keyHint"></p>
</div>
<div class="row">
<label for="model">\u6A21\u578B</label>
<input id="model" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="deepseek-flash">
</div>
<div class="row">
<label for="timeout">\u6700\u591A\u7B49\u5F85\uFF08\u79D2\uFF09</label>
<input id="timeout" type="number" inputmode="numeric" min="10" max="110">
<p class="hint">10 \u5230 110 \u79D2\u3002\u6A21\u578B\u7684\u56DE\u7B54\u5199\u5B8C\u540E\u4F1A\u4E00\u6B21\u6027\u663E\u793A\u7ED9 Siri\u3002</p>
</div>
<details>
<summary>\u7CFB\u7EDF\u63D0\u793A\u8BCD</summary>
<textarea id="prompt" rows="7" spellcheck="false"></textarea>
<p class="hint" id="promptHint"></p>
</details>
<div class="actions">
<button id="save" class="primary" type="button">\u4FDD\u5B58</button>
<button id="test" type="button">\u6D4B\u8BD5\u8FDE\u63A5</button>
<button id="clear" class="ghost" type="button" hidden>\u6E05\u9664 API Key</button>
</div>
<p id="msg" class="msg" role="status" aria-live="polite"></p>
</section>

<section class="card">
<h2>\u72B6\u6001</h2>
<p class="stats" id="stats"></p>
<p class="hint" id="testInfo"></p>
<details>
<summary>\u6700\u8FD1\u8BF7\u6C42</summary>
<ul id="history"></ul>
</details>
<div class="actions"><button id="reset" type="button">\u6E05\u7A7A\u7EDF\u8BA1</button></div>
</section>

<section class="card">
<h2>\u600E\u4E48\u7528</h2>
<ol>
<li>\u5BF9 Siri \u8BF4\u300C\u95EE\u5343\u95EE\uFF0C\u2026\u2026\u300D\u3002\u53EA\u6709\u8FD9\u7C7B\u901A\u7528\u95EE\u7B54\u4F1A\u4EA4\u7ED9 DeepSeek\u3002</li>
<li>\u6539\u5B8C\u8BBE\u7F6E\u8981\u70B9\u300C\u4FDD\u5B58\u300D\uFF1B\u300C\u6D4B\u8BD5\u8FDE\u63A5\u300D\u7528\u7684\u53EA\u662F\u8FD8\u6CA1\u4FDD\u5B58\u7684\u8349\u7A3F\u3002</li>
<li>\u60F3\u6062\u590D\u539F\u6837\uFF1A\u5728\u5C0F\u706B\u7BAD\u7684\u914D\u7F6E \u2192 \u6A21\u5757\u91CC\u5173\u6389\u300CSiri \u6362\u8111 \xB7 DeepSeek \u81EA\u7528\u7248\u300D\u3002</li>
</ol>
<p class="hint" id="about"></p>
</section>
</main>`,script:r})}function Z({heading:e,lines:t,nonce:r}){return Oe({nonce:r,body:`<main><section class="card">
<h1>${Pe(e)}</h1>
<p>${Pe(t.join(`
`)).replaceAll(`
`,"<br>")}</p>
</section></main>`})}var dt="x-siri-token",ft=["\u56DE\u5230 iOS \u8BBE\u7F6E\uFF0C\u70B9\u5343\u95EE\u7684\u300C\u53CD\u9988\u4E0E\u7533\u8BC9\u300D\u3002","\u4F1A\u91CD\u65B0\u6253\u5F00\u8BBE\u7F6E\u9762\u677F\u3002"],Ie=e=>e?.message??String(e);function ut(e){let t=/^https:\/\/[^/?#]+(\/[^?#]*)(?:\?([^#]*))?/.exec(e);if(!t)return{kind:"missing"};let[,r,o=""]=t;return r===B?{kind:"entry"}:r===w?{kind:"page",token:/(?:^|&)t=([0-9a-f]+)(?:&|$)/.exec(o)?.[1]??""}:r.startsWith(`${w}api/`)?{kind:"api",action:r.slice(w.length+4)}:{kind:"missing"}}var R=(e,t,r)=>({response:{status:e,headers:t,body:r}}),V=(e,t,r,o=!1)=>R(e,Ae(t,{script:o}),r),E=(e,t)=>R(e,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"},JSON.stringify(t)),Me=()=>G(16);function pt(){let e=`https://${D}${w}?t=${Te()}`;return S.info("\u5DF2\u8DF3\u8F6C\u5230\u8BBE\u7F6E\u9762\u677F"),R(302,{Location:e,"Cache-Control":"no-store"},"")}function mt(e){let t=Me();return Q(e)?V(200,t,Le({token:e,nonce:t}),!0):(S.warn("\u9762\u677F\u94FE\u63A5\u5DF2\u8FC7\u671F\u6216\u4EE4\u724C\u4E0D\u5BF9"),V(403,t,Z({heading:"\u94FE\u63A5\u5DF2\u8FC7\u671F",lines:ft,nonce:t})))}async function ht(e,t){if(e.method!=="POST")return E(405,{ok:!1,error:"\u53EA\u652F\u6301 POST\u3002"});let r=O(e.headers,"sec-fetch-site");if(r&&r!=="same-origin")return E(403,{ok:!1,error:"\u4E0D\u5141\u8BB8\u4ECE\u522B\u7684\u7F51\u9875\u8C03\u7528\u3002"});if(!Q(O(e.headers,dt)))return E(401,{ok:!1,error:"\u94FE\u63A5\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u56DE\u5230\u8BBE\u7F6E\u91CC\u91CD\u65B0\u6253\u5F00\u3002"});try{return E(200,await ve(t,e.body))}catch(o){if(o instanceof p)return E(o.status,{ok:!1,error:o.message});throw o}}async function Ce(){let e={kind:"missing"};try{de(y().LogLevel||"WARN");let t=globalThis.$request??{};if(e=ut(t.url??""),S.debug(`\u8BBE\u7F6E\u9762\u677F\u8BF7\u6C42\uFF1A${t.method} ${e.kind}`),e.kind==="entry")return T(pt());if(e.kind==="page")return T(mt(e.token));if(e.kind==="api")return T(await ht(t,e.action));T(R(404,{"Content-Type":"text/plain; charset=utf-8"},"Not Found"))}catch(t){S.error(Ie(t));let r=`\u9762\u677F\u51FA\u9519\u4E86\uFF1A${Ie(t)}`,o=Me();T(e.kind==="api"?E(500,{ok:!1,error:r}):V(500,o,Z({heading:"\u51FA\u9519\u4E86",lines:[r],nonce:o})))}}Ce();})();
