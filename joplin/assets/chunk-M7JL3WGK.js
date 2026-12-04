import{b as kt,c as we,e as Fe}from"./chunk-TYBW7DIM.js";import{Aa as an,Ae as Et,Be as pn,C as Xe,Ce as vt,Dc as ve,De as Tt,E as P,Ec as Ke,Fa as nt,G as Re,Ga as sn,Gd as ct,Ge as wt,Ha as se,Hd as $e,He as Mt,Ic as it,Ie as It,Ja as ot,Jc as cn,Jd as Te,Kd as ut,M as Ze,Md as dt,Nd as fn,O as nn,Rd as _e,Sd as ft,Tb as rt,Td as mt,Ub as ln,Ud as gt,Vd as De,Xc as at,Yc as un,_d as mn,ce as ye,de as pt,e as ke,f as je,hd as st,id as dn,ie as We,ka as on,le as ht,ma as et,na as rn,nd as lt,oe as yt,pd as de,qe as bt,re as xe,se as gn,ve as xt,we as Ue,ye as Ct,za as tt}from"./chunk-LAXRPI4P.js";import{b as ae,c as Oe,d as re}from"./chunk-5PKVWDB2.js";import{d as w}from"./chunk-5GA4NLWV.js";import{c as Qe,e as oe}from"./chunk-BAULWYWB.js";var $t=Qe(Je=>{w();(function(e){"use strict";var o;typeof Je=="object"?e(Je):typeof define=="function"&&define.amd?define(["exports"],e):(o=window.tabOverride={},e(o))})(function(e){"use strict";function o(l,y){var b,u,m,F=["alt","ctrl","meta","shift"],_=l.length,L=!0;for(b=0;_>b;b+=1)if(!y[l[b]]){L=!1;break}if(L)for(b=0;b<F.length;b+=1){if(m=F[b]+"Key",y[m])if(_){for(L=!1,u=0;_>u;u+=1)if(m===l[u]){L=!0;break}}else L=!1;if(!L)break}return L}function r(l,y){return l===R&&o(H,y)}function i(l,y){return l===I&&o(U,y)}function a(l,y){return function(b,u){var m,F="";if(arguments.length){if(typeof b=="number"&&(l(b),y.length=0,u&&u.length))for(m=0;m<u.length;m+=1)y.push(u[m]+"Key");return this}for(m=0;m<y.length;m+=1)F+=y[m].slice(0,-3)+"+";return F+l()}}function n(l){l=l||event;var y,b,u,m,F,_,L,B,S,j,ee,Y,Q,te,be,he,Ee,Se,D=l.currentTarget||l.srcElement,le=l.keyCode,t="character";if((!D.nodeName||D.nodeName.toLowerCase()==="textarea")&&(le===R||le===I||le===13&&O)){if(J=!1,u=D.value,B=D.scrollTop,typeof D.selectionStart=="number")S=D.selectionStart,j=D.selectionEnd,ee=u.slice(S,j);else{if(!M.selection)return;m=M.selection.createRange(),ee=m.text,F=m.duplicate(),F.moveToElementText(D),F.setEndPoint("EndToEnd",m),j=F.text.length,S=j-ee.length,W>1?(_=u.slice(0,S).split(N).length-1,L=ee.split(N).length-1):_=L=0}if(le===R||le===I)if(y=p,b=y.length,te=0,be=0,he=0,S!==j&&ee.indexOf(`
`)!==-1)if(Y=S===0||u.charAt(S-1)===`
`?S:u.lastIndexOf(`
`,S-1)+1,j===u.length||u.charAt(j)===`
`?Q=j:u.charAt(j-1)===`
`?Q=j-1:(Q=u.indexOf(`
`,j),Q===-1&&(Q=u.length)),r(le,l))te=1,D.value=u.slice(0,Y)+y+u.slice(Y,Q).replace(/\n/g,function(){return te+=1,`
`+y})+u.slice(Q),m?(m.collapse(),m.moveEnd(t,j+te*b-L-_),m.moveStart(t,S+b-_),m.select()):(D.selectionStart=S+b,D.selectionEnd=j+te*b,D.scrollTop=B);else{if(!i(le,l))return;u.slice(Y).indexOf(y)===0&&(Y===S?ee=ee.slice(b):he=b,be=b),D.value=u.slice(0,Y)+u.slice(Y+he,S)+ee.replace(new RegExp(`
`+y,"g"),function(){return te+=1,`
`})+u.slice(j),m?(m.collapse(),m.moveEnd(t,j-be-te*b-L-_),m.moveStart(t,S-he-_),m.select()):(D.selectionStart=S-he,D.selectionEnd=j-be-te*b)}else if(r(le,l))m?(m.text=y,m.select()):(D.value=u.slice(0,S)+y+u.slice(j),D.selectionEnd=D.selectionStart=S+b,D.scrollTop=B);else{if(!i(le,l))return;u.slice(S-b).indexOf(y)===0&&(D.value=u.slice(0,S-b)+u.slice(S),m?(m.move(t,S-b-_),m.select()):(D.selectionEnd=D.selectionStart=S-b,D.scrollTop=B))}else if(O){if(S===0||u.charAt(S-1)===`
`||(Y=u.lastIndexOf(`
`,S-1)+1,Q=u.indexOf(`
`,S),Q===-1&&(Q=u.length),Ee=u.slice(Y,Q).match(/^[ \t]*/)[0],Se=Ee.length,Y+Se>S))return void(J=!0);m?(m.text=`
`+Ee,m.select()):(D.value=u.slice(0,S)+`
`+Ee+u.slice(j),D.selectionEnd=D.selectionStart=S+W+Se,D.scrollTop=B)}return l.preventDefault?void l.preventDefault():(l.returnValue=!1,!1)}}function d(l){l=l||event;var y=l.keyCode;if(r(y,l)||i(y,l)||y===13&&O&&!J){if(!l.preventDefault)return l.returnValue=!1,!1;l.preventDefault()}}function T(l,y){var b,u=pe[l]||[],m=u.length;for(b=0;m>b;b+=1)u[b].apply(null,y)}function E(l){function y(_){for(b=0;F>b;b+=1)_(l[b].type,l[b].handler)}var b,u,m,F=l.length;return M.addEventListener?(u=function(_){y(function(L,B){_.removeEventListener(L,B,!1)})},m=function(_){u(_),y(function(L,B){_.addEventListener(L,B,!1)})}):M.attachEvent&&(u=function(_){y(function(L,B){_.detachEvent("on"+L,B)})},m=function(_){u(_),y(function(L,B){_.attachEvent("on"+L,B)})}),{add:m,remove:u}}function K(l){T("addListeners",[l]),k.add(l)}function g(l){T("removeListeners",[l]),k.remove(l)}var k,N,W,M=window.document,p="	",R=9,I=9,H=[],U=["shiftKey"],O=!0,J=!1,ue=M.createElement("textarea"),pe={};k=E([{type:"keydown",handler:n},{type:"keypress",handler:d}]),ue.value=`
`,N=ue.value,W=N.length,ue=null,e.utils={executeExtensions:T,isValidModifierKeyCombo:o,createListeners:E,addListeners:K,removeListeners:g},e.handlers={keydown:n,keypress:d},e.addExtension=function(l,y){return l&&typeof l=="string"&&typeof y=="function"&&(pe[l]||(pe[l]=[]),pe[l].push(y)),this},e.set=function(l,y){var b,u,m,F,_,L,B;if(l)for(b=arguments.length<2||y,u=l,m=u.length,typeof m!="number"&&(u=[u],m=1),b?(F=K,_="true"):(F=g,_=""),L=0;m>L;L+=1)B=u[L],B&&B.nodeName&&B.nodeName.toLowerCase()==="textarea"&&(T("set",[B,b]),B.setAttribute("data-taboverride-enabled",_),F(B));return this},e.tabSize=function(l){var y;if(arguments.length){if(l&&typeof l=="number"&&l>0)for(p="",y=0;l>y;y+=1)p+=" ";else p="	";return this}return p==="	"?0:p.length},e.autoIndent=function(l){return arguments.length?(O=!!l,this):O},e.tabKey=a(function(l){return arguments.length?void(R=l):R},H),e.untabKey=a(function(l){return arguments.length?void(I=l):I},U)})});var en=Qe((ar,Zt)=>{w();Zt.exports=["ar","bg_BG","ca","cs","cy","da","de","el","eo","es","es_ES","es_MX","eu","fa","fa_IR","fi","fr_FR","gl","he_IL","hr","hu_HU","id","it","it_IT","ja","kk","ko_KR","lt","nb_NO","nl","pl","pt_BR","pt_PT","ro","ro_RO","ru","sk","sl","sl_SI","sv_SE","ta","ta_IN","th_TH","tr","tr_TR","uk","vi","zh_CN","zh_TW"]});w();var fe=oe(re()),x=oe(re());pn();w();var ce=oe(re());Oe();function qe(e){let{editor:o,onScroll:r}=e,i=(0,ce.useRef)(null),a=(0,ce.useCallback)(()=>{if(!o)return 0;let g=o.getDoc(),k=o.getWin();if(!g||!k)return 0;let N=g.firstElementChild;if(!N)return 0;let W=k.innerHeight,M=N.scrollHeight;return M<W?0:M-W},[o]),n=(0,ce.useCallback)(()=>{if(!o)return 0;let g=o.getWin();return g?g.scrollY:0},[o]),d=(0,ce.useCallback)(()=>{let g=a(),k=n();return g<=0?0:k/g},[a,n]),T=(0,ce.useCallback)(g=>{o&&o.getWin().scrollTo(0,a()*g)},[o,a]),E=(0,ce.useCallback)(g=>{i.current&&(ae.clearTimeout(i.current),i.current=null),i.current=ae.setTimeout(()=>{i.current=null,r(g)},10)},[r]),K=(0,ce.useCallback)(()=>{E({percent:d()})},[E,d]);return(0,ce.useEffect)(()=>o?(o.getDoc().addEventListener("scroll",K),()=>{o.getDoc().removeEventListener("scroll",K)}):()=>{},[o,K]),{scrollToPercent:T}}w();function Ge(e){let o=e.watchedNoteFiles.length>0?120:80;return ut(["TinyMCE",e.style.width,e.style.height,o],e.themeId,r=>{let i={boxSizing:"content-box",backgroundColor:r.backgroundColor3,display:"flex",flexDirection:"row",position:"absolute",height:r.toolbarHeight,zIndex:2,top:0,padding:r.toolbarPadding};return{disabledOverlay:{zIndex:10,position:"absolute",backgroundColor:r.backgroundColor,opacity:r.appearance==="light"?.7:.9,height:"100%",display:"flex",flexDirection:"column",alignItems:"center",padding:20,paddingTop:50,textAlign:"center",width:"100%"},rootStyle:{position:"relative",width:e.style.width,height:e.style.height},leftExtraToolbarContainer:{...i,width:o,left:0},rightExtraToolbarContainer:{...i,alignItems:"center",justifyContent:"flex-end",width:70,right:0,paddingRight:r.mainPadding},extraToolbarButton:{display:"flex",border:"none",background:"none"},extraToolbarButtonIcon:{fontSize:r.toolbarIconSize,color:r.color3}}})}Re();w();var Le=oe(re());pt();un();Re();ln();je();var St=ke.create("useContextMenu"),hn=ye().Menu,Ve=ye().MenuItem,yn=new vt(de.instance()),At={current:null};function Nt(e,o,r,i,a,n){let d=(0,Le.useContext)(Tt);(0,Le.useEffect)(()=>{if(!e)return()=>{};let T=ye().windowById(d);if(!T)return()=>{};let E=yt(r),K=async p=>{let R="",I="",H=null,U=O=>{let J=at.pathToId(O);return rt(J)?J:""};return p.nodeName==="IMG"?(R="image",I=U(p.src)):p.nodeName==="A"?(I=U(p.href),R=I?"resource":"link",H=p.getAttribute("href")||""):R="text",At.current={itemType:R,resourceId:I,filename:null,mime:null,linkToCopy:H,linkToOpen:H,textToCopy:null,htmlToCopy:e.selection?e.selection.getContent():"",insertContent:O=>{e.insertContent(O)},isReadOnly:!1,fireEditorEvent:O=>{e.fire(O)},htmlToMd:i,mdToHtml:a},ht(E,At.current)},g=p=>n.isEditable(p)?[new Ve({type:"normal",label:P("Edit"),click:()=>{n.editExisting(p)}}),new Ve({type:"separator"})]:[],k=async(p,R,I)=>{let H=new hn,U=[],O=ue=>ue.map(pe=>new Ve(pe));U.push(...g(p)),U.push(...await K(p));let J=bt.instance().contextMenuItems(R,I);U.push(...O(J)),U.push(...O(yn.pluginContextMenuItems(o,"editorContextMenu")));for(let ue of U)H.append(ue);H.popup({window:T})},N=null,W=async(p,R)=>{if(!N)return;let I=N;N=null,p.preventDefault(),await k(I,R.misspelledWord,R.dictionarySuggestions)},M=async p=>{p.buttons===0?N=e.selection.getNode():N=p.target,!p.isTrusted&&(p.preventDefault(),await k(N,null,[]),N=null)};try{T.webContents.prependListener("context-menu",W)}catch(p){St.error("Failed to register context menu",p)}return e.on("contextmenu",M),()=>{e.off("contextmenu",M);try{!T.isDestroyed()&&T?.webContents?.off&&T.webContents.off("context-menu",W)}catch(p){St.error("Error removing context menu listener",p)}}},[e,o,r,i,a,n,d])}Oe();ot();cn();w();Re();function bn(){return[{name:"joplinHighlight",tooltip:P("Highlight"),icon:"highlight-bg-color"},{name:"joplinStrikethrough",tooltip:P("Strikethrough"),icon:"strike-through"},{name:"joplinInsert",tooltip:P("Insert"),icon:"underline",grouped:!0},{name:"joplinSup",tooltip:P("Superscript"),icon:"superscript",grouped:!0},{name:"joplinSub",tooltip:P("Subscript"),icon:"subscript",grouped:!0}]}function Rt(e){let o=bn();for(let r of o)e.ui.registry.addToggleButton(r.name,{tooltip:r.tooltip,icon:r.icon,onAction:async function(){e.execCommand("mceToggleFormat",!1,r.name)},onSetup:function(i){e.formatter.formatChanged(r.name,a=>{i.setActive(a)})}})}fn();pt();w();an();je();var Me=ke.create("shouldPasteResources"),_t=(e,o,r)=>{let i=JSON.stringify({pastedText:e,pastedHtml:o,resourceMds:r},void 0,"	");if(Me.debug("Input data:",i),e)return Me.info("Not pasting resources only because the clipboard contains plain text"),!1;if(o){if(tt(o))Me.info("Not pasting HTML because it only contains one image.");else return Me.info("Not pasting resources because the clipboard contains HTML, which contains more than just one image"),!1;if(!r.length)return Me.info("Not pasting resources because there isn't any"),!1}return Me.info("Pasting resources"),!0};gn();je();w();var Dt=oe(re()),xn=(e,o)=>{(0,Dt.useEffect)(()=>{if(!e)return()=>{};if(!o)return()=>{};let r=e.getWin(),i={postMessage:async(a,n)=>{let d=ct.instance();return await d.pluginById(d.pluginIdByContentScriptId(a)).emitContentScriptMessage(a,n)}};return r.webviewApi=i,()=>{r.webviewApi===i&&(r.webviewApi=void 0)}},[e,o])},Lt=xn;w();var He=oe(re());Re();Oe();var Cn=e=>{let o=(0,He.useCallback)(()=>{if(!e)return;let r=e.getDoc();if(r)for(let i of r.querySelectorAll("a[data-joplin-original-title]"))i.setAttribute("title",i.getAttribute("data-joplin-original-title")??""),i.removeAttribute("data-joplin-original-title")},[e]);return(0,He.useEffect)(()=>{if(!e)return()=>{};let r=n=>{let d=n.target,T=0;for(;d.tagName!=="A"||!("href"in d);)if(d=d.parentElement,T++,!d||T>4)return;d.hasAttribute("data-joplin-original-title")||d.setAttribute("data-joplin-original-title",d.title),d.hasAttribute("data-resource-id")&&!d.title?ae.isMac()?d.title=P("Cmd-click to open"):d.title=P("Ctrl-click to open"):ae.isMac()?d.title=P("Cmd-click to open: %s",d.title||d.href):d.title=P("Ctrl-click to open: %s",d.title||d.href);let E=()=>{o(),d.removeEventListener("mouseleave",E)};d.addEventListener("mouseleave",E)},i=()=>{e.getDoc().removeEventListener("mouseover",r)},a=()=>{i(),e.getDoc().addEventListener("mouseover",r)};return a(),e.on("SetContent",a),e.on("keyup",o),e.on("click",o),()=>{o(),e.off("SetContent",a),e.off("keyup",o),e.off("click",o),i()}},[e,o]),{resetModifiedTitles:o}},Ht=Cn;mt();w();dn();var Ie=oe(re()),En=e=>(0,Ie.useMemo)(()=>e.map(o=>{let r;typeof o=="string"?r=o:r=o.value;let i=st.instance().queryTermToRegex(r,{anchorToWordBoundary:r.length<=2});return i?new RegExp(i,"ig"):null}).filter(o=>!!o),[e]),ze="jop-search-highlight",kn=(e,o)=>{(0,Ie.useEffect)(()=>{if(!e)return()=>{};let r=Te(o),i=e.dom.create("style",{},`
			/* Avoid showing highlights when the user has the find dialog open and
			   there are TinyMCE-provided search results */
			body:not(:has(span.mce-match-marker)) {
				::highlight(${ze}) {
					background-color: ${r.searchMarkerBackgroundColor};
					color: ${r.searchMarkerColor};
				}
			}
		`);return e.getDoc().head.appendChild(i),()=>{i.remove()}},[e,o])},vn=(e,o)=>(0,Ie.useMemo)(()=>{if(!e)return{canHighlight:!1};let r=e.getWin(),i=new Map,a,n=g=>{i.delete(g);let k=(M,p)=>{if(p>M.textContent.length)return null;if(M.nodeName==="#text")return{node:M,offset:p};let R=0;for(let I of M.childNodes){if(I.nodeName==="#comment")continue;let H=k(I,p-R);if(R+=I.textContent.length,H)return H}return null},N=(M,p,R)=>{let I=new r.Range,H=k(M,p),U=k(M,R);return I.setStart(H?.node??M,H?.offset??0),I.setEnd(U?.node??M,U?.offset??M.textContent.length),I};if(g.nodeName==="#text"||g.nodeName==="P"){let M=[];for(let p of o){let R=g.textContent.matchAll(p);for(let I of R){let H=I.index??0,U=(I.index??0)+I[0].length;H!==U&&M.push(N(g,H,U))}}M.length>0&&i.set(g,M)}else for(let M of g.childNodes)n(M)},d=g=>g.parentElement?.closest("p"),T=g=>{a?.clear(),n(d(g)??g),a=new r.Highlight(...[...i.values()].flat()),r.CSS.highlights.set(ze,a)};return{onNodeChanged:T,onNodeRemoved:(g,k)=>{let N=W=>{i.delete(W);for(let M of W.childNodes)N(M)};N(g),T(d(k)??k)},clearHighlights:()=>{a?.clear(),r.CSS.highlights.delete(ze),i.clear()},canHighlight:o.length>0}},[e,o]),Tn=(e,o,r)=>{let i=En(o);kn(e,r);let a=vn(e,i);(0,Ie.useEffect)(()=>{if(!e||!a.canHighlight)return()=>{};let n=e.getBody(),d=({element:g})=>{a.onNodeChanged(g)},T=g=>{let k=e.selection.getNode();k&&a.onNodeChanged(k)},E=()=>{a.onNodeChanged(n)};e.on("NodeChange",d),e.on("SetContent",E),e.on("keyup",T);let K=new MutationObserver(g=>{for(let k of g){for(let N of k.removedNodes)a.onNodeRemoved(N,k.target);for(let N of k.addedNodes)a.onNodeChanged(N)}});return K.observe(n,{subtree:!0,childList:!0}),E(),()=>{K.disconnect(),a.clearHighlights(),e.off("NodeChange",d),e.off("keyup",T),e.off("SetContent",E)}},[e,a])},Pt=Tn;mn();rn();w();var Bt=oe(re()),wn=(e,o)=>{(0,Bt.useEffect)(()=>{if(!e||!o)return()=>{};let r=()=>!e.selection.getNode().closest("li, table")&&!e.readonly,i=E=>{let K=e.selection.getRng(),g=K.startOffset,k=K.cloneRange();for(;g>=0;){g--;let N=k.cloneRange();k.setStart(k.startContainer,Math.max(g,0));let W=k.toString();if(!W.match(/^\s*$/)||W.length>E){k=N;break}}return k},a=8,n="";for(let E=0;E<a;E++)n+="&nbsp;";let d=!1,T=E=>{if(!E.isDefaultPrevented()&&E.key==="Tab"&&r()&&!d){if(!E.shiftKey)e.execCommand("mceInsertContent",!1,n),E.preventDefault();else if(e.selection.getRng().collapsed){let g=i(a);g.toString().match(/^\s+$/)&&(e.selection.setRng(g),e.execCommand("Delete",!1),E.preventDefault())}}else E.key==="Escape"&&!E.shiftKey&&!E.altKey&&!E.metaKey&&!E.ctrlKey?d=!0:E.key!=="Shift"&&(d=!1)};return e.on("keydown",T),()=>{e.off("keydown",T)}},[e,o])},Ot=wn;w();var jt=oe(re()),Mn=e=>{(0,jt.useEffect)(()=>{if(!e)return()=>{};let o=(i,a)=>{if(!a.contains(i))return!1;for(;i&&i.parentNode!==a&&i.parentNode?.firstChild===i;)i=i.parentNode;return!!i&&i.parentNode?.firstChild===i},r=i=>{if(!i.isDefaultPrevented()&&i.key==="ArrowUp"){let a=e.selection.getRng();a.startOffset===0&&a.collapsed&&o(a.startContainer,e.dom.getRoot())&&(i.preventDefault(),de.instance().execute("focusElement","noteTitle"))}};return e.on("keydown",r),()=>{e.off("keydown",r)}},[e])},Kt=Mn;w();var Gt=oe(re());Re();w();Ke();mt();var Pe=$t(),In=()=>{let e=!0;return{onKeyDown:i=>{i.key==="Tab"&&(ve.value("editor.tabMovesFocus")?(Pe.utils.removeListeners(i.currentTarget),e=!1):(i.preventDefault(),requestAnimationFrame(()=>{_e("openEditDialog::dialogTextArea_keyDown",i.target)})))},onKeyUp:i=>{i.key==="Tab"&&!e&&(Pe.utils.addListeners(i.currentTarget),e=!0)}}},Sn=e=>{let o=[];for(let r of e){let{onKeyDown:i,onKeyUp:a}=In();r.addEventListener("keydown",i),r.addEventListener("keyup",a),Pe.set(r,!0),o.push(()=>{Pe.set(r,!1),r.removeEventListener("keyup",a),r.removeEventListener("keydown",i)})}return{remove:()=>{for(let r of o)r()}}},Wt=Sn;ot();sn();Ke();function An(e){let o=e.getElementsByClassName("joplin-source");if(!o.length)throw new Error("No source for node");let r=o[0];return{openCharacters:r.getAttribute("data-joplin-source-open"),closeCharacters:r.getAttribute("data-joplin-source-close"),content:r.textContent,node:r,language:r.getAttribute("data-joplin-language")||""}}function Ut(e="",o="",r=null){let i="```";if(e==="katex")r&&r.openCharacters==="$"?i="$":i="$$";else if(e==="frontmatter")return{openCharacters:`---
`,closeCharacters:`
---
`,content:o,node:null,language:e};return{openCharacters:i==="$"?"$":`
${i}${e==="katex"?"":e}
`,closeCharacters:i==="$"?"$":`
${i}
`,content:o,node:null,language:e}}function Nn(e){let o=document.createElement("div");o.innerHTML=e;let r=o.getElementsByClassName("joplin-editable");if(!r.length)throw new Error(`Invalid joplin-editable: ${e}`);return r[0].innerHTML}function Rn(e,o,r,i){let a=i?An(i):Ut(),n=null;e.windowManager.open({title:P("Edit"),size:"large",initialData:{codeTextArea:a.content,languageInput:a.language},onSubmit:async d=>{let T=Ut(d.getData().languageInput,d.getData().codeTextArea,a),E=`${T.openCharacters}${T.content}${T.closeCharacters}`,K=await o.current(se.MARKUP_LANGUAGE_MARKDOWN,E,{bodyOnly:!0,globalSettings:nt(ve)});i?i.innerHTML=Nn(K.html):e.insertContent(K.html),d.close(),e.fire("joplinChange"),r(e)},onClose:()=>{n?.remove()},body:{type:"panel",items:[{type:"input",name:"languageInput",label:"Language",enabled:a.language!=="katex"},{type:"textarea",name:"codeTextArea"}]},buttons:[{type:"submit",text:"OK"}]}),window.requestAnimationFrame(()=>{let T=e.getContainer().ownerDocument.querySelectorAll(".tox-textarea");n=Wt([...T])})}var Ft=e=>(e.nodeName.startsWith("#")&&(e=e.parentElement),e?.closest(".joplin-editable")),_n=({editor:e,markupToHtml:o,dispatchDidUpdate:r})=>(0,Gt.useMemo)(()=>{let i=a=>{Rn(e,o,r,a)};return{isEditable:a=>!!Ft(a),editExisting:a=>{let n=Ft(a);n&&i(n)},editNew:()=>{i(null)}}},[e,o,r]),Vt=_n;w();var zt=oe(re());var Dn=(e,o)=>{(0,zt.useEffect)(()=>{if(!e)return()=>{};let r=a=>{o.editExisting(a.target)},i=a=>{let n=a.shiftKey||a.altKey||a.ctrlKey||a.metaKey;if(a.code==="Enter"&&!a.isComposing&&!n){let d=e.selection.getNode();o.isEditable(d)&&(o.editExisting(d),a.preventDefault())}};return e.on("keydown",i),e.on("DblClick",r),()=>{e.off("keydown",i),e.off("DblClick",r)}},[e,o])},Jt=Dn;Ke();w();var Yt=oe(re()),Ln=({enabled:e,enableMath:o})=>{let r=a=>e?[{start:"==",end:"==",format:"joplinHighlight"},o&&{start:"$",end:"$",cmd:"joplinMath"},{start:"`",end:"`",format:"code"},{start:"*",end:"*",format:"italic"},{start:"**",end:"**",format:"bold"},{start:"#",format:"h1"},{start:"##",format:"h2"},{start:"###",format:"h3"},{start:"####",format:"h4"},{start:"#####",format:"h5"},{start:"######",format:"h6"},{start:"1.",cmd:"InsertOrderedList"},{start:"*",cmd:"InsertUnorderedList"},{start:"-",cmd:"InsertUnorderedList"},["---","***","___"].includes(a.text)&&{start:a.text,replacement:"<hr/>"}].filter(n=>!!n):[],i=(0,Yt.useRef)(r);return i.current=r,i},Qt=Ln;nn();w();var Ce=oe(re()),Hn=({initialCursorLocation:e,editor:o,onCursorUpdate:r})=>{let i=(0,Ce.useRef)(e);i.current=e;let a=(0,Ce.useRef)(!1),n=(0,Ce.useCallback)(()=>{o&&(i.current&&o.selection.moveToBookmark(i.current),a.current=!0)},[o]);return(0,Ce.useEffect)(()=>{if(!o)return()=>{};let d=()=>{if(!a.current)return;r({richText:o.selection.getBookmark(2,!0)})};return o.on("SelectionChange",d),()=>{o.off("SelectionChange",d)}},[o,r,n]),{onRestoreCursorPosition:n}},Xt=Hn;var Pn=on(),Bn=en(),ge=ke.create("TinyMCE");function On(e){return e===""?"<p></p>":e}var Ye=new se;function tn(e,o,r=null){return Ye||(Ye=new se),Ye.stripMarkup(e,o,r)}var Be=null,jn=1,Kn=(e,o)=>{let[r,i]=(0,x.useState)(null),a=gt(r),[n,d]=(0,x.useState)(null),[T,E]=(0,x.useState)(!1),[K,g]=(0,x.useState)(!1),[k,N]=(0,x.useState)(!1),W=(0,x.useRef)(null);W.current=e.onMessage;let M=(0,x.useRef)(null);M.current=e.onDrop;let p=(0,x.useRef)(null);p.current=e.markupToHtml;let R=(0,x.useRef)({content:null,resourceInfos:null,contentKey:null}),I=(0,x.useRef)(null);I.current=n;let H=Ge(e),{scrollToPercent:U}=qe({editor:n,onScroll:e.onScroll}),O=(0,x.useCallback)(t=>{Be&&ae.clearTimeout(Be),Be=ae.setTimeout(()=>{Be=null,t&&t.getDoc()&&t.getDoc().dispatchEvent(new Event("joplin-noteDidUpdate"))},10)},[]),J=Vt({editor:n,markupToHtml:p,dispatchDidUpdate:O}),ue=(0,x.useRef)(J);ue.current=J,Jt(n,J),It(o),Nt(n,e.plugins,e.dispatch,e.htmlToMarkdown,e.markupToHtml,J),Ot(n,!e.tabMovesFocus),Kt(n);let pe=(0,x.useCallback)(async(t=null,c=null)=>{let v=await xt("",t,c);if(!v)return;let C=await e.markupToHtml(se.MARKUP_LANGUAGE_MARKDOWN,v,xe({bodyOnly:!0}));n.insertContent(C.html)},[e.markupToHtml,n]),l=(0,x.useRef)(null);l.current=pe;let y=(0,x.useCallback)(t=>{let c=t.target?t.target.nodeName:"";if(c==="INPUT"&&t.target.getAttribute("type")==="checkbox"&&(n.fire("joplinChange"),O(n)),c==="A"&&(t.ctrlKey||t.metaKey)){let v=t.target.getAttribute("href");if(v.indexOf("#")===0){let C=v.substr(1),q=n.getDoc().getElementById(C);q?q.scrollIntoView():ge.warn("could not find anchor with ID ",C)}else e.onMessage({channel:v})}},[n,e.onMessage,O]);(0,x.useImperativeHandle)(o,()=>({content:async()=>I.current?ee.current(e.contentMarkupLanguage,I.current.getContent(),e.contentOriginalCss):"",blurEditor:()=>{n&&ft("TinyMCE::reload",n.getBody())},resetScroll:()=>{n&&n.getWin().scrollTo(0,0)},scrollTo:t=>{if(n)if(t.type===1){let c=n.getDoc().getElementById(t.value);if(!c){console.warn("Cannot find hash",t);return}c.scrollIntoView()}else if(t.type===2)U(t.value);else throw new Error(`Unsupported scroll options: ${t.type}`)},supportsCommand:t=>!!we[t],execCommand:async t=>{if(!n)return!1;ge.debug("execCommand",t);let c=!0;if(t.name==="insertText"){let C=await p.current(se.MARKUP_LANGUAGE_MARKDOWN,t.value,xe({bodyOnly:!0}));n.insertContent(C.html)}else if(t.name==="editor.focus")_e("TinyMCE::editor.focus",n),t.value?.moveCursorToStart&&(n.selection.placeCaretAt(0,0),n.selection.setCursorLocation(n.dom.root,0));else if(t.name==="editor.execCommand")"ui"in t.value||(t.value.ui=!1),"value"in t.value||(t.value.value=null),"args"in t.value||(t.value.args={}),n.execCommand(t.value.name,t.value.ui,t.value.value,t.value.args);else if(t.name==="dropItems")if(t.value.type==="notes"){let C=await p.current(se.MARKUP_LANGUAGE_MARKDOWN,t.value.markdownTags.join(`
`),xe({bodyOnly:!0}));n.insertContent(C.html)}else t.value.type==="files"?l.current(t.value.paths,{createFileURL:!!t.value.createFileURL}):ge.warn("unsupported drop item: ",t);else if(t.name==="editor.scrollToText"){let C=t.value,q=(ne,me,f)=>{let Z=ne.querySelectorAll(f);for(let A of Z)if(A.textContent?.trim()===me)return A;return null},X=n.getDoc(),ie=q(X,C.text,C.element);ie?ie.scrollIntoView({behavior:"smooth",block:"start"}):ge.warn("editor.scrollToText: Could not find text to scroll to :",C)}else c=!1;if(c)return!0;let v={selectedText:()=>tn(se.MARKUP_LANGUAGE_HTML,n.selection.getContent()),selectedHtml:()=>n.selection.getContent(),replaceSelection:C=>{n.selection.setContent(C),n.fire("joplinChange"),O(n),window.requestAnimationFrame(()=>n.undoManager.add())},pasteAsText:()=>n.fire("pasteAsText"),"editor.undo":()=>{n.undoManager.undo()},"editor.redo":()=>{n.undoManager.redo()}};if(v[t.name])return v[t.name](t.value);if(!we[t.name])return ge.warn("unsupported Joplin command: ",t),!1;if(we[t.name]!==!0){if(we[t.name]!==!1){let C={...we[t.name]};"ui"in C||(C.ui=!1),"value"in C||(C.value=null),n.execCommand(C.name,C.ui,C.value)}}return!0}}),[n,e.contentMarkupLanguage,e.contentOriginalCss]),(0,x.useEffect)(()=>{if(!a)return()=>{};let t=!1;async function c(){let v=[{src:`${ye().vendorDir()}/lib/tinymce/tinymce.min.js`,id:"tinyMceScript",loaded:!1},{src:"gui/NoteEditor/NoteBody/TinyMCE/plugins/lists.js",id:"tinyMceListsPluginScript",loaded:!1}];for(let C of v){if(a.getElementById(C.id)){C.loaded=!0;continue}if(console.info("Loading script",C.src),await Fe(C,a),t)return;C.loaded=!0}E(!0)}return c(),()=>{t=!0}},[a]),Lt(n,a?.defaultView);let{resetModifiedTitles:b}=Ht(n);(0,x.useEffect)(()=>{if(!a)return()=>{};let t=Te(e.themeId),c=e.whiteBackgroundNoteRendering?$e.backgroundColor:t.backgroundColor,v=a.createElement("style");return v.setAttribute("id","tinyMceStyle"),a.head.appendChild(v),v.appendChild(a.createTextNode(`
			.joplin-tinymce .tox-editor-header.tox-editor-header {
				margin-left: ${H.leftExtraToolbarContainer.width+H.leftExtraToolbarContainer.padding*2}px;
				margin-right: ${H.rightExtraToolbarContainer.width+H.rightExtraToolbarContainer.padding*2}px;
				padding: 0;
				box-shadow: none;
			}
			
			.tox .tox-toolbar,
			.tox .tox-toolbar__overflow,
			.tox .tox-toolbar__primary,
			.tox-editor-header .tox-toolbar__primary,
			.tox .tox-toolbar-overlord,
			.tox.tox-tinymce-aux .tox-toolbar__overflow,
			.tox .tox-statusbar,
			.tox .tox-dialog__header,
			.tox .tox-dialog,
			.tox textarea,
			.tox input,
			.tox .tox-menu,
			.tox .tox-dialog__footer {
				background-color: ${t.backgroundColor} !important;
			}

			.tox .tox-dialog__body-content,
			.tox .tox-collection__item,
			.tox .tox-insert-table-picker__label {
				color: ${t.color};
			}

			.tox .tox-dialog__body-nav-item {
				color: ${t.color};
			}

			.tox .tox-dialog__body-nav-item[aria-selected=true] {
				color: ${t.color3};
				border-color: ${t.color3};
				background-color: ${t.backgroundColor3};
			}

			.tox .tox-checkbox__icons .tox-checkbox-icon__unchecked svg {
				fill: ${t.color};
			}

			.tox .tox-collection--list .tox-collection__item--active {
				color: ${t.backgroundColor};
			}

			.tox .tox-collection__item--state-disabled {
				opacity: 0.7;
			}

			.tox .tox-menu {
				/* Ensures that popover menus (the color swatch menu) has a visible border
				   even in dark mode. */
				border: 1px solid rgba(140, 140, 140, 0.3);
			}

			/*
			When creating dialogs, TinyMCE doesn't seem to offer a way to style the components or to assign classes to them.
			We want the code dialog box text area to be monospace, and since we can't target this precisely, we apply the style
			to all textareas of all dialogs. As I think only the code dialog displays a textarea that should be fine.
			*/
			
			.tox .tox-dialog textarea {
				font-family: Menlo, Monaco, Consolas, "Courier New", monospace !important;
			}

			.tox .tox-dialog-wrap__backdrop {
				background-color: ${t.backgroundColor} !important;
				opacity:0.7
			}
			
			.tox .tox-editor-header {
				border: none;
			}

			.tox .tox-tbtn,
			.tox .tox-tbtn svg,
			.tox .tox-menu button > svg,
			.tox .tox-split-button,
			.tox .tox-dialog__header,
			.tox .tox-button--icon .tox-icon svg,
			.tox .tox-button.tox-button--icon .tox-icon svg,
			.tox textarea,
			.tox input,
			.tox .tox-label,
			.tox .tox-toolbar-label {
				color: ${t.color3} !important;
				fill: ${t.color3} !important;
				background: transparent;
			}

			.tox .tox-statusbar a,
			.tox .tox-statusbar__path-item,
			.tox .tox-statusbar__wordcount,
			.tox .tox-statusbar__path-divider {
				color: ${t.color};
				fill: ${t.color};
				opacity: 0.7;
			}

			.tox .tox-tbtn--enabled,
			.tox .tox-tbtn--enabled:hover,
			.tox .tox-menu button:hover,
			.tox .tox-split-button {
				background-color: ${t.selectedColor};
			}

			.tox .tox-button--naked:hover:not(:disabled) {
				background-color: ${t.backgroundColor} !important;
			}
			
			.tox .tox-tbtn:focus,
			.tox .tox-split-button:focus {
				background-color: ${t.backgroundColor3}
			}

			.tox .tox-tbtn:focus-visible,
			.tox .tox-split-button:focus-visible {
				background-color: ${t.backgroundColorHover3}
			}
			
			.tox .tox-tbtn:hover,
			.tox .tox-menu button:hover > svg {
				color: ${t.colorHover3} !important;
				fill: ${t.colorHover3} !important;
				background-color: ${t.backgroundColorHover3}
			}			
			

			.tox .tox-tbtn {
				height: ${t.toolbarHeight}px;
				min-height: ${t.toolbarHeight}px;
				margin: 0;
			}


			.tox .tox-tbtn[aria-haspopup=true] {
				width: ${t.toolbarHeight+15}px;
				min-width: ${t.toolbarHeight+15}px;
			}

			.tox .tox-tbtn > span,
			.tox .tox-tbtn:active > span,
			.tox .tox-tbtn:hover > span {
				transform: scale(0.8);
			}

			.tox .tox-toolbar__primary,
			.tox .tox-toolbar__overflow {
				background: none;
				background-color: ${t.backgroundColor3} !important;
			}

			.tox .tox-split-button:hover {
				box-shadow: none;
			}
			
			/* Decrease the spacing between groups */
			.tox .tox-toolbar__group {
				padding-left: 7px;
				padding-right: 7px;
			}

			.tox-tinymce,
			.tox .tox-toolbar__group,
			.tox.tox-tinymce-aux .tox-toolbar__overflow,
			.tox .tox-dialog__footer {
				border: none !important;
			}

			.tox-tinymce {
				border-top: none !important;
			}

			/* Override the TinyMCE font styles with more specific CSS selectors.
			   Without this, the built-in FontAwesome styles are not applied because
			   they are overridden by TinyMCE. */
			.plugin-icon.fa, .plugin-icon.far, .plugin-icon.fas {
				font-family: "Font Awesome 5 Free";
				font-size: ${t.toolbarHeight-t.toolbarPadding}px;
			}
			
			.plugin-icon.fa, .plugin-icon.fas {
				font-weight: 900;
			}

			.plugin-icon.fab, .plugin-icon.far {
				font-weight: 400;
			}


			.joplin-tinymce .tox-toolbar__group {
				background-color: ${t.backgroundColor3};
				padding-top: ${t.toolbarPadding}px;
				padding-bottom: ${t.toolbarPadding}px;
			}

			.joplin-tinymce .tox .tox-edit-area__iframe {
				background-color: ${c} !important;
			}

			.joplin-tinymce .tox .tox-toolbar__primary {
				/* This component sets an empty svg with a white background as the background
				 * which needs to be cleared to prevent it from flashing white in dark themes */
				background: none;
				background-color: ${t.backgroundColor3} !important;
			}

			.tox .tox-tbtn,
			.tox .tox-tbtn button,
			.tox .tox-split-button,
			.tox .tox-split-button button {
				margin: 0 !important;
			}
		`)),()=>{a.head.removeChild(v)}},[K,a,e.themeId,$e,e.whiteBackgroundNoteRendering,e.watchedNoteFiles]),(0,x.useEffect)(()=>{n&&n.mode.set(e.disabled?"readonly":"design")},[n,e.disabled]);let u=Qt({enabled:e.enableTextPatterns,enableMath:e.mathEnabled});(0,x.useEffect)(()=>{if(!T||!r)return;(async()=>{let c=Xe(e.locale,!0,Bn),v=[],C=lt.viewInfosByType(e.plugins,"toolbarButton");for(let f of C){let Z=f.view;Z.location==="editorToolbar"&&v.push(Z.commandName)}let X=["bold","italic","joplinHighlight","joplinStrikethrough","|","joplinInsert","joplinSup","joplinSub","forecolor","|","link","joplinLinkToNote","joplinInlineCode","joplinCodeBlock","joplinAttach","|","bullist","numlist","joplinChecklist","|","h1","h2","h3","|","hr","|","blockquote","|","tableWithHeader","|",`joplinInsertDateTime${v.length?` | ${v.join(" ")}`:""}`],ie=a.defaultView,ne=["en_US","en_GB"].includes(c);ne||await Fe({id:`tinyMceLang_${c}`,src:`${ye().vendorDir()}/lib/tinymce/langs/${c}.js`},a);let me=await ie.tinymce.init({selector:`#${r.id}`,promotion:!1,width:"100%",body_class:"jop-tinymce",height:"100%",resize:!1,highlight_on_focus:!1,icons:"Joplin",icons_url:"gui/NoteEditor/NoteBody/TinyMCE/icons.js",plugins:"link joplinLists searchreplace codesample table",noneditable_class:"joplin-editable",iframe_aria_text:P("Rich Text editor. Press Escape then Tab to escape focus."),valid_elements:"#p,#h1[*],#h2[*],#h3[*],#h4[*],#h5[*],#h6[*],*[*]",menubar:!1,relative_urls:!1,branding:!1,statusbar:!1,link_target_list:!1,table_header_type:"sectionCells",language:ne?void 0:c,toolbar:X.join(" "),localization_function:P,content_security_policy:ve.value("featureFlag.richText.useStrictContentSecurityPolicy")?["default-src 'self'","img-src 'self' blob: data: *","media-src 'self' blob: data: *","child-src https://*.youtube.com https://*.youtube-nocookie.com","object-src 'none'","form-action 'none'","style-src 'self' 'unsafe-inline' * data:"].join(" ; "):void 0,contextmenu:!1,browser_spellcheck:!0,formats:{joplinHighlight:{inline:"mark",remove:"all"},joplinStrikethrough:{inline:"s",remove:"all"},joplinInsert:{inline:"ins",remove:"all"},joplinSub:{inline:"sub",remove:"all"},joplinSup:{inline:"sup",remove:"all"},code:{inline:"code",remove:"all",attributes:{spellcheck:"false"}},forecolor:{inline:"span",styles:{color:"%value"},remove_similar:!0}},text_patterns:[],text_patterns_lookup:f=>u.current(f),setup:f=>{f.addCommand("joplinMath",async()=>{let G=`$${f.selection.getContent()}$`,s=f.selection.getBookmark(),h=await p.current(1,G,{bodyOnly:!0}),$=f.selection.getBookmark();f.selection.moveToBookmark(s),f.selection.setContent(h.html),f.selection.moveToBookmark($),f.fire("joplinChange"),O(f),f.undoManager.add()}),f.addCommand("joplinAttach",()=>{l.current()}),f.ui.registry.addButton("joplinAttach",{tooltip:P("Attach file"),icon:"paperclip",onAction:async function(){f.execCommand("joplinAttach")}}),f.ui.registry.addButton("joplinLinkToNote",{tooltip:P("Link to note"),icon:"export",onAction:async function(){de.instance().execute("linkToNote")}}),Rt(f),f.ui.registry.addButton("joplinCodeBlock",{tooltip:P("Code Block"),icon:"code-sample",onAction:async function(){ue.current.editNew()}}),f.ui.registry.addToggleButton("joplinInlineCode",{tooltip:P("Inline Code"),icon:"sourcecode",onAction:function(){f.execCommand("mceToggleFormat",!1,"code",{class:"inline-code"})},onSetup:function(A){A.setActive(f.formatter.match("code"));let G=f.formatter.formatChanged("code",s=>A.setActive(s));return function(){G?.unbind()}}}),f.ui.registry.addMenuButton("tableWithHeader",{icon:"table",tooltip:"Table",fetch:A=>{A([{type:"fancymenuitem",fancytype:"inserttable",onAction:G=>{f.execCommand("mceInsertTable",!1,{rows:G.numRows,columns:G.numColumns,options:{headerRows:1}})}}])}}),f.ui.registry.addButton("joplinInsertDateTime",{tooltip:P("Insert time"),icon:"insert-time",onAction:function(){de.instance().execute("insertDateTime")}});for(let A of v){let s=de.instance().iconName(A).replace(/[^a-z0-9 -]/g,"");f.ui.registry.addIcon(A,`<i class="plugin-icon ${s}"></i>`),f.ui.registry.addButton(A,{tooltip:de.instance().label(A),icon:A,onAction:function(){de.instance().execute(A)}})}f.addShortcut("Meta+Shift+7","",()=>f.execCommand("InsertOrderedList")),f.addShortcut("Meta+Shift+8","",()=>f.execCommand("InsertUnorderedList")),f.addShortcut("Meta+Shift+9","",()=>f.execCommand("InsertJoplinChecklist")),f.on("drop",A=>{M.current(A)&&A.preventDefault()}),f.on("ObjectResized",A=>{A.target.nodeName==="IMG"&&(f.fire("joplinChange"),O(f))}),f.on("init",()=>{g(!0)});let Z=()=>{let A=f.dom.doc.querySelectorAll("code.inline-code");for(let G of A)G.setAttribute("spellcheck","false")};f.on("SetContent",()=>{Z()})}});d(me[0])})()},[T,r]);let m=(t,c,v)=>{let C=Te(t),q=null;function X(){return q||(q=c.getDoc().getElementsByTagName("head")[0],q)}let ie=s=>s.pathIsAbsolute?Ze(s.path):s.path,ne=[`${ye().vendorDir()}/lib/@fortawesome/fontawesome-free/css/all.min.css`,`gui/note-viewer/pluginAssets/highlight.js/${C.codeThemeCss}`].concat(v.filter(s=>s.mime==="text/css").map(ie)),me=[].concat(v.filter(s=>s.mime==="application/javascript").map(ie)),f=s=>`jop-tiny-mce-${Pn(escape(s))}`,Z=Array.from(X().getElementsByClassName("jop-tinymce-css")).concat(Array.from(X().getElementsByClassName("jop-tinymce-js"))),A=[];for(let s of Z)A.push(s.getAttribute("id"));let G=[];for(let s of ne){let h=f(s);if(G.push(h),A.includes(h))continue;let $=c.dom.create("link",{id:h,rel:"stylesheet",type:"text/css",href:s,class:"jop-tinymce-css"});X().appendChild($)}for(let s of me){let h=f(s);if(G.push(h),A.includes(h))continue;let $=c.dom.create("script",{id:f(s),type:"text/javascript",class:"jop-tinymce-js",src:s});X().appendChild($)}for(let s of A)if(!G.includes(s)){let h=Z.find($=>$.getAttribute("id")===s);h&&X().removeChild(h)}};function F(t,c){if(t&&!c||!t&&c)return!1;if(!t&&!c)return!0;let v=Object.keys(t),C=Object.keys(c);if(v.length!==C.length)return!1;for(let q of v)if(t[q]!==c[q])return!1;return!0}let{onRestoreCursorPosition:_}=Xt({initialCursorLocation:e.initialCursorLocation.richText,onCursorUpdate:e.onCursorMotion,editor:n}),L=(0,x.useRef)(Date.now()),B=(0,x.useRef)(e.noteId);(0,x.useEffect)(()=>{if(!n)return()=>{};if(Ue(e.resourceInfos)!=="ready")return n.setContent(""),()=>{};let t=!1;return(async()=>{let v=F(R.current.resourceInfos,e.resourceInfos),C=B.current!==e.noteId,q=R.current.content!==e.content;if(C&&(L.current=Date.now()),C||q||!v){let ne=await e.markupToHtml(e.contentMarkupLanguage,e.content,xe({resourceInfos:e.resourceInfos,allowedFilePrefixes:[e.resourceDirectory],bodyOnly:!0}));if(t)return;let f=n.selection.getBookmark(2),Z="joplin-onenote-content-style";if(!!!n.getDoc().getElementById(Z)&&new DOMParser().parseFromString(ne.html,"text/html").querySelector(".ink-text, .ink-space, .container-outline")){let s=n.getDoc().createElement("style");s.id=Z,s.textContent=".ink-text, .ink-space { display: inline-block; position: relative; vertical-align: bottom; } .container-outline p:has(> .ink-text, > .ink-space) { font-family: Calibri, sans-serif; font-size: 6pt; font-weight: normal; }",n.getDoc().head.appendChild(s)}let G=[`<style>${ne.cssStrings?.join(`
`)}</style>`,On(ne.html)].join(`
`);n.setContent(G),B.current=e.noteId,R.current.contentKey!==e.contentKey?(n.undoManager.reset(),_()):n.selection.bookmarkManager.moveToBookmark(f),R.current={content:e.content,resourceInfos:e.resourceInfos,contentKey:e.contentKey},W.current({channel:"noteRenderComplete"})}let X={contentMaxWidthTarget:".mce-content-body",contentWrapperSelector:".mce-content-body",themeId:e.contentMarkupLanguage===2?1:null,whiteBackgroundNoteRendering:e.whiteBackgroundNoteRendering},ie=await e.allAssets(e.contentMarkupLanguage,X);await m(e.themeId,n,ie),O(n)})(),()=>{t=!0}},[n,e.noteId,e.themeId,e.markupToHtml,e.allAssets,e.content,e.resourceInfos,e.contentKey,e.contentMarkupLanguage,e.whiteBackgroundNoteRendering]),(0,x.useEffect)(()=>n?(n.getDoc().addEventListener("click",y),()=>{n.getDoc().removeEventListener("click",y)}):()=>{},[n,y]),Pt(n,e.searchMarkers.keywords,e.themeId),(0,x.useEffect)(()=>{if(!n)return()=>{};function t(){N(!0)}function c(){N(!1)}function v(){N(!1)}return document.addEventListener("dragstart",t),document.addEventListener("drop",c),document.addEventListener("dragend",v),()=>{document.removeEventListener("dragstart",t),document.removeEventListener("drop",c),document.removeEventListener("dragend",v)}},[n]),(0,x.useEffect)(()=>{n&&n.shortcuts.remove("Meta+P")},[n]);let S=(0,x.useRef)(null);S.current=e.onChange;let j=(0,x.useRef)(e.editorNoteReloadTimeRequest);j.current=e.editorNoteReloadTimeRequest;let ee=(0,x.useRef)(null);ee.current=e.htmlToMarkdown;let Y=(0,x.useRef)(null);async function Q(){let t=Y.current;if(!t||(Y.current=null,t.editorNoteReloadTimeRequest!==j.current))return;b();let c=await ee.current(t.contentMarkupLanguage,t.editor.getContent(),t.contentOriginalCss);R.current.content=c,R.current.resourceInfos=await kt(c),t.editorNoteReloadTimeRequest===j.current&&(S.current({changeId:t.changeId,content:c}),O(t.editor))}(0,x.useEffect)(()=>()=>{Q()},[]);let te=(0,x.useRef)(null);(0,x.useEffect)(()=>{if(!n)return()=>{};function t(){let s=jn++;e.onWillChange({changeId:s}),te.current&&ae.clearTimeout(te.current),Y.current={changeId:s,editor:n,contentMarkupLanguage:e.contentMarkupLanguage,contentOriginalCss:e.contentOriginalCss,editorNoteReloadTimeRequest:j.current},te.current=ae.setTimeout(async()=>{te.current=null,Q()},1e3)}function c(s){let h=s.command;if(!h)return;(["mceBlockQuote","ToggleJoplinChecklistItem","Bold","Italic","Underline","Paragraph","mceApplyTextcolor"].includes(h)||h.indexOf("Insert")===0||h.indexOf("Header")===0||h.indexOf("mceToggle")===0||h.indexOf("mceInsert")===0||h.indexOf("mceTable")===0)&&t()}let v=s=>{let h=Array.isArray(s.attrElm)?s.attrElm[0]:s.attrElm;if(h&&(h.nodeName==="A"&&(s.attrName==="title"||s.attrName==="href"||s.attrName==="rel")&&t(),["TABLE","TR","TD","TH"].includes(h.nodeName))){let $=(s.attrName??"").toLowerCase();($==="style"||$==="class"||$==="bgcolor"||$==="bordercolor"||$==="background"||$==="cellpadding"||$==="cellspacing")&&t()}},C=()=>{t()};function q(){t()}function X(s){let h=Date.now()-L.current;["Backspace","Delete","Enter","Tab"].includes(s.key)&&h>200&&t()}async function ie(s){s.preventDefault();let h=s.clipboardData.getData("text/plain"),$=s.clipboardData.getData("text/html")?De.readHTML():"",Ae=await Ct(s);if(_t(h,$,Ae)){if(ge.info(`onPaste: pasting ${Ae.length} resources`),Ae.length){let Ne=await p.current(se.MARKUP_LANGUAGE_MARKDOWN,Ae.join(`
`),xe({bodyOnly:!0}));n.insertContent(Ne.html)}}else if(it.isMarkdownTag(h)||et(h,["https","joplin","file"])){ge.info("onPaste: pasting as a Markdown tag");let Ne=await p.current(se.MARKUP_LANGUAGE_MARKDOWN,h,xe({bodyOnly:!0}));n.insertContent(Ne.html)}else if($){ge.info("onPaste: pasting as HTML");let Ne=await Et($,ee.current,p.current);n.insertContent(Ne)}else ge.info("onPaste: pasting as text"),f(h)}async function ne(s){let h=n.selection.getContent();h&&(We(h),s.preventDefault())}async function me(s){s.preventDefault();let h=n.selection.getContent();h&&(We(h),n.insertContent(""),t())}function f(s=null){let h=s===null?De.readText():s;h&&n.insertContent(dt(h))}let Z=()=>{let s=n.selection.getStart(),h=n.dom.getParent(s,"li");!h||!n.dom.getParent(h,"ul.joplin-checklist")||!h.classList.contains("checked")||(h.textContent??"").replace(/\u200B/g,"").trim()!==""||(h.classList.remove("checked"),t())};async function A(s){(s.metaKey||s.ctrlKey)&&s.shiftKey&&s.code==="KeyV"&&(s.preventDefault(),f(null)),s.key==="Enter"&&!s.metaKey&&!s.ctrlKey&&!s.altKey&&!s.shiftKey&&!s.isComposing&&ae.setTimeout(()=>{!n||!n.getDoc()||Z()},0)}function G(){let s=tn(se.MARKUP_LANGUAGE_MARKDOWN,De.readText());f(s)}return n.on("keyup",X),n.on("keydown",A),n.on("keypress",q),n.on("paste",ie,!0),n.on("pasteAsText",G),n.on("copy",ne),n.on("compositionend",t),n.on("cut",me,!0),n.on("joplinChange",t),n.on("Undo",t),n.on("Redo",t),n.on("FormatApply",t),n.on("FormatRemove",t),n.on("ExecCommand",c),n.on("SetAttrib",v),n.on("TableModified",C),()=>{try{n.off("keyup",X),n.off("keydown",A),n.off("keypress",q),n.off("paste",ie),n.off("pasteAsText",G),n.off("copy",ne),n.off("compositionend",t),n.off("cut",me),n.off("joplinChange",t),n.off("Undo",t),n.off("Redo",t),n.off("FormatApply",t),n.off("FormatRemove",t),n.off("ExecCommand",c),n.off("SetAttrib",v),n.off("TableModified",C)}catch(s){console.warn("Error removing events",s)}}},[e.onWillChange,e.onChange,e.contentMarkupLanguage,e.contentOriginalCss,n]),(0,x.useEffect)(()=>()=>{if(!I.current)return;I.current.getContainer().ownerDocument.defaultView&&I.current.remove()},[]);function be(t,c){return c.type==="separator"?null:fe.createElement(wt,{key:t,themeId:e.themeId,toolbarButtonInfo:c})}let he=["historyBackward","historyForward","toggleExternalEditing"];function Ee(){let t=[];for(let c of e.noteToolbarButtonInfos)he.includes(c.name)&&t.push(be(c.name,c));return fe.createElement("div",{style:H.leftExtraToolbarContainer},t)}function Se(){let t=[];for(let c of e.noteToolbarButtonInfos)he.includes(c.name)||(c.type==="button"&&c.name==="toggleEditors"?t.push(fe.createElement(Mt,{key:c.name,value:"richText",themeId:e.themeId,toolbarButtonInfo:c})):t.push(be(c.name,c)));return fe.createElement("div",{style:H.rightExtraToolbarContainer},t)}function D(){let t=Ue(e.resourceInfos);if(t==="ready"&&!k)return null;let c=Te(e.themeId),v=k?P("Drop notes or files here"):P("Please wait for all attachments to be downloaded and decrypted. You may also switch to %s to edit the note.",P("Code View")),C=k?null:fe.createElement("p",{style:c.textStyleMinor},`Status: ${t}`);return fe.createElement("div",{style:H.disabledOverlay},fe.createElement("p",{style:c.textStyle},v),C)}let le=(0,x.useMemo)(()=>`tinymce-container-${Math.ceil(Math.random()*1e3)}-${Date.now()}`,[]);return fe.createElement("div",{style:H.rootStyle,className:"joplin-tinymce"},D(),Ee(),Se(),fe.createElement("div",{style:{width:"100%",height:"100%"},id:le,ref:i}))},ci=(0,x.forwardRef)(Kn);export{ci as default};
/*! For license information please see chunk-M7JL3WGK.js.LEGAL.txt */
