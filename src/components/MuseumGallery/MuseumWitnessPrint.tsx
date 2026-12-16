import {useId} from 'react';
import {amphora, horse} from './museumCaveProfiles';

const steed = horse.map(([x,y])=>[x*295+104,109-y*295].join(',')).join(' ');
const pot = amphora.map(([x,y])=>[x*269+252,115-y*269].join(',')).join(' ');

// The tour emblem uses the profiles of the Cave puppets and the bronze.
export function MuseumWitnessPrint() {
  const plate = useId();
  return <svg className="museum-witness-print" viewBox="0 0 326 212" aria-hidden="true">
    <defs>
      <linearGradient id={plate} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#ffe1a0"/><stop offset="1" stopColor="#da8649"/>
      </linearGradient>
    </defs>
    <rect width="326" height="212" fill="#102a2c"/>
    <path d="M0 172V113A113 113 0 0 1 226 113V172" fill="#24605b"/>
    <path d="M134 172V96A96 96 0 0 1 326 96V172" fill="#ae5138"/>
    <path d="M11 172V114a102 102 0 0 1 204 0v58M143 172V96a87 87 0 0 1 174 0v76" fill="none" stroke="#f1bc72" strokeWidth="1"/>
    <path d="M19 166V116a93 93 0 0 1 186 0v50" fill={'url(#'+plate+')'}/>
    <path d="M152 166V99a78 78 0 0 1 156 0v67" fill="#fae2a8"/>
    <path d="M152 166V99a78 78 0 0 1 13-43 93 93 0 0 1 40 60v50" fill="#eaa85d"/>
    <polygon points={steed} fill="#102a2c"/>
    <g fill="none" stroke="#812e24" strokeWidth="5">
      <ellipse cx="236" cy="89" rx="14" ry="16"/><ellipse cx="268" cy="89" rx="14" ry="16"/>
    </g>
    <polygon points={pot} fill="#812e24"/>
    <path d="M0 166H326V212H0Z" fill="#102a2c"/>
    <path d="M0 166H326M19 172H308M32 190H144M182 190H294" fill="none" stroke="#edbb72" strokeWidth="1.5"/>
    <path d="M163 178L166 187L175 190L166 193L163 202L160 193L151 190L160 187Z" fill="#f5c77f"/>
    <circle cx="9" cy="190" r="3.5" fill="#da8649"/><circle cx="317" cy="190" r="3.5" fill="#da8649"/>
  </svg>;
}
