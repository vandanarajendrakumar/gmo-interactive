let membrane;
let membraneReady = false;

let genes = [];
let geneImages = [];
let activeImage = -1;

let revealStartedAt = 0;
let pixelBuffer;

const pixelReduction = 4;
const questionDelay = 500;
const questionDuration = 750;

const imageFiles = [
  "gmo_science_lab.jpg",
  "gmo_commercial_field.jpg",
  "gmo_dna_research.jpg",
  "gmo_seedling_resilience.jpg",
  "gmo_pollinator_ecology.jpg",
  "gmo_drought_climate.jpg",
  "gmo_consumer_food.jpg",
  "gmo_farmer_autonomy.jpg",
  "gmo_industrial_impact.jpg",
  "gmo_food_security.jpg"
];

const variables = [
  {
    name: "Science",
    color: [80, 190, 205],
    question: "What becomes possible when we learn to intervene?"
  },
  {
    name: "Commercialization",
    color: [215, 140, 55],
    question: "When does a seed become a contract you can never escape?"
  },
  {
    name: "Genetic intervention",
    color: [175, 105, 190],
    question: "Who decides how far we should alter the living world?"
  },
  {
    name: "Growth / resilience",
    color: [130, 185, 95],
    question: "What if a crop could survive what once destroyed it?"
  },
  {
    name: "Ecology",
    color: [100, 180, 140],
    question: "Where does one change end, and another begin?"
  },
  {
    name: "Climate vulnerability",
    color: [100, 160, 210],
    question: "Can we engineer resilience faster than the world changes?"
  },
  {
    name: "Consumer choice",
    color: [210, 190, 90],
    question: "How much of what we choose do we actually know?"
  },
  {
    name: "Farmer autonomy",
    color: [210, 190, 90],
    question: "Whose hands should hold the future of a seed?"
  },
  {
    name: "Industrial systems",
    color: [210, 100, 105],
    question: "Who profits when life becomes intellectual property?"
  },
  {
    name: "Food security",
    color: [130, 185, 95],
    question: "What does it mean to have enough, and for whom?"
  }
];

const laneCount = 5;
let laneX = [];


// ------------------------------------
// SETUP
// ------------------------------------

function setup() {

  let canvas = createCanvas(windowWidth, windowHeight);
  canvas.parent("sketch-holder");
  // Use a capped Retina density for sharper gel edges on the iPad.
  // The separate reveal buffer remains intentionally pixelated.
  pixelDensity(Math.min(2, displayDensity()));

  createPixelBuffer();

  loadImage("membrane.png",
    img => {
      membrane = img;
      membraneReady = true;
    }
  );

  for (let i = 0; i < imageFiles.length; i++) {

    geneImages[i] = null;

    let index = i;

    loadImage(
      imageFiles[index],
      img => geneImages[index] = img,
      err => console.log("Image not found: " + imageFiles[index])
    );
  }

  calculateLanes();

  for (let lane = 0; lane < laneCount; lane++) {

    let count = floor(random(3, 6));

    for (let i = 0; i < count; i++) {

      genes.push({
        lane: lane,
        y: random(height * 0.15, height * 0.85),
        width: random(35, 85),
        thickness: random(7, 16),
        speed: random(-0.38, 0.38),
        phase: random(TWO_PI),
        variable: weightedVariable()
      });
    }
  }
}


// ------------------------------------
// PIXEL BUFFER
// ------------------------------------

function createPixelBuffer() {

  let smallW = max(1, floor(width / pixelReduction));
  let smallH = max(1, floor(height / pixelReduction));

  pixelBuffer = createGraphics(smallW, smallH);
  pixelBuffer.pixelDensity(1);
}


// ------------------------------------
// LANE POSITIONS
// ------------------------------------

function calculateLanes() {

  laneX = [];

  for (let i = 0; i < laneCount; i++) {
    laneX.push(width * (0.20 + i * 0.15));
  }
}


// ------------------------------------
// MAIN DRAW
// ------------------------------------

function draw() {

  if (activeImage !== -1) {
    drawRevealedImage();
    return;
  }

  drawMembrane();
}


// ------------------------------------
// MEMBRANE
// ------------------------------------

function drawMembrane() {

  background(115);

  if (membraneReady) {
    drawImageCover(membrane);
  }

  for (let g of genes) {

    g.y += g.speed;

    if (g.y < height * 0.15 || g.y > height * 0.85) {
      g.speed *= -1;
    }

    drawBand(g);
  }
}


// ------------------------------------
// IMAGE PROPORTIONS
// ------------------------------------

function drawImageCover(img) {

  let imageRatio = max(
    width / img.width,
    height / img.height
  );

  let newWidth = img.width * imageRatio;
  let newHeight = img.height * imageRatio;

  let x = (width - newWidth) / 2;
  let y = (height - newHeight) / 2;

  image(img, x, y, newWidth, newHeight);
}


// ------------------------------------
// GEL BANDS
// ------------------------------------

function drawBand(g) {

  const x = laneX[g.lane];
  const movement = sin(frameCount * 0.015 + g.phase) * 2;
  const c = variables[g.variable].color;

  // Hover highlight is useful with a mouse; on iPad, tapping selects the band.
  const hovering =
    mouseX > x - g.width / 2 - 12 &&
    mouseX < x + g.width / 2 + 12 &&
    mouseY > g.y - g.thickness - 12 &&
    mouseY < g.y + g.thickness + 12;

  push();
  translate(x, g.y + movement);
  noStroke();

  // Soft outer diffusion, followed by a denser irregular core.
  drawingContext.save();
  drawingContext.filter = "blur(10px)";
  fill(18, 18, 18, 75);
  drawOrganicBand(g.width * 1.10, g.thickness * 2.25, g.phase, 1.0);
  drawingContext.restore();

  drawingContext.save();
  drawingContext.filter = "blur(5px)";
  fill(22, 22, 22, 125);
  drawOrganicBand(g.width, g.thickness * 1.65, g.phase + 0.7, 0.72);
  drawingContext.restore();

  drawingContext.save();
  drawingContext.filter = "blur(2px)";
  fill(16, 16, 16, 170);
  drawOrganicBand(g.width * 0.88, g.thickness * 1.05, g.phase + 1.3, 0.42);
  drawingContext.restore();

  // A restrained variable colour sits within the band, not as a bright outline.
  drawingContext.save();
  drawingContext.filter = hovering ? "blur(4px)" : "blur(5px)";
  if (hovering) {
    fill(c[0], c[1], c[2], 105);
  } else {
    fill(c[0], c[1], c[2], 24);
  }
  drawOrganicBand(g.width * 0.72, g.thickness * 0.62, g.phase + 2.1, 0.30);
  drawingContext.restore();

  pop();
}

// Draw a softly uneven horizontal smear rather than a rounded rectangle.
// The edge variation is based on the band's phase, so it stays stable while moving.
function drawOrganicBand(w, h, seed, amount) {

  const steps = 18;
  const top = [];
  const bottom = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const across = (t - 0.5) * 2;
    const taper = 0.78 + 0.22 * sin(Math.PI * t);
    const wobbleA = sin(t * 10.5 + seed) * 0.10;
    const wobbleB = sin(t * 21.0 + seed * 1.7) * 0.045;
    const edge = (wobbleA + wobbleB) * amount;
    const thickness = (h * 0.5) * taper;

    top.push({ x: across * w * 0.5, y: -thickness * (1 + edge) });
    bottom.push({ x: across * w * 0.5, y: thickness * (1 - edge * 0.8) });
  }

  beginShape();
  // Extra endpoint vertices let curveVertex form smooth but imperfect edges.
  curveVertex(top[0].x, top[0].y);
  for (const pt of top) curveVertex(pt.x, pt.y);
  curveVertex(top[top.length - 1].x, top[top.length - 1].y);
  for (let i = bottom.length - 1; i >= 0; i--) {
    curveVertex(bottom[i].x, bottom[i].y);
  }
  curveVertex(bottom[0].x, bottom[0].y);
  endShape(CLOSE);
}


// ------------------------------------
// LIVING PIXEL IMAGE
// ------------------------------------

function drawRevealedImage() {

  background(0);

  let img = geneImages[activeImage];

  if (!img) return;

  let elapsed = millis() - revealStartedAt;
  let time = elapsed / 1000;

  let breathing = 1 + sin(time * 0.65) * 0.018;

  let driftX = sin(time * 0.55) * 0.012;
  let driftY = cos(time * 0.42) * 0.012;

  let bufferW = pixelBuffer.width;
  let bufferH = pixelBuffer.height;

  pixelBuffer.background(0);

  // Maintain image proportions

  let imageScale = max(
    bufferW / img.width,
    bufferH / img.height
  );

  let imageW = img.width * imageScale * breathing;
  let imageH = img.height * imageScale * breathing;

  let baseX = (bufferW - imageW) / 2 + driftX * bufferW;
  let baseY = (bufferH - imageH) / 2 + driftY * bufferH;

  // Draw image ONCE as a continuous image.
  // Removing the moving strips prevents side artefacts.

  pixelBuffer.image(
    img,
    baseX,
    baseY,
    imageW,
    imageH
  );

  // Subtle moving texture

  pixelBuffer.noStroke();

  for (let i = 0; i < 9; i++) {

    let noiseY =
      noise(i * 10, time * 0.3) * bufferH;

    pixelBuffer.fill(255, 12);

    pixelBuffer.rect(
      0,
      noiseY,
      bufferW,
      2
    );
  }

  // Display pixelated image

  drawingContext.save();

  drawingContext.imageSmoothingEnabled = false;

  image(
    pixelBuffer,
    0,
    0,
    width,
    height
  );

  drawingContext.restore();

  // Cinematic dark overlay

  noStroke();
  fill(0, 0, 0, 25);
  rect(0, 0, width, height);

  drawQuestion(elapsed);
}


// ------------------------------------
// SURPRISE QUESTION
// ------------------------------------

function drawQuestion(elapsed) {

  if (elapsed < questionDelay) return;

  let question = variables[activeImage].question;

  let revealTime = elapsed - questionDelay;

  let progress = constrain(
    revealTime / questionDuration,
    0,
    1
  );

  let eased = 1 - pow(1 - progress, 3);

  let textOpacity = 255 * eased;

  let textScaleFactor = 0.88 + 0.12 * eased;

  push();

  translate(width / 2, height / 2);

  scale(textScaleFactor);

  textAlign(CENTER, CENTER);
  textFont("sans-serif");

  // Regular font instead of bold
  textStyle(NORMAL);

  let size = min(
    38,
    width * 0.045,
    height * 0.065
  );

  textSize(size);
  textLeading(size * 1.35);

  drawingContext.shadowColor =
    "rgba(0,0,0,0.85)";

  drawingContext.shadowBlur = 22;

  fill(255, textOpacity);
  noStroke();

  text(
    question,
    -width * 0.38,
    -height * 0.16,
    width * 0.76,
    height * 0.32
  );

  drawingContext.shadowBlur = 0;

  pop();
}


// ------------------------------------
// TOUCH + MOUSE INTERACTION
// ------------------------------------

// Both mouse clicks and iPad taps use the same interaction.
function handleTap(tapX, tapY) {

  // If an image is open, any tap returns to the moving gel.
  if (activeImage !== -1) {
    activeImage = -1;
    return false;
  }

  // A slightly generous hit area makes the bands easier to tap.
  // The visible bands stay exactly the same size.
  const touchPaddingX = 28;
  const touchPaddingY = 26;

  for (let i = genes.length - 1; i >= 0; i--) {

    let g = genes[i];
    let x = laneX[g.lane];
    let y = g.y + sin(frameCount * 0.015 + g.phase) * 2;

    let hit =
      tapX > x - g.width / 2 - touchPaddingX &&
      tapX < x + g.width / 2 + touchPaddingX &&
      tapY > y - g.thickness - touchPaddingY &&
      tapY < y + g.thickness + touchPaddingY;

    if (hit) {
      activeImage = g.variable;
      revealStartedAt = millis();
      return false;
    }
  }

  return false;
}

function mousePressed() {
  return handleTap(mouseX, mouseY);
}

// p5.js calls this on touchscreen taps.
function touchStarted() {
  let tapX = (touches && touches.length > 0) ? touches[0].x : mouseX;
  let tapY = (touches && touches.length > 0) ? touches[0].y : mouseY;
  return handleTap(tapX, tapY);
}

// Prevent touch-dragging from scrolling the page.
function touchMoved() {
  return false;
}

function keyPressed() {

  // Press F to enter fullscreen
  if (key === 'f' || key === 'F') {
    fullscreen(true);
    return false;
  }

  // Press ESC to exit fullscreen and return to membrane
  if (keyCode === ESCAPE) {
    fullscreen(false);
    activeImage = -1;
    return false;
  }
}

// ------------------------------------
// WINDOW RESIZE
// ------------------------------------

function windowResized() {

  let oldHeight = height;

  resizeCanvas(windowWidth, windowHeight);

  createPixelBuffer();

  calculateLanes();

  if (oldHeight > 0) {

    for (let g of genes) {
      g.y = g.y / oldHeight * height;
    }
  }
}


// ------------------------------------
// VARIABLE DISTRIBUTION
// ------------------------------------

function weightedVariable() {

  let positive = [0, 3, 4, 7, 9];

  let ambiguous = [1, 2, 6];

  let negative = [5, 8];

  let group = random(100);

  if (group < 60) {
    return random(positive);
  }

  else if (group < 85) {
    return random(ambiguous);
  }

  else {
    return random(negative);
  }
}
