// Pancake page: flip the 3D pancake with a button; grandma's recipe scales with the slider.
(function(){
var b=document.getElementById('flip'),n=document.getElementById('flipn'),c=0;
if(b)b.onclick=function(){if(window.__flipT&&performance.now()-window.__flipT<850)return;window.__flips=(window.__flips||0)+1;window.__flipT=performance.now();c++;
 n.textContent=c===1?'Первый блин не комом!':c<5?'Перевёрнуто: '+c:c<10?'Перевёрнуто: '+c+'. Уже как бабушка.':'Перевёрнуто: '+c+'. Пора открывать своё кафе.'};
var R=[['Молоко',500,'мл'],['Мука',180,'г'],['Яйца',2,'шт.'],['Сахар',1,'ст. л.'],['Соль',0.5,'ч. л.'],['Масло в тесто',2,'ст. л.']];
var s=document.getElementById('bn'),l=document.getElementById('bnl'),t=document.getElementById('bt');
function fmt(v,u){if(u==='шт.')return Math.max(1,Math.round(v))+' '+u;if(u==='мл'||u==='г')return Math.round(v/10)*10+' '+u;var r=Math.round(v*2)/2;return String(r).replace('.',',')+' '+u}
function upd(){var k=+s.value;l.textContent=k+' блинов, примерно на '+Math.max(1,Math.round(k/4))+' '+(Math.round(k/4)===1?'человека':'человек')+':';t.innerHTML=R.map(function(r){return '<span>'+r[0]+'</span><b>'+fmt(r[1]*k/12,r[2])+'</b>'}).join('')}
if(s){s.oninput=upd;upd()}
})();
