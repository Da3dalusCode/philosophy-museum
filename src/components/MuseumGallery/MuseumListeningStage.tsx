import {memo, useId} from 'react';

// Original profile cut-outs for four fictional voices. All face towards
// the centre of the theatre. The rims catch light from the speaking side.
function Profile({woman, strings}: {woman: boolean; strings: boolean}) {
  const hair = woman
    ? strings
      ? 'M64 149 Q48 142 55 121 Q40 114 50 88 Q47 65 66 53 C81 34 113 35 128 52 Q142 57 137 76 Q135 85 118 86 Q125 79 122 72 Q114 84 96 88 L86 118 L83 145 Z'
      : 'M63 141 C48 134 41 115 52 100 Q41 69 67 52 C86 35 104 43 112 40 Q114 44 111 47 Q138 43 136 68 Q115 70 104 84 Q96 92 88 104 L79 140 Z'
    : strings
      ? 'M71 136 Q42 129 47 107 Q40 98 48 86 C39 64 62 47 72 49 Q84 32 100 43 Q127 36 143 59 Q142 73 125 71 C107 60 100 84 98 103 L90 118 Z'
      : 'M57 130 Q45 124 49 112 Q36 104 44 91 Q34 80 50 70 Q45 57 61 55 Q60 39 77 44 Q88 29 103 41 Q121 31 128 48 Q149 48 136 70 Q127 78 118 68 Q119 82 98 88 L91 115 L70 128 Z';
  return <g fill="#1f181a" stroke="#281919" strokeLinejoin="round">
    {woman && !strings && <ellipse cx="52" cy="113" rx="22" ry="21"/>}
    <path d={woman
      ? 'M34 207 Q35 169 73 153 C80 141 78 135 67 124 C50 104 55 68 86 57 Q116 42 130 71 C133 78 134 87 133 91 Q131 95 134 99 L144 111 Q143 114 136 115 L136 119 L139 121 L135 124 L137 126 Q134 128 135 134 Q135 142 117 141 Q111 142 115 157 C124 167 136 173 138 183 Q147 187 154 216 Z'
      : 'M25 221 L33 185 Q39 165 69 155 C73 140 68 129 60 117 C44 89 63 56 92 54 Q125 47 132 71 L136 89 L134 96 L146 112 Q145 115 138 116 Q136 118 140 122 L137 124 L139 127 L136 130 Q138 136 134 143 Q129 147 113 146 L113 163 Q153 178 162 216 Z'}/>
    <path d={hair}/>
    {!woman && strings && <path d="M89 109 Q103 116 110 129 Q128 113 140 120 C134 130 143 151 128 159 Q99 156 93 135 Z"/>}
    <g fill="none" stroke="#ba804f" strokeWidth="1.2" opacity=".78" strokeLinecap="round">
      <path d="M73 60 Q79 51 94 50 M82 124 Q70 119 74 105 Q76 97 84 103 M80 106 Q75 110 81 114"/>
      {woman ? <>
        <path d="M75 132 Q88 143 81 152 Q104 183 116 161 M52 174 Q81 176 107 212 M117 169 Q108 181 111 201"/>
        <path d={strings
          ? 'M61 133 Q55 120 64 112 Q50 89 66 73 M88 77 Q112 71 119 58 M80 84 Q98 81 108 76'
          : 'M47 104 Q33 116 50 127 M61 95 Q62 69 87 61 M74 87 Q92 82 99 61 M87 90 Q106 77 111 64'}/>
        <path d="M70 155 Q83 179 117 192 M64 160 Q81 182 115 197" strokeDasharray="1 4" strokeWidth="2.5"/>
        <circle cx="84" cy="122" r="2.7" fill="#f1c681"/>
        <path d="M84 126 Q79 134 84 136 Q89 134 84 126" fill="#d7ab67"/>
      </> : <>
        <path d="M64 151 L102 182 L121 204 M62 154 L51 170 L68 173 L60 179 L97 207 M115 156 L124 181 L124 203 M85 159 L107 174 L113 164"/>
        <path d="M70 144 L111 170 L103 181 L68 153 Z" fill="#d4a466" stroke="none"/>
        <path d={strings
          ? 'M63 115 Q48 92 61 82 M91 62 Q98 49 115 57 M98 126 Q100 144 120 151 M109 131 Q112 141 119 143'
          : 'M54 100 Q46 92 56 85 M58 76 Q55 65 68 64 M84 70 Q88 56 102 58 M109 51 Q124 45 126 57'}/>
      </>}
      <path d="M118 91 Q125 87 132 91 M123 96 Q129 96 133 94"/>
    </g>
  </g>;
}

export const Cameo = memo(function Cameo({woman, strings}: {woman: boolean; strings: boolean}) {
  const id = useId();
  return <svg className="listening-cameo" viewBox="0 0 200 228" aria-hidden="true">
    <defs>
      <radialGradient id={id+'Ivory'} cx="58%" cy="42%" r=".65">
        <stop stopColor="#fff8d9"/><stop offset=".6" stopColor="#ecc78d"/><stop offset="1" stopColor="#885234"/>
      </radialGradient>
      <linearGradient id={id+'Brass'} x2=".28" y2="1">
        <stop stopColor="#fae3ab"/><stop offset=".24" stopColor="#975932"/>
        <stop offset=".46" stopColor="#eac77f"/><stop offset=".76" stopColor="#764524"/>
        <stop offset="1" stopColor="#e2b872"/>
      </linearGradient>
      <clipPath id={id+'Cut'}><ellipse cx="100" cy="113" rx="77" ry="94"/></clipPath>
    </defs>
    <ellipse cx="100" cy="113" rx="92" ry="109" fill="#321e16" stroke={`url(#${id}Brass)`} strokeWidth="2"/>
    <ellipse cx="100" cy="113" rx="86" ry="103" fill="#211711" stroke={`url(#${id}Brass)`} strokeWidth="6"/>
    <ellipse cx="100" cy="113" rx="81" ry="98" fill="none" stroke="#e6b76f" strokeDasharray="1.4 3.6" strokeWidth="2"/>
    <g clipPath={`url(#${id}Cut)`}>
      <rect width="200" height="228" fill={`url(#${id}Ivory)`}/>
      <g transform={woman ? undefined : 'translate(200 0) scale(-1 1)'}>
        <Profile woman={woman} strings={strings}/>
      </g>
    </g>
    <ellipse cx="100" cy="113" rx="77" ry="94" fill="none" stroke="#ecc682" strokeWidth="1.5"/>
    <path d="M91 216 L100 207 L109 216 L100 225 Z" fill="#e5bc76" stroke="#452c1a" strokeWidth="2"/>
  </svg>;
});

// The eye can still read the rooms through a modal's outer shadow. Inside
// the frame the scenery is an independent, unlit two-dimensional stage.
export const Drapery = memo(function Drapery() {
  const id = useId();
  return <svg className="listening-drapery" preserveAspectRatio="none" viewBox="0 0 1000 440" aria-hidden="true">
    <defs>
      <linearGradient id={id+'Fold'}>
        <stop stopColor="var(--wing-dark)"/><stop offset=".21" stopColor="var(--wing-light)"/>
        <stop offset=".34" stopColor="var(--wing-mid)"/><stop offset=".47" stopColor="var(--wing-dark)"/>
        <stop offset=".63" stopColor="var(--wing-mid)"/><stop offset=".81" stopColor="var(--wing-light)"/>
        <stop offset="1" stopColor="var(--wing-dark)"/>
      </linearGradient>
      <linearGradient id={id+'Valance'} x2="0" y2="1">
        <stop stopColor="var(--wing-dark)"/><stop offset=".27" stopColor="var(--wing-light)"/>
        <stop offset=".58" stopColor="var(--wing-dark)"/><stop offset=".83" stopColor="var(--wing-mid)"/>
        <stop offset="1" stopColor="var(--wing-dark)"/>
      </linearGradient>
      <g id={id+'Wing'}>
        <path d="M0 0 H138 Q128 169 44 267 Q71 327 89 440 H0Z" fill={`url(#${id}Fold)`}/>
        <path d="M15 0 Q25 212 31 267 Q36 357 48 440 L35 440 Q29 319 22 267 Z M102 0 Q105 172 35 267 Q63 326 74 440 L62 440 Q54 334 31 267 Q77 116 72 0Z"
          fill={`url(#${id}Fold)`} opacity=".86"/>
        <path d="M141 0 Q125 180 47 269 Q79 354 90 440" fill="none" stroke="#bb884c" strokeWidth="2"/>
        <path d="M0 253 Q23 259 48 258 L48 270 Q18 270 0 264 Z" fill="#bc8a46" stroke="#f6d17d"/>
        <path d="M45 264 Q77 264 66 310" stroke="#edc77a" strokeWidth="2.5" fill="none"/>
        <path d="M66 299 Q61 302 58 337 H74 Q71 303 66 299" fill="#bd8c44" stroke="#dfb866"/>
        <path d="M0 0 Q110 152 322 0 Z" fill={`url(#${id}Valance)`} stroke="#a46e34" strokeWidth="2"/>
        <path d="M0 0 Q120 132 322 0 M0 0 Q120 101 291 0" fill="none" stroke="var(--wing-dark)" strokeWidth="5"/>
        <path d="M0 0 Q109 163 322 0" fill="none" stroke="#deb66b" strokeWidth="4" strokeDasharray="1 3"/>
      </g>
    </defs>
    <use href={`#${id}Wing`}/>
    <use href={`#${id}Wing`} transform="translate(1000,0) scale(-1,1)"/>
    <path d="M246 0 Q500 107 754 0 Z" fill={`url(#${id}Valance)`} stroke="#966133" strokeWidth="2"/>
    <path d="M246 0 Q500 116 754 0" fill="none" stroke="#d2a45e" strokeWidth="4" strokeDasharray="1 3"/>
    <path d="M488 55 L500 42 L512 55 L500 68Z" fill="#a86930" stroke="#dfbc78"/>
  </svg>;
});
