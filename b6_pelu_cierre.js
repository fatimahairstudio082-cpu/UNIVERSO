/* b6_pelu_cierre.js — cierre de cada clase de Peluquería (window.EU_PELU_CIERRE). Fátima, 30-11-2026: «la pizarra con su
   explicación bien detallada, que se vea en el PDF, en el EPUB y en el curso, no un botón: que se vea la pizarra con su
   función, con sus tipos de ejercicios de cada clase específica»; «cuando termine una clase, sale su lámina bien interactiva
   con su esquema y lo que va a ver el usuario de esa clase»; «sin eliminar nada, sin inventar nada».
   · Libro (PDF, EPUB y libro interactivo): detrás de la última hoja de cada clase (pe_clase), una hoja «Cierre de la clase»
     (pe_cierre) con
       – «En la pizarra»: la pizarra del tutor (EU_PIZARRA, la de Fátima) abierta, con el ejercicio resuelto de ESA clase, y
         al lado cada paso explicado. El ejercicio sale de los datos de la clase, sin inventar:
           · cortes: la numeración de su receta de Guías 3D y los largos que da la calculadora capilar (EU_CALCULO_CAPILAR),
             capa por capa, con su guía (móvil o fija) y la forma que resulta;
           · tinte en cabello virgen: su cuenta de sumar y dividir (clase fat_p02: base 6 + tinte 9 = 15 ÷ 2 = 7,5, 20 vol);
           · canas: sus dos fórmulas del mismo tinte (sus palabras);
           · técnicas del Cerebro: la mezcla de su ficha (gramos × proporción = mililitros, solo si las cifras de la ficha
             cuadran) o, sin cuenta, su fórmula, proporción, cantidad y tiempo tal cual;
           · flequillo de lado: sus tres pasos (triángulo, corte más abajo de los ojos, peinado de lado).
         En el libro interactivo, además, «✍️ Pizarra» para que la alumna lo haga paso a paso (el mismo motor).
       – «Esquema de la clase»: lámina del motor de láminas (LAMINAS_MOTOR) con el título de la clase y sus pasos (los
         títulos que ya tiene), en formas distintas de una clase a otra (serpiente, capas numeradas, reloj, tarjetas, árbol,
         escalones…), paleta «Oro & Negro». En el libro interactivo se anima («▶ Animar esquema», b6_ejemplos_animados.js).
       – «A continuación · <clase siguiente>» (pasa aquí desde la última hoja de la receta).
     La hoja se mide con el medidor del sistema (EU_ECOM.medidor): la lámina crece o se achica para que la hoja quede llena y
     nada se salga. Índice y solucionario se renumeran.
   · Curso premium: en cada lección de clase, antes de «A continuación», la pizarra paso a paso (3 imágenes) y la escena
     «Esquema de la clase» con la misma lámina animada.
   Solo `pelu`. `cfg.acab.cierre = 'no'` lo apaga. Cargar después de b6_pelu_receta.js. */
(function () {
  'use strict';
  var ED = window.EU_EDITORIAL; if (!ED || !ED.registrar || window.EU_PELU_CIERRE) return;
  var LIBROS = /^(libro|libro_pro|ebook|cuaderno|unidad|trabajo)$/;
  /* formas del motor de láminas que no pisan rótulos con 6–9 pasos (revisadas en hoja de contacto, 30-11-2026) */
  var FORMAS = ['fl_serpiente', 'pr_capas', 'mandala_reloj', 'fc_tarjetas', 'arbol_lateral', 'pr_escalones', 'tl_serpiente', 'fl_cadena'];
  var PALETA = 'fol_oro_negro', LW = 1400;
  function activo(C) { var cfg = C && C.cfg; return !!(cfg && cfg.materia === 'pelu' && ((cfg.acab || {}).cierre) !== 'no' && ((cfg.acab || {}).receta) !== 'no' && LIBROS.test(String(cfg.prod || 'libro'))); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function corto(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; }
  function frase(s, n) { var m = /^(.{12,}?[.!?])(\s|$)/.exec(String(s || '')); return corto(m ? m[1] : s, n); }
  function RC() { return window.EU_PELU_RECETA; }
  function sinEtapa(t) { return String(t || '').replace(/^(Clase|Visualización|Práctica) · /, ''); }

  /* ─────────── el ejercicio de la pizarra de cada clase (solo con sus datos) ─────────── */
  var EJ = {};
  function fx(n) { var C = window.EU_CALCULO_CAPILAR; return C && C.fmt ? C.fmt(n) : String(Math.round(n * 10) / 10).replace('.', ','); }
  function num(s) { return parseFloat(String(s).replace(',', '.')); }
  function ejercicio(k) {
    if (EJ[k] !== undefined) return EJ[k];
    var X = RC(), r = X && X.R[k], P = X ? X.pasos(k) : []; if (!r || !P.length) return null;
    var o = null;
    try {
      if (r.k === 'corte') o = ejCorte(r, P);
      else if (r.k === 'fleco') o = ejLista(r, P, 'Cómo se hace el flequillo de lado', 'Flequillo de lado en triángulo, peinado de lado');
      else if (r.k === 'canas') o = ejCanas(r);
      else if (r.k === 'tec') o = r.ejemplos ? ejCuentaTono(r) : ejFicha(r);
    } catch (e) { console.warn('Cierre · pizarra', k, e); o = null; }
    return (EJ[k] = o);
  }
  /* cortes: la numeración de su receta y los largos de la calculadora capilar (la misma cuenta que «Ángulos y largos») */
  function ejCorte(r, P) {
    var R0 = P.E && P.E.R, CC = window.EU_CALCULO_CAPILAR, DG = window.EU_DIAGRAMA; if (!R0 || !CC || !CC.calcular || !DG) return null;
    var pila = (R0.capas && R0.capas.pila) || []; if (!pila.length) return null;
    var cq = CC.calcular({ capas: pila, guias: R0.guias, ref: R0.ref }, DG.medidasDe ? DG.medidasDe(R0) : null), cs = cq && cq.capas || []; if (!cs.length) return null;
    var cero = cs.every(function (c) { return !+c.ang; }), g0 = cs[0].largo, p = [], ex = [];
    cs.slice(0, 7).forEach(function (c, i) {
      var L = cero ? g0 : c.largo, d = L - g0;
      if (!i) { p.push('Capa 1 · ' + fx(c.ang) + '° · guía = ' + fx(L) + ' cm'); ex.push(['Capa 1 · la guía', 'Se corta primero, a ' + fx(c.ang) + '°: mide ' + fx(L) + ' cm. Todas las demás capas salen de ella.']); return; }
      if (cero) { p.push('Capa ' + (i + 1) + ' · 0° → a la guía = ' + fx(L) + ' cm'); ex.push(['Capa ' + (i + 1) + ' · 0°', 'Sin elevación: se lleva a la guía (capa 1) y se empareja. Queda en ' + fx(L) + ' cm.']); return; }
      var gm = c.guia === 'fija' ? 'guía fija' : 'guía móvil';
      p.push('Capa ' + (i + 1) + ' · ' + fx(c.ang) + '° · ' + gm + ' = ' + fx(L) + ' cm' + (Math.abs(d) >= 0.05 ? ' (' + (d > 0 ? '+' : '−') + fx(Math.abs(d)) + ')' : ''));
      ex.push(['Capa ' + (i + 1) + ' · ' + fx(c.ang) + '°', 'Se eleva a ' + fx(c.ang) + '° y se corta con ' + gm + ': queda en ' + fx(L) + ' cm' + (Math.abs(d) >= 0.05 ? ', ' + fx(Math.abs(d)) + ' cm ' + (d > 0 ? 'más larga' : 'más corta') + ' que la guía' : ', igual que la guía') + '.']);
    });
    var forma = String(cq.forma || '').replace(/\s*\(a validar[^)]*\)/i, '');
    ex.push(['Cómo queda', 'Con esta numeración (' + pila.map(function (g) { return fx(g) + '°'; }).join(' · ') + ') la forma es: ' + forma + '.']);
    return { titulo: r.n, e: r.n + ': la guía mide ' + fx(g0) + ' cm. ¿Cuánto mide cada capa?', s: 'Forma: ' + forma, x: '', p: p, ex: ex, tipo: 'corte' };
  }
  /* tinte en cabello virgen: la cuenta de su clase «Cómo sacar la cuenta del color» (fat_p02), sus cifras */
  function ejCuentaTono(r) {
    var p = ['Base de la clienta: 6', '6 + 9 (tinte) = 15', '15 ÷ 2 = 7,5', 'Peróxido 20 vol'];
    return { titulo: r.n, e: 'Base de la clienta 6 y tinte 9: ¿qué tono resulta?', s: 'Resultado: 7,5', x: '', p: p, tipo: 'cuenta',
      ex: [['La base', 'Se mira la base natural de la clienta: 6.'], ['Sumar', 'Se suma la base de la clienta y el tinte: 6 + 9 = 15.'], ['Dividir', 'Se divide entre el número de colores: 15 ÷ 2 = 7,5.'], ['El peróxido', 'Con peróxido de 20 volúmenes.'], ['Resultado', 'Antes: base 6 · después: 7,5.']] };
  }
  /* canas: las dos fórmulas del mismo tinte, con sus palabras */
  function ejCanas(r) {
    var p = ['Fórmula 1 · raíz: tinte + peróxido 20 vol', 'Ej.: tinte negro + 30 ml de peróxido de 20', 'A los 15 min · fórmula 2: el mismo tinte + 30 vol', 'Mechón por mechón, de la raíz a las puntas'];
    return { titulo: r.n, e: 'Canas en la raíz, el resto sin canas: ¿cómo se prepara el tinte?', s: 'Dos fórmulas: 20 vol en la raíz, 30 vol en el resto', x: '', p: p, tipo: 'canas',
      ex: [['Dos fórmulas', 'El mismo procedimiento en dos pasos, con el mismo producto: uno más fuerte y otro más suave.'], ['La raíz', 'El más fuerte, con peróxido de 20, se aplica en la raíz para que profundice el color. Por ejemplo, tinte color negro: 30 ml de peróxido de 20.'], ['A los 15 minutos', 'Se comienza a aplicar el otro producto, el más suave, con agua de 30, porque en la parte de abajo no tiene canas.'], ['Mechón por mechón', 'Haciendo la división mechón por mechón, desde donde se dejó la raíz hasta las puntas.']] };
  }
  /* técnicas del Cerebro: la mezcla de su ficha; la cuenta solo si sus cifras cuadran con su proporción */
  function ejFicha(r) {
    var CB = window.EU_CEREBRO, F = CB && CB.ficha ? CB.ficha(r.cer) : null; if (!F) return null;
    var cant = String(F.cantidades || ''), prop = String(F.proporciones || ''), mg = /(\d+(?:[.,]\d+)?)\s*g\s*\+\s*(\d+(?:[.,]\d+)?)\s*ml/i.exec(cant), mp = /1\s*:\s*(\d+(?:[.,]\d+)?)/.exec(prop);
    var ox = (/(\d+)\s*vol/i.exec(String(F.formula || '')) || [])[1], tiempo = frase(F.tiempos, 90), p = [], ex = [];
    if (mg && mp && Math.abs(num(mg[1]) * num(mp[1]) - num(mg[2])) < 0.01) {
      var A = num(mg[1]), x = num(mp[1]), B = num(mg[2]);
      p = ['Proporción 1 : ' + fx(x), fx(A) + ' g × ' + fx(x) + ' = ' + fx(B) + ' ml', 'Mezcla: ' + fx(A) + ' g + ' + fx(B) + ' ml' + (ox ? ' de ' + ox + ' vol' : '')];
      if (tiempo) p.push('Tiempo: ' + corto(tiempo, 60));
      ex = [['La proporción', 'Proporción 1 : ' + fx(x) + ': por cada gramo de producto, ' + fx(x) + ' ml de oxidante.'], ['La cuenta', fx(A) + ' g × ' + fx(x) + ' = ' + fx(B) + ' ml.'], ['La fórmula', String(F.formula || '') + '.']];
      if (tiempo) ex.push(['El tiempo', tiempo]);
      return { titulo: r.n, e: r.n + ': ' + fx(A) + ' g de producto en proporción 1 : ' + fx(x) + '. ¿Cuánto oxidante?', s: fx(B) + ' ml' + (ox ? ' de oxidante ' + ox + ' vol' : ''), x: '', p: p, ex: ex, tipo: 'mezcla' };
    }
    [['Fórmula', F.formula], ['Proporción', F.proporciones], ['Cantidad', F.cantidades], ['Tiempo', F.tiempos], ['Temperatura', F.temperaturas]].forEach(function (c) {
      if (!c[1]) return; p.push(c[0] + ': ' + corto(c[1], 58)); ex.push([c[0], String(c[1])]);
    });
    if (p.length < 2) return null;
    return { titulo: r.n, e: r.n + ': ¿qué lleva y cuánto tiempo?', s: corto(F.formula || F.proporciones || '', 60), x: '', p: p, ex: ex, tipo: 'ficha' };
  }
  /* flequillo y técnicas sin cuentas: sus pasos, tal cual */
  function ejLista(r, P, pregunta, sol) {
    var v = P.filter(function (p) { return p.etapa === 'vis' || p.etapa === 'queda'; }).slice(0, 6); if (v.length < 2) return null;
    return { titulo: r.n, e: pregunta, s: sol, x: '', p: v.map(function (p) { return sinEtapa(p.t); }), ex: v.map(function (p) { return [sinEtapa(p.t), p.texto]; }), tipo: 'pasos' };
  }
  /* la pizarra abierta: el motor de Fátima con el ejercicio terminado (todas las líneas escritas) */
  var FOTO = {};
  function pizarra(k, w, h, paso) {
    var key = k + '|' + w + '|' + (paso == null ? 'f' : paso); if (FOTO[key] !== undefined) return FOTO[key];
    var PZ = window.EU_PIZARRA, o = ejercicio(k); if (!PZ || !o) return (FOTO[key] = '');
    try { var an = PZ.analiza({ e: o.e, s: o.s, x: o.x, p: o.p }, 'cadena'); FOTO[key] = PZ.foto(an, paso, w, h) || ''; } catch (e) { FOTO[key] = ''; }
    return FOTO[key];
  }

  /* ─────────── la lámina de la clase ─────────── */
  function lamina(k, i) {
    var X = RC(), r = X && X.R[k], P = X ? X.pasos(k) : []; if (!r || !P.length) return null;
    var vistos = {}, its = [];
    P.forEach(function (p) {
      if (p.q) return; var t = sinEtapa(p.etapa === 'queda' ? 'Cómo queda' : p.t); if (!t || t === r.n || vistos[t.toLowerCase()]) return;   /* el título de la clase ya es el centro de la lámina */ vistos[t.toLowerCase()] = 1;
      its.push({ t: corto(t, 40), d: p.etapa === 'queda' ? '' : frase(p.puntos ? p.puntos.map(function (b) { return b[1]; }).join(' ') : p.texto, 62) });
    });
    if (its.length < 3) return null;
    if (its.length > 8) { var s = [its[0]], paso = (its.length - 2) / 6; for (var j = 1; j < 7; j++) s.push(its[Math.round(j * paso)]); s.push(its[its.length - 1]); its = s.filter(function (x, n, a) { return a.indexOf(x) === n; }); }
    var LM = window.LAMINAS_MOTOR, ok = FORMAS.filter(function (f) { return LM && (LM.ESTRUCTURAS ? LM.ESTRUCTURAS[f] : true); });
    var est = ok.length ? ok[i % ok.length] : 'arbol_lateral', sinD = /^mandala_/.test(est);   /* en el reloj, solo los títulos: la letra pequeña no se leería impresa */
    return { titulo: corto(r.n, 50), subtitulo: 'La clase de un vistazo', estructura: est, paleta: PALETA,
      nodos: [{ t: corto(r.n, 44), d: '', nivel: 0 }].concat(its.map(function (x) { return { t: x.t, d: sinD ? '' : x.d, nivel: 1 }; })) };
  }
  var LAM = {};
  function laminaImg(lam, h) {
    var LM = window.LAMINAS_MOTOR; if (!LM || !LM.pintar || !lam) return '';
    var key = JSON.stringify(lam) + '|' + h; if (LAM[key] !== undefined) return LAM[key];
    try { var cv = document.createElement('canvas'); cv.width = LW; cv.height = h; LM.pintar(cv.getContext('2d'), LW, h, lam, { prog: 1, modo: 'aparecer' }); LAM[key] = cv.toDataURL('image/jpeg', 0.84); }
    catch (e) { console.warn('Cierre · lámina', e); LAM[key] = ''; }
    return LAM[key];
  }

  /* ─────────── la hoja «Cierre de la clase» ─────────── */
  function pagina(pg, C, modo) {
    var H = ED.H, X = RC(), r = X && X.R[pg.rec]; if (!r) return H.cabecera(C, pg) + H.folio(C, pg);
    var T0 = C.T || {}, T = { acc: T0.acc || '#16223A', soft: T0.soft || '#EEF0F3' }, ORO = '#B08D57', rad = Math.min(T0.r || 4, 6), web = modo === 'web';
    var kick = function (t) { return '<div style="font-size:.74em;letter-spacing:.14em;text-transform:uppercase;font-weight:700;color:' + ORO + ';margin:0 0 1.5mm">' + esc(t) + '</div>'; };
    var o = ejercicio(pg.rec), pz = o ? pizarra(pg.rec, 960, 600) : '', bloque = '';
    if (o && pz) {
      bloque = '<div style="display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:4mm;align-items:start">' +
        '<figure style="margin:0"><img src="' + pz + '" alt="Pizarra · ' + esc(r.n) + '" style="display:block;width:100%;height:auto;aspect-ratio:960/600;border-radius:' + rad + 'px;box-shadow:0 0 0 .6mm ' + ORO + '">' +
        '<figcaption style="font-size:.76em;margin-top:1.2mm;line-height:1.35"><b style="color:' + T.acc + '">Respuesta:</b> ' + esc(o.s) + '</figcaption>' +
        (web ? '<script type="application/json" data-piz="1">' + JSON.stringify({ titulo: r.n, prof: { e: o.e, s: o.s, x: o.x, p: o.p } }).replace(/</g, '\\u003c') + '<\/script>' : '') + '</figure>' +
        '<ol style="margin:0;padding-left:5mm;font-size:.8em;line-height:1.42">' + o.ex.map(function (e) { return '<li style="margin:0 0 1.6mm"><b style="color:' + T.acc + '">' + esc(e[0]) + '.</b> ' + esc(e[1]) + '</li>'; }).join('') + '</ol></div>';
    }
    var lam = lamina(pg.rec, pg.ci || 0), lh = Math.max(520, Math.min(1300, Math.round(pg.lh || 900))), li = lam ? laminaImg(lam, lh) : '';
    var esquema = li ? '<div style="margin-top:' + (bloque ? 4 : 0) + 'mm">' + kick('Esquema de la clase') +
      '<img src="' + li + '" alt="Esquema · ' + esc(r.n) + '"' + (web ? ' data-lam="' + esc(JSON.stringify(lam)) + '"' : '') + ' style="display:block;width:100%;height:auto;aspect-ratio:' + LW + '/' + lh + ';border-radius:' + rad + 'px"></div>' : '';
    var luego = pg.sig ? '<div style="margin-top:4mm;padding:2.5mm 4mm;border-radius:' + rad + 'px;background:' + T.acc + ';color:#fff;font-weight:700">A continuación · ' + esc(pg.sig) + '</div>' : '';
    return H.cabecera(C, pg) + kick(r.n + ' · Cierre de la clase') + H.h1(C, bloque ? 'En la pizarra' : 'La clase de un vistazo') + bloque + esquema + luego + H.folio(C, pg);
  }
  function voz(pg) {
    var X = RC(), r = X && X.R[pg.rec]; if (!r) return '';
    var o = ejercicio(pg.rec), lam = lamina(pg.rec, pg.ci || 0);
    return 'Cierre de la clase: ' + r.n + '. ' + (o ? 'En la pizarra: ' + o.e + ' ' + o.ex.map(function (e) { return e[0] + ': ' + e[1]; }).join(' ') + ' ' : '') +
      (lam ? 'Esquema de la clase: ' + lam.nodos.slice(1).map(function (n) { return n.t; }).join(', ') + '.' : '') + (pg.sig ? ' A continuación: ' + pg.sig + '.' : '');
  }
  ED.registrar({ paginas: { pe_cierre: pagina }, voz: { pe_cierre: voz } });

  /* ─────────── al armar: una hoja de cierre detrás de la última hoja de cada clase ─────────── */
  function libro(res) {
    if (!res || !res.pages || !res.C || !activo(res.C)) return res;
    var pages = res.pages, X = RC(); if (!X || !X.R) return res;
    var ult = {}; pages.forEach(function (p, i) { if (p.tipo === 'pe_clase' && X.R[p.rec]) ult[p.rec] = i; });
    var recs = Object.keys(ult); if (!recs.length) return res;
    var Md = null; try { if (window.EU_ECOM && EU_ECOM.medidor && document.body && res.C.papel) Md = EU_ECOM.medidor(res.C); } catch (e) { Md = null; }
    var out = [], ci = 0, mapa = {};
    try {
      pages.forEach(function (p, i) {
        out.push(p);
        if (p.tipo !== 'pe_clase' || ult[p.rec] !== i) return;
        if (!ejercicio(p.rec) && !lamina(p.rec, 0)) return;
        /* «A continuación» pasa de la última hoja de la receta a su cierre */
        var last = p.junta && p.parte === 1 ? p.junta : p, q = { tipo: 'pe_cierre', rec: p.rec, u: p.u, n: p.n, ci: ci++, sig: last.sig || p.sig || null, fill2: { nada: 1 }, lh: 900 };
        if (last.sig) last.sig = null; if (p.sig) p.sig = null;
        out.push(q);
      });
      /* números nuevos (índice y solucionario) */
      out.forEach(function (p, i) { if (p.num != null) mapa[p.num] = i + 1; });
      out.forEach(function (p, i) { if (p.num != null || p.tipo === 'pe_cierre') p.num = i + 1; });
      out.forEach(function (p) { if (p.tipo === 'solucion' && p.entradas) p.entradas = p.entradas.map(function (e) { return mapa[e.p] ? Object.assign({}, e, { p: mapa[e.p] }) : e; }); });
      /* la lámina llena la hoja: crece mientras quepa; si no cabe, se achica */
      if (Md) out.forEach(function (q) {
        if (q.tipo !== 'pe_cierre') return;
        var h = Md.hueco(q, { pages: out, C: res.C }); if (!h) return;
        var mmA = Math.max(1, (res.C.papel.w || 210) - 34), pxmm = LW / mmA;   /* ancho útil de la hoja (17 mm por lado, como el medidor) */
        var nuevo = Math.round(q.lh + h.libre * pxmm * 0.97);
        q.lh = Math.max(520, Math.min(1300, nuevo));
        var h2 = Md.hueco(q, { pages: out, C: res.C }), n = 0;
        while (h2 && h2.libre < 0 && q.lh > 520 && n++ < 12) { q.lh = Math.max(520, q.lh - 60); h2 = Md.hueco(q, { pages: out, C: res.C }); }
      });
    } finally { if (Md && Md.fin) Md.fin(); }
    res.pages = out; res.cierres = ci;
    return res;
  }
  (function engancha(n) {
    if (ED.__peluCierre) return;
    if (!ED.__peluReceta) { if (n < 300) setTimeout(function () { engancha(n + 1); }, 300); return; }
    ED.__peluCierre = 1;
    var ens = ED.ensamblar;
    ED.ensamblar = function () { var r = ens.apply(this, arguments); try { libro(r); } catch (e) { console.warn('Cierre de la clase · libro', e); } return r; };
  })(0);

  /* ─────────── curso premium: la pizarra y el esquema al final de cada clase ─────────── */
  function curso(D, res) {
    if (!D || !D.modulos || D._cierre || !res || !activo(res.C)) return D;
    var X = RC(); if (!X || !X.R) return D;
    D.img = D.img || {}; D.anim = D.anim || {}; var ci = 0;
    D.modulos.forEach(function (M) { M.lecciones.forEach(function (L) {
      var k = L._rk; if (!L.receta || !k || !X.R[k] || !(L.escenas || []).length) return;
      var r = X.R[k], o = ejercicio(k), lam = lamina(k, ci++), nuevas = [], idBase = (L.escenas[L.escenas.length - 1] || {}).id || 'dg_frente';
      if (o) {
        var PZ = window.EU_PIZARRA, an = null; try { an = PZ.analiza({ e: o.e, s: o.s, x: o.x, p: o.p }, 'cadena'); } catch (e) { an = null; }
        var nP = an ? PZ.pasos(an).length : 0;
        if (nP) [1, Math.max(2, Math.ceil(nP / 2)), nP].filter(function (x, i, a) { return a.indexOf(x) === i; }).forEach(function (kk, j, a) {
          var id = 'pzc_' + k + '_' + kk; try { D.img[id] = PZ.foto(an, kk, 720, 450); } catch (e) { return; }
          var tx = j === 0 ? o.e : j === a.length - 1 ? o.ex.slice(Math.ceil(o.ex.length / 2)).map(function (e) { return e[0] + ': ' + e[1]; }).join(' ') + ' La respuesta: ' + o.s + '.' : o.ex.slice(0, Math.ceil(o.ex.length / 2)).map(function (e) { return e[0] + ': ' + e[1]; }).join(' ');
          nuevas.push({ tipo: 'idea', id: id, t: '👨‍🏫 En la pizarra · ' + (j === 0 ? 'el ejercicio' : j === a.length - 1 ? 'la respuesta' : 'paso a paso'), texto: tx, rot: [] });
        });
      }
      if (lam) {
        var key = 'lam_clase_' + k; D.anim[key] = { lam: lam, modo: 'dibujar' };
        nuevas.push({ tipo: 'paso', id: idBase, t: 'Esquema de la clase · ' + r.n, texto: 'La clase de un vistazo: ' + lam.nodos.slice(1).map(function (n) { return n.t; }).join(', ') + '.', rot: [], anim: key });
      }
      if (!nuevas.length) return;
      var i = -1; L.escenas.forEach(function (e, n) { if (/^A continuación · /.test(e.t || '')) i = n; });
      if (i < 0) i = L.escenas.length;
      L.escenas.splice.apply(L.escenas, [i, 0].concat(nuevas));
    }); });
    D._cierre = 1;
    return D;
  }
  (function enganchaCurso(n) {
    var CA = window.EU_CURSO_ANIM;
    if (!CA || !CA.enriquecer || !CA.enriquecer._receta) { if (n < 300) setTimeout(function () { enganchaCurso(n + 1); }, 300); return; }
    if (CA.enriquecer._cierre) return;
    var enr = CA.enriquecer;
    CA.enriquecer = function (D, res) { return Promise.resolve(enr.apply(this, arguments)).then(function (D2) { var R = D2 || D; try { curso(R, res); } catch (e) { console.warn('Cierre de la clase · curso', e); } return R; }); };
    CA.enriquecer._cierre = 1;
  })(0);

  window.EU_PELU_CIERRE = { ejercicio: ejercicio, lamina: lamina, pizarra: pizarra, libro: libro, curso: curso, FORMAS: FORMAS };
})();
