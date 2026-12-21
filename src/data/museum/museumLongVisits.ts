import type {DocentStop, DocentTour} from './museumDocentTours';
import {museumWitnessTour} from './museumWitnessTour';
import {MUSEUM_PUBLIC_ROUTE_HALL_IDS as halls} from './museumPublicRoute';
import {longVisitRecordings as recordings, longVisitDirections as directions} from './museumLongVisitRecordings';
import questions from './museumLongVisitQuestions.json';
import {longVisitPaths} from './museumLongVisitPaths';
import {stageLongVisit} from './museumLongVisitStaging';

// The poses are measured from the installed works. Their positions alone
// can select the picture next door. Keep the reader ID on every arrival.
const first: DocentStop[] = [
  {
    hallId:halls[0], id:'anaximander', title:'Anaximander’s Earth',
    studyAssets:['anaximander-world-map'], object:[82,1.7136,-59.15], portrait:[82,-62.9975,3.1416,0.003],
    places:[[80.1,-60.3],[81.81,-62.77],[82.95,-62.58],[82,-61.6291]], indicate:[], setback:1.35,
    ...longVisitPaths['first-01'],
  },
  {
    hallId:halls[0], id:'greek-philosophy-reception', title:'Raphael’s Athens',
    studyAssets:['greek-philosophy-reception-interpretive'], object:[76.12,2.0548,-75.885], portrait:[83.16,-75.885,1.5708,-0.0698],
    places:[[78.42,-77.79],[81.08,-76.08],[80.32,-74.75],[79.936,-75.885]], indicate:[],
    ...longVisitPaths['first-02'],
  },
  {
    hallId:halls[0], id:'parmenides', title:'Parmenides and change',
    studyAssets:['parmenides-raphael-traditional'], object:[66.2,1.7136,-59.15], portrait:[66.2,-62.9975,3.1416,0.003],
    places:[[63.54,-60.11],[65.63,-62.77],[66.77,-62.77],[66.2,-61.6291]], indicate:[],
    ...longVisitPaths['first-03'],
  },
  {
    hallId:halls[0], id:'zeno-elea', title:'Zeno’s runner',
    studyAssets:['zeno-elea-rijksmuseum-print'], object:[61.18,1.735,-61.64], portrait:[65.55,-61.64,1.5708,0.01],
    places:[[63.54,-60.11],[65.63,-62.77],[66.77,-62.77],[64.68,-61.64]], indicate:[],
    ...longVisitPaths['first-04'],
  },
  {
    hallId:halls[0], id:'democritus', title:'Democritus and atoms',
    studyAssets:['democritus-velazquez'], object:[64.5,1.7136,-80.85], portrait:[64.5,-77.0025,0,0.003],
    places:[[62.6,-79.7],[64.31,-77.23],[65.45,-77.42],[64.5,-78.3709]], indicate:[], setback:1.36,
    ...longVisitPaths['first-05'],
  },
  {
    hallId:halls[0], id:'socrates-trial-death', title:'Socrates and courage',
    studyAssets:['socrates-trial-interpretive'], object:[48.12,2.0548,-75.885], portrait:[54.806,-75.885,1.5708,0.0627],
    places:[[50.42,-77.78],[53.08,-76.07],[52.13,-74.74],[51.936,-75.885]], indicate:[],
    ...longVisitPaths['first-06'],
  },
  {
    hallId:halls[0], id:'plato-cave-book-vii', title:'Plato’s Cave',
    studyAssets:['plato-cave-interpretive-illustration'], object:[33.18,1.8274,-60.56], portrait:[39.7081,-60.56,1.5708,0.038],
    places:[[35.39,-59.04],[37.67,-61.7],[37.67,-62.84],[36.53,-60.56]], indicate:[],
    ...longVisitPaths['first-07'],
  },
  {
    hallId:halls[0], id:'aristotle', title:'Aristotle at work',
    studyAssets:['aristotle-altemps-bust','aristotle-athenian-constitution-papyrus'], object:[40,1.8415,-80.85], portrait:[40,-75.4035,0,0.0325],
    places:[[38.29,-79.24],[39.81,-76.77],[40.95,-76.96],[40,-77.9106]], indicate:[],
    ...longVisitPaths['first-08'],
  },
  {
    hallId:halls[1], id:'marcus-aurelius', title:'Marcus Aurelius',
    studyAssets:['stoicism-marcus-aurelius-bust'], object:[31.8,2.0896,-77.25], portrait:[26.3535,-77.25,-1.5708,0.0846],
    places:[[26.55,-76.11],[27.12,-77.06],[27.31,-78.2],[28.2594,-77.25]], indicate:[],
    ...longVisitPaths['first-09'],
  },
  {
    hallId:halls[1], id:'epictetus', title:'Epictetus at the baths',
    studyAssets:['epictetus-enchiridion-frontispiece'], object:[22,2.0896,-81], portrait:[17.06,-81,-1.5708,0.0904],
    places:[[19.79,-79.29],[17.32,-81.19],[17.51,-80.05],[18.4594,-81]], indicate:[],
    ...longVisitPaths['first-10'],
  },
  {
    hallId:halls[1], id:'cynic-hipparchia-crates', title:'Hipparchia and Crates',
    studyAssets:['cynic-hipparchia-crates-print'], object:[30,2.1152,-64.8], portrait:[30,-59.3353,0,0.0857],
    places:[[27.67,-62.92],[29.95,-59.69],[28.43,-61.97],[30,-60.927]], indicate:[],
    ...longVisitPaths['first-11'],
  },
  {
    hallId:halls[1], id:'cynicism', title:'Diogenes and Alexander',
    studyAssets:['cynicism-alexander-and-diogenes'], object:[28,2.0896,-57.2], portrait:[28,-62.6465,-3.1416,0.0846],
    places:[[27.67,-62.92],[29.95,-59.69],[28.43,-61.97],[28,-60.7406]], indicate:[],
    ...longVisitPaths['first-12'],
  },
  {
    hallId:halls[1], id:'epicurus', title:'Dinner with Epicurus',
    studyAssets:['epicureanism-double-herm'], object:[6.2,2.0896,-61], portrait:[11.6465,-61,-4.7124,0.0846],
    places:[[8.86,-59.62],[10.95,-60.95],[10.19,-62.09],[9.7406,-61]], indicate:[], setback:1.64,
    ...longVisitPaths['first-13'],
  },
  {
    hallId:halls[1], id:'lucretius', title:'Lucretius and death',
    studyAssets:['epicureanism-lucretius-manuscript'], object:[13.8,2.0896,-59], portrait:[8.3535,-59,-1.5708,0.0846],
    places:[[8.86,-59.62],[10.95,-60.95],[10.19,-62.09],[10.2594,-59]], indicate:[],
    ...longVisitPaths['first-14'],
  },
  {
    hallId:halls[1], id:'skeptical-arguments-preserved', title:'Two storms at sea',
    studyAssets:['skeptical-sextus-adversus-edition'], object:[8,2.1152,-73], portrait:[8,-67.98,0,0.091],
    places:[[10.09,-70.84],[6.86,-68.94],[9.14,-68.94],[8,-69.127]], indicate:[], setback:.79,
    ...longVisitPaths['first-15'],
  },
  {
    hallId:halls[2], id:'boethius-philosophy-in-prison', title:'Boethius in prison',
    studyAssets:['late-boethius-consolation-manuscript'], object:[-14.3333,2.1602,-80.85], portrait:[-14.3333,-74.154,0,0.0734],
    places:[[-18.55,-77.74],[-16.84,-76.79],[-17.98,-76.79],[-14.3333,-75.75]], indicate:[],
    ...longVisitPaths['first-16'],
  },
  {
    hallId:halls[2], id:'aristotle-across-languages', title:'Aristotle in Arabic',
    studyAssets:['late-arabic-aristotle'], object:[-22.55,2.1602,-75.55], portrait:[-15.854,-75.55,1.5708,0.0734],
    places:[[-18.55,-77.74],[-16.84,-76.79],[-17.98,-76.79],[-17.45,-75.55]], indicate:[],
    ...longVisitPaths['first-17'],
  },
  {
    hallId:halls[2], id:'augustine-confessions-memory-time', title:'Augustine and time',
    studyAssets:['late-augustine-confessions-manuscript'], object:[-24.78,2.1602,-64.4501], portrait:[-31.476,-64.45,4.7124,0.0734],
    places:[[-28.36,-66.35],[-29.5,-65.78],[-29.5,-63.12],[-29.88,-64.45]], indicate:[], setback:.46,
    ...longVisitPaths['first-18'],
  },
  {
    hallId:halls[2], id:'porphyrian-tree-classification', title:'Porphyry’s tree',
    studyAssets:['neoplatonic-porphyrian-tree'], object:[-42.43,2.1362,-79.56], portrait:[-49.0563,-79.39,4.7384,-0.0622],
    places:[[-44.79,-81.08],[-47.26,-79.56],[-47.26,-78.42],[-45.93,-79.56]], indicate:[],
    ...longVisitPaths['first-19'],
  },
  {
    hallId:halls[2], id:'plotinus', title:'Plotinus and the One',
    studyAssets:['neoplatonism-plotinus-ostia'], object:[-51.6667,2.121,-80.85], portrait:[-51.6667,-74.524,0,0.0759],
    places:[[-53.38,-77.98],[-51.86,-75.51],[-50.72,-75.7],[-51.6667,-76.65]], indicate:[],
    ...longVisitPaths['first-20'],
  },
  {
    hallId:halls[3], id:'shankara', title:'Śaṅkara and the Vedas',
    studyAssets:['shankara-ravi-varma'], object:[-66.6,2.121,-80.85], portrait:[-66.6,-74.524,0,0.0759],
    places:[[-68.31,-77.98],[-66.79,-75.51],[-65.65,-75.7],[-66.6,-76.65]], indicate:[], setback:.8,
    ...longVisitPaths['first-21'],
  },
  {
    hallId:halls[3], id:'ramanuja', title:'Rāmānuja on prayer',
    studyAssets:['ramanuja-statue-cc0'], object:[-71.08,2.121,-64.45], portrait:[-64.754,-64.45,1.5708,0.0759],
    places:[[-68.21,-66.16],[-65.74,-64.64],[-65.93,-63.5],[-66.88,-64.45]], indicate:[],
    ...longVisitPaths['first-22'],
  },
  {
    hallId:halls[3], id:'patanjali-yogasutra-manuscript', title:'Patañjali and the mind',
    studyAssets:['patanjali-yoga-sutra-manuscript'], object:[-73.32,2.1152,-64.45], portrait:[-80.016,-64.45,4.7124,0.0734],
    places:[[-75.67,-66.35],[-77.38,-65.59],[-77.38,-63.31],[-77.193,-64.45]], indicate:[],
    ...longVisitPaths['first-23'],
  },
  {
    hallId:halls[3], id:'nyaya-smoke-fire-inference', title:'Nyāya and the kiln',
    studyAssets:['nyaya-smoke-fire-inference'], object:[-83.34,2.1114,-79.66], portrait:[-90.1725,-79.66,4.7124,-0.0663],
    places:[[-85.7,-81.18],[-88.17,-79.47],[-88.36,-78.33],[-86.84,-79.66]], indicate:[],
    ...longVisitPaths['first-24'],
  },
  {
    hallId:halls[3], id:'kanada-atomism-dyads', title:'Kaṇāda’s atoms',
    studyAssets:['kanada-atomic-theory-illustration'], object:[-84.52,2.1152,-64.45], portrait:[-91.216,-64.45,4.7124,0.0734],
    places:[[-86.68,-66.54],[-88.58,-65.59],[-88.58,-63.31],[-88.393,-64.45]], indicate:[],
    ...longVisitPaths['first-25'],
  },
  {
    hallId:halls[3], id:'jainism', title:'One bronze, two shadows',
    studyAssets:['jain-lokapurusha-cosmology'], object:[-105.6817,1.8751,-60.2939], portrait:[-98.7624,-60.66,1.6218,-0.0602],
    places:[[-103.55,-62.33],[-101.08,-61],[-99.94,-61],[-102.22,-60.81]], indicate:[],
    ...longVisitPaths['first-26'],
  },
  {
    hallId:halls[3], id:'jain-samavasarana-open-assembly', title:'An audience of many kinds',
    studyAssets:['jain-samavasarana-peaceful-assembly'], object:[-104.68,2.1152,-75.55], portrait:[-97.984,-75.55,1.5708,0.0734],
    places:[[-102.33,-77.45],[-99.48,-75.55],[-100.62,-76.69],[-100.807,-75.55]], indicate:[],
    ...longVisitPaths['first-27'],
  },
  {
    hallId:halls[3], id:'south-ibadat-khana-plurality', title:'An audience with Akbar',
    studyAssets:['south-ibadat-khana-debate'], object:[-116.38,2.1152,-64.45], portrait:[-112.507,-64.45,1.5708,0.107],
    places:[[-114.03,-62.55],[-112.32,-65.59],[-112.32,-63.31],[-112.507,-64.45]], indicate:[],
    ...longVisitPaths['first-28'],
  },
];

const giants: DocentStop[] = [
  {
    hallId:halls[0], id:'plato-republic', title:'Socrates, Plato and Aristotle',
    studyAssets:['plato-republic-justice-ideal-city'], object:[34.15,2.146,-75.425], portrait:[41.84,-75.425,1.5708,0.0711],
    places:[[36.12,-77.48],[39.54,-73.47],[42.26,-77.74],[40.81,-75.425]], indicate:[], framedListeners:true,
    transfer:true,
  },
  {
    hallId:halls[5], id:'china-confucian-ritual-music', title:'Confucius and the missing sheep',
    studyAssets:['china-eastern-zhou-stone-chimes'], object:[-30,1.8442,-39], portrait:[-30,-44.14,-3.1416,0.0314],
    places:[[-28.1,-40.65],[-31.14,-42.93],[-28.86,-43.31],[-30,-42.1732]], indicate:[],
    transfer:true,
  },
  {
    hallId:halls[5], id:'china-guodian-laozi', title:'Laozi and the space between us',
    studyAssets:['china-guodian-daoist-bamboo-slips'], object:[-16,1.8442,-53], portrait:[-21.14,-53,-1.5708,0.0314],
    places:[[-17.84,-51.29],[-20.5,-51.67],[-20.31,-54.33],[-19.1732,-53]], indicate:[],
    ...longVisitPaths['giants-03'],
  },
  {
    hallId:halls[1], id:'marcus-aurelius', title:'Marcus Aurelius and the purple robe',
    studyAssets:['stoicism-marcus-aurelius-bust'], object:[31.8,2.0896,-77.25], portrait:[26.3535,-77.25,-1.5708,0.0846],
    places:[[30.09,-79.14],[27.12,-79.72],[27.31,-78.58],[28.2594,-77.25]], indicate:[],
    transfer:true,
  },
  {
    hallId:halls[11], id:'machiavelli', title:'Machiavelli and a broken promise',
    studyAssets:['machiavelli-santi-di-tito'], object:[-60.6667,1.8414,-3.15], portrait:[-60.6667,-8.5965,3.1416,0.0325],
    places:[[-62.36,-4.85],[-62.41,-8.32],[-58.68,-8.77],[-60.6667,-7.7]], indicate:[],
    transfer:true,
  },
  {
    hallId:halls[4], id:'buddha', title:'The Buddha and the second arrow',
    studyAssets:['buddha-gandhara-meditating'], object:[-83.4,2.121,-52.85], portrait:[-83.4,-46.524,0,0.0759],
    places:[[-85.3,-50.17],[-84.54,-48.46],[-82.07,-48.65],[-83.4,-48.65]], indicate:[],
    transfer:true,
  },
  {
    hallId:halls[4], id:'nagarjuna-root-verses-middle-way', title:'Nāgārjuna and emptiness',
    studyAssets:['nagarjuna-composes-madhyamaka-relief'], object:[-76.68,2.1152,-36.45], portrait:[-69.984,-36.45,1.5708,0.0734],
    places:[[-74.33,-34.55],[-71.86,-37.59],[-72.81,-35.12],[-72.807,-36.45]], indicate:[], setback:2.28,
    ...longVisitPaths['giants-07'],
  },
  {
    hallId:halls[7], id:'avicenna-floating-person', title:'Avicenna’s floating person',
    studyAssets:['avicenna-later-miniature'], object:[73.32,2.1152,-36.45], portrait:[80.52,-36.45,1.5708,0.0734],
    places:[[75.67,-34.55],[80.11,-33.33],[78.89,-33.16],[79.48,-36.45]], indicate:[], framedListeners:true,
    transfer:true,
  },
  {
    hallId:halls[12], id:'descartes-treatise-man-embodiment', title:'Descartes and the missing eyes',
    studyAssets:['rationalism-descartes-pineal'], object:[-108.45,2.1602,-19.5501], portrait:[-115.146,-19.55,4.7124,0.0734],
    places:[[-112.03,-21.45],[-113.17,-20.88],[-114.12,-18.41],[-113.55,-19.55]], indicate:[],
    transfer:true,
  },
  {
    hallId:halls[12], id:'spinoza-ethics-geometrical-order', title:'Spinoza raises a hand',
    studyAssets:['rationalism-ethics-propositions'], object:[-106.22,2.1602,-8.45], portrait:[-99.524,-8.45,1.5708,0.0734],
    places:[[-102.45,-10.16],[-99.79,-9.78],[-100.17,-7.12],[-101.12,-8.45]], indicate:[],
    ...longVisitPaths['giants-10'],
  },
  {
    hallId:halls[13], id:'hume-causation-billiard-table', title:'Hume at the billiard table',
    studyAssets:['empiricism-hume-billiards'], object:[-105.0307,0.8989,19.517], portrait:[-97.2113,19.55,1.5708,-0.1598],
    places:[[-102.9,21.75],[-97.47,20.82],[-99.93,16.37],[-99.36701,19.73119]], indicate:[],
    transfer:true,
  },
  {
    hallId:halls[14], id:'enlightenment-kant-sublime', title:'Kant at the shore',
    studyAssets:['enlightenment-kant-sublime-monk-sea'], object:[-75,2.1152,26.8], portrait:[-75,21.3353,-3.1416,0.0857],
    places:[[-76.71,24.26],[-73.67,21.98],[-76.33,21.98],[-75,22.927]], indicate:[],
    transfer:true,
  },
  {
    hallId:halls[14], id:'enlightenment-rousseau-botany', title:'Rousseau and the common good',
    studyAssets:['enlightenment-rousseau-botanizing'], object:[-86,2.1152,11], portrait:[-86,16.02,0,0.091],
    places:[[-87.7,13.54],[-87.33,15.82],[-84.67,15.82],[-86,14.873]], indicate:[],
    ...longVisitPaths['giants-13'],
  },
  {
    hallId:halls[15], id:'hegel-lecture-room', title:'Hegel’s students',
    studyAssets:['german-idealism-hegel-lecturing-kugler'], object:[-31.88,2.1602,19.55], portrait:[-23.58,19.55,1.5708,0.0734],
    places:[[-29.48,17.41],[-24.42,20.83],[-24.91,17.48],[-24.89,19.55]], indicate:[], framedListeners:true,
    transfer:true,
  },
  {
    hallId:halls[16], id:'capital-alienated-labor', title:'Marx and the orchestra',
    studyAssets:['utility-menzel-iron-rolling-mill'], object:[45.88,2.1602,19.5499], portrait:[39.184,19.55,4.7124,0.0734],
    places:[[42.49,17.46],[41.73,21.07],[40.6,17.9],[40.78,19.55]], indicate:[],
    transfer:true,
  },
  {
    hallId:halls[17], id:'schopenhauer', title:'Schopenhauer at the concert',
    studyAssets:['value-schopenhauer-schaefer-portrait'], object:[70.3333,2.121,24.85], portrait:[70.3333,18.524,3.1416,0.0759],
    places:[[71.81,22.4],[69,20],[71.66,20],[70.3333,20.65]], indicate:[],
    transfer:true,
  },
  {
    hallId:halls[17], id:'kierkegaard-fear-trembling', title:'Kierkegaard and Abraham',
    studyAssets:['value-caravaggio-sacrifice-isaac'], object:[97.2133,2.1152,19.55], portrait:[90.5173,19.55,4.7124,0.0734],
    places:[[94.67,17.84],[92.39,18.22],[92.39,20.88],[93.3403,19.55]], indicate:[],
    ...longVisitPaths['giants-17'],
  },
  {
    hallId:halls[17], id:'nietzsche-birth-tragedy', title:'Nietzsche and eternal return',
    studyAssets:['value-greek-tragedy-mask-taranto'], object:[99.4533,2.1152,19.55], portrait:[106.1493,19.55,1.5708,0.0734],
    places:[[102,17.84],[105.56,18.22],[104.28,20.88],[103.3263,19.55]], indicate:[], setback:1.94,
    ...longVisitPaths['giants-18'],
  },
  {
    hallId:halls[19], id:'wittgenstein-language-games', title:'Wittgenstein’s private diary',
    studyAssets:['wittgenstein-language-games-interpretive'], object:[37.98,2.1152,36.45], portrait:[30.99,36.45,4.7124,0.0734],
    places:[[35.44,34.74],[31.05,34.04],[32.3,33.61],[31.88,36.45]], indicate:[], framedListeners:true,
    transfer:true,
  },
  {
    hallId:halls[20], id:'heidegger-being-time', title:'Heidegger in the workshop',
    studyAssets:['heidegger-being-time-interpretive'], object:[-39.22,2.1152,47.55], portrait:[-45.916,47.55,4.7124,0.0734],
    places:[[-41.76,45.84],[-44.04,48.88],[-44.04,46.22],[-43.093,47.55]], indicate:[], setback:2.08,
    transfer:true,
  },
  {
    hallId:halls[20], id:'camus', title:'Camus and the next patient',
    studyAssets:['camus-loc-1957','camus-combat-1943'], object:[-21.8,2.121,52.85], portrait:[-21.8,46.524,3.1416,0.0759],
    places:[[-23.51,49.98],[-20.47,48.38],[-23.13,48.38],[-21.8,48.65]], indicate:[],
    ...longVisitPaths['giants-21'],
  },
  {
    hallId:halls[24], id:'beauvoir-labor-and-immanence', title:'Sartre and Beauvoir',
    studyAssets:['feminist-labor-washerwoman'], object:[10,2.1152,57.2], portrait:[10,62.6647,0,0.0857],
    places:[[8.1,59.55],[8.86,61.26],[11.14,61.26],[10,61.073]], indicate:[],
    transfer:true,
  },
];

export const longVisits: DocentTour[] = [
  {
    id:'first', title:'A First Walk Through Philosophy',
    invitation:'Travel from ancient Greece to South Asia. Follow a runner, test a shadow and reason about a fire you can’t see.',
    continuous:true, hallId:first[0].hallId!, gathering:museumWitnessTour.gathering,
    stops:stageLongVisit('first',first,recordings,directions),
    longVisit:{recordings, directions, questions, chapters:[
      {first:1, name:'Nature and the city'},
      {first:9, name:'The schools of happiness'},
      {first:16, name:'How the books survived'},
      {first:21, name:'Self and knowledge in South Asia'},
    ]},
  },
  {
    id:'giants', title:'The Giants of Philosophy',
    invitation:'Try Plato’s rings of invisibility, float free of your senses with Avicenna and take Hume’s puzzle to Kant.',
    continuous:true, hallId:giants[0].hallId!, gathering:museumWitnessTour.gathering,
    stops:stageLongVisit('giants',giants,recordings,directions),
    longVisit:{recordings, directions, questions, chapters:[
      {first:1, name:'Socrates to Machiavelli'},
      {first:6, name:'The Buddha to Spinoza'},
      {first:11, name:'Hume to Marx'},
      {first:16, name:'Schopenhauer to Beauvoir'},
    ]},
  },
];
