import {stageGalleryTour} from './museumDocentTours';
import {MUSEUM_PUBLIC_ROUTE_HALL_IDS} from './museumPublicRoute';

const [athens, roman, late, south] = MUSEUM_PUBLIC_ROUTE_HALL_IDS;

// World metres throughout. Entry, two gallery types and the crosscut have
// different local axes. Keep the same people on the same sides of a door.
export const witnessChapters = [
  {first:1, name:'What did you see?', hallId:athens},
  {first:5, name:'What can you believe?', hallId:roman},
  {first:9, name:'What belongs together?', hallId:late},
  {first:12, name:'What did you miss?', hallId:south},
];

export const museumWitnessTour = stageGalleryTour({
  id:'witness', continuous:true, hallId:athens, title:'What did you see?',
  invitation:'Follow a horse from the wall of Plato’s cave to a bronze that divides the room. Along the way, watch a race, read a branching diagram and look for signs of fire.',
  gathering:[[108.6,-66.55],[106.45,-67.75],[107.8,-67.95],[108.66,-70.65]],
  stops:[
    {
      hallId:athens, id:'greek-philosophy-reception', title:'Raphael · The impossible meeting',
      object:[76.22,2,-75.88], indicate:[[.55,3.25],'Plato points up'],
      detail:{object:[76.22,1.68,-75.88],from:6.4,until:'You saw the hands',at:[78.17,-75.83]},
      via:[
        [[104.11,-66.7],[102,-68.68],[105.6,-70.15],[104.6,-71.67]],
        [[94.5,-70.02],[94.5,-68.85],[94.5,-71.18],[94.5,-70.11]],
        [[86.3,-70.02],[86.26,-68.82],[86.3,-71.18],[86.37,-70.09]],
        [[81.15,-70.5],[82.76,-71.52],[84,-72.4],[84.1,-71.54]],
      ],
      delay:[1.32,3.3,3.15,4.4],
      places:[[78.07,-73.56],[80.7,-74.04],[79.6,-77.4],[81.2,-75.59]],
    },
    {
      hallId:athens, id:'zeno-elea', title:'Zeno · Halfway there',
      object:[62.34,1.72,-65.1], indicate:[[.36,3.1],[9.66,12.72],[17,19.7]],
      detail:{object:[61.32,1.72,-61.64],from:4.65,until:25.03,at:[64.75,-63.08]},
      via:[[[78.1,-69.9],[78.25,-68.95],[77.9,-71.4],[78.1,-69.95]],
        [[72.35,-69.9],[72.4,-68.9],[72.1,-71.45],[72.65,-69.8]]],
      delay:[1.55,2.05,2.65,2.4],
      places:[[63.89,-66.89],[65.24,-61.55],[66.14,-66.73],[66.53,-65.08]],
    },
    {
      hallId:athens, id:'socrates-trial-death', title:'Socrates · The cup',
      object:[48.24,2,-75.88], indicate:[[.34,3.13],'A painter can do that'],
      detail:{object:[48.24,1.68,-75.88],from:0,until:'Plato begins one account',at:[50.32,-75.82]},
      via:[[[63.25,-69.9],[63.35,-69.05],[63.25,-71.1],[62.95,-69.65]],
        [[58.15,-69.9],[57.95,-68.65],[58.15,-71.35],[59.05,-71.45]]],
      delay:[1.5,4.7,2.3,2.25],
      places:[[50.24,-73.53],[53.99,-74.43],[52.04,-77.53],[53.06,-75.68]],
    },
    {
      hallId:athens, id:'plato-cave-book-vii', title:'Plato · Shadows on a wall',
      object:[34.25,1.99,-64.58], indicate:[[.24,2.4],[4.74,7.33],[12.62,15.64]],
      detail:{object:[33.4,1.81,-60.56],from:1.05,until:'What would persuade you',at:[36.82,-62.17]},
      via:[[[49.9,-69.9],[49.75,-68.9],[49.85,-71.25],[49.75,-69.95]],
        [[44.35,-69.85],[44.35,-68.9],[44.25,-71.6],[44.45,-69.8]]],
      delay:[1.55,2.05,3.4,2.25],
      places:[[36.43,-66.94],[37.86,-60.84],[38.41,-66.24],[39.69,-64.85]],
    },
    {
      hallId:roman, id:'seneca', title:'Seneca · A first impression',
      object:[30,2.12,-72.8], indicate:[[.36,2.97],'This face used to pass'],
      via:[
        [[35.2,-70.02],[35.2,-68.85],[35.2,-71.2],[35.19,-70.12]],
        [[32.25,-70.02],[32.25,-68.85],[32.25,-71.23],[32.25,-69.91]],
      ],
      delay:[1.4,1.9,2.4,3.31],
      places:[[27.7,-71.2],[27.45,-68.65],[31.68,-70.55],[29.74,-68.67]],
    },
    {
      hallId:roman, id:'cynic-frank-speech-in-public', title:'Cynics · Speaking in public',
      object:[21.89,2.15,-59], indicate:[[.9,3.4],'he lights it in broad daylight'],
      via:[
        [[24,-69.25],[24.35,-66.4],[24.3,-70.94],[24.19,-68.5]],
        [[21,-64.3],[18.6,-63.15],[21.69,-65.03],[19.58,-64.71]],
      ],
      delay:[1.25,2.35,2.76,3.2],
      places:[[20.48,-61.5],[18.23,-56.99],[19.25,-61.4],[17.68,-59.46]],
    },
    {
      hallId:roman, id:'epicurean-fourfold-remedy', title:'Epicureans · A letter in stone',
      object:[16.11,2.15,-59], indicate:[[2.1,4.1],'He wanted strangers'],
      delay:[2.19,1.4,1.15,1.6],
      places:[[19.25,-61.25],[17.21,-57.13],[17.8,-61.23],[20.07,-59.33]],
    },
    {
      hallId:roman, id:'skeptical-arguments-preserved', title:'Skeptics · Holding back',
      object:[8,2.15,-72.89], indicate:[[.8,3.1],'Pyrrho is said'],
      via:[
        [[17.7,-64.67],[17.43,-62.9],[15.55,-65.15],[18.46,-64.15]],
        [[12.1,-70.3],[12.45,-68.37],[12.69,-71.47],[12.3,-69.93]],
      ],
      delay:[1.34,1.65,2.9,3.77],
      places:[[6.08,-70.98],[6.13,-68.55],[10.28,-70.98],[8.09,-68.69]],
    },
    {
      hallId:late, id:'aristotle-across-languages', title:'Aristotle · Across languages',
      object:[-22.43,2.12,-75.55], indicate:[[.94,3.8],'Let’s try translating'],
      detail:{object:[-22.43,1.94,-75.55],from:0,until:'If I asked how many animals',at:[-19.99,-75.48]},
      via:[
        [[3.75,-70.02],[3.75,-68.85],[3.75,-71.18],[3.75,-70.12]],
        [[-7.6,-70.02],[-7.6,-68.85],[-7.6,-71.18],[-7.6,-70.13]],
        [[-17,-70.4],[-15.18,-71.44],[-15.5,-72.8],[-14.6,-72.1]],
      ],
      delay:[1.5,2.83,1.85,3.27],
      places:[[-20.55,-73.1],[-17.8,-73.74],[-18.45,-77.6],[-17.39,-75.5]],
    },
    {
      hallId:late, id:'augustine-confessions-memory-time', title:'Augustine · A remembered moment',
      detail:{object:[-24.9,2.3,-64.76],from:0,until:11.7,at:[-27.37,-64.48]},
      object:[-24.9,2.12,-64.45], indicate:[[2,4],[10.2,13.6]],
      via:[
        [[-21.4,-70.02],[-21.45,-68.85],[-21.4,-71.18],[-21.39,-70.11]],
        [[-26.8,-70.02],[-27.48,-69.04],[-26.83,-71.34],[-26.71,-70.07]],
      ],
      delay:[1.22,2.76,1.54,3.1],
      places:[[-26.78,-66.76],[-28.47,-62.63],[-30.75,-66.27],[-29.96,-64.39]],
    },
    {
      hallId:late, id:'porphyrian-tree-classification', title:'Porphyry · A fork in the tree',
      object:[-43.57,2.12,-75.55], indicate:[[.52,3.4],'The fourth says animal','A broad kind'],
      detail:{object:[-43.57,1.98,-75.55],from:0,until:'This later tree',at:[-46.2,-75.58]},
      via:[
        [[-34.98,-70.09],[-34.99,-69.25],[-35.09,-70.74],[-34.57,-70.15]],
        [[-44.85,-69.58],[-44.91,-68.36],[-44.81,-71.2],[-44.06,-71.08]],
      ],
      delay:[1.35,4.89,1.84,4.36],
      places:[[-45.72,-73.23],[-47.6,-77.72],[-48.95,-73.75],[-48.55,-75.55]],
    },
    {
      hallId:south, id:'vedanta', title:'Vedānta · Reading together',
      object:[-66.6,2.05,-59.21], indicate:[[1.25,4.1],'You work your thumb'],
      via:[
        [[-52.5,-70.02],[-52.78,-68.67],[-52.47,-71.17],[-52.48,-70.09]],
        [[-63.35,-70.02],[-62.76,-68.73],[-63.35,-71.18],[-63.38,-70.55]],
      ],
      delay:[1.4,4.55,2.1,4.34],
      places:[[-64.31,-61.72],[-68.57,-62.6],[-64.47,-64.51],[-66.6,-64.06]],
    },
    {
      hallId:south, id:'patanjali-yogasutra-manuscript', title:'Patañjali · How the mind moves',
      detail:{object:[-73.44,1.88,-64.45],from:0,until:'These pages come',at:[-76.1,-64.45]},
      object:[-73.44,2.12,-64.45], indicate:[[.8,3.9],'These pages come'],
      via:[
        [[-69.47,-70.07],[-69.5,-68.85],[-69.5,-71.36],[-69.56,-69.79]],
        [[-75.1,-69.94],[-75.15,-68.85],[-75.16,-71.21],[-75.21,-70.43]],
      ],
      delay:[1.44,3.45,3,2.32],
      places:[[-75.57,-66.8],[-76.64,-62.25],[-79.35,-65.97],[-78.14,-64.47]],
    },
    {
      hallId:south, id:'nyaya-smoke-fire-inference', title:'Nyāya · Is that smoke?',
      object:[-84.64,2.12,-75.55], indicate:[[.75,3.8],'NASA describes winter haze'],
      via:[
        [[-81.01,-70],[-81.03,-68.77],[-81.08,-71.15],[-80.89,-70.36]],
        [[-86.35,-70.02],[-87.19,-68.94],[-86.36,-71.18],[-86.71,-70.05]],
      ],
      delay:[1.12,3.96,2,4.14],
      places:[[-86.79,-73.13],[-88.55,-77.49],[-89.93,-73.73],[-89.15,-75.55]],
    },
    {
      hallId:south, id:'jainism', title:'Jainism · One bronze, two shadows',
      object:[-105.58,1.87,-60.31], indicate:[[.25,2.72],[8.36,10.86],[19.1,21.9]],
      via:[
        [[-88.82,-70.99],[-87.49,-74.24],[-90.22,-71.01],[-90.41,-73.82]],
        [[-91.41,-70.04],[-91.96,-68.7],[-90.87,-71.34],[-91.42,-69.66]],
        [[-97.13,-69.2],[-96.39,-69.05],[-97.48,-71.19],[-97.35,-70.12]],
        [[-100.51,-66.41],[-98.52,-64.64],[-98.15,-66.26],[-100.61,-65.45]],
        [[-103.43,-64.38],[-102.75,-61.85],[-102.96,-62.13],[-101.32,-63.62]],
      ],
      delay:[1.21,1.69,3.49,4.74],
      places:[[-103.5,-63.26],[-104.16,-58.9],[-103.84,-61.74],[-102.31,-61.06]],
    },
    {
      hallId:south, id:'south-ashoka-public-dhamma', title:'Ashoka · The lions of Sarnath',
      object:[-107.04,2.12,-75.55], indicate:[[.6,3.3],'There’s a fourth looking away'],
      via:[
        [[-102.89,-65.23],[-103.26,-63.51],[-103.11,-63.18],[-102.31,-64.48]],
        [[-103.03,-69.13],[-102.99,-69.16],[-101.72,-72.68],[-103.68,-69.08]],
        [[-108.37,-70.38],[-109.16,-68.68],[-109.02,-69.39],[-109.41,-69.64]],
      ],
      delay:[1.53,2.41,3.54,4.11],
      places:[[-109,-73.25],[-110.78,-77.6],[-112.24,-73.63],[-111.71,-75.55]],
    },
  ],
});
