import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { gsap } from "gsap";
export function mountCar(canvas: HTMLCanvasElement) {
  const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const sc = new T.Scene(),
    cam = new T.PerspectiveCamera(32, 2, 0.1, 80),
    car = new T.Group();
  sc.add(car);
  car.position.y = -0.63;
  r.setPixelRatio(Math.min(2, devicePixelRatio));
  r.toneMapping = T.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.22;
  sc.environment = new T.PMREMGenerator(r).fromScene(
    new RoomEnvironment(),
    0.03,
  ).texture;
  const paint = new T.MeshPhysicalMaterial({
    color: 0xc2c4cd,
    metalness: 0.76,
    roughness: 0.22,
    clearcoat: 1,
    side: T.DoubleSide,
  });
  const mat = (color: number, m = 0.5, roughness = 0.26) =>
    new T.MeshStandardMaterial({
      color,
      metalness: m,
      roughness,
      side: T.DoubleSide,
    });
  const tire = mat(0x151517, 0.1, 0.76),
    black = mat(0x090b0f),
    glass = mat(0x152332, 0.85, 0.1),
    rim = mat(0x80868d, 0.94),
    lamp = new T.MeshBasicMaterial({ color: 0xe4faff }),
    tail = new T.MeshBasicMaterial({ color: 0xff1624 });
  function mesh(g: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) {
    let a = new T.Mesh(g, m);
    a.position.set(x, y, z);
    car.add(a);
    return a;
  }
  const box = (x, y, z, l, h, w, m) =>
    mesh(new T.BoxGeometry(l, h, w), m, x, y, z);
  // Longitudinal stations: X, half width, shoulder, centreline height
  const stations = [
    [-2.35, 0.61, 0.41, 0.5],
    [-2.25, 0.84, 0.59, 0.65],
    [-1.95, 0.96, 0.78, 0.74],
    [-1.49, 0.99, 0.865, 0.78],
    [-0.98, 0.945, 0.83, 0.85],
    [-0.8, 0.93, 0.825, 0.91],
    [0.07, 0.91, 0.85, 1.395],
    [0.46, 0.92, 0.87, 1.43],
    [0.78, 0.96, 0.91, 1.4],
    [1.49, 1, 0.97, 1.12],
    [1.91, 0.96, 0.945, 0.966],
    [2.25, 0.91, 0.9, 0.937],
    [2.31, 0.84, 0.68, 0.78],
  ];
  function patch(rows: number[][][], m: T.Material) {
    const g = new T.BufferGeometry(),
      idx = [];
    let n = rows[0].length;
    for (let i = 1; i < rows.length; i++)
      for (let j = 1; j < n; j++) {
        let k = i * n + j;
        idx.push(k - n - 1, k - n, k, k - n - 1, k, k - 1);
      }
    g.setAttribute("position", new T.Float32BufferAttribute(rows.flat(2), 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    mesh(g, m);
  }
  for (let s of [-1, 1]) {
    const layers = stations.map(([x, w, h, t]) => [
      [x, 0.19, s * w * 0.88],
      [x, 0.29, s * w * 0.95],
      [x, h - 0.14, s * w],
      [x, h - 0.035, s * w * 0.99],
      [x, h, s * w * 0.94],
      [x, h + 0.01, s * w * 0.86],
      [x, t - 0.04, s * w * 0.67],
      [x, t - 0.009, s * w * 0.5],
      [x, t, 0],
    ]);
    patch(
      layers.map((l) => l.slice(0, 6)),
      paint,
    );
    for (let i = 1; i < layers.length; i++) {
      const a = layers[i - 1],
        b = layers[i];
      patch([a.slice(5, 7), b.slice(5, 7)], i >= 6 && i <= 9 ? glass : paint);
      patch(
        [a.slice(6), b.slice(6)],
        i == 6 || i == 9 || i == 10 ? glass : paint,
      );
    }
    for (let x of [-1.47, 1.47]) {
      const wheel = (radius, depth, z, m) => {
        let a = mesh(
          new T.CylinderGeometry(radius, radius, depth, 64),
          m,
          x,
          0.405,
          z * s,
        );
        a.rotation.x = Math.PI / 2;
      };
      wheel(0.41, 0.32, 0.88, tire);
      wheel(0.325, 0.02, 1.044, rim);
      wheel(0.304, 0.022, 1.052, black);
      wheel(0.235, 0.012, 1.067, mat(0x414244));
      wheel(0.078, 0.04, 1.08, rim);
      for (let i = 0; i < 10; i++) {
        let a = (i * Math.PI) / 5;
        box(
          x + 0.17 * Math.sin(a),
          0.405 + 0.17 * Math.cos(a),
          1.08 * s,
          0.035,
          0.275,
          0.023,
          rim,
        ).rotation.z = -a + 0.14;
      }
      mesh(
        new T.TorusGeometry(0.426, 0.031, 10, 48, Math.PI),
        black,
        x,
        0.405,
        1.005 * s,
      );
    }
    box(0, 0.205, 0.917 * s, 2.1, 0.07, 0.07, black);
    box(0.62, 0.752, 0.924 * s, 0.21, 0.03, 0.046, black);
    box(-0.48, 0.917, 0.937 * s, 0.18, 0.04, 0.32, black);
    mesh(
      new T.SphereGeometry(0.1, 20, 12),
      paint,
      -0.49,
      0.945,
      1.07 * s,
    ).scale.set(1.43, 0.57, 0.97);
    box(-2.255, 0.606, 0.68 * s, 0.085, 0.044, 0.39, lamp).rotation.y =
      -s * 0.32;
    box(-2.284, 0.536, 0.717 * s, 0.084, 0.018, 0.29, lamp).rotation.y =
      -s * 0.32;
    box(2.297, 0.81, 0.45 * s, 0.07, 0.047, 0.82, tail);
  }
  box(-2.31, 0.346, 0, 0.112, 0.29, 1.38, black);
  box(-2.363, 0.176, 0, 0.14, 0.045, 1.69, black);
  box(2.274, 0.46, 0, 0.078, 0.54, 1.68, black);
  box(2.254, 0.946, 0, 0.17, 0.044, 1.74, paint);
  box(0, 0.202, 0, 4.4, 0.046, 1.66, black);
  const beam = new T.PointLight(0xcceeff, 0, 3);
  beam.position.set(-2.65, 0.62, 0);
  car.add(beam);
  const state = { a: 0.64, d: 1 },
    draw = () => {
      car.rotation.y = state.a;
      cam.position.set(0, 1.58, Math.max(6.7, 9.7 / cam.aspect) * state.d);
      cam.lookAt(0, 0, 0);
      r.render(sc, cam);
    };
  const resize = () => {
    let w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    r.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    draw();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();
  const tween = (o, v) =>
    gsap.to(o, {
      ...v,
      overwrite: "auto",
      duration: 0.72,
      ease: "power2.out",
      onUpdate: draw,
    });
  let prev = 0;
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    prev = e.clientX;
    gsap.killTweensOf(state);
  };
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) {
      state.a += (e.clientX - prev) * 0.013;
      prev = e.clientX;
      draw();
    }
  };
  return {
    color(hex: string) {
      let { r, g, b } = new T.Color(hex);
      tween(paint.color, { r, g, b });
    },
    spin() {
      tween(state, { a: state.a + Math.PI * 2, duration: 3 });
    },
    lights(on: boolean) {
      lamp.color.set(on ? 0xe4faff : 0x33363c);
      beam.intensity = on ? 2 : 0;
      draw();
    },
    zoom(on: boolean) {
      tween(state, { d: on ? 0.78 : 1 });
    },
  };
}
