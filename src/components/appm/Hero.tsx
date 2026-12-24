import React from 'react';

export type HeroMood = 'idle' | 'jump' | 'look' | 'joy' | 'surprise' | 'cycle';
export type HeroProps = { mood?: HeroMood; size?: number | string; className?: string };

/** APP M vector mascot. All artwork is authored as SVG; no raster assets. */
export const Hero: React.FC<HeroProps> = ({mood='cycle', size=360, className=''}) => (
  <div className={`appm-hero mood-${mood} ${className}`} style={{width:size,height:size}} role="img" aria-label="APP M mascot">
    <style>{`
      .appm-hero{display:inline-grid;place-items:center;position:relative;isolation:isolate;--mint:#a8ffe0;--violet:#9a79ff}
      .appm-hero svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 20px 30px #8971d633)}
      .orb{transform-origin:200px 205px;animation:breathe 2.5s ease-in-out infinite}
      .aura{transform-origin:200px 205px;animation:aura 3s ease-in-out infinite}
      .eyes{transform-origin:200px 184px;animation:blink 4.8s ease-in-out infinite}
      .pupils{transition:transform .25s ease}
      .mouth{transform-origin:200px 230px;transition:transform .2s ease}
      .mood-jump .orb{animation:jump 1.05s cubic-bezier(.2,.8,.2,1) infinite}
      .mood-look .pupils{transform:translateX(18px)}
      .mood-joy .eyes{transform:scaleY(.12) translateY(-5px)}
      .mood-joy .mouth{transform:scale(1.5) translateY(-3px)}
      .mood-joy .orb{animation:joy 1.2s ease-in-out infinite}
      .mood-surprise .eyes{transform:scale(1.14)}
      .mood-surprise .mouth{transform:scale(1.5) translateY(3px)}
      .mood-cycle .orb{animation:cycleBody 3s ease-in-out infinite}
      .mood-cycle .eyes{animation:cycleEyes 3s linear infinite}
      .mood-cycle .pupils{animation:cycleLook 3s ease-in-out infinite}
      .mood-cycle .mouth{animation:cycleMouth 3s ease-in-out infinite}
      @keyframes breathe{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-5px) scale(1.018,.985)}}
      @keyframes aura{0%,100%{opacity:.55;transform:scale(.97)}50%{opacity:1;transform:scale(1.07)}}
      @keyframes blink{0%,43%,47%,100%{transform:scaleY(1)}45%{transform:scaleY(.07)}}
      @keyframes jump{0%,100%{transform:translateY(0) scale(1)}16%{transform:translateY(8px) scale(1.12,.84)}42%,62%{transform:translateY(-45px) scale(.92,1.1)}82%{transform:translateY(5px) scale(1.13,.86)}}
      @keyframes joy{0%,100%{transform:translateY(0) rotate(0)}25%,75%{transform:translateY(-8px) rotate(3deg)}}
      @keyframes cycleBody{0%,14%,100%{transform:translateY(0) scale(1)}20%{transform:translateY(7px) scale(1.1,.86)}34%{transform:translateY(-36px) scale(.94,1.08)}46%{transform:translateY(0) scale(1.08,.9)}78%{transform:translateY(-7px) rotate(-3deg)}88%{transform:translateY(-7px) rotate(3deg)}}
      @keyframes cycleEyes{0%,100%{transform:scaleY(1)}21%,24%{transform:scaleY(.07)}65%,76%{transform:scaleY(.7)}}
      @keyframes cycleLook{0%,48%,100%{transform:translateX(0)}54%,66%{transform:translateX(18px)}}
      @keyframes cycleMouth{0%,65%,100%{transform:scale(1)}72%,90%{transform:scale(1.5)}}
      @media(prefers-reduced-motion:reduce){.appm-hero *{animation:none!important}}
    `}</style>
    <svg viewBox="0 0 400 410" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="appm-sphere" cx="32%" cy="22%" r="78%"><stop stopColor="#fff"/><stop offset=".27" stopColor="#e9e1ff"/><stop offset=".62" stopColor="#a58aff"/><stop offset="1" stopColor="#6750bd"/></radialGradient>
        <radialGradient id="appm-mint" cx="30%" cy="25%" r="75%"><stop stopColor="#edfff8"/><stop offset=".5" stopColor="#a8ffe0"/><stop offset="1" stopColor="#53c9b0"/></radialGradient>
        <filter id="appm-glow"><feGaussianBlur stdDeviation="17"/></filter>
      </defs>
      <ellipse className="aura" cx="200" cy="207" rx="140" ry="140" fill="#a88aff" opacity=".3" filter="url(#appm-glow)"/>
      <ellipse cx="200" cy="365" rx="95" ry="15" fill="#8770cf" opacity=".15"/>
      <g className="orb">
        <circle cx="200" cy="205" r="119" fill="url(#appm-sphere)" stroke="#fff" strokeOpacity=".8" strokeWidth="3"/>
        <ellipse cx="155" cy="128" rx="48" ry="23" fill="#fff" opacity=".35" transform="rotate(-28 155 128)"/>
        <path d="M104 207c11-55 55-91 105-91" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth="5" strokeLinecap="round"/>
        <g className="eyes">
          <ellipse cx="157" cy="184" rx="25" ry="31" fill="#fff"/>
          <ellipse cx="243" cy="184" rx="25" ry="31" fill="#fff"/>
          <g className="pupils">
            <ellipse cx="163" cy="188" rx="12" ry="17" fill="#292342"/><ellipse cx="249" cy="188" rx="12" ry="17" fill="#292342"/>
            <circle cx="167" cy="181" r="5" fill="#fff"/><circle cx="253" cy="181" r="5" fill="#fff"/>
          </g>
        </g>
        <ellipse cx="125" cy="225" rx="15" ry="8" fill="#f5a5ce" opacity=".35"/><ellipse cx="275" cy="225" rx="15" ry="8" fill="#f5a5ce" opacity=".35"/>
        <path className="mouth" d="M185 231q15 13 30 0" fill="none" stroke="#4c3b82" strokeWidth="5" strokeLinecap="round"/>
        <g transform="translate(200 284)"><circle r="25" fill="url(#appm-mint)" stroke="#fff" strokeWidth="2"/><path d="M-10 11V-11h6l4 7 4-7h6v22H4V-1l-4 6-4-6v12z" fill="#55418e"/></g>
      </g>
      <g stroke="#a8ffe0" strokeWidth="3" strokeLinecap="round"><path d="M73 118l-7-13M82 111l-2-16M318 265l13 3M322 276l12 8"/></g>
    </svg>
  </div>
);
export default Hero;
