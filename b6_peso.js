/* b6_peso.js — menos peso sin perder calidad (window.EU_PESO). 30-11-2026, Fátima: «que los libros de 300 o 600 hojas no
   tengan tanto peso para Hotmart; la vista previa ya tiene la función de quitar el peso pero no funciona bien».
   Medido en Peluquería Intermedio 300 hojas (456 págs.): el curso eran 144 MB (120 de animaciones) y el libro interactivo
   133 MB (76 de las animaciones de «Ver la clase»); al medir el paquete se caía la pestaña.
   1 · Animaciones compactas (solo en lo que se guarda: curso y libro interactivo; la app no cambia):
       – los tiempos de cada trazo con 4 decimales (antes 15; la diferencia son milésimas de segundo);
       – las coordenadas de cada trazo (p, pl, f) en un texto corto: diferencias entre puntos, a medio píxel del lienzo
         1280×720 (en pantalla el dibujo sale igual). Empieza por «~».
       Cada salida lleva el lector EU_DESEMPACA, que las vuelve a convertir en números antes de dibujar.
   2 · Imágenes repetidas una sola vez: en el libro (imprimible e interactivo, todas las materias) una imagen que aparece
       varias veces se guarda una vez al final y cada <img> la toma de ahí al abrir el archivo. No cambia su calidad ni su tamaño.
   3 · (en b6_curso_premium.js y b6_vista_previa.js) el paquete anota el tamaño de cada archivo al guardarlo, así la vista
       previa no abre todo el ZIP para medirlo. Cargar al final de la lista diferida. */
(function () {
  'use strict';
  var AL = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', Q = 2;   /* Q = 2: medio píxel */

  /* ── 1 · animaciones ── */
  function esCoord(a) {
    if (!Array.isArray(a) || a.length < 4) return false;
    var mx = 0; for (var i = 0; i < a.length; i++) { if (typeof a[i] !== 'number' || !isFinite(a[i])) return false; var w = Math.abs(a[i]); if (w > mx) mx = w; }
    return mx > 50;   /* el mismo criterio de antes: solo arrays en píxeles */
  }
  /* texto corto: «~» = diferencia con el punto anterior; «^» + paso + orden = diferencia con lo que predicen los puntos
     anteriores del mismo eje (paso 2 = x,y; paso 4 = fotogramas de mechón x1,y1,x2,y2). Se guarda la versión más corta. */
  function num(z, o) { do { var c = z % 32; z = Math.floor(z / 32); o.push(AL.charAt(z ? c + 32 : c)); } while (z); }
  function codCon(a, st, ord) {
    var o = [], q = a.map(function (v) { return Math.round(v * Q); });
    for (var i = 0; i < q.length; i++) {
      var pr = ord === 0 ? (i ? q[i - 1] : 0) : ord === 1 || i < 2 * st ? (i >= st ? q[i - st] : 0) : 2 * q[i - st] - q[i - 2 * st];
      var d = q[i] - pr; num(d < 0 ? -2 * d - 1 : 2 * d, o);
    }
    return (ord === 0 ? '~' : '^' + st + ord) + o.join('');
  }
  function cod(a, st) {
    var m = codCon(a, st || 2, 0);
    [1, 2].forEach(function (ord) { var c = codCon(a, st || 2, ord); if (c.length < m.length) m = c; });
    return m;
  }
  function esFrames(v) {
    if (!Array.isArray(v) || !v.length) return false;
    for (var i = 0; i < v.length; i++) if (!Array.isArray(v[i]) || v[i].length !== 4 || !v[i].every(function (n) { return typeof n === 'number' && isFinite(n); })) return false;
    var mx = 0; v.forEach(function (f) { f.forEach(function (n) { var w = Math.abs(n); if (w > mx) mx = w; }); }); return mx > 50;
  }
  function t4(v) {   /* 4 decimales, sin cruzar 0 ni 1 (un trazo que se quita en 0,99996 no puede quedar en 1: se vería en el último fotograma) */
    if (typeof v !== 'number') return v; var r = Math.round(v * 1e4) / 1e4;
    if (v < 1 && r >= 1) r = 0.9999; if (v > 0 && r <= 0) r = 0.0001; if (v > 1 && r <= 1) r = 1.0001; return r;
  }
  /* reemplazo para JSON.stringify: deja el objeto original intacto */
  function reemplazo(k, v) {
    if ((k === 'p' || k === 'pl') && esCoord(v)) return cod(v);
    if (k === 'f' && esFrames(v)) return cod([].concat.apply([], v), 4);   /* todos los fotogramas en un solo texto */
    if (k === 'f' && Array.isArray(v) && v.length && Array.isArray(v[0])) return v.map(function (x) { return esCoord(x) ? cod(x) : x; });
    if (k === 't' && Array.isArray(v) && v.length <= 3) return v.map(t4);
    if (k === 'x' || k === 'x2') return t4(v);
    return v;
  }
  /* copia compacta de una animación (las escenas de la app comparten estos objetos: no se tocan) */
  function empaca(A) {
    if (!A || typeof A !== 'object' || !Array.isArray(A.tr) || A.pk) return A;
    var o = {}; Object.keys(A).forEach(function (k) { o[k] = A[k]; });
    o.tr = A.tr.map(function (T) { if (!T || typeof T !== 'object') return T; var c = {}; Object.keys(T).forEach(function (k) { c[k] = reemplazo(k, T[k]); }); return c; });
    o.pk = 1; return o;
  }
  /* lector que va dentro del curso y del libro interactivo (se serializa: sin nada de fuera) */
  function EU_DESEMPACA(A) {
    if (!A || typeof A !== 'object') return A;
    var B = EU_DESEMPACA.B;
    if (!B) { B = EU_DESEMPACA.B = {}; var s = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'; for (var i = 0; i < 64; i++) B[s.charCodeAt(i)] = i; }
    function u(q) {
      if (typeof q !== 'string') return q;
      var h = q.charAt(0), st = 2, ord = 0, j = 1; if (h === '^') { st = +q.charAt(1); ord = +q.charAt(2); j = 3; } else if (h !== '~') return q;
      var o = [], n, m, c, i = 0, pr;
      while (j < q.length) {
        n = 0; m = 1; do { c = B[q.charCodeAt(j++)]; n += (c & 31) * m; m *= 32; } while (c & 32);
        pr = ord === 0 ? (i ? o[i - 1] : 0) : ord === 1 || i < 2 * st ? (i >= st ? o[i - st] : 0) : 2 * o[i - st] - o[i - 2 * st];
        o.push(pr + (n % 2 ? -(n + 1) / 2 : n / 2)); i++;
      }
      for (i = 0; i < o.length; i++) o[i] /= 2;
      return o;
    }
    function una(a) {
      if (!a || !a.tr) return; a.pk = 0;
      a.tr.forEach(function (T) { if (!T) return; if (typeof T.p === 'string') T.p = u(T.p); if (typeof T.pl === 'string') T.pl = u(T.pl); if (typeof T.f === 'string') { var g = u(T.f), fr = []; for (var r = 0; r + 3 < g.length; r += 4) fr.push(g.slice(r, r + 4)); T.f = fr; } else if (T.f && T.f.map) T.f = T.f.map(u); });
    }
    if (Array.isArray(A.tr)) una(A); else Object.keys(A).forEach(function (k) { una(A[k]); });
    return A;
  }
  var lector = 'window.EU_DESEMPACA=' + EU_DESEMPACA.toString() + ';';

  /* ── 2 · imágenes repetidas una sola vez dentro de un HTML ── */
  function huella(s) {   /* muestra repartida por toda la imagen + largo; la igualdad se comprueba entera */
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57, paso = Math.max(1, Math.floor(s.length / 512));
    for (var i = 0; i < s.length; i += paso) { var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    return s.length + ':' + (h1 >>> 0) + ':' + (h2 >>> 0);
  }
  function zonasNo(h) {   /* <script> y <template>: ahí no se cambia nada */
    var z = [], re = /<(script|template)\b[^>]*>/gi, m;
    while ((m = re.exec(h))) { var fin = h.indexOf('</' + m[1].toLowerCase(), re.lastIndex); if (fin < 0) fin = h.length; z.push([m.index, fin]); re.lastIndex = fin; }
    return z;
  }
  function unaImagen(h) {
    if (typeof h !== 'string' || h.length < 1e6 || h.indexOf('data-eu-im=') >= 0) return h;
    var no = zonasNo(h), dentro = function (i) { for (var k = 0; k < no.length; k++) if (i >= no[k][0] && i < no[k][1]) return true; return false; };
    var re = /(<img\b[^>]*?\s)src="(data:image\/[a-z+]+;base64,[A-Za-z0-9+\/=]{3000,})"/g, m, vistas = {}, rep = [];
    while ((m = re.exec(h))) {
      if (dentro(m.index)) continue;
      var s = m[2], k = huella(s), e = vistas[k];
      if (!e) vistas[k] = e = { s: s, n: 0, i: -1 }; else if (e.s !== s) continue;
      e.n++; rep.push({ a: m.index + m[1].length, b: m.index + m[0].length, e: e });
    }
    var lista = [], out = [], pos = 0, ahorro = 0;
    rep.forEach(function (r) {
      if (r.e.n < 2) return;
      if (r.e.i < 0) { r.e.i = lista.length; lista.push(r.e.s); } else ahorro += r.e.s.length;
      out.push(h.slice(pos, r.a), 'data-eu-im="' + r.e.i + '"'); pos = r.b;
    });
    if (!lista.length) return h;
    out.push(h.slice(pos)); h = out.join('');
    var sc = '<script>(function(){var I=[' + lista.map(function (s) { return '"' + s + '"'; }).join(',') + '];' +
      '[].forEach.call(document.querySelectorAll("img[data-eu-im]"),function(e){e.src=I[+e.getAttribute("data-eu-im")]})})();<\/script>';
    var kb = h.lastIndexOf('</body>'); h = kb > 0 ? h.slice(0, kb) + sc + h.slice(kb) : h + sc;
    PESO.ultimo = { imagenes: lista.length, ahorro: ahorro };
    return h;
  }
  function enganchar() {
    var ED = window.EU_EDITORIAL; if (!ED || !ED.documento) return false; if (ED.__peso) return true;
    ED.__peso = 1; var doc0 = ED.documento;
    ED.documento = function (res, modo) {
      var h = doc0.apply(this, arguments);
      if ((modo === 'print' || modo === 'web') && !(res && res.C && res.C.cfg && res.C.cfg.acab && res.C.cfg.acab.unaImagen === 'no')) { try { h = unaImagen(h); } catch (e) { console.warn('EU_PESO', e); } }
      return h;
    };
    return true;
  }
  var PESO = window.EU_PESO = { empaca: empaca, reemplazo: reemplazo, lector: lector, desempaca: EU_DESEMPACA, unaImagen: unaImagen, cod: cod };
  if (!enganchar()) (function espera(n) { if (!enganchar() && n < 200) setTimeout(function () { espera(n + 1); }, 300); })(0);
})();
