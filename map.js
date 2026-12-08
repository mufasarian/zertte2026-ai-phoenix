'use strict';

function init() {
  if (!window.THREE || !window.QalaNavigation) {
    const error = document.getElementById('err');
    error.textContent =
      'Карта файлдары жүктелмеді. Архивті толық ашып, index.html файлын қайта жүктеңіз.';
    error.hidden = false;
    return;
  }
  var SC = 0.04,
    KM = 1 / 75,
    X = function (p) {
      return (p[0] - 580) * SC;
    },
    Z = function (p) {
      return (p[1] - 400) * SC;
    };
  var ns = 7;
  function nr() {
    ns = (ns * 16807) % 2147483647;
    return ns / 2147483647;
  }

  /* Көшелер графы */
  var SD = [
    [
      'tkt',
      'Ташкентский тракт',
      0.5,
      [-340, 512, -210, 488, -60, 462, -20, 450],
      [-200, 486],
    ],
    [
      'ray',
      'Райымбек даңғылы',
      0.5,
      [
        -20, 450, 190, 362, 300, 318, 415, 257, 475, 259, 520, 241, 575, 215,
        700, 170, 820, 152, 960, 140, 962, 122, 965, 94, 1006, 85, 1043, 48,
        1045, 14, 1085, 34, 1127, 20,
      ],
      [640, 192],
    ],
    [
      'kul',
      'Құлжа трактісі',
      0.5,
      [
        1127, 20, 1136, -8, 1164, -55, 1201, -69, 1257, -138, 1312, -185, 1339,
        -230,
      ],
      [1262, -132],
    ],
    [
      'tal',
      'Талғар трактісі',
      0.42,
      [1127, 20, 1220, -8, 1368, -59, 1526, -114, 1609, -124, 1735, -143],
      [1450, -88],
    ],
    [
      'rys',
      'Рысқұлов даңғылы',
      0.5,
      [
        -115, 357, -60, 342, -20, 330, 100, 300, 190, 272, 215, 262, 345, 210,
        515, 132, 620, 85, 690, 50, 757, -17, 807, -38, 895, -57, 960, -39,
        1006, -44, 1080, -63, 1145, -70, 1190, -66,
      ],
      [430, 171],
    ],
    [
      'sai',
      'Саин көшесі',
      0.38,
      [
        135, -20, 160, 120, 190, 215, 215, 262, 195, 350, 205, 410, 235, 500,
        290, 590, 340, 670, 385, 740, 430, 775, 500, 792, 560, 794,
      ],
      [178, 160],
    ],
    [
      'tol',
      'Төле би көшесі',
      0.4,
      [
        -100, 542, -10, 522, 80, 472, 140, 432, 205, 410, 330, 348, 450, 324,
        560, 318, 700, 312, 870, 292, 1000, 278, 1090, 266,
      ],
      [640, 306],
    ],
    [
      'zhu',
      'Жұбанов көшесі',
      0.2,
      [160, 500, 235, 490, 330, 458, 425, 438, 535, 428],
      [300, 470],
    ],
    [
      'aba',
      'Абай даңғылы',
      0.5,
      [
        -75, 710, 90, 662, 205, 607, 330, 545, 385, 492, 440, 448, 520, 420,
        690, 410, 840, 400, 945, 385, 1030, 372,
      ],
      [770, 404],
    ],
    [
      'roz',
      'Розыбакиев көшесі',
      0.5,
      [
        480, -100, 487, 0, 490, 100, 505, 245, 520, 330, 525, 420, 540, 560,
        548, 700, 550, 810,
      ],
      [538, 520],
    ],
    [
      'nav',
      'Навои көшесі',
      0.22,
      [443, 440, 465, 530, 480, 620, 495, 705, 505, 810],
      [484, 660],
    ],
    [
      'zha',
      'Жароков көшесі',
      0.3,
      [572, 300, 585, 430, 592, 520, 600, 600, 620, 700, 632, 790],
      [606, 640],
    ],
    [
      'sat',
      'Сәтбаев көшесі',
      0.3,
      [430, 468, 520, 447, 700, 437, 830, 430, 945, 420, 1030, 412],
      [860, 426],
    ],
    [
      'tim',
      'Тимирязев көшесі',
      0.22,
      [455, 540, 540, 535, 650, 530, 780, 522, 900, 512, 995, 498],
      [700, 528],
    ],
    [
      'alf',
      'Әл-Фараби даңғылы',
      0.45,
      [560, 800, 640, 735, 700, 680, 760, 610, 850, 522, 960, 500, 990, 505],
      [705, 680],
    ],
    [
      'dos',
      'Достық даңғылы',
      0.45,
      [
        960, 140, 948, 260, 942, 385, 962, 470, 990, 560, 1020, 640, 1065, 720,
        1110, 800,
      ],
      [1020, 640],
    ],
    [
      'zhe',
      'Желтоқсан көшесі',
      0.35,
      [815, 110, 822, 200, 828, 300, 835, 430, 850, 525, 862, 560],
      [828, 250],
    ],
    [
      'sha',
      'Шаляпин көшесі',
      0.22,
      [-20, 725, 110, 700, 230, 680, 330, 620, 385, 560],
      [170, 702],
    ],
    [
      'zhd',
      'Жандосов көшесі',
      0.3,
      [
        250, 740, 330, 700, 400, 650, 450, 590, 480, 560, 560, 492, 640, 465,
        705, 430,
      ],
      [360, 678],
    ],
    [
      'ash',
      'Әшімов көшесі',
      0.2,
      [88, 688, 90, 727, 130, 802, 165, 850],
      [128, 790],
    ],
    ['mon', 'Мөңке би көшесі', 0.2, [-30, 117, 60, 67, 80, 52], [10, 92]],
    [
      'far',
      'Ф. Оңғарсынова көшесі',
      0.2,
      [-30, 112, -15, 252, 5, 407, 12, 440],
      [-12, 200],
    ],
    [
      'sei',
      'Сейфуллин даңғылы',
      0.35,
      [779, 118, 784, 252, 788, 418, 806, 511],
      [786, 290],
    ],
    [
      'sun',
      'Сүйінбай даңғылы',
      0.35,
      [933, -230, 919, -175, 891, -63, 877, 20, 882, 85, 889, 140, 905, 168],
      [884, 40],
    ],
    [
      'jan',
      'Жансүгіров көшесі',
      0.35,
      [775, -230, 789, -118, 807, -38, 814, 12, 822, 70, 826, 120, 828, 160],
      [792, -110],
    ],
    [
      'mag',
      'Шығыс айналма жолы (ВОАД)',
      0.4,
      [
        978, 511, 1007, 437, 1017, 372, 1054, 312, 1099, 270, 1110, 205, 1115,
        140, 1127, 18,
      ],
      null,
    ],
  ];

  var NM = {};
  SD.forEach(function (s) {
    NM[s[0]] = s[1];
    s.P = [];
    for (var i = 0; i < s[3].length; i += 2) s.P.push([s[3][i], s[3][i + 1]]);
    s.cum = [0];
    for (i = 1; i < s.P.length; i++)
      s.cum[i] =
        s.cum[i - 1] +
        Math.hypot(s.P[i][0] - s.P[i - 1][0], s.P[i][1] - s.P[i - 1][1]);
    s.ev = [];
  });

  /* Ориентирлер + Жедел жәрдем / Өрт бөлімдері */
  var LM = [
    ['bsmp', '🏥 Қалалық жедел жәрдем (БСМП)', 760, 340, 'hosp'],
    ['fire1', '🚒 Өрт сөндіру бөлімі №1', 640, 260, 'fire'],
    ['hosp7', '🏥 №7 Аурухана (Қалқаман)', 110, 480, 'hosp'],
    ['dent', 'Elit Dent (стоматология)', 512, 435, 'dent'],
    ['arena', 'Almaty Arena', 78, 225, 'b', 0.5, 2.2],
    ['bus', 'Сайран автовокзалы', 360, 398, 'b', 0.5, 1.4],
    ['sar', 'Метро Сарыарқа', 330, 548, 'm'],
    ['bau', 'Метро Б. Момышұлы', 205, 607, 'm'],
    ['ala', 'Метро Алатау', 572, 414, 'm'],
    ['tea', 'М. Әуезов театры', 687, 408, 'm'],
    ['bai', 'Метро Байқоңыр', 757, 398, 'm'],
    ['abm', 'Метро Абай', 882, 386, 'm'],
    ['m2', 'Метро', 879, 307, 'm'],
    ['m3', 'Метро', 872, 232, 'm'],
    ['m4', 'Метро', 385, 492, 'm'],
    ['rail', 'Алматы-2 т/ж вокзалы', 828, 122, 'b', 0.7, 1.8],
    ['mos', 'Орталық мешіт', 917, 180, 'mosque'],
    ['cel', 'Целинный', 766, 352, 'b', 0.8, 1.8],
    ['mus', 'Орталық музей', 900, 458, 'b', 0.7, 1.8],
    ['mega', 'Mega Center', 538, 742, 'b', 1.1, 2],
    ['kok', 'Көктөбе', 1057, 505, 'hill'],
    ['halyk', 'Halyk Arena', 1127, 22, 'b', 0.5, 1.6],
    ['alem', 'Alem Park', -85, 707, 'park'],
    ['pres', 'Тұңғыш Президент саябағы', 503, 862, 'park'],
    ['v1', 'Көксай', -195, 257, 't'],
    ['v2', 'Іргелі', -260, 424, 't'],
    ['v3', 'Абай', -245, 682, 't'],
    ['v4', 'Жаңатұрмыс', -215, 849, 't'],
    ['v5', 'Бесағаш', 1368, 13, 't'],
    ['v6', 'Жетісу ауд.', 659, 8, 't'],
    ['v7', 'Алмалы ауд.', 710, 285, 't'],
    ['v8', 'Абылағазы ө.', 1085, 74, 't'],
  ];
  var NS = [
    'bsmp',
    'fire1',
    'hosp7',
    'halyk',
    'mega',
    'arena',
    'bus',
    'dent',
    'rail',
    'mos',
    'mus',
    'kok',
    'pres',
    'sar',
    'bau',
    'ala',
    'tea',
    'abm',
    'alem',
    'v2',
    'v5',
  ];

  /* Граф құру */
  var N = [];
  function nodeAt(p, k) {
    for (var i = 0; i < N.length; i++)
      if (Math.hypot(N[i].p[0] - p[0], N[i].p[1] - p[1]) < 7) {
        N[i].k[k] = 1;
        return i;
      }
    N.push({
      id: N.length,
      p: p,
      k: (function () {
        var o = {};
        o[k] = 1;
        return o;
      })(),
    });
    return N.length - 1;
  }
  function inter(a, b, c, d) {
    var r = [b[0] - a[0], b[1] - a[1]],
      s = [d[0] - c[0], d[1] - c[1]],
      den = r[0] * s[1] - r[1] * s[0];
    if (Math.abs(den) < 1e-9) return null;
    var t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den,
      u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
    if (t < -0.001 || t > 1.001 || u < -0.001 || u > 1.001) return null;
    return [a[0] + t * r[0], a[1] + t * r[1]];
  }
  var i, j;
  for (i = 0; i < SD.length; i++)
    for (j = i + 1; j < SD.length; j++) {
      var A = SD[i],
        B = SD[j];
      for (var a = 0; a < A.P.length - 1; a++)
        for (var b = 0; b < B.P.length - 1; b++) {
          var p = inter(A.P[a], A.P[a + 1], B.P[b], B.P[b + 1]);
          if (!p) continue;
          var n = nodeAt(p, A[0]);
          N[n].k[B[0]] = 1;
          A.ev.push({
            s: A.cum[a] + Math.hypot(p[0] - A.P[a][0], p[1] - A.P[a][1]),
            n: n,
          });
          B.ev.push({
            s: B.cum[b] + Math.hypot(p[0] - B.P[b][0], p[1] - B.P[b][1]),
            n: n,
          });
        }
    }
  var E = [],
    SG = [];
  SD.forEach(function (s) {
    var L = s.cum[s.cum.length - 1];
    s.ev.push(
      { s: 0, n: nodeAt(s.P[0], s[0]) },
      { s: L, n: nodeAt(s.P[s.P.length - 1], s[0]) },
    );
    s.ev.sort(function (u, v) {
      return u.s - v.s;
    });
    var ev = [];
    s.ev.forEach(function (e) {
      var l = ev[ev.length - 1];
      if (!l || (l.n != e.n && e.s - l.s > 2)) ev.push(e);
    });
    for (var q = 1; q < ev.length; q++) {
      var e1 = ev[q - 1],
        e2 = ev[q],
        pts = [N[e1.n].p];
      for (var v = 0; v < s.P.length; v++)
        if (s.cum[v] > e1.s + 0.5 && s.cum[v] < e2.s - 0.5) pts.push(s.P[v]);
      pts.push(N[e2.n].p);
      E.push({
        id: E.length,
        a: e1.n,
        b: e2.n,
        nm: s[1],
        key: s[0],
        base: s[2],
        km: (e2.s - e1.s) * KM,
        nz: nr() - 0.5,
        c: 0,
        path: pts.map(function (p) {
          return new THREE.Vector3(X(p), 0.2, Z(p));
        }),
      });
    }
  });
  N.forEach(function (n) {
    n.x = X(n.p);
    n.z = Z(n.p);
    n.name = Object.keys(n.k)
      .slice(0, 2)
      .map(function (x) {
        return NM[x];
      })
      .join(' – ');
  });
  function nodeNear(px, py) {
    var b = 0,
      d = 1e9;
    N.forEach(function (n, i) {
      var dd = Math.hypot(n.p[0] - px, n.p[1] - py);
      if (dd < d) {
        d = dd;
        b = i;
      }
    });
    return b;
  }
  function lm(id) {
    for (var i = 0; i < LM.length; i++) if (LM[i][0] == id) return LM[i];
  }
  var ST = nodeNear(760, 340),
    EN = nodeNear(1127, 22);
  var C0 = [700, 300];
  E.forEach(function (e) {
    var pa = N[e.a].p,
      pb = N[e.b].p;
    e.mx = (pa[0] + pb[0]) / 2;
    e.my = (pa[1] + pb[1]) / 2;
    var d = Math.hypot(e.mx - C0[0], e.my - C0[1]);
    e.hot = Math.exp((-d * d) / (2 * 230 * 230));
  });

  /* Three.js сахна */
  var R;
  try {
    R = new THREE.WebGLRenderer({
      canvas: document.getElementById('c'),
      antialias: true,
    });
  } catch (err) {
    var eb = document.getElementById('err');
    eb.textContent =
      'Бұл браузерде WebGL қолжетімсіз. Демо үшін WebGL қолдайтын браузерді ашыңыз немесе презентациядағы суреттерді көрсетіңіз.';
    eb.hidden = false;
    return;
  }
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  var S = new THREE.Scene();
  S.background = new THREE.Color(0xf2eee3);
  S.fog = new THREE.Fog(0xf2eee3, 95, 260);
  var C = new THREE.PerspectiveCamera(50, 1, 0.1, 400);
  S.add(new THREE.AmbientLight(0xffffff, 0.78));
  var dl = new THREE.DirectionalLight(0xffffff, 0.62);
  dl.position.set(-30, 45, 25);
  S.add(dl);
  var seed = 11;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  var g = new THREE.Mesh(
    new THREE.PlaneGeometry(520, 300),
    new THREE.MeshLambertMaterial({ color: 0xefe9d9 }),
  );
  g.rotation.x = -Math.PI / 2;
  g.position.y = -0.05;
  S.add(g);
  var mg = new THREE.PlaneGeometry(520, 36, 160, 14),
    mp = mg.attributes.position,
    col = [];
  for (i = 0; i < mp.count; i++) {
    var x = mp.getX(i),
      y = mp.getY(i),
      h = Math.max(0, (18 - y) / 36),
      z =
        Math.pow(h, 1.6) *
          17 *
          (0.55 +
            0.45 * Math.abs(Math.sin(x * 0.11) * Math.cos(x * 0.047 + 1))) +
        Math.sin(x * 0.4 + y) * 0.4 * h;
    mp.setZ(i, z);
    var sn = Math.min(1, z > 10 ? (z - 10) / 5 : 0);
    col.push(
      0.7 + sn * 0.28 - h * 0.2,
      0.82 + sn * 0.16 - h * 0.2,
      0.62 + sn * 0.34,
    );
  }
  mg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  mg.computeVertexNormals();
  var mt = new THREE.Mesh(
    mg,
    new THREE.MeshLambertMaterial({ vertexColors: true }),
  );
  mt.rotation.x = -Math.PI / 2;
  mt.position.set(0, 0, 37.5);
  S.add(mt);
  for (var k = 0; k < 60; k++) {
    var hx = 27 + rnd() * 30,
      hz = -9 + rnd() * 34,
      hr = 2 + rnd() * 3,
      hh2 = 1.5 + rnd() * 4.5,
      cn = new THREE.Mesh(
        new THREE.ConeGeometry(hr, hh2, 7),
        new THREE.MeshPhongMaterial({
          color: rnd() < 0.3 ? 0xe6eadb : 0xbcd49c,
          flatShading: true,
          shininess: 0,
          specular: 0x000000,
        }),
      );
    cn.position.set(hx, hh2 / 2, hz);
    S.add(cn);
  }
  function flat(px, py, r, c, hh, sz) {
    var m = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, hh || 0.04, 32),
      new THREE.MeshLambertMaterial({ color: c }),
    );
    m.scale.z = sz || 1;
    m.position.set(X([px, py]), (hh || 0.04) / 2, Z([px, py]));
    S.add(m);
  }
  flat(375, 392, 1.2, 0xa9d3ee, 0.06, 1.9);
  flat(678, 577, 2.3, 0xcfe4b3, 0.05);
  flat(560, 374, 0.8, 0xcfe4b3, 0.05);
  flat(900, 245, 1, 0xcfe4b3, 0.05);
  flat(305, 517, 0.9, 0xcfe4b3, 0.05);
  flat(40, 752, 1.8, 0xcfe4b3, 0.05);
  flat(-85, 707, 1.6, 0xcfe4b3, 0.05);
  flat(503, 862, 2, 0xcfe4b3, 0.05);
  flat(1090, 300, 2.2, 0xd9e6bd, 0.05);
  flat(1050, 380, 1.6, 0xdfe6c4, 0.05);

  var EG = new THREE.Group(),
    RG = new THREE.Group(),
    NG = new THREE.Group(),
    IG = new THREE.Group();
  S.add(EG, RG, NG, IG);
  var MC = {};
  function mat(c) {
    return MC[c] || (MC[c] = new THREE.MeshBasicMaterial({ color: c }));
  }
  function seg(A, B, t, y, color, gp, hh) {
    var L = Math.hypot(A.x - B.x, A.z - B.z);
    if (L < 0.001) return;
    var m = new THREE.Mesh(new THREE.BoxGeometry(L, hh || t, t), mat(color));
    m.position.set((A.x + B.x) / 2, y, (A.z + B.z) / 2);
    m.rotation.y = -Math.atan2(B.z - A.z, B.x - A.x);
    gp.add(m);
  }
  function pth(pts, t, y, c, gp) {
    for (var i = 1; i < pts.length; i++)
      seg(pts[i - 1], pts[i], t, y, c, gp, 0.03);
  }
  var DG = new THREE.Group();
  S.add(DG);
  [455, 600, 640, 675, 720, 765, 800, 860, 905, 925].forEach(function (x) {
    pth(
      [
        new THREE.Vector3(X([x, 215]), 0, Z([x, 215])),
        new THREE.Vector3(X([x, 520]), 0, Z([x, 520])),
      ],
      0.07,
      0.04,
      0xfbe6b0,
      DG,
    );
  });
  [240, 265, 288, 345, 365, 470, 495, 520].forEach(function (y) {
    pth(
      [
        new THREE.Vector3(X([440, y]), 0, Z([440, y])),
        new THREE.Vector3(X([960, y]), 0, Z([960, y])),
      ],
      0.07,
      0.04,
      0xfbe6b0,
      DG,
    );
  });
  E.forEach(function (e) {
    for (var i = 1; i < e.path.length; i++)
      SG.push([e.path[i - 1].x, e.path[i - 1].z, e.path[i].x, e.path[i].z]);
  });

  let TR = true;
  function colr(e) {
    if (e.id === scenario.incident?.id) return 0x7f1d1d;
    if (TR) {
      var c = e.c;
      return c < 0.42 ? 0x2fbf5b : c < 0.66 ? 0xffc21a : 0xe5322d;
    }
    return e.base >= 0.45 ? 0xf8a43a : e.base >= 0.3 ? 0xfbbf5a : 0xfcd98a;
  }
  function draw() {
    clr(EG);
    E.forEach(function (e) {
      pth(
        e.path,
        e.base >= 0.45 ? 0.3 : e.base >= 0.3 ? 0.2 : 0.14,
        0.12,
        colr(e),
        EG,
      );
    });
    drawIncident();
  }
  function drawIncident() {
    for (const child of IG.children) child.material.dispose();
    clr(IG);
    const edge = scenario.incident;
    if (!edge) return;
    const dot = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.75, 0),
      new THREE.MeshBasicMaterial({
        color: 0x7f1d1d,
        depthTest: false,
        depthWrite: false,
      }),
    );
    const mid = edge.path[Math.floor(edge.path.length / 2)];
    if (edge.path.length === 2)
      dot.position.lerpVectors(edge.path[0], edge.path[1], 0.5);
    else dot.position.copy(mid);
    dot.position.y = 1.2;
    dot.renderOrder = 2;
    IG.add(dot);
  }

  var nmat = new THREE.MeshBasicMaterial({
      color: 0x1b2a4a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
    hmat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
    ng = new THREE.SphereGeometry(0.32, 10, 8),
    hg = new THREE.SphereGeometry(0.85, 8, 6),
    nm = [];
  N.forEach(function (n) {
    var m = new THREE.Mesh(ng, nmat);
    m.position.set(n.x, 0.3, n.z);
    NG.add(m);
    var h = new THREE.Mesh(hg, hmat);
    h.position.set(n.x, 0.3, n.z);
    h.userData.id = n.id;
    NG.add(h);
    nm.push(h);
  });
  function lbl(t, x, y, z, sz, c) {
    var cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 80;
    var q = cv.getContext('2d');
    q.font = '600 32px sans-serif';
    q.textAlign = 'center';
    q.lineJoin = 'round';
    q.lineWidth = 9;
    q.strokeStyle = 'rgba(255,255,255,.92)';
    q.strokeText(t, 256, 50);
    q.fillStyle = c;
    q.fillText(t, 256, 50);
    var s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(cv),
        transparent: true,
        depthTest: false,
      }),
    );
    s.position.set(x, y, z);
    s.scale.set(sz * 6.4, sz, 1);
    S.add(s);
  }
  function ico(t, bg, x, z, sz, y) {
    var cv = document.createElement('canvas');
    cv.width = cv.height = 96;
    var q = cv.getContext('2d');
    q.fillStyle = bg;
    q.beginPath();
    q.arc(48, 48, 40, 0, 7);
    q.fill();
    q.lineWidth = 7;
    q.strokeStyle = '#fff';
    q.stroke();
    q.font = 'bold 44px sans-serif';
    q.textAlign = 'center';
    q.textBaseline = 'middle';
    q.fillStyle = '#fff';
    q.fillText(t, 48, 52);
    var s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(cv),
        transparent: true,
        depthTest: false,
      }),
    );
    s.position.set(x, y || 0.9, z);
    s.scale.set(sz, sz, 1);
    S.add(s);
  }
  SD.forEach(function (s) {
    if (s[4]) lbl(s[1], X(s[4]), 0.5, Z(s[4]), 0.68, '#5a4f38');
  });
  function box(px, py, w, d, h, c) {
    var m = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshLambertMaterial({ color: c }),
    );
    m.position.set(X([px, py]), h / 2, Z([px, py]));
    S.add(m);
  }
  LM.forEach(function (l) {
    var x = X([l[2], l[3]]),
      z = Z([l[2], l[3]]),
      t = l[4];
    if (t == 'b') {
      box(l[2], l[3], l[6], l[6] * 0.7, l[5], 0xffffff);
      lbl(l[1], x, l[5] + 0.9, z, 0.75, '#3d3a30');
    } else if (t == 'm') {
      ico('M', '#d92b2b', x, z, 0.85, 0.8);
      if (l[1] != 'Метро') lbl(l[1], x, 1.6, z, 0.6, '#9b1d1d');
    } else if (t == 'hosp') {
      ico('✚', '#e02424', x, z, 1.35, 1.4);
      lbl(l[1], x, 2.6, z, 0.75, '#b91c1c');
    } else if (t == 'fire') {
      ico('🔥', '#ea580c', x, z, 1.35, 1.4);
      lbl(l[1], x, 2.6, z, 0.75, '#c2410c');
    } else if (t == 'dent') {
      ico('🦷', '#1d1d1d', x, z, 1.2, 1.3);
      lbl(l[1], x, 2.4, z, 0.72, '#111');
    } else if (t == 'mosque') {
      box(l[2], l[3], 1.6, 1.6, 0.6, 0xfaf8f2);
      var d = new THREE.Mesh(
        new THREE.SphereGeometry(0.6, 16, 10),
        new THREE.MeshLambertMaterial({ color: 0xcfe9d8 }),
      );
      d.position.set(x, 0.8, z);
      S.add(d);
      lbl(l[1], x, 2, z, 0.75, '#3d3a30');
    } else if (t == 'hill') {
      var h = new THREE.Mesh(
        new THREE.ConeGeometry(2.2, 2, 18),
        new THREE.MeshLambertMaterial({ color: 0xc4dba5 }),
      );
      h.position.set(x, 1, z);
      S.add(h);
      var tw = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.12, 3, 8),
        new THREE.MeshBasicMaterial({ color: 0x8a8470 }),
      );
      tw.position.set(x, 3.4, z);
      S.add(tw);
      lbl(l[1], x, 5.3, z, 0.85, '#3d3a30');
    } else if (t == 'park') lbl(l[1], x, 0.8, z, 0.8, '#3f7a34');
    else if (t == 't') lbl(l[1], x, 0.6, z, l[0] == 'v7' ? 1.1 : 1, '#9a937d');
  });

  /* 3D Ғимараттар */
  var tc = document.createElement('canvas');
  tc.width = tc.height = 64;
  var tq = tc.getContext('2d');
  tq.fillStyle = '#ebe8df';
  tq.fillRect(0, 0, 64, 64);
  for (var wy = 0; wy < 2; wy++)
    for (var wx = 0; wx < 2; wx++) {
      tq.fillStyle = (wx + wy * 3) % 3 == 1 ? '#a9bfd3' : '#7f9bb5';
      tq.fillRect(wx * 32 + 6, wy * 32 + 8, 20, 16);
      tq.fillStyle = 'rgba(255,255,255,.35)';
      tq.fillRect(wx * 32 + 6, wy * 32 + 8, 20, 4);
    }
  var wt = new THREE.CanvasTexture(tc);
  wt.wrapS = wt.wrapT = THREE.RepeatWrapping;
  wt.anisotropy = 4;
  var BP = [],
    BN = [],
    BU = [],
    BC = [],
    BI = [],
    bv = 0,
    PAL = [
      '#ece7da',
      '#dcd6c6',
      '#f3f0e8',
      '#e4d9d2',
      '#d8dde3',
      '#e9dfc9',
    ].map(function (c) {
      return new THREE.Color(c);
    });
  function addB(x, z, w, d, h, c, y0) {
    var gm = new THREE.BoxGeometry(w, h, d),
      p = gm.attributes.position,
      u = gm.attributes.uv,
      n = gm.attributes.normal,
      i;
    for (i = 0; i < p.count; i++) {
      BP.push(p.getX(i) + x, p.getY(i) + h / 2 + (y0 || 0), p.getZ(i) + z);
      BN.push(n.getX(i), n.getY(i), n.getZ(i));
      var nx = Math.abs(n.getX(i)),
        ny = Math.abs(n.getY(i)),
        uu = u.getX(i),
        vv = u.getY(i);
      if (ny > 0.5) {
        uu = 0;
        vv = 0;
      } else {
        uu *= (nx > 0.5 ? d : w) / 0.42;
        vv *= h / 0.3;
      }
      BU.push(uu, vv);
      var sh = ny > 0.5 ? 0.8 : 1;
      BC.push(c.r * sh, c.g * sh, c.b * sh);
    }
    var ix = gm.index.array;
    for (i = 0; i < ix.length; i++) BI.push(ix[i] + bv);
    bv += p.count;
  }
  function dseg(px, pz) {
    var m = 1e9;
    for (var i = 0; i < SG.length; i++) {
      var q = SG[i],
        dx = q[2] - q[0],
        dz = q[3] - q[1],
        t = Math.max(
          0,
          Math.min(
            1,
            ((px - q[0]) * dx + (pz - q[1]) * dz) / (dx * dx + dz * dz || 1),
          ),
        ),
        d = Math.hypot(px - q[0] - t * dx, pz - q[1] - t * dz);
      if (d < m) m = d;
    }
    return m;
  }
  function dens(x, z) {
    var ux = x / SC + 580,
      uy = z / SC + 400;
    if (
      uy > 880 ||
      (x > 27 && z > -9) ||
      ux > 1730 ||
      Math.hypot(ux - 1057, uy - 505) < 90
    )
      return 0;
    var d = Math.hypot(ux - C0[0], uy - C0[1]);
    if (d < 340) return 1;
    if (ux < -40) return 0.22;
    if (ux > 1150) return 0.15;
    return 0.55;
  }
  var cx0 = X(C0),
    cz0 = Z(C0),
    nb = 0;
  for (k = 0; k < 11000 && nb < 6500; k++) {
    var bx = -37 + rnd() * 83,
      bz = -25 + rnd() * 44.5,
      dn0 = dens(bx, bz);
    if (rnd() > dn0 || dn0 == 0) continue;
    var bad = false;
    LM.forEach(function (l) {
      if (
        l[4] != 't' &&
        Math.hypot(bx - X([l[2], l[3]]), bz - Z([l[2], l[3]])) < 1.4
      )
        bad = true;
    });
    if (
      bad ||
      Math.hypot(bx - X([375, 392]), bz - Z([375, 392])) < 2.3 ||
      Math.hypot(bx - X([678, 577]), bz - Z([678, 577])) < 2.7 ||
      Math.hypot(bx - X([-85, 707]), bz - Z([-85, 707])) < 2 ||
      Math.hypot(bx - X([503, 862]), bz - Z([503, 862])) < 2.2 ||
      dseg(bx, bz) < 0.5
    )
      continue;
    var dd = Math.hypot(bx - cx0, bz - cz0),
      cl = PAL[Math.floor(rnd() * PAL.length)];
    nb++;
    if (dn0 < 0.5 || dd > 16) {
      addB(
        bx,
        bz,
        0.3 + rnd() * 0.2,
        0.3 + rnd() * 0.2,
        0.13 + rnd() * 0.14,
        cl,
      );
    } else if (dd < 13 && rnd() < 0.07) {
      var tw2 = 0.55 + rnd() * 0.3,
        th2 = 2.2 + rnd() * 2.3;
      addB(bx, bz, tw2, tw2, th2, cl);
      addB(bx, bz, tw2 * 0.6, tw2 * 0.6, 0.5, PAL[4], th2);
    } else {
      var hh = (0.4 + rnd() * 0.6) * (1 + 1.9 * Math.exp((-dd * dd) / 60));
      addB(bx, bz, 0.55 + rnd() * 0.6, 0.4 + rnd() * 0.35, hh, cl);
      if (hh > 1.4 && rnd() < 0.4) addB(bx, bz, 0.3, 0.3, 0.35, cl, hh);
    }
  }
  var bg = new THREE.BufferGeometry();
  bg.setAttribute('position', new THREE.Float32BufferAttribute(BP, 3));
  bg.setAttribute('normal', new THREE.Float32BufferAttribute(BN, 3));
  bg.setAttribute('uv', new THREE.Float32BufferAttribute(BU, 2));
  bg.setAttribute('color', new THREE.Float32BufferAttribute(BC, 3));
  bg.setIndex(new THREE.Uint32BufferAttribute(BI, 1));
  var bm = new THREE.Mesh(
    bg,
    new THREE.MeshLambertMaterial({ map: wt, vertexColors: true }),
  );
  S.add(bm);

  /* Маркерлер және Жедел көлік шамы */
  var pe = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xd92b2b }),
    ),
    ps = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0x2f6bff }),
    );
  S.add(ps, pe);
  var carMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  var car = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 0.95), carMat);
  S.add(car);
  var siren = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xff2222 }),
  );
  siren.position.set(0, 0.35, 0);
  car.add(siren);

  const engine = window.QalaNavigation;
  const timeLabels = [
    ['Таң 08:30', 8.5],
    ['Түс 13:00', 13],
    ['Кеш 18:00', 18],
    ['Түн 02:00', 2],
  ];
  const weatherLabels = [
    ['Ашық', 0],
    ['Жаңбыр', 0.35],
    ['Қар / көктайғақ', 0.72],
  ];
  const vehicleLabels = [
    ['Қалыпты көлік', 'car'],
    ['103 · Жедел жәрдем', 'amb'],
    ['101 · Өрт сөндіру', 'fire'],
  ];
  const strategyLabels = [
    ['Уақыт басымдығы', 'default'],
    ['Ең қысқа', 'shortest'],
    ['Кептелісі аз', 'lowTraffic'],
  ];
  const scenarios = [
    ['103 · БСМП → Halyk', 'bsmp', 'halyk', 'amb', 8.5],
    ['101 · Өрт №1 → Mega', 'fire1', 'mega', 'fire', 18],
    ['103 · Қалқаман → Музей', 'hosp7', 'mus', 'amb', 8.5],
  ];
  const routeColors = { car: 0x2f6bff, amb: 0xd52833, fire: 0xbb4d05 };
  const scenario = {
    mode: 'amb',
    hour: 8.5,
    weather: 0,
    strategy: 'default',
    incident: null,
  };
  const number = new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const byId = (id) => document.getElementById(id);
  const sf = byId('sf');
  const sto = byId('st');
  const ms = byId('ms');
  const me = byId('me');
  const incidentButton = byId('incBtn');
  const city = document.querySelector('.scene');
  const trafficById = new Map();
  let currentRoute = null;
  let path = [],
    plen = [],
    ptot = 0;

  function setStats(time, distance, traffic) {
    byId('kt').textContent = time;
    byId('kd').textContent = distance;
    byId('kc').textContent = traffic;
  }

  function clr(group) {
    while (group.children.length) {
      const child = group.children.at(-1);
      group.remove(child);
      child.geometry.dispose();
    }
  }

  function nameFor(select, id) {
    return select.value === '_c'
      ? 'Қиылыс: ' + N[id].name
      : lm(select.value)[1];
  }

  function focusRoute() {
    if (path.length < 2) return;
    const x = path.map((p) => p.x);
    const z = path.map((p) => p.z);
    const left = Math.min(...x),
      right = Math.max(...x);
    const top = Math.min(...z),
      bottom = Math.max(...z);
    ttg.set((left + right) / 2, 0, (top + bottom) / 2);
    clampTg(ttg);
    th = 0;
    ph = 0.89;
    trad = Math.min(
      145,
      Math.max(
        42,
        ((right - left) * 1.5) / Math.max(C.aspect, 0.45) + 12,
        (bottom - top) * 1.6 + 12,
      ),
    );
  }

  function solve(focus) {
    clr(RG);
    ps.position.set(N[ST].x, 0.6, N[ST].z);
    pe.position.set(N[EN].x, 0.6, N[EN].z);
    ms.textContent = 'A · ' + nameFor(sf, ST);
    me.textContent = 'B · ' + nameFor(sto, EN);
    path = [];
    plen = [0];
    ptot = 0;

    const { mode, weather, strategy, incident } = scenario;
    byId('xai').classList.toggle('emg', mode !== 'car');
    byId('boxT').classList.toggle('emg', mode !== 'car');
    byId('route-key').style.backgroundColor =
      '#' + routeColors[mode].toString(16).padStart(6, '0');
    currentRoute = engine.route(
      N.length,
      E,
      ST,
      EN,
      scenario,
      mode,
      strategy,
      trafficById,
    );
    incidentButton.disabled = !incident && !currentRoute?.length;
    incidentButton.textContent = incident
      ? 'Апатты алып тастау · ' + incident.nm
      : 'Жол апатын модельдеу';
    setOn(incidentButton, Boolean(incident), 'warn-on');

    const explanation = byId('aitxt');
    const roads = byId('rt');
    roads.replaceChildren();
    if (currentRoute === null) {
      setStats('—', '—', '—');
      explanation.textContent = incident
        ? 'Учаске жабық. Осы нүктелер арасында айналма жол табылмады.'
        : 'Осы нүктелер арасында жол табылмады.';
      return;
    }
    if (!currentRoute.length) {
      setStats('0,0 мин', '0,0 км', '—');
      explanation.textContent = 'Бастапқы және соңғы нүктелер бірдей.';
      return;
    }

    const baseline = engine.route(
      N.length,
      E,
      ST,
      EN,
      scenario,
      'car',
      'default',
      trafficById,
    );
    const baselineTime = engine.summarize(
      baseline,
      scenario,
      'car',
      trafficById,
    ).time;
    const selected = engine.summarize(
      currentRoute,
      scenario,
      mode,
      trafficById,
    );
    const sameRoads =
      baseline.length === currentRoute.length &&
      baseline.every((step, i) => step.edge.id === currentRoute[i].edge.id);
    const routePath = (step) =>
      step.forward ? step.edge.path : step.edge.path.slice().reverse();
    if (!sameRoads) {
      baseline.forEach((step) =>
        pth(routePath(step), 0.24, 0.19, 0x758195, RG),
      );
    }
    currentRoute.forEach((step) => {
      const vertices = routePath(step);
      pth(vertices, 0.67, 0.2, 0xffffff, RG);
      pth(vertices, 0.42, 0.25, routeColors[mode], RG);
      vertices.forEach((p) => {
        if (
          !path.length ||
          path.at(-1).distanceToSquared(p.clone().setY(0.5)) > 1e-6
        ) {
          path.push(p.clone().setY(0.5));
        }
      });
    });
    for (let i = 1; i < path.length; i++)
      plen[i] = plen[i - 1] + path[i].distanceTo(path[i - 1]);
    ptot = plen.at(-1);

    setStats(
      number.format(selected.time) + ' мин',
      number.format(selected.km) + ' км',
      Math.round((selected.trafficKm / selected.km) * 100) + '%',
    );
    const delta =
      Number(baselineTime.toFixed(1)) - Number(selected.time.toFixed(1));
    const comparison =
      Math.abs(delta) < 0.05
        ? 'Уақыт айырмасы жоқ.'
        : number.format(Math.abs(delta)) +
          (delta > 0 ? ' мин жылдам.' : ' мин баяу.');
    const reasons = [
      'Қалыпты көлік — ' + number.format(baselineTime) + ' мин. ' + comparison,
    ];
    if (mode === 'amb')
      reasons.push('103 режимінде кептеліс әсері шартты түрде азайтылды.');
    if (mode === 'fire') {
      const share = Math.round((selected.majorKm / selected.km) * 100);
      reasons.push(
        'Ірі жолдар — бағыттың ' +
          share +
          '%. 101 режимі уақытты есептегенде ірі жолға басымдық береді.',
      );
    }
    if (weather > 0) {
      const dry = { ...scenario, weather: 0 };
      const dryTraffic = new Map(
        currentRoute.map(({ edge }) => [edge.id, engine.congestion(edge, dry)]),
      );
      const dryTime = engine.summarize(
        currentRoute,
        dry,
        mode,
        dryTraffic,
      ).time;
      reasons.push(
        'Осы бағытта ауа райы +' +
          number.format(selected.time - dryTime) +
          ' мин қосты.',
      );
    }
    if (incident)
      reasons.push('Жабылған учаске айналып өтілді · ' + incident.nm + '.');
    explanation.textContent = reasons.join(' ');

    const streets = currentRoute.map(({ edge }) => edge.nm);
    roads.textContent = streets
      .filter((name, i) => name !== streets[i - 1])
      .join(' → ');
    if (focus) focusRoute();
  }

  function update(focus = false) {
    for (const edge of E) {
      edge.c = engine.congestion(edge, scenario);
      trafficById.set(edge.id, edge.c);
    }
    draw();
    solve(focus);
  }

  byId('gs').textContent =
    N.length + ' қиылыс · ' + E.length + ' сегмент · ' + nb + ' шартты ғимарат';
  for (const select of [sf, sto]) {
    select.replaceChildren(...NS.map((id) => new Option(lm(id)[1], id)));
    const picked = new Option('Картадан таңдалған нүкте', '_c');
    picked.hidden = picked.disabled = true;
    select.appendChild(picked);
  }
  sf.value = 'bsmp';
  sto.value = 'halyk';
  ST = nodeNear(lm(sf.value)[2], lm(sf.value)[3]);
  EN = nodeNear(lm(sto.value)[2], lm(sto.value)[3]);
  sf.onchange = () => {
    const place = lm(sf.value);
    ST = nodeNear(place[2], place[3]);
    solve(true);
  };
  sto.onchange = () => {
    const place = lm(sto.value);
    EN = nodeNear(place[2], place[3]);
    solve(true);
  };

  function setOn(button, pressed, activeClass = 'on') {
    button.className = pressed ? activeClass : '';
    button.setAttribute('aria-pressed', String(pressed));
  }
  function makeButton(container, label, click) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', click);
    byId(container).appendChild(button);
    return button;
  }
  function choiceGroup(container, values, key, action) {
    const buttons = values.map(([label, value]) => {
      const button = makeButton(container, label, () => {
        scenario[key] = value;
        refresh();
        action();
      });
      return [button, value];
    });
    function refresh() {
      buttons.forEach(([button, value]) =>
        setOn(
          button,
          scenario[key] === value,
          key === 'mode' && value !== 'car' ? 'emg-on' : 'on',
        ),
      );
    }
    refresh();
    return refresh;
  }

  const refreshMode = choiceGroup('vh', vehicleLabels, 'mode', () =>
    solve(false),
  );
  const refreshTime = choiceGroup('tb', timeLabels, 'hour', () => update());
  const refreshWeather = choiceGroup('wb', weatherLabels, 'weather', () =>
    update(),
  );
  const refreshStrategy = choiceGroup('pr', strategyLabels, 'strategy', () =>
    solve(false),
  );

  for (const [label, from, to, mode, hour] of scenarios) {
    makeButton('scn', label, () => {
      sf.value = from;
      sto.value = to;
      ST = nodeNear(lm(from)[2], lm(from)[3]);
      EN = nodeNear(lm(to)[2], lm(to)[3]);
      Object.assign(scenario, {
        mode,
        hour,
        weather: 0,
        strategy: 'default',
        incident: null,
      });
      [refreshMode, refreshTime, refreshWeather, refreshStrategy].forEach(
        (refresh) => refresh(),
      );
      update(true);
    });
  }
  incidentButton.onclick = () => {
    if (scenario.incident) scenario.incident = null;
    else if (currentRoute?.length) {
      // Select the segment containing the distance midpoint, not the midpoint by edge count.
      const half = currentRoute.reduce((sum, { edge }) => sum + edge.km, 0) / 2;
      let km = 0;
      scenario.incident = currentRoute.find(
        ({ edge }) => (km += edge.km) >= half,
      ).edge;
    }
    update();
  };

  for (const [id, initial, apply] of [
    [
      'b1',
      true,
      (active) => {
        TR = active;
        draw();
      },
    ],
    [
      'b3',
      true,
      (active) => {
        bm.visible = active;
      },
    ],
    [
      'b4',
      false,
      (active) => {
        nmat.opacity = active ? 0.9 : 0;
      },
    ],
  ]) {
    const button = byId(id);
    let pressed = initial;
    setOn(button, pressed);
    button.onclick = () => {
      pressed = !pressed;
      setOn(button, pressed);
      apply(pressed);
    };
  }
  byId('sw').onclick = () => {
    [ST, EN] = [EN, ST];
    [sf.value, sto.value] = [sto.value, sf.value];
    solve(true);
  };
  byId('rs').onclick = () => resetView();
  byId('pk').onclick = (event) => {
    pick = pick === 'end' ? 'start' : 'end';
    event.currentTarget.textContent =
      pick === 'end' ? 'Түрту → мақсат' : 'Түрту → бастау';
  };
  byId('ethBtn').onclick = () => byId('ethics').showModal();
  /* Камера және басқару */
  var cv = document.getElementById('c'),
    th = 0,
    ph = 0.86,
    rad = 88,
    trad = 88,
    tg = new THREE.Vector3(cx0, 0, cz0 + 2),
    ttg = tg.clone(),
    drag = false,
    pan = false,
    lx = 0,
    ly = 0,
    mv = 0,
    PT = {},
    pd = 0,
    pm = null,
    pick = 'end';
  function clampTg(v) {
    v.x = Math.max(-40, Math.min(50, v.x));
    v.z = Math.max(-28, Math.min(26, v.z));
  }
  function resetView() {
    th = 0;
    ph = 0.86;
    trad = Math.min(135, 82 / Math.min(C.aspect, 1));
    ttg.set(cx0, 0, cz0 + 7);
  }
  function pd2() {
    var k = Object.keys(PT);
    return Math.hypot(PT[k[0]][0] - PT[k[1]][0], PT[k[0]][1] - PT[k[1]][1]);
  }
  function pm2() {
    var k = Object.keys(PT);
    return [(PT[k[0]][0] + PT[k[1]][0]) / 2, (PT[k[0]][1] + PT[k[1]][1]) / 2];
  }
  function panBy(dx, dy) {
    var s = (0.93 * rad) / cv.clientHeight,
      f = (dy * s) / Math.max(0.35, Math.cos(ph));
    tg.x += -Math.sin(th) * f - Math.cos(th) * dx * s;
    tg.z += -Math.cos(th) * f + Math.sin(th) * dx * s;
    clampTg(tg);
    ttg.copy(tg);
  }
  var rc = new THREE.Raycaster(),
    mo = new THREE.Vector2();
  function hit(e) {
    const rect = cv.getBoundingClientRect();
    mo.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((e.clientY - rect.top) / rect.height) * 2,
    );
    rc.setFromCamera(mo, C);
    return rc.intersectObjects(nm)[0]?.object.userData.id ?? -1;
  }
  function choose(id) {
    if (pick == 'start') {
      if (id == EN) return;
      ST = id;
      sf.value = '_c';
    } else {
      if (id == ST) return;
      EN = id;
      sto.value = '_c';
    }
    solve(false);
  }
  cv.addEventListener('pointerdown', function (e) {
    PT[e.pointerId] = [e.clientX, e.clientY];
    var k = Object.keys(PT);
    if (k.length == 1) {
      drag = true;
      pan = e.button == 2 || e.shiftKey || e.ctrlKey || e.metaKey;
      lx = e.clientX;
      ly = e.clientY;
      mv = 0;
    } else if (k.length == 2) {
      pd = pd2();
      pm = pm2();
      mv = 99;
    }
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (_) {}
  });
  cv.addEventListener('pointermove', function (e) {
    if (!PT[e.pointerId]) return;
    PT[e.pointerId] = [e.clientX, e.clientY];
    var k = Object.keys(PT);
    if (k.length >= 2) {
      var d = pd2(),
        m = pm2();
      if (pd > 0 && d > 0) {
        rad = Math.max(14, Math.min(180, (rad * pd) / d));
        trad = rad;
      }
      pd = d;
      if (pm) panBy(m[0] - pm[0], m[1] - pm[1]);
      pm = m;
      return;
    }
    if (!drag) return;
    var dx = e.clientX - lx,
      dy = e.clientY - ly;
    mv += Math.abs(dx) + Math.abs(dy);
    lx = e.clientX;
    ly = e.clientY;
    if (pan) panBy(dx, dy);
    else {
      th -= dx * 0.006;
      ph = Math.max(0.05, Math.min(1.45, ph - dy * 0.005));
    }
  });
  function up(e) {
    var was = PT[e.pointerId];
    delete PT[e.pointerId];
    var k = Object.keys(PT);
    if (k.length == 1) {
      lx = PT[k[0]][0];
      ly = PT[k[0]][1];
      pd = 0;
      pm = null;
      pan = false;
      return;
    }
    if (k.length >= 2) {
      pd = pd2();
      pm = pm2();
      return;
    }
    drag = false;
    pd = 0;
    pm = null;
    if (was && e.type == 'pointerup' && mv < 6) {
      var id = hit(e);
      if (id >= 0) choose(id);
    }
  }
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener('contextmenu', function (e) {
    e.preventDefault();
  });
  cv.addEventListener(
    'wheel',
    function (e) {
      e.preventDefault();
      var d = e.deltaY * (e.deltaMode == 1 ? 33 : e.deltaMode == 2 ? 400 : 1);
      trad = Math.max(14, Math.min(180, trad * Math.exp(d * 0.0012)));
    },
    { passive: false },
  );
  cv.addEventListener('keydown', function (event) {
    switch (event.key) {
      case 'ArrowLeft':
        th += 0.08;
        break;
      case 'ArrowRight':
        th -= 0.08;
        break;
      case 'ArrowUp':
        ph = Math.min(1.45, ph + 0.06);
        break;
      case 'ArrowDown':
        ph = Math.max(0.05, ph - 0.06);
        break;
      case '+':
      case '=':
        trad = Math.max(14, trad * 0.88);
        break;
      case '-':
        trad = Math.min(180, trad * 1.14);
        break;
      case '0':
        resetView();
        break;
      default:
        return;
    }
    event.preventDefault();
  });
  function resize() {
    const width = city.clientWidth;
    const height = city.clientHeight;
    if (!width || !height) return;
    R.setSize(width, height, false);
    C.aspect = width / height;
    C.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(city);
  resize();

  const markerPosition = new THREE.Vector3();
  function proj(position, element) {
    const screen = markerPosition.copy(position).project(C);
    const visible =
      screen.z <= 1 &&
      screen.z >= -1 &&
      Math.abs(screen.x) <= 1 &&
      Math.abs(screen.y) <= 1;
    element.hidden = !visible;
    if (!visible) return;
    element.style.left = screen.x * 50 + 50 + '%';
    element.style.top = 50 - screen.y * 50 + '%';
  }

  var prog = 0,
    lt = performance.now();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min(0.05, (now - lt) / 1000);
    lt = now;
    rad += (trad - rad) * Math.min(1, dt * 10);
    tg.lerp(ttg, Math.min(1, dt * 8));
    C.position.set(
      tg.x + rad * Math.sin(th) * Math.cos(ph),
      tg.y + rad * Math.sin(ph),
      tg.z + rad * Math.cos(th) * Math.cos(ph),
    );
    C.lookAt(tg);
    if (ptot > 0 && path.length >= 2) {
      var spd = scenario.mode === 'car' ? 3.2 : 5.4;
      prog = motion.matches ? 0 : (prog + dt * spd) % ptot;
      var idx = 0;
      while (idx < plen.length - 2 && plen[idx + 1] < prog) idx++;
      var segL = plen[idx + 1] - plen[idx] || 1,
        f = (prog - plen[idx]) / segL;
      var p1 = path[idx],
        p2 = path[idx + 1];
      car.position.lerpVectors(p1, p2, f);
      car.position.y = 0.55;
      car.lookAt(p2.x, 0.55, p2.z);
      car.visible = true;
      if (scenario.mode === 'car') {
        carMat.color.setHex(0xffffff);
        siren.visible = false;
      } else {
        carMat.color.setHex(scenario.mode === 'amb' ? 0xffffff : 0xea580c);
        siren.visible = true;
        siren.material.color.setHex(routeColors[scenario.mode]);
      }
    } else {
      car.visible = false;
    }
    proj(ps.position, ms);
    proj(pe.position, me);
    R.render(S, C);
  }
  update();
  resetView();
  rad = trad;
  tg.copy(ttg);
  requestAnimationFrame(loop);
}

init();
