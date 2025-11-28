let thetaSlider, hSlider;
let iniciarBtn, resetBtn;

let anguloLabel, alturaLabel;

let cuerpos = [];
let L;
let g = 9.8;
let R = 20;  // radio en px para dibujo
let m = 1;

let simulacionActiva = false;

// Cronómetro y tiempos
let tiempo = 0;
let tiemposLlegada = {
  "Esfera": null,
  "Cilindro": null,
  "Aro": null
};

// Colores pastel
const colores = {
  "Esfera": "#7da9f7",
  "Cilindro": "#99e6b3",
  "Aro": "#ebb8f7"
};

// ------------------------------------------------------
// CLASE CUERPO
// ------------------------------------------------------
class Cuerpo {
  constructor(tipo, I) {
    this.tipo = tipo;
    this.I = I;
    this.s = 0;     // desplazamiento (en metros)
    this.v = 0;     // velocidad lineal (m/s)
    this.omega = 0; // velocidad angular (rad/s)
    this.a = 0;     // aceleración (m/s²)
    this.terminado = false;
  }

  calcularAceleracion(theta) {
    this.a = g * sin(theta) / (1 + this.I / (m * R * R));
  }

  actualizar(dt, theta) {
    if (this.terminado) return;

    this.calcularAceleracion(theta);
    this.v += this.a * dt;
    this.s += this.v * dt;
    this.omega = this.v / R;

    if (this.s >= L) {
      this.s = L;
      this.terminado = true;
    }
  }

  dibujar(xBase, yBase, theta) {
    let px = xBase + this.s * 100 * cos(theta);  // convertir m → px
    let py = yBase + this.s * 100 * sin(theta);

    fill(colores[this.tipo]);
    stroke("#333");
    strokeWeight(1.5);
    circle(px, py, R * 2);

    noStroke();
    fill("#444");
    textSize(12);
    textAlign(CENTER);
    text(this.tipo, px, py - R - 6);
  }
}

// ------------------------------------------------------
// SETUP
// ------------------------------------------------------
function setup() {
  createCanvas(900, 500);
  textFont("Arial");

  // ----- Ángulo -----
  anguloLabel = createP("").position(30, 5).style("margin", "0");
  thetaSlider = createSlider(5, 45, 20, 1);
  thetaSlider.position(30, 30);
  thetaSlider.style("width", "170px");
  thetaSlider.input(() => {
    updateLabels();
    resetSimulacion(); // <<< CAMBIO
  });

  // ----- Altura -----
  alturaLabel = createP("").position(30, 65).style("margin", "0");
  hSlider = createSlider(50, 300, 150, 5);
  hSlider.position(30, 90);
  hSlider.style("width", "170px");
  hSlider.input(() => {
    updateLabels();
    resetSimulacion(); // <<< CAMBIO
  });

  // ----- Botones -----
  iniciarBtn = createButton("Iniciar");
  iniciarBtn.position(30, 130);
  iniciarBtn.style("padding", "6px 15px");
  iniciarBtn.style("border-radius", "6px");
  iniciarBtn.style("background-color", "#EEEEEE");
  iniciarBtn.mousePressed(() => { simulacionActiva = true; });

  resetBtn = createButton("Reset");
  resetBtn.position(110, 130);
  resetBtn.style("padding", "6px 15px");
  resetBtn.style("border-radius", "6px");
  resetBtn.style("background-color", "#EEEEEE");
  resetBtn.mousePressed(resetSimulacion);

  resetSimulacion();
  updateLabels();
}

// ------------------------------------------------------
// ACTUALIZAR ETIQUETAS
// ------------------------------------------------------
function updateLabels() {
  anguloLabel.html("Ángulo del plano (θ): " + thetaSlider.value() + "°");
  alturaLabel.html("Altura inicial (h): " + (hSlider.value() * 0.01).toFixed(2) + " m");
}

// ------------------------------------------------------
// RESET
// ------------------------------------------------------
function resetSimulacion() {

  simulacionActiva = false;

  tiempo = 0;
  tiemposLlegada = { "Esfera": null, "Cilindro": null, "Aro": null };

  let h = hSlider.value() * 0.01;
  let theta = radians(thetaSlider.value());

  L = h / sin(theta);

  cuerpos = [];
  cuerpos.push(new Cuerpo("Esfera", (2 / 5) * m * R * R));
  cuerpos.push(new Cuerpo("Cilindro", (1 / 2) * m * R * R));
  cuerpos.push(new Cuerpo("Aro", 1 * m * R * R));
}

// ------------------------------------------------------
// DRAW
// ------------------------------------------------------
function draw() {
  background("#f7f7f7");

  let theta = radians(thetaSlider.value());

  let xBase = 260;
  let yBase = 120;

  let xEnd = xBase + L * 100 * cos(theta);
  let yEnd = yBase + L * 100 * sin(theta);

  stroke("#999");
  strokeWeight(4);
  line(xBase, yBase, xEnd, yEnd);

  if (simulacionActiva) {
    tiempo += 0.016;

    for (let c of cuerpos) {
      c.actualizar(0.016, theta);

      if (c.terminado && tiemposLlegada[c.tipo] === null) {
        tiemposLlegada[c.tipo] = tiempo;
      }
    }
  }

  for (let c of cuerpos) {
    c.dibujar(xBase, yBase, theta);
  }

  mostrarDatos();
}

// ------------------------------------------------------
// MOSTRAR DATOS
// ------------------------------------------------------
function mostrarDatos() {
  fill("#333");
  textSize(15);
  textAlign(LEFT);

  text("Tiempo: " + tiempo.toFixed(3) + " s", 30, 180)
  text("Datos en tiempo real:", 30, 200);

  textSize(13);
  let y = 225;

  for (let c of cuerpos) {
    let linea =
      `${c.tipo.padEnd(10)}  ` +
      `s=${c.s.toFixed(2)} m   ` +
      `v=${c.v.toFixed(2)} m/s   ` +
      `ω=${c.omega.toFixed(2)} rad/s`;

    text(linea, 30, y);
    y += 22;
  }

  y += 25;
  textSize(15);
  text("Tiempos de llegada:", 30, y);
  y += 25;
  textSize(13);

  text(`Esfera:   ${tiemposLlegada["Esfera"] ? tiemposLlegada["Esfera"].toFixed(3) + " s" : "--"}`, 30, y); y += 20;
  text(`Cilindro: ${tiemposLlegada["Cilindro"] ? tiemposLlegada["Cilindro"].toFixed(3) + " s" : "--"}`, 30, y); y += 20;
  text(`Aro:      ${tiemposLlegada["Aro"] ? tiemposLlegada["Aro"].toFixed(3) + " s" : "--"}`, 30, y); y += 30;

  if (Object.values(tiemposLlegada).some(t => t !== null)) {
    let minTiempo = Infinity;
    let ganador = "";

    for (let tipo in tiemposLlegada) {
      let t = tiemposLlegada[tipo];
      if (t !== null && t < minTiempo) {
        minTiempo = t;
        ganador = tipo;
      }
    }

    fill("#008000");
    textSize(16);
    text(`Ganador: ${ganador}`, 30, y);
  }
}
