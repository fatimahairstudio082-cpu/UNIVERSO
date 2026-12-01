/* b6_pelu_diagrama.js — motor de diagramación de cortes sobre el maniquí de Guías 3D (window.EU_DIAGRAMA).
   Reutiliza la cabeza 3D de <guias-3d> (escena, cámara y forma del cráneo) en un ejemplar oculto que se quita del
   DOM al terminar, como b6_pelu_guias.js. b6_guias_3d.js no se edita.
   Reglas de diagramación (de Fátima):
   · El lateral SIEMPRE se divide de oreja a oreja: la parte de atrás se corta de una forma y la de delante de otra.
   · Secciones y corte siempre en vertical, salvo cabello liso extremo (indio): entonces horizontal.
   · Las capas se cortan de abajo arriba (Z0 nuca a 0° → coronilla), cada corte con su escala de elevación (0–225°).
   · De frente, la guía se saca a una altura: bajo las cejas, bajo el ojo, bajo la nariz o donde termina el rostro.
   · Los datos de cada corte salen de EU_CORTES.guiaDe (partición, pila de elevaciones, tipo de corte, textos).
   Salida: escenas de animación vectorial (trazos en coordenadas del fondo 1280×720 + tiempos 0–1) que pinta
   EU_DIAGRAMA.pinta(ctx, A, img, x, y, w, h, prog). Esa función no usa Three.js ni nada de fuera: se serializa
   tal cual al curso (anim.js). Cargar después de b6_cortes.js. */
(function () {
  'use strict';
  /* modo revisión de Fátima: las notas «a validar» solo se ven si ella lo activa (localStorage eu_revision = 'si'); el alumno nunca las ve */
  function rev() { try { return localStorage.getItem('eu_revision') === 'si'; } catch (e) { return false; } }
  if (window.EU_DIAGRAMA) return;

  var CARA = Math.PI / 2, NUCA = -Math.PI / 2, IZQ = 0, DER = Math.PI;
  var COL = ['#B01E45', '#C96A1E', '#D9920E', '#18906A', '#2C6FD1', '#7A4BD1', '#8A1C6B'];
  /* Fondo del maniquí: gris perla (Fátima, 10-10-2026: premium «Medianoche y oro»; antes beis #F3EDE4) */
  var TINTA = '#1F1B18', ROJO = '#C0392B', VERDE = '#7CB342', CORTE = '#8A1C6B', FONDO = '#F3ECDF';   /* 24-11-2026 (Fátima eligió «champán»; antes perla #E6EAF1) */

  /* Alturas de la guía del frente, medidas sobre el maniquí (ojos y = -0.06, cejas 0.13, boca -0.56). */
  var ALTURAS = {
    cejas: { n: 'bajo las cejas', y: 0.04 },
    ojo: { n: 'bajo el ojo', y: -0.17 },
    nariz: { n: 'bajo la nariz', y: -0.36 },
    labio: { n: 'bajo el labio', y: -0.66 },
    barbilla: { n: 'en la barbilla', y: -1.16 },
    rostro: { n: 'donde termina el rostro', y: -1.28 },
    cuello: { n: 'en el cuello', y: -1.62 },
    hombro: { n: 'más abajo del hombro', y: -1.78 }   /* 26-10-2026: cortes rectos largos (solo como largo, no como guía del frente) */
  };
  /* reparto de N capas de la nuca (abajo) a la coronilla (arriba) */
  function thCapa(z, n) { return 1.92 - z * Math.min(0.24, 1.5 / Math.max(1, n - 1)); }
  /* Recetas fijadas por Fátima por corte: { altura: 'cejas'|'ojo'|'nariz'|'rostro', punto: [x,y,z] }.
     Lo que no esté aquí se deduce del texto del corte o queda como ejemplo (y se dice en la narración). */
  var RECETAS = {};

  /* Cámaras: [azimut, elevación, distancia]; la cabeza es la misma en todos los cortes. */
  var VISTAS = { tres: [2.3, 0.45, 5.6], nuca: [Math.PI, 0.12, 5.4], lateral: [Math.PI / 2, 0.08, 5.6], frente: [0, 0.10, 5.6], arriba: [Math.PI, 1.0, 5.6], cenit: [Math.PI, 1.42, 5.6] };
  var MIRA = -0.45, RECORTE = [190, 0, 900, 720];
  var FIN_CUELLO = -1.9, TH_FIN_CABEZA = 1.98, Y_FIN_CABEZA = -0.95;   /* 8-11-2026: donde termina la cabeza atrás, casi tocando el cuello */   /* 26-10-2026 (Fátima): la raya de atrás baja hasta donde termina el cuello */
  /* cabello normal, mixto u ondulado: secciones verticales; horizontal solo en liso extremo, oblicua y el corte recto sin elevación */
  /* 1-12-2026 (Fátima: «ningún corte de 0 grados va en vertical: si no lleva elevación va horizontal, sea la forma que sea»): todo corte
     a 0° va en horizontal (antes solo el recto; redondeado, U y V salían en vertical) */
  function vertDe(R) { return !R.liso && R.capas.part !== 'oblicua' && !R.cero; }

  /* ───────────── el maniquí: ejemplar oculto de <guias-3d> ───────────── */
  /* el motor 3D se pide solo cuando hace falta (no al arrancar el Estudio) */
  function pedirMotor() {
    if (!window.customElements.get('guias-3d') && !document.querySelector('script[data-eu-g3d]')) {
      var sc = document.createElement('script'); sc.src = './b6_guias_3d.js'; sc.setAttribute('data-eu-g3d', '1'); document.head.appendChild(sc);
    }
  }
  var G = null, T = null, CAM = {}, FONDOS = null, PROM = null;
  function listo() {
    if (PROM) return PROM;
    pedirMotor();
    PROM = new Promise(function (ok, mal) {
      var n = 0;
      (function espera() {
        if (window.customElements.get('guias-3d') && !G) crearG();
        if (G && G.T && G.render3D && G.gl) { T = G.T; return ok(); }
        if (n++ > 150) { if (G) { try { G.remove(); } catch (e) { } } G = null; PROM = null; return mal(new Error('Guías 3D no está disponible (Three.js no cargó).')); }
        setTimeout(espera, 200);
      })();
    });
    return PROM;
  }
  /* Fondos JPEG de las cuatro vistas y sus cámaras (se hacen una vez). */
  function crearG() {
    G = document.createElement('guias-3d'); G.setAttribute('aria-hidden', 'true');
    G.style.cssText = 'position:fixed;left:-20000px;top:0;width:1280px;pointer-events:none;opacity:0';
    document.body.appendChild(G);
  }
  function fondos() {
    if (FONDOS) return Promise.resolve(FONDOS);
    return listo().then(hacerFondos);
  }
  /* Versión síncrona para el libro (que se arma sin esperas): solo si el motor 3D ya está cargado. */
  function fondosYa() {
    if (FONDOS) return FONDOS;
    if (!window.customElements.get('guias-3d')) { pedirMotor(); return null; }
    if (!G) crearG();
    if (!(G.T && G.render3D && G.gl)) return null;
    T = G.T; return hacerFondos();
  }
  var LIENZO = {};
  function hacerFondos() {
    if (FONDOS) return FONDOS;
    {
      var out = {}, cv = document.createElement('canvas'); cv.width = 1280; cv.height = 720; var x = cv.getContext('2d');
      var cam0 = G.cam, mira0 = G.mira;
      Object.keys(VISTAS).forEach(function (k) {
        var v = VISTAS[k];
        G.cam = { a: v[0], e: v[1], r: v[2] }; G.mira = MIRA; G.destino = null; G.render3D();
        CAM[k] = { cam: G.camara.clone(), pos: G.camara.position.clone() };
        x.fillStyle = FONDO; x.fillRect(0, 0, 1280, 720); x.drawImage(G.gl, 0, 0, 1280, 720);
        out[k] = cv.toDataURL('image/jpeg', 0.86);
        var cl = document.createElement('canvas'); cl.width = 1280; cl.height = 720; cl.getContext('2d').drawImage(cv, 0, 0);
        cl.complete = true; cl.naturalWidth = 1280; LIENZO[k] = cl;
      });
      G.cam = cam0; G.mira = mira0;
      try { G.remove(); } catch (e) { }
      FONDOS = out; return out;
    }
  }

  /* ───────────── geometría sobre el cráneo del motor ───────────── */
  function P(ph, th, r) { return G.punto(ph, th, r || 1.03); }
  function N(ph, th) { return G.normal(ph, th); }
  function V3(a, b, c) { return new T.Vector3(a, b, c); }
  function sph(v) { var u = V3(v.x, v.y / G.ESC.y, v.z / G.ESC.z).normalize(); return [Math.atan2(u.z, -u.x), Math.acos(Math.max(-1, Math.min(1, u.y)))]; }
  function recta(p0, p1) { var a = P(p0[0], p0[1]), b = P(p1[0], p1[1]); return function (u) { return sph(a.clone().lerp(b, u)); }; }
  /* elevación como en la regla 0–225°: 0 cae, 90 horizontal hacia fuera, 180 arriba, 225 pasado al otro lado */
  function dirElev(ph, th, g) {
    var n = N(ph, th), f = V3(n.x, 0, n.z); if (f.lengthSq() < 1e-6) f.set(0, 0, -1); f.normalize();
    var a = g * Math.PI / 180; return V3(0, -1, 0).multiplyScalar(Math.cos(a)).add(f.multiplyScalar(Math.sin(a))).normalize();
  }
  function r1(n) { return Math.round(n * 10) / 10; }
  function pr(vk, v) { var q = v.clone().project(CAM[vk].cam); return [r1((q.x + 1) / 2 * 1280), r1((1 - q.y) / 2 * 720)]; }
  function seVe(vk, ph, th) { return N(ph, th).dot(CAM[vk].pos.clone().sub(P(ph, th))) > 0.05; }
  /* curva sobre el cráneo → trozos visibles (cada trozo, un trazo) */
  function tramos(vk, f, n) {
    var out = [], cur = [];
    for (var i = 0; i <= n; i++) { var c = f(i / n); if (seVe(vk, c[0], c[1])) { var q = pr(vk, P(c[0], c[1])); cur.push(q[0], q[1]); } else { if (cur.length > 2) out.push(cur); cur = []; } }
    if (cur.length > 2) out.push(cur); return out;
  }
  function plano(lst) { var o = []; lst.forEach(function (q) { o.push(q[0], q[1]); }); return o; }
  function bezier(vk, a, c, b, n) { var o = []; for (var i = 0; i <= n; i++) { var u = i / n; o.push(pr(vk, a.clone().multiplyScalar((1 - u) * (1 - u)).add(c.clone().multiplyScalar(2 * u * (1 - u))).add(b.clone().multiplyScalar(u * u)))); } return plano(o); }

  /* constructores de trazos (formato que entiende pinta) */
  function linea(p, t, c, w, extra) { return Object.assign({ k: 'l', p: p, t: t, c: c, w: w || 3 }, extra || {}); }
  function lineas(lst, t, c, w, extra) { return lst.map(function (p) { return linea(p, t, c, w, extra); }); }
  function mechon(f, t, c, w, extra) { return Object.assign({ k: 'm', f: f, t: t, c: c, w: w || 2.4 }, extra || {}); }
  function tijera(p, t, c, desg, extra) { return Object.assign({ k: 's', p: p, t: t, c: c || CORTE, g: desg ? 1 : 0 }, extra || {}); }
  function rotulo(txt, c, t0, extra) { return Object.assign({ k: 'e', s: txt, c: c, t: [t0, 1] }, extra || {}); }
  function regla(g0, g1, t, c, tit, extra) { return Object.assign({ k: 'r', g: [g0, g1], t: t, c: c, s: tit || 'Elevación' }, extra || {}); }
  function chapa(q, txt, c, t0) { return { k: 'n', x: q[0], y: q[1], s: String(txt), c: c, t: [t0, 1] }; }

  /* ───────────── la receta de un corte, desde los datos del motor ───────────── */
  /* Receta de un corte del catálogo (cabello: el elegido o el que mejor le va) */
  function receta(id, cab) {
    var CO = window.EU_CORTES, c = CO && CO.get(id); if (!c) return null;
    cab = cab || (c.mejor || [])[0];
    var R = desdeGuia(CO.guiaDe(id, cab), { id: id, n: c.n, fam: c.fam, cab: cab, d: c.d });
    /* Fátima, 15-10-2026: la línea final sale del resultado que ya está escrito en el catálogo (antes casi todos quedaban rectos) */
    if (R && !R.linea) R.linea = lineaTexto(c.n + ' · ' + ((CO.tecnica(id) || {}).resultado || '') + ' · ' + (c.d || ''));
    /* 26-10-2026 (Fátima): largo y flequillo del catálogo; en los cortes a 0° la pollina solo si el nombre la dice */
    /* 16-11-2026 (Fátima: «guía móvil y guía fija son motores distintos»): un corte que trae su guía por capa (los del Laboratorio)
       la lleva a la calculadora; sin ella, como siempre (guía móvil). Su línea de atrás va escrita en la ficha. */
    if (R && c.guias && c.guias.length) R.guias = c.guias.slice();
    if (R && c.linea) R.linea = c.linea;
    if (R && c.largo) R.largo = c.largo;
    if (R && c.fleco) R.fleco = c.fleco;
    else if (R && R.nivel0 && (/pollina/i.test(c.n) || c.fam === 'flequillos')) R.fleco = 'pollina';   /* el flequillo recto a 0° es una pollina recta */
    if (R && R.fleco === 'lado') { R.altura = 'ojo'; R.fuenteAltura = 'Fátima'; }
    else if (R && R.fleco === 'pollina') { R.altura = 'cejas'; R.fuenteAltura = 'Fátima'; }
    if (R && /cortina/i.test(c.n)) R.flecoForma = 'cortina';   /* 24-11-2026: su ficha (abierto al medio, corto en el centro a la ceja, largo hacia los lados) */
    if (R && c.flecoCapas) R.flecoPila = c.flecoCapas.slice();
    return R;
  }
  function lineaTexto(t) {
    t = ' ' + String(t || '').toLowerCase().replace(/flequillo rect\w*/g, '') + ' ';   /* el flequillo no es la línea de atrás */
    if (/ en (línea )?a[ .:,]| la a se lee/.test(t)) return 'a';
    if (/ en v[ .:,]/.test(t)) return 'v';
    if (/diagonal/.test(t)) return 'diag_delante';
    if (/ en u[ .:,]/.test(t) && !/redond/.test(t)) return 'u';   /* Fátima, 18-10-2026: la U es más honda que la redondeada */
    if (/redond|esfera| en u[ .:,]|curv/.test(t)) return 'redondeada';
    if (/recta|recto|maciz|cuadrad|blunt/.test(t)) return 'recta';
    return '';
  }
  /* Receta desde cualquier guía de <guias-3d> (también las guardadas por Fátima) */
  function desdeGuia(g, meta) {
    if (!g || !g.pasos || !g.pasos.length) return null;
    meta = meta || {};
    var P = g.pasos, ult = P[P.length - 1], p1 = P[1] || P[0], p2 = P[2] || ult, p3 = P[3] || ult;
    var todo = P.map(function (p) { return p.texto || ''; }).join(' ') + ' ' + (meta.d || '');
    var fija = RECETAS[meta.id] || {}, alt = fija.altura, fuente = 'Fátima';
    if (!alt) {
      fuente = 'texto';
      if (/ceja|flequillo|pollina/i.test(todo) || meta.fam === 'flequillos') alt = 'cejas';
      else if (/p[oó]mulo|ojo/i.test(todo)) alt = 'ojo';
      else if (/nariz/i.test(todo)) alt = 'nariz';
      else if (/barbilla|ment[oó]n|maxilar|mand[ií]bula/i.test(todo)) alt = 'rostro';
      else { alt = 'nariz'; fuente = 'ejemplo'; }
    }
    var liso = meta.cab === 'liso_extremo' || /liso extremo/i.test((g.aviso || '') + ' ' + (g.nombre || '')), tipos = P.map(function (p) { return p.tipoCorte || ''; }).join(' ');
    var desg = /desfil|desgraf|puntead|entresac/i.test(tipos + ' ' + todo);
    function pila(a) { return (a || [0, 0, 0, 0, 0, 0, 0]).map(function (v) { return v == null ? 0 : v; }); }
    /* 26-10-2026 (Fátima: «si es un corte recto que no tiene pollina, el corte tiene que nivelarse con el corte de atrás; no emparejar
       desde la nariz, porque ahí estás sacando otro tipo de corte con pollina»): en los cortes todo a 0° sin altura escrita (o con
       pollina/flequillo), delante no se saca otra guía: se empareja con la línea de atrás (R.nivelar). Antes salía «bajo la nariz». */
    var cero0 = [p1.elevB, p2.elevB, p3.elevB, p3.elevF].every(function (a) { return pila(a).every(function (v) { return !+v; }); });
    var nivel0 = cero0 && !fija.altura && !desg && (fuente === 'ejemplo' || /pollina|flequillo/i.test(todo));
    /* 31-10-2026 (Fátima, «Todos desde la elevación»): ningún corte del catálogo saca la guía del frente a una altura fija: delante
       parte de la línea de atrás y cada línea se corta a su elevación (difCapas). nivel0 = el criterio de antes, solo para la pollina */
    var nivelar = !fija.altura;
    if (nivelar && fuente === 'ejemplo') fuente = 'nivelar';
    return {
      id: meta.id || 'guia', n: meta.n || String(g.nombre || 'Corte').split(' · ')[0], fam: meta.fam || '', cab: meta.cab || '', liso: liso, desg: desg, altura: alt, fuenteAltura: fuente, nivelar: nivelar, nivel0: nivel0,
      punto: /desfil|desgraf|punta/i.test(todo) || fija.punto ? (fija.punto || [1.05, -2.15, -0.30]) : null,
      forma: p3.tipoCorte === 'Recto' ? 'recto' : 'arco',
      guia: { part: p1.particionB, g: pila(p1.elevB)[0] || 0, texto: p1.texto || '' },
      capas: { part: p2.particionB, pila: pila(p2.elevB), texto: p2.texto || '' },
      frente: { part: p3.particionF, pila: pila(p3.elevF), dir: p3.direccion || '', texto: p3.texto || '' }
    };
  }

  /* ───────────── escenas ───────────── */
  function escSeccion(R) {
    var v = 'tres', tr = [];
    tr = tr.concat(lineas(tramos(v, function (u) { var th = -1.30 + u * 3.25; return th < 0 ? [CARA, -th] : [NUCA, th]; }, 90), [0.04, 0.3], TINTA, 4));
    tr = tr.concat(lineas(tramos(v, function (u) { var th = -1.62 + u * 3.24; return th < 0 ? [IZQ - 0.12, -th] : [DER + 0.12, th]; }, 90), [0.3, 0.56], '#2C6FD1', 4.5));
    tr = tr.concat(lineas(tramos(v, function (u) { return [-0.15 - u * (Math.PI - 0.3), 1.58]; }, 60), [0.56, 0.8], '#18906A', 4));
    var cen = [[CARA - 0.5, 0.75], [CARA + 0.5, 0.75], [NUCA + 0.6, 0.85], [NUCA - 0.6, 0.85], [NUCA + 0.5, 1.8], [NUCA - 0.5, 1.8]];
    cen.forEach(function (c, i) { if (seVe(v, c[0], c[1])) tr.push(Object.assign(chapa(pr(v, P(c[0], c[1])), i + 1, COL[(i * 2) % 7], 0.82), { ley: 'Sección ' + (i + 1) })); });
    tr.push(rotulo('1 · Raya central: de la frente a la nuca', TINTA, 0.04), rotulo('2 · De oreja a oreja (separa atrás y delante)', '#2C6FD1', 0.3), rotulo('3 · Línea horizontal de la nuca', '#18906A', 0.56));
    return { v: v, tr: tr };
  }
  /* Formas de la línea de atrás (lámina de Fátima): el cabello cae natural y las secciones van paralelas a la línea.
     y(d): desplazamiento en pantalla de las puntas (d = 0 centro … 1 lados); th(d): forma de la sección; lat: se ve de perfil. */
  var FORMAS_ATRAS = {
    recta: { n: 'recta', y: function () { return 0; }, th: function () { return 0; } },
    redondeada: { n: 'redondeada', y: function (d) { return -46 * d * d; }, th: function (d) { return -0.22 * d * d; } },
    /* Fátima, 18-10-2026 (su referencia «cortes simétricos a cero grados»): la U es honda, casi tan larga en el centro como la V pero con la punta redonda */
    u: { n: 'en U', y: function (d) { return -130 * Math.pow(d, 1.6); }, th: function (d) { return -0.58 * Math.pow(d, 1.6); } },
    v: { n: 'en V', y: function (d) { return -110 * d; }, th: function (d) { return -0.5 * d; } },
    a: { n: 'en A (V invertida)', y: function (d) { return 62 * d - 20; }, th: function (d) { return 0.22 * d; } },
    diag_delante: { n: 'diagonal hacia delante', lat: 1, s: 1 },
    diag_atras: { n: 'diagonal hacia atrás', lat: 1, s: -1 }
  };
  /* 26-11-2026 (Fátima: «no todo el mundo quiere la misma forma: semi-U, semi-V, semirredondo; lo que cambia es la variable»):
     cada «semi» es la misma forma a la mitad de su profundidad */
  [['semi_u', 'u', 'en semi-U'], ['semi_v', 'v', 'en semi-V'], ['semirredondo', 'redondeada', 'semirredonda']].forEach(function (s) {
    var B = FORMAS_ATRAS[s[1]]; FORMAS_ATRAS[s[0]] = { n: s[2], y: function (d) { return 0.5 * B.y(d); }, th: function (d) { return 0.5 * B.th(d); } };
  });
  function formaTh(linea, d) { var F = FORMAS_ATRAS[linea]; return F && F.th ? F.th(Math.abs(d)) : 0; }
  /* Guía de perfil para las diagonales: secciones diagonales, el cabello cae natural (0°) y las puntas siguen la diagonal */
  function escGuiaDiag(R) {
    var v = 'lateral', F = FORMAS_ATRAS[R.linea], tr = [], tips = [];
    function thd(w) { return 1.55 + 0.32 * (F.s > 0 ? 1 - w : w); }
    for (var j = 0; j < 3; j++) tr = tr.concat(lineas(tramos(v, function (u) { return [DER + 0.15 + u * 1.3, thd(u) - j * 0.22]; }, 24), [0.04 + j * 0.04, 0.16 + j * 0.04], j ? '#8E847A' : COL[0], j ? 2 : 3));
    for (var i = 0; i <= 7; i++) {
      var w = i / 7, ph = DER + 0.15 + w * 1.3, th = thd(w); if (!seVe(v, ph, th)) continue;
      var a = P(ph, th), b = a.clone().add(V3(0, -0.85, 0));
      tr.push(linea(plano([pr(v, a), pr(v, b)]), [0.3 + i * 0.03, 0.45 + i * 0.03], COL[0], 2.4)); tips.push(pr(v, b));
    }
    tr.push(tijera(plano(tips), [0.66, 0.95], CORTE, R.desg));
    tr.push(rotulo('Atrás · línea ' + F.n, COL[0], 0.04), rotulo('Secciones paralelas a la línea · el cabello cae natural (0°)', TINTA, 0.3), rotulo('Corte siguiendo la diagonal', CORTE, 0.66));
    return { v: v, tr: tr };
  }
  /* Dibujo de Fátima «Formas de dividir el cabello, parte de atrás»: raya central de la coronilla a la nuca y particiones
     horizontales que la cruzan, una por cada capa del corte (de abajo arriba). */
  function escParticion(R) {
    if (vertDe(R)) return escParticionVertical(R);
    var v = 'nuca', tr = [], n = Math.max(2, Math.min(10, (R.capas.pila || []).length)), lin = n - 1;
    tr = tr.concat(lineas(tramos(v, function (u) { return [NUCA, 0.12 + u * 1.86]; }, 30), [0, 0.15], TINTA, 4));
    tr.push(rotulo('Raya central: de la coronilla a la nuca', TINTA, 0));
    var ths = []; for (var k = 0; k <= n; k++) ths.push(1.95 - k * (1.55 / n));
    for (var j = 1; j <= lin; j++) { var th = ths[j], ta = 0.15 + 0.6 * (j - 1) / lin; tr = tr.concat(lineas(tramos(v, function (u) { return [NUCA - 1.0 + u * 2.0, th]; }, 30), [ta, ta + 0.6 / lin], '#2C6FD1', 3.2)); }
    tr.push(rotulo(lin + ' particiones horizontales: ' + n + ' secciones de abajo arriba', '#2C6FD1', 0.15));
    for (var z = 0; z < n; z++) { var tc = (ths[z] + ths[z + 1]) / 2; [-1, 1].forEach(function (sg) { var ph = NUCA + sg * 0.45; if (seVe(v, ph, tc)) tr.push(Object.assign(chapa(pr(v, P(ph, tc)), z + 1, COL[z % 7], 0.78 + 0.02 * z), { ley: 'Sección ' + (z + 1) })); }); }
    return { v: v, tr: tr };
  }
  /* 8-11-2026 (Fátima, informe Guías 3D, parche 3): en cortes verticales, antes de cortar: la raya gris hasta donde termina el cuello,
     encima las secciones verticales en naranja y, dentro de cada sección, las líneas horizontales que separan cada mechón */
  var NARANJA = '#E8731A', GRIS = '#6E6A66';
  function rayaCuello(v, t, c, w) {
    var rC = []; for (var tR = 0.12; tR <= 1.98; tR += 0.04) { if (seVe(v, NUCA, tR)) rC.push(pr(v, P(NUCA, tR, 1.06))); }
    var fR = P(NUCA, 1.98, 1.06); rC.push(pr(v, V3(fR.x, FIN_CUELLO, fR.z)));
    return linea(plano(rC), t, c, w);
  }
  /* 8-11-2026 (Fátima: «las líneas naranjas verticales hasta donde termina la cabeza, casi tocando el cuello»): el tramo que el
     cráneo no cubre baja recto, como la raya gris */
  function naranjaCuello(v, ph, t, w) { if (!seVe(v, ph, TH_FIN_CABEZA)) return []; var a = P(ph, TH_FIN_CABEZA - 0.06); return [linea(plano([pr(v, a), pr(v, V3(a.x * 0.78, Math.min(a.y, Y_FIN_CABEZA), a.z))]), t, NARANJA, w)]; }   /* baja cerrándose un poco hacia el cuello, sobre la cabeza */
  /* 8-11-2026 (Fátima: «más líneas horizontales para que cada mechón que se jale en vertical se visualice y quede»): líneas
     horizontales finas dentro de las secciones naranjas, en cada altura de thList y también en el tramo de abajo, casi en el cuello */
  function horizontales(v, Z, K, thList, t, col, w) {
    var out = [];
    thList.forEach(function (th) { out = out.concat(lineas(tramos(v, function (u) { return [Z[0] + u * (Z[1] - Z[0]), th]; }, 30), t, col, w)); });
    [0.45, 0.9].forEach(function (f) {
      var pts = [];
      for (var s = 0; s <= K; s++) { var ph = Z[0] + (Z[1] - Z[0]) * s / K; if (!seVe(v, ph, TH_FIN_CABEZA)) continue; var a = P(ph, TH_FIN_CABEZA - 0.06), b = V3(a.x * 0.78, Math.min(a.y, Y_FIN_CABEZA), a.z); pts.push(pr(v, a.clone().lerp(b, f))); }
      if (pts.length > 1) out.push(linea(plano(pts), t, col, w));
    });
    return out;
  }
  function escParticionVertical(R) {
    var v = 'nuca', tr = [], n = Math.max(2, Math.min(10, (R.capas.pila || []).length)), lin = n - 1, K = 6, Z = [NUCA - 1.3, NUCA + 1.3];
    tr.push(rayaCuello(v, [0, 0.15], GRIS, 4), rotulo('Raya central: de la coronilla hasta donde termina el cuello', GRIS, 0));
    var ths = []; for (var k = 0; k <= n; k++) ths.push(1.95 - k * (1.55 / n));
    for (var s = 0; s <= K; s++) { var ph = Z[0] + (Z[1] - Z[0]) * s / K, ta = 0.15 + 0.3 * s / (K + 1); tr = tr.concat(lineas(tramos(v, function (u) { return [ph, ths[n] + u * (TH_FIN_CABEZA - ths[n])]; }, 30), [ta, ta + 0.3 / (K + 1)], NARANJA, 3.4)).concat(naranjaCuello(v, ph, [ta, ta + 0.3 / (K + 1)], 3.4)); }   /* 8-11-2026: hasta donde termina la cabeza, casi en el cuello */
    tr.push(rotulo(K + ' secciones verticales', NARANJA, 0.15));
    for (var j = 1; j <= lin; j++) { var th = ths[j], tb = 0.45 + 0.35 * (j - 1) / lin; tr = tr.concat(lineas(tramos(v, function (u) { return [Z[0] + u * (Z[1] - Z[0]), th]; }, 30), [tb, tb + 0.35 / lin], '#2C6FD1', 2.4)); }
    tr.push(rotulo('Dentro de cada sección, ' + lin + ' líneas horizontales: ' + n + ' mechones de abajo arriba', '#2C6FD1', 0.45));
    var finas = [ths[0]]; for (var jf = 0; jf < n; jf++) finas.push((ths[jf] + ths[jf + 1]) / 2);
    tr = tr.concat(horizontales(v, Z, K, finas, [0.8, 0.84], '#2C6FD1', 1.2));
    tr.push(rotulo('Líneas finas: cada mechón que se jala en vertical, hasta el cuello', '#2C6FD1', 0.8));
    /* 8-11-2026 (Fátima: «que se visualice como si fuera un mechón que se sujetara desde cada cuadrito de esa división»): cada
       cuadrito (entre dos naranjas y dos azules) se llena de cabello fino que nace en su borde de arriba y se junta un poco abajo,
       como un mechón sujetado y peinado hacia abajo, sin elevar. Va debajo de las líneas: la división se sigue viendo encima. */
    var PELO_C = '#7A5238', tP = [0.84, 0.9], pelo = [], filas = finas.concat(ths).sort(function (p1, p2) { return p1 - p2; }).filter(function (t, i, l) { return !i || t - l[i - 1] > 0.02; });
    for (var sC = 0; sC < K; sC++) {
      var p0 = Z[0] + (Z[1] - Z[0]) * sC / K, p1 = Z[0] + (Z[1] - Z[0]) * (sC + 1) / K, pm = (p0 + p1) / 2;
      for (var rC = 0; rC < filas.length - 1; rC++) {
        var tA = filas[rC] + 0.02, tB = filas[rC + 1] - 0.03; if (tB - tA < 0.05) continue;
        for (var hC = 0; hC < 9; hC++) {
          var phA = p0 + (p1 - p0) * (hC + 0.5) / 9, phB = pm + (phA - pm) * 0.38, ptsC = [];
          for (var uC = 0; uC <= 6; uC++) { var ph2 = phA + (phB - phA) * uC / 6, th2 = tA + (tB - tA) * uC / 6; if (seVe(v, ph2, th2)) ptsC.push(pr(v, P(ph2, th2, 1.04))); }
          if (ptsC.length > 1) pelo.push(linea(plano(ptsC), tP, PELO_C, 1.5));
        }
      }
      /* y los cuadritos de abajo, casi en el cuello (el tramo recto de las naranjas) */
      if (seVe(v, p0, TH_FIN_CABEZA) && seVe(v, p1, TH_FIN_CABEZA)) {
        var bajo = function (ph, f) { var a = P(ph, TH_FIN_CABEZA - 0.06), b = V3(a.x * 0.78, Math.min(a.y, Y_FIN_CABEZA), a.z); return a.clone().lerp(b, f); };
        [[0.03, 0.42], [0.48, 0.87]].forEach(function (fr) {
          for (var hC = 0; hC < 9; hC++) {
            var u0 = (hC + 0.5) / 9, u1 = 0.5 + (u0 - 0.5) * 0.38;
            var A0 = bajo(p0, fr[0]).lerp(bajo(p1, fr[0]), u0), B0 = bajo(p0, fr[1]).lerp(bajo(p1, fr[1]), u1);
            pelo.push(linea(plano([pr(v, A0), pr(v, B0)]), tP, PELO_C, 1.5));
          }
        });
      }
    }
    tr = pelo.concat(tr);
    tr.push(rotulo('Cada cuadrito es un mechón sujetado, peinado hacia abajo', PELO_C, 0.84));
    for (var z = 0; z < n; z++) { var tc = (ths[z] + ths[z + 1]) / 2; [-1, 1].forEach(function (sg) { var phc = NUCA + sg * (Z[1] - Z[0]) * 2.5 / K; if (seVe(v, phc, tc)) tr.push(Object.assign(chapa(pr(v, P(phc, tc)), z + 1, COL[z % 7], 0.82 + 0.02 * z), { ley: 'Mechón ' + (z + 1) })); }); }
    return { v: v, tr: tr };
  }
  /* una capa horizontal de la nuca: raya, mechones que suben a su elevación y el corte con la tijera */
  /* hasta (19-10-2026, Fátima: «desde donde se saca la guía, a un dedo, los demás mechones se cortan a esa misma línea»):
     altura de la línea de la guía; con 0° cada mechón baja hasta ella y se corta ahí */
  function capaHorizontal(v, th, g, c, ta, tb, ocultar, linea, hasta) {
    var tr = [], ext = ocultar ? { x: tb + 0.001 } : {}, tips = [];
    tr = tr.concat(lineas(tramos(v, function (u) { var d = u * 2 - 1; return [NUCA - 0.85 + u * 1.7, th + formaTh(linea, d)]; }, 30), [ta, ta + (tb - ta) * 0.2], c, 3));
    for (var i = 0; i <= 8; i++) {
      var ph = NUCA - 0.8 + i / 8 * 1.6, thi = th + formaTh(linea, (i - 4) / 4); if (!seVe(v, ph, thi)) continue;
      var a = P(ph, thi), ks = [];
      for (var k = 0; k <= 5; k++) { var b = hasta != null && !g ? V3(a.x * 1.02, Math.min(a.y - 0.1, hasta), a.z * 1.02) : a.clone().add(dirElev(ph, thi, g * k / 5).multiplyScalar(0.95)); ks.push([].concat(pr(v, a), pr(v, b))); }
      tr.push(mechon(ks, [ta + (tb - ta) * 0.2, ta + (tb - ta) * 0.6], c, 2.4, ext)); tips.push(ks[5].slice(2));
      /* 8-11-2026 (Fátima: «cada vez que se corta, el cabello cortado tiene que permanecer, para que se vea dónde queda y cómo queda»):
         al pasar a la capa siguiente el mechón cortado cae a 0° a su largo y se queda en el maniquí, en el color de su capa */
      if (ocultar) { var bC = hasta != null && !g ? V3(a.x * 1.02, Math.min(a.y - 0.1, hasta), a.z * 1.02) : a.clone().add(dirElev(ph, thi, 0).multiplyScalar(0.95)), qC = [].concat(pr(v, a), pr(v, bC)); tr.push(mechon([qC, qC], [tb, tb + 0.001], c, 1.8)); }
    }
    /* cuadrado: la línea de corte va recta; redondeado: la misma guía, la línea se lleva hacia delante (sube a los lados) */
    if (FORMAS_ATRAS[linea] && !FORMAS_ATRAS[linea].lat && tips.length > 2) {
      var mid = (tips.length - 1) / 2, yc = tips[Math.round(mid)][1];
      tips = tips.map(function (q, i) { var d = Math.abs(i - mid) / mid; return [q[0], r1(yc + FORMAS_ATRAS[linea].y(d))]; });
    }
    tr.push(tijera(plano(tips), [ta + (tb - ta) * 0.6, tb], c, false, ext));
    return tr;
  }
  function escGuia(R) {
    if (FORMAS_ATRAS[R.linea] && FORMAS_ATRAS[R.linea].lat) return escGuiaDiag(R);
    var v = 'nuca', g = R.guia.g, tr = capaHorizontal(v, 1.92, g, COL[0], 0.05, 0.95, false, R.linea, R.cero ? yGuia() : null);
    tr.push(rotulo('Guía en la nuca · ' + g + '°' + (FORMAS_ATRAS[R.linea] ? ' · línea ' + FORMAS_ATRAS[R.linea].n : ''), COL[0], 0.05), regla(0, g, [0.25, 0.6], COL[0]));
    if (R.cero) tr.push(rotulo('La guía se corta a un dedo: los demás mechones se cortan a esta misma línea', COL[0], 0.6));
    return { v: v, tr: tr };
  }
  /* altura de la línea de la guía de la nuca (el mechón de la guía, a 0°, baja 0.95 desde la nuca) */
  function yGuia() { return P(NUCA, 1.92).y - 0.95; }
  function lineaGuia(v, t0) {   /* la línea de la guía queda marcada mientras se cortan los demás mechones */
    var y = yGuia(), pts = [];
    for (var ph = NUCA - 0.8; ph <= NUCA + 0.81; ph += 0.1) { var a = P(ph, 1.92); pts.push(pr(v, V3(a.x * 1.02, y, a.z * 1.02))); }
    return [linea(plano(pts), [t0, t0 + 0.05], VERDE, 2.4, { d: 1 }), rotulo('Línea de la guía · un dedo', VERDE, t0)];
  }
  function escCapas(R) {
    /* 30-10-2026 (Fátima): en capas se corta en vertical en cabello normal, mixto u ondulado; en horizontal solo el liso extremo y el
       corte recto sin elevación (antes mandaba la partición de la ficha y muchos cortes en capas salían en horizontal) */
    var v = 'nuca', pila = R.capas.pila, n = pila.length || 7, tr = [], vert = vertDe(R), hY = R.cero ? yGuia() : null;
    if (R.cero) tr = tr.concat(lineaGuia(v, 0));
    if (!vert) {
      for (var z = 0; z < n; z++) {
        var ta = z / n, tb = (z + 1) / n, g = pila[z] || 0;
        tr = tr.concat(capaHorizontal(v, thCapa(z, n), g, COL[z % 7], ta, tb, z < n - 1, R.linea, hY));
        tr.push(rotulo('Mechón ' + (z + 1) + ' · ' + g + '°', COL[z % 7], ta, z < n - 1 ? { x: tb } : {}), regla(z ? pila[z - 1] : 0, g, [ta, ta + (tb - ta) * 0.6], COL[z % 7], 'Elevación', z < n - 1 ? { x: tb } : {}));
      }
    } else {
      var secs = [-0.6, -0.3, 0, 0.3, 0.6];
      secs.forEach(function (d, s) {
        var ph = NUCA + d, ta = s / secs.length, tb = (s + 1) / secs.length, tips = [], ext = s < secs.length - 1 ? { x: tb } : {};
        tr = tr.concat(lineas(tramos(v, function (u) { return [ph, 0.5 + u * 1.45]; }, 24), [ta, ta + (tb - ta) * 0.2], '#8E847A', 2.4));
        for (var z = 0; z < n; z++) {
          var th = thCapa(z, n); if (!seVe(v, ph, th)) continue;
          var a = P(ph, th), nn = N(ph, th), ks = [];
          /* 1-12-2026 (Fátima: «atrás el mechón no se lleva a la elevación correspondiente»): el mechón sube en el plano del dibujo, hacia
             fuera de la raya, y se ve a los grados del transportador (antes subía hacia quien mira y en pantalla casi no se movía) */
          var vi = CAM[v].pos.clone().normalize(), sd = V3(0, 1, 0).cross(vi); sd.sub(vi.clone().multiplyScalar(sd.dot(vi)));
          var xa = pr(v, a)[0], xr = pr(v, P(NUCA, th))[0]; if (sd.lengthSq() > 1e-6) { sd.normalize(); if ((pr(v, a.clone().add(sd))[0] - xa) * (xa - xr) < 0 || (Math.abs(xa - xr) < 2 && d < 0)) sd.multiplyScalar(-1); } else sd = nn.clone();
          for (var k = 0; k <= 5; k++) { var gz = (pila[z] || 0) * k / 5 * Math.PI / 180, b = hY != null && !pila[z] ? V3(a.x * 1.02, Math.min(a.y - 0.1, hY + (FORMA_Y[R.linea] ? FORMA_Y[R.linea](Math.abs(d)) : 0)), a.z * 1.02) : a.clone().add(V3(0, -1, 0).multiplyScalar(Math.cos(gz) * 0.6).add(sd.clone().multiplyScalar(Math.sin(gz) * 0.6))); ks.push([].concat(pr(v, a), pr(v, b))); }
          tr.push(mechon(ks, [ta + (tb - ta) * 0.2, ta + (tb - ta) * 0.6], COL[z % 7], 2.2, ext)); tips.push(ks[5].slice(2));
          /* 30-10-2026 (Fátima: «número y grados en cada mechón; el cabello cortado se queda en el maniquí»): mientras se sujeta, su chapa
             «capa · grados» en la punta; al cortarlo, cae y se queda dibujado en el maniquí con el color de su capa */
          tr.push(Object.assign({ k: 'n', x: ks[5][2], y: ks[5][3], s: String(z + 1), ley: 'Mechón ' + (z + 1) + ' · ' + (pila[z] || 0) + '°', c: COL[z % 7], t: [ta + (tb - ta) * 0.6, 1], x2: ext.x || 0, p: 1 }));   /* 8-11-2026: el reloj y el rótulo dicen los grados; capa pelada: número pequeño, puede ir sobre la cabeza */
          var cayo = [].concat(pr(v, a), pr(v, a.clone().add(dirElev(ph, th, 0).multiplyScalar(0.6))));
          tr.push(mechon([cayo, cayo], [s < secs.length - 1 ? tb : 0.999, s < secs.length - 1 ? tb + 0.001 : 1], COL[z % 7], 1.8));   /* el cabello cortado se queda (la última sección, al final) */
        }
        tr.push(tijera(plano(tips), [ta + (tb - ta) * 0.6, tb], CORTE, R.desg, ext));
      });
      tr.push(rotulo('Secciones verticales · ' + pila.join(' · ') + '°', TINTA, 0), regla(0, Math.max.apply(null, pila), [0, 0.3], CORTE));
    }
    return { v: v, tr: tr };
  }
  function escLateral(R) {
    var v = 'lateral', tr = [], pila = (R.lateral && R.lateral.pila.length) ? R.lateral.pila : (R.frente.pila.length ? R.frente.pila : R.capas.pila);
    /* división de oreja a oreja: separa atrás y delante */
    tr = tr.concat(lineas(tramos(v, function (u) { return [DER + 0.12, u * 1.62]; }, 30), [0, 0.12], '#2C6FD1', 4.5));
    tr.push(rotulo('División de oreja a oreja', '#2C6FD1', 0));
    function referencias() { for (var r = 0; r < 5; r++) { var y = 0.15 - r * 0.22; tr.push(linea(plano([pr(v, V3(1.05, y, -0.15)), pr(v, V3(1.0, y, 1.9))]), [0.04 + r * 0.02, 0.14 + r * 0.02], VERDE, 2.5)); } tr.push(rotulo('Referencias horizontales hacia el rostro', VERDE, 0.04)); }
    /* corte básico (todo a 0°, Fátima 19-10-2026): solo el recto se corta en horizontal; cada mechón se baja a la línea de la guía y se corta en ella */
    if (R.cero) {
      var l0 = lineaDe(R), hz = true, yL = yGuia(), Fy = FORMA_Y[l0];   /* 1-12-2026 (Fátima): a 0°, siempre secciones horizontales */
      if (hz) referencias();
      var gl = []; for (var p2 = DER - 0.85; p2 <= DER + 0.13; p2 += 0.06) { var aG = P(p2, 1.4), dG = Math.abs(Math.atan2(Math.sin(p2 - NUCA), Math.cos(p2 - NUCA))) / Math.PI; gl.push(pr(v, V3(aG.x * 1.02, yL + Fy(dG), aG.z * 1.02))); }
      tr.push(linea(plano(gl), [0.12, 0.18], VERDE, 2.4, { d: 1 }), rotulo('Línea de la guía · un dedo', VERDE, 0.12), regla(0, 0, [0.16, 0.3], COL[0]));
      for (var s2 = 0; s2 < 4; s2++) {
        var ta2 = 0.18 + s2 * 0.2, tb2 = ta2 + 0.2, tp = [], col2 = COL[s2 % 7], raices = [];
        if (hz) { var thh = 1.3 - s2 * 0.2; tr = tr.concat(lineas(tramos(v, function (u) { return [DER - 0.8 + u * 0.8, thh]; }, 20), [ta2, ta2 + 0.04], TINTA, 3)); for (var i2 = 0; i2 <= 6; i2++) raices.push([DER - 0.78 + i2 * 0.13, thh]); }
        else { var phv = DER - 0.04 - s2 * 0.24; tr = tr.concat(lineas(tramos(v, function (u) { return [phv, 0.4 + u * 1.0]; }, 20), [ta2, ta2 + 0.04], TINTA, 3)); [0.55, 0.8, 1.05, 1.3].forEach(function (t3) { raices.push([phv, t3]); }); }
        raices.forEach(function (r) { if (!seVe(v, r[0], r[1])) return; var a = P(r[0], r[1]), dd = Math.abs(Math.atan2(Math.sin(r[0] - NUCA), Math.cos(r[0] - NUCA))) / Math.PI, b = V3(a.x * 1.02, Math.min(a.y - 0.1, yL + Fy(dd)), a.z * 1.02); tr.push(linea(plano([pr(v, a), pr(v, b)]), [ta2 + 0.03, ta2 + 0.1], col2, 2.4)); tp.push(pr(v, b)); });
        tp.sort(function (p, q) { return p[0] - q[0]; });
        if (tp.length > 1) tr.push(tijera(plano(tp), [ta2 + 0.1, tb2], CORTE, false));
      }
      tr.push(rotulo(l0 === 'recta' ? 'Corte recto: secciones horizontales' : 'Sin elevación: secciones horizontales, siguiendo la línea ' + (FORMAS_ATRAS[l0] ? FORMAS_ATRAS[l0].n : ''), ROJO, 0.18), rotulo('Cada mechón se baja a 0° hasta la línea de la guía y se corta ahí', CORTE, 0.3));
      return { v: v, tr: tr };
    }
    if (R.liso) {
      referencias();
      for (var h = 0; h < 5; h++) {
        var th = 0.95 + h * 0.17, ta = 0.18 + h * 0.15, tb = ta + 0.15, tips = [];
        tr = tr.concat(lineas(tramos(v, function (u) { return [DER - 0.75 + u * 0.75, th]; }, 20), [ta, ta + 0.04], TINTA, 3));
        for (var i = 0; i <= 5; i++) { var ph = DER - 0.7 + i * 0.13, a = P(ph, th), b = a.clone().add(V3(0, -0.85, 0)); tr.push(linea(plano([pr(v, a), pr(v, b)]), [ta + 0.03, ta + 0.08], ROJO, 2.2)); tips.push(pr(v, b)); }
        tr.push(tijera(plano(tips), [ta + 0.08, tb], CORTE, false));
      }
      tr.push(rotulo(R.libre ? 'Secciones horizontales' : 'Liso extremo: secciones horizontales', ROJO, 0.18));
      return { v: v, tr: tr };
    }
    if (R.punto) {
      referencias();
      var secs = [DER - 0.02, DER - 0.26, DER - 0.5, DER - 0.74];
      secs.forEach(function (ph, s) { tr = tr.concat(lineas(tramos(v, function (u) { return [ph, 0.3 + u * 1.25]; }, 20), [0.14 + s * 0.02, 0.2 + s * 0.02], TINTA, 3)); });
      var Pc = V3(R.punto[0], R.punto[1], R.punto[2]);
      secs.forEach(function (ph, s) { [0.55, 0.95, 1.35].forEach(function (th) { var a = P(ph, th), c = V3(a.x + 0.25, (a.y + Pc.y) / 2, (a.z + Pc.z) / 2); tr.push(linea(bezier(v, a, c, Pc, 20), [0.38 + s * 0.08, 0.6 + s * 0.08], ROJO, 2.2)); }); });
      var qP = pr(v, Pc); tr.push(chapa(qP, '', ROJO, 0.62), rotulo('Todos los mechones al mismo punto', ROJO, 0.38));
      tr.push(tijera(plano([pr(v, V3(Pc.x, Pc.y + 0.15, Pc.z - 0.5)), pr(v, V3(Pc.x, Pc.y + 0.15, Pc.z)), pr(v, V3(Pc.x, Pc.y + 0.15, Pc.z + 0.5))]), [0.86, 0.99], CORTE, R.desg));
      return { v: v, tr: tr };
    }
    /* Dibujo de Fátima («Forma lateral»): líneas horizontales que nacen en la línea azul y van hacia la cara, desde la coronilla
       hacia abajo, una por cada número escrito. Cada línea es el mechón que se lleva al frente: al cortarla aparece su número
       en la punta y la tijera corta la punta. Los números los pone quien hace el corte (ninguno es fijo). */
    var n = Math.max(1, Math.min(12, pila.length)), t0 = 0.12, t1 = 0.96;
    for (var k = 0; k < n; k++) {
      var th = 0.35 + (n > 1 ? k * (1.5 / (n - 1)) : 0.6), a = P(DER + 0.12, th), b = V3(a.x, a.y, 1.3);
      var ta = t0 + (t1 - t0) * k / n, tb = t0 + (t1 - t0) * (k + 1) / n, qa = pr(v, a), qb = pr(v, b), g = pila[k] || 0;
      tr.push(linea(plano([qa, qb]), [ta, ta + (tb - ta) * 0.5], VERDE, 3, { fl: 1 }));
      tr.push(tijera(plano([[qb[0], qb[1] - 16], [qb[0], qb[1] + 16]]), [ta + (tb - ta) * 0.5, tb], CORTE, false));
      tr.push({ k: 'n', x: qb[0] - 22, y: qb[1], s: String(g), ley: 'Línea ' + (k + 1) + ' · ' + g + '°', c: k ? CORTE : VERDE, t: [ta + (tb - ta) * 0.5, 1] });
      tr.push(rotulo('Línea ' + (k + 1) + ' · ' + g + '°' + (k ? '' : ' · guía'), k ? CORTE : VERDE, ta, k < n - 1 ? { x: tb } : {}));
    }
    return { v: v, tr: tr };
  }

  /* Elevación vista en el plano del dibujo (como en los diagramas de Fátima): 0 cae, 90 sale hacia «hacia», 180 arriba */
  function dirPlano(hacia, g) { var a = g * Math.PI / 180; return V3(0, -1, 0).multiplyScalar(Math.cos(a)).add(hacia.clone().multiplyScalar(Math.sin(a))).normalize(); }
  /* Mechones numerados: se jala uno (o una pareja) cada vez a su elevación, se ve el número y se corta en la punta.
     raices: [[ph, th, dir]], devuelve trazos y puntas. */
  function jalar(v, grupos, t0, t1, alto, tit) {
    var tr = [], puntas = [], n = grupos.length;
    grupos.forEach(function (gr, k) {
      var ta = t0 + (t1 - t0) * k / n, tb = t0 + (t1 - t0) * (k + 1) / n, c = COL[k % 7], ext = k < n - 1 ? { x: tb } : {}, tips = [];
      gr.raices.forEach(function (r) {
        var a = P(r[0], r[1]), ks = [];
        for (var m = 0; m <= 5; m++) ks.push([].concat(pr(v, a), pr(v, a.clone().add(dirPlano(r[2], gr.g * m / 5).multiplyScalar(alto)))));
        tr.push(mechon(ks, [ta, ta + (tb - ta) * 0.5], c, 2.6, ext)); tips.push(ks[5].slice(2)); puntas.push(ks[5].slice(2));
        tr.push({ k: 'n', x: ks[5][2], y: ks[5][3], s: String(k + 1), ley: 'Línea ' + (k + 1) + ' · ' + (gr.g || 0) + '°', c: c, t: [ta + (tb - ta) * 0.45, 1], x2: (ext && ext.x) || 0 });
        tr.push({ k: 'n', x: ks[0][0], y: ks[0][1], s: String(k + 1), ley: 'Línea ' + (k + 1) + ' · ' + (gr.g || 0) + '°', c: c, t: [ta, 1] });
      });
      tips.forEach(function (q) { tr.push(tijera(plano([[q[0] - 14, q[1]], [q[0] + 14, q[1]]]), [ta + (tb - ta) * 0.55, tb], CORTE, false, ext)); });
      tr.push(rotulo(tit + ' · capa ' + (k + 1) + ' a ' + gr.g + '°', c, ta, ext), regla(k ? grupos[k - 1].g : 0, gr.g, [ta, ta + (tb - ta) * 0.5], c, 'Capa ' + (k + 1), ext));
    });
    return { tr: tr, puntas: puntas };
  }
  /* perímetro que nace en la guía y baja hacia los lados: recto (diagonal) o redondeado (curva) */
  function bajada(ad, recto) { return recto ? ad : 1 - Math.sqrt(Math.max(0, 1 - ad * ad)); }
  function escFrente(R) {
    var v = 'frente', tr = [], A = ALTURAS[R.altura], pf = R.frente.pila.length ? R.frente.pila : R.capas.pila, m = Math.max(2, Math.min(6, pf.length)), n = 2 * m - 1, abre = 1.05;
    tr = tr.concat(lineas(tramos(v, function (u) { return [CARA, 0.02 + u * 0.8]; }, 20), [0, 0.08], '#5B4B8A', 3));
    for (var k = 0; k < 4; k++) [-1, 1].forEach(function (sg) { tr = tr.concat(lineas(tramos(v, recta([CARA, 0.10 + k * 0.16], [CARA + sg * 1.15, 0.65 + k * 0.16]), 16), [0.04 + k * 0.03, 0.14 + k * 0.03], TINTA, 2.2)); });
    tr = tr.concat(lineas(tramos(v, function (u) { return [CARA - 1.2 + u * 2.4, 0.86]; }, 30), [0.14, 0.2], '#8E847A', 2, { d: 1 }));
    /* 26-10-2026 (Fátima): corte a 0° sin pollina → delante no hay guía: el cabello se peina desde la raya hacia los lados y se
       empareja con la línea que quedó atrás (yN). Con pollina (al ras de la ceja) o flequillo de lado (más abajo de los ojos, en
       triángulo), solo el centro va a su altura; los lados siguen emparejados con atrás. */
    var niv = !!R.nivelar, yN = niv ? yBase(R) + (FORMA_Y[lineaDe(R)] || FORMA_Y.recta)(1) : 0, dfF = niv && !R.cero ? difCapas(pf, R) || [] : [];   /* 31-10-2026: cada línea a su elevación */
    if (niv) {
      tr.push(linea(plano([pr(v, V3(-1.5, yN, 1.0)), pr(v, V3(1.5, yN, 1.0))]), [0.18, 0.26], VERDE, 2.5, { d: 1 }));
      tr.push(rotulo(R.cero ? 'Línea de atrás: delante se empareja con ella' : 'Línea de atrás: la base; cada línea a su elevación', VERDE, 0.18), rotulo('Espiga diagonal arriba', TINTA, 0.04));
      /* 26-11-2026: con largo o forma elegidos (o cortina), el flequillo va a su largo y con su forma (flecoFin, el mismo de «Cómo queda») */
      var flE = !!(R.flecoAltura || R.flecoLinea || R.flecoForma);
      if (flE && (R.fleco || R.flecoForma)) tr.push(rotulo('Flequillo: ' + nomFleco(R), CORTE, 0.5));
      else if (R.fleco === 'pollina') tr.push(rotulo('Pollina al ras de la ceja', CORTE, 0.5));
      else if (R.fleco === 'lado') tr.push(rotulo('Flequillo de lado: más abajo de los ojos, en triángulo', CORTE, 0.5));
    } else {
    /* la altura de la guía: línea de referencia sobre el rostro */
    tr.push(linea(plano([pr(v, V3(-1.15, A.y, 1.25)), pr(v, V3(1.15, A.y, 1.25))]), [0.18, 0.26], VERDE, 2.5, { d: 1 }));
    tr.push(rotulo('Guía ' + A.n, VERDE, 0.18), rotulo('Espiga diagonal arriba', TINTA, 0.04));
    }
    var tips = [], caida = R.forma === 'recto' ? 0 : 0.95, tipsF = [];
    for (var i = 0; i < n; i++) {
      var d = -abre + 2 * abre * i / (n - 1), ph = CARA + d, ad = Math.abs(d) / abre;
      if (R.liso) tr = tr.concat(lineas(tramos(v, function (u) { return [CARA - abre + u * 2 * abre, 0.9 + i * 0.06]; }, 20), [0.2 + i * 0.015, 0.3 + i * 0.015], ROJO, 2.2));
      else tr = tr.concat(lineas(tramos(v, function (u) { return [ph, 0.86 + u * 0.42]; }, 12), [0.2 + i * 0.015, 0.3 + i * 0.015], ROJO, 2.6));
      var a = P(ph, 1.28), tip = V3(a.x * 1.22, A.y - caida * Math.pow(ad, 1.35), Math.max(a.z, 0.2) + 0.55), c = V3(a.x * 1.1, (a.y + tip.y) / 2 + 0.25, a.z + 0.55), fleco = false, dRe = null;
      if (niv) {
        fleco = !!(R.fleco || R.flecoForma) && Math.abs(d) < 0.5;
        if (fleco) tip = V3(a.x * 1.1, flE ? flecoFin(R, ph) : R.fleco === 'lado' ? ALTURAS.ojo.y - 0.06 + (ALTURAS.nariz.y - ALTURAS.ojo.y + 0.06) * (0.5 - d) : ALTURAS.cejas.y - 0.06, Math.max(a.z, 0.2) + 0.5);
        else {
          /* 31-10-2026: el largo de cada línea sale de su elevación; si llega más abajo de la nariz rodea la cara (abierto un poco por
             línea para que no se pisen los números); si queda corto, cae delante de la frente desde su raíz */
          var sg = d === 0 ? 1 : d > 0 ? 1 : -1, kF = Math.abs(i - (m - 1)), yT = Math.min(a.y - 0.1, yN + ((dfF[kF] && dfF[kF].t) || 0));
          /* 31-10-2026 (Fátima: «líneas disparejas y enrolladas»): con capas, cada línea baja recta desde su raíz como antes (sin arcos
             hacia fuera); solo cambia hasta dónde llega, que sale de su elevación */
          tip = dfF.length ? V3(a.x * 1.04, Math.min(yT, a.y - 0.3), Math.max(a.z, 0.2) + 0.12) :   /* 25-11-2026 (Fátima: «la línea se levanta de lado; debe ir vertical, pegada al rostro»): recta hacia abajo desde su raíz */
             V3(sg * Math.max(Math.abs(a.x) * 1.22, 1.22), yT, Math.max(a.z, 0.2) + 0.3);
          /* 8-11-2026 (Fátima: «rectas, como cabello bien prensado con el peine»): con capas, cada línea va recta desde su raíz
             hasta donde se corta, sin curva */
          if (dfF.length) dRe = 1;
        }
        if (fleco || !dfF.length) c = V3((a.x + tip.x) / 2 * 1.1, (a.y + tip.y) / 2 + 0.25, a.z + 0.5);
        else c = V3(a.x * 1.1, (a.y + tip.y) / 2 + Math.min(0.25, Math.max(0, a.y - tip.y) * 0.2), a.z + 0.55);   /* corto: sin rizo */
      }
      /* 25-11-2026 (Fátima: «que caigan las líneas completas, hasta debajo del cuello; cabello cortado, cabello que se queda»): con capas,
         cada línea cae primero con todo su largo, hasta donde termina el cuello; cuando la tijera llega, se corta a su elevación y queda
         a ese largo */
      if (dRe) {
        var tcF = 0.72 + 0.25 * i / Math.max(1, n - 1), largo = V3(tip.x, Math.min(tip.y, FIN_CUELLO), tip.z);
        tr.push(linea(plano([pr(v, a), pr(v, largo)]), [0.32 + i * 0.03, 0.55 + i * 0.03], ROJO, 2.6, { x: tcF }));
        tr.push(linea(plano([pr(v, a), pr(v, tip)]), [tcF, tcF + 0.002], ROJO, 2.6, { fl: 1 }));
      }
      else tr.push(linea(bezier(v, a, c, tip, 22), [0.32 + i * 0.03, 0.55 + i * 0.03], fleco ? CORTE : ROJO, 2.6, { fl: 1 }));
      (fleco ? tipsF : tips).push(pr(v, tip));
    }
    if (niv && tipsF.length > 1) { tipsF.sort(function (p, q) { return p[0] - q[0]; }); tr.push(tijera(plano(tipsF), [0.6, 0.72], CORTE, false)); }
    if (niv) tips.sort(function (p, q) { return p[0] - q[0]; });
    tr.push(rotulo((R.liso ? (R.libre ? 'Secciones horizontales' : 'Liso extremo: secciones horizontales') : n + ' líneas verticales: de cada una sale su mechón'), ROJO, 0.2));
    /* dibujo de Fátima («Ejemplo»): cada línea lleva su número (centro = guía) y aparece cuando la tijera la corta */
    if (!R.cero) tips.forEach(function (q, i) { var k = Math.abs(i - (m - 1)), tc = 0.72 + 0.25 * i / Math.max(1, n - 1); tr.push({ k: 'n', x: q[0], y: q[1] + 30, s: String(pf[k] || 0), ley: 'Línea ' + (k + 1) + ' · ' + (pf[k] || 0) + '°' + (k ? '' : ' · guía'), c: k ? CORTE : VERDE, t: [tc, 1] }); });
    if (niv) {   /* 26-10-2026: un lado y el otro, cada uno emparejado con atrás (sin cruzar la cara) */
      var xc = pr(v, V3(0, yN, 1))[0], izq = tips.filter(function (q) { return q[0] < xc; }), der = tips.filter(function (q) { return q[0] >= xc; });
      if (izq.length > 1) tr.push(tijera(plano(izq), [0.72, 0.84], CORTE, R.desg));
      if (der.length > 1) tr.push(tijera(plano(der), [0.85, 0.97], CORTE, R.desg));
      tr.push(rotulo(R.cero ? 'Corte recto a 0°: los lados se emparejan con la línea de atrás' : 'Desde la línea de atrás, cada línea a su elevación', CORTE, 0.72));
      return { v: v, tr: tr, banda: 1 };
    }
    tr.push(tijera(plano(tips), [0.72, 0.97], CORTE, R.desg), rotulo('Línea de corte ' + (R.forma === 'recto' ? 'recta' : 'en arco') + (R.desg ? ' · desgrafilado' : ''), CORTE, 0.72));
    return { v: v, tr: tr };
  }

  /* Pulir puntas: atrás y delante, solo la punta, para nivelar */
  function escPulir(R) {
    var v = 'lateral', tr = [], tips = [], yG = ALTURAS[R.altura].y, recto = R.forma === 'recto', yN = R.nivelar ? yBase(R) + (FORMA_Y[lineaDe(R)] || FORMA_Y.recta)(1) : null;   /* 30-10-2026: nivelado → delante a la línea de atrás */
    tr = tr.concat(lineas(tramos(v, function (u) { return [DER + 0.12, u * 1.62]; }, 30), [0, 0.08], '#2C6FD1', 3, { d: 1 }));
    for (var i = 0; i <= 9; i++) {
      var u = i / 9, delante = u < 0.45, ph = delante ? DER - 0.75 + u / 0.45 * 0.7 : DER + 0.2 + (u - 0.45) / 0.55 * 1.1, a = P(ph, delante ? 0.85 : 1.25);
      var w = delante ? u / 0.45 : 0, b = delante ? V3(1.05, yN != null ? yN : yG - 0.85 * bajada(w, recto), a.z + 0.15) : V3(a.x, -1.45, a.z);
      tr.push(linea(bezier(v, a, V3((a.x + b.x) / 2 + 0.15, (a.y + b.y) / 2, (a.z + b.z) / 2 + (delante ? 0.2 : 0)), b, 16), [0.08 + i * 0.03, 0.3 + i * 0.03], delante ? ROJO : '#8E847A', 2.2));
      tips.push(pr(v, b));
    }
    tips.sort(function (p, q) { return p[0] - q[0]; });
    tr.push(tijera(plano(tips), [0.6, 0.95], CORTE, false));
    tr.push(rotulo('Atrás y delante, nada más en la punta', TINTA, 0.08), rotulo('Pulir puntas para nivelar el cabello', CORTE, 0.6));
    /* 25-11-2026 (Fátima: «a pulir puntas agrégale más cabello; donde ya se cortó no se vuelve a cortar»): debajo, el corte ya terminado
       de lado (las capitas de «Cómo queda»), quieto desde el principio; encima solo se pulen las puntas */
    try {
      if (!R.liso && !cortoDe(R) && difCapas(R.capas.pila, R)) {
        var Q = escQuedaLineas(R, 'lateral');
        var fin = (Q.base || []).concat((Q.tr || []).filter(function (T) { return T.t && T.t[0] >= 0.93 && (T.k === 'z' || T.k === 'l'); }));
        tr = fin.map(function (T) { var o = Object.assign({}, T, { t: [0, 0.001] }); delete o.x; return o; }).concat(tr);
      }
    } catch (e) { }
    return { v: v, tr: tr };
  }

  /* ───────────── textos de cada escena (reglas de Fátima + textos reales del corte) ───────────── */
  /* Oblicua · box universal: diagonales en X hacia detrás de las orejas (2), abanico en la nuca (1), triángulo arriba (3) */
  function escOblicua(R) {
    var v = 'nuca', tr = [], C = [NUCA, 1.22];
    [[NUCA - 0.95, 0.5, NUCA + 0.9, 1.82], [NUCA + 0.95, 0.5, NUCA - 0.9, 1.82]].forEach(function (d) {
      tr = tr.concat(lineas(tramos(v, recta([d[0], d[1]], [d[2], d[3]]), 30), [0.02, 0.22], ROJO, 4));
    });
    for (var i = 0; i <= 8; i++) { var ph = NUCA - 0.7 + i * 0.175; tr = tr.concat(lineas(tramos(v, recta(C, [ph, 1.97]), 12), [0.22 + i * 0.02, 0.32 + i * 0.02], '#8E847A', 1.8)); }
    for (var k = 0; k < 5; k++) [-1, 1].forEach(function (sg) { var a = [NUCA + sg * (0.35 + k * 0.12), 0.75 + k * 0.17]; tr = tr.concat(lineas(tramos(v, recta(a, [a[0] + sg * 0.3, a[1] - 0.22]), 8), [0.42 + k * 0.03, 0.5 + k * 0.03], '#8E847A', 1.8)); });
    for (var j = 0; j < 7; j++) { var p0 = NUCA - 0.36 + j * 0.12; tr = tr.concat(lineas(tramos(v, function (u) { return [p0, 0.42 + u * (0.72 - Math.abs(p0 - NUCA) * 0.9)]; }, 10), [0.6 + j * 0.02, 0.7 + j * 0.02], '#8E847A', 1.8)); }
    [[[NUCA, 1.78], '1'], [[NUCA - 0.62, 1.15], '2'], [[NUCA + 0.62, 1.15], '2'], [[NUCA, 0.62], '3']].forEach(function (o) { if (seVe(v, o[0][0], o[0][1])) tr.push(chapa(pr(v, P(o[0][0], o[0][1])), o[1], ROJO, 0.82)); });
    tr.push(rotulo('Partición oblicua en X (box universal)', ROJO, 0.02), rotulo('1 · Nuca en abanico', TINTA, 0.22), rotulo('2 · Secciones diagonales a los lados', TINTA, 0.42), rotulo('3 · Triángulo de arriba', TINTA, 0.6));
    return { v: v, tr: tr };
  }

  /* Ángulos y largos (EU_CALCULO_CAPILAR): el perfil con transportador, escuadra/cartabón, compás y regla en cm */
  function escAngulos(R, calc) {
    var v = 'lateral', tr = [], n = calc.capas.length;
    var atras = pr(v, P(NUCA, Math.PI / 2)), cara = pr(v, P(CARA, Math.PI / 2)), bx = atras[0] - cara[0], by = atras[1] - cara[1], bl = Math.sqrt(bx * bx + by * by) || 1;
    bx /= bl; by /= bl;
    var px = bl / (2 * calc.R), roots = [], tips = [];
    calc.capas.forEach(function (c) { roots.push(pr(v, P(NUCA, Math.max(0.05, Math.min(2.6, c.b))))); });
    tr.push(linea(plano(roots), [0, 0.08], '#5B4B8A', 2.5, { d: 1 }));
    tr.push(rotulo('Compás · curva de la cabeza (R = ' + EU_CALCULO_CAPILAR.fmt(calc.R) + ' cm)', '#5B4B8A', 0));
    calc.capas.forEach(function (c, z) {
      var ta = 0.08 + 0.84 * z / n, tb = 0.08 + 0.84 * (z + 1) / n, d = tb - ta, sx = c.dir[0] * bx, sy = c.dir[0] * by - c.dir[1], sl = Math.sqrt(sx * sx + sy * sy) || 1, l = Math.min(260, c.largo * px), q = roots[z];
      sx /= sl; sy /= sl;
      /* guía fija que rodea el cráneo: el camino (arco + tramo recto) se pasa a la pantalla con la misma escala */
      var pl = null;
      if (c.camino) { pl = []; c.camino.forEach(function (Q) { var vx = Q[0] - c.raiz[0], vy = Q[1] - c.raiz[1]; pl.push(r1(q[0] + px * (vx * bx)), r1(q[1] + px * (vx * by - vy))); }); if (tips[0]) { pl[pl.length - 2] = tips[0][0]; pl[pl.length - 1] = tips[0][1]; } }
      tips.push(pl ? [pl[pl.length - 2], pl[pl.length - 1]] : [r1(q[0] + sx * l), r1(q[1] + sy * l)]);
      /* 8-11-2026 (Fátima, regla 7): en cortes rectos sin elevación cada línea se corta con la misma guía: todas muestran los cm de la guía */
      var cmL = calc.capas.every(function (cc) { return !+cc.ang; }) ? calc.capas[0].largo : c.largo;
      var tz = { k: 'i', x: q[0], y: q[1], dx: r1(sx * 1000) / 1000, dy: r1(sy * 1000) / 1000, l: r1(l), g: c.ang, e: c.escuadra, cm: EU_CALCULO_CAPILAR.fmt(cmL) + ' cm', cpx: r1(px), cc: bx > 0 ? 1 : 0, t: [ta, ta + d * 0.55], c: COL[z % 7], x2: z < n - 1 ? tb + 0.02 : 0 };
      if (pl) tz.pl = pl; tr.push(tz);
      /* como en el frente y el lateral: una línea cada vez; la tijera corta solo la punta (1 o 2 dedos) y aparece su número */
      var tp = tips[z], ext = z < n - 1 ? { x: tb } : {};
      tr.push(tijera(plano([[tp[0] + sy * 16, tp[1] - sx * 16], [tp[0] - sy * 16, tp[1] + sx * 16]]), [ta + d * 0.6, tb], CORTE, R.desg));
      tr.push({ k: 'n', x: tp[0] + 30, y: tp[1] + 26, s: EU_CALCULO_CAPILAR.fmt(c.ang) + '°', ley: 'Línea ' + (z + 1) + ' · ' + EU_CALCULO_CAPILAR.fmt(c.ang) + '° · ' + EU_CALCULO_CAPILAR.fmt(cmL) + ' cm', c: z ? CORTE : VERDE, t: [ta + d * 0.6, 1] });
      tr.push(rotulo('Línea ' + (z + 1) + ' · ' + EU_CALCULO_CAPILAR.fmt(c.ang) + '° · ' + (z && c.guia === 'fija' ? 'se lleva a la guía (línea 1) y se empareja' : (z ? 'guía ' + (c.guia === 'movil' ? 'móvil' : c.guia) + ' · se corta 1 o 2 dedos' : 'guía · ' + (+c.ang ? 'se corta 1 o 2 dedos' : 'a un dedo'))), COL[z % 7], ta, ext));
    });
    tr.push(rotulo('Forma: ' + calc.forma + (rev() ? ' (a validar)' : ''), CORTE, 0.93));
    return { v: v, tr: tr, propia: 1 };   /* 15-11-2026 (Fátima): «Ángulos y largos» (guía móvil) se dibuja como estaba: sus numeritos y cm en las puntas, su transportador; sin lista ni reloj al lado */
  }
  /* Coronilla en triángulo (imagen «en triángulo» de Fátima): triángulo pequeño, base delante sin tocar los laterales
     de la frente y vértice en la coronilla; secciones oblicuas paralelas a un lado */
  var COR_V = [NUCA, 0.5], COR_B1 = [CARA + 1.1, 0.36], COR_B2 = [CARA - 1.1, 0.36];
  function escCoronilla(R) {
    var v = 'cenit', tr = [], g = R.coronilla.g, Vx = COR_V, B1 = COR_B1, B2 = COR_B2;
    [[B1, B2], [B2, Vx], [Vx, B1]].forEach(function (e) { tr = tr.concat(lineas(tramos(v, recta(e[0], e[1]), 26), [0, 0.12], ROJO, 4)); });
    for (var k = 1; k <= 4; k++) {
      var f = k / 5, p0 = recta(B1, B2)(f), p1 = recta(B2, Vx)(1 - f), ta = 0.14 + (k - 1) * 0.21, tb = ta + 0.21, d = tb - ta, c = COL[(k - 1) % 7], ext = k < 4 ? { x: tb } : {};
      var sec = tramos(v, recta(p0, p1), 16);
      tr = tr.concat(lineas(sec, [ta, ta + d * 0.3], '#8E847A', 2.2));
      sec.forEach(function (q) { tr.push(tijera(q, [ta + d * 0.35, tb], CORTE, R.desg, ext)); });
      /* el número aparece cuando la tijera corta esa sección */
      var m = recta(p0, p1)(0.5); if (seVe(v, m[0], m[1])) { var qm = pr(v, P(m[0], m[1])); tr.push({ k: 'n', x: qm[0], y: qm[1] - 16, s: g + '°', ley: 'Sección oblicua ' + k + ' · ' + g + '°', c: c, t: [ta + d * 0.6, 1] }); }
      tr.push(rotulo('Sección oblicua ' + k + ' · ' + g + '°', c, ta, ext));
    }
    tr.push(rotulo('Coronilla · triángulo pequeño', ROJO, 0), regla(0, g, [0.14, 0.3], CORTE, 'Coronilla'));
    return { v: v, tr: tr };
  }
  /* El triángulo visto de atrás: la V que baja del vértice de la coronilla y las secciones en espiga a cada lado de la raya.
     Cada sección lleva el número de su capa (los de atrás, los que pone quien hace el corte) y aparece al cortarla. */
  function escCoronillaAtras(R) {
    var v = 'nuca', tr = [], pila = R.capas.pila, n = Math.max(2, Math.min(6, pila.length));
    [[COR_V, [NUCA + 0.6, 0.3]], [COR_V, [NUCA - 0.6, 0.3]]].forEach(function (e) { tr = tr.concat(lineas(tramos(v, recta(e[0], e[1]), 20), [0, 0.1], ROJO, 4)); });
    tr = tr.concat(lineas(tramos(v, function (u) { return [NUCA, COR_V[1] + u * (1.85 - COR_V[1])]; }, 24), [0.04, 0.12], '#5B4B8A', 3));
    tr.push(rotulo('Vértice de la coronilla · raya central', ROJO, 0));
    for (var k = 0; k < n; k++) {
      var th = COR_V[1] + 0.3 + (n - 1 - k) * (0.85 / (n - 1)), ta = 0.14 + 0.82 * k / n, tb = 0.14 + 0.82 * (k + 1) / n, d = tb - ta, g = pila[k] || 0, ext = k < n - 1 ? { x: tb } : {}, c = COL[k % 7];
      [1, -1].forEach(function (sg) {
        var a = [NUCA + sg * 0.85, th - 0.2], b = [NUCA + sg * 0.03, th + 0.06], sec = tramos(v, recta(a, b), 14);
        tr = tr.concat(lineas(sec, [ta, ta + d * 0.3], '#8E847A', 2.2));
        sec.forEach(function (q) { tr.push(tijera(q, [ta + d * 0.35, tb], CORTE, R.desg, ext)); });
        if (seVe(v, a[0], a[1])) { var qa = pr(v, P(a[0], a[1])); tr.push({ k: 'n', x: qa[0] + sg * 18, y: qa[1], s: g + '°', ley: 'Coronilla · sección ' + (k + 1) + ' · ' + g + '°', c: k ? CORTE : VERDE, t: [ta + d * 0.6, 1] }); }
      });
      tr.push(rotulo('Sección ' + (k + 1) + ' en espiga · ' + g + '°' + (k ? '' : ' · abajo'), c, ta, ext));
    }
    return { v: v, tr: tr };
  }
  /* Después de los laterales: se empareja a 0° (0° = hacia el suelo, sin elevar). El mechón de delante cae a 0° hasta la guía;
     un mechón de atrás se peina hacia delante, también cayendo a 0°, hasta la misma punta, y se corta solo lo que sobra. */
  function escEmparejar(R) {
    var v = 'lateral', tr = [], yG = ALTURAS[R.altura].y, red = R.emparejar === 'atras';
    if (R.nivelar) yG = yBase(R) + (FORMA_Y[lineaDe(R)] || FORMA_Y.recta)(1);   /* 30-10-2026: nivelado → la línea que quedó atrás */
    tr = tr.concat(lineas(tramos(v, function (u) { return [DER + 0.12, u * 1.62]; }, 30), [0, 0.1], '#2C6FD1', 4));
    tr.push(rotulo('División de oreja a oreja', '#2C6FD1', 0));
    /* delante: cae a 0° hasta la guía */
    var aF = P(DER - 0.4, 0.8), tip = V3(1.08, yG, aF.z + 0.1), qT = pr(v, tip);
    tr.push(linea(bezier(v, aF, V3((aF.x + tip.x) / 2 + 0.08, (aF.y + tip.y) / 2, (aF.z + tip.z) / 2), tip, 16), [0.08, 0.24], VERDE, 3));
    tr.push(chapa([qT[0] - 26, qT[1]], '0°', VERDE, 0.2), rotulo('Delante · 0°, cae al suelo hasta la guía', VERDE, 0.08));
    var aB = P(DER + 0.5, 0.85);
    /* 30-10-2026 (Fátima: «ya cortaste atrás, comienzas adelante y para terminar emparejas con el que quedó atrás; no puedes volver
       a cortar lo de atrás»): en todos los cortes el de delante se peina hacia atrás y solo se corta su punta. Antes, por defecto,
       el mechón de atrás se peinaba hacia delante y se volvía a cortar (quedaba trasquilado). */
    if (R.emparejar !== 'no') {
      /* emparejar atrás (corte redondo): atrás cae a 0°; el de delante se peina hacia atrás a 0°, sin elevar, y se une */
      var tA = V3(aB.x + 0.06, yG, aB.z - 0.05), qA = pr(v, tA), tF = V3(tA.x + 0.03, yG - 0.06, tA.z + 0.04);
      tr.push(linea(bezier(v, aB, V3((aB.x + tA.x) / 2 + 0.08, (aB.y + tA.y) / 2, (aB.z + tA.z) / 2), tA, 16), [0.28, 0.44], '#8E847A', 3));
      tr.push(chapa([qA[0] + 26, qA[1]], '0°', '#8E847A', 0.4), rotulo('Atrás · 0°, cae al suelo', '#8E847A', 0.28));
      var cF = V3((aF.x + tF.x) / 2 + 0.12, (aF.y + tF.y) / 2 - 0.05, (aF.z + tF.z) / 2);
      tr.push(linea(bezier(v, aF, cF, tF, 22), [0.46, 0.62], ROJO, 3), rotulo('Mechón de delante peinado hacia atrás a 0°, sin elevar', ROJO, 0.46));
      tr.push(tijera(plano([[qA[0] - 22, qA[1]], [qA[0] + 22, qA[1]]]), [0.66, 0.92], CORTE, false));
      tr.push(chapa([qA[0], qA[1] + 26], '=', CORTE, 0.82), rotulo('Se empareja con el de atrás: ' + (red ? 'corte redondo' : 'se corta solo la punta de delante'), CORTE, 0.66));
      return { v: v, tr: tr };
    }
    /* emparejar delante: el de atrás se peina hacia delante, cayendo a 0°, sin elevar */
    var tB = V3(tip.x + 0.03, yG - 0.06, tip.z - 0.04), cB = V3((aB.x + tB.x) / 2 + 0.12, (aB.y + tB.y) / 2 - 0.05, (aB.z + tB.z) / 2);
    tr.push(linea(bezier(v, aB, cB, tB, 22), [0.28, 0.56], ROJO, 3), chapa(pr(v, aB), 'atrás', ROJO, 0.28));
    tr.push(rotulo('Mechón de atrás peinado hacia delante a 0°, sin elevar', ROJO, 0.28));
    var qB = pr(v, tB);
    tr.push(chapa([qB[0] + 26, qB[1] + 6], '0°', ROJO, 0.5));
    /* se corta solo la punta que sobra, a la altura de la guía */
    tr.push(tijera(plano([[qT[0] - 22, qT[1]], [qT[0] + 22, qT[1]]]), [0.64, 0.92], CORTE, false));
    tr.push(chapa([qT[0], qT[1] + 26], '=', CORTE, 0.82), rotulo('Se empareja con el de delante: se corta solo la punta que sobra', CORTE, 0.64));
    return { v: v, tr: tr };
  }

  /* Error común en cabello liso extremo (Fátima): en vertical deja trasquilado; todas las capas se cortan en horizontal */
  function escErrorLiso(R) {
    var v = 'nuca', tr = [];
    tr = tr.concat(lineas(tramos(v, function (u) { return [NUCA, 0.7 + u * 1.15]; }, 20), [0, 0.06], '#5B4B8A', 3));
    /* así no: secciones verticales y tijera en vertical */
    for (var k = 0; k < 4; k++) {
      var ph = NUCA - 0.16 - k * 0.2, ta = 0.06 + k * 0.07, sec = tramos(v, function (u) { return [ph, 0.85 + u * 0.95]; }, 14);
      tr = tr.concat(lineas(sec, [ta, ta + 0.05], ROJO, 2.4));
      sec.forEach(function (q) { tr.push(tijera(q, [ta + 0.05, ta + 0.1], ROJO, false, { x: 0.5 })); });
    }
    var qn = pr(v, P(NUCA - 0.45, 0.75)); tr.push(chapa(qn, 'NO', ROJO, 0.06));
    tr.push(rotulo('Así no: en liso extremo, cortar en vertical deja trasquilado', ROJO, 0.06, { x: 0.5 }));
    /* así sí: todas las capas en horizontal, de abajo arriba */
    for (var h = 0; h < 5; h++) {
      var th = 1.75 - h * 0.2, tb0 = 0.5 + h * 0.09, sh = tramos(v, function (u) { return [NUCA + 0.08 + u * 0.85, th]; }, 14);
      tr = tr.concat(lineas(sh, [tb0, tb0 + 0.04], VERDE, 2.6));
      sh.forEach(function (q) { tr.push(tijera(q, [tb0 + 0.04, tb0 + 0.09], CORTE, false)); });
    }
    var qs = pr(v, P(NUCA + 0.45, 0.75)); tr.push(chapa(qs, 'SÍ', VERDE, 0.5));
    tr.push(rotulo('Así sí: liso extremo, todas las capas en horizontal, de abajo arriba', VERDE, 0.5));
    return { v: v, tr: tr };
  }

  /* Error común en cabello mixto u ondulado (Fátima, 15-10-2026): en horizontal queda trasquilado; se corta en vertical (espejo de escErrorLiso) */
  function escErrorMixto(R) {
    var v = 'nuca', tr = [];
    tr = tr.concat(lineas(tramos(v, function (u) { return [NUCA, 0.7 + u * 1.15]; }, 20), [0, 0.06], '#5B4B8A', 3));
    /* así no: secciones horizontales y tijera en horizontal */
    for (var h = 0; h < 4; h++) {
      var th = 1.75 - h * 0.22, ta = 0.06 + h * 0.07, sh = tramos(v, function (u) { return [NUCA - 0.08 - u * 0.85, th]; }, 14);
      tr = tr.concat(lineas(sh, [ta, ta + 0.05], ROJO, 2.4));
      sh.forEach(function (q) { tr.push(tijera(q, [ta + 0.05, ta + 0.1], ROJO, false, { x: 0.5 })); });
    }
    var qn = pr(v, P(NUCA - 0.45, 0.75)); tr.push(chapa(qn, 'NO', ROJO, 0.06));
    tr.push(rotulo('Así no: en cabello mixto u ondulado, cortar en horizontal deja trasquilado', ROJO, 0.06, { x: 0.5 }));
    /* así sí: secciones verticales, de abajo arriba */
    for (var k = 0; k < 5; k++) {
      var ph = NUCA + 0.16 + k * 0.17, tb0 = 0.5 + k * 0.09, sec = tramos(v, function (u) { return [ph, 0.85 + u * 0.95]; }, 14);
      tr = tr.concat(lineas(sec, [tb0, tb0 + 0.04], VERDE, 2.6));
      sec.forEach(function (q) { tr.push(tijera(q, [tb0 + 0.04, tb0 + 0.09], CORTE, false)); });
    }
    var qs = pr(v, P(NUCA + 0.45, 0.75)); tr.push(chapa(qs, 'SÍ', VERDE, 0.5));
    tr.push(rotulo('Así sí: cabello mixto u ondulado, secciones en vertical', VERDE, 0.5));
    return { v: v, tr: tr };
  }

  /* Corte libre: cada capa con su elevación (0–225°). Lo que no se elige, va por defecto y se dice. */
  function libre(o) {
    o = o || {};
    var capas = (o.capas || [0]).map(function (g) { return Math.max(0, Math.min(225, +g || 0)); }).slice(0, 12);
    var frente = (o.frente && o.frente.length ? o.frente : capas).map(function (g) { return Math.max(0, Math.min(225, +g || 0)); });
    var part = o.part || 'vertical', liso = part === 'horizontal';
    return {
      id: 'libre', libre: true, n: o.n || 'Mi corte', fam: '', cab: liso ? 'liso_extremo' : '', liso: liso,
      desg: o.acabado === 'desgrafilado', altura: ALTURAS[o.altura] ? o.altura : 'nariz', fuenteAltura: 'Fátima',
      /* 30-10-2026 (Fátima: «no hay guía fija; las guías salen del tipo de corte»): sin altura elegida, delante no se saca guía a una
         altura: se empareja con la línea de atrás (antes se ponía «bajo la nariz» por defecto) */
      nivelar: !ALTURAS[o.altura],
      punto: o.acabado === 'desgrafilado' && o.punto !== false ? [1.05, -2.15, -0.30] : null,
      forma: o.lineaFrente === 'recta' ? 'recto' : 'arco', linea: o.linea || '', oblicua: part === 'oblicua',
      guia: { part: part, g: capas[0], texto: o.texto || '' },
      capas: { part: part === 'oblicua' ? 'horizontal' : part, pila: capas, texto: '' },
      frente: { part: part, pila: frente, dir: 'Hacia el rostro', texto: '' },
      lateral: { pila: (o.lateral && o.lateral.length ? o.lateral : frente).map(function (g) { return Math.max(0, Math.min(225, +g || 0)); }) },
      emparejar: o.emparejar === 'atras' || o.emparejar === 'no' ? o.emparejar : 'delante',
      guias: (o.guias || []).slice(), ref: o.ref === 'suelo' ? 'suelo' : 'craneo', medidas: o.medidas || null,
      fleco: o.fleco === 'lado' || o.fleco === 'pollina' ? o.fleco : '',
      flecoForma: o.fleco === 'cortina' ? 'cortina' : '',
      flecoAltura: ALTURAS[o.flecoAltura] ? o.flecoAltura : '',
      flecoLinea: FORMA_Y[o.flecoLinea] ? o.flecoLinea : '',
      flecoPila: (o.flecoCapas || []).map(function (g) { return Math.max(0, Math.min(225, +g || 0)); }),
      coronilla: o.coronilla ? { g: Math.max(0, Math.min(225, +o.coronillaG || Math.max.apply(null, capas))) } : null
    };
  }

  function txt(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  /* Fátima, 10-10-2026 · CÓMO QUEDA el corte, antes y después, dando la vuelta a la cabeza (atrás, lateral, frente).
     El cabello largo (antes), la tijera siguiendo la línea del corte y el cabello cortado (después) con su sombreado.
     La forma sale de la línea del corte: recta (cuadrado), redonda, en U, en V, en A o en diagonal. */
  var FORMA_Y = { recta: function () { return 0; }, redondeada: function (d) { return 0.5 * d * d; }, u: function (d) { return 1.05 * Math.pow(d, 1.6); }, v: function (d) { return 0.9 * d; },
    a: function (d) { return -0.5 * d; }, diag_delante: function (d) { return -0.6 * d; }, diag_atras: function (d) { return 0.6 * d; } };
  FORMA_Y.semi_u = function (d) { return 0.5 * FORMA_Y.u(d); }; FORMA_Y.semi_v = function (d) { return 0.5 * FORMA_Y.v(d); }; FORMA_Y.semirredondo = function (d) { return 0.5 * FORMA_Y.redondeada(d); };   /* 26-11-2026: semi = la mitad de honda */
  function lineaDe(R) {
    if (FORMA_Y[R.linea]) return R.linea;
    var n = ' ' + String(R.n || '').toLowerCase() + ' ';
    if (/ en v |\bv\b/.test(n)) return 'v'; if (/redond| en u /.test(n)) return 'redondeada'; if (/ en a |invertid/.test(n)) return 'a';
    return 'recta';
  }
  /* Cortos de dama (19-10-2026, Fátima: «crea los cortes cortos que hay en Guías 3D»): el resultado sale corto, con la forma de su ficha.
     nuca: cuánto baja el cabello de la nuca por debajo del nacimiento; fleco: 'corto' (sobre la frente), 'cejas' (flequillo largo a la ceja)
     o 'no'; lado: hasta dónde llega junto a la cara. Sacado de las fichas de EU_CORTES («guía en la nuca pegada al nacimiento»,
     «la nuca guarda largo», «flequillo largo a la altura de la ceja»); los largos son a validar por Fátima. */
  var CORTOS = {
    pixie: { nuca: 0.05, fleco: 'corto', lado: 'ojo' },
    pixie_desfilado: { nuca: 0.05, fleco: 'corto', lado: 'ojo' },
    garzon: { nuca: 0.15, fleco: 'cejas', lado: 'nariz' },
    mixie: { nuca: 0.5, fleco: 'corto', lado: 'nariz' },
    box: { nuca: 0.3, fleco: 'no', lado: 'labio' }
  };
  function cortoDe(R) {
    if (CORTOS[R.id]) return CORTOS[R.id];
    var n = String(R.n || '').toLowerCase();
    if (/\(corto\)/.test(n)) return null;   /* las variantes «(corto)» a 0° tienen su propio largo */
    if (/pixie/.test(n)) return CORTOS.pixie; if (/garz[oó]n/.test(n)) return CORTOS.garzon; if (/mixie/.test(n)) return CORTOS.mixie; if (/\bbox\b/.test(n)) return CORTOS.box;
    return R.fam === 'cortos' ? CORTOS.pixie : null;
  }
  /* 31-10-2026 (Fátima: «no todos los cortes son de 20 cm; el maniquí hace cortes largos y cortos»): sin medidas de la clienta, el largo
     de la guía sale del propio corte: de la nuca hasta donde termina el cabello de atrás (yBase), en cm con el radio del maniquí */
  function medDe(R) {
    var CC = window.EU_CALCULO_CAPILAR, m = CC && CC.medidas ? Object.assign({}, CC.medidas(), R.medidas || {}) : null; if (!m) return R.medidas || null;
    if (m.estandar && !(R.medidas && +R.medidas.guia)) { try { m.guia = Math.max(1, Math.round((P(NUCA, 1.92).y - yBase(R)) * m.contorno / (2 * Math.PI) * 10) / 10); } catch (e) { } }
    return m;
  }
  /* hasta dónde llega el cabello de atrás en el resultado */
  function yBase(R) {
    var C = cortoDe(R); if (C) return ALTURAS.labio.y - C.nuca;   /* el nacimiento de la nuca del maniquí queda a la altura del labio */
    if (R.largo && ALTURAS[R.largo]) return ALTURAS[R.largo].y;   /* 26-10-2026: cortes rectos largos (más abajo del hombro) */
    var todo0 = !((R.capas && R.capas.pila) || []).some(function (g) { return +g > 0; });
    return todo0 && /\(corto\)/i.test(R.n || '') ? ALTURAS.barbilla.y : todo0 ? ALTURAS.cuello.y : -1.45;
  }
  /* Fátima, 19-10-2026 (su imagen «para dibujar en el maniquí 5»: «se debe ver así»): en los cortes cortos, cómo queda de lado y atrás
     dibujado como su lámina: el cabello corto pegado a la cabeza en mechones con textura, la oreja descubierta (curva por encima),
     el flequillo hacia la cara y la nuca que baja en punta sobre el cuello, sombreada. Largos a validar por Fátima.
     2.ª corrección (Fátima: «se ve trasquilado»): más cabello, puntas emparejadas en las orillas, nuca en forma cuadrada sobre el cuello
     y de frente el cabello hasta las cejas */
  function escQuedaCorto(R, v, CT) {
    var tr = [], tips = [], YB = yBase(R), n = 0, ph, yOA = P(DER - 0.05, 1.56).y, yOM = P(DER - 0.05, 1.72).y, aE = Math.abs(Math.atan2(Math.sin(DER - 0.05 - NUCA), Math.cos(DER - 0.05 - NUCA)));   /* alto y medio de la oreja, ángulo de la oreja */
    function ang(q) { return Math.abs(Math.atan2(Math.sin(q - NUCA), Math.cos(q - NUCA))); }
    for (ph = -Math.PI; ph < Math.PI; ph += 0.016) {
      var a = ang(ph), jit = 0, lado = Math.sin(ph - NUCA) >= 0 ? 1 : -1, pts = [], th, thC, ext = null;
      if (!seVe(v, ph, 0.9) && !seVe(v, ph, 1.3)) { n++; continue; }
      /* curva por encima de la oreja: la misma del «Pixie corto · curva por encima de la oreja» (centro, ancho y alto) */
      var dO = Math.min(Math.abs(Math.atan2(Math.sin(ph - (DER - 0.05)), Math.cos(ph - (DER - 0.05)))), Math.abs(Math.atan2(Math.sin(ph - (IZQ + 0.05)), Math.cos(ph - (IZQ + 0.05)))));
      if (a < 1.3) thC = 1.5;                                                     /* nuca y detrás de la oreja: siguen hacia el cuello */
      else thC = 1.95;
      /* línea del corte de lado, seguida y pareja: detrás de la oreja a media oreja, curva por encima de la oreja
         (la misma U del «Pixie corto · curva por encima de la oreja») y delante sube hasta las cejas */
      var dE = a - aE, yL = a < 1.3 ? -9 : Math.abs(dE) < 0.28 ? yOA + (yOM - yOA) * Math.pow(Math.abs(dE) / 0.28, 2) : dE < 0 ? yOM : yOM + (ALTURAS.cejas.y + 0.02 - yOM) * Math.min(1, (dE - 0.28) / 0.4);
      var sw = a > 2.05 ? lado * 0.06 : a > 0.95 ? lado * 0.04 : 0;               /* el mechón se peina hacia delante */
      function pH(t2) { var u2 = t2 / thC; return P(ph + sw * u2 * u2, t2, 1.08 + 0.06 * Math.sin(Math.PI * Math.min(1, u2 * 1.2))); }
      for (th = 0.06; th <= thC + 1e-6; th += 0.07) {
        if (pH(th).y < yL) {   /* las puntas se emparejan: el último punto cae justo en la línea del corte */
          var lo3 = th - 0.07, hi3 = th; for (var b3 = 0; b3 < 12; b3++) { var m3 = (lo3 + hi3) / 2; if (pH(m3).y < yL) hi3 = m3; else lo3 = m3; }
          if (pts.length) pts.push(pr(v, pH(lo3))); break;
        }
        if (seVe(v, ph + sw * th / thC, th)) pts.push(pr(v, pH(th)));
      }
      if (a < 1.3) {                                                              /* nuca cuadrada: baja recta sobre el cuello y termina en línea */
        var f = 1 - a / 1.3, p1 = P(ph, 1.5, 1.08), yE = f > 0.3 ? YB - 0.4 : YB + 0.2 - 0.6 * (f / 0.3), sq = 0.62 + 0.38 * (1 - f);
        for (var s2 = 1; s2 <= 5; s2++) { var w = s2 / 5; pts.push(pr(v, V3(p1.x * (1 + (sq - 1) * w), p1.y + (yE - p1.y) * w, p1.z * (1 + (sq - 1) * w * 0.6)))); }
        ext = pts[pts.length - 1];
      }
      if (pts.length > 1) {
        var t0 = 0.08 + 0.5 * (n % 11) / 11;
        tr.push(linea(plano(pts), [t0, t0 + 0.2], '#2E1C12', 6));   /* base tupida: sin huecos */
        if (n % 3 === 1) tr.push(linea(plano(pts), [t0 + 0.02, t0 + 0.22], '#7A5236', 1.6));   /* mechones con textura */
        if (n % 7 === 1) tr.push(linea(plano(pts.slice(1)), [t0 + 0.1, t0 + 0.3], 'rgba(255,236,214,0.35)', 1.3));
        if (ext && seVe(v, ph, 1.3)) tips.push(ext);
      }
      n++;
    }
    /* sombreado de la nuca: rayitas cruzadas junto a las puntas, como en su lámina */
    tips.sort(function (p, q) { return p[0] - q[0]; });
    tips.forEach(function (p, i) { if (i % 4) return; var h = 16, d = 6; tr.push(linea(plano([[p[0] - d, p[1] - h], [p[0] + d, p[1]]]), [0.7, 0.85], '#2B2620', 1.3), linea(plano([[p[0] + d, p[1] - h], [p[0] - d, p[1]]]), [0.7, 0.85], '#2B2620', 1.3)); });
    if (tips.length > 2) tr.push(tijera(plano(tips), [0.72, 0.9], CORTE, R.desg));
    tr.push(rotulo(v === 'lateral' ? 'Cabello corto, tupido; de frente hasta las cejas' : 'Cabello corto, tupido, pegado a la cabeza', TINTA, 0.05));
    if (v === 'lateral') tr.push(rotulo('La oreja queda descubierta: curva por encima', TINTA, 0.35));
    tr.push(rotulo('La nuca termina en forma cuadrada sobre el cuello, puntas emparejadas', CORTE, 0.6), rotulo('Largos: a validar por Fátima', '#8A6D3B', 0.85));
    return { v: v, tr: tr, banda: 1 };
  }
  /* 25-10-2026 · cuánto más arriba termina cada capa respecto a la guía, peinada en su caída natural: el cabello baja por el cráneo
     hasta la nuca y desde ahí cuelga (b = ángulo de la raíz en el perfil, largo en cm, de EU_CALCULO_CAPILAR); el maniquí tiene el
     radio de la cabeza como unidad. null si todo va a 0° o no hay calculadora. */
  function difCapas(pl, R) {
    var CC = window.EU_CALCULO_CAPILAR; if (!CC || !CC.calcular || !(pl || []).some(function (g) { return +g > 0; })) return null;
    var med = CC.medidas ? medDe(R) : null, cq = null;
    try { cq = CC.calcular({ capas: pl, guias: R.guias, ref: R.ref }, med); } catch (e) { cq = null; }
    var cs = cq && cq.capas || []; if (cs.length < 2) return null;
    var Rc = med ? med.contorno / (2 * Math.PI) : 8.9, b0 = cs[0].b;
    function fin(c) { var arco = Rc * Math.max(0, b0 - c.b); return c.largo <= arco ? Rc * Math.cos(c.b + c.largo / Rc) : Rc * Math.cos(b0) - (c.largo - arco); }
    var f0 = fin(cs[0]);
    return cs.map(function (c, i) { return { g: c.ang, t: i ? Math.max(0, (fin(c) - f0) / Rc) : 0 }; });
  }
  /* 25-10-2026 (Fátima, con su captura de «Línea por línea · atrás»: «así se debe visualizar; cuando el sistema ya realiza las capas se
     visualizan las líneas de cada capa; así de frente, dónde cae la primera capa, la segunda y la tercera, a la elevación que se le
     dio»): el resultado de los cortes con elevación, dibujado como esa escena. Cada capa sale de su partición en líneas finas que
     caen peinadas hasta su largo; donde termina cada capa, una línea de su color con «capa · grados». Sin tijera ni marcas encima. */
  function escQuedaLineas(R, v) {
    var tr = [], frente = v === 'frente', lin = lineaDe(R), FY = FORMA_Y[lin], YB = yBase(R), A = ALTURAS[R.altura] || ALTURAS.nariz, PELO = '#5A3A26';
    var pila = (frente && R.frente.pila.length ? R.frente.pila : R.capas.pila) || [0];
    /* 8-11-2026 (Fátima: «de lado separa lo que ya está cortado atrás de la parte lateral, de oreja a oreja; atrás se hizo una técnica,
       adelante se hace otra»): de lado, detrás de la línea de oreja a oreja lo de atrás ya está cortado (quieto, con sus capas) y
       delante se corta solo el lateral, con sus propias capas (las mismas que la escena del lateral) */
    var lat = v === 'lateral', pilaB = pila;
    if (lat) pila = (R.lateral && R.lateral.pila.length) ? R.lateral.pila : (R.frente.pila.length ? R.frente.pila : R.capas.pila);
    function delante(ph) { return Math.abs(Math.atan2(Math.sin(ph - NUCA), Math.cos(ph - NUCA))) > Math.PI / 2 - 0.12; }
    var n = Math.max(1, Math.min(7, pila.length)), dif = difCapas(pila, R) || [];
    function y0(ph) {
      var dd = Math.abs(Math.atan2(Math.sin(ph - NUCA), Math.cos(ph - NUCA))) / Math.PI, y = YB + FY(dd);
      /* de frente: la guía se nivela con el largo de atrás (R.nivelar) o se saca a su altura, más larga hacia atrás */
      /* 26-11-2026 (Fátima): con la guía del frente a una altura, «Cómo queda» de frente y de lado (delante de la línea de oreja a oreja)
         termina en esa altura y con su forma, igual que «El frente» y «Línea por línea» (antes se recortaba a la línea de atrás y de
         frente el cabello quedaba más corto que la guía) */
      if ((frente || (lat && delante(ph))) && !R.nivelar) {
        var ad = Math.min(1, Math.abs(Math.atan2(Math.sin(ph - CARA), Math.cos(ph - CARA))) / 1.2), yF = A.y - (R.forma === 'recto' ? 0 : 0.95 * Math.pow(ad, 1.35));
        /* de lado (Fátima: «adelante queda más largo, pero emparejado hacia atrás: una forma como en triángulo»): de la línea de oreja a
           oreja (largo de atrás) a la cara (largo de la guía), en diagonal, sin escalón */
        if (lat) { var sF = Math.max(0, Math.min(1, (Math.abs(Math.atan2(Math.sin(ph - NUCA), Math.cos(ph - NUCA))) - Math.PI / 2) / (Math.PI / 2))); yF = y + (yF - y) * sF; }
        y = yF;
      }
      return y;
    }
    /* 26-10-2026 (Fátima: «ese corte es redondo, no cuadrado»): en línea recta, atrás y de lado, donde termina cada capa se ve una
       línea recta y horizontal (como yPlano de escQueda); antes la misma altura sobre la cabeza redonda se veía en arco, redonda */
    /* 8-11-2026 (Fátima: «de lado se ve más corto; atrás, de lado y delante al mismo nivel, emparejado»): la referencia es el punto que
       mira a la cámara (atrás, el centro de la nuca; de lado, el lado de la oreja): antes de lado se tomaba la nuca, en el borde lejano
       de la cabeza, y por la perspectiva el cabello de lado quedaba más corto que el de atrás */
    var Pc1 = v === 'lateral' ? P(seVe(v, DER, 1.35) ? DER : IZQ, 1.35, 1.05) : P(NUCA, 1.35, 1.05);
    function yRecta(ph, y) {
      if (lin !== 'recta' || frente) return y;
      var b = P(ph, 1.35, 1.05), obj = pr(v, V3(Pc1.x * 1.03, y, Pc1.z * 1.03))[1], lo = y - 2, hi = Math.max(y, b.y);
      for (var it = 0; it < 22; it++) { var m = (lo + hi) / 2; if (pr(v, V3(b.x * 1.03, m, b.z * 1.03))[1] > obj) lo = m; else hi = m; }
      return (lo + hi) / 2;
    }
    function dentro(ph) {
      var dc = Math.abs(Math.atan2(Math.sin(ph - CARA), Math.cos(ph - CARA))), dn = Math.abs(Math.atan2(Math.sin(ph - NUCA), Math.cos(ph - NUCA)));
      return frente ? dc < 1.25 && dc > 0.05 : v === 'nuca' ? dn < 1.15 : dc > 0.5;
    }
    /* 25-10-2026 (Fátima: «se tiene que ver la técnica: la tijera cortando y la elevación con el reloj, como las otras animaciones; los
       botones no pueden tapar el resultado»; «en capas no se corta en horizontal: en vertical, salvo liso extremo»): en cada capa,
       primero el mechón llevado a su elevación con el reloj (transportador) y la tijera que corta la punta; después el cabello de esa
       capa cae a su largo. Las secciones van en vertical (en liso extremo, en horizontal). Sin etiquetas encima del cabello. */
    /* 26-10-2026 (Fátima: «se visualizan demasiado rápidas»; «no reflejan las líneas de cada mechón que se está agarrando al
       movimiento de esa elevación»; «mechón uno, mechón dos, mechón tres»): cada capa se corta MECHÓN POR MECHÓN, uno detrás de
       otro: el mechón (entre dos líneas de sección) se agarra y sube a su elevación con su reloj, la tijera lo corta y cae a su
       largo; después el siguiente. Como mucho 4 mechones por capa (se juntan secciones vecinas). La escena dura lo que piden sus
       mechones (MS por mechón, `dur`), así el libro, el curso y Guías 3D no la aceleran. */
    var ANCHO = 0.35, PORLADO = 2, MS = 3000, totM = 0;
    function rel(ph) { return Math.atan2(Math.sin(ph - (frente ? CARA : NUCA)), Math.cos(ph - (frente ? CARA : NUCA))); }
    /* 1 · los cabellos de cada capa, repartidos en mechones por las líneas de sección; un mechón nunca cruza la raya
       (hasta PORLADO mechones a cada lado). Las capas que no se ven desde esta vista no ocupan tiempo. */
    var CAPAS = [];
    for (var z0 = 0; z0 < n; z0++) {
      var th0 = frente ? 0.16 + z0 * (0.7 / n) : thCapa(z0, n), bins = {}, grupos = [], lados = [];
      for (var ph0 = -Math.PI; ph0 < Math.PI; ph0 += frente ? 0.025 : 0.045) {   /* 26-10-2026 (Fátima: «agrega más cabello, se ve pelona en el frente»): de frente, el doble de cabellos */
        if (!dentro(ph0) || !seVe(v, ph0, th0) || (lat && !delante(ph0))) continue;
        var bk = Math.floor(rel(ph0) / ANCHO); (bins[bk] = bins[bk] || []).push(ph0);
      }
      [function (k) { return k < 0; }, function (k) { return k >= 0; }].forEach(function (deLado, ld) {
        var ks = Object.keys(bins).map(Number).filter(deLado).sort(function (p, q) { return ld ? p - q : q - p; });
        var porG = Math.max(1, Math.ceil(ks.length / PORLADO)), gs = [];
        ks.forEach(function (bk, i) { var gi = Math.floor(i / porG); gs[gi] = (gs[gi] || []).concat(bins[bk]); });
        grupos = grupos.concat(gs); gs.forEach(function (x, gi) { lados.push([ld, gi]); });
      });
      if (grupos.length) CAPAS.push({ z: z0, th: th0, grupos: grupos, lados: lados });
    }
    var dt0 = 0.88 / Math.max(1, CAPAS.length), puestasQ = [];
    /* 1-12-2026 (Fátima: «primero se corta de un lado y, desde esa misma guía, se lleva la secuencia continuada, mechón a mechón»;
       «esas escenas salen muy dislocadas»): atrás y de lado, en secciones verticales, el corte va SECCIÓN POR SECCIÓN: se empieza
       junto a la guía (atrás, la raya; de lado, la línea de oreja a oreja), en esa sección se cortan sus mechones de abajo arriba, y
       se sigue con la sección de al lado; primero un lado entero y después el otro. Antes iba capa por capa, saltando de un lado al
       otro. Los mechones, sus elevaciones y la duración no cambian; de frente y en liso extremo, como estaba. */
    var ORDEN = null;
    if (!R.liso && !frente) {
      var tareas = [];
      CAPAS.forEach(function (CP, ic) { CP.lados.forEach(function (ls, j) { tareas.push({ ic: ic, j: j, l: ls[0], s: ls[1], z: CP.z }); }); });
      tareas.sort(function (p, q) { return p.l - q.l || p.s - q.s || p.z - q.z; });
      var wT = 0.88 / Math.max(1, tareas.length); ORDEN = {};
      tareas.forEach(function (t, k) { ORDEN[t.ic + ':' + t.j] = { s0: 0.04 + wT * k, w: wT }; });
    }
    /* 24-11-2026 (Fátima: «atrás el corte debe verse limpio, sin números arriba, como capitas, con el contorno de cada capa donde cae
       el cabello cortado, como se ve de frente»): en la vista de atrás (secciones verticales), al terminar de cortar se quitan la raya y
       las secciones y el cabello queda en capas, cada una encima de la de abajo y terminando en su línea de color. El corte mechón a
       mechón, el reloj y la lista del lado no cambian. */
    /* 24-11-2026 (Fátima: «ponlo así de lado y de frente; el cabello debe empezar recogido, sacar el mechón, cortar con el transportador
       y que caiga; no dos tipos de cabello»): el resultado limpio en capitas va también de lado y de frente; el cabello que aún no se ha
       cortado está recogido hacia la coronilla con una pinza y cada mechón se suelta cuando le toca; el mechón que se lleva a su
       elevación es cabello (castaño, con el borde del color de su capa), el mismo que después cae y se queda. */
    var limpia = !R.liso, T_LIMPIO = 0.93, capaPts = {}, capaPtsB = {}, tSuelta = 0, BASE = [];
    function hebra(f, t, ex) { tr.push(mechon(f, t, c0, 2.8, ex), mechon(f, t, PELO, 1.9, ex)); }
    var c0 = TINTA;
    function recogido(ph, thR, z, hasta) {   /* cabello peinado hacia arriba, recogido en la coronilla hasta que se suelta su mechón */
      var q = []; for (var t3 = thR; t3 >= 0.1; t3 -= 0.07) { if (seVe(v, ph, t3)) q.push(pr(v, P(ph, t3, 1.05 + 0.004 * z))); }
      if (q.length > 1) tr.unshift(linea(plano(q), [0, 0.02], '#6B4A33', 1.2, { x: hasta }));
    }
    /* las líneas se cortan donde hay un salto (no se unen por encima de la cara) */
    function tramosDe(q, gap) { q.sort(function (p, r) { return p[0] - r[0]; }); var o = [], t = []; q.forEach(function (x) { if (t.length && x[0] - t[t.length - 1][0] > gap) { o.push(t); t = []; } t.push(x); }); if (t.length) o.push(t); return o.filter(function (x) { return x.length > 1; }); }
    CAPAS.forEach(function (CP, ic) {
      var z = CP.z, g = pila[z] || 0, c = COL[z % 7], ta = 0.04 + dt0 * ic, th = CP.th, grupos = CP.grupos;
      var M = grupos.length, cortCapa = []; totM += M;
      var wL = dt0 / M;
      grupos.forEach(function (lst, j) {
        var O = ORDEN && ORDEN[ic + ':' + j], w = O ? O.w : wL, s0 = O ? O.s0 : ta + w * j, tSube = [s0, s0 + w * 0.35], tCorta = [s0 + w * 0.35, s0 + w * 0.6], tCae = [s0 + w * 0.6, s0 + w], cortes = [], puntas = [];
        /* 26-10-2026 (Fátima, «paracludes»: «saca cada mechón vertical, se visualiza horizontal; corta en vertical, no en horizontal;
           no confundas al alumno»): salvo liso extremo, el mechón que se agarra es una sección VERTICAL (raíces una debajo de otra
           en la línea de sección del centro del grupo), sube a su elevación y la tijera corta en una línea vertical. */
        var vert = !R.liso, phC = lst[Math.floor(lst.length / 2)], colTh = [];
        if (vert) { var hc = (frente ? 1 : -1) * 0.5; for (var ci = 0; ci <= 9; ci++) { var tc = th + hc * ci / 9; if (tc > 0.08 && tc < 2.0 && seVe(v, phC, tc)) colTh.push(tc); } if (colTh.length < 2) vert = false; }
        /* 26-10-2026 (Fátima: «divide de oreja a oreja y echa ese cabello hacia la cara; saca cada mechón vertical, no en abanico;
           atrás, todo en partes verticales»): en secciones verticales el mechón se eleva en el plano vertical que mira a la vista
           (de frente, hacia la cara; atrás, hacia atrás), todos sus cabellos paralelos: así se ve vertical y no en abanico. */
        function dirV(a, gg) {
          /* 1-12-2026 (Fátima: «atrás y de lado el mechón no se lleva a la elevación correspondiente»): atrás y de lado el mechón sube en
             el plano del dibujo, así se ve a los mismos grados que marca el transportador (0° cae, 90° sale horizontal, 180° arriba):
             atrás hacia fuera de la raya, de lado hacia la cara. Antes subía hacia quien mira y en pantalla casi no se movía.
             De frente, como estaba. */
          if (!frente) {
            var vi = CAM[v].pos.clone().normalize(), sd;
            if (lat) { sd = P(CARA, Math.PI / 2).normalize(); sd.y = 0; }
            else { sd = V3(0, 1, 0).cross(vi); var xa = pr(v, a)[0], xr = pr(v, P(NUCA, th, 1.04))[0]; if ((pr(v, a.clone().add(sd))[0] - xa) * (xa - xr) < 0) sd.multiplyScalar(-1); }
            sd.sub(vi.clone().multiplyScalar(sd.dot(vi)));
            if (sd.lengthSq() > 1e-6) { sd.normalize(); var ap = gg * Math.PI / 180; return V3(0, -1, 0).multiplyScalar(Math.cos(ap)).add(sd.multiplyScalar(Math.sin(ap))).normalize(); }
          }
          var f = CAM[v].pos.clone().sub(a); f.y = 0; if (f.lengthSq() < 1e-6) f.set(0, 0, -1); f.normalize();
          var n0 = N(phC, th); n0.y = 0; if (n0.lengthSq() > 1e-6) f.add(n0.normalize().multiplyScalar(0.25)).normalize();
          var an = gg * Math.PI / 180; return V3(0, -1, 0).multiplyScalar(Math.cos(an)).add(f.multiplyScalar(Math.sin(an))).normalize();
        }
        function subeMechon(ph, thR, a, yf) {
          var Llar = Math.max(0.6, a.y - (YB - 0.7)), Lcor = Math.max(0.12, Math.min(Llar - 0.1, a.y - yf)), sube = [];
          Llar = Math.min(Llar, Lcor + 0.35);   /* el mechón agarrado, un poco más largo que donde se corta (no cruza la cara) */
          var D = vert ? function (gg) { return dirV(a, gg); } : function (gg) { return dirElev(ph, thR, gg); };
          for (var m = 0; m <= 5; m++) { var dm = D(g * m / 5); sube.push([].concat(pr(v, a), pr(v, a.clone().add(dm.multiplyScalar(Llar))))); }
          var dg = D(g), corte1 = [].concat(pr(v, a), pr(v, a.clone().add(dg.clone().multiplyScalar(Lcor))));
          c0 = c; hebra(sube, tSube, { x: tCorta[1] });
          hebra([corte1, corte1], [tCorta[1], tCorta[1] + 0.001], { x: tCae[0] });
          /* 30-10-2026 (Fátima: «los mechones comienzan a desaparecer; el mechón que cortaste tiene que caer hacia la cara»): el mechón
             ya cortado baja desde su elevación hasta caer (de frente, hacia la cara) y ahí lo sigue el cabello que queda */
          var baja = []; for (var mb = 0; mb <= 5; mb++) { var db = D(g * (1 - mb / 5)); baja.push([].concat(pr(v, a), pr(v, a.clone().add(db.multiplyScalar(Lcor))))); }
          hebra(baja, tCae, { x: tCae[1] });
          puntas.push(corte1.slice(2));
        }
        /* la línea de la sección vertical, marcada en el cráneo con el color de la capa mientras se agarra y se corta */
        if (vert) tr.push(linea(plano(colTh.map(function (tc) { return pr(v, P(phC, tc, 1.05)); })), [s0, tCorta[1]], c, 4, { x: tCae[1] }));
        if (vert) colTh.forEach(function (tc) { var aC = P(phC, tc, 1.04 + 0.004 * z); subeMechon(phC, tc, aC, Math.min(aC.y - 0.06, yRecta(phC, y0(phC) + ((dif[z] && dif[z].t) || 0)))); });
        lst.forEach(function (ph) {
          var a = P(ph, th, 1.04 + 0.004 * z), yf = Math.min(a.y - 0.06, yRecta(ph, y0(ph) + ((dif[z] && dif[z].t) || 0))), pts = [pr(v, a)], ult = a;
          /* baja peinado por el cráneo hasta el borde y de ahí cae; de frente, el cabello de encima de la cara se abre desde la raya
             hacia los lados y cae por fuera del rostro (no tapa la cara) */
          var dC = Math.atan2(Math.sin(ph - CARA), Math.cos(ph - CARA)), lado = dC >= 0 ? 1 : -1;
          for (var t2 = th + 0.07; t2 <= (frente ? 1.28 : 1.36); t2 += 0.07) {
            var ph2 = frente && Math.abs(dC) < 0.62 ? CARA + lado * Math.min(0.62, Math.abs(dC) + (t2 - th) * 0.9) : ph;
            if (!seVe(v, ph2, t2)) break; var q2 = P(ph2, t2, 1.05 + 0.004 * z); if (q2.y < yf) break; pts.push(pr(v, q2)); ult = q2;
          }
          var cae = V3(ult.x * 1.03, yf, ult.z * 1.03);
          if (ult.y > yf) pts.push(pr(v, cae));
          tr.push(linea(plano(pts), tCae, PELO, 1.3));
          cortes.push(pts[pts.length - 1]);
          if (limpia) { (capaPts[z] = capaPts[z] || []).push({ q: pts.slice(), l: frente ? lado : 0, ph: ph, th: th, r: 1.05 + 0.004 * z }); recogido(ph, th, z, s0); tSuelta = Math.max(tSuelta, s0); }
          /* el mechón, largo, se agarra y sube a su elevación; la tijera lo corta al largo de la capa y después cae
             (liso extremo: fila horizontal; las demás, la columna vertical de arriba) */
          if (!vert) subeMechon(ph, th, a, yf);
        });
        /* el reloj de ESTE mechón (su elevación) y su número en la franja de arriba, nunca encima del cabello */
        tr.push(regla(0, g, tSube, c, 'Capa ' + (z + 1) + ' · mechón ' + (j + 1) + ' de ' + M + ' · ' + g + '°', { x: tCae[1] }));
        if (vert) { puntas.sort(function (p, q) { return p[1] - q[1]; }); tr.push(tijera(plano(puntas), tCorta, CORTE, R.desg, { x: tCae[0] + w * 0.1 }), linea(plano(puntas), [tCorta[0], tCorta[1]], CORTE, 3.2, { x: tCae[0] + w * 0.15 })); }   /* el corte, en una línea vertical */
        else tramosDe(puntas, 60).forEach(function (q) { tr.push(tijera(plano(q), tCorta, CORTE, R.desg, { x: tCae[0] + w * 0.1 })); });
        /* donde termina el mechón queda su línea, del color de la capa */
        tramosDe(cortes, 50).forEach(function (q) { tr.push(linea(plano(q), [tCae[1] - w * 0.1, Math.min(0.99, tCae[1] + 0.01)], c, 3)); });
        /* 30-10-2026 (Fátima: «que quede la línea en la elevación, en la numeración de ese mechón»): al terminar la capa, su número y
           sus grados se quedan junto a su línea de corte hasta el final */
        cortCapa = cortCapa.concat(cortes);
        if (j === M - 1 && cortCapa.length) {   /* sin pisar las chapas de otras capas (como en «Línea por línea») */
          var cand = cortCapa.slice().sort(function (p, q) { return p[0] - q[0]; }), qc = null;
          for (var fila = 0; fila < 6 && !qc; fila++) for (var ci = 0; ci < 13 && !qc; ci++) {
            var q0 = cand[Math.min(cand.length - 1, Math.floor(cand.length * (((z + 1) / (pila.length + 1) + (ci % 2 ? 1 : -1) * Math.ceil(ci / 2) * 0.07 + 1) % 1)))], qy = q0[1] + [16, -40, 66, -90, 116, -140][fila];
            if (!puestasQ.some(function (o) { return Math.abs(o[0] - q0[0]) < 160 && Math.abs(o[1] - qy) < 52; })) qc = [q0[0], qy];
          }
          if (qc) { puestasQ.push(qc); tr.push(Object.assign(chapa(qc, z + 1, c, Math.min(0.99, tCae[1])), { ley: 'Capa ' + (z + 1) + ' · ' + (pila[z] || 0) + '°' })); }   /* 8-11-2026 (Fátima: «después de cortar, sin números grandes que tapen las capas»): solo el número; los grados en el rótulo «Capas: …» */
        }
      });
    });
    if (lat) {   /* atrás, ya cortado: el cabello a su largo y la línea de cada capa, quietos desde el principio */
      var nB = Math.max(1, Math.min(7, pilaB.length)), difB = difCapas(pilaB, R) || [];
      for (var zB = 0; zB < nB; zB++) {
        var thB = thCapa(zB, nB), cortB = [];
        for (var phB = -Math.PI; phB < Math.PI; phB += 0.045) {
          if (!dentro(phB) || !seVe(v, phB, thB) || delante(phB)) continue;
          var aB = P(phB, thB, 1.04 + 0.004 * zB), yfB = Math.min(aB.y - 0.06, yRecta(phB, y0(phB) + ((difB[zB] && difB[zB].t) || 0))), ptsB = [pr(v, aB)], uB = aB;
          for (var tB = thB + 0.07; tB <= 1.36; tB += 0.07) { if (!seVe(v, phB, tB)) break; var qB = P(phB, tB, 1.05 + 0.004 * zB); if (qB.y < yfB) break; ptsB.push(pr(v, qB)); uB = qB; }
          if (uB.y > yfB) ptsB.push(pr(v, V3(uB.x * 1.03, yfB, uB.z * 1.03)));
          tr.unshift(linea(plano(ptsB), [0, 0.001], PELO, 1.3)); cortB.push(ptsB[ptsB.length - 1]);
          if (limpia) (capaPtsB[zB] = capaPtsB[zB] || []).push({ q: ptsB.slice(), l: 0, ph: phB, th: thB, r: 1.05 + 0.004 * zB });
        }
        tramosDe(cortB, 50).forEach(function (q) { tr.push(linea(plano(q), [0, 0.001], COL[zB % 7], 3, limpia ? { x: T_LIMPIO } : undefined)); });
      }
      /* la división de oreja a oreja, encima de todo, toda la escena */
      [DER + 0.12, IZQ - 0.12].forEach(function (phD) {
        tr = tr.concat(lineas(tramos(v, function (u) { return [phD, u * 1.62]; }, 30), [0, 0.03], '#2C6FD1', 4, limpia ? { x: T_LIMPIO } : undefined));
        /* y sigue recta hasta donde termina el cabello: atrás y delante quedan separados también abajo */
        if (seVe(v, phD, 1.62)) { var aD = P(phD, 1.62, 1.07); tr.push(linea(plano([pr(v, aD), pr(v, V3(aD.x * 1.03, yRecta(phD, y0(phD) + ((difB[0] && difB[0].t) || 0)), aD.z * 1.03))]), [0, 0.03], '#2C6FD1', 3, limpia ? { x: T_LIMPIO } : undefined)); }
      });
      tr.push(rotulo('Atrás ya cortado · delante de la línea de oreja a oreja se corta el lateral', '#2C6FD1', 0.01));
    }
    /* la raya y las secciones: en vertical (en liso extremo, en horizontal entre capas) */
    var xL = limpia ? { x: T_LIMPIO } : undefined;
    tr = tr.concat(lineas(tramos(v, frente ? function (u) { return [CARA, u * 0.16]; } : function (u) { return [NUCA, 0.12 + u * 1.86]; }, 30), [0, 0.03], TINTA, 2.4, xL));
    /* 26-10-2026 (Fátima: «resalta la línea que divide, desde la nariz corrida hasta el cuello, más en negro»): de frente, la raya
       sigue por el centro de la cara hasta el cuello, en negro y más gruesa, encima de todo */
    /* 26-10-2026 (Fátima, «paracludes»: «bájala hasta donde termina el cuello, ahí también hay cabello; en la parte de atrás»):
       de frente y atrás, la línea negra del centro llega hasta el final del cuello (Y_FIN_CUELLO) */
    var Y_FIN_CUELLO = FIN_CUELLO;
    if (frente || v === 'nuca') { var phR = frente ? CARA : NUCA, rC = []; for (var tR = 0; tR <= (frente ? 1.62 : 1.98); tR += 0.04) { if (seVe(v, phR, tR)) rC.push(pr(v, P(phR, tR, 1.06))); }
      var fR = P(phR, frente ? 1.62 : 1.98, 1.06); rC.push(pr(v, V3(fR.x, Y_FIN_CUELLO, fR.z)));
      tr.push(linea(plano(rC), [0, 0.03], '#000000', 3.4, xL)); }
    if (R.liso) for (var zp = 0; zp < n - 1; zp++) {
      var thp = frente ? 0.16 + (zp + 0.5) * (0.7 / n) : (thCapa(zp, n) + thCapa(zp + 1, n)) / 2;
      tr = tr.concat(lineas(tramos(v, frente ? function (u) { return [IZQ - 0.12 + u * (Math.PI + 0.24), thp]; } : function (u) { return [NUCA - 1.45 + u * 2.9, thp]; }, 50), [0, 0.03], '#2C6FD1', 1.4, { d: 1 }));
    }
    else (frente ? [-1.05, -0.7, -0.35, 0.35, 0.7, 1.05] : [-2.8, -2.45, -2.1, -1.75, -1.4, -1.05, -0.7, -0.35, 0.35, 0.7, 1.05, 1.4, 1.75, 2.1, 2.45, 2.8]).forEach(function (o) {
      var ph0 = (frente ? CARA : NUCA) + o; if (!frente && Math.abs(Math.atan2(Math.sin(ph0 - CARA), Math.cos(ph0 - CARA))) < 0.5) return;
      tr = tr.concat(lineas(tramos(v, function (u) { return [ph0, 0.14 + u * 1.2]; }, 30), [0, 0.03], '#2C6FD1', 1.4, Object.assign({ d: 1 }, xL || {})));
    });
    if (limpia) {
      /* la pinza de la coronilla: sujeta el cabello recogido hasta que se suelta el último mechón */
      var phP = frente ? CARA : lat ? (seVe(v, DER, 0.5) ? DER : IZQ) : NUCA, pz = [];
      [-0.3, 0.3].forEach(function (o) { pz.push(pr(v, P(phP + o, 0.3, 1.1))); });
      if (seVe(v, phP, 0.3)) tr.push(linea(plano(pz), [0, 0.02], '#2E2A28', 9, { x: tSuelta + 0.002 }));
      var TONO = ['#4A2E1C', '#54361F', '#5E3D24', '#684429', '#714B2E', '#7A5233', '#835938'], kk = 0;
      /* de lado, la raya de oreja a oreja queda cubierta de cabello (sin hueco entre atrás y el lateral) */
      if (lat) [DER + 0.12, IZQ - 0.12].forEach(function (phD) {
        tr = tr.concat(lineas(tramos(v, function (u) { return [phD, u * 1.62]; }, 30), [T_LIMPIO, T_LIMPIO + 0.02], '#5E3D24', 9));
        BASE = BASE.concat(lineas(tramos(v, function (u) { return [phD, u * 1.62]; }, 30), [0, 0.001], '#4E3220', 9));   /* 25-11-2026: sin hueco desde el principio */
        if (seVe(v, phD, 1.62)) { var aG = P(phD, 1.62, 1.07); tr.push(linea(plano([pr(v, aG), pr(v, V3(aG.x * 1.03, yRecta(phD, y0(phD) + ((difB[0] && difB[0].t) || 0)) + 0.02, aG.z * 1.03))]), [T_LIMPIO, T_LIMPIO + 0.02], '#5E3D24', 12)); BASE.push(Object.assign({}, tr[tr.length - 1], { t: [0, 0.001], c: '#4E3220' })); }
      });
      [[capaPtsB, 0], [capaPts, 1]].forEach(function (par) {
        var CP2 = par[0];
        /* 25-11-2026 (Fátima: «las capas se ven, pero la cabeza queda pelona»): el cabello de cada capa nace en toda su franja, desde su
           raíz hasta la raíz de la capa de encima (la de más arriba, desde la coronilla); antes solo nacía en su fila y, con elevaciones
           altas (capas cortas), entre una fila y otra y en la coronilla se veía el cráneo */
        var ths = []; Object.keys(CP2).forEach(function (z) { CP2[z].forEach(function (o) { if (ths.indexOf(o.th) < 0) ths.push(o.th); }); });
        function arriba(o) {
          var up = 0.04; ths.forEach(function (t) { if (t < o.th - 1e-6 && t > up) up = t; });
          var ex = []; for (var tu = up; tu < o.th - 0.01; tu += 0.07) { if (seVe(v, o.ph, tu)) ex.push(pr(v, P(o.ph, tu, o.r))); }
          return ex.concat(o.q);
        }
        Object.keys(CP2).map(Number).sort(function (p, q) { return p - q; }).forEach(function (z) {
          var t0 = T_LIMPIO + Math.min(0.035, 0.004 * kk++), porLado = {};
          CP2[z].forEach(function (o) { var q = o.ph != null && !frente ? arriba(o) : o.q; if (q.length > 1) (porLado[o.l] = porLado[o.l] || []).push(q); });
          Object.keys(porLado).forEach(function (lk) {
            var L0 = porLado[lk].sort(function (p, q) { return p[0][0] - q[0][0]; }), grupos2 = [], gA = [];
            L0.forEach(function (q) { if (gA.length && q[0][0] - gA[gA.length - 1][0][0] > 60) { grupos2.push(gA); gA = []; } gA.push(q); }); if (gA.length) grupos2.push(gA);
            grupos2.forEach(function (L) {
              if (L.length < 2) return;
              var izq = L[0], der = L[L.length - 1], poly = [];
              L.forEach(function (q) { poly.push(q[0]); });                                     /* raíces, de izquierda a derecha */
              der.forEach(function (q) { poly.push(q); });                                      /* baja por el borde derecho */
              L.slice().reverse().forEach(function (q) { poly.push(q[q.length - 1]); });        /* las puntas: donde cae la capa */
              izq.slice().reverse().forEach(function (q) { poly.push(q); });                    /* sube por el borde izquierdo */
              tr.push({ k: 'z', p: plano(poly), t: [t0, t0 + 0.02], c: TONO[z % 7], a: 1 });
              BASE.push({ k: 'z', p: plano(poly), t: [0, 0.001], c: '#4E3220', a: 1 });
              L.forEach(function (q, i) { tr.push(linea(plano(q), [t0 + 0.01, t0 + 0.03], ['#3A2214', '#9A7150', '#4A2C19', '#7E5A3C'][i % 4], i % 2 ? 0.7 : 1)); });   /* hebras finas encima */
              tramosDe(L.map(function (q) { return q[q.length - 1]; }), 50).forEach(function (q) {
                tr.push(linea(plano(q.map(function (o) { return [o[0], o[1] + 4]; })), [t0 + 0.02, t0 + 0.04], '#2A170C', 5.5));   /* sombra bajo la capa */
                tr.push(linea(plano(q), [t0 + 0.02, t0 + 0.04], COL[z % 7], 2.6));                                                  /* contorno de la capa */
              });
            });
          });
        });
      });
    }
    if (!R.liso) tr.push(rotulo('Secciones verticales: el mechón se lleva a su elevación y se corta', '#2C6FD1', 0.02));
    var NOM = { recta: 'recta · cuadrado', redondeada: 'redonda', u: 'en U', v: 'en V', a: 'en A', diag_delante: 'diagonal hacia delante', diag_atras: 'diagonal hacia atrás', semi_u: 'en semi-U', semi_v: 'en semi-V', semirredondo: 'semirredonda' };
    tr.push(rotulo('Cómo queda · ' + (v === 'nuca' ? 'atrás' : v === 'lateral' ? 'de lado' : 'de frente') + ' · forma ' + NOM[lin], TINTA, 0),
      rotulo((lat ? 'Capas del lateral: ' : 'Capas: ') + pila.slice(0, n).map(function (g, k) { return (k + 1) + ' · ' + g + '°'; }).join('   '), TINTA, 0.93));
    /* 25-11-2026 (Fátima: «atrás y de lado deja vacío el cráneo, como si no hubiera pelo»): debajo de todo, desde el principio, el
       cabello cubre la cabeza con la misma forma que tendrán las capitas al final (BASE); encima siguen el recogido, los mechones que
       se cortan y las capitas, sin cambios */
    if (!frente) tr = BASE.concat(tr);   /* de frente no cambia (Fátima: «el frente ya quedaba perfecto») */
    return { v: v, tr: tr, banda: true, dur: Math.max(24000, totM * MS), base: BASE };
  }
  /* 24-11-2026 (Fátima: «en la pollina y en el flequillo también así»; «que se pueda de diferentes técnicas, no nada más a cero: al
     ritmo de la elevación, sin inventar; si no tiene elevación se corta tal cual como dice el motor; basado en el largo y en la
     elevación; hay personas sin pollina y se saca en forma triangular, de lado»): en «Cómo queda · de frente», el resto del corte va
     primero y después el flequillo: el triángulo frontal (del vértice a las dos sienes, de su ficha) empieza recogido con una pinza;
     fila por fila, desde la de delante (la primera mecha marca el largo), cada mechón se suelta, se lleva a su elevación con el reloj,
     se corta y cae; al final quedan sus capitas con el contorno de su color. Elevación de cada fila = `R.flecoPila` (la del corte o la
     que se escriba en «Crear mi corte»); sin dato, 0° (todas las filas terminan en la misma línea: un solo largo). Largo: la forma del
     flequillo (pollina a la ceja, de lado en diagonal bajo los ojos, cortina corta en el centro a la ceja y larga hacia el pómulo) y,
     con elevación, la diferencia de largos del mismo calculador del corte (`difCapas`). */
  /* 26-11-2026 (Fátima: «la forma en U, en V, cuadrada… adelante es la forma donde llega el cabello de la pollina, con elevación o sin
     elevación»; «en la parte del lado hay que visualizar también»): el largo y la forma del flequillo salen de un solo sitio, para que
     «El frente», «Cómo queda · de frente» y «Cómo queda · de lado» lo dibujen igual. Forma de la pollina (`R.flecoLinea`): las mismas
     curvas de la línea de atrás (FORMA_Y) a la anchura del flequillo; los lados se quedan en el largo elegido (la pollina nunca más
     arriba de la ceja) y el centro baja: en V en punta, en U en curva, semi a la mitad; recta = cuadrada (como antes). */
  var FL_W0 = 0.55, FL_K = FL_W0 / Math.PI;
  function flLado(ph) { return Math.atan2(Math.sin(ph - CARA), Math.cos(ph - CARA)) >= 0 ? 1 : -1; }
  function flecoFin(R, ph) {
    var forma = R.flecoForma || R.fleco, yC = ALTURAS.cejas.y - 0.06, W0 = FL_W0, dC = Math.atan2(Math.sin(ph - CARA), Math.cos(ph - CARA)), y;
    var HF = R.flecoAltura && ALTURAS[R.flecoAltura] ? ALTURAS[R.flecoAltura].y - 0.06 : null;
    if (HF != null) {
      var uu = Math.max(0, Math.min(1, (dC + 0.55) / 1.1)), corto = Math.min(HF + 0.25, yC);
      y = forma === 'lado' ? corto + (HF - corto) * uu : forma === 'cortina' ? yC + (HF - yC) * Math.min(1, Math.abs(dC) / W0) : HF;
    }
    else if (forma === 'lado') { var u = Math.max(0, Math.min(1, (dC + 0.55) / 1.1)); y = ALTURAS.ojo.y - 0.06 + (ALTURAS.nariz.y - ALTURAS.ojo.y + 0.06) * u; }
    else if (forma === 'cortina') y = yC + (ALTURAS.nariz.y - yC) * Math.min(1, Math.abs(dC) / W0);
    else y = yC;
    var FF = forma === 'pollina' && FORMA_Y[R.flecoLinea];
    if (FF) y -= FL_K * (FF(1) - FF(Math.min(1, Math.abs(dC) / W0)));
    return y;
  }
  function nomFleco(R) {
    var forma = R.flecoForma || R.fleco, HF = R.flecoAltura && ALTURAS[R.flecoAltura];
    var b = { pollina: 'pollina al ras de la ceja', lado: 'flequillo de lado, en triángulo, más abajo de los ojos', cortina: 'flequillo cortina, corto en el centro y largo hacia los lados' }[forma] || 'flequillo';
    var s = HF ? b.split(',')[0].replace(/ al ras de la ceja| más abajo de los ojos/, '') + ', largo ' + HF.n : b;
    var FL = forma === 'pollina' && FORMAS_ATRAS[R.flecoLinea]; if (FL) s += ', forma ' + (R.flecoLinea === 'recta' ? 'recta (cuadrada)' : FL.n);
    return s;
  }
  /* el cabello del flequillo peinado hacia delante y hacia abajo por la frente hasta su largo (en cualquier vista) */
  function flecoCamino(v, forma, ph, th, k, yE) {
    var o = [], dC = Math.atan2(Math.sin(ph - CARA), Math.cos(ph - CARA)), q, W0 = FL_W0, lado = flLado;
    var ult = null;
    for (var t2 = th; t2 <= 1.6; t2 += 0.04) {
      var ph2 = forma === 'cortina' ? CARA + lado(ph) * Math.min(W0 + 0.1, Math.abs(dC) + (t2 - th) * 0.35) : forma === 'lado' ? ph - (t2 - th) * 0.3 : ph;
      q = P(ph2, t2, 1.05 + 0.006 * k); if (q.y < yE) break; if (seVe(v, ph2, t2)) { o.push(pr(v, q)); ult = q; }
    }
    /* un flequillo largo (por debajo de la frente) cae recto por delante del rostro hasta su largo */
    /* de lado y cortina, al caer se va hacia su lado y termina junto al rostro (no lo tapa) */
    if (ult && ult.y - yE > 0.04) {
      var sd = forma === 'lado' ? -1 : forma === 'cortina' ? lado(ph) : 0, Q = sd ? P(CARA + sd * (W0 + 0.42), 1.3, 1.1) : null, tot = ult.y - yE;
      for (var yy = ult.y - 0.08; ; yy -= 0.08) {
        var yb = Math.max(yE, yy), fr = Math.min(1, (ult.y - yb) / Math.max(0.2, Math.min(tot, 0.9))), fs = fr * fr * (3 - 2 * fr);
        var xb = Q ? ult.x * 1.04 + (Q.x - ult.x * 1.04) * fs : ult.x * 1.04, zb = Q ? ult.z * 1.04 + 0.03 + (Q.z - ult.z * 1.04 - 0.03) * fs : ult.z * 1.04 + 0.03;
        o.push(pr(v, V3(xb, yb, zb))); if (yb <= yE) break;
      }
    }
    return o;
  }
  /* «Cómo queda · de lado»: el flequillo ya cortado, a su largo y con su forma, como se ve de perfil (al final de la escena) */
  function flecoLateral(R, v, t0) {
    var forma = R.flecoForma || R.fleco, pila = (R.flecoPila && R.flecoPila.length ? R.flecoPila : [0, 0, 0]).slice(0, 5), n = pila.length, dif = difCapas(pila, R) || [], tr = [], TH_V = 0.55, TH_B = 1.0;
    for (var k = 0; k < n; k++) {
      var th = TH_B - (TH_B - TH_V) * k / n, w = FL_W0 * (th - TH_V) / (TH_B - TH_V) + 0.08;
      for (var ph = CARA - w; ph <= CARA + w; ph += 0.015) {
        if (!seVe(v, ph, th)) continue;
        var q = flecoCamino(v, forma, ph, th, k, flecoFin(R, ph) + ((dif[k] && dif[k].t) || 0));
        if (q.length > 1) tr.push(linea(plano(q), [t0, t0 + 0.02], ['#4A2E1C', '#6B4A33', '#5A3A26'][k % 3], 2.2));
      }
    }
    if (tr.length) tr.push(rotulo('De lado: ' + nomFleco(R), CORTE, t0));
    return tr;
  }
  function conFleco(A, R) {
    var v = 'frente', F = 0.6, T0 = 0.62, T1 = 0.94, PELO = '#5A3A26';
    var forma = R.flecoForma || R.fleco, pila = (R.flecoPila && R.flecoPila.length ? R.flecoPila : [0, 0, 0]).slice(0, 5), n = pila.length, dif = difCapas(pila, R) || [];
    var tr = (A.tr || []).filter(function (T) { return !T.fq; }).map(function (T) {   /* el resto del corte, en la primera parte de la escena */
      var o = Object.assign({}, T); if (o.t) o.t = [o.t[0] * F, o.t[1] * F]; if (o.x) o.x = o.x * F; if (o.x2) o.x2 = o.x2 * F; return o;
    });
    var TH_V = 0.55, TH_B = 1.0, W0 = 0.55, yC = ALTURAS.cejas.y - 0.06;   /* triángulo frontal: vértice arriba, base en el nacimiento, de sien a sien */
    /* 24-11-2026 (Fátima: «bajo la ceja, bajo los ojos, bajo el pómulo o donde termina el rostro: como quiera la clienta»): con un largo
       elegido (`R.flecoAltura`, una de las alturas del sistema) la pollina cae a esa altura, el de lado llega a ella por el lado largo y
       la cortina por los lados (el centro, a la ceja, como su ficha) — el cálculo está en flecoFin (26-11-2026) */
    function yFin(ph, k) { return flecoFin(R, ph) + ((dif[k] && dif[k].t) || 0); }
    function lado(ph) { return flLado(ph); }
    function camino(ph, th, k, yE) { return flecoCamino(v, forma, ph, th, k, yE); }
    var nM = 0, MS = 0.0, filas = [];
    for (var k = 0; k < n; k++) {
      var th = TH_B - (TH_B - TH_V) * k / n, w = W0 * (th - TH_V) / (TH_B - TH_V) + 0.08, bins = {};
      for (var ph = CARA - w; ph <= CARA + w; ph += 0.03) { if (!seVe(v, ph, th)) continue; var bk = Math.floor((ph - CARA) / 0.3); (bins[bk] = bins[bk] || []).push(ph); }
      var gs = Object.keys(bins).map(Number).sort(function (a, b) { return a - b; }).map(function (b) { return bins[b]; });
      filas.push({ k: k, th: th, gs: gs }); nM += gs.length;
    }
    var dt = (T1 - T0) / Math.max(1, nM), i = 0, capa = {}, tSuelta = T0;
    /* el cabello de encima del triángulo (el resto, peinado hacia atrás) cubre la coronilla desde el principio */
    /* el triángulo, del color del cabello por debajo (sin huecos de piel entre filas) */
    var triB = [], triI = [];
    for (var tt = TH_V - 0.06; tt <= TH_B + 0.001; tt += 0.03) { var wt = Math.max(0.04, W0 * (tt - TH_V) / (TH_B - TH_V) + 0.1); triB.push(pr(v, P(CARA - wt, tt, 1.045))); triI.unshift(pr(v, P(CARA + wt, tt, 1.045))); }
    tr.push({ k: 'z', p: plano(triB.concat(triI)), t: [0, 0.01], c: '#4E3220', a: 1 });
    /* y por fuera del triángulo, hasta el nacimiento: el flequillo solo es el triángulo */
    for (var phC = CARA - W0 - 0.12; phC <= CARA + W0 + 0.12; phC += 0.02) {
      var cq = [], dCC = Math.abs(Math.atan2(Math.sin(phC - CARA), Math.cos(phC - CARA)));
      for (var tc = 0.1; tc <= TH_B + 0.04; tc += 0.04) { if (tc > TH_V && dCC < W0 * (tc - TH_V) / (TH_B - TH_V) + 0.06) break; if (seVe(v, phC, tc)) cq.push(pr(v, P(phC, tc, 1.05))); }
      if (cq.length > 1) tr.push(linea(plano(cq), [0, 0.01], PELO, 1.6));
    }
    filas.forEach(function (Fi) {
      var g = +pila[Fi.k] || 0, c = COL[Fi.k % 7];
      Fi.gs.forEach(function (lst, j) {
        var s0 = T0 + dt * i++, tS = [s0, s0 + dt * 0.35], tC = [s0 + dt * 0.35, s0 + dt * 0.6], tF = [s0 + dt * 0.6, s0 + dt], puntas = [];
        tSuelta = Math.max(tSuelta, s0);
        lst.forEach(function (ph) {
          var a = P(ph, Fi.th, 1.05 + 0.006 * Fi.k), yE = yFin(ph, Fi.k);
          /* recogido hacia atrás hasta que se suelta */
          var rq = []; for (var t3 = Fi.th; t3 >= TH_V - 0.05; t3 -= 0.04) { if (seVe(v, ph, t3)) rq.push(pr(v, P(ph, t3, 1.06 + 0.006 * Fi.k))); }
          if (rq.length > 1) tr.push(linea(plano(rq), [0, 0.01], '#6B4A33', 1.3, { x: s0 }));
          /* el mechón: castaño con el borde del color de su fila, a su elevación (hacia la cara) */
          var f = CAM[v].pos.clone().sub(a); f.normalize(); var L = Math.max(0.15, a.y - yE);
          function D(gg) { var an = gg * Math.PI / 180; return V3(0, -1, 0).multiplyScalar(Math.cos(an)).add(f.clone().multiplyScalar(Math.sin(an))).normalize(); }
          var sube = []; for (var m = 0; m <= 5; m++) sube.push([].concat(pr(v, a), pr(v, a.clone().add(D(g * m / 5).multiplyScalar(L + 0.25)))));
          var cor = [].concat(pr(v, a), pr(v, a.clone().add(D(g).multiplyScalar(L))));
          if (lst.indexOf(ph) % 2 === 0) {   /* el mechón, hebra sí y hebra no, para que se vea ligero */
            tr.push(mechon(sube, tS, c, 2.6, { x: tC[1] }), mechon(sube, tS, PELO, 1.8, { x: tC[1] }));
            tr.push(mechon([cor, cor], [tC[1], tC[1] + 0.001], c, 2.6, { x: tF[0] }), mechon([cor, cor], [tC[1], tC[1] + 0.001], PELO, 1.8, { x: tF[0] }));
          }
          puntas.push(cor.slice(2));
          /* cae peinado por la frente hasta su largo y se queda */
          var cm = camino(ph, Fi.th, Fi.k, yE); if (cm.length > 1) { tr.push(linea(plano(cm), tF, PELO, 1.4)); (capa[Fi.k] = capa[Fi.k] || []).push({ q: cm, l: forma === 'cortina' ? lado(ph) : 0 }); }
        });
        tr.push(regla(0, g, tS, c, 'Flequillo · fila ' + (Fi.k + 1) + ' · mechón ' + (j + 1) + ' de ' + Fi.gs.length + ' · ' + g + '°', { x: tF[1] }));
        puntas.sort(function (p, q) { return p[0] - q[0]; });
        if (puntas.length > 1) tr.push(tijera(plano(puntas), tC, CORTE, R.desg, { x: tF[0] + dt * 0.1 }));
        tr.push(Object.assign(chapa([0, 0], Fi.k + 1, c, tF[1]), { ley: 'Flequillo · fila ' + (Fi.k + 1) + ' · ' + g + '°', x2: 2 }));
      });
    });
    /* la pinza del flequillo, en el vértice del triángulo */
    var pz = [pr(v, P(CARA - 0.22, TH_V - 0.03, 1.1)), pr(v, P(CARA + 0.22, TH_V - 0.03, 1.1))];
    tr.push(linea(plano(pz), [0, 0.01], '#2E2A28', 9, { x: tSuelta + 0.002 }));
    /* resultado limpio: las capitas del flequillo, la de delante debajo y las de atrás encima */
    var TL = 0.955, TONO = ['#4A2E1C', '#54361F', '#5E3D24', '#684429', '#714B2E'];
    Object.keys(capa).map(Number).sort(function (a, b) { return a - b; }).forEach(function (k, kk) {
      var porL = {}; capa[k].forEach(function (o) { (porL[o.l] = porL[o.l] || []).push(o.q); });
      Object.keys(porL).forEach(function (lk) {
        var L = porL[lk].sort(function (p, q) { return p[0][0] - q[0][0]; }); if (L.length < 2) return;
        var poly = []; L.forEach(function (q) { poly.push(q[0]); }); L[L.length - 1].forEach(function (q) { poly.push(q); });
        L.slice().reverse().forEach(function (q) { poly.push(q[q.length - 1]); }); L[0].slice().reverse().forEach(function (q) { poly.push(q); });
        var t0 = TL + 0.006 * kk;
        tr.push({ k: 'z', p: plano(poly), t: [t0, t0 + 0.015], c: TONO[k % 5], a: 1 });
        L.forEach(function (q, ii) { tr.push(linea(plano(q), [t0 + 0.005, t0 + 0.02], ['#3A2214', '#9A7150', '#4A2C19', '#7E5A3C'][ii % 4], ii % 2 ? 0.7 : 1)); });
        var pun = seguida(L.map(function (q) { return q[q.length - 1]; }));
        tr.push(linea(plano(pun.map(function (o) { return [o[0], o[1] + 4]; })), [t0 + 0.01, t0 + 0.03], '#2A170C', 5.5), linea(plano(pun), [t0 + 0.01, t0 + 0.03], COL[k % 7], 2.6));
      });
    });
    var NOMF = nomFleco(R);
    tr.push(rotulo('Flequillo: ' + NOMF + ' · ' + pila.join('° · ') + '°', CORTE, T0));
    return Object.assign({}, A, { tr: tr, dur: Math.max(Math.round((A.dur || 18000) / F), Math.round(nM * 2200 / (T1 - T0))) });
  }
  function escQueda(R, v) {
    var tr = [], lin = lineaDe(R), FY = FORMA_Y[lin], tips = [], k = 0, frente = v === 'frente', CT = cortoDe(R);
    /* Fátima, 18-10-2026: no todas se cortan con elevación; en los cortes todo a 0° (parejo) el maniquí lleva el cabello largo, hasta el cuello */
    var todo0 = !((R.capas && R.capas.pila) || []).some(function (g) { return +g > 0; }), corto0 = todo0 && /\(corto\)/i.test(R.n || ''), YB = yBase(R);
    /* 18-10-2026: la variante «(corto)» a 0° termina en la barbilla (la medida la acuerda quien corta; altura a validar por Fátima) */
    /* Fátima, 15-10-2026: la V (o la A) se alarga con el largo de la guía, como en sus técnicas en V y en punta;
       y el resultado usa las elevaciones del corte con el calculador que ya existe (EU_CALCULO_CAPILAR) */
    var CC = window.EU_CALCULO_CAPILAR, medQ = CC && CC.medidas ? Object.assign({}, CC.medidas(), R.medidas || {}) : null, profV = (lin === 'v' || lin === 'a' || lin === 'u') ? 0.6 * Math.min(2, Math.max(0.5, ((medQ && +medQ.guia) || 20) / 20)) : 0;
    /* Fátima, 10-10-2026: con pollina (guía bajo las cejas o «flequillo» en el nombre) o sin pollina, largo más abajo del rostro */
    var pollina = R.altura === 'cejas' || /flequillo|pollina|fleco/i.test(R.n || ''), yCejas = ALTURAS.cejas.y - 0.06, yLargo = corto0 || (todo0 && lin === 'recta') ? YB : Math.min(YB + FY(1) + 0.15, ALTURAS.rostro.y - 0.3);
    if (CT) { pollina = CT.fleco !== 'no'; if (CT.fleco === 'corto') yCejas = ALTURAS.cejas.y + 0.28; yLargo = Math.max(YB, ALTURAS[CT.lado].y); }
    /* 25-10-2026 (Fátima): la pollina va siempre al ras de la ceja o un poquito más abajo, nunca más arriba. Flequillo de lado
       (R.fleco = 'lado'): se saca más abajo de los ojos, en triángulo, y se peina de lado, sin dejar hueco. Los cortes con
       elevación tienen su propio resultado en líneas, capa por capa (escQuedaLineas). */
    if (R.fleco === 'lado') pollina = false; else if (R.fleco === 'pollina') pollina = true;
    var tipsL = [];
    /* flequillo de lado: nace junto a la raya de lado y cruza la frente; corto junto a la raya y, al otro lado, debajo del ojo */
    var phRaya = CARA + 0.3;
    function flecoLado(ph) {
      var sA = Math.atan2(Math.sin(ph - CARA), Math.cos(ph - CARA)), u = Math.max(0, Math.min(1, (sA + 0.55) / 0.97)), yE = ALTURAS.ojo.y - 0.06 + (ALTURAS.nariz.y - ALTURAS.ojo.y + 0.06) * u, thE = 0.06, o = [];
      for (; thE < 2.1; thE += 0.02) if (P(ph, thE, 1.06).y < yE) break;
      var fuera = true;   /* 26-10-2026 (Fátima: «sin dejar huecos»): cada mechón nace en su sitio; antes todos salían de la raya y dejaban una cuña de cráneo */
      for (var w = 0; w <= 1.0001; w += 0.06) { var phW = fuera ? ph : phRaya + (ph - phRaya) * Math.pow(w, 0.7), thW = 0.06 + (thE - 0.06) * w; if (seVe(v, phW, thW)) o.push(pr(v, P(phW, thW, 1.06 + 0.06 * Math.sin(Math.PI * w)))); }
      return o;
    }
    /* altura a la que un mechón de atrás termina en la misma línea de pantalla que el del centro (corte recto visto de atrás) */
    var Pc0 = P(NUCA, 1.35, 1.05), yLin = pr(v, V3(Pc0.x * 1.02, YB, Pc0.z * 1.02))[1];
    function yPlano(bq, yObj) { if (yObj == null) yObj = yLin; var lo = YB - 0.85 - 2 * profV, hi = bq.y - 0.05; for (var it = 0; it < 22; it++) { var mid = (lo + hi) / 2; if (pr(v, V3(bq.x * 1.02, mid, bq.z * 1.02))[1] > yObj) lo = mid; else hi = mid; } return (lo + hi) / 2; }
    /* Fátima, 15-10-2026 (dibujo «visualizar en V el corte»): la V vista de atrás es un triángulo de lados rectos que acaba en punta;
       los lados cortos (4 dedos sobre el hombro), el centro largo según la guía */
    var xV0 = Pc0 && pr(v, V3(Pc0.x * 1.02, YB, Pc0.z * 1.02))[0], Pl = P(NUCA + Math.PI / 2, 1.35, 1.05), anchoV = Math.abs(pr(v, V3(Pl.x * 1.02, YB, Pl.z * 1.02))[0] - xV0) || 1,
      yPunta = Math.min(700, pr(v, V3(Pc0.x * 1.02, YB - 0.6 - profV, Pc0.z * 1.02))[1]), yLadoV = Math.max(pr(v, V3(Pl.x * 1.02, todo0 ? YB + 0.6 : -0.3, Pl.z * 1.02))[1], yPunta - (todo0 ? 1.6 : 2.4) * anchoV);
    /* Fátima, 18-10-2026: la V corta se queda; en la V de cabello largo (corte básico a 0°) los lados también caen largos, por debajo del hombro, y la punta queda abajo */
    /* de lado: extremos de la línea (atrás, en la nuca, y delante, junto a la oreja) para trazarla recta */
    var latRecta = null;
    if (v === 'lateral' && (lin === 'recta' || lin === 'diag_delante' || lin === 'diag_atras')) {
      var phF = [CARA + 0.6, CARA - 0.6].filter(function (q) { return seVe(v, q, 1.35); })[0];
      if (phF != null) { var dF = Math.abs(Math.atan2(Math.sin(phF - NUCA), Math.cos(phF - NUCA))) / Math.PI, PF = P(phF, 1.35, 1.05), qB = pr(v, V3(Pc0.x * 1.02, YB + FY(0), Pc0.z * 1.02)), qF = pr(v, V3(PF.x * 1.02, YB + FY(dF), PF.z * 1.02)); latRecta = [qB[0], qB[1], qF[0], lin === 'recta' ? qB[1] : qF[1]]; }
    }
    /* Fátima, 15-10-2026: de frente, más cabello en el maniquí (mechones más juntos cerca de la cara) para que se vea el resultado */
    for (var ph = -Math.PI; ph < Math.PI; ph += frente && Math.abs(Math.atan2(Math.sin(ph - CARA), Math.cos(ph - CARA))) < 1.2 ? 0.008 : 0.03) {
      var a = Math.atan2(Math.sin(ph - NUCA), Math.cos(ph - NUCA)), d = Math.abs(a) / Math.PI, cerca = Math.abs(Math.atan2(Math.sin(ph - CARA), Math.cos(ph - CARA))) < 0.55;
      if (!seVe(v, ph, 1.2) && !seVe(v, ph, 0.5)) continue;
      var sup = [], th;
      if (cerca) {
        var lado = Math.sin(ph - CARA) >= 0 ? 1 : -1, tf = [0.02 + (k++ % 9) * 0.004, 0.3];
        if (R.fleco === 'lado' && Math.atan2(Math.sin(ph - CARA), Math.cos(ph - CARA)) < 0.56 && Math.atan2(Math.sin(ph - CARA), Math.cos(ph - CARA)) > -0.55) { if (!frente) continue; var fl = flecoLado(ph); if (fl.length > 1) { tr.push(linea(plano(fl), [0.3, 0.5], '#3A2418', 5, { fq: 1 })); tipsL.push(fl[fl.length - 1]); } continue; }
        if (pollina) {  /* con pollina: el cabello de delante cae sobre la frente hasta abajo de las cejas */
          for (th = 0.12; th <= 1.6; th += 0.06) { var pf = P(ph, th, 1.05); if (pf.y < yCejas) break; if (seVe(v, ph, th)) sup.push(pr(v, pf)); }
          if (sup.length > 1) tr.push(linea(plano(sup), tf, '#3A2418', 5, { fq: 1 }));
          /* corte parejo a 0°: a los lados de la pollina el cabello cae largo, por fuera de la cara */
          if (!todo0 || Math.abs(Math.atan2(Math.sin(ph - CARA), Math.cos(ph - CARA))) < 0.3) continue;
          sup = [];
        }
        /* sin pollina: raya en medio, el cabello se peina a los lados y cae largo, por fuera de la cara, más abajo del rostro */
        var qf = null, cap = [];
        /* de frente, el cabello cubre el cuero cabelludo desde la raya hasta el nacimiento del pelo (no se ve calva).
           Fátima, 18-10-2026: sin pollina el borde sobre la frente sube en arco desde la raya y baja hasta las sienes, como su foto «sin pollina, todo parejo» (antes era recto y parecía pollina) */
        if (frente && !pollina) { for (th = 0.06; th <= 1.4; th += 0.015) { var qc = [ph + lado * th * 0.06, th], pc = P(qc[0], qc[1], 1.05); var dC = Math.min(1, Math.abs(Math.atan2(Math.sin(qc[0] - CARA), Math.cos(qc[0] - CARA))) / 0.55); if (pc.y < ALTURAS.cejas.y + 0.16 + 0.44 * Math.sqrt(Math.max(0, 1 - dC * dC))) break; cap.push(pr(v, pc)); } if (cap.length > 1) tr.push(linea(plano(cap), tf, '#3A2418', 5)); }
        for (th = 0.12; th <= 1.0; th += 0.08) { var q0 = [ph + lado * (th - 0.12) * 0.9, th]; if (seVe(v, q0[0], q0[1])) { qf = P(q0[0], q0[1], 1.05); sup.push(pr(v, qf)); } }
        /* de lado, el cabello junto a la cara termina en la línea del corte (antes caía largo y dejaba un bloque oscuro junto al cuello en U, V y redonda) */
        var yFin = v === 'lateral' ? Math.max(yLargo, YB + FY(d) - (lin === 'a' ? profV * d : 0) + (d > 0.8 ? 0.15 : 0)) : yLargo;
        if (qf && latRecta) { var xq = pr(v, V3(qf.x * 1.12, YB, qf.z * 1.04))[0], fq = Math.max(0, Math.min(1, (xq - latRecta[0]) / ((latRecta[2] - latRecta[0]) || 1))), yT = latRecta[1] + (latRecta[3] - latRecta[1]) * fq, lo2 = YB - 2, hi2 = qf.y;
          for (var it2 = 0; it2 < 22; it2++) { var md = (lo2 + hi2) / 2; if (pr(v, V3(qf.x * 1.12, md, qf.z * 1.04))[1] > yT) lo2 = md; else hi2 = md; } yFin = (lo2 + hi2) / 2; }   /* de lado, también junto a la cara la línea queda recta */
        if (qf) { var ox = qf.x * 1.12, oz = qf.z * 1.04; for (var yy2 = qf.y - 0.1; yy2 >= yFin; yy2 -= 0.1) sup.push(pr(v, V3(ox, yy2, oz))); sup.push(pr(v, V3(ox, yFin, oz))); }
        if (sup.length > 1) tr.push(linea(plano(sup), tf, '#3A2418', 5));
        continue;
      }
      for (th = 0.12; th <= 1.35; th += 0.07) { if (seVe(v, ph, th)) sup.push(pr(v, P(ph, th, 1.05))); }
      var base = P(ph, 1.35, 1.05), visto = seVe(v, ph, 1.35);
      function cola(y) { var o = sup.slice(); if (visto) for (var yy = base.y; yy >= y; yy -= 0.08) o.push(pr(v, V3(base.x * 1.02, yy, base.z * 1.02))); if (visto) o.push(pr(v, V3(base.x * 1.02, y, base.z * 1.02))); return o; }
      /* Fátima, 18-10-2026: en el recto a 0° todo parejo, también delante (antes quedaba un dedo más corto y la línea verde hacía escalón) */
      var yC = Math.max(YB - 0.85, YB + FY(d) - (lin === 'v' ? profV * (1 - d) : lin === 'a' ? profV * d : 0)) + (d > 0.8 && !(todo0 && lin === 'recta') ? 0.15 : 0), largo = cola(Math.min(YB, -1.45) - 0.95), corto = cola(yC);
      /* Fátima, 15-10-2026: en «recta · cuadrado» la línea de atrás se ve recta y horizontal, con esquinas (antes salía en arco por la cabeza redonda) */
      if (lin === 'recta' && v === 'nuca' && visto) { yC = yPlano(base); corto = cola(yC); }
      /* Fátima, 18-10-2026 (su lámina «formas de atrás de cómo hacer un corte»): de lado, la línea recta se ve horizontal y las diagonales rectas, no en arco */
      if (v === 'lateral' && visto && latRecta) { var xs = pr(v, V3(base.x * 1.02, YB, base.z * 1.02))[0], fL = Math.max(0, Math.min(1, (xs - latRecta[0]) / ((latRecta[2] - latRecta[0]) || 1))); yC = yPlano(base, latRecta[1] + (latRecta[3] - latRecta[1]) * fL); corto = cola(yC); }
      /* Fátima, 18-10-2026 (su referencia «corte en U»): vista de atrás honda como la V, pero con el fondo redondo y los lados casi rectos */
      if (lin === 'u' && v === 'nuca' && visto) { var fU = Math.min(1, Math.abs(pr(v, V3(base.x * 1.02, YB, base.z * 1.02))[0] - xV0) / anchoV); yC = yPlano(base, yPunta + (yLadoV - yPunta) * 0.8 * (1 - Math.sqrt(Math.max(0, 1 - fU * fU)))); corto = cola(yC); }
      if (lin === 'v' && v === 'nuca' && visto) { var fV = Math.min(1, Math.abs(pr(v, V3(base.x * 1.02, YB, base.z * 1.02))[0] - xV0) / anchoV); yC = yPlano(base, yPunta + (yLadoV - yPunta) * fV); corto = cola(yC); }
      if (corto.length < 2) continue;
      tr.push(linea(plano(largo), [0.02, 0.28], '#3A2418', 5, { x: 0.5 }));
      tr.push(linea(plano(corto), [0.5, 0.72], '#3A2418', 5));
      if (k % 4 === 0) tr.push(linea(plano(corto.slice(Math.floor(corto.length * 0.15))), [0.74, 0.94], 'rgba(255,236,214,0.32)', 1.8));
      if (visto) tips.push(corto[corto.length - 1]);
      k++;
    }
    /* la tijera sigue la línea; si hay un hueco (la cara, de frente) va en dos tramos */
    tips.sort(function (p, q) { return p[0] - q[0]; });
    var tramo = [];
    tips.concat([null]).forEach(function (q) { if (q && (!tramo.length || q[0] - tramo[tramo.length - 1][0] < 60)) { tramo.push(q); return; } if (tramo.length > 2) tr.push(tijera(plano(tramo), [0.3, 0.5], CORTE, R.desg)); tramo = q ? [q] : []; });
    /* la forma final resaltada: atrás, la línea de en medio (raya) y flechas de caída hasta la línea del corte */
    if (tips.length > 2) {
      var fin = tips.slice().sort(function (p, q) { return p[0] - q[0]; });
      tr.push(linea(plano(fin), [0.74, 0.9], VERDE, 3, { d: 1 }));
      if (v === 'nuca') {
        var cen = fin.reduce(function (m, q) { return Math.abs(q[0] - 640) < Math.abs(m[0] - 640) ? q : m; }, fin[0]);
        tr.push(linea(plano([pr(v, P(NUCA, 0.15, 1.06)), pr(v, P(NUCA, 1.3, 1.06)), cen]), [0.72, 0.84], '#FFFFFF', 2.4, { d: 1 }));
        [0.15, 0.32, 0.5, 0.68, 0.85].forEach(function (f0, j) { var q = fin[Math.round(f0 * (fin.length - 1))]; tr.push(linea([q[0], q[1] - 120, q[0], q[1] - 12], [0.8 + j * 0.02, 0.9 + j * 0.02], '#2C6FD1', 2.4, { fl: 1 })); });
      } else if (v === 'lateral') {
        [0.2, 0.45, 0.7].forEach(function (f0, j) { var q = fin[Math.round(f0 * (fin.length - 1))]; tr.push(linea([q[0], q[1] - 110, q[0], q[1] - 12], [0.8 + j * 0.03, 0.9 + j * 0.03], '#2C6FD1', 2.4, { fl: 1 })); });
      }
    }
    /* capas: cada mechón elevado deja su largo más arriba (calculado con EU_CALCULO_CAPILAR); se marca dónde termina, de la nuca a la coronilla */
    var pilaQ = (R.capas && R.capas.pila) || [];
    if (!frente && CC && CC.calcular && pilaQ.some(function (g) { return g > 0; })) {
      var cq = null; try { cq = CC.calcular({ capas: pilaQ, guias: R.guias, ref: R.ref }, medQ); } catch (e) { cq = null; }
      var Rcm = medQ ? medQ.contorno / (2 * Math.PI) : 8.9, capQ = cq && cq.capas || [], p0y = capQ.length ? capQ[0].punta[1] : 0, yTop = P(NUCA, 0.12).y;
      var hechas = [];
      capQ.forEach(function (c, i) {
        var t = (c.punta[1] - p0y) / Math.max(0.1, Rcm - p0y); if (i === 0 || t < 0.06) return;   /* llega igual que la guía: no hace capa */
        t = Math.min(0.75, t); if (hechas.some(function (h) { return Math.abs(h - t) < 0.08; })) return; hechas.push(t); var pts = [];
        for (var ph = -Math.PI; ph < Math.PI; ph += 0.06) {
          if (Math.abs(Math.atan2(Math.sin(ph - CARA), Math.cos(ph - CARA))) < 0.55 || !seVe(v, ph, 1.2)) continue;
          var dd = Math.abs(Math.atan2(Math.sin(ph - NUCA), Math.cos(ph - NUCA))) / Math.PI, y0 = YB + FY(dd), yT = y0 + t * (yTop - y0), base = P(ph, 1.35, 1.05), q;
          if (yT <= base.y) q = V3(base.x * 1.03, yT, base.z * 1.03);
          else { for (var th = 1.35; th > 0.12; th -= 0.03) { q = P(ph, th, 1.07); if (q.y >= yT) break; } }
          pts.push(pr(v, q));
        }
        if (pts.length < 3) return;
        pts.sort(function (p, q) { return p[0] - q[0]; });
        var col = COL[i % 7], t0 = 0.8 + Math.min(0.12, i * 0.02);
        tr.push(linea(plano(pts), [t0, Math.min(0.97, t0 + 0.08)], col, 2.6, { d: 1 }), chapa(pts[pts.length - 1], 'Mechón ' + (i + 1) + ' · ' + c.ang + '°', col, t0));
      });
      if (capQ.length > 1) tr.push(rotulo('Líneas de color: largo de cada mechón elevado', TINTA, 0.8));
    }
    /* Fátima, 18-10-2026 (escalonado sin elevación): todo a 0°; la 1.ª línea de la nuca se corta medio dedo o un dedo, la 2.ª a dos dedos, la 3.ª a tres: cada línea más larga que la de abajo */
    if (!frente && todo0 && /escalonad/i.test(R.n || '')) {
      var yTopE = P(NUCA, 0.12).y;
      [[0.18, 'Línea 1 · ½ o 1 dedo'], [0.4, 'Línea 2 · 2 dedos'], [0.62, 'Línea 3 · 3 dedos']].forEach(function (q, i) {
        var pts = [];
        for (var ph = -Math.PI; ph < Math.PI; ph += 0.05) {
          if (Math.abs(Math.atan2(Math.sin(ph - CARA), Math.cos(ph - CARA))) < 0.55 || !seVe(v, ph, 1.2)) continue;
          var yT = YB + q[0] * (yTopE - YB), bq = P(ph, 1.35, 1.05), qq;
          if (yT <= bq.y) qq = V3(bq.x * 1.03, yT, bq.z * 1.03); else { for (var th = 1.35; th > 0.12; th -= 0.03) { qq = P(ph, th, 1.07); if (qq.y >= yT) break; } }
          pts.push(pr(v, qq));
        }
        if (pts.length < 3) return;
        pts.sort(function (p, o) { return p[0] - o[0]; });
        var col = COL[i % 7], t0 = 0.8 + i * 0.04;
        tr.push(linea(plano(pts), [t0, Math.min(0.97, t0 + 0.08)], col, 2.8, { d: 1 }), chapa(pts[Math.floor(pts.length * (v === "nuca" ? 0.6 : 0.4))], q[1], col, t0));
      });
      tr.push(rotulo('Todo a 0°: cada línea, más larga que la de abajo', TINTA, 0.8));
    }
    if (tipsL.length > 2) { tipsL.sort(function (p, q) { return p[0] - q[0]; }); tr.push(tijera(plano(tipsL), [0.5, 0.68], CORTE, false, { x: 0.7, fq: 1 }), linea(plano(seguida(tipsL)), [0.68, 0.8], ROJO, 6, { fq: 1 })); }   /* 26-10-2026 (Fátima): una línea roja que resalte la forma del flequillo de lado */
    var NOM = { recta: 'recta · cuadrado', redondeada: 'redonda', u: 'en U', v: 'en V', a: 'en A', diag_delante: 'diagonal hacia delante', diag_atras: 'diagonal hacia atrás', semi_u: 'en semi-U', semi_v: 'en semi-V', semirredondo: 'semirredonda' };
    tr.push(rotulo('Cómo queda · ' + (v === 'nuca' ? 'atrás' : v === 'lateral' ? 'lateral' : 'de frente') + ' · forma ' + NOM[lin], TINTA, 0),
      rotulo('Antes', '#8E847A', 0.02, { x: 0.3 }), rotulo('Se corta siguiendo la línea', CORTE, 0.3, { x: 0.5 }), rotulo('Después', VERDE, 0.5));
    if (frente && R.fleco === 'lado') tr.push(rotulo('Flequillo de lado: se saca en triángulo, más abajo de los ojos, y se peina de lado', TINTA, 0.5));
    else if (frente) tr.push(rotulo(CT ? (CT.fleco === 'corto' ? 'Corto · flequillo corto sobre la frente' : CT.fleco === 'cejas' ? 'Corto · flequillo largo a la altura de la ceja' : 'Corto · sin flequillo') : pollina ? 'Con pollina: por debajo de las cejas' : 'Sin pollina: raya en medio, largo por debajo del rostro', TINTA, 0.5));
    return { v: v, tr: tr };
  }
  /* 19-10-2026 (Fátima, su lámina de referencia: «que el motor dibuje de esta forma todo tipo de corte reutilizando el maniquí»):
     línea por línea, el cabello de cada sección como muchas líneas finas peinadas desde la raíz hasta donde se corta, con el
     mechón que se lleva a su elevación resaltado, su transportador y la tijera; lo cortado se queda dibujado y se ve el resultado.
     Sirve para cualquier corte porque todo sale de la receta: elevaciones, guía, línea de atrás y altura del frente. */
  /* corte recto (sin desgrafilar): la tijera recorre una línea seguida, sin saltos entre una punta y otra */
  function seguida(q) { return q.map(function (p, i) { var a = q.slice(Math.max(0, i - 3), i + 4); return [p[0], a.reduce(function (s2, o) { return s2 + o[1]; }, 0) / a.length]; }); }
  function escPeinado(R, v, calc) {
    var tr = [], frente = v === 'frente', lin = lineaDe(R), FY = FORMA_Y[lin], cero = !!R.cero, PELO = '#6B4A36';
    var pila = (frente && R.frente.pila.length ? R.frente.pila : R.capas.pila) || [0], n = Math.max(1, Math.min(7, pila.length));
    var YB = yBase(R), yTop = P(NUCA, 0.12).y, capQ = (calc && calc.capas) || [], p0y = capQ.length ? capQ[0].punta[1] : 0, Rcm = 8.9;
    try { var md = window.EU_CALCULO_CAPILAR.medidas(); if (md && md.contorno) Rcm = md.contorno / (2 * Math.PI); } catch (e) { }
    var A = ALTURAS[R.altura] || ALTURAS.nariz, CT = cortoDe(R), cdir = CAM[v].pos.clone(), dif = cero ? null : difCapas(pila, R);
    function yFin(z, ph) {   /* hasta dónde llega, ya cortado, el cabello de la línea z en el ángulo ph */
      var dd = Math.abs(Math.atan2(Math.sin(ph - NUCA), Math.cos(ph - NUCA))) / Math.PI, y0 = YB + FY(dd);
      if (frente) { var ad = Math.min(1, Math.abs(Math.atan2(Math.sin(ph - CARA), Math.cos(ph - CARA))) / 1.2); y0 = (CT ? Math.max(YB, ALTURAS[CT.lado].y) : A.y) - (R.forma === 'recto' || (cero && lin === 'recta') ? 0 : 0.95 * Math.pow(ad, 1.35)); }
      if (frente && R.nivelar) y0 = YB + FY(dd);   /* 25-10-2026 (Fátima): de frente se nivela con el de atrás, no se saca la guía arriba */
      if (cero || !pila[z] || !dif || !dif[z]) return y0;
      return y0 + dif[z].t;   /* 25-10-2026: cada capa termina donde la deja su elevación peinada en su caída (difCapas) */
    }
    function dentro(ph) {
      var dc = Math.abs(Math.atan2(Math.sin(ph - CARA), Math.cos(ph - CARA))), dn = Math.abs(Math.atan2(Math.sin(ph - NUCA), Math.cos(ph - NUCA)));
      return frente ? dc < 1.25 : v === 'nuca' ? dn < 1.05 : dc > 0.55;
    }
    var puestas = [];
    /* 30-10-2026 (Fátima: «en capas se corta en vertical en cabello mixto; en liso extremo, horizontal como se ve ahora»): salvo liso
       extremo y el corte recto sin elevación, el mechón que se sujeta es una sección VERTICAL (raíces una encima de otra), elevada en el
       plano que mira a la vista (como en «Cómo queda»), y la tijera corta en una línea vertical */
    var vertP = !R.liso && !cero;   /* 1-12-2026: a 0°, siempre horizontal */
    function dirVP(a, ph0, th0, gg) {
      var f = cdir.clone().sub(a); f.y = 0; if (f.lengthSq() < 1e-6) f.set(0, 0, -1); f.normalize();
      var n0 = N(ph0, th0); n0.y = 0; if (n0.lengthSq() > 1e-6) f.add(n0.normalize().multiplyScalar(0.25)).normalize();
      var an = gg * Math.PI / 180; return V3(0, -1, 0).multiplyScalar(Math.cos(an)).add(f.multiplyScalar(Math.sin(an))).normalize();
    }
    /* 25-11-2026 (Fátima: «cuando uno crea un corte, la cabeza del maniquí va quedando pelona; el cabello no puede desaparecer»):
       debajo de «Línea por línea» en vertical, el cabello cubre la cabeza con la forma del corte terminado (la misma base de «Cómo queda») */
    if (vertP) { var A0 = peinadoVertical(); if (frente) return A0; try { var bq = escQuedaLineas(R, v).base; if (bq && bq.length) A0.tr = bq.concat(A0.tr); } catch (e) { } return A0; }
    /* 30-10-2026 (Fátima: «si el corte es vertical, representa solo el vertical; no mezcles el mixto con el liso extremo»; «de lado, el
       cabello se resalta solo en la zona que vas a cortar, delante de la línea azul; lo de atrás ya cortado no se toca»): en cabello
       mixto u ondulado el corte va SECCIÓN VERTICAL POR SECCIÓN VERTICAL. Cada sección, de abajo arriba, sujeta cada mechón a la elevación
       de su altura (su número y sus grados), la tijera corta en vertical y el cabello cae a su largo y se queda. Sin líneas horizontales
       entre capas. Atrás: detrás de la línea de oreja a oreja; de lado: solo delante de ella; de frente: la parte de delante. */
    function peinadoVertical() {
      var K = 6, oreja = seVe(v, IZQ, 1.3) ? IZQ : DER, sC = Math.atan2(Math.sin(CARA - oreja), Math.cos(CARA - oreja)) > 0 ? 1 : -1;
      var Z = v === 'nuca' ? [NUCA - 1.3, NUCA + 1.3] : v === 'lateral' ? [oreja - sC * 0.09, oreja + sC * 0.7] : [CARA - 1.15, CARA + 1.15];
      /* 30-10-2026 (Fátima, su dibujo): de lado las secciones nacen en la línea azul y avanzan hacia la cara; de frente se agarran
         desde la línea azul de cada lado hacia delante (3 secciones por lado, de la línea azul hacia la raya) */
      function phK(k) { return frente ? (k < K / 2 ? IZQ + 0.22 + 0.2 * k : DER - 0.22 - 0.2 * (k - K / 2)) : Z[0] + (Z[1] - Z[0]) * (k + 0.5) / K; }
      var ths = []; for (var zz = 0; zz < n; zz++) ths.push(v === 'lateral' || frente ? 1.7 - zz * (1.3 / Math.max(1, n - 1)) : thCapa(zz, n));   /* de lado, las raíces repartidas por la línea azul de la oreja hasta arriba */
      var dS = 0.92 / K, yLargo = YB - 0.9, trV = [];
      /* 30-10-2026 (Fátima: «de lado, desde la división azul se sacan las líneas rectas hacia la cara, según la elevación del mechón»):
         de lado el mechón se eleva en el plano del dibujo, hacia la cara (0° cae; 90° queda recto hacia la cara); atrás y de frente,
         hacia quien mira */
      var vista = CAM[v].pos.clone().normalize(), haciaCara = P(CARA, Math.PI / 2).normalize(); haciaCara.y = 0;
      haciaCara.sub(vista.clone().multiplyScalar(haciaCara.dot(vista))); if (haciaCara.lengthSq() > 1e-6) haciaCara.normalize();
      var ladoX = P(IZQ, Math.PI / 2).normalize(); ladoX.y = 0; ladoX.sub(vista.clone().multiplyScalar(ladoX.dot(vista))); if (ladoX.lengthSq() > 1e-6) ladoX.normalize();   /* de frente: hacia el centro de la cara */
      function dirM(a, ph0, th0, gg) {
        if (frente && ladoX.lengthSq() > 1e-6) { var an0 = gg * Math.PI / 180, sx = (pr(v, a)[0] < pr(v, a.clone().add(ladoX))[0]) === (pr(v, a)[0] < 640) ? 1 : -1; return V3(0, -1, 0).multiplyScalar(Math.cos(an0)).add(ladoX.clone().multiplyScalar(sx * Math.sin(an0))).normalize(); }
        if (v !== 'lateral' || haciaCara.lengthSq() < 1e-6) return dirVP(a, ph0, th0, gg);
        /* 30-10-2026 (Fátima, sus líneas rojas): de lado el mechón elevado sale horizontal de la línea azul hacia la cara, uno encima de
           otro; su chapa sigue diciendo los grados de su número */
        var an = gg > 0 ? Math.PI / 2 : 0; return V3(0, -1, 0).multiplyScalar(Math.cos(an)).add(haciaCara.clone().multiplyScalar(Math.sin(an))).normalize();
      }
      var GRUESO = [-0.035, 0, 0.035];   /* cada mechón con varios cabellos, para que se vea como cabello y no como una línea */
      function peina(ph, th, yE, r) {   /* el cabello peinado por el cráneo hacia abajo y de ahí cae hasta yE */
        var a = P(ph, th, r), pts = [pr(v, a)], ult = a, dC = Math.atan2(Math.sin(ph - CARA), Math.cos(ph - CARA)), lado = dC >= 0 ? 1 : -1;
        for (var t2 = th + 0.08; t2 <= 1.36; t2 += 0.08) {
          var ph2 = frente && Math.abs(dC) < 0.62 ? CARA + lado * Math.min(0.62, Math.abs(dC) + (t2 - th) * 0.9) : ph;   /* de frente se abre desde la raya y cae por fuera del rostro */
          if (!seVe(v, ph2, t2)) break; var q2 = P(ph2, t2, r + 0.01); if (q2.y < yE) break; pts.push(pr(v, q2)); ult = q2;
        }
        if (ult.y > yE) pts.push(pr(v, V3(ult.x * 1.03, yE, ult.z * 1.03)));
        return pts;
      }
      /* 30-10-2026 (Fátima: «rellena más pelo hasta la línea azul; atrás, que el maniquí no quede pelón»): todo el cráneo de la vista lleva
         cabello fino de fondo; las líneas de color son solo el mechón que se sujeta. De lado, detrás de la línea azul, lo de atrás ya
         cortado (se queda quieto); el relleno de cada sección cae largo y, al cortarla, queda a su largo */
      var thR = Math.max(0.08, Math.min.apply(null, ths) - 0.05), PASO = 0.013;
      function relleno(p0, p1, tt, yE, col, ex) {
        for (var pf = Math.min(p0, p1); pf <= Math.max(p0, p1); pf += PASO) { if (!seVe(v, pf, thR + 0.3) && !seVe(v, pf, 1)) continue; var pts = peina(pf, thR, yE(pf), 1.035); if (pts.length > 1) trV.push(linea(plano(pts), tt, col, 2.2, ex)); }
      }
      /* de frente (Fátima: «más pelo en la frente»): cabello de fondo que se abre desde la raya y cae a los lados de la cara */
      if (frente) [-1, 1].forEach(function (lado) {
        for (var d = 0.05; d <= 1.5; d += PASO) {   /* sin pasar por la cara: baja por la frente hasta el nacimiento, va hacia la sien y de ahí cae */
          var pts = [], ult = null;
          var nace = function (dl) { return Math.min(1.36, 0.95 + 0.41 * Math.max(0, (dl - 0.6) / 0.45)); }, ruta = [];   /* nacimiento del pelo en la frente */
          for (var t3 = thR; t3 < nace(d); t3 += 0.05) ruta.push([d, t3]);   /* baja recto por la frente */
          for (var dd = d; dd <= 1.05; dd += 0.05) ruta.push([dd, nace(dd)]);   /* sigue el nacimiento hacia la sien */
          ruta.push([Math.max(d, 1.05), 1.36]);
          for (var q3 = 0; q3 < ruta.length; q3++) { var pf = CARA + lado * ruta[q3][0]; if (!seVe(v, pf, ruta[q3][1])) break; ult = P(pf, ruta[q3][1], 1.035); pts.push(pr(v, ult)); }
          if (ult && pts.length > 1) { pts.push(pr(v, V3(ult.x * 1.03, yLargo, ult.z * 1.03))); trV.push(linea(plano(pts), [0, 0.001], '#8C6B55', 2.2)); }
        }
      });
      function yCorte(pf) { return Math.min(P(pf, thR, 1).y - 0.06, yFin(0, pf)); }
      if (v === 'lateral') relleno(oreja - sC * 0.12, oreja - sC * 1.6, [0, 0.001], yCorte, '#6E5240');
      for (var k = 0; k < K; k++) {
        var ph = phK(k), ta = 0.04 + dS * k, tb = ta + dS, ck = COL[k % 7], ext = k < K - 1 ? { x: tb } : {};
        var pA = k === 0 && v === 'lateral' ? oreja - sC * 0.12 : Z[0] + (Z[1] - Z[0]) * k / K, pB = Z[0] + (Z[1] - Z[0]) * (k + 1) / K;
        if (!frente) { relleno(pA, pB, [0, 0.001], function () { return yLargo; }, '#8C6B55', { x: ta + dS * 0.8 }); relleno(pA, pB, [ta + dS * 0.8, tb], yCorte, '#6E5240'); }
        var vis = ths.map(function (th, z) { return seVe(v, ph, th) ? z : -1; }).filter(function (z) { return z >= 0; });
        if (vis.length < 2) continue;
        /* antes de cortar: el cabello largo de la sección, peinado hacia abajo */
        vis.forEach(function (z) { GRUESO.forEach(function (o) { trV.push(linea(plano(peina(ph + o, ths[z], yLargo, 1.04)), [0, 0.001], '#8C6B55', 1.4, { x: ta })); }); });
        /* la sección vertical marcada en el cráneo, de abajo arriba */
        trV.push(linea(plano(vis.map(function (z) { return pr(v, P(ph, ths[z], 1.05)); })), [ta, ta + dS * 0.15], ck, 4));
        if (v === 'lateral') { var abj = P(ph, ths[vis[0]], 1.05); trV.push(linea(plano([pr(v, abj), pr(v, V3(abj.x, yLargo, abj.z))]), [ta, ta + dS * 0.15], ck, 2)); }   /* de lado la sección vertical sigue hasta el final del cabello */
        var puntas = [];
        vis.forEach(function (z) {
          var th = ths[z], g = cero ? 0 : (pila[z] || 0), a = P(ph, th, 1.05), yf = Math.min(a.y - 0.06, yFin(z, ph)), Lcor = v === 'lateral' && g > 0 ? 0.55 : frente ? Math.min(0.5, Math.max(0.12, a.y - yf)) : Math.max(0.12, a.y - yf), Llar = Lcor + (frente ? 0.12 : 0.3), sube = [], baja = [];
          GRUESO.forEach(function (o) {
            var aa = P(ph + o, th, 1.05), su = [];
            for (var m = 0; m <= 5; m++) { var dm = dirM(aa, ph, th, g * m / 5); su.push([].concat(pr(v, aa), pr(v, aa.clone().add(dm.multiplyScalar(Llar))))); }
            if (!o) sube = su;
            trV.push(mechon(su, [ta + dS * 0.15, ta + dS * 0.45], '#FFFFFF', 7, ext), mechon(su, [ta + dS * 0.15, ta + dS * 0.45], COL[z % 7], 4, ext));
          });
          var punta = pr(v, a.clone().add(dirM(a, ph, th, g).multiplyScalar(Lcor))); puntas.push(punta);
          trV.push({ k: 'n', x: punta[0], y: punta[1], s: String(z + 1), ley: 'Mechón ' + (z + 1) + ' · ' + g + '°', c: COL[z % 7], t: [ta + dS * 0.45, 1], x2: k < K - 1 ? ta + dS * 0.8 : 0 });
          /* cortado: cae a su largo y se queda en el maniquí */
          GRUESO.forEach(function (o) { trV.push(linea(plano(peina(ph + o, th, yf, 1.04 + 0.004 * z)), [ta + dS * 0.8, tb], COL[z % 7], 2.2)); });
        });
        trV.push(tijera(plano(puntas), [ta + dS * 0.5, ta + dS * 0.8], CORTE, R.desg, Object.assign({ ll: 1 }, ext)));   /* línea de corte seguida y fina: sin punticos que tapen el cabello */   /* la tijera pasa por las puntas, de abajo arriba */
        trV.push(regla(0, cero ? 0 : (pila[vis[vis.length - 1]] || 0), [ta + dS * 0.15, ta + dS * 0.45], ck, 'Sección ' + (k + 1) + ' · vertical', ext));
        trV.push(rotulo('Sección vertical ' + (k + 1) + ' · cada mechón a su elevación: ' + vis.map(function (z) { return cero ? 0 : (pila[z] || 0); }).join(' · ') + '°', ck, ta, ext));
      }
      /* la línea azul de oreja a oreja y la raya, siempre; entre secciones, líneas verticales (nunca horizontales) */
      var DIVv = '#2C6FD1', t0v = [0, 0.03];
      trV = trV.concat(lineas(tramos(v, function (u) { var t = -1.62 + u * 3.24; return t < 0 ? [IZQ - 0.12, -t] : [DER + 0.12, t]; }, 90), t0v, DIVv, 3.6));
      trV = trV.concat(lineas(tramos(v, frente ? function (u) { return [CARA, u * 1.3]; } : function (u) { return [NUCA, 0.12 + u * 1.86]; }, 40), t0v, TINTA, 3));
      for (var kp = 1; kp < K; kp++) { if (frente && kp === K / 2) continue; var phP = frente ? (phK(kp - 1) + phK(kp)) / 2 : Z[0] + (Z[1] - Z[0]) * kp / K, t1 = ths[ths.length - 1], t2b = ths[0]; trV = trV.concat(lineas(tramos(v, function (u) { return [phP, t1 + u * (t2b - t1)]; }, 30), t0v, DIVv, 2, { d: 1 })); }
      /* 8-11-2026 (Fátima, informe Guías 3D, parche 4): atrás, la raya gris baja hasta donde termina el cuello y las secciones
         verticales en naranja se ven mientras se corta (de lado se queda como está) */
      if (v === 'nuca') {
        trV.push(rayaCuello(v, t0v, GRIS, 3.4));
        /* 8-11-2026 (Fátima): las líneas horizontales de cada mechón también aquí, encima del cabello, toda la escena */
        var finasV = [Math.max.apply(null, ths)]; for (var zf = 0; zf < ths.length - 1; zf++) finasV.push((ths[zf] + ths[zf + 1]) / 2);
        trV = trV.concat(horizontales(v, Z, K, finasV, t0v, '#2C6FD1', 1.4));
        for (var kn = 0; kn <= K; kn++) { var phN = Z[0] + (Z[1] - Z[0]) * kn / K, tn1 = ths[ths.length - 1], tn2 = TH_FIN_CABEZA; trV = trV.concat(lineas(tramos(v, function (u) { return [phN, tn1 + u * (tn2 - tn1)]; }, 30), t0v, NARANJA, 2.4)).concat(naranjaCuello(v, phN, t0v, 2.4)); }
      }
      trV.push(rotulo((v === 'nuca' ? 'Atrás' : v === 'lateral' ? 'De lado · delante de la línea de oreja a oreja' : 'De frente') + ' · secciones verticales', TINTA, 0.97));
      return { v: v, tr: trV, banda: true };
    }
    for (var z = 0; z < n; z++) {
      var g = cero ? 0 : (pila[z] || 0), c = COL[z % 7], ta = 0.04 + 0.92 * z / n, tb = 0.04 + 0.92 * (z + 1) / n, dt = tb - ta, ext = z < n - 1 ? { x: tb } : {};
      var th = frente ? 0.16 + z * (0.7 / n) : thCapa(z, n), tips = [], fuerte = null, phF = null, mejor = 9, cortes = [], raices = [];
      for (var ph = -Math.PI; ph < Math.PI; ph += frente ? 0.06 : 0.055) {
        if (!dentro(ph) || !seVe(v, ph, th)) continue;
        var a = P(ph, th, 1.04), yf = Math.min(a.y - 0.06, yFin(z, ph)), aG = cero && z ? P(ph, frente ? 0.16 : thCapa(0, n), 1.04) : a, cae = V3(aG.x * 1.03, yf, aG.z * 1.03);   /* 15-11-2026: corte recto todo a 0° (guía fija): la punta cae donde cae la guía (misma línea) */
        /* de frente, el cabello se peina por encima del cráneo hasta el borde y de ahí cae */
        var raiz = [pr(v, a)];
        if (frente) { for (var t2 = th + 0.08; t2 <= 1.28; t2 += 0.08) { if (!seVe(v, ph, t2)) break; var q2 = P(ph, t2, 1.05); if (q2.y < yf) break; raiz.push(pr(v, q2)); } }
        var ult = raiz[raiz.length - 1]; raices.push(pr(v, a));
        /* el mechón a su elevación, en el plano del dibujo (sin la parte que va hacia la cámara) */
        var de = dirElev(ph, th, g), vista = cdir.clone().sub(a).normalize(), enPlano = de.clone().sub(vista.clone().multiplyScalar(de.dot(vista)));
        var ks = [];
        /* en sección vertical solo sube la sección que se sujeta: el resto de la línea espera peinado hacia abajo (no se abre en horizontal) */
        if (g && enPlano.length() > 0.45 && !vertP) { for (var m = 0; m <= 5; m++) { var dm = dirElev(ph, th, g * m / 5); ks.push([].concat(pr(v, a), pr(v, a.clone().add(dm.multiplyScalar(0.95))))); } }
        else ks.push([].concat(ult, pr(v, cae)), [].concat(ult, pr(v, cae)));
        tr.push(mechon(ks, [ta, ta + dt * 0.45], c, 1.5, { x: tb }));
        tips.push(ks[ks.length - 1].slice(2));
        if (frente || yf < a.y - 0.12) { tr.push(linea(plano(raiz.concat([pr(v, cae)])), [ta + dt * 0.8, tb], PELO, 1)); cortes.push(pr(v, cae)); }
        var dCen = Math.abs(pr(v, a)[0] - (v === 'lateral' ? 560 : 640)); if (dCen < mejor * 100) { mejor = dCen / 100; fuerte = ks; phF = ph; }
      }
      if (!tips.length) continue;
      /* el mechón que se está llevando, resaltado */
      var colV = [];
      if (fuerte && vertP && g && v === 'lateral') {   /* de lado, la sección va delante de la oreja (en el lateral), no encima de la cara */
        var oreja = seVe(v, IZQ, 1.3) ? IZQ : DER, haciaCara = Math.atan2(Math.sin(CARA - oreja), Math.cos(CARA - oreja)) > 0 ? 1 : -1;
        if (seVe(v, oreja + haciaCara * 0.35, th)) phF = oreja + haciaCara * 0.35;
      }
      if (fuerte && vertP && g) {   /* la sección vertical que se sujeta: su línea en el cráneo, sus cabellos paralelos y su número */
        for (var ci = 0; ci <= 6; ci++) {
          var tcv = th - 0.24 + ci * 0.08; if (tcv < 0.08 || tcv > 2 || !seVe(v, phF, tcv)) continue;
          var aV = P(phF, tcv, 1.05), kV = [];
          for (var mv = 0; mv <= 5; mv++) kV.push([].concat(pr(v, aV), pr(v, aV.clone().add(dirVP(aV, phF, tcv, g * mv / 5).multiplyScalar(0.95)))));
          colV.push(kV);
        }
        if (colV.length < 2) colV = [];
      }
      if (colV.length) {
        tr.push(linea(plano(colV.map(function (k) { return k[0].slice(0, 2); })), [ta, ta + dt * 0.8], c, 4, ext));
        colV.forEach(function (k) { tr.push(mechon(k, [ta, ta + dt * 0.45], '#FFFFFF', 6, ext), mechon(k, [ta, ta + dt * 0.45], c, 3, ext)); });
        var pV = colV.map(function (k) { return k[5].slice(2); }).sort(function (p, q) { return p[1] - q[1]; });
        tr.push(tijera(plano(pV), [ta + dt * 0.5, ta + dt * 0.8], CORTE, R.desg, ext), linea(plano(pV), [ta + dt * 0.5, ta + dt * 0.8], CORTE, 3.2, ext));
        tr.push(Object.assign({ k: 'n', x: pV[0][0], y: pV[0][1], s: String(z + 1), ley: 'Línea ' + (z + 1) + ' · ' + g + '°', c: c, t: [ta + dt * 0.45, 1], x2: tb }));   /* 8-11-2026: solo el número; los grados en el reloj y el rótulo */
      }
      else if (fuerte) { tr.push(mechon(fuerte, [ta, ta + dt * 0.45], '#FFFFFF', 7, ext), mechon(fuerte, [ta, ta + dt * 0.45], c, 3.6, ext)); var qf = fuerte[fuerte.length - 1]; tr.push(Object.assign({ k: 'n', x: qf[2], y: qf[3], s: cero ? (z ? '=' : '1') : String(z + 1), ley: 'Línea ' + (z + 1) + ' · ' + g + '°' + (cero && z ? ' · a la guía' : ''), c: c, t: [ta + dt * 0.45, 1], x2: tb })); }
      tips.sort(function (p, q) { return p[0] - q[0]; });
      var tramo = [];
      if (!colV.length) tips.concat([null]).forEach(function (q) { if (q && (!tramo.length || q[0] - tramo[tramo.length - 1][0] < 50)) { tramo.push(q); return; } if (tramo.length > 1) tr.push(tijera(plano(R.desg ? tramo : seguida(tramo)), [ta + dt * 0.5, ta + dt * 0.8], CORTE, R.desg, ext)); tramo = q ? [q] : []; });
      /* Fátima, 19-10-2026: en el resultado cada capa queda resaltada en su color, con su número y su elevación */
      if (cortes.length > 1) {
        cortes.sort(function (p, q) { return p[0] - q[0]; });
        var tc = [];
        cortes.concat([null]).forEach(function (q) { if (q && (!tc.length || q[0] - tc[tc.length - 1][0] < 50)) { tc.push(q); return; } if (tc.length > 1) tr.push(linea(plano(tc), [ta + dt * 0.8, tb], c, 2.6)); tc = q ? [q] : []; });
      }
      /* chapa «capa · grados» sin pisar las de otras capas (en los básicos todas acaban en la misma línea) */
      var cand = cortes.length > 1 ? cortes : raices, qc = null;
      for (var fila = 0; fila < 4 && !qc && cand.length; fila++) {
        for (var ci = 0; ci < 13 && !qc; ci++) {
          var q0 = cand[Math.min(cand.length - 1, Math.floor(cand.length * (((z + 1) / (n + 1) + (ci % 2 ? 1 : -1) * Math.ceil(ci / 2) * 0.07 + 1) % 1)))], qy = q0[1] + [16, -30, 60, -74][fila];
          if (!puestas.some(function (o) { return Math.abs(o[0] - q0[0]) < 125 && Math.abs(o[1] - qy) < 42; })) qc = [q0[0], qy];
        }
      }
      if (qc) { puestas.push(qc); tr.push({ k: 'n', x: qc[0], y: qc[1], s: String(z + 1), ley: 'Línea ' + (z + 1) + ' · ' + g + '°' + (cero && z ? ' · a la guía' : ''), c: c, t: [ta + dt * 0.85, 1] }); }   /* 8-11-2026 (Fátima: «después de cortar, sin números grandes que tapen las capas»): solo el número; los grados van en el rótulo «Capas: …» */
      tr.push(regla(z && !cero ? (pila[z - 1] || 0) : 0, g, [ta, ta + dt * 0.45], c, 'Línea ' + (z + 1), ext));
      tr.push(rotulo('Línea ' + (z + 1) + ' · ' + g + '°' + (cero ? (z ? ' · se baja a la guía y se corta en la misma línea' : ' · guía a un dedo') : (z ? '' : ' · guía')) + (colV.length ? ' · sección vertical' : ''), c, ta, ext));
    }
    /* Fátima, 19-10-2026: «las divisiones de oreja a oreja y las particiones de atrás y de adelante nunca pueden desaparecer»:
       se dibujan encima de los mechones durante toda la escena, entre las dos líneas de oreja a oreja */
    var DIV = '#2C6FD1', t0 = [0, 0.03];
    tr = tr.concat(lineas(tramos(v, function (u) { var t = -1.62 + u * 3.24; return t < 0 ? [IZQ - 0.12, -t] : [DER + 0.12, t]; }, 90), t0, DIV, 3.6));
    tr = tr.concat(lineas(tramos(v, frente ? function (u) { return [CARA, u * 1.3]; } : function (u) { return [NUCA, 0.12 + u * 1.86]; }, 40), t0, TINTA, 3));
    for (var zp = 0; zp < n - 1; zp++) {
      var thp = frente ? 0.16 + (zp + 0.5) * (0.7 / n) : (thCapa(zp, n) + thCapa(zp + 1, n)) / 2;
      tr = tr.concat(lineas(tramos(v, frente ? function (u) { return [IZQ - 0.12 + u * (Math.PI + 0.24), thp]; } : function (u) { return [NUCA - 1.45 + u * 2.9, thp]; }, 50), t0, DIV, 2.2, { d: 1 }));
    }
    tr.push(rotulo((v === 'nuca' ? 'Atrás' : v === 'lateral' ? 'De lado' : 'De frente') + ' · línea por línea', TINTA, 0.97));
    return { v: v, tr: tr, banda: true };
  }
  /* 19-10-2026 (Fátima: «detalla la imagen y realiza ese mismo dibujo en el motor»): el pixie como en su referencia (lámina de otra
     autora, solo como guía del dibujo): herradura atrás, diagonal de lado con la nuca en secciones horizontales, la nuca entre los
     dedos y las secciones de arriba elevadas. Las elevaciones son las del pixie del sistema; el reparto de las secciones, a validar por Fátima. */
  function escPixieRef(R) {
    var pila = R.capas.pila, g0 = R.guia.g, L = [];
    /* б · atrás: raya central, herradura y línea de oreja a oreja */
    var v = 'nuca', tr = [];
    tr = tr.concat(lineas(tramos(v, function (u) { return [NUCA, 0.22 + u * 1.43]; }, 30), [0.04, 0.22], TINTA, 3, { d: 1 }));
    [-1, 1].forEach(function (sg) { tr = tr.concat(lineas(tramos(v, function (u) { return [NUCA + sg * u * 1.32, 0.22 + 1.43 * Math.pow(u, 0.75)]; }, 40), [0.26, 0.5], '#2C6FD1', 3.2, { d: 1 })); });
    tr = tr.concat(lineas(tramos(v, function (u) { return [NUCA - 1.35 + u * 2.7, 1.65]; }, 40), [0.54, 0.72], '#18906A', 3.2, { d: 1 }));
    tr.push(rotulo('1 · Raya central: de la coronilla a la altura de las orejas', TINTA, 0.04), rotulo('2 · Herradura: de la coronilla a detrás de cada oreja', '#2C6FD1', 0.26), rotulo('3 · De oreja a oreja: separa la nuca', '#18906A', 0.54));
    [[NUCA, 0.9, 'Arriba · largo'], [NUCA + 1.05, 1.35, 'Lado'], [NUCA, 1.85, 'Nuca · corto']].forEach(function (q, i) { if (seVe(v, q[0], q[1])) tr.push(chapa(pr(v, P(q[0], q[1])), q[2], COL[[6, 4, 0][i]], 0.78)); });
    L.push({ tipo: 'pix_herradura', vista: v, t: 'Pixie · divisiones de atrás', texto: 'Atrás se divide así: la raya central, de la coronilla hasta la altura de las orejas; la herradura, que baja de la coronilla hasta detrás de cada oreja; y una línea de oreja a oreja que separa la nuca. Dentro de la herradura va el largo; fuera, el corto.', a: { v: v, tr: tr, banda: true } });
    /* в · de lado: diagonal de la coronilla a detrás de la oreja y la nuca en secciones horizontales */
    v = 'lateral'; tr = [];
    tr = tr.concat(lineas(tramos(v, recta([NUCA + 0.25, 0.3], [DER + 0.32, 1.55]), 40), [0.04, 0.2], '#2C6FD1', 3.2, { d: 1 }));
    tr.push(rotulo('Diagonal: de la coronilla a detrás de la oreja', '#2C6FD1', 0.04));
    var nS = 4, tips = [];
    for (var k = 0; k < nS; k++) {
      var th = 1.95 - k * 0.12, g = pila[Math.min(k, pila.length - 1)] || g0, c = COL[k % 7], ta = 0.24 + k * 0.16, tb = ta + 0.16, ext = {};
      tr = tr.concat(lineas(tramos(v, function (u) { return [DER + 0.8 + u * 0.85, th]; }, 20), [ta, ta + 0.03], c, 2.6));
      var tk = [];
      for (var i = 0; i <= 6; i++) { var ph = DER + 0.85 + i / 6 * 0.7; if (!seVe(v, ph, th)) continue; var a = P(ph, th), ks = []; for (var m = 0; m <= 5; m++) ks.push([].concat(pr(v, a), pr(v, a.clone().add(dirElev(ph, th, g * m / 5).multiplyScalar(0.85))))); tr.push(mechon(ks, [ta + 0.03, ta + 0.09], c, 2.4, ext)); tk.push(ks[5].slice(2)); }
      if (tk.length > 1) { tr.push(tijera(plano(tk), [ta + 0.09, tb], c, false, ext), chapa(tk[tk.length - 1], (k + 1) + ' · ' + g + '°', c, ta + 0.1)); }
      tr.push(regla(k ? pila[k - 1] || g0 : 0, g, [ta + 0.03, ta + 0.09], c, 'Nuca · sección ' + (k + 1), ext));
    }
    tr.push(rotulo('La nuca en secciones horizontales, de abajo arriba', TINTA, 0.24));
    L.push({ tipo: 'pix_lado', vista: v, t: 'Pixie · de lado', texto: 'De lado, la diagonal baja de la coronilla hasta detrás de la oreja. Debajo, la nuca se trabaja en secciones horizontales de abajo arriba: ' + pila.slice(0, nS).map(function (g, k) { return 'sección ' + (k + 1) + ' a ' + g + ' grados'; }).join(', ') + '.', a: { v: v, tr: tr, banda: true } });
    /* г · atrás: la nuca se toma entre los dedos y se corta en horizontal */
    v = 'nuca'; tr = [];
    tr = tr.concat(lineas(tramos(v, function (u) { return [NUCA - 1.35 + u * 2.7, 1.65]; }, 40), [0, 0.08], '#18906A', 3, { d: 1 }));
    var th2 = 1.85, tk2 = [];
    for (var j = 0; j <= 10; j++) { var ph2 = NUCA - 0.9 + j / 10 * 1.8; if (!seVe(v, ph2, th2)) continue; var a2 = P(ph2, th2), ks2 = []; for (var m2 = 0; m2 <= 5; m2++) ks2.push([].concat(pr(v, a2), pr(v, a2.clone().add(dirElev(ph2, th2, g0 * m2 / 5).multiplyScalar(0.55))))); tr.push(mechon(ks2, [0.1, 0.35], COL[0], 2.4)); tk2.push(ks2[5].slice(2)); }
    if (tk2.length > 1) {
      var yD = tk2.reduce(function (s2, q) { return s2 + q[1]; }, 0) / tk2.length - 18;
      tr.push(linea(plano([[tk2[0][0] - 30, yD], [tk2[tk2.length - 1][0] + 30, yD]]), [0.35, 0.45], '#C9A27E', 14), linea(plano([[tk2[0][0] - 30, yD + 22], [tk2[tk2.length - 1][0] + 30, yD + 22]]), [0.35, 0.45], '#C9A27E', 14));
      tr.push(tijera(plano(tk2.map(function (q) { return [q[0], yD + 34]; })), [0.5, 0.9], CORTE, false), chapa([tk2[tk2.length - 1][0] + 40, yD + 11], '1 · ' + g0 + '°', COL[0], 0.36));
    }
    tr.push(rotulo('La nuca entre los dedos · guía a ' + g0 + '°', COL[0], 0.1), rotulo('Se corta en horizontal, por debajo de los dedos', CORTE, 0.5), regla(0, g0, [0.1, 0.35], COL[0], 'Guía de la nuca'));
    L.push({ tipo: 'pix_dedos', vista: v, t: 'Pixie · la nuca entre los dedos', texto: 'La primera sección de la nuca es la guía: se toma entre los dedos, elevada a ' + g0 + ' grados, y se corta en horizontal por debajo de los dedos.', a: { v: v, tr: tr, banda: true } });
    /* arriba: secciones de la frente a la coronilla, elevadas */
    v = 'lateral'; tr = [];
    var nA = 4, fw = P(CARA, Math.PI / 2).normalize();
    function arco(off) { var a = P(DER, 1.25).add(fw.clone().multiplyScalar(off)), b = P(IZQ, 1.25).add(fw.clone().multiplyScalar(off)); return function (u) { return sph(a.clone().lerp(b, u)); }; }
    for (var q = 0; q < nA; q++) {
      var off = 0.55 - q * 0.32, gq = pila[Math.min(pila.length - 1, 3 + q)] || 90, cq = COL[(3 + q) % 7], taq = 0.06 + q * 0.22, tbq = taq + 0.22, tkq = [], f = arco(off);
      tr = tr.concat(lineas(tramos(v, f, 30), [taq, taq + 0.03], cq, 2.6, { d: 1 }));
      for (var i3 = 0; i3 <= 8; i3++) { var c3 = f(0.22 + i3 / 8 * 0.28); if (!seVe(v, c3[0], c3[1])) continue; var a3 = P(c3[0], c3[1]), n3 = N(c3[0], c3[1]), ks3 = []; for (var m3 = 0; m3 <= 5; m3++) { var w3 = Math.sin(gq * m3 / 5 * Math.PI / 180); ks3.push([].concat(pr(v, a3), pr(v, a3.clone().add(V3(0, -1, 0).multiplyScalar(1 - w3).add(V3(0, 1, -0.3).multiplyScalar(w3)).add(n3.clone().multiplyScalar(0.25 * w3)).normalize().multiplyScalar(0.5))))); } tr.push(mechon(ks3, [taq + 0.03, taq + 0.1], cq, 2.4)); tkq.push(ks3[5].slice(2)); }
      if (tkq.length > 1) { tkq.sort(function (p1, p2) { return p1[0] - p2[0]; }); tr.push(tijera(plano(tkq), [taq + 0.1, tbq], cq, R.desg), chapa(tkq[0], (q + 5) + ' · ' + gq + '°', cq, taq + 0.12)); }
      tr.push(regla(q ? gq : (pila[2] || 75), gq, [taq + 0.03, taq + 0.1], cq, 'Arriba · sección ' + (q + 1), q < nA - 1 ? { x: tbq } : {}));
    }
    tr.push(rotulo('Arriba: secciones de la frente a la coronilla, elevadas', TINTA, 0.06));
    L.push({ tipo: 'pix_arriba', vista: v, t: 'Pixie · arriba', texto: 'Arriba, dentro de la herradura, el cabello se toma en secciones de la frente a la coronilla y cada una se eleva y se corta: ' + pila.slice(3, 3 + nA).map(function (g, k) { return 'sección ' + (k + 1) + ' a ' + g + ' grados'; }).join(', ') + '.', a: { v: v, tr: tr, banda: true } });
    return L;
  }
  /* 19-10-2026 (Fátima: «crea el verdadero pixie corto»): se deja mínimo dos dedos de la raíz. Primero se saca la forma
     (en U, en V o cuadrada), desde ahí la guía a dos dedos, luego el cabello se eleva en vertical y se corta a dos dedos,
     y al final se ve cada capa como quedó. Escenas aparte: las del pixie de antes no se tocan. */
  function escPixieCorto(R) {
    var YFL = ALTURAS.ojo.y * 0.35 + ALTURAS.nariz.y * 0.65, L = [], DOS = 0.36, TRES = 0.54, PR = CARA + 0.32, ROJ = CORTE, FORMAS = [['u', 'En U', COL[2]], ['v', 'En V', COL[4]], ['recta', 'Cuadrada', COL[0]]];
    var lin = /^(u|v|recta)$/.test(R.linea) ? R.linea : R.linea === 'redondeada' ? 'u' : 'recta';
    function thF(f, d) { return 1.98 + formaTh(f, d) * 0.9; }
    /* Fátima, 19-10-2026: abajo dos dedos de la raíz y arriba más largo (tres dedos): se toma el mechón con el de abajo y se corta menos */
    function largo(th) { return DOS + (TRES - DOS) * Math.max(0, Math.min(1, (1.5 - th) / 1.1)); }
    /* 1 · la forma de atrás: U, V y cuadrada sobre la nuca */
    var v = 'nuca', tr = [];
    FORMAS.forEach(function (F, i) {
      var ta = 0.04 + i * 0.3, ext = i < 2 ? { x: ta + 0.3 } : {};
      tr = tr.concat(lineas(tramos(v, function (u) { var d = u * 2 - 1; return [NUCA + d * 1.25, thF(F[0], d)]; }, 50), [ta, ta + 0.14], F[2], 4.5, ext));
      tr.push(rotulo('Forma ' + F[1].toLowerCase() + ' · se marca en la nuca', F[2], ta, ext));
    });
    tr.push(rotulo('Primero se saca la forma: en U, en V o cuadrada', TINTA, 0));
    L.push({ tipo: 'pixc_forma', vista: v, t: 'Pixie corto · la forma', texto: 'En el pixie corto primero se saca la forma de atrás. Se puede sacar en U, en V o cuadrada.', a: { v: v, tr: tr, banda: true } });
    /* 2 · la guía a dos dedos de la raíz, siguiendo la forma elegida */
    tr = []; var tips = [];
    tr = tr.concat(lineas(tramos(v, function (u) { var d = u * 2 - 1; return [NUCA + d * 1.25, thF(lin, d)]; }, 50), [0, 0.03], '#2C6FD1', 3.6));
    for (var i = 0; i <= 12; i++) {
      var d = i / 6 - 1, ph = NUCA + d * 1.15, th = thF(lin, d); if (!seVe(v, ph, th)) continue;
      var a = P(ph, th, 1.03), b = a.clone().add(V3(0, -0.85, 0)), c = a.clone().add(V3(0, -DOS, 0));
      tr.push(linea(plano([pr(v, a), pr(v, b)]), [0.08, 0.3], '#8E847A', 2), linea(plano([pr(v, a), pr(v, c)]), [0.3, 0.45], COL[0], 3.4));
      tips.push(pr(v, c));
    }
    if (tips.length > 1) {
      tr.push(tijera(plano(tips), [0.5, 0.85], ROJ, false));
      var m0 = tips[Math.floor(tips.length / 2)];
      tr.push(chapa([m0[0] + 70, m0[1] - 22], '2 dedos', COL[0], 0.32), linea(plano(tips), [0.85, 0.95], COL[0], 3.4));
    }
    tr.push(rotulo('La forma ' + (FORMAS.filter(function (F) { return F[0] === lin; })[0] || FORMAS[2])[1].toLowerCase() + ' en la raíz', '#2C6FD1', 0), rotulo('Guía: se deja dos dedos desde la raíz', COL[0], 0.3), rotulo('Se corta la guía a dos dedos', ROJ, 0.5));
    L.push({ tipo: 'pixc_guia', vista: v, t: 'Pixie corto · guía a dos dedos', texto: 'Desde la forma se saca la guía: se deja mínimo dos dedos desde la raíz y ahí se corta.', a: { v: v, tr: tr, banda: true } });
    /* 3 · de lado: secciones verticales, el cabello elevado en vertical y cortado a dos dedos */
    v = 'lateral'; tr = [];
    var nS = 5, secs = [];
    for (var k = 0; k < nS; k++) secs.push(DER + 0.3 + k * ((NUCA + 2 * Math.PI - DER - 0.75) / (nS - 1)));
    secs.forEach(function (ph, k) {
      var c = COL[k % 7], ta = 0.04 + k * 0.18, tb = ta + 0.18, ext = k < nS - 1 ? { x: tb } : {}, tk = [];
      tr = tr.concat(lineas(tramos(v, function (u) { return [ph, 0.35 + u * 1.62]; }, 30), [ta, ta + 0.03], c, 2.6, { d: 1 }));
      for (var j = 0; j <= 8; j++) {
        var th = 0.4 + j * 0.19; if (!seVe(v, ph, th)) continue;
        var a = P(ph, th), n = N(ph, th), ks = [], kl = [];
        for (var m = 0; m <= 5; m++) { var w = m / 5, dd = V3(0, -1, 0).multiplyScalar(1 - w).add(n.clone().multiplyScalar(w)).normalize(); ks.push([].concat(pr(v, a), pr(v, a.clone().add(dd.clone().multiplyScalar(largo(th)))))); kl.push([].concat(pr(v, a.clone().add(dd.clone().multiplyScalar(largo(th)))), pr(v, a.clone().add(dd.multiplyScalar(0.8))))); }
        tr.push(mechon(kl, [ta + 0.02, ta + 0.08], '#8E847A', 1.8, { x: ta + 0.11 }), mechon(ks, [ta + 0.02, ta + 0.08], c, 3));
        tk.push(ks[5].slice(2));
      }
      if (tk.length > 1) tr.push(tijera(plano(tk), [ta + 0.08, ta + 0.15], ROJ, false, ext), linea(plano(tk), [ta + 0.15, tb], c, 2.4), chapa(tk[tk.length - 1], (k + 1) + ' · 90°', c, ta + 0.12));
      tr.push(regla(0, 90, [ta + 0.02, ta + 0.08], c, 'Sección ' + (k + 1) + ' · vertical', ext));
    });
    tr.push(rotulo('Secciones verticales · el cabello se eleva en vertical', TINTA, 0.04), rotulo('Abajo dos dedos · arriba se corta menos: tres dedos', ROJ, 0.12));
    L.push({ tipo: 'pixc_vertical', vista: v, t: 'Pixie corto · elevado en vertical', texto: 'Desde la guía, el cabello se toma en secciones verticales y se eleva en vertical, a noventa grados de la cabeza. Abajo cada mechón se corta a dos dedos de la raíz, igual que la guía. Arriba se toma el mechón junto con el de abajo como guía y se corta menos, a unos tres dedos, para que quede más alargado.', a: { v: v, tr: tr, banda: true } });
    /* 4 · el resultado de cada capa */
    [['lateral', 'de lado'], ['nuca', 'atrás'], ['frente', 'de frente']].forEach(function (q) {
      var v2 = q[0], tr2 = [];
      secs.forEach(function (ph0, k) {
        var c = COL[k % 7], ta = 0.05 + k * 0.17, pts = [];
        var phs = v2 === 'nuca' ? [NUCA - 1.1 + k * 0.55] : v2 === 'frente' ? [CARA - 1.1 + k * 0.55] : [ph0];
        phs.forEach(function (ph) {
          for (var j = 0; j <= 9; j++) {
            var th = 0.35 + j * 0.18; if (v2 === 'nuca') th = Math.min(th, thF(lin, (ph - NUCA) / 1.25)); if (v2 === 'frente' && th > 1.0 + 0.5 * Math.abs(ph - CARA) / 1.1) continue; if (!seVe(v2, ph, th)) continue;
            var a = P(ph, th), n = N(ph, th), dd = n.clone().multiplyScalar(0.35).add(V3(0, -1, 0)).normalize(), b = a.clone().add(dd.multiplyScalar(largo(th)));
            /* Fátima, 19-10-2026: delante más largo y cayendo de ladito hacia ambos lados, hasta entre el ojo y la nariz */
            if (v2 === 'frente' && Math.abs(ph - CARA) < 0.95 && th < 1.15) {
              var fw = P(CARA, Math.PI / 2).normalize(), o = V3(a.x, 0, a.z); o.sub(fw.clone().multiplyScalar(o.dot(fw))); if (o.length() < 0.05) o = V3(fw.z, 0, -fw.x).multiplyScalar(ph < CARA ? 1 : -1); o.normalize();
              /* la línea va de lado (raya en PR): el cabello cae desde la raya hacia cada lado, con suficiente cabello en ambos */
              o = V3(fw.z, 0, -fw.x).multiplyScalar(ph < PR ? -1 : 1).normalize();
              var bL = a.clone().add(o.clone().multiplyScalar(0.42 + 0.25 * (1 - Math.min(1, Math.abs(ph - PR))))).add(fw.clone().multiplyScalar(0.12)); bL.y = YFL - 0.1 * Math.abs(ph - CARA);
              var cL = a.clone().add(fw.clone().multiplyScalar(0.3)).add(o.clone().multiplyScalar(0.15)); cL.y = Math.max(a.y, cL.y);
              var bz = bezier(v2, a, cL, bL, 12); tr2.push(linea(bz, [ta, ta + 0.1], c, 3)); pts.push([bz[bz.length - 2], bz[bz.length - 1]]); continue;
            }
            tr2.push(linea(plano([pr(v2, a), pr(v2, b)]), [ta, ta + 0.1], c, 3)); pts.push(pr(v2, b));
          }
        });
        if (pts.length > 1) tr2.push(linea(plano(pts), [ta + 0.1, ta + 0.15], c, 2.4, { d: 1 }), chapa(pts[pts.length - 1], 'Capa ' + (k + 1), c, ta + 0.12));
      });
      tr2.push(rotulo('Cómo quedó cada capa · ' + q[1] + ' · abajo dos dedos, arriba tres', TINTA, 0.05));
      if (v2 === 'frente') { tr2.push(rotulo('Delante más largo · cae a ambos lados, entre el ojo y la nariz', COL[2], 0.6)); tr2 = tr2.concat(lineas(tramos(v2, function (u) { return [PR, 0.05 + u * 1.0]; }, 30), [0, 0.03], TINTA, 3)); tr2.push(rotulo('Raya de lado', TINTA, 0)); }
      L.push({ tipo: 'pixc_queda_' + v2, vista: v2, t: 'Pixie corto · cómo queda ' + q[1], texto: v2 === 'frente' ? 'De frente se deja un poco más largo, con la raya de lado, y el cabello cae hacia ambos lados, con suficiente cabello en cada uno, como un flequillo que llega entre donde termina el ojo y la nariz. Atrás y a los lados queda a dos dedos.' : 'Así queda cada capa: abajo a dos dedos de la raíz y arriba más largo, a tres dedos, con la forma de atrás marcada.', a: { v: v2, tr: tr2, banda: true } });
    });
    /* Fátima, 19-10-2026: de lado se saca la forma en curvatura por encima de la oreja, alineada con delante, para que el corte
       quede definido y la oreja descubierta; en la nuca, la forma de atrás */
    var v4 = 'lateral', tr4 = [], ruta = [], tk4 = [];
    function seg(a, b, nn) { for (var i = 0; i <= nn; i++) { var u = i / nn; ruta.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } }
    /* 19-10-2026 (Fátima: «la tijera sobrepasó la oreja, tenía que quedar al ras; la curva pequeña, en U, sacada desde la nuca,
       como un sombreado»): la curva abraza la oreja del maniquí (centro DER − 0,05 · 1,72, radio ≈ 0,11 × 0,13) con poco margen, en U suave,
       y se recorre de la nuca hacia delante */
    var OC = [DER - 0.05, 1.72], OW = 0.24, OB = 1.8, OH = 0.24;
    seg([NUCA + 2 * Math.PI - 0.25, thF(lin, 0.2)], [OC[0] + OW, OB], 10);
    for (var i4 = 1; i4 < 20; i4++) { var d4 = OW - 2 * OW * i4 / 20; ruta.push([OC[0] + d4, OB - OH * Math.sqrt((1 + Math.cos(Math.PI * d4 / OW)) / 2)]); }
    seg([OC[0] - OW, OB], [CARA + 0.6, 1.8], 10);
    tr4 = tr4.concat(lineas(tramos(v4, function (u) { var k = Math.min(ruta.length - 1, Math.round(u * (ruta.length - 1))); return ruta[k]; }, ruta.length - 1), [0.05, 0.3], '#2C6FD1', 4));
    ruta.forEach(function (q, i) {
      if (i % 3 || !seVe(v4, q[0], q[1])) return;
      var a4 = P(q[0], q[1], 1.02), r4 = P(q[0], Math.max(0.9, q[1] - 0.55), 1.03);
      tr4.push(linea(plano([pr(v4, r4), pr(v4, a4.clone().add(V3(0, -0.3, 0)))]), [0.3, 0.45], '#8E847A', 2, { x: 0.75 }), linea(plano([pr(v4, r4), pr(v4, a4)]), [0.7, 0.8], COL[5], 2.6));
      tk4.push(pr(v4, a4));
    });
    if (tk4.length > 1) tr4.push(tijera(plano(tk4), [0.45, 0.75], ROJ, false));
    tr4.push(rotulo('Desde la nuca: curva pequeña en U, al ras de la oreja', '#2C6FD1', 0.05), rotulo('Alineada con delante y con la nuca: la oreja queda descubierta', COL[5], 0.3), rotulo('La tijera sigue la curva, sin pasar la oreja', ROJ, 0.45));
    L.push({ tipo: 'pixc_oreja', vista: v4, t: 'Pixie corto · curva por encima de la oreja', texto: 'De lado se saca la forma desde la nuca, con el mismo corte, como un sombreado: una curva pequeña en U por encima de la oreja, al ras, sin que la tijera pase la oreja, alineada con la parte de delante. Así el corte queda definido y la oreja descubierta.', a: { v: v4, tr: tr4, banda: true } });
    /* emparejar: el largo de delante se une con los dos dedos de atrás, a 0°, de lado */
    var v3 = 'lateral', tr3 = [], pe = [], yAtras = P(NUCA, thF(lin, 0)).y - DOS;
    for (var e = 0; e <= 14; e++) {
      var w = e / 14, ph3 = CARA + 0.45 + w * (Math.PI - 0.75), th3 = 1.2 + 0.35 * w; if (!seVe(v3, ph3, th3)) continue;
      var a3 = P(ph3, th3, 1.03), yE = YFL + (yAtras - YFL) * Math.pow(w, 0.8), b3 = V3(a3.x * 1.04, Math.min(a3.y - 0.08, yE), a3.z * 1.04), lg = V3(a3.x * 1.04, Math.min(a3.y - 0.08, yE) - 0.35, a3.z * 1.04);
      tr3.push(linea(plano([pr(v3, a3), pr(v3, lg)]), [0.05, 0.3], '#8E847A', 2, { x: 0.6 }), linea(plano([pr(v3, a3), pr(v3, b3)]), [0.55, 0.62], COL[3], 2.6));
      pe.push(pr(v3, b3));
    }
    if (pe.length > 1) tr3.push(tijera(plano(pe), [0.3, 0.6], ROJ, false), linea(plano(pe), [0.6, 0.75], COL[3], 3.2));
    tr3.push(rotulo('Se empareja delante con atrás · a 0°, hacia el suelo', TINTA, 0.05), rotulo('Del largo de delante a los dos dedos de atrás', COL[3], 0.3), regla(0, 0, [0.05, 0.3], COL[3], 'Emparejar · 0°'));
    L.push({ tipo: 'pixc_emparejar', vista: v3, t: 'Pixie corto · emparejar delante y atrás', texto: 'Al final se empareja todo: a cero grados, hacia el suelo, se une el largo de delante con los dos dedos de atrás y se le hace su forma, atrás y adelante.', a: { v: v3, tr: tr3, banda: true } });
    return L;
  }
  function escenas(id) {
    var R = typeof id === 'object' ? id : receta(id); if (!R) return null;
    var A = ALTURAS[R.altura], pila = R.capas.pila;
    /* Fátima, 19-10-2026: corte básico (todo a 0°): la primera línea es la guía y las demás se llevan a ella y se emparejan;
       de frente, horizontal con cualquier cabello, porque no hay numeración de elevación */
    var cero = !R.punto && pila.concat(R.frente.pila || [], (R.lateral && R.lateral.pila) || []).every(function (g) { return !g; });
    /* Fátima, 15-10-2026: el alumno oye «mechón», no las zonas del motor (Z0…Z6) */
    var capasTxt = pila.map(function (g, z) { return z === 0 ? 'primer mechón, ' + (g ? 'elevado a ' + g + ' grados' : 'corte recto a 0 grados') : 'el mechón ' + (z + 1) + (g ? ', lo elevamos a ' + g + ' grados' : ', también a 0 grados'); }).join('; ') +
      (R.linea === 'recta' ? '. Línea de corte recta: el corte queda cuadrado' : R.linea === 'redondeada' ? '. La línea de corte se lleva hacia delante: el corte queda redondeado' : FORMAS_ATRAS[R.linea] ? '. Atrás, línea ' + FORMAS_ATRAS[R.linea].n + ': el cabello cae natural y las secciones van paralelas a la línea' : '');
    var recto = R.forma === 'recto';
    var lat = R.liso ? 'El lateral, delante de la división de oreja a oreja. ' + (R.libre ? 'Secciones horizontales.' : 'Cabello liso extremo: las secciones van horizontales, porque en vertical el filo deja escalón.') :
      R.punto ? 'El lateral, delante de la división de oreja a oreja. Cada mechón se lleva al mismo punto y ahí se corta' + (R.desg ? ', desgrafilando.' : '.') :
      'El lateral: las líneas nacen en la división de oreja a oreja y van hacia la cara. Cada línea se lleva al frente con su número y se corta en la punta: ' + ((R.lateral && R.lateral.pila.length ? R.lateral.pila : R.frente.pila.length ? R.frente.pila : R.capas.pila).map(function (g, k) { return 'línea ' + (k + 1) + ' a ' + g + ' grados'; }).join(', ')) + '.';
    var fr = 'De frente, ' + (R.fuenteAltura === 'ejemplo' ? 'en este ejemplo la guía se saca ' + A.n + '; según el corte puede sacarse bajo las cejas, bajo el ojo, bajo la nariz o donde termina el rostro. ' : 'la guía se saca ' + A.n + '. ') +
      (R.liso ? 'Secciones horizontales. ' : 'Líneas verticales: de cada una baja su mechón y las puntas marcan la línea de corte' + (R.desg ? ', que se desgrafila. ' : '. ')) + txt(R.frente.texto);
    /* Fátima, 19-10-2026: «los únicos cortes que se pueden realizar en horizontal son los cortes rectos»: desde la guía, a un dedo,
       los demás mechones se cortan a esa misma línea. Redondeado, U y V: secciones verticales siguiendo su línea (a validar por Fátima). */
    var recto0 = cero && lineaDe(R) === 'recta', hz0 = cero;   /* 1-12-2026 (Fátima): todo corte a 0° va en horizontal; recto0 solo para decir «recto» */
    if (cero) R = Object.assign({}, R, { cero: true });
    if (cero) lat = 'El lateral, delante de la división de oreja a oreja. ' + (recto0 ? 'Corte recto: secciones horizontales.' : 'Sin elevación: secciones horizontales.') + ' Cada mechón se baja a 0 grados hasta la línea de la guía, a un dedo, y se corta en esa misma línea.';
    if (cero && R.nivelar) fr = 'De frente no se saca otra guía: el cabello se peina desde la raya hacia los lados, se baja a 0 grados y se empareja con la línea que quedó atrás. ' +
      (R.fleco === 'pollina' ? 'La pollina se separa delante y se corta al ras de la ceja o un poquito más abajo, nunca más arriba. ' : R.fleco === 'lado' ? 'El flequillo de lado se saca más abajo de los ojos, colocándolo en triángulo, cortando en triángulo, y se peina de lado, sin dejar huecos. ' : 'Es un corte sin pollina: delante queda el mismo largo que atrás. ') +
      (recto0 ? 'Es un corte recto: se corta en horizontal, en esa misma línea.' : 'Se corta en horizontal, siguiendo la línea ' + ({ redondeada: 'redondeada', u: 'en U', v: 'en V', a: 'en A' }[lineaDe(R)] || '') + '.');
    else if (cero) fr = 'De frente, la guía se saca ' + A.n + ' y se corta a un dedo. Todo va a 0 grados: cada mechón se baja hasta la línea de la guía y se corta en esa misma línea. ' + (recto0 ? 'Es un corte recto: las secciones van en horizontal y el corte se hace recto.' : 'No lleva elevación: las secciones van en horizontal y el corte sigue la línea ' + ({ redondeada: 'redondeada', u: 'en U', v: 'en V', a: 'en A' }[lineaDe(R)] || '') + '.') + ' ' + txt(R.frente.texto);
    /* 30-10-2026 (Fátima: «emparejas con el que quedó atrás»): con capas también se nivela delante con atrás; el título y la voz dicen lo mismo que el dibujo */
    else if (R.nivelar) fr = 'De frente no se saca una guía a una altura fija: el cabello se peina desde la raya hacia los lados, la línea que quedó atrás es la base y cada línea se corta a su elevación: ' +
      (R.frente.pila.length ? R.frente.pila : pila).slice(0, 6).map(function (g, k) { return (k ? 'línea ' + (k + 1) : 'la del centro') + ' a ' + g + ' grados'; }).join(', ') + '. ' +
      (R.liso ? 'Secciones horizontales.' : 'Líneas verticales: de cada una baja su mechón' + (R.desg ? ' y se desgrafila.' : '.'));
    var L = [
      { tipo: 'seccion', vista: 'tres', t: 'Seccionado', texto: 'Primero se divide la cabeza: raya central de la frente a la nuca, de oreja a oreja por arriba y una línea horizontal en la nuca. El lateral siempre se separa de oreja a oreja: la parte de atrás se corta de una forma y la de delante de otra.', a: escSeccion(R) },
      { tipo: 'particion', vista: 'nuca', t: 'Particiones de atrás', texto: vertDe(R) ? 'Antes de cortar, atrás: la raya central de la coronilla hasta donde termina el cuello. Encima, las secciones verticales, y dentro de cada sección las líneas horizontales que separan cada mechón, de abajo arriba.' : 'Atrás, la raya central de la coronilla a la nuca y las particiones horizontales que la cruzan: una sección por cada capa, de abajo arriba.', a: escParticion(R) },
      { tipo: 'guia', vista: 'nuca', t: 'Línea guía en la nuca', texto: (/^línea guía en la nuca/i.test(txt(R.guia.texto)) ? '' : 'Línea guía en la nuca a ' + R.guia.g + ' grados. ') + txt(R.guia.texto), a: escGuia(R) },   /* 26-10-2026: sin repetir la frase */
      { tipo: 'capas', vista: 'nuca', t: 'Capas de abajo arriba', texto: 'Ahora las capas, de abajo arriba: ' + capasTxt + '. ' + txt(R.capas.texto), a: escCapas(R) },
      { tipo: 'lateral', vista: 'lateral', t: 'El lateral', texto: lat, a: escLateral(R) },
      { tipo: 'frente', vista: 'frente', t: R.nivelar ? (cero ? 'El frente · se empareja con atrás' : 'El frente · desde la elevación') + (R.fleco === 'pollina' ? ' · pollina' : R.fleco === 'lado' ? ' · flequillo de lado' : '') : 'El frente · guía ' + A.n, texto: fr, a: escFrente(cero ? Object.assign({}, R, recto0 ? { forma: 'recto', liso: true, libre: true, cero: true } : { forma: 'arco', liso: true, libre: true, cero: true }) : R) },
      { tipo: 'pulir', vista: 'lateral', t: 'Pulir puntas', texto: 'Para terminar se pulen las puntas: se agarra el cabello de atrás y el de delante, nada más en la punta, para nivelar el cabello.', a: escPulir(R) }
    ];
    if (R.liso) L.splice(L.map(function (e) { return e.tipo; }).indexOf('capas') + 1, 0, { tipo: 'error_liso', vista: 'nuca', t: 'Error común · cabello liso extremo', texto: 'Error común: en cabello liso extremo no se corta en vertical, porque deja trasquilado. En liso extremo todas las capas se cortan en horizontal, de abajo arriba. En cabello normal u ondulado, las secciones van en vertical.', a: escErrorLiso(R) });
    if (!R.liso && !hz0) L.splice(L.map(function (e) { return e.tipo; }).indexOf('capas') + 1, 0, { tipo: 'error_mixto', vista: 'nuca', t: 'Error común · cabello mixto u ondulado', texto: 'Error común: en cabello mixto u ondulado no se corta en horizontal, porque queda trasquilado. Se corta en vertical. En cabello liso extremo es al revés: todas las capas en horizontal.', a: escErrorMixto(R) });
    /* 30-10-2026 (Fátima): emparejar va al final, después del frente; delante se lleva a lo que quedó atrás */
    if (!R.liso && !R.punto && R.emparejar !== 'no') L.splice(L.map(function (e) { return e.tipo; }).indexOf('frente') + 1, 0, R.emparejar === 'atras' ?
      { tipo: 'emparejar', vista: 'lateral', t: 'Emparejar delante con atrás · corte redondo', texto: 'Para terminar, después del frente, se agarra un mechón de delante y se peina hacia atrás a cero grados, hacia el suelo, sin elevarlo, y se une con el de atrás, que también cae a cero grados. Así sale el corte redondo.', a: escEmparejar(R) } :
      { tipo: 'emparejar', vista: 'lateral', t: 'Emparejar delante con atrás', texto: 'Para terminar, delante se empareja con lo que quedó atrás: se agarra un mechón de delante, se peina hacia atrás a cero grados, hacia el suelo, sin elevarlo, y se une con el de atrás. Lo de atrás no se vuelve a cortar: solo se corta la punta de delante que sobra.', a: escEmparejar(R) });
    L.forEach(function (e) { if (e.a && e.a.v) e.vista = e.a.v; });
    if (R.oblicua) L.splice(1, 0, { tipo: 'oblicua', vista: 'nuca', t: 'Partición oblicua · box universal', texto: 'Partición oblicua: dos diagonales en X que bajan hacia detrás de las orejas. La nuca se corta en abanico, los lados en secciones diagonales y arriba queda el triángulo.', a: escOblicua(R) });
    if (R.libre) L.forEach(function (e) { if (e.tipo === 'guia') e.texto = 'Línea guía en la nuca a ' + R.guia.g + ' grados, medida desde la caída natural.'; });
    /* 19-10-2026 (Fátima: «el cabello debe lavarse antes de cortar; debe estar mojado»): primera escena de cada corte, salvo los
       que se cortan en seco (rizado y afro). Animación del agua de EU_PARTICIONES (la misma del aclarado). */
    var AY = window.EU_PARTICIONES && window.EU_PARTICIONES.ayudas;
    if (AY && AY.escCierre && !/^(rizado|afro)$/.test(R.cab || '') && !/seco/i.test(R.n || '')) {
      /* 26-10-2026 (Fátima: «primero se lava el cabello, se seca con una toalla, se coloca la capa y luego comienza el corte») */
      try { var aL = AY.escCierre(KIT, true, 'Lavar · secar con toalla · capa'); L.unshift({ tipo: 'lavado', vista: aL.v || 'lateral', t: 'Antes de cortar · lavar, secar con toalla y poner la capa', texto: 'Primero se lava el cabello. Ya lavado, se seca con una toalla y se coloca la capa. Luego comienza el corte: el cabello debe estar mojado para cortarlo.', a: aL }); } catch (e) { }
    }
    if (/pixie/i.test(R.n || '')) { try { var LP = escPixieRef(R), iq = L.map(function (e) { return e.tipo; }).indexOf('particion') + 1; L.splice.apply(L, [iq, 0].concat(LP)); } catch (e) { } }
    /* 19-10-2026 (Fátima): el pixie corto a dos dedos, después de las escenas de referencia del pixie */
    if (/pixie/i.test(R.n || '')) { try { var LC = escPixieCorto(R), ip = L.map(function (e) { return e.tipo; }).lastIndexOf('pix_arriba') + 1 || L.map(function (e) { return e.tipo; }).indexOf('particion') + 1; L.splice.apply(L, [ip, 0].concat(LC)); } catch (e) { } }
    /* geometría calculada: ángulos y largos (calculadora capilar) y coronilla en triángulo oblicuo */
    var CC = window.EU_CALCULO_CAPILAR, calc = null;
    /* 30-10-2026 (Fátima: «a 0 grados se nivela y de esa misma forma se corta»): todo a 0° → guía fija aunque el corte vaya al punto
       (Lob, Bob asimétrico, Flequillo desfilado, Blunt salían con guía móvil y cada línea 1 o 2 dedos más larga: parecían en capas) */
    var todo0 = pila.concat(R.frente.pila || [], (R.lateral && R.lateral.pila) || []).every(function (g) { return !g; });
    try { calc = CC ? CC.calcular({ capas: pila, guias: R.guias && R.guias.length ? R.guias : cero || todo0 ? ['f'] : R.guias, ref: R.ref }, medDe(R)) : null; } catch (e) { calc = null; }
    var ic = L.map(function (e) { return e.tipo; }).indexOf('capas') + 1;
    if (R.coronilla) {
      L.splice(ic++, 0, { tipo: 'coronilla', vista: 'cenit', t: 'Coronilla · triángulo', texto: 'La coronilla se corta en un triángulo pequeño: la base hacia delante, sin tocar los laterales de la frente, y el vértice en la coronilla, con secciones oblicuas. Cada mechón se eleva a ' + R.coronilla.g + ' grados.', a: escCoronilla(R) });
      L.splice(ic++, 0, { tipo: 'coronilla_atras', vista: 'nuca', t: 'Coronilla · vista de atrás', texto: 'Visto de atrás, del vértice de la coronilla baja la raya central y a cada lado las secciones en espiga, de arriba abajo. Cada sección se corta con su número: ' + pila.slice(0, 6).map(function (g, k) { return 'sección ' + (k + 1) + ' a ' + g + ' grados'; }).join(', ') + '.', a: escCoronillaAtras(R) });
    }
    if (calc) {
      var esq = []; calc.capas.forEach(function (c) { var t = CC.fmt(c.ang) + '°: ' + c.escuadra; if (c.ang && esq.indexOf(t) < 0) esq.push(t); });
      L.splice(ic, 0, { tipo: 'angulos', vista: 'lateral', t: 'Ángulos y largos · escuadra y transportador', texto: (cero ? 'Corte básico a 0 grados: la primera línea que se corta es la guía. Cada línea de arriba se baja a 0 grados hasta esa primera guía y se corta pareja con ella, así todo queda emparejado. ' : '') + 'Ángulos y largos de cada capa, de abajo arriba, medidos ' + (calc.ref === 'suelo' ? 'desde el suelo' : 'desde el cráneo') + '. ' + calc.texto + (esq.length ? ' Cómo se trazan: ' + esq.join('; ') + '.' : ''), a: escAngulos(R, calc) });
    }
    /* línea por línea, atrás, de lado y de frente (después de los ángulos) */
    var iP = L.map(function (e) { return e.tipo; }).indexOf('lateral');
    var txP = !R.liso && !hz0 ? 'Por secciones verticales, una detrás de otra. En cada sección, de abajo arriba, cada mechón se sujeta en vertical a su elevación: ' + pila.slice(0, 7).map(function (g, k) { return 'mechón ' + (k + 1) + ' a ' + g + ' grados'; }).join(', ') + '. Se corta en vertical y el cabello cae a su largo. Lo que ya está cortado no se vuelve a tocar.' : cero ? 'Línea por línea, de abajo arriba. La guía se corta a un dedo y cada línea de arriba se baja a 0 grados hasta esa misma línea y se corta ahí, pareja con la guía.' :
      'Línea por línea, de abajo arriba: ' + pila.slice(0, 7).map(function (g, k) { return 'línea ' + (k + 1) + ' a ' + g + ' grados'; }).join(', ') + '. Cada mechón se lleva a su elevación, se corta en la punta y después cae a su largo.';
    /* 26-10-2026 (Fátima: «estás creando muchas animaciones»): en los cortes a 0° no hay elevación que ver de lado y el frente ya
       tiene su escena («El frente»): «Línea por línea» solo atrás. Con elevación, las tres vistas como antes. */
    /* 25-11-2026 (Fátima: «esta escena no se entiende, confunde; dejamos la de las capitas»): sin «Línea por línea · atrás» cuando se
       corta en secciones verticales (la de atrás se ve en «Cómo queda», mechón a mechón); en liso extremo y en el recto a 0° se queda */
    var vertN = !R.liso && !R.cero;
    [['nuca', 'atrás', txP], ['lateral', 'de lado', 'De lado se ve mejor la elevación: ' + txP], ['frente', 'de frente', 'De frente, el cabello se peina en líneas finas y se corta ' + (recto0 || R.forma === 'recto' ? 'recto, ' : 'siguiendo la línea, ') + (R.nivelar ? 'emparejado con la línea de atrás.' : 'con la guía ' + A.n + '.')]].filter(function (q) { return (!cero || q[0] === 'nuca') && !(q[0] === 'nuca' && vertN); }).forEach(function (q, j) {
      /* 30-10-2026 (Fátima: «no perderse entre lo de atrás y lo de adelante»): cada zona se cierra entera antes de pasar a la otra:
         atrás antes del lateral, de lado después del lateral, de frente después del frente (antes las tres iban antes del lateral) */
      var tps = L.map(function (e) { return e.tipo; }), at = q[0] === 'nuca' ? tps.indexOf('lateral') : tps.indexOf(q[0]) + 1;
      if (at < (q[0] === 'nuca' ? 0 : 1)) at = iP + j;
      try { L.splice(at, 0, { tipo: 'peinado_' + q[0], vista: q[0], t: 'Línea por línea · ' + q[1], texto: q[2], a: escPeinado(R, q[0], calc) }); } catch (e) { }
    });
    /* 26-10-2026 (Fátima: «el curso tiene que tener coherencia con los test»; «los únicos cortes que se hacen horizontales son los
       cortes que no llevan ningún tipo de movimiento de elevación»): en el corte recto a 0° las preguntas dicen lo mismo que la clase */
    var qs = hz0 ? [{ e: '¿Cómo se toman las secciones del lateral en ' + R.n.toLowerCase() + '?', o: ['Verticales', 'Horizontales'], c: 1, x: (recto0 ? 'Es un corte recto sin elevación' : 'Es un corte sin elevación') + ': los únicos cortes que se hacen horizontales son los que no llevan ninguna elevación.' }]
      : [{ e: '¿Cómo se toman las secciones del lateral en ' + R.n.toLowerCase() + '?', o: ['Verticales', 'Horizontales'], c: R.liso ? 1 : 0, x: R.liso ? 'Es cabello liso extremo: en vertical el filo deja escalón.' : 'Siempre en vertical, salvo en cabello liso extremo.' }];
    if (recto0 && R.nivelar) qs.push({ e: 'En ' + R.n.toLowerCase() + ', ¿con qué se empareja el cabello de delante?', o: ['Con la línea que quedó atrás', 'Con una guía bajo la nariz', 'Con una guía bajo las cejas'], c: 0, x: R.fleco ? 'Los lados se emparejan con la línea de atrás; solo ' + (R.fleco === 'lado' ? 'el flequillo de lado' : 'la pollina') + ' lleva su propia altura.' : 'Si el corte es recto y no tiene pollina, se empareja con el corte de atrás: una guía bajo la nariz sería otro corte, con pollina.' });
    else qs.push({ e: '¿Qué pasa si un cabello ' + (R.liso ? 'liso extremo se corta en vertical' : 'mixto u ondulado se corta en horizontal') + '?', o: ['Queda trasquilado', 'Queda igual', 'Queda más largo'], c: 0, x: R.liso ? 'En liso extremo todas las capas se cortan en horizontal.' : 'En cabello mixto u ondulado las secciones van en vertical.' });
    if (R.fuenteAltura !== 'ejemplo' && !R.nivelar) { var ks = Object.keys(ALTURAS).filter(function (k) { return k !== R.altura && k !== 'hombro'; }), gi = (R.n.length + pila.length) % ks.length; ks = ks.slice(gi).concat(ks.slice(0, gi)).slice(0, 3); ks.splice((R.n.length) % 4, 0, R.altura); qs.push({ e: '¿Desde dónde se saca la guía del frente en ' + R.n.toLowerCase() + '?', o: ks.map(function (k) { return 'Desde ' + ALTURAS[k].n; }), c: ks.indexOf(R.altura) }); }
    if (calc) {
      var FORMAS = ['línea sólida · un solo largo', 'capas uniformes', 'graduación · escalonado (peso abajo)', 'capas en aumento (más cortas arriba)', 'forma combinada'];
      var ops = FORMAS.filter(function (f) { return f !== calc.forma; }).slice((R.n.length + pila.length) % 3, (R.n.length + pila.length) % 3 + 2); ops.splice(pila.length % 3, 0, calc.forma);
      qs.push({ e: 'Con estas elevaciones (' + pila.join(' · ') + '°), ¿qué forma resulta en ' + R.n.toLowerCase() + '?', o: ops, c: ops.indexOf(calc.forma), x: 'Largos calculados: ' + calc.largos.map(function (x) { return CC.fmt(x); }).join(' · ') + ' cm.' });
    }
    /* Fátima, 10-10-2026: el resultado del corte, dando la vuelta a la cabeza */
    var nomQ = { recta: 'recta, en cuadrado', redondeada: 'en forma redonda', u: 'en U', v: 'en V', a: 'en A', diag_delante: 'en diagonal hacia delante', diag_atras: 'en diagonal hacia atrás', semi_u: 'en semi-U', semi_v: 'en semi-V', semirredondo: 'en forma semirredonda' }[lineaDe(R)];
    [['nuca', 'atrás', 'Damos la vuelta a la cabeza para ver cómo queda el corte. Por detrás: antes, el cabello largo; la tijera sigue la línea ' + nomQ + '; después, el corte terminado.'],
     ['lateral', 'lateral', 'Ahora de lado: así cae el cabello cortado y así se ve la línea ' + nomQ + ' de perfil.'],
     ['frente', 'de frente', 'Y de frente: el cabello enmarca el rostro y se ve la forma final del corte.']].forEach(function (q, iq) {
      var enLineas = !cortoDe(R) && difCapas(R.capas.pila, R), a = enLineas ? escQuedaLineas(R, q[0]) : escQueda(R, q[0]);
      if (q[0] === 'frente' && !cortoDe(R) && (R.fleco || R.flecoForma)) a = conFleco(a, R);
      /* 26-11-2026 (Fátima: «en la parte del lado hay que visualizar también»): de lado, el flequillo a su largo y con su forma */
      if (q[0] === 'lateral' && !cortoDe(R) && (R.fleco || R.flecoForma)) a = Object.assign({}, a, { tr: (a.tr || []).concat(flecoLateral(R, 'lateral', 0.93)) });
      var pq = (q[0] === 'frente' && R.frente.pila.length ? R.frente.pila : pila).slice(0, 7);
      var txQ = enLineas ? q[2] + ' Cada capa se lleva a su elevación, se corta en la punta y cae a su largo: ' + pq.map(function (g, k) { return 'capa ' + (k + 1) + ' a ' + g + ' grados'; }).join(', ') + '.' : q[2];
      /* 30-10-2026 (Fátima: «no puede haber tres cortes en una escena sin identificar»): es el MISMO corte visto de tres lados */
      L.push({ tipo: 'queda_' + q[0], vista: q[0], t: 'Cómo queda · ' + R.n + ' · vista ' + (iq + 1) + ' de 3 · ' + q[1], texto: 'El mismo corte, ' + R.n + ', vista ' + (iq + 1) + ' de 3. ' + txQ, a: a });
    });
    /* Fátima, 19-10-2026: los cortos, además, como su lámina (de lado y atrás, nuca en punta sobre el cuello) */
    if (cortoDe(R)) [['lateral', 'de lado', 'Así queda el corto de lado: el cabello tupido pegado a la cabeza, de frente hasta las cejas, la oreja descubierta y la nuca que baja sobre el cuello con las puntas emparejadas.'],
      ['nuca', 'atrás', 'Y atrás: la nuca baja recta sobre el cuello y termina en forma cuadrada, con las puntas emparejadas en las orillas.']].forEach(function (q) {
      L.push({ tipo: 'queda_corto_' + q[0], vista: q[0], t: 'Cómo queda el corto · ' + q[1], texto: q[2], a: escQuedaCorto(R, q[0], cortoDe(R)) });
    });
    /* 25-11-2026 (Fátima: «las escenas de las capitas en vertical se entienden: ahí se ve la elevación, cómo se sujeta y se corta cada
       mechón y cómo cae»): en los cortes con elevación en secciones verticales (no a 0°, no liso extremo, no cortos), en el sitio de
       «Línea por línea · de lado» va el corte en capitas de lado y en el de «Línea por línea · de frente», el de frente (las mismas
       escenas de «Cómo queda», que siguen también al final con la de atrás) */
    if (!R.liso && !cero && !cortoDe(R)) {
      var QQ = {}; L.forEach(function (e) { if (/^queda_(lateral|frente)$/.test(e.tipo)) QQ[e.tipo] = e; });
      L = L.map(function (e) {
        var q = e.tipo === 'peinado_lateral' ? QQ.queda_lateral : e.tipo === 'peinado_frente' ? QQ.queda_frente : null;
        return q ? { tipo: 'capitas_' + q.vista, vista: q.vista, t: (q.vista === 'lateral' ? 'De lado' : 'De frente') + ' · capas en vertical, mechón a mechón', texto: (q.vista === 'lateral' ? 'De lado, delante de la línea de oreja a oreja' : 'De frente') + ', por secciones verticales, mechón a mechón: cada mechón se lleva a su elevación, se corta y cae. Lo que ya está cortado no se vuelve a tocar.', a: q.a } : e;
      });
    }
    return { R: R, escenas: L, preguntas: qs, calculo: calc };
  }

  /* ───────────── reproductor de la animación: autónomo, se serializa al curso ───────────── */
  function pinta(x, A, im, bx, by, bw, bh, p) {
    if (!A) return false;
    /* A.banda (18-10-2026, Fátima: «los textos de arriba no dejan ver el maniquí»): los rótulos van en una franja propia arriba y el maniquí debajo, sin taparlo */
    var nE = (A.tr || []).filter(function (T) { return T.k === 'e' && !T.x; }).length + ((A.tr || []).some(function (T) { return T.k === 'e' && T.x; }) ? 1 : 0), bnd = A.banda || nE >= 4 ? Math.min(bh * 0.45, 16 + 32 * nE) : 0;
    /* 15-11-2026 (Fátima: «el reloj siempre en cada visualización, pero no pegado al maniquí ni al corte»): en las escenas de corte
       (A.lado, lo pone encaje) el reloj/transportador va en su propia columna a la derecha y el maniquí se dibuja a su izquierda */
    var RW = A.lado && (A.tr || []).some(function (T) { return T.k === 'r' || T.k === 'n' || T.k === 'i'; }) ? Math.min(bw * 0.22, 200) : 0, bwI = bw - RW, lista = [];
    var c = A.crop || [0, 0, 1280, 720], s = Math.min(bwI / c[2], (bh - bnd) / c[3]), ox = bx + (bwI - c[2] * s) / 2 - c[0] * s, oy = by + bnd + (bh - bnd - c[3] * s) / 2 - c[1] * s;
    x.save(); x.beginPath(); x.rect(bx, by, bw, bh); x.clip();
    x.fillStyle = A.bg || FONDO; x.fillRect(bx, by, bw, bh);
    if (RW) { x.restore(); x.save(); x.beginPath(); x.rect(bx, by, bwI, bh); x.clip(); }   /* el maniquí y el corte no entran en la columna del reloj */
    if (im && im.complete && im.naturalWidth) x.drawImage(im, ox, oy, 1280 * s, 720 * s);
    function tr(t) { return Math.max(0, Math.min(1, (p - t[0]) / Math.max(1e-6, t[1] - t[0]))); }
    function su(u) { return u * u * (3 - 2 * u); }
    function camino(q, n) { x.beginPath(); x.moveTo(ox + q[0] * s, oy + q[1] * s); for (var i = 2; i < n; i += 2) x.lineTo(ox + q[i] * s, oy + q[i + 1] * s); }
    function parcial(q, u) { return Math.max(4, Math.round(q.length / 2 * u) * 2); }
    /* reloj/transportador de elevación (con RW, en su columna; se pinta al final, fuera del recorte del maniquí) */
    function reloj(T, u) {
      x.setLineDash([]); var R = RW ? Math.max(24, Math.min(62, bh * 0.16, (RW - 64) / 2)) : Math.min(62, bh * 0.16), cx = RW ? bx + bw - RW / 2 : bx + bw - R - 46, cy = by + bh * 0.42, g = T.g[0] + (T.g[1] - T.g[0]) * su(u);
      x.strokeStyle = '#9A8F84'; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, R, -Math.PI / 2 - 1.25 * Math.PI, Math.PI / 2, false); x.stroke();
      x.fillStyle = '#6B625A'; x.font = '600 11px system-ui,sans-serif'; x.textAlign = 'center';
      [0, 45, 90, 135, 180, 225].forEach(function (k) { var ex = -Math.sin(k * Math.PI / 180), ey = Math.cos(k * Math.PI / 180); x.beginPath(); x.moveTo(cx + ex * R * 0.88, cy + ey * R * 0.88); x.lineTo(cx + ex * R, cy + ey * R); x.stroke(); x.fillText(k + '°', cx + ex * (R + 17), cy + ey * (R + 13) + 4); });
      x.strokeStyle = T.c; x.lineWidth = 4; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx - Math.sin(g * Math.PI / 180) * R, cy + Math.cos(g * Math.PI / 180) * R); x.stroke();
      x.fillStyle = T.c; x.font = '800 22px system-ui,sans-serif'; x.fillText(Math.round(g) + '°', cx, cy - R - 30); x.fillStyle = '#1F1B18'; var fz = 12; x.font = '600 12px system-ui,sans-serif'; if (RW) while (fz > 8 && x.measureText(T.s || '').width > RW - 10) { fz -= 0.5; x.font = '600 ' + fz + 'px system-ui,sans-serif'; } x.fillText(T.s, cx, cy + R + 32); x.textAlign = 'left';
    }
    var ry = by + 16, cola = [], relojes = [];
    (A.tr || []).forEach(function (T) {
      if (RW && T.k === 'n') { if (p >= T.t[0]) lista.push(T); return; }   /* 15-11-2026 (Fátima): ninguna etiqueta sobre el cabello: van a la lista del lado */
      if (p < T.t[0] || (T.k !== 'n' && T.x && p > T.x) || (T.k === 'n' && T.x2 && p > T.x2)) return;   /* en la chapa «n», x es la posición: se quita con x2 */
      var u = tr(T.t);
      x.strokeStyle = T.c; x.fillStyle = T.c; x.lineWidth = (T.w || 3) * Math.max(0.6, s * 1.4); x.lineCap = 'round'; x.lineJoin = 'round'; x.setLineDash(T.d ? [8, 6] : []);
      if (T.k === 'l') {
        var n = parcial(T.p, su(u)); camino(T.p, Math.min(n, T.p.length)); x.stroke();
        if (T.fl && u >= 1 && T.p.length >= 4) { var L = T.p.length, ax = T.p[L - 4], ay = T.p[L - 3], qx = T.p[L - 2], qy = T.p[L - 1], an = Math.atan2(qy - ay, qx - ax); x.save(); x.translate(ox + qx * s, oy + qy * s); x.rotate(an); x.beginPath(); x.moveTo(0, 0); x.lineTo(-10, -5); x.lineTo(-10, 5); x.closePath(); x.fill(); x.restore(); }
      } else if (T.k === 'm') {
        var f = T.f, K = f.length - 1, v = su(u) * K, i0 = Math.min(K - 1, Math.floor(v)), w = v - i0, a = f[i0], b = f[Math.min(K, i0 + 1)];
        x.beginPath(); x.moveTo(ox + (a[0] + (b[0] - a[0]) * w) * s, oy + (a[1] + (b[1] - a[1]) * w) * s); x.lineTo(ox + (a[2] + (b[2] - a[2]) * w) * s, oy + (a[3] + (b[3] - a[3]) * w) * s); x.stroke();
      } else if (T.k === 's') cola.push([T, u]);
      else if (T.k === 'n') {
        /* 8-11-2026 (Fátima: «los números en pequeñitos círculos; el corte limpio y profesional»): radio 7 y letra de 10 */
        var RN = T.sm ? 7 : 11, FN = T.sm ? '700 10px system-ui,sans-serif' : '700 13px system-ui,sans-serif';   /* sm: la pone encaje en las escenas de corte; las técnicas de color no cambian */
        x.beginPath(); if (T.s && T.s.length > 2) { x.font = FN; var nw = Math.max(RN, x.measureText(T.s).width / 2 + (T.sm ? 5 : 9)), nx = ox + T.x * s, ny = oy + T.y * s; x.moveTo(nx - nw + RN, ny - RN); x.arc(nx + nw - RN, ny, RN, -1.5708, 1.5708); x.arc(nx - nw + RN, ny, RN, 1.5708, 4.7124); x.closePath(); } else x.arc(ox + T.x * s, oy + T.y * s, RN, 0, 7); x.fill(); if (T.s) { x.fillStyle = '#fff'; x.font = FN; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(T.s, ox + T.x * s, oy + T.y * s + 0.5); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; } }
      else if (T.k === 'e') { x.setLineDash([]); x.font = '700 15px system-ui,sans-serif'; var tw = x.measureText(T.s).width + 18; x.fillStyle = 'rgba(255,255,255,.93)'; x.fillRect(bx + 12, ry, tw, 26); x.fillStyle = T.c; x.fillRect(bx + 12, ry, 4, 26); x.fillStyle = '#1F1B18'; x.fillText(T.s, bx + 24, ry + 18); ry += 32; }
      else if (T.k === 'i') {
        /* instrumento: transportador en la raíz, arco hasta el ángulo, escuadra/cartabón, mechón con regla en cm */
        var act = !(T.x2 && p > T.x2);   /* transportador y escuadra solo en la capa que se está cortando; el mechón queda */
        x.setLineDash([]); var qx = ox + T.x * s, qy = oy + T.y * s, rr = 58 * Math.max(0.7, s * 1.3), aD = Math.PI / 2, aS = Math.atan2(T.dy, T.dx), sg = T.cc ? -1 : 1;
        var tot = ((aS - aD) * sg + 4 * Math.PI) % (2 * Math.PI); if (T.g > 200 && tot < Math.PI) tot += 2 * Math.PI; if (!T.g) tot = 0;
        if (act) { x.strokeStyle = 'rgba(60,60,80,.55)'; x.lineWidth = 1.2; x.beginPath(); x.arc(qx, qy, rr, aD, aD + sg * Math.PI, sg < 0); x.stroke(); }
        for (var kk = 0; act && kk <= 12; kk++) { var ak = aD + sg * kk * Math.PI / 12, l1 = kk % 6 ? 5 : 9; x.beginPath(); x.moveTo(qx + Math.cos(ak) * rr, qy + Math.sin(ak) * rr); x.lineTo(qx + Math.cos(ak) * (rr - l1), qy + Math.sin(ak) * (rr - l1)); x.stroke(); }
        var uu = su(u), aE = aD + sg * tot * Math.min(1, uu * 1.6);
        if (act && tot > 0.01) { x.fillStyle = T.c; x.globalAlpha = 0.22; x.beginPath(); x.moveTo(qx, qy); x.arc(qx, qy, rr * 0.85, aD, aE, sg < 0); x.closePath(); x.fill(); x.globalAlpha = 1; }
        if (act && /escuadra|cartabón|recto/.test(T.e || '') && uu > 0.3) {
          var tl = rr * 1.25; x.strokeStyle = '#2C6FD1'; x.lineWidth = 2; x.fillStyle = 'rgba(44,111,209,.12)';
          x.beginPath(); x.moveTo(qx, qy); x.lineTo(qx + Math.cos(aD) * tl, qy + Math.sin(aD) * tl); x.lineTo(qx + Math.cos(aE) * tl, qy + Math.sin(aE) * tl); x.closePath(); x.fill(); x.stroke();
        }
        var fr = Math.min(1, Math.max(0, uu * 1.4 - 0.2)), ll = T.l * fr, ex = qx + T.dx * ll * s, ey = qy + T.dy * ll * s;
        x.strokeStyle = T.c; x.lineWidth = 3.2 * Math.max(0.6, s * 1.4);
        if (T.pl) { var np = parcial(T.pl, fr); camino(T.pl, Math.min(np, T.pl.length)); x.stroke(); ex = ox + T.pl[T.pl.length - 2] * s; ey = oy + T.pl[T.pl.length - 1] * s; ll = 0; }
        else { x.beginPath(); x.moveTo(qx, qy); x.lineTo(ex, ey); x.stroke(); }
        x.lineWidth = 1.2; x.strokeStyle = '#1F1B18'; var cmp = (T.cpx || 10) * 2 * s;
        for (var dd = cmp; dd < ll * s; dd += cmp) { var mx2 = qx + T.dx * dd, my2 = qy + T.dy * dd; x.beginPath(); x.moveTo(mx2 - T.dy * 5, my2 + T.dx * 5); x.lineTo(mx2 + T.dy * 5, my2 - T.dx * 5); x.stroke(); }
        x.font = '700 13px system-ui,sans-serif'; x.textAlign = 'center'; x.fillStyle = T.c; if (act && !RW) x.fillText(Math.round(T.g * 10) / 10 + '°', qx + Math.cos(aD + sg * tot / 2) * (rr + 16), qy + Math.sin(aD + sg * tot / 2) * (rr + 16) + 4);
        if (uu >= 1 && !T.cmUno && !RW) { x.fillStyle = 'rgba(255,255,255,.92)'; var tw2 = x.measureText(T.cm).width + 10, eb = ey + (T.by || 0) * s; if (T.by) { x.strokeStyle = 'rgba(31,27,24,.45)'; x.lineWidth = 1; x.beginPath(); x.moveTo(ex, ey); x.lineTo(ex, eb - 4); x.stroke(); } x.fillRect(ex - tw2 / 2, eb - 22, tw2, 18); x.fillStyle = '#1F1B18'; x.fillText(T.cm, ex, eb - 8); }
        x.textAlign = 'left';
        if (act && T.e && uu > 0.3 && !RW) { x.font = '600 12px system-ui,sans-serif'; x.fillStyle = '#2C6FD1'; x.fillText(T.e, qx + (T.cc ? -rr - 8 - x.measureText(T.e).width : rr + 10), qy - rr * 0.35); }
      }
      /* z: zona rellena que aparece (producto aplicado, papel de aluminio); b = borde, a = opacidad final */
      else if (T.k === 'z') { x.setLineDash([]); x.globalAlpha = (T.a || 0.45) * su(u); camino(T.p, T.p.length); x.closePath(); x.fill(); x.globalAlpha = 1; if (T.b && u > 0.05) { x.strokeStyle = T.b; x.lineWidth = 1.6; x.stroke(); } }
      /* o: herramienta que recorre el mechón de la raíz a la punta (30-11-2026, Fátima: «su planchita pasando mechón a mechón,
         el cepillo en el cabello, el secado»): h = plancha · cepillo (aire: 'cal'|'frio' = con secador) · secador · pincel ·
         spray · peine · pinza; n = pasadas; e = tamaño. Se dibuja en el sentido del mechón (eje y local = hacia la punta). */
      else if (T.k === 'o') {
        x.setLineDash([]); var oq = T.p, oN = T.n || 1, ow = su(u) * oN, of = ow >= oN ? 1 : ow - Math.floor(ow), oL = oq.length / 2 - 1;
        var ofi = Math.max(0, Math.min(oL, of * oL)), oi = Math.max(0, Math.min(oL - 1, Math.floor(ofi))), oa = ofi - oi;
        var oxA = oq[oi * 2], oyA = oq[oi * 2 + 1], oxB = oq[oi * 2 + 2], oyB = oq[oi * 2 + 3], opx = ox + (oxA + (oxB - oxA) * oa) * s, opy = oy + (oyA + (oyB - oyA) * oa) * s;
        var oan = Math.atan2(oyB - oyA, oxB - oxA) - Math.PI / 2, oe = (T.e || 1) * Math.max(1, s * 1.7), oR = function (a0, b0, w0, h0, r0) { x.beginPath(); x.moveTo(a0 + r0, b0); x.arcTo(a0 + w0, b0, a0 + w0, b0 + h0, r0); x.arcTo(a0 + w0, b0 + h0, a0, b0 + h0, r0); x.arcTo(a0, b0 + h0, a0, b0, r0); x.arcTo(a0, b0, a0 + w0, b0, r0); x.closePath(); };
        var oAire = function (fx, fy, gx, gy, frio) {   /* chorro de aire del secador: rayas que avanzan hacia el mechón */
          x.save(); x.strokeStyle = frio ? 'rgba(80,160,230,.85)' : 'rgba(229,138,58,.85)'; x.lineWidth = 2; x.setLineDash([6 * oe, 7 * oe]); x.lineDashOffset = -p * 2600;
          for (var k3 = -1; k3 <= 1; k3++) { x.beginPath(); x.moveTo(fx + k3 * 4 * oe, fy); x.quadraticCurveTo((fx + gx) / 2 + k3 * 9 * oe, (fy + gy) / 2, gx + k3 * 7 * oe, gy); x.stroke(); }
          x.restore();
        };
        var oSecador = function (cx0, cy0, tx0, ty0, frio) {   /* secador con boquilla apuntando al mechón */
          var ag = Math.atan2(ty0 - cy0, tx0 - cx0); x.save(); x.translate(cx0, cy0); x.rotate(ag);
          x.fillStyle = '#34343C'; oR(-6 * oe, -6 * oe, 26 * oe, 12 * oe, 3 * oe); x.fill();
          x.fillStyle = '#2A2A30'; x.beginPath(); x.arc(-14 * oe, 0, 13 * oe, 0, 7); x.fill(); x.strokeStyle = '#B08D57'; x.lineWidth = 1.5; x.beginPath(); x.arc(-14 * oe, 0, 8 * oe, 0, 7); x.stroke();
          x.fillStyle = '#34343C'; oR(-19 * oe, 8 * oe, 9 * oe, 28 * oe, 3 * oe); x.fill();
          x.restore(); var dd = Math.sqrt((tx0 - cx0) * (tx0 - cx0) + (ty0 - cy0) * (ty0 - cy0)) || 1, nx0 = cx0 + (tx0 - cx0) / dd * 22 * oe, ny0 = cy0 + (ty0 - cy0) / dd * 22 * oe;
          oAire(nx0, ny0, tx0, ty0, frio);
        };
        x.save(); x.translate(opx, opy); x.rotate(oan); x.lineCap = 'round';
        if (T.h === 'plancha') {   /* plancha pequeña: las dos placas cruzan el mechón; el mango sale a un lado */
          x.fillStyle = 'rgba(229,138,58,.35)'; x.beginPath(); x.ellipse(0, -11 * oe, 16 * oe, 4 * oe, 0, 0, 7); x.fill();
          x.fillStyle = '#2B2A2E'; oR(-17 * oe, -6 * oe, 34 * oe, 12 * oe, 4 * oe); x.fill();
          x.strokeStyle = '#D9DCE1'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(-14 * oe, 0); x.lineTo(14 * oe, 0); x.stroke();
          x.fillStyle = '#3A3940'; oR(15 * oe, -4.5 * oe, 30 * oe, 9 * oe, 4 * oe); x.fill(); x.fillStyle = '#B08D57'; x.fillRect(17 * oe, -1 * oe, 6 * oe, 2 * oe);
          x.fillStyle = '#E2523B'; x.beginPath(); x.arc(39 * oe, 0, 2 * oe, 0, 7); x.fill();
        } else if (T.h === 'cepillo') {   /* cepillo redondo que gira; con aire, el secador detrás apuntando al cepillo */
          x.fillStyle = '#8A5A3C'; oR(10 * oe, -3.5 * oe, 46 * oe, 7 * oe, 3 * oe); x.fill();
          x.fillStyle = '#4A4A52'; x.beginPath(); x.arc(0, 0, 9 * oe, 0, 7); x.fill();
          x.strokeStyle = '#EFE4CF'; x.lineWidth = 1.4; var rot = p * 90;
          for (var k4 = 0; k4 < 16; k4++) { var ak4 = rot + k4 * Math.PI / 8; x.beginPath(); x.moveTo(Math.cos(ak4) * 8 * oe, Math.sin(ak4) * 8 * oe); x.lineTo(Math.cos(ak4) * 15 * oe, Math.sin(ak4) * 15 * oe); x.stroke(); }
          x.fillStyle = '#2B2A2E'; x.beginPath(); x.arc(0, 0, 4.5 * oe, 0, 7); x.fill();
          if (T.aire) oSecador(-40 * oe, -34 * oe, -10 * oe, -6 * oe, T.aire === 'frio');
        } else if (T.h === 'secador') oSecador(-40 * oe, -30 * oe, -4 * oe, 2 * oe, T.aire === 'frio');
        else if (T.h === 'pincel') {   /* pincel de tinte con el producto en las cerdas */
          x.fillStyle = '#1F1B18'; oR(8 * oe, -2.5 * oe, 40 * oe, 5 * oe, 2 * oe); x.fill(); x.fillStyle = '#B9BCC2'; x.fillRect(2 * oe, -5 * oe, 7 * oe, 10 * oe);
          x.fillStyle = T.c || '#EFE6D6'; oR(-9 * oe, -5 * oe, 12 * oe, 10 * oe, 2 * oe); x.fill(); x.strokeStyle = 'rgba(31,27,24,.5)'; x.lineWidth = 1; x.stroke();
        } else if (T.h === 'spray') {   /* pulverizador: frasco y nube de gotas sobre el mechón */
          x.fillStyle = '#E9EDF2'; oR(26 * oe, -42 * oe, 14 * oe, 24 * oe, 3 * oe); x.fill(); x.strokeStyle = '#8E98A5'; x.lineWidth = 1.2; x.stroke(); x.fillStyle = '#2B2A2E'; x.fillRect(28 * oe, -48 * oe, 10 * oe, 6 * oe);
          x.fillStyle = 'rgba(80,160,230,.55)'; for (var k5 = 0; k5 < 14; k5++) { var g5 = ((k5 * 37 + Math.floor(p * 300)) % 100) / 100, gx5 = 26 * oe * (1 - g5) + Math.sin(k5 * 2.1) * 8 * oe * g5, gy5 = -44 * oe * (1 - g5) + Math.cos(k5 * 1.7) * 6 * oe * g5; x.beginPath(); x.arc(gx5, gy5, 1.6 * oe, 0, 7); x.fill(); }
        } else if (T.h === 'peine') {   /* peine que estira el mechón a 0° */
          x.fillStyle = '#2B2A2E'; oR(-22 * oe, -8 * oe, 44 * oe, 6 * oe, 2 * oe); x.fill(); x.strokeStyle = '#2B2A2E'; x.lineWidth = 1.6;
          for (var k6 = -20; k6 <= 20; k6 += 4) { x.beginPath(); x.moveTo(k6 * oe, -3 * oe); x.lineTo(k6 * oe, 5 * oe); x.stroke(); }
        } else if (T.h === 'pinza') {   /* pinza de seccionar que sujeta el cabello recogido */
          x.fillStyle = T.c || '#C79A3B'; oR(-26 * oe, -5 * oe, 50 * oe, 4 * oe, 2 * oe); x.fill(); oR(-26 * oe, 1 * oe, 46 * oe, 4 * oe, 2 * oe); x.fill();
          x.fillStyle = '#8E6B25'; x.beginPath(); x.arc(-20 * oe, 0, 4.5 * oe, 0, 7); x.fill();
        }
        x.restore();
      }
      /* c: reloj de exposición (minutos que avanzan) */
      else if (T.k === 'dv') {   /* 18-10-2026 · lámina de divisiones de b6_divisiones.js en una tarjeta al lado del maniquí, sin taparlo */
        var DV = window.EU_DIVISIONES; if (!DV || !DV.dibujarUna) return;
        x.save(); x.setLineDash([]); x.translate(ox, oy); x.scale(s, s); x.globalAlpha = Math.min(1, u * 5);
        var cw = T.cw || 360, ch = T.ch || 610, cx0 = T.bx == null ? 1280 - cw - 16 : T.bx, cy0 = T.by == null ? 64 : T.by;
        x.fillStyle = '#FBF8F2'; x.fillRect(cx0, cy0, cw, ch); x.strokeStyle = '#B0873C'; x.lineWidth = 2; x.strokeRect(cx0, cy0, cw, ch);
        x.fillStyle = '#1a1a2e'; x.font = '800 15px system-ui,sans-serif'; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(T.n || '', cx0 + 14, cy0 + 27);
        var PX = cx0 + cw / 2, PY = T.cy || cy0 + 38 + (ch - 140) * 0.46, PR = T.R || cw * 0.27;
        x.save(); x.beginPath(); x.rect(cx0 + 1, cy0 + 38, cw - 2, T.pct != null ? 262 : ch - 140); x.clip();
        DV.dibujarUna(x, T.id, PX, PY, PR, su(u), T.o || {});
        /* Fátima, 18-10-2026 (su lámina «formas y técnicas balayage»): el mechón que se saca de la sección, resaltado,
           y en amarillo el tramo donde se aplica el producto (desde el arranque hasta las puntas) */
        var rx = T.mv === 'nuca' ? 0.84 : 1, ryy = T.mv === 'nuca' ? 1 : 1.02;
        (T.mech || []).forEach(function (g, k) {
          var um = Math.max(0, Math.min(1, (u - 0.45 - k * 0.07) / 0.3)); if (!um) return;
          var a0 = g * Math.PI / 180, P = function (aa, r) { return [PX + Math.cos(aa) * PR * rx * r, PY + Math.sin(aa) * PR * ryy * r]; };
          var b1 = P(a0 - 0.15, 1), b2 = P(a0 + 0.15, 1), ap = P(a0, 1 + 0.8 * su(um)), L = function (q, t) { return [q[0] + (ap[0] - q[0]) * t, q[1] + (ap[1] - q[1]) * t]; };
          x.globalAlpha = 0.92; x.fillStyle = '#3A3340'; x.beginPath(); x.moveTo(b1[0], b1[1]); x.lineTo(ap[0], ap[1]); x.lineTo(b2[0], b2[1]); x.closePath(); x.fill();
          var dd = T.desde == null ? 0.5 : T.desde, q1 = L(b1, dd), q2 = L(b2, dd);
          if (um > 0.6) { x.globalAlpha = Math.min(1, (um - 0.6) / 0.4); x.shadowColor = '#F2C14E'; x.shadowBlur = 14; x.fillStyle = '#F2C14E'; x.beginPath(); x.moveTo(q1[0], q1[1]); x.lineTo(ap[0], ap[1]); x.lineTo(q2[0], q2[1]); x.closePath(); x.fill(); x.shadowBlur = 0; }
          x.globalAlpha = 1;
        });
        x.restore();
        /* el mechón con sus porcentajes, grande y nítido: el producto entra desde el arranque elegido hasta las puntas */
        if (T.pct != null) {
          var yT = cy0 + 330, yB = cy0 + 540, mx = PX + 10, wT = 34, wB = 6, Y = function (v) { return yT + (yB - yT) * v; }, W = function (v) { return wT + (wB - wT) * v; };
          var forma = function () { x.beginPath(); x.moveTo(mx - wT, yT); x.quadraticCurveTo(mx - wT * 0.9, Y(0.6), mx - wB, yB); x.lineTo(mx + wB, yB); x.quadraticCurveTo(mx + wT * 0.9, Y(0.6), mx + wT, yT); x.closePath(); };
          forma(); x.fillStyle = '#5A3A28'; x.fill();
          x.save(); forma(); x.clip();
          var gp = Math.max(0, Math.min(1, (u - 0.3) / 0.55)), ya = Y(T.pct);
          if (gp > 0) { var gr0 = x.createLinearGradient(0, ya, 0, yB); gr0.addColorStop(0, '#F7E2A0'); gr0.addColorStop(1, '#F2C14E'); x.fillStyle = gr0; x.fillRect(mx - wT - 2, ya, wT * 2 + 4, (yB - ya) * su(gp)); }
          x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 1.2; for (var hl = -3; hl <= 3; hl++) { x.beginPath(); x.moveTo(mx + hl * wT / 4, yT); x.lineTo(mx + hl * wB / 4, yB); x.stroke(); }
          x.restore();
          x.textBaseline = 'middle';
          [[0.10, '#9A7B2E'], [0.25, '#d94141'], [0.50, '#6b6b80'], [0.75, '#2fa36b']].forEach(function (m) {
            var yy = Y(m[0]), w = W(m[0]); x.strokeStyle = m[1]; x.lineWidth = 2.5; x.beginPath(); x.moveTo(mx - w - 14, yy); x.lineTo(mx + w + 6, yy); x.stroke();
            x.fillStyle = m[1]; x.font = '800 17px system-ui,sans-serif'; x.textAlign = 'right'; x.fillText(Math.round(m[0] * 100) + ' %', mx - w - 20, yy);
          });
          x.strokeStyle = '#B0873C'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(mx - W(T.pct) - 6, ya); x.lineTo(mx + W(T.pct) + 30, ya); x.stroke();
          x.fillStyle = '#B0873C'; x.font = '800 17px system-ui,sans-serif'; x.textAlign = 'left'; x.fillText('arranque ' + Math.round(T.pct * 100) + ' %', mx + W(T.pct) + 36, ya);
          x.fillStyle = '#4a4a60'; x.font = '700 14px system-ui,sans-serif'; x.fillText('raíz', mx + wT + 8, yT + 2); x.fillText('puntas', mx + wB + 12, yB - 4);
          x.textBaseline = 'alphabetic';
        }
        if (T.ds) { x.font = '600 13px system-ui,sans-serif'; x.fillStyle = '#4a4a60'; x.textAlign = 'left'; var dw = String(T.ds).split(' '), dl = '', dy = cy0 + ch - 84;
          dw.forEach(function (w) { var tt = dl ? dl + ' ' + w : w; if (x.measureText(tt).width > cw - 28 && dl) { x.fillText(dl, cx0 + 14, dy); dy += 18; dl = w; } else dl = tt; });
          if (dl) x.fillText(dl, cx0 + 14, dy); }
        x.restore();
      }
      else if (T.k === 'c') {
        x.setLineDash([]); var Rc = Math.min(54, bh * 0.14), kx = bx + bw - Rc - 46, ky = by + bh * 0.42, fc = Math.min(1, (T.m || 0) / 60) * su(u), ac = -Math.PI / 2 + 2 * Math.PI * fc;
        x.fillStyle = 'rgba(255,255,255,.94)'; x.beginPath(); x.arc(kx, ky, Rc, 0, 7); x.fill(); x.strokeStyle = '#6B625A'; x.lineWidth = 2; x.stroke();
        for (var hh = 0; hh < 12; hh++) { var ah = hh * Math.PI / 6; x.beginPath(); x.moveTo(kx + Math.sin(ah) * Rc * 0.84, ky - Math.cos(ah) * Rc * 0.84); x.lineTo(kx + Math.sin(ah) * Rc, ky - Math.cos(ah) * Rc); x.stroke(); }
        x.fillStyle = T.c; x.globalAlpha = 0.28; x.beginPath(); x.moveTo(kx, ky); x.arc(kx, ky, Rc * 0.8, -Math.PI / 2, ac, false); x.closePath(); x.fill(); x.globalAlpha = 1;
        x.strokeStyle = T.c; x.lineWidth = 3.5; x.beginPath(); x.moveTo(kx, ky); x.lineTo(kx + Math.cos(ac) * Rc * 0.78, ky + Math.sin(ac) * Rc * 0.78); x.stroke();
        x.fillStyle = T.c; x.font = '800 22px system-ui,sans-serif'; x.textAlign = 'center'; x.fillText(Math.round((T.m || 0) * su(u)) + ' min', kx, ky - Rc - 14); x.fillStyle = '#1F1B18'; x.font = '600 12px system-ui,sans-serif'; x.fillText(T.s || 'Exposición', kx, ky + Rc + 20); x.textAlign = 'left';
      }
      else if (T.k === 'r') { if (RW) relojes.push([T, u]); else reloj(T, u); }
    });
    /* la tijera va encima de todo: recorre la línea de corte y, si se desgrafila, deja cortes en punta */
    cola.forEach(function (o) {
      var T = o[0], u = o[1], q = T.p; if (q.length < 4) return;
      x.strokeStyle = T.c; x.lineWidth = 3.4 * Math.max(0.6, s * 1.4); x.setLineDash(T.ll ? [] : [10, 6]); if (T.ll) x.lineWidth = 2.2 * Math.max(0.6, s * 1.4); var n = parcial(q, u); camino(q, Math.min(n, q.length)); x.stroke(); x.setLineDash([]);
      var j = Math.min(q.length - 4, Math.max(0, n - 4)), ax = ox + q[j] * s, ay = oy + q[j + 1] * s, cx = ox + q[j + 2] * s, cy = oy + q[j + 3] * s, an = Math.atan2(cy - ay, cx - ax);
      /* sin desgrafilar, la tijera va derecha a lo largo del corte (no gira con cada punta) */
      if (!T.g) { var j0 = Math.max(0, j - 8), j1 = Math.min(q.length - 2, j + 10); if (j1 > j0) an = Math.atan2(q[j1 + 1] - q[j0 + 1], q[j1] - q[j0]); }
      if (T.g && !T.ll) { x.lineWidth = 2; for (var i = 0; i + 3 < Math.min(n, q.length); i += 2) { var mx = ox + (q[i] + q[i + 2]) / 2 * s, my = oy + (q[i + 1] + q[i + 3]) / 2 * s, pa = Math.atan2(q[i + 3] - q[i + 1], q[i + 2] - q[i]) + Math.PI / 2; x.beginPath(); x.moveTo(mx - Math.cos(pa) * 7, my - Math.sin(pa) * 7); x.lineTo(mx + Math.cos(pa) * 7, my + Math.sin(pa) * 7); x.stroke(); } }
      if (u <= 0 || u >= 1) return;
      var ab = 0.16 + 0.22 * (Math.sin(u * 90) + 1) / 2; x.save(); x.translate(cx, cy); x.rotate(an); x.strokeStyle = '#1F1B18'; x.fillStyle = '#1F1B18'; x.lineWidth = 3;
      [1, -1].forEach(function (sg) { x.save(); x.rotate(sg * ab); x.beginPath(); x.moveTo(-12, 0); x.lineTo(30, 0); x.stroke(); x.beginPath(); x.arc(-20, 0, 7, 0, 7); x.stroke(); x.restore(); });
      x.beginPath(); x.arc(0, 0, 2.5, 0, 7); x.fill(); x.restore();
    });
    x.restore();
    if (RW) {
      x.save(); x.beginPath(); x.rect(bx + bwI, by, RW, bh); x.clip(); x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect(bx + bwI, by + bnd, RW, bh - bnd);
      relojes.forEach(function (o) { reloj(o[0], o[1]); });
      /* lista del lado: cada número con su texto (mechón/línea/capa · grados), en el orden en que se corta, de abajo arriba;
         la última que aparece es la que se está cortando y va marcada */
      var vistos = {}, fil = [];
      lista.sort(function (a, b) { return a.t[0] - b.t[0]; }).forEach(function (T) { var tx = T.ley || T.s || ''; if (!tx) return; if (vistos[tx] != null) fil[vistos[tx]] = T; else { vistos[tx] = fil.length; fil.push(T); } });
      if (fil.length) {
        var y0 = relojes.length ? by + bh * 0.42 + Math.min(62, bh * 0.16) + 50 : by + bnd + 14, hF = Math.max(11, Math.min(17, (by + bh - 6 - y0) / fil.length)), fz2 = Math.max(8, Math.min(11.5, hF - 4));
        if (y0 + hF * fil.length > by + bh - 4) { fil = fil.slice(fil.length - Math.floor((by + bh - 4 - y0) / hF)); }
        x.textBaseline = 'middle'; x.textAlign = 'left';
        fil.forEach(function (T, i) {
          var yy = y0 + hF * i + hF / 2, ult = i === fil.length - 1, rr2 = Math.max(3.5, hF / 2 - 2.5);
          x.fillStyle = T.c || '#1F1B18'; x.beginPath(); x.arc(bx + bwI + 12, yy, rr2, 0, 7); x.fill();
          x.font = (ult ? '800 ' : '600 ') + fz2 + 'px system-ui,sans-serif'; x.fillStyle = '#1F1B18';
          var tx = T.ley || T.s; while (tx.length > 4 && x.measureText(tx).width > RW - 26) tx = tx.slice(0, -2) + '…';
          x.fillText(tx, bx + bwI + 22, yy + 0.5);
        });
        x.textBaseline = 'alphabetic';
      }
      x.restore();
    }
    return true;
  }

  /* Escenas listas para pintar: { R, escenas:[{…, anim:{crop,bg,tr}, fondo:dataURL}], preguntas, fondos } */
  /* 30-10-2026 (Fátima: «la animación debe ser más lenta»): las escenas de corte duran ×1,5 de lo que daba el reproductor más lento
     (curso: mínimo 12 s y el doble de la voz; mechón por mechón: lo que pide la escena). Las técnicas de color no cambian (armar). */
  function durCorte(e) { return Math.round(1.5 * Math.max((e.a && e.a.dur) || 0, 12000, String(e.texto || '').length / 14.5 * 2000)); }
  /* 8-11-2026 (Fátima, informe Guías 3D, parche 2: «los números siempre al lado, nunca encima del cabello; se mueven, no se quitan»;
     y «amplía el lienzo para que no se corte el occipital»). Al terminar de armar una escena de corte: cada chapa que pisa un trazo
     visible a la vez se lleva hacia fuera, al primer hueco libre, con una línea fina hasta su mechón; después el recorte se amplía
     lo justo para que quepa todo (mechones elevados, instrumentos y chapas). Lo que ya estaba libre no se mueve. */
  var CABEZA = {};
  function encaje(A, vk) {
    var tr = A.tr || [], c = (A.crop || RECORTE).slice(), CEL = 24, grid = {}, cx = c[0] + c[2] / 2;
    function vida(T) { return [T.t[0], (T.k === 'n' ? T.x2 : T.x) || 1]; }
    function cruza(a, b) { return a[0] < b[1] && b[0] < a[1]; }
    function poner(x, y, v) { var k = Math.floor(x / CEL) + ',' + Math.floor(y / CEL); (grid[k] = grid[k] || []).push([x, y, v]); }
    function seg(x0, y0, x1, y1, v) { var m = Math.max(1, Math.ceil(Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) / 8)); for (var j = 0; j <= m; j++) poner(x0 + (x1 - x0) * j / m, y0 + (y1 - y0) * j / m, v); }
    tr.forEach(function (T) {
      if (T.k === 'm' && T.f && T.f.length) { var f = T.f[T.f.length - 1]; seg(f[0], f[1], f[2], f[3], vida(T)); }
      else if ((T.k === 'l' || T.k === 's') && T.p) for (var j = 2; j < T.p.length; j += 2) seg(T.p[j - 2], T.p[j - 1], T.p[j], T.p[j + 1], vida(T));   /* la tijera y la línea de corte también son corte: ningún número encima */
    });
    /* 15-11-2026 (Fátima: «las etiquetas no pueden quitar la visualización»): el cuadro «N cm» de cada instrumento se separa
       del de los otros mechones (con una línea fina a su punta) y cuenta como zona ocupada para los números */
    var cajas = [];
    tr.forEach(function (T) {
      if (T.k !== 'i' || !T.cm || A.propia) return;
      var ex = T.pl && T.pl.length ? T.pl[T.pl.length - 2] : T.x + T.dx * T.l, ey = T.pl && T.pl.length ? T.pl[T.pl.length - 1] : T.y + T.dy * T.l;
      var w = String(T.cm).length * 13 + 20, h = 34, by = 0;
      /* mismo largo en la misma punta (todo a 0°): basta un cuadro; los demás no se repiten encima */
      if (cajas.some(function (o) { return o[3] === String(T.cm) && Math.abs(o[0] - ex) < 40 && Math.abs(o[4] - ey) < 40; })) { T.cmUno = 1; return; }
      for (var it = 0; it < 30 && cajas.some(function (o) { return Math.abs(o[0] - ex) < (o[2] + w) / 2 + 6 && Math.abs(o[1] - (ey + by)) < h + 4; }); it++) by = (it % 2 ? 1 : -1) * Math.ceil((it + 1) / 2) * 38;
      if (by) T.by = by;
      cajas.push([ex, ey + by, w, String(T.cm), ey]);
      var vi = [T.t[1] || T.t[0], 1];
      for (var dx = -w / 2; dx <= w / 2; dx += 8) { poner(ex + dx, ey + by - 30, vi); poner(ex + dx, ey + by - 15, vi); poner(ex + dx, ey + by, vi); }
    });
    /* la cabeza y la cara de esta vista también son zona prohibida para las chapas («nunca encima del cabello ni de la cabeza»);
       la silueta es la misma en todos los cortes: se calcula una vez por vista */
    var cab = vk && CAM[vk] ? (CABEZA[vk] || (CABEZA[vk] = (function () { var g = {}; for (var ph = -Math.PI; ph < Math.PI; ph += 0.06) for (var th = 0; th <= 2.4; th += 0.06) { if (seVe(vk, ph, th)) { var q = pr(vk, P(ph, th)), k = Math.floor(q[0] / CEL) + ',' + Math.floor(q[1] / CEL); (g[k] = g[k] || []).push([q[0], q[1], [0, 1]]); } } return g; })())) : {};
    function medio(T) { return T.s && String(T.s).length > 2 ? String(T.s).length * 2.9 + 5 : 7; }   /* círculos pequeñitos (pinta, T.sm) */
    var HOL = A.propia ? 8 : 13;   /* aire alrededor de cada número (15-11-2026: 8 → 13, que no quede pegado al cabello ni a la línea de corte) */
    var puestas = [];
    function libre(x, y, hw, hh, v, pel) {
      if (y - hh < c[1] + 4 || y + hh > c[1] + c[3] - 4 || x - hw < c[0] - 290 || x + hw > c[0] + c[2] + 290) return false;   /* dentro del lienzo ampliado (máx. 320) */
      for (var gx = Math.floor((x - hw - HOL) / CEL); gx <= Math.floor((x + hw + HOL) / CEL); gx++) for (var gy = Math.floor((y - hh - HOL) / CEL); gy <= Math.floor((y + hh + HOL) / CEL); gy++) {
        /* pel (Fátima: «en la capa pelada sí se pueden ver los números, pero pequeños»): la cabeza sin pelo no cuenta; los mechones sí */
        var L = pel ? (grid[gx + ',' + gy] || []) : (grid[gx + ',' + gy] || []).concat(cab[gx + ',' + gy] || []); if (!L.length) continue;
        for (var i = 0; i < L.length; i++) { var q = L[i]; if (Math.abs(q[0] - x) <= hw + HOL && Math.abs(q[1] - y) <= hh + HOL && cruza(q[2], v)) return false; }
      }
      return !puestas.some(function (o) { return Math.abs(o[0] - x) < o[2] + hw + 4 && Math.abs(o[1] - y) < 2 * hh + 4 && cruza(o[3], v); });
    }
    var extra = [];
    A.lado = A.propia ? 0 : 1;
    tr.forEach(function (T) {
      if (T.k !== 'n' || A.lado) return;   /* 15-11-2026: en las escenas de corte los números van a la lista del lado (pinta) */
      T.sm = 1;   /* en las escenas de corte, círculo pequeñito */
      var hw = medio(T), hh = 7, v = vida(T), pel = !!T.p, x0 = T.x, y0 = Math.max(c[1] + 15, Math.min(c[1] + c[3] - 15, T.y)), sitio = null;
      if (libre(x0, y0, hw, hh, v, pel)) sitio = [x0, y0];
      for (var lado = 0; lado < 2 && !sitio; lado++) {
        var sg = (x0 < cx ? -1 : 1) * (lado ? -1 : 1);
        for (var d = 1; d <= 70 && !sitio; d++) for (var o = 0; o < 7 && !sitio; o++) { var x = x0 + sg * d * 10, y = y0 + [0, -12, 12, -24, 24, -36, 36][o]; if (libre(x, y, hw, hh, v, pel)) sitio = [x, y]; }
      }
      /* 15-11-2026 (Fátima: «las etiquetas a un lado, donde no peguen con el maniquí ni con el cabello»): si no hay hueco cerca,
         el número va al margen de su lado, fuera del cabello, con su línea fina; nunca se queda encima */
      for (var lm = 0; lm < 2 && !sitio; lm++) {
        var sgm = (x0 < cx ? -1 : 1) * (lm ? -1 : 1), xm = sgm < 0 ? c[0] - 290 + hw + 2 : c[0] + c[2] + 290 - hw - 2;
        for (var om = 0; om < 40 && !sitio; om++) { var ym = y0 + (om % 2 ? 1 : -1) * Math.ceil(om / 2) * 16; if (ym - 7 < c[1] + 4 || ym + 7 > c[1] + c[3] - 4) continue; if (libre(xm, ym, hw, hh, v, pel)) sitio = [xm, ym]; }
      }
      if (!sitio) { puestas.push([x0, y0, hw, v]); return; }
      if (sitio[0] !== T.x || sitio[1] !== T.y) {
        var sg2 = sitio[0] >= T.x ? -1 : 1, guia = { k: 'l', p: [T.x, T.y, r1(sitio[0] + sg2 * hw), sitio[1]], t: [T.t[0], T.t[0] + 0.001], c: T.c, w: 1.1 };
        if (T.x2) guia.x = T.x2; extra.push(guia); T.x = r1(sitio[0]); T.y = r1(sitio[1]);
      }
      puestas.push([T.x, T.y, hw, v]);
    });
    /* 15-11-2026: en las escenas de corte los rótulos van en la franja de arriba (no encima del maniquí) y el reloj en su columna (pinta) */
    if (!A.propia) { A.lado = 1; if (tr.some(function (T) { return T.k === 'e'; })) A.banda = 1; }
    /* 15-11-2026 (Fátima: «el reloj del transportador en cada escena del corte, al lado»): si la escena no trae reloj, uno por cada
       línea o mechón con grados (los de su número), visible hasta que empieza el siguiente; si lo trae, el último se queda hasta el final */
    var rel = A.tr.filter(function (T) { return T.k === 'r'; });
    if (A.propia) { }
    else if (!rel.length) {
      var conG = A.tr.filter(function (T) { return T.k === 'n' && /(\d+(?:[.,]\d+)?)°/.test(T.ley || T.s || ''); }).sort(function (a, b) { return a.t[0] - b.t[0]; });
      conG.forEach(function (T, i) {
        if (i && conG[i - 1].t[0] === T.t[0]) return;   /* dos líneas que empiezan a la vez (izquierda y derecha): un solo reloj */
        var g = parseFloat(String(T.ley || T.s).match(/(\d+(?:[.,]\d+)?)°/)[1].replace(',', '.')), r = { k: 'r', g: [g, g], s: T.ley || T.s, c: T.c, t: [T.t[0], T.t[0] + 0.02] };
        for (var j = i + 1; j < conG.length; j++) if (conG[j].t[0] > T.t[0]) { r.x = conG[j].t[0]; break; }
        A.tr.push(r);
      });
    } else { var ultR = rel.reduce(function (a, b) { return b.t[0] >= a.t[0] ? b : a; }); delete ultR.x; }
    /* las líneas finas van antes y las chapas al final: ninguna línea tapa un número */
    A.tr = extra.concat(tr.filter(function (T) { return T.k !== 'n'; }), tr.filter(function (T) { return T.k === 'n'; }));
    /* el recorte: lo justo para que quepa todo lo que se dibuja (máximo 320 de margen por lado) */
    var x1 = c[0], y1 = c[1], x2 = c[0] + c[2], y2 = c[1] + c[3];
    function cabe(x, y) { if (!(x === x) || !(y === y)) return; x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y); }
    A.tr.forEach(function (T) {
      if (T.k === 'm' && T.f) T.f.forEach(function (f) { cabe(f[0], f[1]); cabe(f[2], f[3]); });
      else if ((T.k === 'l' || T.k === 's') && T.p) for (var j = 0; j < T.p.length; j += 2) cabe(T.p[j], T.p[j + 1]);
      else if (T.k === 'n' && !A.lado) { var hw = medio(T); cabe(T.x - hw, T.y - 7); cabe(T.x + hw, T.y + 7); }
      else if (T.k === 'i') { cabe(T.x, T.y); cabe(T.x + T.dx * T.l, T.y + T.dy * T.l); cabe(T.x + T.dx * (T.l + 40), T.y + T.dy * (T.l + 40)); if (T.pl) for (var k = 0; k < T.pl.length; k += 2) cabe(T.pl[k], T.pl[k + 1]); }
    });
    var M = 24; x1 = Math.max(c[0] - 320, x1 - M); y1 = Math.max(c[1] - 320, y1 - M); x2 = Math.min(c[0] + c[2] + 320, x2 + M); y2 = Math.min(c[1] + c[3] + 320, y2 + M);
    if (x1 < c[0] || y1 < c[1] || x2 > c[0] + c[2] || y2 > c[1] + c[3]) A.crop = [r1(x1), r1(y1), r1(x2 - x1), r1(y2 - y1)];
    return A;
  }
  function construir(id) {
    return fondos().then(function (F) {
      var E = escenas(id); if (!E) return null;
      E.fondos = F;
      E.escenas.forEach(function (e) { e.anim = encaje({ crop: e.a.crop || RECORTE, bg: FONDO, tr: e.a.tr, banda: e.a.banda || undefined, dur: durCorte(e), propia: e.a.propia || undefined }, e.vista); delete e.a; });
      return E;
    });
  }

  /* Igual que construir(), sin esperas: null si el motor 3D aún no está listo. */
  function construirYa(id) {
    var F = fondosYa(); if (!F) return null;
    var E = escenas(id); if (!E) return null;
    E.fondos = F;
    E.escenas.forEach(function (e) { e.anim = encaje({ crop: e.a.crop || RECORTE, bg: FONDO, tr: e.a.tr, banda: e.a.banda || undefined, dur: durCorte(e), propia: e.a.propia || undefined }, e.vista); delete e.a; });
    return E;
  }
  /* Fotograma final de una escena (JPEG) para el libro impreso. */
  /* 30-11-2026 (Fátima: «el texto encima de la cabeza del maniquí no deja ver; el maniquí limpio y el texto abajo»): en las imágenes
     fijas (libro, PDF, EPUB, tutor, pizarra) no se pintan los rótulos de texto ni su franja; el título y la explicación van debajo,
     en la hoja. El curso y Guías 3D (animación con pinta) no cambian. */
  function limpio(A) { var B = {}; for (var k in A) B[k] = A[k]; B.tr = (A.tr || []).filter(function (T) { return T.k !== 'e'; }); delete B.banda; return B; }
  function foto(e, w, cal, prog) {   /* prog (opcional, 0–1): fotograma a mitad de la escena; por defecto el final */
    var im = LIENZO[e.vista]; if (!im || !e.anim) return '';
    var c = e.anim.crop, h = Math.round(w * c[3] / c[2]), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    pinta(cv.getContext('2d'), limpio(e.anim), im, 0, 0, w, h, prog == null ? 1 : prog);
    return cv.toDataURL('image/jpeg', cal || 0.8);
  }
  /* 16-11-2026 (Fátima: «cómo queda cada corte»; eligió «las dos»): dos escenas en una sola imagen, una al lado de la otra y a la
     misma altura (fotograma final de cada una). Lo usan el tutor y la pizarra: «Cómo queda» + «Ángulos y largos». */
  function fotoDoble(a, b, h, cal) {
    var L = [a, b].filter(function (e) { return e && e.anim && LIENZO[e.vista]; }); if (!L.length) return '';
    h = h || 420; var gap = 14, ws = L.map(function (e) { var c = e.anim.crop; return Math.round(h * c[2] / c[3]); });
    var cv = document.createElement('canvas'); cv.width = ws.reduce(function (s, w) { return s + w; }, 0) + gap * (L.length - 1); cv.height = h;
    var ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, h);
    var x = 0; L.forEach(function (e, i) { pinta(ctx, limpio(e.anim), LIENZO[e.vista], x, 0, ws[i], h, 1); x += ws[i] + gap; });
    return cv.toDataURL('image/jpeg', cal || 0.8);
  }

  /* Técnicas como datos (b6_pelu_particiones.js): los mismos ayudantes de dibujo y la misma salida que los cortes. */
  var KIT = { P: P, N: N, V3: V3, recta: recta, dirElev: dirElev, pr: pr, seVe: seVe, tramos: tramos, plano: plano, bezier: bezier, linea: linea, lineas: lineas, mechon: mechon, tijera: tijera, rotulo: rotulo, regla: regla, chapa: chapa, r1: r1, thCapa: thCapa, CARA: CARA, NUCA: NUCA, IZQ: IZQ, DER: DER, COL: COL, TINTA: TINTA, ROJO: ROJO, VERDE: VERDE, CORTE: CORTE };
  function armar(fn, F) { if (!F) return null; var E = fn(KIT); if (!E) return null; E.fondos = F; E.escenas.forEach(function (e) { e.anim = { crop: e.a.crop || RECORTE, bg: FONDO, tr: e.a.tr, banda: e.a.banda || undefined, dur: e.a.dur || undefined }; delete e.a; }); return E; }

  /* 18-10-2026 · las láminas de divisiones (trazo 'dv') necesitan b6_divisiones.js en el libro web y en el curso descargado:
     se guarda su código tal cual (se pide al servidor una vez) para copiarlo allí */
  var DIV_SRC = null;
  function divSrc() {
    if (DIV_SRC === null && window.EU_DIVISIONES && window.fetch) {
      DIV_SRC = ''; var el = document.querySelector('script[src*="b6_divisiones.js"]'), u = el ? el.getAttribute('src') : './b6_divisiones.js';
      fetch(u).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { if (/EU_DIVISIONES/.test(t)) DIV_SRC = t; }).catch(function () {});
    }
    return DIV_SRC || '';
  }
  setTimeout(divSrc, 3000);
  window.EU_DIAGRAMA = {
    ALTURAS: ALTURAS, RECETAS: RECETAS, VISTAS: VISTAS,
    construirCon: function (fn) { return fondos().then(function (F) { return armar(fn, F); }); },
    construirConYa: function (fn) { return armar(fn, fondosYa()); },
    receta: receta, desdeGuia: desdeGuia, libre: libre, medidasDe: function (o) { return medDe(o && o.capas && o.capas.pila ? o : libre(o)); }, construir: construir, fondos: fondos, pinta: pinta,
    construirYa: construirYa, fondosYa: fondosYa, foto: foto, fotoDoble: fotoDoble, divSrc: divSrc,
    lineaDe: lineaDe,   /* 1-12-2026: la forma de atrás de una receta (huella de las variantes de b6_pelu_receta.js) */
    /* código del reproductor para el curso descargado (sin dependencias) */
    js: function () { return 'window.CURSO_ANIM={pinta:(' + pinta.toString() + ')};'; }
  };
})();
