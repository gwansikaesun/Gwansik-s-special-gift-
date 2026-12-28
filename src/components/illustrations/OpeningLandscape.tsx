/* Original illustrated opening landscape: tangerine tree, two friends under it,
   drifting clouds, ripening fruit, blooming flowers, butterflies and hearts. */

interface OpeningLandscapeProps {
  colour: boolean;
}

const FRUITS = [
  { x: 340, y: 300, r: 17, rotate: -12 },
  { x: 402, y: 246, r: 15, rotate: 8 },
  { x: 480, y: 280, r: 18, rotate: 14 },
  { x: 360, y: 378, r: 16, rotate: 6 },
  { x: 458, y: 360, r: 15, rotate: -8 },
  { x: 512, y: 334, r: 14, rotate: 18 },
  { x: 300, y: 358, r: 13, rotate: -20 },
  { x: 420, y: 312, r: 13, rotate: 4 },
];

const FLOWERS = [
  { x: 230, y: 728, color: '#F4E1C1', center: '#E99A40', scale: 1.05, delay: 0.1 },
  { x: 292, y: 748, color: '#D6A19A', center: '#F5D38D', scale: 0.9, delay: 0.25 },
  { x: 372, y: 762, color: '#F6E6CE', center: '#C97835', scale: 1, delay: 0.4 },
  { x: 640, y: 752, color: '#F0C7BE', center: '#F5D38D', scale: 0.92, delay: 0.5 },
  { x: 704, y: 766, color: '#F7E6CA', center: '#E99A40', scale: 1.08, delay: 0.65 },
  { x: 786, y: 744, color: '#E99A40', center: '#FFF5E4', scale: 0.92, delay: 0.8 },
  { x: 842, y: 772, color: '#F5DDD3', center: '#C97835', scale: 1.02, delay: 0.9 },
  { x: 174, y: 778, color: '#D6A19A', center: '#FFF1D4', scale: 0.85, delay: 1.0 },
];

const BUTTERFLIES = [
  { x: 250, y: 470, wing: '#E99A40', wing2: '#D6A19A', delay: 0.15, dur: 5.2, scale: 1 },
  { x: 784, y: 392, wing: '#82946A', wing2: '#F4D38B', delay: 0.4, dur: 6, scale: 0.9 },
  { x: 690, y: 270, wing: '#D6A19A', wing2: '#E99A40', delay: 0.65, dur: 5.5, scale: 0.8 },
  { x: 160, y: 356, wing: '#F4D38B', wing2: '#C97835', delay: 0.85, dur: 6.4, scale: 0.85 },
];

const HEARTS = [
  { x: 610, y: 596, delay: 0, scale: 0.85 },
  { x: 500, y: 556, delay: 1.4, scale: 0.65 },
  { x: 690, y: 598, delay: 2.4, scale: 0.55 },
  { x: 560, y: 520, delay: 3.1, scale: 0.7 },
];

function Flower({ x, y, color, center, scale, delay, on }: { x: number; y: number; color: string; center: string; scale: number; delay: number; on: boolean }) {
  return (
    <g className={`intro-bloom ${on ? 'is-on' : ''}`} style={{ transitionDelay: `${delay}s` }} transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 0 C1 -14 -2 -26 -1 -38" fill="none" stroke="#5E7A52" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M-1 -16 C-12 -18 -18 -25 -19 -32 C-9 -32 -2 -26 -1 -16Z" fill="#7B9264" />
      <path d="M0 -22 C9 -24 15 -30 16 -37 C8 -37 2 -32 0 -22Z" fill="#8CA376" />
      {[0, 72, 144, 216, 288].map((angle) => (
        <ellipse key={angle} cx="0" cy="-49" rx="7.5" ry="11" fill={color} stroke="#B78963" strokeWidth="1.2" transform={`rotate(${angle} 0 -38)`} />
      ))}
      <circle cx="0" cy="-38" r="6.5" fill={center} />
      <circle cx="-2" cy="-40" r="1.2" fill="#3B2A20" />
      <circle cx="2" cy="-40" r="1.2" fill="#3B2A20" />
    </g>
  );
}

function Butterfly({ x, y, wing, wing2, delay, dur, scale, on }: { x: number; y: number; wing: string; wing2: string; delay: number; dur: number; scale: number; on: boolean }) {
  return (
    <g className={`intro-butterfly ${on ? 'is-on' : ''}`} style={{ transitionDelay: `${delay}s` }} transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="animate-floaty" style={{ animationDuration: `${dur}s` }}>
        <ellipse cx="-12" cy="-8" rx="12" ry="10" fill={wing} stroke="#795139" strokeWidth="1.6" transform="rotate(-22 -12 -8)" />
        <ellipse cx="12" cy="-8" rx="12" ry="10" fill={wing} stroke="#795139" strokeWidth="1.6" transform="rotate(22 12 -8)" />
        <ellipse cx="-9" cy="7" rx="8.5" ry="7" fill={wing2} stroke="#795139" strokeWidth="1.6" transform="rotate(18 -9 7)" />
        <ellipse cx="9" cy="7" rx="8.5" ry="7" fill={wing2} stroke="#795139" strokeWidth="1.6" transform="rotate(-18 9 7)" />
        <circle cx="-13" cy="-8" r="2.6" fill="#FFF5E4" opacity="0.85" />
        <circle cx="13" cy="-8" r="2.6" fill="#FFF5E4" opacity="0.85" />
        <ellipse cx="0" cy="1" rx="2.4" ry="8" fill="#5C3B2A" />
        <path d="M-1 -6 C-4 -12 -7 -13 -9 -12 M1 -6 C4 -12 7 -13 9 -12" fill="none" stroke="#5C3B2A" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    </g>
  );
}

function Heart({ x, y, delay, scale, on }: { x: number; y: number; delay: number; scale: number; on: boolean }) {
  return (
    <g className={`intro-heart ${on ? 'is-on' : ''}`} style={{ animationDelay: `${delay}s`, transitionDelay: `${0.25 + delay * 0.05}s` }} transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 12 C-14 2 -19 -6 -17 -14 C-15 -21 -5 -22 0 -14 C5 -22 15 -21 17 -14 C19 -6 14 2 0 12Z" fill="#E39A8F" stroke="#FFF5E4" strokeWidth="1.6" opacity="0.92" />
    </g>
  );
}

export function OpeningLandscape({ colour }: OpeningLandscapeProps) {
  return (
    <svg
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      className={`h-full w-full ${colour ? 'colour-scene' : 'grayscale-scene'}`}
      role="img"
      aria-label="An illustrated countryside with a tangerine tree and two little characters sitting together underneath it."
    >
      <defs>
        <linearGradient id="op-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#BFD3D9" />
          <stop offset="42%" stopColor="#F6D9AE" />
          <stop offset="76%" stopColor="#F9C98F" />
          <stop offset="100%" stopColor="#FFF2D8" />
        </linearGradient>
        <radialGradient id="op-sun-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE8AE" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#F8C26D" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#F8C26D" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="op-hill-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A8B991" />
          <stop offset="100%" stopColor="#8EA27B" />
        </linearGradient>
        <linearGradient id="op-hill-mid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#93A77C" />
          <stop offset="100%" stopColor="#7C9266" />
        </linearGradient>
        <linearGradient id="op-meadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E9D6A8" />
          <stop offset="35%" stopColor="#CED09B" />
          <stop offset="100%" stopColor="#A9BA84" />
        </linearGradient>
        <linearGradient id="op-trunk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6B4631" />
          <stop offset="55%" stopColor="#8A5C40" />
          <stop offset="100%" stopColor="#5C3B2A" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width="1200" height="800" fill="url(#op-sky)" />

      {/* Sun and glow */}
      <g className={`intro-sun-glow ${colour ? 'is-on' : ''}`}>
        <circle cx="900" cy="174" r="250" fill="url(#op-sun-glow)" />
        <circle cx="900" cy="174" r="62" fill="#F8CD7E" />
        <circle cx="900" cy="174" r="48" fill="#FBE0A3" />
      </g>
      <circle cx="900" cy="174" r="44" fill="#F4C77A" opacity={colour ? 0.4 : 0.95} />

      {/* Clouds */}
      <g className="animate-drift" style={{ animationDuration: '26s' }} opacity="0.9">
        <g transform="translate(130 110)">
          <ellipse cx="0" cy="20" rx="82" ry="24" fill="#FFF9EF" />
          <ellipse cx="-34" cy="6" rx="44" ry="24" fill="#FFF9EF" />
          <ellipse cx="22" cy="2" rx="52" ry="30" fill="#FFF9EF" />
          <ellipse cx="70" cy="18" rx="40" ry="18" fill="#FFF9EF" />
        </g>
      </g>
      <g className="animate-drift" style={{ animationDuration: '34s', animationDelay: '-8s' }} opacity="0.75">
        <g transform="translate(620 80) scale(0.85)">
          <ellipse cx="0" cy="20" rx="80" ry="22" fill="#FFF8E9" />
          <ellipse cx="-28" cy="8" rx="42" ry="24" fill="#FFF8E9" />
          <ellipse cx="28" cy="2" rx="50" ry="28" fill="#FFF8E9" />
          <ellipse cx="72" cy="18" rx="35" ry="16" fill="#FFF8E9" />
        </g>
      </g>
      <g className="animate-drift" style={{ animationDuration: '40s', animationDelay: '-16s' }} opacity="0.55">
        <g transform="translate(980 86) scale(0.65)">
          <ellipse cx="0" cy="20" rx="76" ry="22" fill="#FFF8E9" />
          <ellipse cx="-26" cy="8" rx="40" ry="22" fill="#FFF8E9" />
          <ellipse cx="26" cy="2" rx="48" ry="26" fill="#FFF8E9" />
        </g>
      </g>

      {/* Tiny birds */}
      <g fill="none" stroke="#5E6D60" strokeWidth="3" strokeLinecap="round" opacity="0.7">
        <path d="M724 196 Q734 186 744 196 Q754 186 764 196" />
        <path d="M782 228 Q789 221 796 228 Q803 221 810 228" />
        <path d="M668 236 Q675 229 682 236 Q689 229 696 236" />
      </g>

      {/* Far hills */}
      <path d="M0 466 C140 392 252 410 372 448 C506 370 616 388 742 438 C872 366 1020 388 1200 452 V620 H0Z" fill="url(#op-hill-far)" />
      <path d="M0 520 C170 462 310 476 444 514 C590 438 722 458 850 506 C986 462 1104 476 1200 502 V650 H0Z" fill="url(#op-hill-mid)" opacity="0.92" />

      {/* Tiny distant farmhouse */}
      <g transform="translate(886 426)">
        <rect x="0" y="26" width="58" height="36" rx="3" fill="#F4E3C5" />
        <path d="M-8 28 L29 4 L66 28Z" fill="#B96D48" />
        <rect x="11" y="38" width="13" height="24" rx="2" fill="#7A5039" />
        <rect x="34" y="36" width="14" height="13" rx="2" fill="#F4C77A" />
        <path d="M46 10 V-8" stroke="#7A5039" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* Meadow */}
      <path d="M0 548 C170 508 332 534 500 548 C690 562 860 514 1200 546 V800 H0Z" fill="url(#op-meadow)" />
      <path d="M0 594 C220 566 380 584 580 598 C780 612 1002 568 1200 592 V800 H0Z" fill="#C6CC98" opacity="0.55" />

      {/* Winding path */}
      <path d="M556 802 C588 720 690 684 666 624 C646 576 556 582 584 544 C610 508 710 520 738 482" fill="none" stroke="#F2E0BD" strokeWidth="62" strokeLinecap="round" opacity="0.85" />
      <path d="M556 802 C588 720 690 684 666 624 C646 576 556 582 584 544 C610 508 710 520 738 482" fill="none" stroke="#D6B98B" strokeWidth="6" strokeLinecap="round" strokeDasharray="2 24" opacity="0.6" />

      {/* Grass tufts */}
      <g stroke="#6F895E" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.75">
        <path d="M92 676 Q98 660 104 676 M108 678 Q116 660 122 676" />
        <path d="M900 692 Q908 676 916 692 M922 692 Q930 674 938 692" />
        <path d="M150 604 Q155 592 160 604 M164 604 Q170 590 176 604" />
        <path d="M980 622 Q986 608 992 622 M998 624 Q1004 610 1010 624" />
        <path d="M1000 716 Q1006 700 1012 716 M1018 718 Q1026 700 1032 716" />
      </g>

      {/* Tree ground shadow */}
      <ellipse cx="430" cy="676" rx="220" ry="34" fill="#6C7F5D" opacity="0.3" />

      {/* Tree trunk and branches */}
      <path d="M392 676 C406 604 406 532 388 456 C376 410 350 380 326 356 L346 342 C376 370 396 398 410 430 C414 374 438 334 470 300 L486 316 C456 352 442 396 440 452 C444 530 440 610 462 676Z" fill="url(#op-trunk)" />
      <path d="M410 448 C434 422 464 404 500 394" fill="none" stroke="#6B4631" strokeWidth="15" strokeLinecap="round" />
      <path d="M398 420 C372 408 344 398 316 394" fill="none" stroke="#6B4631" strokeWidth="12" strokeLinecap="round" />
      <path d="M430 380 C448 342 474 316 510 292" fill="none" stroke="#7A5039" strokeWidth="10" strokeLinecap="round" />
      <g fill="none" stroke="#5C3B2A" strokeWidth="2.4" opacity="0.35" strokeLinecap="round">
        <path d="M418 632 C424 590 424 548 416 500" />
        <path d="M430 648 C434 604 434 556 430 512" />
        <path d="M404 600 C410 566 410 534 404 500" />
      </g>

      {/* Canopy clusters */}
      <g>
        <circle cx="330" cy="330" r="102" fill="#70885E" />
        <circle cx="446" cy="272" r="115" fill="#66805A" />
        <circle cx="532" cy="342" r="94" fill="#7B9165" />
        <circle cx="400" cy="372" r="105" fill="#82976B" />
        <circle cx="300" cy="388" r="72" fill="#7A9063" />
        <circle cx="486" cy="398" r="70" fill="#8DA075" />
        <circle cx="238" cy="334" r="56" fill="#84996D" />
        <circle cx="588" cy="314" r="44" fill="#7E9568" />
        <circle cx="386" cy="238" r="68" fill="#899E71" />
        <circle cx="568" cy="400" r="32" fill="#82976B" />
        <circle cx="284" cy="274" r="48" fill="#91A679" />
      </g>
      {/* Leaf highlights */}
      <g fill="#A7B88B" opacity="0.55">
        <ellipse cx="366" cy="238" rx="30" ry="14" transform="rotate(-24 366 238)" />
        <ellipse cx="470" cy="300" rx="32" ry="14" transform="rotate(18 470 300)" />
        <ellipse cx="294" cy="322" rx="26" ry="12" transform="rotate(-36 294 322)" />
        <ellipse cx="444" cy="378" rx="28" ry="12" transform="rotate(22 444 378)" />
        <ellipse cx="540" cy="350" rx="22" ry="10" transform="rotate(-18 540 350)" />
      </g>

      {/* Ripe tangerines appear with colour */}
      {FRUITS.map((fruit, index) => (
        <g
          key={index}
          className={`intro-fruit ${colour ? 'is-on' : ''}`}
          style={{ transitionDelay: `${0.35 + index * 0.11}s` }}
          transform={`translate(${fruit.x} ${fruit.y}) rotate(${fruit.rotate})`}
        >
          <circle cx="0" cy="0" r={fruit.r} fill="#E99A40" stroke="#B9622D" strokeWidth="2" />
          <ellipse cx="-5" cy="-6" rx="4.5" ry="2.8" fill="#FFD48E" opacity="0.85" transform="rotate(-28 -5 -6)" />
          <circle cx="4" cy="3" r="1.1" fill="#9A5428" opacity="0.55" />
          <path d={`M ${fruit.r * 0.1} ${-fruit.r} C ${fruit.r * 0.4} ${-fruit.r - 9}, ${fruit.r * 0.95} ${-fruit.r - 7}, ${fruit.r * 1.05} ${-fruit.r - 2} C ${fruit.r * 0.7} ${-fruit.r + 3}, ${fruit.r * 0.35} ${-fruit.r + 2}, ${fruit.r * 0.1} ${-fruit.r}Z`} fill="#5F7C52" />
        </g>
      ))}

      {/* Stem and little hanging lantern near branch (decorative) */}
      <g transform="translate(660 322)">
        <path d="M0 -26 V0" stroke="#6E5A43" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M-8 0 H8 L11 18 C6 22 -6 22 -11 18Z" fill="#F4C77A" stroke="#B98543" strokeWidth="1.8" />
        <circle cx="0" cy="10" r="3.4" fill="#FFF2C9" />
      </g>

      {/* Two little characters sitting under the tree */}
      <g>
        <ellipse cx="572" cy="680" rx="92" ry="16" fill="#5E7352" opacity="0.35" />

        {/* Boy — Gwan-sik */}
        <g>
          {/* legs */}
          <path d="M534 650 C548 648 562 654 572 668 L562 680 C550 670 538 666 524 668Z" fill="#5C6E58" stroke="#3E4C3B" strokeWidth="2" />
          <path d="M548 658 C560 660 568 668 574 680 L562 686 C556 676 548 670 540 666Z" fill="#6B7F65" stroke="#3E4C3B" strokeWidth="2" />
          {/* shoes */}
          <ellipse cx="574" cy="680" rx="11" ry="6" fill="#4A3628" />
          <ellipse cx="566" cy="686" rx="11" ry="6" fill="#4A3628" />
          {/* torso */}
          <path d="M516 598 C526 588 550 588 560 600 L564 650 C550 658 528 658 514 650Z" fill="#F1E2C8" stroke="#7A5A42" strokeWidth="2.2" />
          <path d="M520 600 C530 610 548 610 558 600 L560 624 C548 632 528 632 518 624Z" fill="#82946A" />
          <path d="M526 618 L526 650 M550 618 L550 652" stroke="#7A5A42" strokeWidth="1.6" opacity="0.4" />
          {/* arm resting */}
          <path d="M556 604 C568 610 574 624 572 638" fill="none" stroke="#F1E2C8" strokeWidth="11" strokeLinecap="round" />
          <path d="M556 604 C568 610 574 624 572 638" fill="none" stroke="#7A5A42" strokeWidth="2.2" strokeLinecap="round" opacity="0.35" />
          <circle cx="572" cy="640" r="6.5" fill="#EFC29D" />
          {/* neck + head */}
          <rect x="530" y="584" width="14" height="14" rx="6" fill="#EFC29D" />
          <circle cx="537" cy="566" r="27" fill="#F3C9A5" stroke="#7A5A42" strokeWidth="2.2" />
          {/* hair */}
          <path d="M510 564 C508 540 524 532 540 534 C558 536 566 548 563 568 C556 560 548 556 538 556 C526 556 518 560 510 564Z" fill="#3E2C25" />
          <path d="M514 560 C520 550 532 546 542 546" fill="none" stroke="#5C4538" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          {/* face */}
          <circle cx="529" cy="568" r="2.4" fill="#3B2A20" />
          <circle cx="545" cy="568" r="2.4" fill="#3B2A20" />
          <path d="M532 578 Q537 582 542 578" fill="none" stroke="#3B2A20" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="523" cy="575" rx="4.5" ry="2.5" fill="#D99582" opacity="0.55" />
          <ellipse cx="550" cy="575" rx="4.5" ry="2.5" fill="#D99582" opacity="0.55" />
        </g>

        {/* Girl — Ae-sun */}
        <g>
          {/* hair behind */}
          <path d="M602 548 C632 544 646 570 638 604 C634 624 620 634 608 628 C616 604 616 580 602 556Z" fill="#3E2C25" />
          {/* dress */}
          <path d="M584 610 C592 598 614 598 624 610 L646 674 C624 686 590 686 570 674Z" fill="#E9A15B" stroke="#8F5A36" strokeWidth="2.2" />
          <path d="M592 622 C602 630 618 630 628 622 L640 666 C620 676 594 676 578 666Z" fill="#D6A19A" opacity="0.82" />
          <path d="M588 650 C602 656 620 656 634 650" fill="none" stroke="#FFF1D6" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
          {/* legs + shoes */}
          <path d="M588 676 C588 686 590 694 596 700 L608 696 C602 690 602 682 604 676Z" fill="#EFC29D" stroke="#7A5A42" strokeWidth="2" />
          <path d="M614 676 C616 684 618 692 626 698 L636 694 C630 688 628 682 628 676Z" fill="#EFC29D" stroke="#7A5A42" strokeWidth="2" />
          <ellipse cx="602" cy="701" rx="9" ry="5.5" fill="#6E4536" />
          <ellipse cx="632" cy="696" rx="9" ry="5.5" fill="#6E4536" />
          {/* arm reaching toward boy */}
          <path d="M588 616 C574 622 562 634 552 642" fill="none" stroke="#F3C9A5" strokeWidth="9" strokeLinecap="round" />
          <path d="M588 616 C574 622 562 634 552 642" fill="none" stroke="#8F5A36" strokeWidth="1.8" strokeLinecap="round" opacity="0.35" />
          {/* neck + head */}
          <rect x="598" y="588" width="13" height="14" rx="6" fill="#F3C9A5" />
          <circle cx="605" cy="571" r="25" fill="#F5CEAB" stroke="#7A5A42" strokeWidth="2.2" />
          {/* hair front */}
          <path d="M580 570 C578 546 594 538 608 540 C626 542 634 556 630 578 C622 568 612 562 602 562 C594 562 586 565 580 570Z" fill="#3E2C25" />
          <path d="M623 560 C630 574 630 594 624 612" fill="none" stroke="#3E2C25" strokeWidth="8" strokeLinecap="round" />
          {/* flower in hair */}
          <g transform="translate(625 551)">
            <circle cx="0" cy="-5" r="4.6" fill="#F8E9D2" />
            <circle cx="5" cy="-1.5" r="4.6" fill="#F8E9D2" />
            <circle cx="3" cy="4.5" r="4.6" fill="#F8E9D2" />
            <circle cx="-3" cy="4.5" r="4.6" fill="#F8E9D2" />
            <circle cx="-5" cy="-1.5" r="4.6" fill="#F8E9D2" />
            <circle cx="0" cy="0" r="3.6" fill="#E99A40" />
          </g>
          {/* face */}
          <circle cx="597" cy="573" r="2.3" fill="#3B2A20" />
          <circle cx="612" cy="573" r="2.3" fill="#3B2A20" />
          <path d="M600 583 Q604.5 586.5 609 583" fill="none" stroke="#3B2A20" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="590" cy="580" rx="4.5" ry="2.5" fill="#E0A18D" opacity="0.6" />
          <ellipse cx="618" cy="580" rx="4.5" ry="2.5" fill="#E0A18D" opacity="0.6" />
        </g>

        {/* Joined hands / shared moment */}
        <circle cx="563" cy="644" r="7" fill="#F3C9A5" stroke="#7A5A42" strokeWidth="1.6" />
        <path d="M563 644 C568 640 574 638 578 636" fill="none" stroke="#7A5A42" strokeWidth="1.8" strokeLinecap="round" opacity="0.4" />

        {/* Basket with tangerines */}
        <g transform="translate(676 650)">
          <path d="M-28 10 C-26 -6 -14 -14 0 -14 C14 -14 26 -6 28 10 C20 26 -20 26 -28 10Z" fill="#C9985F" stroke="#795139" strokeWidth="2.4" />
          <path d="M-22 6 C-10 12 10 12 22 6 M-16 -4 C-6 2 6 2 16 -4 M-18 16 C-8 20 8 20 18 16" fill="none" stroke="#8C623C" strokeWidth="1.6" opacity="0.55" />
          <path d="M-24 6 C-30 -22 30 -22 24 6" fill="none" stroke="#795139" strokeWidth="4" strokeLinecap="round" />
          <g className={`intro-fruit ${colour ? 'is-on' : ''}`} style={{ transitionDelay: '0.9s' }}>
            <circle cx="-11" cy="-2" r="11" fill="#E99A40" stroke="#B9622D" strokeWidth="1.8" />
            <circle cx="7" cy="-5" r="10" fill="#F0A64E" stroke="#B9622D" strokeWidth="1.8" />
            <circle cx="16" cy="6" r="8.5" fill="#E58F39" stroke="#B9622D" strokeWidth="1.8" />
            <path d="M7 -14 C9 -20 15 -21 18 -18 C15 -14 11 -13 7 -14Z" fill="#5F7C52" />
          </g>
          <g className={`intro-fruit ${colour ? 'is-on' : ''}`} style={{ transitionDelay: '1.05s' }}>
            <circle cx="-2" cy="7" r="9" fill="#F0A64E" stroke="#B9622D" strokeWidth="1.8" />
          </g>
        </g>
      </g>

      {/* Foreground greenery left and right */}
      <g opacity="0.9">
        <path d="M0 742 C60 716 122 714 180 738 C226 756 252 790 260 800 H0Z" fill="#7C9466" />
        <path d="M1200 736 C1128 708 1058 716 996 746 C952 768 930 790 918 800 H1200Z" fill="#758D61" />
        <g fill="#91A67A">
          <ellipse cx="96" cy="746" rx="44" ry="15" transform="rotate(-18 96 746)" />
          <ellipse cx="1096" cy="750" rx="48" ry="16" transform="rotate(18 1096 750)" />
        </g>
      </g>

      {/* Flowers bloom with colour */}
      {FLOWERS.map((flower, index) => (
        <Flower key={index} {...flower} on={colour} />
      ))}

      {/* Butterflies */}
      {BUTTERFLIES.map((butterfly, index) => (
        <Butterfly key={index} {...butterfly} on={colour} />
      ))}

      {/* Floating hearts */}
      {HEARTS.map((heart, index) => (
        <Heart key={index} {...heart} on={colour} />
      ))}
    </svg>
  );
}
