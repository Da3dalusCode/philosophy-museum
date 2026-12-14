import {Download, X} from 'lucide-react';
import {useId, useLayoutEffect, useMemo, useRef, useState} from 'react';
import type {MuseumPublicHallId} from '../../data/museumCatalog';
import {galleryLabels} from '../../data/museum/museumMapLabels';
import {getMuseumPublicGalleryNumber, MUSEUM_PUBLIC_ROUTE_HALL_IDS} from '../../data/museum/museumPublicRoute';
import {MuseumModal} from './MuseumModal';
import './museumVisitPostcard.css';

// Original parting questions, keyed to the gallery that ended this visit.
const questions: Record<MuseumPublicHallId, string> = {
  'mediterranean-beginnings-classical': 'Which of your convictions would you most like Socrates to question?',
  'hellenistic-roman-ways': 'Which small pleasure would you miss most if you lost it tomorrow?',
  'late-antiquity-inheritance': 'When you look inward, what do you find that you share with everyone?',
  'classical-south-asian-worlds': 'When two duties pull you apart, how do you decide which to follow?',
  'buddhist-philosophies': 'What would change if you let a desire pass without acting on it?',
  'classical-chinese-traditions': 'Which part of your daily routine teaches you how to treat others?',
  'east-asian-continuities': 'When has someone helped you see a fault that you could not see alone?',
  'islamic-philosophical-worlds': 'If you could feel nothing of your body, would you still know you exist?',
  'jewish-philosophy': 'What can you learn from a disagreement that no one wins?',
  'latin-christian-scholastic': 'Could you give the strongest argument against your own belief?',
  'core-questions-forum': 'Which question would you still ask if you knew it had no final answer?',
  'renaissance-humanism-new-method': 'What would you look at first under a microscope?',
  'rationalism-mind-nature-system': 'If this were a dream, what could you still be certain of?',
  'empiricism-science-political-order': 'How much of what you expect tomorrow rests on habit?',
  'enlightenment-revolution-kant': 'Which private exception would you be willing to make a rule for everyone?',
  'german-idealism-afterlives': 'Whose recognition has changed the way you see yourself?',
  'utility-liberty-history-capital': 'Who made the things you touched today, and how free were they?',
  'faith-pessimism-life-value': 'If you had to live today again and again, what would you choose to do next?',
  'pragmatism-democratic-inquiry': 'If you changed your mind tonight, what would you do differently tomorrow?',
  'analytic-traditions': 'Which word changes its meaning when you say it to a friend?',
  'phenomenology-existence-embodiment': 'How does a familiar room change when someone you love walks in?',
  'critique-power-deconstruction': 'Who gets to decide what counts as normal where you live?',
  'moral-life-practical-reason': 'What do you owe a stranger who will never know you helped?',
  'justice-democratic-reason': 'Which rule would you choose before you knew your place in society?',
  'feminist-philosophies': 'Whose work becomes visible only when they stop doing it?',
  'colonialism-race-liberation': 'Whose account of your city is missing from its monuments?',
};

type Ink = CanvasRenderingContext2D;
const teal = '#103438', gold = '#ebb764', paper = '#f8edd6', red = '#9c3623';
const tau = Math.PI * 2;
const number = (n: number) => String(n).padStart(2, '0');

function line(c: Ink, path: string, stroke: string, width = 2) {
  c.strokeStyle = stroke;
  c.lineWidth = width;
  c.stroke(new Path2D(path));
}

function type(c: Ink, text: string, x: number, y: number, font: string, color: string, width: number, spacing = 0) {
  c.font = font;
  c.letterSpacing = spacing + 'px';
  c.textAlign = 'center';
  c.fillStyle = color;
  c.fillText(text, x, y, width);
}

// An architectural print with a cutaway of the skylight above
// the armillary. Split the brass bands into back and front arcs around the Sun.
function drawFrontispiece(c: Ink) {
  c.save();
  c.translate(450, 584);
  c.beginPath();
  c.rect(-400, -534, 800, 1100);
  c.clip();
  const sky = c.createLinearGradient(0, -534, 0, 350);
  sky.addColorStop(0, '#0c2e36');
  sky.addColorStop(.48, '#216565');
  sky.addColorStop(.8, '#d6794d');
  sky.addColorStop(1, gold);
  c.fillStyle = sky;
  c.fillRect(-400, -534, 800, 1100);

  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const disc = (x: number, y: number, radius: number, fill: string) => {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, radius, 0, tau);
    c.fill();
  };
  // Radiating light passing between the ribs of the dome.
  for (let i = 0; i < 120; i++) {
    c.rotate(tau / 120);
    rect(-1, 87, i % 5 === 0 ? 4 : 1.5, i % 5 === 0 ? 318 : 250, '#ffe2a559');
  }
  for (let r = 350; r < 570; r += 47) {
    c.beginPath();
    c.arc(0, 36, r, Math.PI, tau);
    c.lineWidth = 3;
    c.strokeStyle = '#eab973b0';
    c.stroke();
  }
  for (let i = -8; i <= 8; i++) {
    const a = i * Math.PI / 16;
    line(c, `M${350 * Math.sin(a)} ${36 - 350 * Math.cos(a)} L${760 * Math.sin(a)} ${36 - 760 * Math.cos(a)}`, gold, 4);
  }
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    // Fluted columns and mouldings at the frame.
    c.fillStyle = teal;
    c.fill(new Path2D('M400 390 V-290 Q313 -241 313 60 V390Z'));
    for (let i = 0; i < 6; i++) rect(324 + i * 14, -78, 4, 393, '#be9050');
    for (const y of [-110, 315]) {
      rect(298, y, 110, 31, teal);
      rect(298, y, 110, 5, gold);
      rect(306, y + 17, 110, 3, gold);
    }
    line(c, 'M313 -109 Q312 -245 440 -284', gold, 6);
    for (let i = 0; i < 3; i++) {
      c.save();
      c.translate([167, 285, 253][i], [-269, -97, 198][i]);
      c.fillStyle = paper;
      c.fill(new Path2D('M0 -23 Q2 -2 14 0 Q2 2 0 23 Q-2 2 -14 0 Q-2 -2 0 -23'));
      c.restore();
    }
    c.restore();
  }
  rect(-400, 342, 800, 240, teal);
  for (let i = 0; i < 4; i++) rect(-400, 352 + 6 * i ** 2, 800, 2 + i, '#c18445');
  for (let i = -6; i <= 6; i++) line(c, `M${i * 70} 343 L${i * 120} 451`, '#c18445');
  // The plinth and the tilted polar axis.
  for (const [y, w, h] of [[211, 40, 102], [276, 75, 33], [301, 107, 62], [349, 134, 20]]) {
    rect(-w, y, 2 * w, h, teal);
    rect(-w, y, 2 * w, 5, gold);
    rect(w - 7, y, 5, h, gold);
  }
  const metal = c.createLinearGradient(-210, -130, 200, 139);
  metal.addColorStop(0, '#cf8745');
  metal.addColorStop(.33, '#fff0b4');
  metal.addColorStop(.65, '#e0a855');
  metal.addColorStop(1, '#ffdf8d');
  const rings = (front: boolean) => {
    for (const [rx, ry, angle, width] of [[235, 235, 0, 13], [102, 222, .409, 9], [214, 72, -.409, 13], [269, 50, 0, 12]]) {
      c.beginPath();
      c.ellipse(0, 0, rx, ry, angle, front ? 0 : Math.PI, front ? Math.PI : tau);
      c.strokeStyle = teal;
      c.lineWidth = width + 8;
      c.stroke();
      c.strokeStyle = metal;
      c.lineWidth = width;
      c.stroke();
    }
  };
  rings(false);
  c.save();
  c.rotate(.409);
  rect(-6, -276, 12, 552, teal);
  rect(-3, -276, 6, 552, gold);
  for (const y of [-273, 273]) disc(0, y, 11, gold);
  c.restore();
  for (let i = 0; i < 96; i++) {
    c.rotate(tau / 96);
    rect(-1.5, 240, 3, i % 4 ? 6 : 15, gold);
    if (i % 2 === 0) rect(-2, 86, 4, i % 4 ? 18 : 42, '#ffdd86');
  }
  disc(0, 0, 79, '#e07435');
  disc(-4, -5, 73, '#ffc457');
  disc(-10, -12, 63, '#fff1a9');
  rings(true);
  rect(-400, 452, 800, 125, teal);
  rect(-400, 452, 800, 5, gold);
  type(c, 'THE GRAND ENTRANCE', 0, 518, '30px Georgia, serif', paper, 716, 8);
  c.restore();
}

function drawCard(canvas: HTMLCanvasElement, visited: Set<number>, last: string, question: string, date: string) {
  const c = canvas.getContext('2d', {alpha: false});
  if (!c) return false;
  c.setTransform(canvas.width / 1800, 0, 0, canvas.height / 1200, 0, 0);
  c.fillStyle = paper;
  c.fillRect(0, 0, 1800, 1200);
  drawFrontispiece(c);
  c.strokeStyle = '#b89255';
  c.lineWidth = 2;
  c.strokeRect(28, 28, 1744, 1144);
  const small = 'bold 25px Arial, sans-serif';
  type(c, 'A POSTCARD FROM', 1089, 138, small, red, 349, 5);
  type(c, date, 1574, 138, small, red, 264, 4);
  type(c, 'Philosophy Museum', 1305, 246, '89px Georgia, serif', teal, 797);
  line(c, 'M909 301 H1702 M909 309 H1702', '#b89255');
  type(c, last.toUpperCase(), 1305, 410, small, red, 800, 3);

  // Balance the line lengths without relying on a specific installed font.
  c.font = 'italic 66px Georgia, serif';
  c.letterSpacing = '0px';
  const words = question.split(' ');
  const lines: string[] = [];
  while (words.length) {
    let row = words.shift()!;
    const total = c.measureText([row, ...words].join(' ')).width;
    const target = total / Math.ceil(total / 780);
    while (words.length) {
      const next = row + ' ' + words[0];
      const width = c.measureText(next).width;
      if (width > 780 || (total > 780 && (width + c.measureText(row).width) / 2 > target)) break;
      row = next;
      words.shift();
    }
    lines.push(row);
  }
  const step = Math.min(78, 308 / lines.length);
  lines.forEach((text, i) => type(c, text, 1305, 611 + (i - (lines.length - 1) / 2) * step,
    `italic ${Math.min(66, step * .89)}px Georgia, serif`, teal, 784));
  line(c, 'M909 804 H1272 M1338 804 H1702', '#b89255');
  c.fillStyle = red;
  c.fill(new Path2D('M1305 784 L1312 797 L1325 804 L1312 811 L1305 824 L1298 811 L1285 804 L1298 797Z'));
  type(c, 'GALLERIES VISITED', 1112, 890, small, teal, 400, 4);
  type(c, number(visited.size) + ' / 26', 1620, 890, small, teal, 164, 4);
  MUSEUM_PUBLIC_ROUTE_HALL_IDS.forEach((_, i) => {
    const x = 939 + (i % 13) * 61, y = i < 13 ? 969 : 1046;
    const punched = visited.has(i + 1);
    c.beginPath();
    c.arc(x, y, 25, 0, tau);
    c.fillStyle = punched ? red : paper;
    c.strokeStyle = punched ? red : '#bc9f70';
    c.fill();
    c.stroke();
    type(c, number(i + 1), x, y + 9, 'bold 24px Arial, sans-serif', punched ? paper : '#6a6456', 45);
  });
  return true;
}

export function MuseumVisitPostcard({galleries, onClose, returnFocus}: {
  galleries: readonly MuseumPublicHallId[];
  onClose: () => void;
  returnFocus?: HTMLElement | null;
}) {
  const id = useId();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState('');
  const [date] = useState(() => new Date().toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  }).toUpperCase());
  const visited = useMemo(() => new Set(galleries.filter(hall => questions[hall]).map(getMuseumPublicGalleryNumber)), [galleries]);
  const last = galleries.at(-1);
  const n = last && getMuseumPublicGalleryNumber(last);
  const caption = n ? `Gallery ${number(n)}  ·  ${galleryLabels[n - 1].join(' ')}` : 'Grand Entrance';
  const question = (last && questions[last]) || 'Which question brought you through the door today?';
  useLayoutEffect(() => {
    const preview = canvas.current!;
    // Draw at the actual display resolution to keep small type legible.
    // Allocate the full print surface only when a visitor asks for a file.
    const paint = () => {
      const units = Math.min(600, Math.ceil(preview.clientWidth * window.devicePixelRatio / 3));
      preview.width = units * 3;
      preview.height = units * 2;
      if (!drawCard(preview, visited, caption, question, date)) setError('Unable to draw the postcard in this browser.');
    };
    const resize = new ResizeObserver(paint);
    resize.observe(preview);
    return () => resize.disconnect();
  }, [visited, caption, question, date]);

  const download = () => {
    const print = document.createElement('canvas');
    print.width = 1800;
    print.height = 1200;
    if (!drawCard(print, visited, caption, question, date)) return setError('Unable to draw the postcard in this browser.');
    print.toBlob(blob => {
      if (!blob) return setError('Unable to save this postcard.');
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'philosophy-museum-' + date.toLowerCase().replaceAll(' ', '-') + '.png';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    }, 'image/png');
  };

  return <MuseumModal labelledBy={id} onClose={onClose} returnFocus={returnFocus} panelClassName="museum-postcard">
    <div className="museum-postcard-heading">
      <h2 id={id}>Your museum postcard</h2>
      <button type="button" className="museum-icon-button" onClick={onClose} aria-label="Close postcard"><X/></button>
    </div>
    <canvas ref={canvas} role="img"
      aria-label={`The Sun and armillary under the entrance dome. ${date}. ${visited.size ? 'Galleries visited ' + [...visited].join(', ') : 'Grand Entrance'}.`}/>
    <div className="museum-postcard-foot">
      <div>
        <p className="eyebrow">{caption}</p>
        <p>{question}</p>
      </div>
      {error ? <p role="alert">{error}</p> :
        <button type="button" className="btn btn-primary" onClick={download}><Download size={18}/>Download PNG</button>}
    </div>
  </MuseumModal>;
}
