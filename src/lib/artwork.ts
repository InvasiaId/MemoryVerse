/**
 * Hand-crafted storybook gouache/cut-paper SVG illustrations encoded as lightweight data URIs.
 * Provides authentic, warm placeholder artwork without generic stock photos or AI face artifacts.
 */

function toSvgDataUri(svg: string): string {
  const cleaned = svg.replace(/\s+/g, " ").trim();
  return `data:image/svg+xml;utf8,${encodeURIComponent(cleaned)}`;
}

export const ILLUSTRATED_POLAROIDS = {
  sakuraBridge: toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 480">
      <rect width="600" height="480" fill="#FDECE8"/>
      <circle cx="460" cy="110" r="62" fill="#FFF7D6"/>
      <path d="M0 320 Q160 260 320 310 T600 290 L600 480 L0 480 Z" fill="#BBDCC6"/>
      <path d="M0 370 Q200 330 410 380 T600 365 L600 480 L0 480 Z" fill="#8CC0A1"/>
      <ellipse cx="300" cy="425" rx="230" ry="48" fill="#A3D5DF"/>
      <path d="M120 380 Q300 285 480 380" fill="none" stroke="#B66E4E" stroke-width="22" stroke-linecap="round"/>
      <path d="M135 348 Q300 255 465 348" fill="none" stroke="#D18A66" stroke-width="10" stroke-linecap="round"/>
      <line x1="190" y1="325" x2="190" y2="360" stroke="#B66E4E" stroke-width="8" stroke-linecap="round"/>
      <line x1="300" y1="302" x2="300" y2="336" stroke="#B66E4E" stroke-width="8" stroke-linecap="round"/>
      <line x1="410" y1="325" x2="410" y2="360" stroke="#B66E4E" stroke-width="8" stroke-linecap="round"/>
      <circle cx="110" cy="140" r="88" fill="#F6B8C6"/>
      <circle cx="185" cy="115" r="68" fill="#FAD0DA"/>
      <circle cx="65" cy="195" r="58" fill="#F3A2B5"/>
      <rect x="98" y="210" width="24" height="125" rx="10" fill="#7D5344"/>
      <circle cx="275" cy="282" r="16" fill="#3E3232"/>
      <path d="M258 332 Q275 296 292 332 Z" fill="#D85A7F"/>
      <circle cx="322" cy="276" r="17" fill="#3E3232"/>
      <path d="M303 332 Q322 292 341 332 Z" fill="#52796F"/>
      <circle cx="350" cy="170" r="6" fill="#F6B8C6"/>
      <circle cx="405" cy="210" r="5" fill="#F3A2B5"/>
      <circle cx="240" cy="195" r="7" fill="#FAD0DA"/>
    </svg>
  `),

  rainyStop: toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 480">
      <rect width="600" height="480" fill="#DCE7EE"/>
      <rect y="340" width="600" height="140" fill="#8CA3AF"/>
      <rect x="90" y="150" width="230" height="200" rx="16" fill="#FBF6EE"/>
      <rect x="76" y="135" width="258" height="34" rx="14" fill="#D85A7F"/>
      <rect x="125" y="205" width="160" height="90" rx="10" fill="#BCE0E8"/>
      <rect x="145" y="310" width="120" height="14" rx="7" fill="#B57B57"/>
      <path d="M375 245 Q435 190 495 245 Z" fill="#F2C96B"/>
      <line x1="435" y1="245" x2="435" y2="325" stroke="#5A4A42" stroke-width="6" stroke-linecap="round"/>
      <circle cx="418" cy="285" r="15" fill="#3A3335"/>
      <rect x="404" y="302" width="28" height="48" rx="10" fill="#4E9A76"/>
      <circle cx="454" cy="289" r="14" fill="#3A3335"/>
      <rect x="441" y="305" width="26" height="45" rx="10" fill="#D85A7F"/>
      <g stroke="#9BB8C9" stroke-width="3" stroke-linecap="round">
        <line x1="60" y1="60" x2="45" y2="95"/><line x1="170" y1="45" x2="155" y2="80"/>
        <line x1="330" y1="70" x2="315" y2="105"/><line x1="510" y1="55" x2="495" y2="90"/>
        <line x1="545" y1="155" x2="530" y2="190"/>
      </g>
    </svg>
  `),

  birthdayCake: toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 480">
      <rect width="600" height="480" fill="#FFF3E6"/>
      <circle cx="110" cy="95" r="44" fill="#F4A6B8"/>
      <circle cx="495" cy="110" r="50" fill="#A8D8B9"/>
      <circle cx="430" cy="75" r="36" fill="#F7D479"/>
      <ellipse cx="300" cy="390" rx="205" ry="42" fill="#EBD5C3"/>
      <ellipse cx="300" cy="374" rx="170" ry="30" fill="#FFFFFF"/>
      <rect x="175" y="265" width="250" height="105" rx="24" fill="#F8C6D0"/>
      <path d="M175 290 Q205 318 235 290 T295 290 T355 290 T425 290 L425 268 L175 268 Z" fill="#FFFDF9"/>
      <rect x="215" y="190" width="170" height="82" rx="20" fill="#FCE2A6"/>
      <path d="M215 212 Q242 235 270 212 T325 212 T385 212 L385 192 L215 192 Z" fill="#FFFDF9"/>
      <rect x="262" y="140" width="12" height="52" rx="5" fill="#D85A7F"/>
      <rect x="294" y="132" width="12" height="60" rx="5" fill="#4E9A76"/>
      <rect x="326" y="140" width="12" height="52" rx="5" fill="#7CA5C8"/>
      <ellipse cx="268" cy="126" rx="8" ry="13" fill="#FFB74D"/>
      <ellipse cx="300" cy="118" rx="9" ry="14" fill="#FFB74D"/>
      <ellipse cx="332" cy="126" rx="8" ry="13" fill="#FFB74D"/>
    </svg>
  `),

  classroomDesk: toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 480">
      <rect width="600" height="480" fill="#F6EFE2"/>
      <rect x="55" y="65" width="270" height="175" rx="12" fill="#4C735B" stroke="#C59264" stroke-width="14"/>
      <line x1="95" y1="115" x2="225" y2="115" stroke="#E9F2EC" stroke-width="6" stroke-linecap="round"/>
      <line x1="95" y1="145" x2="270" y2="145" stroke="#E9F2EC" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
      <rect x="375" y="58" width="170" height="210" rx="12" fill="#CFE8F3" stroke="#D2A174" stroke-width="12"/>
      <line x1="460" y1="58" x2="460" y2="268" stroke="#D2A174" stroke-width="8"/>
      <line x1="375" y1="163" x2="545" y2="163" stroke="#D2A174" stroke-width="8"/>
      <rect x="130" y="315" width="340" height="28" rx="10" fill="#C98E5B"/>
      <rect x="160" y="343" width="22" height="110" rx="8" fill="#9E6B40"/>
      <rect x="418" y="343" width="22" height="110" rx="8" fill="#9E6B40"/>
      <rect x="195" y="286" width="90" height="29" rx="6" fill="#D85A7F"/>
      <rect x="205" y="266" width="76" height="20" rx="5" fill="#F2C96B"/>
      <rect x="330" y="275" width="34" height="40" rx="8" fill="#7CA5C8"/>
    </svg>
  `),

  campusDeskNight: toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 480">
      <rect width="600" height="480" fill="#2F3347"/>
      <rect x="365" y="65" width="165" height="190" rx="12" fill="#464E6D" stroke="#A97E58" stroke-width="12"/>
      <circle cx="480" cy="115" r="22" fill="#FCE59B"/>
      <circle cx="415" cy="100" r="4" fill="#FFF7D6"/>
      <circle cx="435" cy="150" r="3" fill="#FFF7D6"/>
      <rect y="335" width="600" height="145" fill="#B57E54"/>
      <polygon points="150,155 65,335 285,335" fill="#FDE6A8" opacity="0.28"/>
      <path d="M115 335 L115 185 Q115 140 165 148" fill="none" stroke="#E09F67" stroke-width="12" stroke-linecap="round"/>
      <path d="M145 138 L195 162 L162 192 Z" fill="#D85A7F"/>
      <rect x="215" y="245" width="150" height="90" rx="10" fill="#DCE4EC"/>
      <rect x="200" y="328" width="180" height="14" rx="7" fill="#9BA8B5"/>
      <rect x="415" y="288" width="42" height="47" rx="9" fill="#FBF6EE"/>
      <path d="M457 300 Q474 300 474 312 Q474 324 457 324" fill="none" stroke="#FBF6EE" stroke-width="7"/>
      <path d="M428 274 Q434 258 428 244" fill="none" stroke="#FFF7D6" stroke-width="4" stroke-linecap="round" opacity="0.7"/>
    </svg>
  `),

  weddingArch: toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 480">
      <rect width="600" height="480" fill="#FBF3EB"/>
      <path d="M0 340 Q300 295 600 340 L600 480 L0 480 Z" fill="#B5D6BE"/>
      <polygon points="245,330 355,330 430,480 170,480" fill="#FFFDF9"/>
      <path d="M185 335 L185 185 A115 115 0 0 1 415 185 L415 335" fill="none" stroke="#D9B38C" stroke-width="18" stroke-linecap="round"/>
      <circle cx="195" cy="165" r="28" fill="#F6B8C6"/>
      <circle cx="240" cy="105" r="32" fill="#FFF7FA"/>
      <circle cx="300" cy="84" r="34" fill="#F4A6B8"/>
      <circle cx="360" cy="105" r="32" fill="#FFF7FA"/>
      <circle cx="405" cy="165" r="28" fill="#F6B8C6"/>
      <circle cx="182" cy="215" r="22" fill="#8CC0A1"/>
      <circle cx="418" cy="215" r="22" fill="#8CC0A1"/>
      <circle cx="95" cy="115" r="18" fill="#FCE08B" opacity="0.85"/>
      <circle cx="505" cy="135" r="20" fill="#FCE08B" opacity="0.85"/>
      <circle cx="470" cy="75" r="13" fill="#FCE08B" opacity="0.75"/>
    </svg>
  `),
};
