// Kiểm phần tính của app Vật tư: node test-vattu.js
const assert=require('assert'), vm=require('vm'), h=require('fs').readFileSync(__dirname+'/vattu.html','utf8');
const src=h.slice(h.indexOf('function parseQty'), h.indexOf('// ══ HẾT PHẦN TÍNH')); const M={}; vm.runInNewContext(src+';Object.assign(M,{parseQty,fq,ymd,calc})',{M});
const {parseQty,calc,ymd}=M;
[['2.500',2500],['35,5',35.5],['35.5',35.5],['1.234,5',1234.5],['0.250',0.25],['550',550],['18.478',18478],['',0],['abc',0],['-5',0],['1,2,3',0],['1.2.3',0]].forEach(([a,b])=>assert.strictEqual(parseQty(a),b,a));
const now=new Date(2026,11,28,9).getTime(), D=86400000, need=n=>ymd(now+n*D), x=(o)=>({site:'A',name:'Thép',qty:550,unit:'cây',need:need(2),by:'u',ts:now-D,st:'duyet',...o}), n=(o)=>({site:'A',name:'Thép',qty:300,unit:'cây',by:'u',ts:now,date:need(0),...o});
const ids=L=>[...L].map(r=>r.id).sort().join();
const C=calc({ du:x(), mot:x(), tre:x({need:need(-1)}), homnay:x({need:need(0)}), thua:x({qty:200}), thuaXem:x({qty:200,xem:{sl:300}}), thuaMoi:x({qty:200,xem:{sl:250}}), chot:x({dong:{why:'x'}}), cho:x({st:'cho'}), huy:x({st:'huy',need:need(-9)}), tuchoi:x({st:'tuchoi',need:need(-9)}), im:x({site:'B',ts:now-5*D}), cu:x({site:'C',ts:now-60*D,st:'huy'}) },
 { a:n({dx:'du'}), b:n({dx:'du',qty:250}), c:n({dx:'mot'}), c2:n({dx:'mot',huy:{why:'nhầm'}}), d:n({dx:'thua'}), e:n({dx:'thuaXem'}), f:n({dx:'thuaMoi'}), g:n({dx:'chot'}), la:n({}), laXem:n({xem:{by:'d'}}), laHuy:n({huy:{why:'x'}}), t1:n({dx:'le',qty:0.1}) }, now);
const g=id=>C.D.find(r=>r.id===id);
assert(g('du').du && !g('du').mo); assert.strictEqual(g('mot').got,300); assert.strictEqual(g('mot').con,250); assert(g('mot').mo);
assert.strictEqual(ids(C.tre),'tre'); assert.strictEqual(ids(C.lech),'chot,thua,thuaMoi'); assert.strictEqual(ids(C.la),'la'); assert.strictEqual(ids(C.cho),'cho');
assert.strictEqual([...C.im].map(r=>r.site).join(),'B');
const f=calc({z:x({qty:0.3})},{a:n({dx:'z',qty:0.1}),b:n({dx:'z',qty:0.2})},now).D[0]; assert(f.du && f.got===0.3);
console.log('Vật tư: đạt hết');
