/* b6_pelu_receta.js — lecciones «receta» de Peluquería (window.EU_PELU_RECETA).
   Fátima, 25-10-2026: «una imagen + el maniquí + la técnica + la explicación, bien organizado como un libro de recetas»,
   «el vídeo y la animación en una sola pantalla, uno detrás del otro», «cada imagen da su lección, no imágenes sueltas»,
   «cada clase tiene su técnica: una clase, un corte», «comenzamos con el corte tal: la clase, la visualización, la práctica y
   cómo queda», «en el tinte, da un ejemplo de cómo se saca la cuenta».
   - Curso: cada lección va en este orden: Clase → Visualización (las escenas del maniquí) → Práctica (preguntas) → Cómo queda.
     Cada paso lleva al lado SU foto de la galería (e.foto) solo si enseña lo mismo que el maniquí; si hay vídeo, la lección
     empieza con el vídeo y sigue sola con la animación (L.mp4 + L.siguen; el reproductor está en b6_curso_premium.js).
   - Libro: página `pe_receta`, una por paso, en el mismo orden.
   Primera entrega: lecciones de muestra para que Fátima las revise. Los textos son los del sistema (sus fichas, su cerebro de
   colorimetría y lo que ella ha dicho). `cfg.acab.receta='no'` lo apaga. */
(function () {
  'use strict';
  if (window.EU_PELU_RECETA) return;

  /* foto: n.º de su Galería web, o [n.º, parte de arriba que no se ve] (el rótulo de la ficha que no corresponde a la clase) */
  var R = {
    basico_cuadrado: {
      k: 'corte', n: 'Corte cuadrado recto', lec: '__basico_cuadrado', mp4: 'clases/lavado.mp4',
      receta: function (DG) { return DG.receta('basico_cuadrado'); },
      d: 'Corte básico sin elevación: todo a 0°, la misma medida en cada mechón. Atrás queda cuadrado.',
      fotos: { clase: 71, lavado: 469, queda_nuca: 71, queda_frente: 71 }   /* Fátima: la n.º 64 es en semi-U, no cuadrada: va con el corte redondo */
    },
    /* Fátima: «la próxima clase, corte cuadrado en capas: el corte en capa larga, pero con forma cuadrada»; «en un corte recto no
       se saca la guía desde arriba de la ceja: se nivela con el de atrás» (R.nivelar). Va en su módulo de capas. */
    cuadrado_capas: {
      k: 'corte', n: 'Corte cuadrado en capas', lec: '__receta_cuadrado_capas', modulo: 'pe_u_c_capas',
      receta: function (DG) { return Object.assign({}, DG.receta('capas_largas'), { n: 'Corte cuadrado en capas', linea: 'recta', nivelar: true }); },
      d: 'El corte en capas largas, pero con forma cuadrada atrás. De frente se nivela con el de atrás. Capas largas: melena larga con movimiento repartido y el largo intacto.',
      fotos: { lavado: 469 }
    },
    /* Fátima: «una clase, una técnica»: el corte redondo en su clase y el flequillo de lado en la suya */
    redondo: {
      k: 'corte', n: 'Corte redondo', lec: '__basico_redondeado', tras: '__basico_cuadrado',
      receta: function (DG) { return Object.assign({}, DG.receta('basico_redondeado'), { n: 'Corte redondo', emparejar: 'atras' }); },
      d: 'Corte básico sin elevación: todo a 0°, la misma medida en cada mechón; atrás queda redondeado. Para cortar todo redondo se divide la parte de adelante y la parte de atrás, para no confundirse: cuando se corta de frente se empareja con el de atrás.',
      fotos: { clase: 64, lavado: 469, queda_nuca: 64, queda_lateral: 64 }
    },
    /* su foto n.º 50: «flequillo de lado; se saca debajo del ojo, colocándolo en triángulo, cortando en triángulo, y se peina de
       lado; no se le dejan huecos al maniquí» */
    fleco_lado: {
      k: 'fleco', n: 'Flequillo de lado', lec: '__receta_fleco_lado', modulo: 'pe_u_c_flequillos', pre: 'rc_fleco_',
      d: 'Flequillo de lado. Se saca más abajo de los ojos, colocándolo en triángulo, cortando en triángulo. Y se peina de lado, sin dejar huecos.',
      fotos: { clase: [50, 0.13], peinado: [50, 0.13] }
    },
    /* Fátima: «en el tinte no expliques la decoloración»; las canas van en su propia clase, después */
    /* 26-10-2026 (Fátima, su primer documento: «en cada clase se tiene que identificar: tinte, aplicación, cabello virgen»; «cómo se
       aplica paso a paso en la parte de la raíz, luego en las puntas»; «cabello virgen, cabello procesado y canas son lecciones
       distintas»): esta clase es solo el tinte en cabello virgen. Fuera las canas (van en su clase) y los pasos «Medios y puntas»
       y «Raíz» del archivo del 3-9-2026, que dicen lo contrario de su orden (raíz y luego hacia las puntas). */
    color_global: {
      k: 'tec', id: 'cb_color_global', cer: 'color_global', n: 'Tinte en cabello virgen', lec: '__color_global', pre: 'cb_color_global_',
      quitaT: /cubrir las canas|^Medios y puntas$|^Raíz$/i, quitaQ: /melena virgen/i, limpia: [[/ para cubrir canas(?=[,.])/g, '']], quitaRec: /canas|virgen, raíz al final|color ya hecho/i,
      fotos: { cb_receta: 917, cb0_divisiones: 888, cb_lam_plantaCuatro: 790, cb1_aplicacion: 895, cb2_aplicacion: 301, cb_queda_color: 96 },   /* 30-10-2026: fotos de su biblioteca actualizada (mezcla en bowl, división en cuadros para tinte, cuadrantes, tinte en raíz en cabello natural) */
      /* su clase del peróxido (fat_p01) solo con lo que es del tinte, y su recomendación de 20/30 vol de la ficha;
         después, el ejemplo de cómo se saca la cuenta (fat_p02) */
      insertar: [{ tras: 'cb_receta', tipo: 'oxidante', t: 'El oxidante (peróxido) en el tinte', foto: 922, clase: 'fat_p01', solo: [0, 1, 2, 3, 7], rec: [1], tools: [0, 1, 2, 4, 5] }],
      ejemplos: 'cb_receta'
    },
    /* 26-10-2026 (Fátima: «muy distinto es aplicar un tinte a un cabello que no tiene canas pero está procesado, que también está la
       técnica: esa es otra lección»): la técnica del sistema para el cabello ya teñido (Retoque de raíz: solo el crecimiento, sin
       pisar el color anterior) con su clase «Aplicación de Retoque de Raíz» (tin_i04), el tiempo del cabello ya procesado (tin_i05)
       y su recomendación de 30 vol en rubios. Va en su módulo; en los niveles sin ese módulo, detrás del tinte en cabello virgen. */
    tinte_procesado: {
      k: 'tec', id: 'cb_color_raiz', cer: 'color_raiz', n: 'Tinte en cabello procesado (sin canas)', lec: '__color_raiz', tras: ['__color_global'], pre: 'rc_proc_',
      limpia: [[/ para cubrir canas(?=[,.])/g, '']], quitaRec: /canas/i,
      insertar: [{ tras: 'cb_receta', tipo: 'procesado', t: 'El tinte en el cabello ya procesado', clase: 'tin_i04', solo: [0, 2, 3] },
        { tras: 'cb_receta', tipo: 'procesado_t', t: 'El tiempo en el cabello procesado', clase: 'tin_i05', solo: [1], rec: [1] }],
      fotos: {}
    },
    /* clase siguiente: las dos fórmulas del mismo tinte (sus textos: Cerebro y fat_i02) */
    tinte_canas: {
      k: 'canas', n: 'Tinte para cubrir canas', lec: '__receta_canas', pre: 'rc_canas_', tras: ['__color_raiz', '__color_global'],
      fotos: { formulas: 314, raiz: 896, puntas: 313, cb_queda_color: 894 }   /* 26-10-2026: la 379 ya va en el tinte en cabello virgen (sin repetir) */
    }
  };
  /* 26-10-2026 (Fátima, su primer documento: «vamos con técnica de mecha, mecha con gorro: se hace como una receta y se dan los
     pasos, la explicación, la animación de cómo queda después el resultado; así aplicarlo en todas»): cada técnica del Cerebro de
     color, mechas, decoloración, queratina, hidratación, permanente, secado y planchado va como receta, en su mismo sitio: Clase →
     Visualización → Práctica → Cómo queda, con sus mismas escenas y textos (no se añade ni se quita nada). */
  [['color_balayage', 'Balayage'], ['color_babylights', 'Babylights'], ['color_sombre', 'Sombré'], ['mechas_aluminio', 'Mechas con papel de aluminio'],
    ['mechas_gorro', 'Mechas con gorro'], ['quim_decoloracion', 'Decoloración global'], ['quim_permanente', 'Permanente'], ['quera_alisado', 'Alisado de queratina'],
    ['quera_botox', 'Botox capilar'], ['hidra_profunda', 'Hidratación profunda'], ['hidra_nutricion', 'Nutrición con aceites'], ['cab_secado', 'Secado con cepillo'],
    ['cab_planchado', 'Planchado'], ['cab_derriz', 'Derriz']].forEach(function (x) {
    if (!R[x[0]]) R[x[0]] = { k: 'tec', id: 'cb_' + x[0], cer: x[0], n: x[1], lec: '__' + x[0], fotos: {} };
  });
  /* 26-10-2026 (Fátima: «hay muchos cortes rectos, pero los demás cortes en capas como los tiene Guías 3D no están: agrégalo,
     organiza, con su animación y su imagen de resultados»): cada corte de la Biblioteca de Guías 3D (EU_CORTES) va también como
     receta, en el mismo sitio de su lección: Clase (su ficha y su foto) → Visualización (sus escenas del maniquí) → Práctica →
     Cómo queda (el maniquí y la foto del resultado). Fotos: solo las de su Galería web que son ese corte (exactas), cada una en un
     solo sitio; la descripción es la de su ficha. */
  function cortesAuto() {
    var CO = window.EU_CORTES, GW = window.EU_PELU_GALERIA; if (cortesAuto.ok || !CO || !CO.lista) return; cortesAuto.ok = 1;
    var fotosDe = {};
    if (GW && GW.G && GW.destino) GW.G.forEach(function (g) { var ds = GW.destino(g); if (ds && ds.k === 'corte' && ds.ok) (fotosDe[ds.id] = fotosDe[ds.id] || []).push(g[0]); });
    var yaF = {}; Object.keys(R).forEach(function (k) { Object.keys(R[k].fotos || {}).forEach(function (x) { var n = R[k].fotos[x]; yaF[Array.isArray(n) ? n[0] : n] = 1; }); });
    CO.lista().forEach(function (c) {
      var ya = Object.keys(R).some(function (k) { return R[k].lec === '__' + c.id; }); if (ya) return;
      var fs = (fotosDe[c.id] || []).filter(function (n) { return !yaF[n]; }), fo = {};
      if (fs[0]) { fo.clase = fs[0]; yaF[fs[0]] = 1; }
      if (fs[1]) { fo.queda_frente = fs[1]; yaF[fs[1]] = 1; }
      if (fs[2]) { fo.queda_nuca = fs[2]; yaF[fs[2]] = 1; }
      R['corte_' + c.id] = { k: 'corte', n: c.n, lec: '__' + c.id, receta: function (DG) { return DG.receta(c.id); }, d: c.d || '', fotos: fo };
    });
    /* «cada imagen en su bloque, con su maniquí y su explicación»: cada técnica de color, química y cabello lleva UNA foto de su
       Galería web que es esa técnica (exacta), en su clase; sin las fichas de herramientas y productos sueltos (carpetas 27 y
       28), sin repetir ninguna foto en el curso */
    var porTec = {};
    if (GW && GW.G && GW.destino) GW.G.forEach(function (g) { if (/^2[78]$/.test(String(g[2]))) return; var ds = GW.destino(g); if (ds && ds.k === 'tec' && ds.ok) (porTec[ds.id] = porTec[ds.id] || []).push(g[0]); });
    Object.keys(R).forEach(function (k) {
      var r = R[k]; if (r.k !== 'tec' || !r.id) return; r.fotos = r.fotos || {};
      if (r.fotos.cb_receta || r.fotos.clase) return;
      var n = (porTec[r.id] || []).filter(function (x) { return !yaF[x]; })[0]; if (!n) return;
      yaF[n] = 1; r.fotos.cb_receta = n;
    });
  }
  var ETAPAS = { clase: 'Clase', vis: 'Visualización', practica: 'Práctica', queda: 'Cómo queda' };

  function G() { return window.EU_PELU_GALERIA; }
  function foto(n) {
    var c = 0; if (Array.isArray(n)) { c = n[1] || 0; n = n[0]; }
    var g = G(); if (!g || !n) return null; var id = g.id(n), d = g.dato(id); return d ? { id: id, src: d, t: g.titulo(n), rec: c } : null;
  }
  /* las fichas de herramientas y productos (carpetas 27 y 28 de su galería) no son la foto de una clase */
  function esHerr(id) { var g = G(), n = +String(id || '').slice(6), row = g && g.G ? g.G.filter(function (x) { return x[0] === n; })[0] : null; return !!(row && /^2[78]$/.test(String(row[2]))); }
  function fotoDe(P, usadas) {
    var c = P.filter(function (p) { return p.foto && !usadas[p.foto.id]; });
    return (c.filter(function (p) { return !esHerr(p.foto.id); })[0] || {}).foto || null;   /* sin foto antes que una ficha de herramienta (Fátima: «la gente no paga por un cepillo») */
  }
  function clase(id) { var B = window.EU_COLOR_CEREBRO, c = null; (B && B.clases || []).some(function (x) { if (x.id === id) { c = x; return true; } return false; }); return c; }
  function limpio(t) { return String(t).replace(/^[^\wÁÉÍÓÚÑáéíóúñ¿¡]+/, ''); }
  /* puntos de una clase de su cerebro de colorimetría, tal cual (sin el icono del principio); `a.solo` = cuáles */
  function puntosDe(a) {
    var c = clase(a.clase); if (!c) return [];
    var b = c.b.filter(function (x, i) { return !a.solo || a.solo.indexOf(i) >= 0; }).map(function (x) { return [x[0], limpio(x[1])]; });
    var F = a.rec && window.EU_CEREBRO && EU_CEREBRO.ficha && EU_CEREBRO.ficha(R.color_global.cer);
    (a.rec || []).forEach(function (k) { if (F && F.recomendaciones && F.recomendaciones[k]) b.push(['importante', F.recomendaciones[k]]); });
    return b;
  }
  function textoDe(a) { return puntosDe(a).map(function (b) { return b[1]; }).join(' '); }
  function toolsDe(a) { var c = clase(a.clase); return (c && c.tools || []).filter(function (x, i) { return !a.tools || a.tools.indexOf(i) >= 0; }); }
  function activo(cfg) { return cfg && cfg.materia === 'pelu' && ((cfg.acab || {}).receta) !== 'no'; }

  /* ─────────── escenas propias (maniquí del motor) ─────────── */
  var NIV = function (k) { var A = window.EU_PARTICIONES && EU_PARTICIONES.ayudas; return A ? A.NIVEL[k] : '#8A5A33'; };
  /* la clase de canas: el producto se ve en el cabello. Mismo tinte, dos fórmulas: la fuerte (más tinte, menos peróxido) en la
     raíz, tres dedos; la diluida desde ahí hasta las puntas */
  var C_FUERTE = '#8A5A33', C_DILUIDO = 'rgba(168,116,67,0.55)', C_CANA = '#E9E9E9', C_LINEA = '#1F1B18', RAIZ = 0.25;
  function escCanas(K, fase) {
    var A = window.EU_PARTICIONES.ayudas, v = 'nuca', tr = [], filas = [1.85, 1.6, 1.35, 1.1], cols = [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75], nf = filas.length;
    filas.forEach(function (th, f) {
      var ta = 0.06 + f * 0.86 / nf, tb = ta + 0.86 / nf;
      tr = tr.concat(K.lineas(K.tramos(v, function (u) { return [K.NUCA - 0.85 + u * 1.7, th]; }, 30), fase ? [ta, ta + 0.04] : [0, 0.02], C_LINEA, 2));
      cols.forEach(function (d, j) {
        var ph = K.NUCA + d, t0 = ta + 0.04 + j * 0.01;
        var raiz = A.mecha(K, v, ph, th, 0, RAIZ), resto = A.mecha(K, v, ph, th, RAIZ, 1);
        if (fase === 0) { if (raiz) tr.push(K.linea(raiz, [0.05 + f * 0.04, 0.08 + f * 0.04], C_CANA, 4)); return; }
        if (fase === 1) { if (raiz) { tr.push(K.linea(raiz, [0, 0.01], C_CANA, 4)); tr.push(K.linea(raiz, [t0, tb], C_FUERTE, 8)); } return; }
        if (raiz) tr.push(K.linea(raiz, [0, 0.01], C_FUERTE, 8));
        if (resto) tr.push(K.linea(resto, [t0, tb], C_DILUIDO, 7));
      });
    });
    if (fase === 0) tr.push(K.rotulo('Las canas, en la raíz: tres o cuatro dedos', '#7A7A7A', 0.04), K.rotulo('Fórmula 1 · raíz: más tinte, menos peróxido · 20 vol', C_FUERTE, 0.3), K.rotulo('Fórmula 2 · resto, sin canas: el mismo tinte, más suave · 30 vol', '#A87443', 0.55));
    if (fase === 1) tr.push(K.rotulo('Fórmula fuerte · solo en la raíz, tres dedos', C_FUERTE, 0.04), K.rotulo('De la nuca hacia arriba, capa por capa', C_LINEA, 0.04));
    if (fase === 2) tr.push(K.rotulo('A los 15 minutos · la fórmula suave (30 vol), mechón por mechón', '#A87443', 0.04), K.rotulo('La raíz ya cubierta con la fórmula fuerte', C_FUERTE, 0.04));
    return { v: v, tr: tr, banda: 1 };
  }
  /* el ejemplo de la cuenta (su clase fat_p02): el cabello con el tono de la clienta, la cuenta en tarjetas al lado y el resultado */
  function mezcla(a, b) { var h = function (c, i) { return parseInt(c.substr(1 + 2 * i, 2), 16); }, o = '#'; for (var i = 0; i < 3; i++) o += ('0' + Math.round((h(a, i) + h(b, i)) / 2).toString(16)).slice(-2); return o; }
  function escCuenta(K, ej) {
    var A = window.EU_PARTICIONES.ayudas, v = 'nuca', tr = [], phs = [];
    for (var ph0 = K.NUCA - 1.6; ph0 <= K.NUCA + 1.6; ph0 += 0.035) phs.push(ph0);
    var antes = ej === 1 ? NIV(6) : NIV(7), despues = ej === 1 ? mezcla(NIV(7), NIV(8)) : NIV(7);
    phs.forEach(function (ph, i) {
      var q = A.mecha(K, v, ph, 0.3, 0, 1); if (!q) return;
      tr.push(K.linea(q, [0, 0.03], antes, 4.2));
      if (ej === 1) tr.push(K.linea(q, [0.66 + 0.2 * i / phs.length, 0.74 + 0.2 * i / phs.length], despues, 4.2));
    });
    /* tarjetas de la cuenta, a la derecha del maniquí (como la carta de tonos) */
    var x0 = 850, y = 150, w = 62, h = 50, filas = ej === 1
      ? [[antes, 'Base de la clienta: 6', 0.08], [NIV(9), '+ tinte 9', 0.2], [null, '= 15', 0.32], [null, '15 ÷ 2 = 7,5', 0.44], [null, 'Peróxido 20 vol', 0.54], [despues, 'Resultado: 7,5', 0.66]]
      : [[NIV(7), '7.22', 0.08], [NIV(7), '+ 7.25', 0.2], [null, '= 14.47', 0.32], [null, '14.47 ÷ 2 = 7.235', 0.44], [null, 'Tres primeros números', 0.56], [NIV(7), 'Resultado: 7.23', 0.68]];
    filas.forEach(function (f) {
      if (f[0]) tr.push(A.zona([x0, y, x0 + w, y, x0 + w, y + h, x0, y + h], [f[2], f[2] + 0.05], f[0], 1, '#1F1B18'));
      tr.push(K.chapa([x0 + w + 92, y + h / 2], f[1], '#1F1B18', f[2] + 0.02)); y += h + 12;
    });
    tr.push(K.rotulo(ej === 1 ? 'Ejemplo: se suma la base de la clienta y el tinte, y se divide' : 'Ejemplo con reflejos: los números completos', '#1F1B18', 0.02),
      K.rotulo(ej === 1 ? 'Antes: base 6 · después: 7,5' : 'Se agarran los tres primeros números', '#18906A', 0.66));
    return { v: v, tr: tr, banda: 1 };
  }
  /* flequillo de lado: el triángulo (vértice en la raya de lado, base en el nacimiento de la frente) y el corte en triángulo,
     más abajo de los ojos: corto junto a la raya y largo hacia el otro lado */
  var C_TRI = '#C0392B';
  function escFleco(K, fase) {
    var v = 'frente', tr = [], R0 = K.CARA + 0.3, ap = K.P(R0, 0.32, 1.06), b1 = K.P(K.CARA + 0.62, 1.0, 1.06), b2 = K.P(K.CARA - 0.6, 1.0, 1.06);
    var yOjo = -0.23, yNar = -0.4, yLab = -0.72;
    function yCorte(ph) { var u = Math.max(0, Math.min(1, (R0 + 0.3 - ph) / 1.2)); return yOjo + (yNar - yOjo) * u; }
    var tri = [K.pr(v, ap), K.pr(v, b1), K.pr(v, b2), K.pr(v, ap)];
    tr.push(K.linea(K.plano(tri), [0.04, 0.3], C_TRI, 3));
    for (var ph = K.CARA - 0.58; ph <= K.CARA + 0.6; ph += 0.04) {
      function hasta(yT) { var o = []; for (var th = 0.36; th < 2.2; th += 0.04) { var q = K.P(ph, th, 1.07); if (q.y < yT) break; if (K.seVe(v, ph, th)) o.push(K.pr(v, q)); } return o; }
      var largo = hasta(yLab), corto = hasta(yCorte(ph));
      if (largo.length > 1) tr.push(K.linea(K.plano(largo), fase ? [0, 0.02] : [0.32, 0.6], '#5A3A26', 1.4, fase ? { x: 0.62 } : {}));
      if (fase && corto.length > 1) tr.push(K.linea(K.plano(corto), [0.62, 0.8], '#5A3A26', 1.4));
    }
    if (fase === 2) return escFlecoPeinado(K, R0, yCorte);
    if (fase) {
      var cut = []; for (var p2 = K.CARA + 0.6; p2 >= K.CARA - 0.58; p2 -= 0.06) { var yc = yCorte(p2); for (var th2 = 0.36; th2 < 2.2; th2 += 0.04) { var q2 = K.P(p2, th2, 1.07); if (q2.y < yc) { if (K.seVe(v, p2, th2)) cut.push(K.pr(v, q2)); break; } } }
      if (cut.length > 1) { tr.push(K.tijera(K.plano(cut), [0.3, 0.6], C_TRI, false)); tr.push(K.linea(K.plano(cut), [0.62, 0.8], C_TRI, 3)); }
      tr.push(K.rotulo('Se corta en triángulo, más abajo de los ojos', C_TRI, 0.3));
    } else tr.push(K.rotulo('El flequillo se saca en triángulo', C_TRI, 0.04), K.rotulo('Se peina hacia delante, sobre la cara', '#5A3A26', 0.32));
    return { v: v, tr: tr, banda: 1 };
  }
  /* «se peina de lado, sin dejar huecos»: raya de lado; el flequillo cruza la frente desde la raya y acaba en la línea del corte; el
     resto del cabello cae a los lados del rostro, en líneas, como el resultado de los cortes */
  function escFlecoPeinado(K, R0, yCorte) {
    var v = 'frente', tr = [], PELO = '#5A3A26', yLargo = -1.62, fin = [];
    tr = tr.concat(K.lineas(K.tramos(v, function (u) { return [R0, u * 0.3]; }, 12), [0, 0.03], '#1F1B18', 2.4));
    /* el cabello de los lados: desde arriba, peinado hacia su lado, hasta el largo del corte */
    for (var ph = K.CARA - 1.3; ph <= K.CARA + 1.3; ph += 0.045) {
      var dC = Math.atan2(Math.sin(ph - K.CARA), Math.cos(ph - K.CARA)); if (dC > -0.95 && dC < 0.62) continue;
      var lado = dC >= 0 ? 1 : -1, o = [], ult = null;
      for (var t = 0.06; t <= 1.28; t += 0.07) { var p2 = Math.abs(dC) < 0.62 ? K.CARA + lado * Math.min(0.62, Math.abs(dC) + t * 0.5) : ph; if (!K.seVe(v, p2, t)) continue; ult = K.P(p2, t, 1.06); o.push(K.pr(v, ult)); }
      if (ult && ult.y > yLargo) o.push(K.pr(v, K.V3(ult.x * 1.03, yLargo, ult.z * 1.03)));
      if (o.length > 1) tr.push(K.linea(K.plano(o), [0.05, 0.45], PELO, 1.3));
    }
    /* el flequillo: de la raya hacia el otro lado, en diagonal, hasta la línea del corte */
    var lejos = K.CARA - 0.95;
    var cerca = K.CARA + 0.6;
    for (var pe = cerca; pe >= lejos; pe -= 0.022) {
      /* del lado de la raya, un poco más abajo del ojo; hacia el otro lado, más largo (en triángulo) */
      var u = (cerca - pe) / (cerca - lejos), yE = -0.22 + (-0.62 + 0.22) * u * u, thE = 0.08; for (; thE < 2.2; thE += 0.02) if (K.P(pe, thE, 1.07).y < yE) break;
      var f = []; for (var w = 0; w <= 1.0001; w += 0.04) { var pw = R0 + (pe - R0) * Math.sqrt(w), tw = 0.06 + (thE - 0.06) * Math.pow(w, 1.6); if (K.seVe(v, pw, tw)) f.push(K.pr(v, K.P(pw, tw, 1.08 + 0.04 * Math.sin(Math.PI * w)))); }
      if (f.length > 1) { tr.push(K.linea(K.plano(f), [0.45, 0.75], PELO, 1.3)); fin.push(f[f.length - 1]); }
    }
    fin.sort(function (p, q) { return p[0] - q[0]; });
    if (fin.length > 1) tr.push(K.linea(K.plano(fin), [0.75, 0.9], C_TRI, 3), K.chapa(fin[Math.floor(fin.length / 2)], 'Flequillo · más abajo de los ojos', C_TRI, 0.8));
    tr.push(K.rotulo('Raya de lado: el flequillo se peina de lado, sin huecos', '#1F1B18', 0.02));
    return { v: v, tr: tr, banda: 1 };
  }
  var CACHE_E = {};
  function flecoE() {
    if (CACHE_E.fleco) return CACHE_E.fleco;
    var DG = window.EU_DIAGRAMA; if (!DG || !DG.construirYa) return null;
    var EN = null;
    try { EN = DG.construirConYa(function (K) { return { R: { id: 'rc_fleco', n: 'Flequillo de lado' }, escenas: [
      { tipo: 'triangulo', vista: 'frente', t: 'Se saca en triángulo', texto: 'El flequillo se saca en triángulo, desde la raya de lado.', a: escFleco(K, 0) },
      { tipo: 'corte', vista: 'frente', t: 'Se corta en triángulo, más abajo de los ojos', texto: 'Se corta en triángulo, más abajo de los ojos.', a: escFleco(K, 1) },
      { tipo: 'peinado', vista: 'frente', t: 'Se peina de lado', texto: 'Y se peina de lado, sin dejar huecos.', a: escFleco(K, 2) }] }; }); } catch (e) { EN = null; }
    if (!EN) return null;
    return (CACHE_E.fleco = { R: { n: 'Flequillo de lado' }, escenas: EN.escenas, fondos: EN.fondos, preguntas: [] });
  }
  function ejemplosE() {
    if (CACHE_E.ej) return CACHE_E.ej;
    var DG = window.EU_DIAGRAMA, c = clase('fat_p02'); if (!DG || !window.EU_PARTICIONES || !c) return null;
    var b = c.b.map(function (x) { return limpio(x[1]); }), E = null;
    try { E = DG.construirConYa(function (K) { return { R: { id: 'rc_cuenta', n: 'Cómo sacar la cuenta' }, escenas: [
      { tipo: 'cuenta1', vista: 'nuca', t: 'Ejemplo · cómo se saca la cuenta', texto: [b[0], b[1], b[2], b[4]].join(' '), a: escCuenta(K, 1) },
      { tipo: 'cuenta2', vista: 'nuca', t: 'Ejemplo · tintes con reflejo', texto: [b[5], b[3], b[6]].join(' '), a: escCuenta(K, 2) }] }; }); } catch (e) { E = null; }
    return E ? (CACHE_E.ej = E) : null;
  }
  function canasE() {
    if (CACHE_E.canas) return CACHE_E.canas;
    var DG = window.EU_DIAGRAMA, PA = window.EU_PARTICIONES, CB = window.EU_CEREBRO; if (!DG || !PA || !PA.ayudas || !CB) return null;
    var EB = null; try { EB = PA.construirYa('cb_color_global'); } catch (e) { EB = null; }
    var EN = null; try { EN = DG.construirConYa(function (K) { return { R: { id: 'rc_canas', n: R.tinte_canas.n }, escenas: [
      { tipo: 'formulas', vista: 'nuca', t: 'Dos fórmulas del mismo tinte', a: escCanas(K, 0) },
      { tipo: 'raiz', vista: 'nuca', t: 'Raíz · la fórmula fuerte', a: escCanas(K, 1) },
      { tipo: 'puntas', vista: 'nuca', t: 'A los 15 minutos · la fórmula suave, hasta las puntas', a: escCanas(K, 2) }] }; }); } catch (e) { EN = null; }
    if (!EB || !EN) return null;
    var paso = function (re) { var x = (CB.pasos('color_global') || []).filter(function (p) { return re.test(p.t); })[0]; return x ? x.n : ''; };
    var F = CB.ficha('color_global') || {}, rec = F.recomendaciones || [], c = clase('fat_i02'), b = c ? c.b.map(function (x) { return limpio(x[1]); }) : [];
    var de = function (re) { return EB.escenas.filter(function (e) { return re.test(e.tipo); })[0]; };
    var copia = function (e, t, tx) { return e ? Object.assign({}, e, { t: t || e.t, texto: tx || e.texto }) : null; };
    var nv = {}; EN.escenas.forEach(function (e) { nv[e.tipo] = e; });
    /* el ejemplo de cantidades es suyo (fat_i02): la mitad del tinte, 50 gramos, con peróxido de 20, solo en la raíz */
    /* 26-10-2026 (Fátima, sus palabras: «el mismo producto en dos pasos: uno con agua de 20, para la raíz, para cubrir las canas, y
       el otro con agua de 30, porque en la parte de abajo no tiene canas»; «el más fuerte, con peróxido de 20, se aplica en la
       raíz para que profundice; a los 15 minutos se comienza a aplicar el otro, haciendo la división mechón por mechón»;
       «se está aplicando un tinte color negro: 30 ml de peróxido de 20») */
    nv.formulas.texto = [b[0], 'Se realiza el mismo procedimiento en dos pasos, con el mismo producto: uno más fuerte y otro más suave. Uno con agua de 20, que es para la raíz, para cubrir las canas; y el otro con agua de 30, porque en la parte de abajo no tiene canas.', b[1]].filter(Boolean).join(' ');
    nv.raiz.texto = ['El más fuerte, con peróxido de 20, se aplica en la raíz para que profundice el color.', b[2], 'Por ejemplo, si se está aplicando un tinte color negro: 30 ml de peróxido de 20.'].filter(Boolean).join(' ');
    nv.puntas.texto = 'A los 15 minutos se comienza a aplicar el otro producto, el más suave, con agua de 30, haciendo la división mechón por mechón, desde donde se dejó la raíz hasta las puntas.';
    var esc = [nv.formulas, copia(de(/divisiones$/)), nv.raiz, nv.puntas,
      copia(de(/_tiempo$/), 'Exposición', b[4]), copia(de(/_cierre$/), 'Retirar, lavar y terminar', b[5]), copia(de(/^cb_queda_color$/))].filter(function (e) { return e && e.texto; });
    return (CACHE_E.canas = { R: EN.R, escenas: esc, fondos: EN.fondos, preguntas: [] });
  }
  function corteE(k) {
    if (CACHE_E[k]) return CACHE_E[k];
    var DG = window.EU_DIAGRAMA, r = R[k]; if (!DG || !DG.construirYa || !r.receta) return null;
    var E = null; try { E = DG.construirYa(r.receta(DG)); } catch (e) { console.warn('Receta', k, e); }
    return E ? (CACHE_E[k] = E) : null;
  }

  /* ─────────── la lección en su orden: clase, visualización, práctica, cómo queda ───────────
     Devuelve los pasos con su etapa: { etapa, tipo, t, texto, e (escena del motor, si la hay), foto, puntos, tools, q } */
  function esQueda(e) { return /^queda_|^cb_queda_color$/.test(e.tipo || ''); }
  function pasosDe(k) {
    var r = R[k], E = null, P = [];
    if (r.k === 'corte') {
      E = corteE(k); if (!E) return [];
      /* 30-10-2026 (Fátima: «así no se empieza; un peluquero siempre empieza por lavar y dividir de oreja a oreja»): la Clase abre
         con la primera escena del corte (lavado o seccionado), no con el resultado; «Cómo queda» va al final */
      var fin = E.escenas.filter(esQueda), fr = fin.filter(function (e) { return e.tipo === 'queda_frente'; })[0] || fin[0];
      var pila = (E.R.capas && E.R.capas.pila) || [];
      var e0 = E.escenas.filter(function (e) { return !esQueda(e); })[0];   /* la escena de la Clase no se repite en Visualización */
      P.push({ etapa: 'clase', tipo: 'clase', t: r.n, texto: r.d + ' Capas de abajo arriba: ' + pila.map(function (g) { return g + '°'; }).join(', ') + '.' + (e0 && e0.texto ? ' ' + e0.texto : ''), e: e0 || fr, foto: foto(r.fotos.clase), ficha: 1, lav: e0 && e0.tipo === 'lavado' ? ' ' + e0.texto : 0 });
      E.escenas.filter(function (e) { return !esQueda(e) && e !== e0; }).forEach(function (e) { P.push({ etapa: 'vis', tipo: e.tipo, t: e.t, texto: e.texto, e: e, foto: foto(r.fotos[e.tipo]) }); });
      (E.preguntas || []).forEach(function (q) { P.push({ etapa: 'practica', tipo: 'pregunta', t: 'Pregunta', texto: q.e, q: q }); });
      fin.forEach(function (e) { P.push({ etapa: 'queda', tipo: e.tipo, t: e.t, texto: e.texto, e: e, foto: foto(r.fotos[e.tipo]) }); });
    } else if (r.k === 'fleco') {
      E = flecoE(); if (!E) return [];
      var ult = E.escenas[E.escenas.length - 1];
      P.push({ etapa: 'clase', tipo: 'clase', t: r.n, texto: r.d, e: ult, foto: foto(r.fotos.clase) });
      E.escenas.forEach(function (e, i) { P.push({ etapa: i === E.escenas.length - 1 ? 'queda' : 'vis', tipo: e.tipo, t: e.t, texto: e.texto, e: e, foto: foto(r.fotos[e.tipo]) }); });
    } else if (r.k === 'canas') {
      E = canasE(); if (!E) return [];
      E.escenas.forEach(function (e, i) { P.push({ etapa: esQueda(e) ? 'queda' : i === 0 ? 'clase' : 'vis', tipo: e.tipo, t: e.t, texto: e.texto, e: e, foto: foto(r.fotos[e.tipo]) }); });
    } else {
      var LA = window.EU_PELU_LIBRO_ANIM, d2 = null; try { d2 = LA && LA.datos(r.id); } catch (er) { d2 = null; }
      E = d2 && d2.E; if (!E) return [];
      var ej = r.ejemplos ? ejemplosE() : null, enClase = true;
      E.escenas.forEach(function (e) {
        if (r.quitaT && r.quitaT.test(e.t || '')) return;
        if (esQueda(e)) return;
        if (enClase && e.tipo !== 'cb_receta') enClase = false;
        var tx = e.texto; (r.limpia || []).forEach(function (L2) { tx = String(tx).replace(L2[0], L2[1]); });
        P.push({ etapa: enClase ? 'clase' : 'vis', tipo: e.tipo, t: e.t, texto: tx, e: e, foto: foto((r.fotos || {})[e.tipo]), ficha: e.tipo === 'cb_receta' ? 1 : 0 });
        (r.insertar || []).forEach(function (a) { if (a.tras === e.tipo) { var b = puntosDe(a); if (b.length) P.push({ etapa: 'clase', tipo: a.tipo, t: a.t, texto: textoDe(a), puntos: b, tools: toolsDe(a), foto: foto(a.foto) }); } });
        if (ej && r.ejemplos === e.tipo) ej.escenas.forEach(function (x) { P.push({ etapa: 'clase', tipo: x.tipo, t: x.t, texto: x.texto, e: x }); });
      });
      (E.preguntas || []).forEach(function (q) { if (r.quitaQ && r.quitaQ.test(q.e)) return; P.push({ etapa: 'practica', tipo: 'pregunta', t: 'Pregunta', texto: q.e, q: q }); });
      E.escenas.filter(esQueda).forEach(function (e) { P.push({ etapa: 'queda', tipo: e.tipo, t: e.t, texto: e.texto, e: e, foto: foto((r.fotos || {})[e.tipo]), recom: 1 }); });
    }
    P.E = E;
    return P;
  }
  var CACHE = {};
  function pasos(k) { if (CACHE[k]) return CACHE[k]; var r = pasosDe(k); if (r.length) CACHE[k] = r; return r; }   /* sin el maniquí listo no se guarda vacío */

  /* ─────────── curso ─────────── */
  function curso(D) {
    if (!D || !D.modulos || D._receta) return D;
    var V = (window.EU_PELU_VIDEOS && window.EU_PELU_VIDEOS.VIDEOS) || {};
    D.img = D.img || {}; D.anim = D.anim || {};
    cortesAuto();
    var fotosUsadas = {};
    /* 1-12-2026: las variantes solo las que lleva el libro de este curso (D._var), en su orden, detrás de las demás clases */
    Object.keys(R).filter(function (k) { return !R[k].var; }).concat((D._var || []).filter(function (k) { return R[k]; })).forEach(function (k) {
      var r = R[k], P = pasos(k); if (!P.length) return;
      var M0 = null, iL = -1, L = null;
      D.modulos.some(function (M) { return M.lecciones.some(function (l, i) { if (l.id === M.id + r.lec) { M0 = M; iL = i; L = l; return true; } return false; }); });
      if (!L && r.tras) [].concat(r.tras).some(function (tr) { return D.modulos.some(function (M) { return M.lecciones.some(function (l, i) { if (l.id === M.id + tr) { M0 = M; iL = i; return true; } return false; }); }); });
      if (!L && !M0 && (r.modulo || r.varMod)) D.modulos.some(function (M) { if (M.id !== (r.modulo || r.varMod)) return false; M0 = M; iL = -1; M.lecciones.forEach(function (l, i) { if (/__(video|bienvenida|clase\d+)$/.test(l.id) && i === iL + 1) iL = i; }); return true; });
      if (!M0) return;
      Object.keys(P.E.fondos || {}).forEach(function (v) { D.img['dg_' + v] = D.img['dg_' + v] || P.E.fondos[v]; });
      if (P.some(function (p) { return p.e && p.e.tipo && /^cuenta/.test(p.e.tipo); })) { var EJ = ejemplosE(); Object.keys(EJ.fondos || {}).forEach(function (v) { D.img['dg_' + v] = D.img['dg_' + v] || EJ.fondos[v]; }); }
      /* 26-10-2026 (Fátima: «se lava el cabello, coloca el vídeo, pero vuelves otra vez a visualizar»): si la lección abre con el
         vídeo del lavado, la escena animada del lavado no se repite (en el libro, sin vídeo, se queda) */
      var conVid = !!(r.mp4 && V[r.mp4]), Pc = P.filter(function (p) { return !(conVid && /lavado/.test(r.mp4) && p.tipo === 'lavado'); });
      /* 30-10-2026: la Clase abre con el lavado; si ya lo enseña el vídeo, la Clase va sin esa escena ni su texto */
      if (conVid && /lavado/.test(r.mp4)) Pc = Pc.map(function (p) { return p.lav ? Object.assign({}, p, { texto: String(p.texto).replace(p.lav, ''), e: null }) : p; });
      var elegida = fotoDe(Pc, fotosUsadas), visto = {}, conFoto = 0, esc = Pc.map(function (p) {
        var x;
        if (p.q) x = { tipo: 'pregunta', id: 'dg_lateral', t: 'Pregunta', texto: 'Antes de seguir, piensa: ' + p.q.e, rot: [], q: { e: p.q.e, o: p.q.o, c: p.q.c }, sol: 'La respuesta es: ' + p.q.o[p.q.c] + '.' + (p.q.x ? ' ' + p.q.x : '') };
        else if (p.e) { var key = 'rc_' + k + '_' + p.tipo; D.anim[key] = p.e.anim; x = { tipo: 'paso', id: 'dg_' + p.e.vista, t: p.t, texto: p.texto, rot: [], anim: key }; }
        else x = { tipo: 'paso', id: p.foto && !conFoto && elegida && p.foto.id === elegida.id ? p.foto.id : 'dg_frente', t: p.t, texto: p.texto, rot: [] };
        /* 26-10-2026 (Fátima: «mi contenido real y UNA imagen por lección»): cada lección lleva una sola foto (la primera de su
           clase) y ninguna foto se repite en otra lección */
        if (p.foto && !conFoto && elegida && p.foto.id === elegida.id) { conFoto = 1; D.img[p.foto.id] = p.foto.src; fotosUsadas[p.foto.id] = 1; if (p.e || p.q) { x.foto = p.foto.id; if (p.foto.rec) x.fotoRec = p.foto.rec; } }
        /* la etapa se dice en el título del primer paso de cada una */
        if (!visto[p.etapa]) { visto[p.etapa] = 1; if (p.etapa !== 'queda') x.t = ETAPAS[p.etapa] + ' · ' + x.t; }
        return x;
      });
      if (L) { L.escenas = esc; L.t = r.n; }
      else { L = { id: M0.id + r.lec, t: r.n, pag: M0.pag, escenas: esc }; M0.lecciones.splice(iL + 1, 0, L); }
      if (r.mp4 && V[r.mp4]) { L.mp4 = r.mp4; L.siguen = 1; }
      L.receta = 1; L._rk = k;
      if (r.k === 'corte' && D._practicas) { L.practica = k; D.galeria = '(' + galeriaRuntime.toString() + ')();'; }   /* 16-11-2026: «Mis prácticas» en cada lección de corte */
    });
    /* 1-12-2026 (Fátima: «numeración corrida»): cada lección de corte, «Corte n · nombre», en el orden del curso (el mismo del libro) */
    var nCc = 0; D.modulos.forEach(function (M) { M.lecciones.forEach(function (L) { if (L.receta && R[L._rk] && R[L._rk].k === 'corte') L.t = 'Corte ' + (++nCc) + ' · ' + R[L._rk].n; }); });
    /* «que no hayan repeticiones de imágenes»: la foto que ya enseña una receta no se vuelve a poner en las lecciones «Galería» */
    D.modulos.forEach(function (M) {
      var gal = M.lecciones.filter(function (l) { return /__galeria\d+$/.test(l.id); });
      if (!gal.length) return;
      gal.forEach(function (l) { l.escenas = l.escenas.filter(function (e) { return !fotosUsadas[e.id]; }); });
      var vivas = gal.filter(function (l) { return l.escenas.length; }), base = gal[0].t.replace(/ \d+\/\d+$/, '');
      M.lecciones = M.lecciones.filter(function (l) { return !/__galeria\d+$/.test(l.id) || l.escenas.length; });
      vivas.forEach(function (l, i) { l.t = base + (vivas.length > 1 ? ' ' + (i + 1) + '/' + vivas.length : ''); });
    });
    /* 26-10-2026 (Fátima: «organiza: cada técnica es una clase»; antes el tinte salía al final del módulo, detrás de 14 galerías y
       20 clases de teoría): en cada módulo, las recetas de color van justo detrás de sus clases de base (peróxido, cuenta,
       nomenclatura: fat_p*) y las galerías pasan al final del módulo, antes del tutor. No se quita ninguna lección. */
    D.modulos.forEach(function (M) {
      var L0 = M.lecciones, rec = L0.filter(function (l) { return l.receta && !/^pe_u_c_/.test(M.id); });
      var gal = L0.filter(function (l) { return /__galeria\d+$/.test(l.id); });
      if (!rec.length && !gal.length) return;
      var resto = L0.filter(function (l) { return rec.indexOf(l) < 0 && gal.indexOf(l) < 0; });
      if (rec.length) { var ib = -1; resto.forEach(function (l, i) { if (/__(video|bienvenida|clase\d+|cc_fat_p\d+)$/.test(l.id)) ib = i; }); resto.splice.apply(resto, [ib + 1, 0].concat(rec)); }
      if (gal.length) { var it = -1; resto.forEach(function (l, i) { if (it < 0 && /__tutor_/.test(l.id)) it = i; }); if (it < 0) it = resto.length; resto.splice.apply(resto, [it, 0].concat(gal)); }
      M.lecciones = resto;
    });
    /* «una imagen por lección»: en las demás lecciones (ideas clave, regalos…) las fotos de la biblioteca se quedan en una sola por
       lección; las demás escenas de esa lección muestran esa misma foto (sin abrir otra), y ninguna se repite en otra lección */
    D.modulos.forEach(function (M) { M.lecciones.forEach(function (L) {
      if (L.receta) return; var una = null;
      (L.escenas || []).forEach(function (e) {
        [['id'], ['foto']].forEach(function (c) {
          var v = e[c[0]]; if (!/^pe_gw_/.test(v || '')) return;
          if (!una && !fotosUsadas[v]) { una = v; fotosUsadas[v] = 1; return; }
          if (v === una) return;
          if (c[0] === 'foto') delete e.foto; else e.id = una || 'dg_frente';
        });
      });
    }); });
    /* 16-11-2026: en las lecciones de cada clase, en su orden, ninguna pregunta repetida (como en el libro) */
    var vistoQ = {};
    D.modulos.forEach(function (M) { M.lecciones.forEach(function (L) {
      if (!L.receta || !R[L._rk]) return;
      var Pk = pasos(L._rk), Rc = R[L._rk].k === 'corte' && Pk.E ? Pk.E.R : null, prac = false, esc = [];
      (L.escenas || []).forEach(function (x) {
        if (x.tipo !== 'pregunta' || !x.q) return esc.push(x);
        if (/^Práctica · /.test(x.t || '')) prac = true;
        var q = reponer([{ e: x.q.e, o: x.q.o, c: x.q.c, x: (String(x.sol || '').split('. ').slice(1).join('. ')) }], Rc, vistoQ)[0];
        if (!q) return;
        if (q.e === x.q.e) return esc.push(x);
        esc.push({ tipo: 'pregunta', id: x.id, t: 'Pregunta', texto: 'Antes de seguir, piensa: ' + q.e, rot: [], q: { e: q.e, o: q.o, c: q.c }, sol: 'La respuesta es: ' + q.o[q.c] + '.' + (q.x ? ' ' + q.x : '') });
      });
      var p1 = esc.filter(function (x) { return x.tipo === 'pregunta'; });
      p1.forEach(function (x, i) { x.t = prac && i === 0 ? 'Práctica · Pregunta' : 'Pregunta'; });
      L.escenas = esc;
    }); });
    D._receta = 1;
    return D;
  }
  /* 26-10-2026 (Fátima: «cada clase, cuando termina, tiene que ir a la siguiente clase con una lámina interactiva del motor de
     láminas que refleje: vamos a continuación con…»): al final de cada lección con animación, una escena «A continuación · <la
     siguiente lección>» con el motor de láminas que ya está en el curso (LAMINAS_MOTOR, la misma que «Mapa de la unidad»): el
     nombre de la clase que viene y sus primeros pasos. Solo títulos que ya existen; no se inventa texto. */
  function transiciones(D) {
    var LM = window.LAMINAS_MOTOR; if (!D || !D.modulos || D._transic || !LM || !LM.pintar) return D;
    var est = (LM.porFamilia && LM.porFamilia('mapa') || []).map(function (e) { return e.id; }), pals = (LM.paletas && LM.paletas() || []).filter(function (p) { return p.claro; });
    var pal = pals.filter(function (p) { return p.id === 'cuadricula'; })[0] || pals[0], todas = [];
    D.anim = D.anim || {};
    D.modulos.forEach(function (M) { M.lecciones.forEach(function (L) { todas.push({ M: M, L: L }); }); });
    var animada = function (L) { return (L.escenas || []).some(function (e) { return e.anim && D.anim[e.anim] && !D.anim[e.anim].lam; }); };
    todas.forEach(function (x, i) {
      var L = x.L, sig = todas[i + 1]; if (!sig || !animada(L) || !(L.escenas || []).length) return;
      var vistos = {}, pasos = (sig.L.escenas || []).filter(function (e) { return e.tipo !== 'pregunta' && e.t && !vistos[e.t] && (vistos[e.t] = 1); })
        .map(function (e) { var t = String(e.t).replace(/^(Clase|Visualización|Práctica) · /, ''); return t.length > 42 ? t.slice(0, 40) + '…' : t; }).slice(0, 4);
      var k = 'lam_sig_' + L.id;
      D.anim[k] = { lam: { titulo: 'A continuación', subtitulo: sig.M.t, estructura: est.length ? est[i % est.length] : 'radial', paleta: pal && pal.id,
        nodos: [{ t: sig.L.t, d: '', nivel: 0 }].concat(pasos.map(function (t) { return { t: t, d: '', nivel: 1 }; })) }, modo: 'dibujar' };
      L.escenas.push({ tipo: 'paso', id: L.escenas[L.escenas.length - 1].id, t: 'A continuación · ' + sig.L.t, texto: 'Vamos a pasar a continuación con la clase: ' + sig.L.t + '.', rot: [], anim: k });
    });
    D._transic = 1;
    return D;
  }
  var CA;
  function enganchar() {
    CA = window.EU_CURSO_ANIM;
    if (!CA || !CA.enriquecer || !window.EU_PELU_VIDEOS) return false;
    if (CA.enriquecer._receta) return true;
    var enr = CA.enriquecer;
    CA.enriquecer = function (D, res) {
      return Promise.resolve(enr.apply(this, arguments)).then(function (D2) {
        var X = D2 || D, cfg = res && res.C && res.C.cfg;
        /* 26-10-2026: la Galería web se pone antes (su función ya no repite: D._galPelu), así la receta quita de la galería las
           fotos que ya enseña y la lámina «A continuación» nombra la lección que de verdad viene después */
        var GW = window.EU_PELU_GALERIA;
        if (activo(cfg) && GW && GW.ponerCurso && /^(si|huecos)$/.test(String((cfg.acab || {}).galeria || ''))) { try { GW.ponerCurso(X); } catch (e) { console.warn('Receta · galería', e); } }
        if (activo(cfg)) X._practicas = ((cfg.acab || {}).practicas) !== 'no';
        if (activo(cfg)) X._var = ((res && res.pages) || []).filter(function (q) { return q.tipo === 'pe_clase' && q.parte === 1 && R[q.rec] && R[q.rec].var; }).map(function (q) { return q.rec; });   /* 1-12-2026: las variantes de cortes que lleva el libro, en su orden */   /* 16-11-2026: «Mis prácticas» en el curso */
        return activo(cfg) ? transiciones(curso(X)) : X;
      });
    };
    CA.enriquecer._receta = 1;
    return true;
  }
  if (!enganchar()) (function espera(n) { if (!enganchar() && n < 200) setTimeout(function () { espera(n + 1); }, 300); })(0);

  /* ─────────── libro: una hoja por paso ─────────── */
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var ALT_N = { cejas: 'bajo las cejas', ojo: 'bajo el ojo', nariz: 'bajo la nariz', labio: 'bajo el labio', barbilla: 'en la barbilla', rostro: 'donde termina el rostro', cuello: 'en el cuello' };
  var CORTE_ELEV = /capas|angulos|peinado|lateral|frente|emparejar|guia|queda/;
  var ICONO = { alerta: '⚠', importante: '📌', tip: '💡' };
  function chip(T, a, b) { return '<span style="display:inline-block;margin:0 1.2mm 1.2mm 0;padding:.5mm 2.2mm;border-radius:99px;background:' + T.soft + ';white-space:nowrap"><b style="color:' + T.acc + '">' + a + '</b> ' + b + '</span>'; }
  function caja(T, tit, html) { return '<div style="margin:4mm 0 0;padding:3mm 4mm;border-left:1.2mm solid ' + T.acc + ';background:' + T.soft + ';border-radius:0 2mm 2mm 0;font-size:.84em;line-height:1.45"><div style="font-weight:700;letter-spacing:.06em;text-transform:uppercase;font-size:.85em;color:' + T.acc + ';margin:0 0 1.5mm">' + tit + '</div>' + html + '</div>'; }
  /* ficha del corte: solo lo que dice su receta del motor (capas y su elevación, secciones, guía, línea, flequillo, acabado) */
  function fichaCorte(R0, T) {
    if (!R0) return '';
    var pila = (R0.capas && R0.capas.pila) || [];
    return caja(T, 'Ficha del corte',
      '<div style="margin:0 0 1mm"><b>Capas de abajo arriba:</b></div><div>' + pila.map(function (g, z) { return chip(T, 'Mechón ' + (z + 1), g + '°'); }).join('') + '</div>' +
      '<div><b>Secciones:</b> ' + (R0.oblicua ? 'oblicuas' : R0.liso ? 'horizontales (liso extremo)' : 'según su línea') + ' · <b>Lateral:</b> dividido de oreja a oreja</div>' +
      (R0.fleco === 'lado' ? '<div><b>Flequillo:</b> de lado, sacado en triángulo y cortado en triángulo, más abajo de los ojos</div>' : R0.fleco === 'pollina' ? '<div><b>Pollina:</b> recta, al ras de la ceja</div>' : '') +
      (R0.nivelar ? '<div><b>Delante:</b> se empareja con la línea de atrás (no se saca guía bajo la nariz)</div>' : R0.altura && R0.fleco !== 'lado' ? '<div><b>Guía del frente:</b> a 0°, ' + esc(ALT_N[R0.altura] || R0.altura) + '</div>' : '') +
      (R0.linea ? '<div><b>Línea de corte:</b> ' + (R0.linea === 'recta' ? 'recta (queda cuadrado)' : R0.linea === 'v' ? 'en V (queda en punta)' : R0.linea === 'u' ? 'en U' : R0.linea === 'a' ? 'en A (V invertida)' : R0.linea !== 'redondeada' && V_FORMA[R0.linea] ? minF(R0.linea) : 'redondeada')   /* 1-12-2026: también semirredonda, semi-U, semi-V y diagonales */ + '</div>' : '') +
      '<div><b>Acabado:</b> ' + (R0.desg ? 'desgrafilado' : 'recto') + '</div>');
  }
  /* ficha del tinte: la de su técnica en el Cerebro del Estudio */
  function fichaTinte(id, T) {
    var F = window.EU_CEREBRO && EU_CEREBRO.ficha && EU_CEREBRO.ficha(id); if (!F) return '';
    var fila = function (k, v) { return v && (v.length || v) ? '<div><b>' + k + ':</b> ' + esc([].concat(v).join(' · ')) + '</div>' : ''; };
    return caja(T, 'Ficha de la técnica', fila('Fórmula', F.formula) + fila('Proporción', F.proporciones) + fila('Cantidad', F.cantidades) + fila('Tiempo', F.tiempos) + fila('Herramientas', F.herramientas) + fila('Seguridad', F.seguridad));
  }
  function recomTinte(id, T, quita) {
    var F = window.EU_CEREBRO && EU_CEREBRO.ficha && EU_CEREBRO.ficha(id); if (!F || !(F.recomendaciones || []).length) return '';
    return caja(T, 'Recomendaciones', '<ul style="margin:0;padding-left:5mm">' + F.recomendaciones.filter(function (x) { return !(quita || /canas/i).test(x); }).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>');
  }
  var MANI = {};
  /* 27-11-2026 (Fátima: «cada cuadrícula con su animación, su imagen, su explicación… el paso a paso como una receta»): la misma
     escena del paso que enseña el curso, en pequeño (340 px, JPEG 0,7: unos 200 ppp a su tamaño impreso) para que el libro no pese; caja de alto fijo para medir */
  var MINI = {}, FOTO_MITAD = {};
  /* medidas recordadas (ver cabe en libro) */
  var MEDIDAS = {}, nMed = 0;
  function huellaM(s) { var h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return s.length + ':' + (h1 >>> 0) + ':' + (h2 >>> 0); }
  function sinU(k, v) { return k === 'u' && v && typeof v === 'object' ? v.id : v; }   /* la unidad, por su id */
  function claveP(x) { return x.rec + ':' + x.parte + ':' + x.de + '-' + x.a + ':' + (x.sh || 0) + ':' + (x.num || ''); }
  /* lo que cambia cómo se ve una hoja de clase: el papel, la letra, las letras ya cargadas y el dibujo de dos hojas de muestra
     (plantilla, colores, tamaños…). El título, la autoría o el número de páginas no cambian estas hojas: no obligan a medir de nuevo */
  function firmaLibro(res, pages) {
    var C = res.C, letras = 0; try { if (window.EU_ECOM && EU_ECOM.letrasDe) letras = EU_ECOM.letrasDe(C); else document.fonts.forEach(function (f) { if (f.status === 'loaded') letras++; }); } catch (e) { }   /* 3-12-2026: las letras del libro, no las de la portada */
    var base = [C.papel.w, C.papel.h, C.fs, C.T && C.T.id, C.mat, C.cfg && C.cfg.prod, letras].join('|'), p0 = null, k0 = null;
    pages.some(function (p) { var k = claveDe(p); if (k && R[k] && pasos(k).length > 1) { p0 = p; k0 = k; return true; } return false; });
    if (!k0) { var cfg = Object.assign({}, C.cfg); delete cfg.paginas; return huellaM(base + '|' + JSON.stringify(cfg)); }
    /* las muestras se dibujan con un título y una autoría fijos: salen en el pie en una sola línea recortada (no cambian el alto) */
    var Cm = Object.assign({}, C, { titulo: 'Muestra', cfg: Object.assign({}, C.cfg, { titulo: 'Muestra', autor: 'Muestra' }) });
    var m1 = { tipo: 'pe_clase', rec: k0, parte: 1, u: p0.u, n: p0.n, num: 1, fill2: { nada: 1 } }, m2 = { tipo: 'pe_clase', rec: k0, parte: 2, u: p0.u, n: p0.n, de: 0, a: 2, ult: false, hoja: 1, hojas: 2, num: 2, fill2: { nada: 1 } }, ctx = { pages: [m1, m2], C: Cm };
    var h = ''; try { h = ED.paginaHTML(m1, Cm, 'print', ctx) + ED.paginaHTML(m2, Cm, 'print', ctx); } catch (e) { var cfg2 = Object.assign({}, C.cfg); delete cfg2.paginas; h = JSON.stringify(cfg2); }
    return huellaM(base + '|' + h);
  }
  /* el mayor v de [lo, hi] con f(v) cierto (lo se da por bueno sin medir, como antes); f crece con v: más pasos, hoja más alta.
     Se prueba primero g (lo que cupo la vez anterior) y desde ahí se busca. */
  function mayor(lo, hi, g, f) {
    if (lo >= hi) return lo;
    if (g > lo && g <= hi) { if (f(g)) lo = g; else hi = g - 1; }
    for (var paso = 1; lo < hi;) { var t = Math.min(hi, lo + paso); if (f(t)) { lo = t; paso *= 2; } else { hi = t - 1; break; } }
    while (lo < hi) { var m = Math.ceil((lo + hi) / 2); if (f(m)) lo = m; else hi = m - 1; }
    return lo;
  }
  function mini(p, rec) { if (!p.e || !dibuja(p)) return ''; var k = rec + '|' + p.e.tipo + '|' + (p.e.t || ''); if (MINI[k] == null) { try { MINI[k] = window.EU_DIAGRAMA.foto(p.e, 340, 0.7) || ''; } catch (er) { MINI[k] = ''; } } return MINI[k]; }
  /* las escenas que ya enseña la hoja de la clase (sin «Cómo queda»: los tres primeros pasos con escena), para no repetirlas en la receta */
  /* 30-11-2026 (Fátima: «el maniquí limpio y el texto abajo»): sin sus rótulos, una escena que solo tenía texto sería una cabeza vacía; esas no van como imagen */
  function dibuja(p) { var A = p.e && p.e.anim; return !!(A && (A.tr || []).some(function (T) { return T.k !== 'e'; })); }
  function enHoja1(P) {
    if (P.some(function (p) { return p.etapa === 'queda' && p.e; })) return {};
    var m = {}; P.filter(function (p) { return p.etapa === 'vis' && !p.q && p.e && dibuja(p); }).slice(0, 3).forEach(function (p) { m[KEY_PASO(p)] = 1; }); return m;
  }
  function maniquí(p, rec) { if (!p.e) return ''; var k = rec + '|' + p.e.tipo + '|' + (p.e.t || ''); if (MANI[k] == null) { try { MANI[k] = window.EU_DIAGRAMA.foto(p.e, 760, 0.82) || ''; } catch (er) { MANI[k] = ''; } } return MANI[k]; }

  var ED = window.EU_EDITORIAL;
  if (ED && ED.registrar) {
    ED.registrar({
      paginas: {
        pe_receta: function (pg, C) {
          var H = ED.H, T = C.T || {}, r = R[pg.rec], P = pasos(pg.rec);
          if (!r || !P.length) return '';
          T = { acc: T.acc || '#B08D57', soft: T.soft || '#EEF0F3' };
          var alto = ((C.papel && C.papel.h) || 297) >= 250, kick = function (et, txt) { return '<div style="font-size:.74em;letter-spacing:.14em;text-transform:uppercase;font-weight:700;color:' + T.acc + ';margin:0 0 1.5mm">' + esc(r.n) + ' · ' + ETAPAS[et] + (txt ? ' · ' + txt : '') + '</div>'; };
          /* práctica: todas las preguntas en una hoja, con las respuestas al pie */
          if (pg.practica) {
            var qs = P.filter(function (p) { return p.q; });
            return H.cabecera(C, pg) + kick('practica') + H.h1(C, 'Practica lo que has visto') +
              '<ol style="margin:0;padding-left:6mm;font-size:.98em;line-height:1.5">' + qs.map(function (p) { return '<li style="margin:0 0 3.5mm"><b>' + esc(p.q.e) + '</b><div style="margin-top:1mm">' + p.q.o.map(function (o, i) { return '<span style="display:inline-block;margin:0 4mm 1mm 0">' + String.fromCharCode(97 + i) + ') ' + esc(o) + '</span>'; }).join('') + '</div></li>'; }).join('') + '</ol>' +
              caja(T, 'Respuestas', qs.map(function (p, i) { return '<div>' + (i + 1) + '. ' + String.fromCharCode(97 + p.q.c) + ') ' + esc(p.q.o[p.q.c]) + (p.q.x ? ' · ' + esc(p.q.x) : '') + '</div>'; }).join('')) + H.folio(C, pg);
          }
          var p = P[pg.paso]; if (!p) return '';
          var extra = '';
          if (r.k === 'corte') { if (p.ficha || CORTE_ELEV.test(p.tipo)) extra = fichaCorte(P.E && P.E.R, T); }
          else if (r.cer && p.ficha) extra = fichaTinte(r.cer, T);
          else if (r.cer && p.recom) extra = recomTinte(r.cer, T, r.quitaRec);
          if (p.tools && p.tools.length) extra += caja(T, 'Lo que necesitas', p.tools.map(function (x) { return chip(T, '', esc(x)); }).join(''));
          /* la foto arriba y el maniquí debajo, cada uno a todo lo ancho que quepa (como un libro de recetas);
             se achican si la hoja lleva ficha o el texto es largo */
          var menos = (extra ? 16 : 0) + ((p.texto || '').length > 300 ? 10 : 0);
          var hF = alto ? 84 - menos : 50, hM = alto ? 98 - menos : 56, mani = maniquí(p, pg.rec);
          var fig1 = function (src, alt, h, rec) {
            var img = rec ? '<div style="height:' + h + 'mm;overflow:hidden"><img src="' + src + '" alt="' + esc(alt) + '" style="display:block;height:' + (h / (1 - rec)).toFixed(1) + 'mm;width:auto;max-width:none;margin-top:-' + (h * rec / (1 - rec)).toFixed(1) + 'mm"></div>'
              : '<img src="' + src + '" alt="' + esc(alt) + '" style="display:block;max-width:100%;width:auto;height:' + h + 'mm;object-fit:contain">';
            return '<figure style="margin:0 0 3mm;display:flex;justify-content:center;background:' + T.soft + ';border-radius:2mm;overflow:hidden">' + img + '</figure>';
          };
          var solo = p.puntos ? 84 : hF + hM, f = p.foto ? fig1(p.foto.src, p.foto.t, mani ? hF : solo, p.foto.rec) : '', m = mani ? fig1(mani, 'Maniquí · ' + p.t, p.foto ? hM : solo) : '';
          var cuerpo = p.puntos
            ? '<ul style="margin:0;padding-left:5mm;font-size:.96em;line-height:1.5">' + p.puntos.map(function (b) { var ic = ICONO[b[0]]; return '<li style="margin:0 0 1.2mm' + (ic ? ';list-style:none;margin-left:-5mm' : '') + '">' + (ic ? '<b>' + ic + '</b> ' : '') + (ic ? '<b>' + esc(b[1]) + '</b>' : esc(b[1])) + '</li>'; }).join('') + '</ul>'
            : '<div style="font-size:1.04em;line-height:1.6">' + esc(p.texto) + '</div>';
          var nEt = P.filter(function (x) { return x.etapa === p.etapa && !x.q; }), iEt = nEt.indexOf(p);
          return H.cabecera(C, pg) + kick(p.etapa, nEt.length > 1 ? 'paso ' + (iEt + 1) + ' de ' + nEt.length : '') +
            H.h1(C, esc(p.t)) + '<div style="margin:0 0 1.5mm">' + f + m + '</div>' + cuerpo + extra + H.folio(C, pg);
        }
      },
      voz: { pe_receta: function (pg) { var P = pasos(pg.rec); if (pg.practica) return P.filter(function (p) { return p.q; }).map(function (p) { return p.q.e; }).join(' '); var p = P[pg.paso]; return p ? p.t + '. ' + p.texto : ''; } }
    });
  }

  /* hojas de una técnica en su orden (la práctica en una sola hoja), para enseñárselas a Fátima antes de colocarlas en el libro */
  function hojas(k, base) {
    var out = [], prac = false;
    pasos(k).forEach(function (p, i) {
      if (p.q) { if (!prac) { prac = true; out.push({ tipo: 'pe_receta', rec: k, practica: 1, u: base && base.u, fill2: { nada: 1 } }); } return; }
      out.push({ tipo: 'pe_receta', rec: k, paso: i, u: base && base.u, fill2: { nada: 1 } });
    });
    return out;
  }

  /* ─────────── libro = curso (26-10-2026, Fátima: «ambos deben estar igual: su vídeo de animación, su lección como una receta
     explicando y una imagen distinta por clase») ───────────
     Cada clase del curso va en el libro en DOS hojas `pe_clase`, en el sitio de su hoja de antes (la guía 3D del corte, o la técnica y
     su animación):
       hoja 1 · la clase: su foto (una, distinta en cada clase y la misma que en el curso), lo que se explica en la clase, su ficha, cómo
                queda (el maniquí) y, en el libro interactivo, «▶ Ver la clase»: la misma animación con voz del curso, escena a escena;
       hoja 2 · la receta paso a paso (cada paso con su explicación, en el orden del curso), la práctica con sus respuestas y
                «A continuación» con la clase que sigue.
     Los textos son los de la lección del curso (sus fichas y sus clases); no se añade contenido. `cfg.acab.receta='no'` lo apaga. */
  var LIBROS = /^(libro|libro_pro|ebook|cuaderno|unidad|trabajo)$/;
  function claveDe(pg) {
    var ks = Object.keys(R);
    if (pg.tipo === 'pe_guia3d' && pg.corte) return ks.filter(function (k) { return R[k].k === 'corte' && R[k].lec === '__' + pg.corte; })[0] || null;
    if (pg.tipo === 'pe_tecnica' && pg.tec) return ks.filter(function (k) { return R[k].k === 'tec' && R[k].id === 'cb_' + pg.tec; })[0] || null;
    return null;
  }
  /* 16-11-2026 (Fátima: «el sistema debe registrar cada test sin repeticiones»): una pregunta que ya salió en el libro (o en el curso)
     no se vuelve a imprimir; en un corte se cambia por la siguiente pregunta propia de ese corte, sacada de su receta en Guías 3D
     (EU_PELU_ORDEN.preguntasCorte). Si no queda ninguna propia, la hoja lleva una pregunta menos: nunca repetida ni inventada. */
  function nq(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function reponer(Q, Rc, visto) {
    var PO = window.EU_PELU_ORDEN, extra = null, out = [];
    (Q || []).forEach(function (q) {
      if (!q || !q.e) return;
      if (!visto[nq(q.e)]) { visto[nq(q.e)] = 1; out.push(q); return; }
      if (extra === null) { extra = []; try { extra = Rc && PO && PO.preguntasCorte ? PO.preguntasCorte(Rc) || [] : []; } catch (e) { extra = []; } }
      for (var i = 0; i < extra.length; i++) { if (!visto[nq(extra[i].e)]) { visto[nq(extra[i].e)] = 1; out.push(extra[i]); return; } }
    });
    return out;
  }
  /* en el orden de las hojas: la práctica de cada clase (última hoja de su receta) y el «Compruébalo» de cada diagrama */
  function sinRepetir(pages) {
    var visto = {}, DGL = window.EU_PELU_LIBRO_DG;
    pages.forEach(function (p) {
      if (p.tipo === 'pe_diagrama' && DGL && DGL.datos) {
        var d = null; try { d = DGL.datos(p.dg || {}); } catch (e) { d = null; }
        if (d && d.E) p.qs = reponer(d.E.preguntas, d.R, visto);
      } else if (p.tipo === 'pe_clase' && (p.parte === 2 || p.junta) && (p.junta || p).ult !== false && R[p.rec]) {
        var P = pasos(p.rec); if (!P.length) return;
        (p.junta || p).qs = reponer(P.filter(function (x) { return x.q; }).map(function (x) { return x.q; }), R[p.rec].k === 'corte' && P.E ? P.E.R : null, visto);
      }
    });
  }
  /* ─────────── 1-12-2026 (Fátima: «los cortes se renderizan con el laboratorio y la creación de corte, para que cada escena y cada
     imagen sea de cada corte»; «corte redondo con capa, semirredondo, en V, semi-V, con pollina… cada uno su clase, numerado, sin
     repetir»; «cada cosa en su lugar»; «el libro se arma según las hojas que coloque»): VARIANTES de los cortes. Cada variante es un
     corte de «Crear mi corte» (EU_DIAGRAMA.libre) con las formas de atrás y los flequillos que ya tiene el motor y, con elevación, las
     numeraciones del Laboratorio (EU_LAB_CORTES.generar, en rampa, guía móvil). Cada una es una clase completa (como las del catálogo:
     receta, Cómo queda y cierre), en el libro y en el curso. Sin repetir: una huella con la numeración, la forma, el flequillo, la guía
     y el cabello; ninguna igual a un corte del catálogo ni a otra variante. Cada nivel la suya: Principiante (todo a 0°, en horizontal,
     a la línea de la guía) en «Cortes básicos»; Intermedio (con elevación) en «En V y en U», «En capas» y «Flequillos»; Avanzado y
     Profesional también liso extremo, desgrafilado, coronilla, guía mixta y emparejado hacia atrás en «Laboratorio». Cuántas: 1 por cada 10 hojas
     pedidas, hasta las que tenga el nivel (Fátima: «a medida que agregue más hojas, tiene que variar»); cada una es una clase completa y
     primero ocupan hojas de relleno de su unidad (actividades, apuntes, láminas, hojas visuales, «En el salón» de más y diagramas de variantes
     de técnica) y, si no queda, el libro crece; todos los cortes del catálogo siguen entrando.
     cfg.acab.variantes = 'no' las apaga. ─────────── */
  var V_FORMA = { recta: 'Recto (cuadrado)', redondeada: 'Redondeado', semirredondo: 'Semirredondo', u: 'En U', semi_u: 'En semi-U', v: 'En V', semi_v: 'En semi-V',
    a: 'En A (V invertida)', diag_delante: 'Diagonal hacia delante', diag_atras: 'Diagonal hacia atrás' };
  var V_POLL = { '': 'recta', v: 'en V', semi_v: 'en semi-V', u: 'en U', semi_u: 'en semi-U', redondeada: 'redondeada', semirredondo: 'semirredonda' };
  function minF(f) { var t = V_FORMA[f] || ''; return t.charAt(0).toLowerCase() + t.slice(1); }   /* «en V», «recto (cuadrado)» */
  var V_FORMAS = ['semirredondo', 'semi_u', 'semi_v', 'a', 'diag_delante', 'diag_atras', 'recta', 'redondeada', 'u', 'v'];
  function nivelLibro(cfg) { var v = String(((cfg && cfg.op) || {}).nivel || ''); if (/^[123]$/.test(v)) return +v; return { pri: 1, sec: 2, bach: 3 }[cfg && cfg.nivel] || 3; }
  function firmaV(R0) {
    var DG = window.EU_DIAGRAMA, fl = R0.fleco || '', fa = R0.flecoAltura || (fl === 'pollina' ? 'cejas' : fl === 'lado' ? 'ojo' : R0.flecoForma ? 'nariz' : '');
    var pl = [R0.capas.pila || [], (R0.frente || {}).pila || [], (R0.lateral || {}).pila || []], cero = pl.every(function (a) { return a.every(function (g) { return !+g; }); });
    /* todo a 0°: el número de capas y las guías no cambian el corte (cada mechón a la línea de la guía) */
    return [cero ? '0' : pl[0].join(','), cero ? '0' : pl[1].join(','), cero ? '0' : pl[2].join(','), cero ? '' : (R0.guias || []).join(''),
      DG && DG.lineaDe ? DG.lineaDe(R0) : R0.linea || '', R0.liso ? 1 : 0, /^(liso_extremo|rizado|afro)/.test(R0.cab || '') ? R0.cab : '', fl, R0.flecoForma || '', R0.flecoLinea || '', fa, R0.desg ? 1 : 0,
      R0.coronilla ? 1 : 0, R0.emparejar || 'delante', R0.largo || ''].join('|');
  }
  var FIRMAS_CAT = null;
  function firmasCatalogo() {
    if (FIRMAS_CAT) return FIRMAS_CAT;
    var DG = window.EU_DIAGRAMA, CO = window.EU_CORTES, f = {}; if (!DG || !CO || !CO.lista) return f;
    CO.lista().forEach(function (c) { try { var R0 = DG.receta(c.id); if (R0) f[firmaV(R0)] = c.n; } catch (e) { /* sin receta */ } });
    return (FIRMAS_CAT = f);
  }
  var PILAS = null;
  function pilasLab() {
    if (PILAS) return PILAS;
    var LB = window.EU_LAB_CORTES, out = [], vis = {};
    try { if (LB && LB.generar) LB.generar({ cantidad: 60, capasMin: 7, capasMax: 7, gMin: 0, gMax: 180, paso: 15, orden: 'rampa', guia: 'movil', semilla: 7 }).cortes.forEach(function (c) {
      var k = c.capas.join(','); if (vis[k] || !c.capas.some(function (g) { return g > 0; })) return; vis[k] = 1; out.push(c.capas.slice()); }); } catch (e) { out = []; }
    return out.length ? (PILAS = out) : out;
  }
  function nomPila(p) { return p.join('·') + '°'; }
  function nomFleco(o) {
    var AL = (window.EU_DIAGRAMA && EU_DIAGRAMA.ALTURAS) || {}, al = o.flecoAltura && AL[o.flecoAltura] ? ' ' + AL[o.flecoAltura].n : '';
    return o.fleco === 'pollina' ? ' · pollina ' + V_POLL[o.flecoLinea || ''] + al : o.fleco === 'lado' ? ' · flequillo de lado' + al : o.fleco === 'cortina' ? ' · flequillo cortina' + al : '';
  }
  /* candidatos de una unidad, en el orden en que entran (los más distintos primero) */
  function candidatos(uid, niv) {
    var L = [], Z = [0, 0, 0, 0, 0, 0, 0], P = pilasLab(), ip = { pe_u_c_capas: 12, pe_u_c_flequillos: 30, pe_u_c_lab: 48 }[uid] || 0,   /* cada unidad empieza en otra numeración del Laboratorio */ pila = function () { var p = P[ip % Math.max(1, P.length)]; ip++; return p; };
    var flecos = [{ fleco: 'pollina', flecoAltura: 'cejas' }, { fleco: 'lado', flecoAltura: 'ojo' }, { fleco: 'cortina', flecoAltura: 'nariz' }];
    var add = function (o, nv, txt) { if (nv <= niv && o.capas && o.capas.length) L.push({ o: o, nv: nv, d: txt }); };
    if (uid === 'pe_u_c_basicos') {
      var T0 = 'Sin elevación: todo a 0°, en secciones horizontales; la guía de la nuca se corta y cada mechón se lleva a esa misma línea. Delante se empareja con la línea de atrás.';
      V_FORMAS.forEach(function (f) { add({ n: V_FORMA[f] + ' sin elevación', capas: Z, linea: f }, 1, T0 + ' Línea de atrás: ' + minF(f) + '.'); });
      flecos.forEach(function (x) { V_FORMAS.forEach(function (f) { var o = Object.assign({ capas: Z, linea: f }, x); o.n = V_FORMA[f] + ' sin elevación' + nomFleco(o); add(o, 1, T0 + ' Línea de atrás: ' + minF(f) + '.' + nomFleco(o).replace(' · ', ' Con ') + '.'); }); });
      ['v', 'semi_v', 'u', 'semi_u', 'redondeada', 'semirredondo'].forEach(function (pl, i) { ['cejas', 'ojo'].forEach(function (al, j) {
        var f = V_FORMAS[(i * 2 + j) % V_FORMAS.length], o = { capas: Z, linea: f, fleco: 'pollina', flecoLinea: pl, flecoAltura: al }; o.n = V_FORMA[f] + ' sin elevación' + nomFleco(o);
        add(o, 1, T0 + ' Línea de atrás: ' + minF(f) + '.' + nomFleco(o).replace(' · ', ' Con ') + '.'); }); });
      return L;
    }
    var TE = 'Con elevación: secciones verticales (en cabello liso extremo, horizontales); cada capa, de la nuca hacia arriba, a su elevación con guía móvil.';
    if (uid === 'pe_u_c_vu') ['v', 'semi_v', 'u', 'semi_u'].concat(['v', 'semi_v', 'u', 'semi_u']).concat(['v', 'semi_v', 'u', 'semi_u']).forEach(function (f) { var p = pila(); add({ n: V_FORMA[f] + ' con capas ' + nomPila(p), capas: p, linea: f }, 2, TE + ' Línea de atrás: ' + minF(f) + '.'); });
    if (uid === 'pe_u_c_capas') for (var i = 0; i < 18; i++) { var f = ['recta', 'redondeada', 'semirredondo', 'a', 'diag_delante', 'diag_atras'][i % 6], p = pila(); add({ n: V_FORMA[f] + ' con capas ' + nomPila(p), capas: p, linea: f }, 2, TE + ' Línea de atrás: ' + minF(f) + '.'); }
    if (uid === 'pe_u_c_flequillos') for (var j = 0; j < 18; j++) { var f2 = V_FORMAS[j % V_FORMAS.length], p2 = pila(), o2 = Object.assign({ capas: p2, linea: f2 }, flecos[j % 3]); o2.n = V_FORMA[f2] + ' con capas ' + nomPila(p2) + nomFleco(o2); add(o2, 2, TE + ' Línea de atrás: ' + minF(f2) + '.' + nomFleco(o2).replace(' · ', ' Con ') + '.'); }
    if (uid === 'pe_u_c_lab') for (var k = 0; k < 25; k++) {
      var f3 = V_FORMAS[k % V_FORMAS.length], p3 = pila(), t = k % 5, o3 = { capas: p3, linea: f3 }, nm = V_FORMA[f3] + ' con capas ' + nomPila(p3), d3 = TE, nv3 = 3;
      if (t === 0) { o3.part = 'horizontal'; nm += ' · liso extremo (horizontal)'; d3 = 'Cabello liso extremo: secciones horizontales; cada capa a su elevación con guía móvil.'; nv3 = 2; }
      else if (t === 1) { o3.acabado = 'desgrafilado'; nm += ' · desgrafilado'; d3 = TE + ' Acabado desgrafilado.'; }
      else if (t === 2) { o3.coronilla = true; nm += ' · coronilla △'; d3 = TE + ' Coronilla en triángulo, con secciones oblicuas.'; }
      else if (t === 3) { o3.guias = p3.map(function (g, x) { return x % 2 ? 'f' : 'm'; }); nm += ' · guía mixta'; d3 = 'Con elevación, en secciones verticales; las capas alternan guía móvil y guía fija.'; }
      else { o3.emparejar = 'atras'; nm += ' · emparejado hacia atrás'; d3 = TE + ' Al emparejar, el de delante se lleva hacia atrás.'; }
      o3.n = nm; add(o3, nv3, d3 + ' Línea de atrás: ' + minF(f3) + '.');
    }
    return L;
  }
  /* la clave de una variante sale de su huella: la misma variante es la misma clave en todos los libros (y su caché) */
  function claveV(s) { var h1 = 0x811c9dc5; for (var i = 0; i < s.length; i++) h1 = Math.imul(h1 ^ s.charCodeAt(i), 16777619); return 'var_' + (h1 >>> 0).toString(36); }
  function libro(res) {
    var cfg = res && res.C && res.C.cfg;
    if (!res || !res.pages || !cfg || cfg.materia !== 'pelu' || !LIBROS.test(String(cfg.prod || 'libro'))) return res;
    if (!activo(cfg)) { sinRepetir(res.pages); return res; }
    cortesAuto();
    var pages = res.pages, out = [], hecho = {}, n0 = {}, quitadas = {};
    pages.forEach(function (p) { if (p.num != null) n0[p.num] = 1; });
    var nueva = function (k, parte, p) { return { tipo: 'pe_clase', rec: k, parte: parte, u: p.u, n: p.n, fill2: { nada: 1 } }; };
    /* 27-11-2026 (Fátima: «diseñar las hojas para que el mismo escáner arme cada cuadrícula»; «sin limitaciones»): cada hoja se llena
       midiéndola con el medidor del sistema (EU_ECOM.medidor): la receta lleva en cada hoja los pasos que caben, la clase ajusta sus
       imágenes para caber, el solucionario se junta y las hojas que se salen se ajustan (EU_RELLENO.ajustar). Sin medidor, como antes. */
    var Md = null; try { if (window.EU_ECOM && EU_ECOM.medidor && document.body && res.C && res.C.papel) Md = EU_ECOM.medidor(res.C); } catch (e0) { Md = null; }
    var prov = [];   /* hojas de receta ya puestas, en orden: al medir, «igual que en la pág.» sale como saldrá en el libro */
    /* 1-12-2026 (Fátima: «el Editorial se queda congelado»): cada medida se recuerda en la sesión (MEDIDAS), así al rearmar el mismo
       libro (cada cambio del panel, la vuelta a armar cuando el maniquí está listo) no se vuelve a medir hoja por hoja: el resultado es el
       mismo porque la clave lleva todo lo que cambia la hoja (la hoja, su número, las hojas de receta de antes, la configuración, las letras) */
    var firmaL = Md ? firmaLibro(res, pages) : '';
    function cabe(q) {
      if (!Md) return true; var keep = q.num, fuera = prov.indexOf(q) < 0; if (q.parte !== 2 || fuera) q.num = prov.length + 1;
      var kq = huellaM(firmaL + '|' + JSON.stringify(q, sinU) + '|' + q.num + '|' + (fuera ? 'f' : 'd') + '|' + prov.map(claveP).join(';')), r = MEDIDAS[kq];
      if (r == null) { var h = Md.hueco(q, { pages: fuera ? prov.concat([q]) : prov, C: res.C }); r = !h || h.libre >= 0; if (++nMed > 60000) { MEDIDAS = {}; nMed = 0; } MEDIDAS[kq] = r; }
      q.num = keep; return r;
    }
    var tras = { tinte_procesado: 'color_global', tinte_canas: 'tinte_procesado' };
    var guia = {};   /* pasos que cupieron en la última hoja de cada receta */
    function poner(k, p) {
      if (hecho[k] || !pasos(k).length) return false;
      hecho[k] = 1; out.push(nueva(k, 1, p));
      /* la receta paso a paso: hasta 12 pasos por hoja (las recetas largas, como el pixie o el balayage, siguen en otra hoja) */
      var Pk = pasos(k), nv = Pk.filter(function (x) { return x.etapa === 'clase' && !x.q; }).length - 1 + Pk.filter(function (x) { return x.etapa === 'vis' && !x.q; }).length, LIM = 12, nh = Math.max(1, Math.ceil(nv / LIM));
      if (!Md) for (var h = 0; h < nh; h++) { var q = nueva(k, 2, p); q.de = h * LIM; q.a = (h + 1) * LIM; q.ult = h === nh - 1; q.hoja = h + 1; q.hojas = nh; out.push(q); }
      else {
        var empaca = function (sh) { return empacar(k, p, nv, sh, 0); };
        /* si la última hoja se queda con uno o dos pasos, las imágenes de esa receta se achican un poco para que quepa en una hoja menos */
        var hs = empaca(0), hsN;
        for (var shr = 0.15; hs.length > 1 && (hs[hs.length - 1].a - hs[hs.length - 1].de) <= 2 && shr <= 0.46; shr += 0.15) { hsN = empaca(Math.round(shr * 100) / 100); if (hsN.length < hs.length) { hs = hsN; break; } }
        hs.forEach(function (x, i) { x.hoja = i + 1; x.hojas = hs.length; prov.push(x); x.num = prov.length; out.push(x); });
        if (!hs[0].sh) hs.forEach(function (x) { delete x.sh; });
      }
      /* las clases que van detrás de esta (tinte procesado y canas, como en el curso) */
      Object.keys(tras).forEach(function (k2) { if (tras[k2] === k && !hayPropia(k2)) poner(k2, p); });
      return true;
    }
    /* reparte los pasos de una receta, desde el paso «start», en hojas llenas (cada hoja con los pasos que caben) */
    function empacar(k, p, nv, sh, start) {
          var de = start || 0, hs = [], base = prov.length;
          do {
            var q2 = nueva(k, 2, p); q2.de = de; q2.a = Math.min(nv, de + 1); q2.ult = q2.a >= nv; q2.sig = 'La clase siguiente'; q2.sh = sh;
            /* cuántos pasos caben: se empieza por los que cupieron en la hoja anterior de esta receta y se busca desde ahí (mismo resultado
               que probar de uno en uno, con muchas menos medidas) */
            q2.a = mayor(q2.a, nv, guia[k] ? de + guia[k] : 0, function (v) { q2.a = v; q2.ult = v >= nv; return cabe(q2); }); q2.ult = q2.a >= nv; guia[k] = q2.a - de;
            if (q2.ult && q2.a - de > 1 && !cabe(q2)) { q2.a--; q2.ult = false; }   /* la práctica no cabe: el último paso va con ella a la hoja siguiente */
            delete q2.sig; hs.push(q2); prov.push(q2); q2.num = prov.length; de = q2.a;
          } while (de < nv);
          prov.length = base; hs.forEach(function (x) { delete x.num; });
          return hs;
    }
    function nvDe(k) { var Pk = pasos(k); return Pk.filter(function (x) { return x.etapa === 'clase' && !x.q; }).length - 1 + Pk.filter(function (x) { return x.etapa === 'vis' && !x.q; }).length; }
    function hayPropia(k2) { return pages.some(function (q) { return claveDe(q) === k2; }); }
    var modIni = {};   /* recetas sin hoja propia que abren su módulo (corte cuadrado en capas, flequillo de lado) */
    Object.keys(R).forEach(function (k) { if (R[k].modulo) modIni[R[k].modulo] = (modIni[R[k].modulo] || []).concat(k); });
    pages.forEach(function (p) {
      var k = claveDe(p);
      if (p.tipo === 'pe_tecnica' && p.partes === 2 && p.parte === 2 && k && hecho[k]) { quitadas[p.num] = 1; return; }
      if (p.tipo === 'pe_animada' && !p.anexo && p.tec) { var kt = Object.keys(R).filter(function (x) { return R[x].k === 'tec' && R[x].id === p.tec; })[0]; if (kt && hecho[kt]) { quitadas[p.num] = 1; return; } }
      if (k) {
        var uid = p.u && p.u.id; (modIni[uid] || []).forEach(function (k2) { poner(k2, p); }); modIni[uid] = [];
        if (poner(k, p)) { quitadas[p.num] = 1; return; }
      }
      out.push(p);
    });
    /* 1-12-2026 (Fátima: «las animaciones de Guías 3D, las pollinas, todo lo que hicimos no se ve en los libros»; «un corte = una clase,
       sin límite de hojas»): cada corte de la Biblioteca de Guías 3D de una unidad de cortes que lleva el libro tiene su clase. Los que
       no tenían hoja propia (pe_guia3d: la unidad no tenía hueco) se quedaban fuera; ahora entran detrás de la última clase de su unidad,
       en el orden del catálogo, con su receta (y su cierre). Las unidades, los niveles y los demás cortes no cambian. */
    try {
      var CO = window.EU_CORTES;
      if (CO && CO.lista) (res.unidades || []).forEach(function (u) {
        if (!u || !/^pe_u_c_/.test(u.id || '')) return;
        var lst = CO.lista(u.id.slice(7)) || [], pos = -1, ref = null;
        out.forEach(function (q, i) { if (q.u && q.u.id === u.id) { if (!ref) ref = q; if (q.tipo === 'pe_clase') pos = i; } });
        if (!ref) return;
        if (pos < 0) out.forEach(function (q, i) { if (pos < 0 && q.u && q.u.id === u.id && q.tipo === 'tutor') pos = i - 1; });
        if (pos < 0) return;
        lst.forEach(function (c) {
          var k = Object.keys(R).filter(function (x) { return R[x].k === 'corte' && R[x].lec === '__' + c.id; })[0];
          if (!k || hecho[k] || !pasos(k).length) return;
          var out0 = out; out = []; poner(k, ref); var nuevas = out; out = out0;
          if (nuevas.length) { out.splice.apply(out, [pos + 1, 0].concat(nuevas)); pos += nuevas.length; }
        });
      });
    } catch (eF) { console.warn('pelu receta · cortes sin hoja', eF); }
    /* 1-12-2026: las VARIANTES (ver candidatos): detrás de las clases del catálogo de su unidad, ocupando hojas de relleno de esa
       misma unidad; cada variante entra solo si caben todas sus hojas (clase, receta y cierre) */
    var varLib = [];
    try {
      var DGv = window.EU_DIAGRAMA, CO2 = window.EU_CORTES, nivL = nivelLibro(cfg), cierreOn = !!window.EU_PELU_CIERRE && ((cfg.acab || {}).cierre) !== 'no';
      var REL = { apuntes: 1, esc_lamina: 2, actividad: 3, vis: 4, pe_salon: 5, pe_diagrama: 6 };
      if (((cfg.acab || {}).variantes) !== 'no' && DGv && DGv.libre && DGv.construirYa) {
        var fCat = firmasCatalogo(), fVis = {}, fuera = [];
        /* 1-12-2026 (Fátima: «a medida que agregue más hojas, tiene que variar; según las hojas y el nivel, sin tabla fija»):
           cuántas variantes entran sale de las hojas pedidas, 1 por cada 10 (100 → 10, 300 → 30, 1000 → 100), hasta las que tenga
           el nivel; se reparten entre las unidades de corte del libro en proporción a las que tiene cada una */
        var pedidas = +cfg.paginas || +cfg.pags || 0, totalV = Math.max(0, Math.floor(pedidas / 10)), cupo = {}, nCand = {}, sumC = 0;
        (res.unidades || []).forEach(function (u) { if (u && /^pe_u_c_/.test(u.id || '') && !nCand[u.id]) { nCand[u.id] = candidatos(u.id, nivL).length; sumC += nCand[u.id]; } });
        Object.keys(nCand).forEach(function (id) { cupo[id] = sumC ? Math.min(nCand[id], Math.round(totalV * nCand[id] / sumC)) : 0; });
        (res.unidades || []).forEach(function (u) {
          if (!u || !/^pe_u_c_/.test(u.id || '')) return;
          var pos = -1, ref = null, rel = [], visto1 = {};
          out.forEach(function (q, i) {
            if (!q.u || q.u.id !== u.id) return; if (!ref) ref = q; if (q.tipo === 'pe_clase') pos = i;
            var t = q.tipo, pr = REL[t]; if (!pr) return;
            if ((t === 'actividad' || t === 'pe_salon') && !visto1[t]) { visto1[t] = 1; return; }   /* la primera actividad y el primer «En el salón» se quedan */
            if (t === 'pe_diagrama' && !(q.dg && q.dg.k === 'var')) return;   /* solo los diagramas de variantes de técnica */
            rel.push(q);
          });
          if (!ref || pos < 0) return;
          rel.sort(function (a, b) { return REL[a.tipo] - REL[b.tipo]; });
          var cand = candidatos(u.id, nivL); if (!cand.length) return;
          var catLecs = ((CO2 && CO2.lista && CO2.lista(u.id.slice(7))) || []).map(function (c) { return '__' + c.id; }).reverse(), prevLec = null, libres = rel.length;
          var dentro = 0;
          for (var ci = 0; ci < cand.length && dentro < (cupo[u.id] || 0); ci++) {
            var o = Object.assign({}, cand[ci].o), R0 = null; try { R0 = DGv.libre(o); } catch (eL) { R0 = null; } if (!R0) continue;
            var fv = firmaV(R0); if (fCat[fv] || fVis[fv]) continue;
            var k = claveV(fv);
            if (!R[k]) R[k] = { k: 'corte', var: 1, n: o.n, lec: '__' + k, receta: (function (oo) { return function (DG) { return DG.libre(oo); }; })(o), d: cand[ci].d, fotos: {}, nv: cand[ci].nv };
            if (hecho[k] || !pasos(k).length) continue;
            var pv = prov.length, out0 = out; out = []; poner(k, ref); var nuevas = out; out = out0;
            var coste = nuevas.length + (cierreOn ? 1 : 0);
            if (!nuevas.length) { delete hecho[k]; prov.length = pv; continue; }
            fVis[fv] = 1; out.splice.apply(out, [pos + 1, 0].concat(nuevas)); pos += nuevas.length; libres -= coste;
            for (var x = 0; x < coste && rel.length; x++) { var q0 = rel.shift(); fuera.push(q0); if (q0.num != null) quitadas[q0.num] = 1; }   /* primero ocupan el relleno de su unidad; si no queda, el libro crece */
            R[k].varMod = u.id; R[k].tras = (prevLec ? [prevLec] : []).concat(catLecs); prevLec = R[k].lec; varLib.push(k); dentro++;
          }
        });
        if (fuera.length) out = out.filter(function (q) { return fuera.indexOf(q) < 0; });
      }
    } catch (eV) { console.warn('pelu receta · variantes', eV); }
    res._variantes = varLib;
    prov.forEach(function (q) { delete q.num; });
    if (!Object.keys(hecho).length) { if (Md) Md.fin(); sinRepetir(res.pages); return res; }
    /* una foto distinta por clase, en el orden del libro, la misma que la lección del curso cuando no se repite */
    var usadas = {}, sig = null;
    /* 1-12-2026 (Fátima: «numeración corrida»): cada clase de corte del libro lleva su número en el orden del libro, «Corte n · nombre» */
    var nCorte = 0; out.forEach(function (q) { if (q.tipo === 'pe_clase' && q.parte === 1 && R[q.rec] && R[q.rec].k === 'corte') q.nc = ++nCorte; });
    for (var i = out.length - 1; i >= 0; i--) { if (out[i].tipo === 'pe_clase') { out[i].sig = sig; if (out[i].parte === 1) sig = (out[i].nc ? 'Corte ' + out[i].nc + ' · ' : '') + R[out[i].rec].n; } }
    out.forEach(function (p) {
      if (p.tipo !== 'pe_clase' || p.parte !== 1) return;
      var f = fotoDe(pasos(p.rec), usadas);
      if (f) { usadas[f.id] = 1; p.foto = f.id; }
    });
    /* una receta de una sola hoja va en la hoja de su clase si cabe (con las imágenes hasta un 30 % más pequeñas) */
    if (Md) for (var ji = 0; ji < out.length - 1; ji++) {
      var c1 = out[ji], r2 = out[ji + 1];
      if (c1.tipo !== 'pe_clase' || c1.parte !== 1 || r2.tipo !== 'pe_clase' || r2.parte !== 2 || r2.rec !== c1.rec || r2.hojas !== 1) continue;
      c1.junta = r2; c1.sh = 0;
      while (!cabe(c1) && c1.sh < 0.3) c1.sh = Math.round((c1.sh + 0.1) * 10) / 10;
      if (cabe(c1)) { out.splice(ji + 1, 1); r2.sh = c1.sh; } else { delete c1.junta; c1.sh = 0; }
    }
    /* 30-11-2026 (Fátima, su lámina de revista: el resultado arriba y debajo los pasos en la misma hoja): si la receta no cabe entera,
       sus primeros pasos empiezan en la hoja de la clase (los que caben) y los demás se reparten de nuevo en hojas llenas */
    if (Md) for (var jk = 0; jk < out.length - 1; jk++) {
      var c3 = out[jk], r3 = out[jk + 1];
      if (c3.tipo !== 'pe_clase' || c3.parte !== 1 || c3.junta || r3.tipo !== 'pe_clase' || r3.parte !== 2 || r3.rec !== c3.rec || !(r3.hojas >= 1) || r3.de) continue;
      var nv3 = nvDe(c3.rec), kk = 0, j3 = Object.assign({}, r3, { de: 0, a: 0, ult: false, hoja: 1 }); delete j3.sh; c3.sh = 0;
      c3.junta = j3; j3.a = 1; j3.ult = 1 >= nv3; if (nv3 > 0 && cabe(c3)) kk = mayor(1, nv3, guia[c3.rec] || 0, function (v) { j3.a = v; j3.ult = v >= nv3; return cabe(c3); });
      j3.a = kk; j3.ult = kk >= nv3;
      if (kk < 2) { delete c3.junta; continue; }   /* menos de dos pasos: no compensa, la receta va entera en sus hojas */
      var nr = 0; while (out[jk + 1 + nr] && out[jk + 1 + nr].tipo === 'pe_clase' && out[jk + 1 + nr].parte === 2 && out[jk + 1 + nr].rec === c3.rec) nr++;
      var sigU = out[jk + nr].sig, p3 = { u: r3.u, n: r3.n }, hs3 = kk < nv3 ? empacar(c3.rec, p3, nv3, 0, kk) : [], hsM;
      /* como en la receta entera: si la última hoja se queda con uno o dos pasos, sus imágenes se achican para ahorrar esa hoja */
      for (var sr = 0.15; hs3.length && (hs3[hs3.length - 1].a - hs3[hs3.length - 1].de) <= 2 && sr <= 0.46; sr += 0.15) { hsM = empacar(c3.rec, p3, nv3, Math.round(sr * 100) / 100, kk); if (hsM.length < hs3.length) { hs3 = hsM; break; } }
      /* una receta de una sola hoja solo se parte si la hoja que queda detrás no se queda medio vacía */
      if (r3.hojas === 1 && hs3.length) { var ul = hs3[hs3.length - 1], hU = null; prov.push(ul); ul.num = prov.length; try { hU = Md.hueco(ul, { pages: prov, C: res.C }); } catch (eU) { hU = null; } prov.pop(); delete ul.num; if (hU && hU.libre > 90) { delete c3.junta; continue; } }
      (hs3.length ? hs3[hs3.length - 1] : j3).sig = sigU;
      if (hs3.length && !hs3[0].sh) hs3.forEach(function (x) { delete x.sh; });
      var tot = 1 + hs3.length; j3.hojas = tot; hs3.forEach(function (x, i) { x.hoja = i + 2; x.hojas = tot; });
      out.splice.apply(out, [jk + 1, nr].concat(hs3));
    }
    /* la hoja de la clase: si con la foto, las tres vistas y el reproductor no cabe, sus imágenes se achican (hasta un 50 %) */
    if (Md) out.forEach(function (q) { if (q.tipo === 'pe_clase' && q.parte === 1 && !q.junta) { q.sh = 0; while (q.sh < 0.5 && !cabe(q)) q.sh = Math.round((q.sh + 0.1) * 10) / 10; } });
    /* 30-11-2026 (Fátima: «hojas medio vacías»): si a la hoja de la clase le sobra mucho sitio, sus imágenes crecen (hasta un 60 %) mientras quepa */
    if (Md) out.forEach(function (q) {
      if (q.tipo !== 'pe_clase' || q.parte !== 1 || q.junta || q.sh) return;
      var h = Md.hueco(q, res); if (!h || h.libre < 45) return;
      while (q.sh > -0.6) { q.sh = Math.round((q.sh - 0.1) * 10) / 10; if (!cabe(q)) { q.sh = Math.round((q.sh + 0.1) * 10) / 10; break; } }
    });
    var ncAct = 0; out.forEach(function (q) { if (q.tipo !== 'pe_clase') return; if (q.parte === 1) ncAct = q.nc || 0; else if (ncAct && R[q.rec] && R[q.rec].k === 'corte') q.nc = ncAct; });
    /* páginas y solucionario renumerados */
    var mapa = {};
    out.forEach(function (p, i) { if (p.num != null && !quitadas[p.num]) mapa[p.num] = i + 1; });
    out.forEach(function (p, i) { if (p.num != null || p.tipo === 'pe_clase') p.num = i + 1; });
    out.forEach(function (p) { if (p.tipo === 'solucion' && p.entradas) p.entradas = p.entradas.filter(function (e) { return mapa[e.p]; }).map(function (e) { return Object.assign({}, e, { p: mapa[e.p] }); }); });
    /* el solucionario se junta en hojas llenas (los módulos de Peluquería cambiaron muchas actividades por clases y diagramas) */
    if (Md) {
      var sols = out.filter(function (q) { return q.tipo === 'solucion' && q.entradas; });
      if (sols.length > 1) {
        var ent = []; sols.forEach(function (q) { ent = ent.concat(q.entradas); q.entradas = []; });
        var si = 0;
        ent.forEach(function (e) { var q = sols[si]; q.entradas.push(e); if (q.entradas.length > 1 && si < sols.length - 1 && !cabe(q)) { q.entradas.pop(); si++; sols[si].entradas.push(e); } });
        var sobran = sols.filter(function (q) { return !q.entradas.length; });
        if (sobran.length) { out = out.filter(function (q) { return sobran.indexOf(q) < 0; }); out.forEach(function (q, i) { if (q.num != null) q.num = i + 1; }); }
        sols.filter(function (q) { return q.entradas.length; }).forEach(function (q, i) { q.parte = i; });
      }
    }
    /* 27-11-2026 (Fátima: «no repetir»): en «Actividades» un mismo ejercicio («Ordena los pasos de…» barajado otra vez, la misma
       frase para completar) sale una sola vez en el libro; su sitio lo ocupa una pregunta del repaso de la unidad que aún no salió
       (las mismas que el motor convierte en «elige», tipo `mc`); si no queda ninguna, la repetición se quita */
    var vistoE = {}, limpio = function (t) { return String(t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase(); };
    var claveE = function (x) { var t = limpio(x.e); return /^ordena los pasos de/.test(t) ? t.split(':')[0] : t; };
    out.forEach(function (q) {
      if (q.tipo !== 'actividad' || !q.items || !q.items.length) return;
      var pool = ((q.u && q.u.rep) || []).slice();
      for (var i = 0; i < q.items.length; i++) {
        var kx = claveE(q.items[i]);
        if (!vistoE[kx]) { vistoE[kx] = 1; continue; }
        var nr = null; while (pool.length && !nr) { var c = pool.shift(); if (c && c.p && c.o && !vistoE[limpio(c.p)]) nr = c; }
        if (nr) { q.items[i] = { tipo: 'mc', e: nr.p, s: 'abc'.charAt(nr.c) + ') ' + nr.o[nr.c], o: nr.o, c: nr.c, x: nr.x }; vistoE[limpio(nr.p)] = 1; }
        else { q.items.splice(i, 1); i--; }
      }
    });
    res.pages = out; res.clases = Object.keys(hecho).length;
    sinRepetir(out);
    /* las hojas que se salen del papel (síntesis, glosario…) se ajustan con lo que ya hace el sistema */
    if (Md) {
      try {
        /* 27-11-2026 (Fátima: «hojas vacías habiendo tanto contenido»; «quitar los dos»): en Peluquería, los ejercicios genéricos del
           mapa mental («Añade una rama nueva…», «Elige dos ramas…») y los renglones de «Mis notas» se quitan; y una hoja con más de
           55 mm libres lleva una escena del maniquí de la técnica de su unidad que aún no salió en el libro, con su título y su
           explicación (el bloque «En el maniquí» que ya usa el relleno). Sin escena libre, la hoja se queda como está. */
        var LL = window.EU_PELU_LAMINAS_LIBRO, GEN_V = /^(Añade una rama nueva|Elige dos ramas y escribe)/, GA = window.EU_PELU_GALERIA, fotoYa = {};
        /* sin escena libre: una foto de la galería de Fátima ligada a esa unidad que aún no salió en el libro (su título tal cual) */
        var fotoUnidad = function (u) {
          if (!GA || !GA.G || !GA.destino || !GA.dato) return null;
          for (var gi = 0; gi < GA.G.length; gi++) {
            var g = GA.G[gi], d = GA.destino(g); if (!d || !d.ok || d.unidad !== u.id) continue;
            var id = GA.id(g[0]); if (usadas[id] || fotoYa[id] || esHerr(id)) continue;   /* las fichas de herramientas y productos (carpetas 27 y 28) tampoco */
            var src = GA.dato(id); if (!src) continue;
            fotoYa[id] = 1; return { e: { tipo: 'foto', t: String(g[1] || 'Foto de referencia'), texto: '' }, src: src, foto: 1 };
          }
          return null;
        };
        /* 30-11-2026 (Fátima: «hojas medio vacías»): sin escena libre ni foto, la misma técnica de la unidad a mitad de una de sus
           escenas (el momento del proceso, como ya hace la hoja de la técnica); cada momento una sola vez en el libro */
        var LA = window.EU_PELU_LIBRO_ANIM, mitadYa = {};
        var mitad = function (u) {
          if (!LA || !LA.datos || !LA.foto) return null;
          var NOI = LA.NO_IMPRESO || /^cb_receta$|_preparacion$|_cierre$/, tecs = LL.tecsDe(u);
          for (var ti = 0; ti < tecs.length; ti++) {
            var d = LA.datos(tecs[ti]); if (!d || !d.E || !d.E.escenas) continue;
            for (var k = 0; k < d.E.escenas.length; k++) {
              var e = d.E.escenas[k], cl = tecs[ti] + '|' + k; if (mitadYa[cl] || NOI.test(e.tipo || '') || /^cb_lam_|^foto/.test(e.tipo || '')) continue;
              var src = LA.foto(tecs[ti], k, 640, 0.7); if (!src) continue;
              mitadYa[cl] = 1; return { e: { tipo: e.tipo, t: e.t + ' · durante el proceso', texto: e.texto || '' }, src: src };
            }
          }
          return null;
        };
        /* 30-11-2026 (Fátima: «cada corte y cada clase en su hoja, con lo suyo»): en la hoja de una clase el hueco solo lleva su
           propia animación, en otro momento (a mitad de uno de sus pasos), nunca una escena de otra técnica o corte de la unidad */
        var propiaYa = {};
        var propia = function (q) {
          var P = pasos(q.rec) || [];
          for (var i = 0; i < P.length; i++) {
            var p = P[i]; if (!p.e || !dibuja(p) || /^lavado$|^cb_receta$|_preparacion$|_cierre$/.test(p.e.tipo || '')) continue;   /* el lavado es igual en todos los cortes */
            var cl = q.rec + '|' + p.e.tipo + '|' + (p.e.t || ''); if (propiaYa[cl]) continue;
            var src = FOTO_MITAD[cl]; if (src == null) { try { src = window.EU_DIAGRAMA.foto(p.e, 640, 0.8, 0.5) || ''; } catch (er) { src = ''; } FOTO_MITAD[cl] = src; } if (!src) continue;   /* el mismo momento de la misma escena: se dibuja una vez en la sesión */
            propiaYa[cl] = 1; return { e: { tipo: p.e.tipo, t: String(p.e.t || p.t || '') + ' · durante el proceso', texto: p.e.texto || '' }, src: src };
          }
          return null;
        };
        out.forEach(function (q) {
          [q.v && q.v.items, q.items].forEach(function (a) { if (q.tipo !== 'vis' || !a) return; for (var i = a.length - 1; i >= 0; i--) if (GEN_V.test(String(a[i] && a[i].e || '').replace(/<[^>]+>/g, ''))) a.splice(i, 1); });
          if (q.fill2 && q.fill2.lin) { q.fill2 = Object.assign({}, q.fill2); delete q.fill2.lin; delete q.fill2.titL; }
          if (!LL || !LL.escenaDe || !LL.tecsDe || !q.u || /^(portada|contra|indice|creditos|glosario|solucion|bibliografia|pe_diagrama|pe_animada|pe_galeria|pe_salon|pe_escena)$/.test(q.tipo)) return;
          if (q.fill2 && (q.fill2.fig || (q.fill2.its && q.fill2.its.length))) return;
          var h = Md.hueco(q, res); if (!h || h.libre < 55) return;
          var r = q.tipo === 'pe_clase' ? propia(q) : LL.escenaDe(q, res.C, 'hueco', LL.tecsDe(q.u), q.num || 0, 0) || fotoUnidad(q.u) || mitad(q.u); if (!r) return;
          var T = res.C.T, alto = Math.min(120, Math.floor(h.libre - 24)), antes = q.fill2;
          q.fill2 = Object.assign({}, antes && !antes.nada ? antes : {}, { fig: '<div data-escena="' + String(r.e.tipo).replace(/"/g, '') + '" style="height:100%;width:100%;display:flex;flex-direction:column;align-items:center">' +
            '<img src="' + r.src + '" alt="" style="flex:1 1 auto;min-height:0;max-width:100%;object-fit:contain;display:block;border-radius:' + Math.min(T.r || 4, 6) + 'px">' +
            '<div style="flex:none;max-width:170mm;font-size:.85em;line-height:1.35;margin-top:1.5mm"><b style="color:' + T.acc + '">' + esc(r.e.t) + '.</b> ' + esc(r.e.texto || '') + '</div></div>',
            figH: alto, figT: r.foto ? 'Foto de referencia' : /^cb_lam_/.test(r.e.tipo || '') ? 'Lámina en el maniquí' : 'En el maniquí' });
          var h2 = Md.hueco(q, res); if (h2 && h2.libre < 0) q.fill2 = antes;
        });
        /* lo opcional que añadió el relleno y ya no cabe («Revisa tus errores», «Practica más»…) se quita con la función del sistema */
        if (window.EU_HOJAS_LLENAS && EU_HOJAS_LLENAS.antiCorte) EU_HOJAS_LLENAS.antiCorte(res);
        if (window.EU_RELLENO && EU_RELLENO.ajustar) {
          var sal = []; out.forEach(function (q) {
            if (/^(portada|contra|pe_diagrama|pe_animada|pe_galeria)$/.test(q.tipo)) return;
            var h = Md.hueco(q, res); if (!h || h.lleno <= 1.01) return;
            if (q.tipo === 'pe_clase') { q.sh = q.sh || 0; while (q.sh < 0.5 && h && h.lleno > 1.01) { q.sh = Math.round((q.sh + 0.1) * 10) / 10; h = Md.hueco(q, res); } return; }   /* la práctica final cambió: sus imágenes se achican */
            sal.push(q.num);
          });
          if (sal.length) EU_RELLENO.ajustar(res, sal);
        }
      } finally { Md.fin(); }
    }
    return res;
  }
  /* 27-11-2026 (el libro interactivo de Intermedio 100 hojas pesaba 67 MB y 48 eran las animaciones de «Ver la clase», la misma
     escena repetida en la clase, la visualización y «Cómo queda», y la misma escena del lavado en cada corte): dentro de un libro
     web cada animación va UNA vez al final del documento (window.RC_ANIMS) y cada clase lleva su referencia «@n»; las coordenadas
     de los trazos, en píxeles, con un decimal (el dibujo sale igual). Una hoja pintada fuera del documento lleva la animación entera. */
  var WEB = null;
  function redondea(k, v) {
    var r1 = function (a) { var mx = 0; for (var i = 0; i < a.length; i++) { var w = Math.abs(a[i]); if (w > mx) mx = w; } return mx > 50 ? a.map(function (n) { return typeof n === 'number' ? Math.round(n * 10) / 10 : n; }) : a; };
    if (k === 'p' && Array.isArray(v) && typeof v[0] === 'number') return r1(v);
    if (k === 'f' && Array.isArray(v) && Array.isArray(v[0])) return v.map(function (x) { return Array.isArray(x) && typeof x[0] === 'number' ? r1(x) : x; });
    return v;
  }
  function huellaW(s) { var h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); } return s.length + ':' + (h1 >>> 0) + ':' + (h2 >>> 0); }
  function refAnim(a, ctx) {
    if (!WEB || !ctx || ctx.pages !== WEB.pages || !a) return a;
    var j = JSON.stringify(a, window.EU_PESO ? EU_PESO.reemplazo : redondea), h = huellaW(j)   /* 30-11-2026: compacta (b6_peso.js) */, k = WEB.idx[h];
    if (k == null || WEB.list[k] !== j) { k = WEB.list.length; WEB.list.push(j); WEB.idx[h] = k; }
    return '@' + k;
  }
  var JS_CLASE = '<script>(function(){if(window.__rcLibro)return;window.__rcLibro=1;var act=null,V=null;' +
    'function RCA(A){A.forEach(function(x){if(typeof x.a==="string"&&x.a.charAt(0)==="@")x.a=(window.RC_ANIMS||[])[+x.a.slice(1)]||null;if(x.a&&window.EU_DESEMPACA)EU_DESEMPACA(x.a)});return A.filter(function(x){return x.a})}' +
    'function voz(){if(!window.speechSynthesis)return null;var v=speechSynthesis.getVoices().filter(function(x){return/^es/i.test(x.lang)});return v.filter(function(x){return/google/i.test(x.name)&&/es-ES/i.test(x.lang)})[0]||v.filter(function(x){return/es-ES/i.test(x.lang)})[0]||v[0]||null}' +
    'var IM={};function fondo(k){if(!IM[k]&&window.DG_FONDOS&&DG_FONDOS[k]){IM[k]=new Image();IM[k].src=DG_FONDOS[k]}return IM[k]}' +
    'function para(){if(window.speechSynthesis)speechSynthesis.cancel();if(act)act.b.textContent="▶ Ver la clase · animación con voz";act=null}' +
    'document.addEventListener("click",function(ev){var b=ev.target.closest("[data-rc-play]");if(!b)return;var pg=b.closest("[data-rc-pg]");if(act&&act.pg===pg)return para();para();if(!window.DG_PINTA)return;V=V||voz();' +
    'var A=RCA(JSON.parse(pg.querySelector("[data-rc-anim]").textContent)),cv=pg.querySelector("[data-rc-cv]"),img=pg.querySelector("[data-rc-img]"),sub=pg.querySelector("[data-rc-sub]"),i=0,me={pg:pg,b:b};act=me;b.textContent="❚❚ Parar";cv.style.display="block";if(img)img.style.display="none";' +
    'var x=cv.getContext("2d");(function sig(){if(act!==me)return;if(i>=A.length){para();return}var a=A[i++],im=fondo(a.v),dur=Math.max(8000,a.s.length*91,(a.a&&a.a.dur)||0),t0=performance.now(),hab=0,acabo=0;if(sub)sub.textContent=a.t+" · "+a.s;' +
    'function fin(){if(hab&&acabo&&act===me)setTimeout(sig,400)}' +
    '(function cuadro(){if(act!==me)return;var p=Math.min(1,(performance.now()-t0)/dur);DG_PINTA(x,a.a,im,0,0,cv.width,cv.height,p);if(p<1)requestAnimationFrame(cuadro);else{acabo=1;fin()}})();' +
    'if(V&&window.speechSynthesis){var u=new SpeechSynthesisUtterance(a.t+". "+a.s);u.voice=V;u.lang="es-ES";u.onend=u.onerror=function(){hab=1;fin()};speechSynthesis.speak(u)}else hab=1})()})})();<\/script>';
  /* ─────────── 16-11-2026 (Fátima: «que el alumno registre sus propias imágenes de cada práctica de cualquier corte») ───────────
     Galería «Mis prácticas»: franja pequeña en la hoja de cada corte del libro interactivo y en cada lección de corte del curso
     premium. El alumno añade fotos (cámara o galería), las ve grandes, las selecciona, las borra y las guarda en su dispositivo.
     Se guardan SOLO en su navegador (IndexedDB; si no se puede, localStorage), reducidas a 1280 px en JPEG; nada se sube a
     internet. Un solo código (galeriaRuntime) para el libro y el curso. cfg.acab.practicas = 'no' la apaga. */
  function galeriaRuntime() {
    if (window.EU_PRACT) return;
    var DBN = 'eu_practicas', ST = 'fotos', dbp = null;
    var st = document.createElement('style'); st.textContent = '@media print{[data-practicas],#eu-practicas{display:none!important}}'; document.head.appendChild(st);
    function db() {
      if (dbp) return dbp;
      dbp = new Promise(function (ok, ko) {
        try { var r = indexedDB.open(DBN, 1); r.onupgradeneeded = function () { var d = r.result; if (!d.objectStoreNames.contains(ST)) d.createObjectStore(ST, { keyPath: 'id' }).createIndex('clave', 'clave'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { ko(r.error); }; } catch (e) { ko(e); }
      });
      return dbp;
    }
    function lsGet(c) { try { return JSON.parse(localStorage.getItem('eu_pract_' + c) || '[]'); } catch (e) { return []; } }
    function lsSet(c, a) { try { localStorage.setItem('eu_pract_' + c, JSON.stringify(a)); return true; } catch (e) { return false; } }
    function lista(c) {
      return db().then(function (d) { return new Promise(function (ok) { var out = [], q = d.transaction(ST).objectStore(ST).index('clave').openCursor(IDBKeyRange.only(c)); q.onsuccess = function (ev) { var cu = ev.target.result; if (cu) { out.push(cu.value); cu.continue(); } else ok(out.sort(function (a, b) { return a.t - b.t; })); }; q.onerror = function () { ok(lsGet(c)); }; }); }).catch(function () { return lsGet(c); });
    }
    function poner(c, rec) {
      return db().then(function (d) { return new Promise(function (ok, ko) { var tx = d.transaction(ST, 'readwrite'); tx.objectStore(ST).put(rec); tx.oncomplete = function () { ok(true); }; tx.onerror = function () { ko(tx.error); }; }); }).catch(function () { var a = lsGet(c); a.push(rec); return lsSet(c, a); });
    }
    function quitar(c, id) {
      return db().then(function (d) { return new Promise(function (ok) { var tx = d.transaction(ST, 'readwrite'); tx.objectStore(ST).delete(id); tx.oncomplete = function () { ok(true); }; tx.onerror = function () { ok(false); }; }); }).catch(function () { lsSet(c, lsGet(c).filter(function (x) { return x.id !== id; })); });
    }
    function reducir(file) {
      return new Promise(function (ok, ko) {
        var fr = new FileReader(); fr.onerror = ko;
        fr.onload = function () { var im = new Image(); im.onerror = ko; im.onload = function () { var k = Math.min(1, 1280 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); ok(cv.toDataURL('image/jpeg', 0.82)); }; im.src = fr.result; };
        fr.readAsDataURL(file);
      });
    }
    function slug(s) { return String(s || 'practica').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'practica'; }
    function bajar(rec, tit, n) { var a = document.createElement('a'); a.href = rec.src; a.download = 'mi-practica-' + slug(tit) + '-' + new Date(rec.t).toISOString().slice(0, 10) + (n ? '-' + n : '') + '.jpg'; document.body.appendChild(a); a.click(); a.remove(); }
    function el(t, css, txt) { var e = document.createElement(t); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; }
    var BTN = 'font:600 12px system-ui,sans-serif;padding:4px 10px;border-radius:99px;border:1px solid #B08D57;background:#fff;color:#16223A;cursor:pointer;white-space:nowrap';
    function montar(box, clave, titulo) {
      box.innerHTML = ''; box.style.cssText = 'margin:3mm 0 0;padding:6px 8px;border:1px solid #E3D3B5;border-radius:8px;background:#FBF8F2;font:13px system-ui,sans-serif;color:#16223A';
      var sel = false, marcadas = {}, fotos = [];
      var cab = el('div', 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between');
      cab.appendChild(el('b', 'font-size:13px', '📸 Mis prácticas · ' + titulo));
      var bts = el('div', 'display:flex;flex-wrap:wrap;gap:5px'), lab = el('label', BTN, '＋ Añadir foto'), inp = el('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true; inp.style.display = 'none'; lab.appendChild(inp);
      var bSel = el('button', BTN, 'Seleccionar'), bBor = el('button', BTN, '🗑 Borrar'), bBaj = el('button', BTN, '⬇ Guardar en mi dispositivo');
      [lab, bSel, bBor, bBaj].forEach(function (b) { if (b.tagName === 'BUTTON') b.type = 'button'; bts.appendChild(b); });
      cab.appendChild(bts); box.appendChild(cab);
      var fila = el('div', 'display:flex;gap:6px;overflow-x:auto;padding:6px 0 2px;min-height:60px;align-items:center'); box.appendChild(fila);
      box.appendChild(el('div', 'font-size:11px;opacity:.7', 'Se guardan solo en este dispositivo (no se suben a internet). Si borras los datos del navegador, se pierden: guárdalas antes con «⬇ Guardar».'));
      function pinta() {
        fila.innerHTML = '';
        if (!fotos.length) fila.appendChild(el('span', 'font-size:12px;opacity:.7', 'Aún no hay fotos de tu práctica de este corte.'));
        fotos.forEach(function (f) {
          var im = el('img', 'height:56px;width:56px;object-fit:cover;border-radius:6px;cursor:pointer;flex:none;border:3px solid ' + (marcadas[f.id] ? '#B08D57' : 'transparent'));
          im.src = f.src; im.alt = 'Mi práctica'; im.onclick = function () { if (sel) { marcadas[f.id] = !marcadas[f.id]; pinta(); } else ver(f); }; fila.appendChild(im);
        });
        bSel.textContent = sel ? 'Listo' : 'Seleccionar';
        var n = Object.keys(marcadas).filter(function (k) { return marcadas[k]; }).length;
        bBor.style.display = fotos.length ? '' : 'none'; bBaj.style.display = fotos.length ? '' : 'none'; bSel.style.display = fotos.length ? '' : 'none';
        bBor.textContent = '🗑 Borrar' + (n ? ' (' + n + ')' : ''); bBaj.textContent = '⬇ Guardar' + (n ? ' (' + n + ')' : ' todas') + ' en mi dispositivo';
      }
      function elegidas() { var e = fotos.filter(function (f) { return marcadas[f.id]; }); return e; }
      function carga() { return lista(clave).then(function (l) { fotos = l || []; pinta(); }); }
      function ver(f) {
        var fon = el('div', 'position:fixed;inset:0;z-index:2147483001;background:rgba(3,8,18,.88);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:12px;box-sizing:border-box');
        var im = el('img', 'max-width:100%;max-height:78vh;border-radius:8px;background:#fff'); im.src = f.src; fon.appendChild(im);
        var b = el('div', 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center'), cerrar = function () { fon.remove(); };
        var b1 = el('button', BTN, '⬇ Guardar en mi dispositivo'), b2 = el('button', BTN, '🗑 Borrar'), b3 = el('button', BTN, '✕ Cerrar');
        b1.onclick = function () { bajar(f, titulo); }; b2.onclick = function () { if (confirm('¿Borrar esta foto de tu práctica?')) quitar(clave, f.id).then(function () { cerrar(); carga(); }); }; b3.onclick = cerrar;
        [b1, b2, b3].forEach(function (x) { x.type = 'button'; b.appendChild(x); }); fon.appendChild(b); fon.onclick = function (e) { if (e.target === fon) cerrar(); }; document.body.appendChild(fon);
      }
      inp.onchange = function () {
        var fs = [].slice.call(inp.files || []); inp.value = '';
        fs.reduce(function (p, file, i) { return p.then(function () { return reducir(file).then(function (src) { return poner(clave, { id: clave + '|' + Date.now() + '|' + i, clave: clave, t: Date.now(), src: src }); }); }); }, Promise.resolve())
          .then(carga, function () { alert('No se pudo guardar la foto en este dispositivo.'); carga(); });
      };
      bSel.onclick = function () { sel = !sel; if (!sel) marcadas = {}; pinta(); };
      bBor.onclick = function () { var e = elegidas(); if (!e.length) { sel = true; pinta(); return; } if (!confirm('¿Borrar ' + e.length + (e.length > 1 ? ' fotos' : ' foto') + '?')) return; e.reduce(function (p, f) { return p.then(function () { return quitar(clave, f.id); }); }, Promise.resolve()).then(function () { marcadas = {}; sel = false; carga(); }); };
      bBaj.onclick = function () { var e = elegidas(); if (!e.length) e = fotos; e.forEach(function (f, i) { setTimeout(function () { bajar(f, titulo, e.length > 1 ? i + 1 : 0); }, i * 400); }); };
      carga();
    }
    function todas() { [].slice.call(document.querySelectorAll('[data-practicas]')).forEach(function (b) { if (!b._ok) { b._ok = 1; montar(b, b.getAttribute('data-clave'), b.getAttribute('data-titulo')); } }); }
    /* curso premium: la franja va bajo el reproductor solo en las lecciones de corte (el curso avisa con «eu-leccion») */
    function leccion(d) {
      var host = document.getElementById('eu-practicas'), rp = document.getElementById('reproductor');
      if (!d || !d.practica) { if (host) { host.style.display = 'none'; host.innerHTML = ''; } return; }
      if (!host) { host = document.createElement('div'); host.id = 'eu-practicas'; (rp || document.body).appendChild(host); }
      host.style.display = ''; montar(host, ((window.CURSO && window.CURSO.titulo) || document.title) + '|' + d.practica, d.t || '');
    }
    document.addEventListener('eu-leccion', function (ev) { leccion(ev.detail); });
    window.EU_PRACT = { montar: montar };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', todas); else todas();
    if (window.__euLec) leccion(window.__euLec);
  }
  function practicasActivo(C) { return C && C.mat === 'pelu' && (((C.cfg && C.cfg.acab) || {}).practicas !== 'no'); }
  /* (25-11-2026, Fátima aprobó «remitir a la primera vez») un paso que ya salió entero en una receta anterior del libro se nombra
     y remite a esa página, en lugar de repetir el mismo texto; la primera vez va siempre entero */
  var KP = new WeakMap();   /* 1-12-2026: la clave de cada paso se calcula una vez (se pedía miles de veces al medir) */
  var KEY_PASO = function (p) { var k = KP.get(p); if (k != null) return k; var tx = p.puntos ? p.puntos.map(function (b) { return b[1]; }).join(' ') : p.texto; k = String(p.t).replace(/^(Visualización|Clase) · /, '').toLowerCase() + '|' + String(tx || '').replace(/\s+/g, ' ').trim().toLowerCase() + '|' + dibujoDe(p); KP.set(p, k); return k; };
  /* 1-12-2026 (Fátima: «la variante cambia; cada corte específico es una clase y cada clase sale completa»): un paso solo remite
     a «igual que en la pág. N» si también su dibujo es el mismo (el lavado, el seccionado); si el dibujo cambia (la forma, la
     elevación, el flequillo de ese corte), el paso sale entero con su imagen */
  var DIB = new WeakMap();
  function dibujoDe(p) {
    var a = p && p.e && p.e.anim; if (!a || typeof a !== 'object') return '';
    var h = DIB.get(a); if (h != null) return h;
    try { h = huellaW(JSON.stringify(a.tr || a)); } catch (e) { h = ''; }
    DIB.set(a, h); return h;
  }
  function pasosHoja(pg) {
    var P = pasos(pg.rec), clase = P.filter(function (p) { return p.etapa === 'clase' && !p.q; }), vis = P.filter(function (p) { return p.etapa === 'vis' && !p.q; });
    vis = clase.slice(1).concat(vis); return pg.a != null ? vis.slice(pg.de || 0, pg.a) : vis;
  }
  var PRIMERA = new WeakMap();
  function primeraVez(ctx) {
    var L = ctx && ctx.pages; if (!L) return null;
    var m = PRIMERA.get(L); if (m) return m; m = {};
    L.forEach(function (q) { var x = q.tipo === 'pe_clase' && R[q.rec] ? (q.parte === 2 ? q : q.junta) : null; if (x) pasosHoja(x).forEach(function (p) { var k = KEY_PASO(p); if (m[k] == null) m[k] = q.num; }); });
    PRIMERA.set(L, m); return m;
  }
  var VISTA = { frente: 'De frente', lateral: 'De lado', nuca: 'Atrás', arriba: 'Desde arriba', cenit: 'Desde arriba' };
  function paginaClase(pg, C, modo, ctx) {
    /* 27-11-2026 (Fátima: «un corte es una clase»; sin hojas a medias): si la receta es corta y cabe, va en la misma hoja que su clase */
    if (pg.parte === 1 && pg.junta) {
      var Hh = ED.H, j = Object.assign({}, pg.junta, { num: pg.num }), a1 = paginaClase(Object.assign({}, pg, { junta: null }), C, modo, ctx), a2 = paginaClase(j, C, modo, ctx);
      var f1 = Hh.folio(C, pg), c2 = Hh.cabecera(C, j), f2 = Hh.folio(C, j);
      if (a1.slice(-f1.length) === f1 && a2.indexOf(c2) === 0 && a2.slice(-f2.length) === f2) return a1.slice(0, -f1.length) + '<div style="margin-top:5mm">' + a2.slice(c2.length, -f2.length) + '</div>' + f1;
    }
    var H = ED.H, T0 = C.T || {}, r = R[pg.rec], P = pasos(pg.rec), web = modo === 'web';
    if (!r || !P.length) return H.cabecera(C, pg) + H.folio(C, pg);
    var T = { acc: T0.acc || '#B08D57', soft: T0.soft || '#EEF0F3' }, rad = Math.min(T0.r || 4, 6), alto = ((C.papel && C.papel.h) || 297) >= 250;
    var kick = function (t) { return '<div style="font-size:.74em;letter-spacing:.14em;text-transform:uppercase;font-weight:700;color:' + T.acc + ';margin:0 0 1.5mm">' + esc(t) + '</div>'; };
    var clase = P.filter(function (p) { return p.etapa === 'clase' && !p.q; }), vis = P.filter(function (p) { return p.etapa === 'vis' && !p.q; }), qs = P.filter(function (p) { return p.q; }), fin = P.filter(function (p) { return p.etapa === 'queda'; });
    var img = function (src, alt, h) { return '<figure style="margin:0;display:flex;justify-content:center;background:' + T.soft + ';border-radius:' + rad + 'px;overflow:hidden"><img src="' + src + '" alt="' + esc(alt) + '" style="display:block;max-width:100%;width:auto;height:' + h + 'mm;object-fit:contain"></figure>'; };
    if (pg.parte === 1) {
      var f = pg.foto ? foto(+String(pg.foto).slice(6)) : null;
      var texto = clase.slice(0, 1).map(function (p) { return p.puntos ? p.puntos.map(function (b) { return b[1]; }).join(' ') : p.texto; }).join(' ');
      var ficha = r.k === 'corte' ? fichaCorte(P.E && P.E.R, T) : r.cer ? fichaTinte(r.cer, T) : '';
      /* 27-11-2026 (Fátima: «cómo queda de adelante, de atrás y de lado, de cada corte específico»): las tres vistas */
      var sh = 1 - (pg.sh || 0), qd = fin.filter(function (p) { return p.e; }).slice(0, 3).sort(function (a, b) { var o = { frente: 0, lateral: 1, nuca: 2 }; return (o[a.e.vista] != null ? o[a.e.vista] : 3) - (o[b.e.vista] != null ? o[b.e.vista] : 3); }), hq = Math.round((alto ? (qd.length > 2 ? 46 : 50) : 32) * sh);
      var resul = qd.length ? '<div style="margin-top:3mm"><div style="font-weight:700;color:' + T.acc + ';margin:0 0 1.5mm">Cómo queda</div><div style="display:grid;grid-template-columns:repeat(' + (sh > 1.25 && qd.length > 2 ? 2 : qd.length) + ',minmax(0,1fr));gap:3mm">' +
        qd.map(function (p, i) { var m = maniquí(p, pg.rec); return m ? '<div' + (sh > 1.25 && qd.length === 3 && i === 2 ? ' style="grid-column:1 / -1;justify-self:center;width:calc(50% - 1.5mm)"' : '') + '>' + img(m, p.t, hq) + '<div style="font-size:.74em;margin-top:1mm;text-align:center;letter-spacing:.06em;text-transform:uppercase;color:' + T.acc + ';font-weight:700">' + esc(VISTA[p.e.vista] || p.t) + '</div></div>' : ''; }).join('') + '</div></div>' : '';
      var esc0 = P.filter(function (p) { return p.e && p.e.anim; }), ver = '';
      if (web && esc0.length) {
        var portada = esc0[0] ? maniquí(esc0[0], pg.rec) : '';   /* 27-11-2026: la primera escena de la clase (las tres vistas de «Cómo queda» ya van arriba) */
        ver = '<div data-rc-pg="1" data-dg-pg="1" style="margin:3mm 0 0"><div style="display:flex;gap:3mm;align-items:center;margin:0 0 2mm"><button data-rc-play="1" style="font:inherit;font-size:.86em;padding:1.5mm 4mm;border:0;border-radius:' + rad + 'px;background:' + T.acc + ';color:#fff;cursor:pointer;white-space:nowrap;flex:none">▶ Ver la clase · animación con voz</button><span data-rc-sub="1" style="font-size:.8em;font-style:italic;opacity:.85;min-width:0"></span></div>' +
          '<div style="background:' + T.soft + ';border-radius:' + rad + 'px;overflow:hidden">' + (portada ? '<img data-rc-img="1" src="' + portada + '" alt="" style="display:block;width:100%;height:auto">' : '') + '<canvas data-rc-cv="1" width="640" height="512" style="display:' + (portada ? 'none' : 'block') + ';width:100%;height:auto"></canvas></div>' +
          '<script type="application/json" data-rc-anim="1">' + JSON.stringify(esc0.map(function (p) { return { v: p.e.vista, t: String(p.t || ''), s: String(p.texto || ''), a: refAnim(p.e.anim, ctx) }; }), redondea).replace(/</g, '\\u003c') + '<\/script></div>' + JS_CLASE;
      }
      /* una técnica sin «Cómo queda» (hidratación, secado…): sus tres primeros pasos con su escena, «Cómo se hace» */
      var como = '';
      if (!qd.length) {
        var h1v = P.filter(function (p) { return p.etapa === 'vis' && !p.q && p.e && dibuja(p); }).slice(0, 3), hc = Math.round((alto ? 44 : 30) * sh);
        if (h1v.length) como = '<div style="margin-top:3mm"><div style="font-weight:700;color:' + T.acc + ';margin:0 0 1.5mm">Cómo se hace</div><div style="display:grid;grid-template-columns:repeat(' + (sh > 1.25 && h1v.length > 2 ? 2 : h1v.length) + ',minmax(0,1fr));gap:3mm">' +
          h1v.map(function (p, i) { var m = mini(p, pg.rec); return m ? '<div' + (sh > 1.25 && h1v.length === 3 && i === 2 ? ' style="grid-column:1 / -1;justify-self:center;width:calc(50% - 1.5mm)"' : '') + '>' + img(m, p.t, hc) + '<div style="font-size:.7em;margin-top:1mm">' + esc(String(p.t).replace(/^(Visualización|Clase) · /, '')) + '</div></div>' : ''; }).join('') + '</div></div>';
      }
      var hF = Math.round((alto ? (ver ? 62 : 76) : 46) * sh);
      /* 30-11-2026 (Fátima, su lámina de revista: resultado arriba de frente, de lado y de atrás, y debajo los pasos numerados con su imagen;
         «mi imagen no es necesaria, que se entienda su animación»): el resultado o «Cómo se hace» abre la hoja; sin la foto de referencia */
      return H.cabecera(C, pg) + kick((pg.u && pg.u.t ? pg.u.t + ' · ' : '') + 'Clase') + H.h1(C, esc((pg.nc ? 'Corte ' + pg.nc + ' · ' : '') + r.n)) +
        resul + como +
        '<div style="font-size:.98em;line-height:1.55;margin-top:3mm">' + esc(texto) + '</div>' + ficha + ver +
        (web && r.k === 'corte' && practicasActivo(C) ? '<div data-practicas="1" data-clave="' + esc((C.titulo || '') + '|' + pg.rec) + '" data-titulo="' + esc(r.n) + '"></div>' : '') + H.folio(C, pg);   /* 16-11-2026: «Mis prácticas» (solo web) */
    }
    /* hoja 2: la receta paso a paso, la práctica y lo que viene después */
    vis = clase.slice(1).concat(vis);   /* lo demás de la clase (el oxidante, la cuenta…) abre la receta */
    var largo = vis.length > 12, de = pg.de || 0, ult = pg.ult !== false;
    if (pg.a != null) vis = vis.slice(de, pg.a);
    var corta = function (t) { t = String(t || ''); if (!largo) return t; var m = /^(.{40,220}?[.!?])(\s|$)/.exec(t); return m ? m[1] : t.slice(0, 220); };
    var PV = primeraVez(ctx);
    var Y1 = enHoja1(P), hm = Math.round((alto ? 30 : 22) * (1 - (pg.sh || 0)));
    /* 30-11-2026 (Fátima, su lámina de revista): los pasos en dos columnas, cada uno con su número grande, su texto y, a la derecha,
       la imagen de su propia escena del maniquí; se leen de arriba abajo, primero la columna de la izquierda */
    var num = function (n) { return '<div style="font-size:1.9em;font-weight:800;line-height:1;color:' + T.acc + ';margin:0 0 1mm">' + n + '</div>'; };
    var lista = '<div style="columns:2;column-gap:5mm;font-size:' + (largo ? '.8em' : '.86em') + ';line-height:1.4">' + vis.map(function (p, i) {
      var tx = p.puntos ? p.puntos.map(function (b) { return b[1]; }).join(' ') : p.texto, n = de + i + 1, tt = esc(String(p.t).replace(/^(Visualización|Clase) · /, ''));
      var tarj = function (dentro) { return '<div style="break-inside:avoid;page-break-inside:avoid;margin:0 0 3mm;padding:0 0 3mm;border-bottom:.3mm solid ' + T.soft + '">' + dentro + '</div>'; };
      var n1 = PV && PV[KEY_PASO(p)];
      if (n1 && n1 < pg.num) return tarj(num(n) + '<b>' + tt + ':</b> <i style="opacity:.8">igual que en la pág. ' + n1 + '.</i>');
      var m = p.e && !Y1[KEY_PASO(p)] ? mini(p, pg.rec) : '';
      if (m) return tarj('<div style="display:grid;grid-template-columns:minmax(0,1fr) ' + Math.round(hm * 1.25) + 'mm;gap:2.5mm;align-items:start"><div>' + num(n) + '<b>' + tt + '.</b> ' + esc(corta(tx)) + '</div>' +
        '<div style="height:' + hm + 'mm;background:' + T.soft + ';border-radius:' + rad + 'px;overflow:hidden;display:flex;align-items:center;justify-content:center"><img src="' + m + '" alt="" style="display:block;max-width:100%;max-height:100%;object-fit:contain"></div></div>');
      return tarj(num(n) + '<b>' + tt + '.</b> ' + esc(corta(tx)));
    }).join('') + '</div>';
    if (pg.qs) qs = pg.qs.map(function (q) { return { q: q }; });   /* 16-11-2026: sin las preguntas que ya salieron en el libro */
    if (!ult) qs = [];
    var prac = qs.length ? caja(T, 'Práctica', '<ol style="margin:0;padding-left:5mm">' + qs.map(function (p) { return '<li style="margin:0 0 1mm">' + esc(p.q.e) + ' <i>(' + p.q.o.map(function (o, i) { return String.fromCharCode(97 + i) + ') ' + esc(o); }).join(' · ') + ')</i></li>'; }).join('') + '</ol><div style="margin-top:1mm;opacity:.8">Respuestas: ' + qs.map(function (p, i) { return (i + 1) + String.fromCharCode(97 + p.q.c); }).join(' · ') + '</div>') : '';
    var rec = r.cer && ult ? recomTinte(r.cer, T, r.quitaRec) : '';
    var luego = pg.sig && ult ? '<div style="margin-top:4mm;padding:2.5mm 4mm;border-radius:' + rad + 'px;background:' + T.acc + ';color:#fff;font-weight:700">A continuación · ' + esc(pg.sig) + '</div>' : '';
    return H.cabecera(C, pg) + kick((pg.nc ? 'Corte ' + pg.nc + ' · ' : '') + r.n + ' · Paso a paso') + H.h1(C, 'La receta, paso a paso' + (pg.hojas > 1 ? ' · ' + pg.hoja + ' de ' + pg.hojas : '')) + lista + prac + rec + luego + H.folio(C, pg);
  }
  if (ED && ED.registrar) ED.registrar({
    paginas: { pe_clase: paginaClase },
    voz: { pe_clase: function (pg) { var P = pasos(pg.rec), r = R[pg.rec]; if (!r) return ''; return pg.parte === 1 ? r.n + '. ' + P.filter(function (p) { return p.etapa === 'clase' && !p.q; }).map(function (p) { return p.texto; }).join(' ') : (function () { var cl = P.filter(function (p) { return p.etapa === 'clase' && !p.q; }), v = cl.slice(1).concat(P.filter(function (p) { return p.etapa === 'vis' && !p.q; })); if (pg.a != null) v = v.slice(pg.de || 0, pg.a); return v.map(function (p) { return p.t + '. ' + p.texto; }).join(' '); })(); } }
  });
  /* 16-11-2026: el código de «Mis prácticas» va una sola vez al final del libro web que lleva alguna franja */
  if (ED && ED.documento && !ED.__peluPract) {
    ED.__peluPract = 1; var docP = ED.documento;
    ED.documento = function (res, modo) {
      var web0 = WEB; WEB = modo === 'web' && res && res.pages ? { pages: res.pages, list: [], idx: {} } : null;
      var h, W = WEB;
      try { h = docP.apply(this, arguments); } finally { WEB = web0; }
      if (W && W.list.length && typeof h === 'string') { var kb = h.lastIndexOf('</body>'), sc = '<script>' + (window.EU_PESO ? EU_PESO.lector : '') + 'window.RC_ANIMS=[' + W.list.join(',').replace(/<\//g, '<\\/') + '];<\/script>'; h = kb > 0 ? h.slice(0, kb) + sc + h.slice(kb) : h + sc; }
      if (W && typeof h === 'string' && h.indexOf('data-an="@') >= 0) { var kb2 = h.lastIndexOf('</body>'); h = kb2 > 0 ? h.slice(0, kb2) + JS_IMG + h.slice(kb2) : h + JS_IMG; }   /* 1-12-2026: cada imagen se anima al tocarla */
      try { if (modo === 'web' && typeof h === 'string' && h.indexOf('data-practicas="1"') >= 0) { var k = h.lastIndexOf('</body>'); if (k > 0) h = h.slice(0, k) + '<script>(' + galeriaRuntime.toString() + ')();<\/script>' + h.slice(k); } } catch (e) { console.warn('Mis prácticas', e); }
      return h;
    };
  }
  /* 1-12-2026 (Fátima: «el libro igual que el curso, sin imágenes repetidas»): en el libro de Peluquería (interactivo, PDF y EPUB)
     cada imagen se imprime UNA vez. Si la misma imagen vuelve a salir (el seccionado igual en todos los cortes, la misma vista de
     «Cómo queda» de dos cortes a 0°, el maniquí de espaldas de las fichas de colorimetría…), en su sitio va «Igual que la imagen de
     la pág. N» (la regla de remitir a la 1.ª vez). Solo al armar el documento (no al medir): el texto de cada paso no cambia y la
     hoja nunca crece. cfg.acab.unaVezImg = 'no' lo apaga. */
  var UNA = null, RE_IMG = /<img\b[^>]*?\ssrc="(data:[^"]{3000,})"[^>]*>/g, NO_UNA = /^(portada|contra|creditos|presentacion|indice)$/;
  function unaVezDe(res) { var C = res && res.C; return C && C.mat === 'pelu' && ((C.cfg && C.cfg.acab) || {}).unaVezImg !== 'no' ? { m: new Map() } : null; }
  /* 1-12-2026 (Fátima: «el libro, el ebook y el interactivo como el curso; ninguna imagen repetida, cada clase con lo suyo»):
     cada imagen del maniquí que dibuja EU_DIAGRAMA.foto (de cualquier módulo del libro) se apunta con su escena. Así, cuando una
     imagen ya salió, en su sitio va OTRO momento de la MISMA escena de esa clase (a mitad del paso…), nunca una imagen de otra
     clase; y en el libro interactivo cada imagen se anima al tocarla, con la animación y la voz de su escena, como en el curso. */
  var ESC_SRC = new Map(), ALT = new WeakMap(), MOMENTOS = [0.5, 0.75, 0.3, 0.9, 0.15];
  function grabaFotos() {
    var D = window.EU_DIAGRAMA; if (!D || typeof D.foto !== 'function') return false; if (D.__fotoGraba) return true;
    var f0 = D.foto; D.__fotoGraba = 1;
    D.foto = function (e, w, cal, prog) {
      var s = f0.apply(this, arguments);
      if (s && e && e.anim && !ESC_SRC.has(s)) { if (ESC_SRC.size > 30000) ESC_SRC.clear(); ESC_SRC.set(s, { e: e, w: w, cal: cal, prog: prog == null ? 1 : prog }); }
      return s;
    };
    return true;
  }
  if (!grabaFotos()) { var nGF = 0, tGF = setInterval(function () { if (grabaFotos() || ++nGF > 600) clearInterval(tGF); }, 100); }
  function otraDe(src) {
    var x = ESC_SRC.get(src); if (!x || !window.EU_DIAGRAMA) return null;
    var m = ALT.get(x.e); if (!m) ALT.set(x.e, m = {});
    for (var i = 0; i < MOMENTOS.length; i++) {
      var pr = MOMENTOS[i]; if (Math.abs(pr - x.prog) < 0.05) continue;
      var k = x.w + '|' + pr, s = m[k];
      if (s == null) { try { s = EU_DIAGRAMA.foto(x.e, x.w, x.cal, pr) || ''; } catch (er) { s = ''; } m[k] = s; }
      if (s && s !== src && !UNA.m.has(s)) return { s: s, e: x.e };
    }
    return null;
  }
  var JS_IMG = '<script>(function(){if(window.__anImg)return;window.__anImg=1;var act=null,V=null,IM={};' +
    'function voz(){if(!window.speechSynthesis)return null;var v=speechSynthesis.getVoices().filter(function(x){return/^es/i.test(x.lang)});return v.filter(function(x){return/google/i.test(x.name)&&/es-ES/i.test(x.lang)})[0]||v.filter(function(x){return/es-ES/i.test(x.lang)})[0]||v[0]||null}' +
    'function fondo(k){if(!IM[k]&&window.DG_FONDOS&&DG_FONDOS[k]){IM[k]=new Image();IM[k].src=DG_FONDOS[k]}return IM[k]}' +
    'function para(){if(window.speechSynthesis)speechSynthesis.cancel();if(act){act.cv.remove();act.img.style.visibility=""}act=null}' +
    '[].forEach.call(document.querySelectorAll("img[data-an]"),function(i){i.style.cursor="pointer";i.style.outline="0.4mm solid rgba(176,141,87,.6)";i.style.outlineOffset="-0.4mm"});' +
    'document.addEventListener("click",function(ev){if(act&&ev.target===act.cv)return para();var img=ev.target.closest&&ev.target.closest("img[data-an]");if(!img)return;if(act&&act.img===img)return para();para();if(!window.DG_PINTA)return;' +
    'var r=img.getAttribute("data-an"),a=r.charAt(0)==="@"?(window.RC_ANIMS||[])[+r.slice(1)]:null;if(!a)return;if(window.EU_DESEMPACA)EU_DESEMPACA(a);' +
    'var par=img.offsetParent||document.body,w=img.offsetWidth,h=img.offsetHeight,cv=document.createElement("canvas");cv.width=w*2;cv.height=h*2;cv.title="Toca para parar";' +
    'cv.style.cssText="position:absolute;left:"+img.offsetLeft+"px;top:"+img.offsetTop+"px;width:"+w+"px;height:"+h+"px;cursor:pointer;z-index:2";par.appendChild(cv);img.style.visibility="hidden";' +
    'var x=cv.getContext("2d"),me={img:img,cv:cv},im=fondo(img.getAttribute("data-an-v")),t=img.getAttribute("data-an-t")||"",s=img.getAttribute("data-an-s")||"",dur=Math.max(8000,s.length*91,a.dur||0),t0=performance.now(),hab=0,acabo=0;act=me;' +
    'function fin(){if(hab&&acabo&&act===me)setTimeout(function(){if(act===me)para()},1500)}' +
    '(function cuadro(){if(act!==me)return;var p=Math.min(1,(performance.now()-t0)/dur);x.clearRect(0,0,cv.width,cv.height);DG_PINTA(x,a,im,0,0,cv.width,cv.height,p);if(p<1)requestAnimationFrame(cuadro);else{acabo=1;fin()}})();' +
    'V=V||voz();if(V&&window.speechSynthesis&&(t||s)){var u=new SpeechSynthesisUtterance(t+". "+s);u.voice=V;u.lang="es-ES";u.onend=u.onerror=function(){hab=1;fin()};speechSynthesis.speak(u)}else hab=1})})();<\/script>';
  if (ED && ED.registrar) ED.registrar({
    post: function (h, pg, C, modo, ctx) {
      if (!UNA || !pg || NO_UNA.test(pg.tipo || '') || typeof h !== 'string' || h.indexOf('data:') < 0) return h;
      var src = [], dec = [];
      h.replace(RE_IMG, function (tag, s) { src.push(s); return tag; });
      if (!src.length) return h;
      src.forEach(function (s) {
        if (!UNA.m.has(s)) { UNA.m.set(s, pg.num); dec.push({ s: s, x: ESC_SRC.get(s) }); return; }
        var o = otraDe(s); if (o) { UNA.m.set(o.s, pg.num); dec.push({ s: o.s, x: { e: o.e } }); return; }
        dec.push({ n: UNA.m.get(s) });
      });
      /* 1-12-2026: si ninguna imagen de la hoja puede salir (todas ya salieron y su escena no tiene otro momento), la hoja se queda como estaba */
      if (!dec.some(function (d) { return d.s; })) return h;
      var web = modo === 'web' && WEB && ctx && ctx.pages === WEB.pages, i = 0;
      return h.replace(RE_IMG, function (tag, s) {
        var d = dec[i++]; if (!d) return tag;
        if (!d.s) return '<div style="font-size:.85em;font-style:italic;opacity:.75;padding:2mm 0;text-align:center">' + (d.n === pg.num ? 'Igual que la imagen de arriba' : 'Igual que la imagen de la pág. ' + d.n) + '</div>';
        var t = d.s === s ? tag : tag.split(s).join(d.s), e = d.x && d.x.e;
        if (web && e && e.anim && !/data-rc-img=/.test(t)) {
          var ref = refAnim(e.anim, ctx);
          if (typeof ref === 'string' && ref.charAt(0) === '@') t = '<img data-an="' + ref + '" data-an-v="' + esc(e.vista || '') + '" data-an-t="' + esc(String(e.t || '')) + '" data-an-s="' + esc(String(e.texto || '')) + '" title="▶ Toca para ver la animación con voz"' + t.slice(4);
        }
        return t;
      });
    }
  });
  if (ED && ED.documento && !ED.__peluUnaImg) {
    ED.__peluUnaImg = 1;
    ['documento', 'epub'].forEach(function (f) {
      var orig = ED[f]; if (typeof orig !== 'function') return;
      ED[f] = function (res) { var ant = UNA; UNA = unaVezDe(res); try { return orig.apply(this, arguments); } finally { UNA = ant; } };
    });
  }
  /* se engancha al final, después de la galería, las técnicas animadas, las guías 3D y los diagramas */
  function engancharLibro() {
    if (!ED || ED.__peluReceta) return true;
    if (!ED.__peluGal) return false;
    ED.__peluReceta = 1;
    var ens = ED.ensamblar;
    ED.ensamblar = function () { var r = ens.apply(this, arguments); try { libro(r); } catch (e) { console.warn('Receta · libro', e); } return r; };
    return true;
  }
  if (!engancharLibro()) (function espera(n) { if (!engancharLibro() && n < 200) setTimeout(function () { espera(n + 1); }, 300); })(0);

  window.EU_PELU_RECETA = { R: R, curso: curso, pasos: pasos, hojas: hojas, transiciones: transiciones, libro: libro, variantes: { candidatos: candidatos, firma: firmaV } };
})();
