// The built-in training-track illustration stays visible if no photo is supplied.
export function drawTrack(canvas) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const { width, height } = canvas;
  const background = context.createRadialGradient(515, 192, 4, 480, 200, 470);
  background.addColorStop(0, '#1b3d92');
  background.addColorStop(.57, '#112656');
  background.addColorStop(1, '#101e3d');
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  context.strokeStyle = '#719aff22';
  context.lineWidth = 1;
  for (let x = 0; x < width; x += 38) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }
  for (let y = 0; y < height; y += 38) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }

  function lane(offset, reverse = false) {
    const points = [
      [-70, 514 + offset * 37], [340, 540 + offset * 9], [735 + offset * 38, 348 + offset * 5],
      [662 + offset * 27, 194 - offset * 12], [622 + offset * 17, 107 - offset * 13],
      [495 - offset * 10, 78 - offset * 8], [342 - offset * 16, 104 - offset * 3]
    ];
    if (reverse) points.reverse();
    if (reverse) context.lineTo(...points[0]); else context.moveTo(...points[0]);
    context.bezierCurveTo(...points.slice(1, 4).flat());
    context.bezierCurveTo(...points.slice(4, 7).flat());
  }

  context.save();
  context.beginPath();
  lane(4.7);
  lane(-4.3, true);
  context.closePath();
  const track = context.createLinearGradient(380, 65, 660, 540);
  track.addColorStop(0, '#173d96');
  track.addColorStop(.51, '#2866eb');
  track.addColorStop(1, '#132d70');
  context.fillStyle = track;
  context.shadowColor = '#020b21';
  context.shadowBlur = 30;
  context.shadowOffsetX = 12;
  context.fill();
  context.restore();

  for (let i = -4; i <= 4; i++) {
    context.beginPath();
    lane(i);
    context.strokeStyle = i === 1 ? '#bce6ff' : '#9ebfff83';
    context.lineWidth = i === 1 ? 2.4 : 1.3;
    if (i === 1) {
      context.shadowColor = '#7ec8ff';
      context.shadowBlur = 16;
    }
    context.stroke();
    context.shadowBlur = 0;
  }

  context.fillStyle = '#dbedff';
  // A small starting marker gives the lane lines a point of reference.
  context.save();
  context.translate(483, 448);
  context.rotate(-.53);
  for (let row = 0; row < 2; row++) {
    for (let segment = 0; segment < 17; segment++) {
      if ((row + segment) % 2 === 0) context.fillRect(row * 6, segment * 7 - 44, 6, 7);
    }
  }
  context.restore();

  // A deterministic texture avoids layout or artwork changes between visits.
  let noise = 47;
  for (let i = 0; i < 14500; i++) {
    noise = (noise * 16807) % 2147483647;
    const x = noise % width;
    const y = Math.floor(noise / width) % height;
    context.fillStyle = noise % 2 ? '#cce0ff16' : '#0000001c';
    context.fillRect(x, y, 1, 1);
  }
}
