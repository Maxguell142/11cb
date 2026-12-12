(function () {
  window.APP = window.APP || {};

  window.APP.illustrations = {
    sierraArco: `
      <svg viewBox="0 0 420 150" width="380" height="135" aria-label="Sierra de arco">
        <rect x="8" y="8" width="404" height="134" rx="18" fill="#fff7ed" stroke="#fed7aa" stroke-width="2"/>
        <!-- Arco metálico naranja -->
        <path d="M55,95 L55,48 Q55,32 72,32 L285,32 Q302,32 302,48 L302,95" fill="none" stroke="#ea580c" stroke-width="11" stroke-linecap="round"/>
        <!-- Hoja dentada -->
        <line x1="58" y1="96" x2="298" y2="96" stroke="#475569" stroke-width="5"/>
        <path d="M65,99 l6,6 l6,-6 l6,6 l6,-6 l6,6 l6,-6 l6,6 l6,-6 l6,6 l6,-6 l6,6 l6,-6 l6,6 l6,-6 l6,6 l6,-6 l6,6 l6,-6 l6,6 l6,-6 l6,6 l6,-6 l6,6 l6,-6 l6,6 l6,-6 l6,6 l6,-6 l6,6 l6,-6" fill="none" stroke="#334155" stroke-width="2"/>
        <!-- Tuerca tensor -->
        <rect x="44" y="88" width="16" height="16" rx="4" fill="#94a3b8" stroke="#475569" stroke-width="2"/>
        <!-- Mango de madera/goma -->
        <path d="M300,72 L372,72 Q390,72 390,90 Q390,108 372,108 L300,108 Z" fill="#f59e0b" stroke="#92400e" stroke-width="3"/>
        <circle cx="368" cy="90" r="6" fill="#fef3c7"/>
        <text x="210" y="130" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="13" fill="#9a3412">Sierra de arco (herramienta de corte)</text>
      </svg>
    `,
    lluviaDinamica: `
      <svg viewBox="0 0 380 150" width="350" height="135" aria-label="Escena con viento y lluvia">
        <rect x="6" y="6" width="368" height="138" rx="18" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="2"/>
        <!-- Nubes y viento -->
        <path d="M60,46 Q75,26 100,34 Q122,20 144,38 Q162,42 155,58 L55,58 Q45,50 60,46 Z" fill="#94a3b8"/>
        <path d="M210,42 Q225,24 250,32 Q272,18 294,36 Q312,40 305,54 L205,54 Q195,46 210,42 Z" fill="#64748b"/>
        <!-- Lluvia inclinada -->
        <g stroke="#0284c7" stroke-width="3" stroke-linecap="round">
          <line x1="80" y1="68" x2="66" y2="92"/>
          <line x1="120" y1="70" x2="106" y2="94"/>
          <line x1="160" y1="68" x2="146" y2="92"/>
          <line x1="230" y1="66" x2="216" y2="90"/>
          <line x1="270" y1="70" x2="256" y2="94"/>
          <line x1="310" y1="66" x2="296" y2="90"/>
        </g>
        <!-- Paraguas y persona apurada -->
        <path d="M165,98 Q195,68 228,96 Z" fill="#ec4899" stroke="#9d174d" stroke-width="2.5"/>
        <line x1="196" y1="96" x2="196" y2="120" stroke="#334155" stroke-width="3"/>
        <circle cx="184" cy="112" r="9" fill="#334155"/>
        <path d="M180,121 L168,140 M187,121 L198,140" stroke="#334155" stroke-width="4" stroke-linecap="round"/>
      </svg>
    `,
    calleEstatica: `
      <svg viewBox="0 0 380 150" width="350" height="135" aria-label="Calle nocturna tranquila">
        <rect x="6" y="6" width="368" height="138" rx="18" fill="#1e293b" stroke="#475569" stroke-width="2"/>
        <!-- Edificios -->
        <rect x="35" y="34" width="90" height="104" rx="4" fill="#334155"/>
        <rect x="135" y="24" width="110" height="114" rx="4" fill="#475569"/>
        <rect x="255" y="40" width="90" height="98" rx="4" fill="#334155"/>
        <!-- Ventanas cerradas y bar iluminado -->
        <rect x="50" y="50" width="24" height="24" fill="#0f172a"/>
        <rect x="86" y="50" width="24" height="24" fill="#0f172a"/>
        <rect x="155" y="88" width="70" height="50" fill="#fef08a"/>
        <text x="190" y="76" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="13" fill="#fde047">BAR</text>
        <rect x="275" y="88" width="50" height="50" fill="#0f172a"/>
        <circle cx="320" cy="30" r="12" fill="#fef9c3"/>
      </svg>
    `,
    esquemaDescriptivo: `
      <svg viewBox="0 0 380 150" width="340" height="135" aria-label="Esquema descriptivo">
        <rect x="8" y="8" width="364" height="134" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <rect x="24" y="55" width="110" height="40" rx="10" fill="#6c5ce7"/>
        <text x="79" y="80" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="13" fill="#fff">CINE SONORO</text>
        <path d="M134,75 L178,35 M134,75 L178,75 M134,75 L178,115" stroke="#64748b" stroke-width="3" fill="none"/>
        <rect x="180" y="18" width="175" height="32" rx="9" fill="#ede9fe" stroke="#8b5cf6" stroke-width="2"/>
        <text x="267" y="39" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="12" fill="#4c1d95">¿Qué es? (Definición)</text>
        <rect x="180" y="59" width="175" height="32" rx="9" fill="#ede9fe" stroke="#8b5cf6" stroke-width="2"/>
        <text x="267" y="80" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="12" fill="#4c1d95">Dificultades técnicas</text>
        <rect x="180" y="100" width="175" height="32" rx="9" fill="#ede9fe" stroke="#8b5cf6" stroke-width="2"/>
        <text x="267" y="121" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="12" fill="#4c1d95">Soluciones (cabinas, jirafa)</text>
      </svg>
    `,
    vetaMadera: `
      <svg viewBox="0 0 380 140" width="350" height="130" aria-label="Veta de la madera">
        <rect x="15" y="18" width="350" height="104" rx="14" fill="#f3c68f" stroke="#92400e" stroke-width="3"/>
        <path d="M22,42 Q110,30 190,44 T358,40" fill="none" stroke="#b45309" stroke-width="3"/>
        <path d="M22,64 Q120,76 210,60 T358,66" fill="none" stroke="#92400e" stroke-width="3"/>
        <ellipse cx="185" cy="70" rx="22" ry="10" fill="none" stroke="#78350f" stroke-width="3"/>
        <path d="M22,92 Q130,82 220,96 T358,90" fill="none" stroke="#b45309" stroke-width="3"/>
        <text x="190" y="135" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="13" fill="#78350f">Dibujos y líneas naturales de las fibras</text>
      </svg>
    `,
    cortesMadera: `
      <svg viewBox="0 0 420 165" width="390" height="150" aria-label="Corte longitudinal y transversal">
        <!-- Tabla A: Longitudinal -->
        <rect x="18" y="26" width="175" height="90" rx="10" fill="#fde68a" stroke="#b45309" stroke-width="3"/>
        <line x1="25" y1="45" x2="186" y2="45" stroke="#d97706" stroke-width="2"/>
        <line x1="25" y1="95" x2="186" y2="95" stroke="#d97706" stroke-width="2"/>
        <line x1="18" y1="70" x2="193" y2="70" stroke="#dc2626" stroke-width="5" stroke-dasharray="9 6"/>
        <text x="105" y="140" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="14" fill="#dc2626">Corte A (a lo largo)</text>
        <!-- Tabla B: Transversal -->
        <rect x="225" y="26" width="175" height="90" rx="10" fill="#fde68a" stroke="#b45309" stroke-width="3"/>
        <line x1="232" y1="45" x2="393" y2="45" stroke="#d97706" stroke-width="2"/>
        <line x1="232" y1="95" x2="393" y2="95" stroke="#d97706" stroke-width="2"/>
        <line x1="312" y1="22" x2="312" y2="120" stroke="#2563eb" stroke-width="5" stroke-dasharray="9 6"/>
        <text x="312" y="140" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="14" fill="#2563eb">Corte B (atravesando)</text>
      </svg>
    `,
    herramientasCarp: `
      <svg viewBox="0 0 420 140" width="380" height="125" aria-label="Herramientas de carpintería">
        <rect x="8" y="8" width="404" height="124" rx="16" fill="#fffbeb" stroke="#fde68a" stroke-width="2"/>
        <!-- Serrucho -->
        <polygon points="35,75 125,62 125,86 35,88" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>
        <rect x="122" y="56" width="24" height="34" rx="6" fill="#d97706" stroke="#78350f" stroke-width="2"/>
        <text x="85" y="114" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="12" fill="#475569">Serrucho</text>
        <!-- Martillo -->
        <rect x="206" y="52" width="12" height="52" rx="4" fill="#b45309"/>
        <rect x="184" y="34" width="52" height="20" rx="4" fill="#64748b"/>
        <text x="210" y="118" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="12" fill="#475569">Martillo</text>
        <!-- Formón -->
        <rect x="295" y="65" width="44" height="12" fill="#94a3b8" stroke="#334155" stroke-width="1.5"/>
        <polygon points="282,71 295,65 295,77" fill="#cbd5e1" stroke="#334155" stroke-width="1.5"/>
        <rect x="339" y="61" width="38" height="20" rx="8" fill="#f59e0b" stroke="#78350f" stroke-width="2"/>
        <text x="330" y="114" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="12" fill="#475569">Formón</text>
      </svg>
    `,
    lineasArte: `
      <svg viewBox="0 0 420 140" width="380" height="125" aria-label="Tipos de líneas">
        <rect x="8" y="8" width="404" height="124" rx="16" fill="#f0fdfa" stroke="#99f6e4" stroke-width="2"/>
        <!-- Horizontal -->
        <line x1="25" y1="45" x2="95" y2="45" stroke="#0d9488" stroke-width="5" stroke-linecap="round"/>
        <text x="60" y="70" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="11" fill="#0f766e">Horizontal</text>
        <!-- Vertical -->
        <line x1="145" y1="25" x2="145" y2="95" stroke="#6c5ce7" stroke-width="5" stroke-linecap="round"/>
        <text x="145" y="115" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="11" fill="#4f40c7">Vertical</text>
        <!-- Diagonal -->
        <line x1="200" y1="88" x2="265" y2="30" stroke="#ea580c" stroke-width="5" stroke-linecap="round"/>
        <text x="232" y="115" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="11" fill="#c2410c">Diagonal</text>
        <!-- Quebrada -->
        <polyline points="295,82 320,38 345,82 370,38 395,82" fill="none" stroke="#ec4899" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="345" y="115" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="11" fill="#be185d">Quebrada</text>
      </svg>
    `,
    luzSombra: `
      <svg viewBox="0 0 380 150" width="340" height="135" aria-label="Luz y sombra en una esfera">
        <defs>
          <radialGradient id="sphereGrad" cx="35%" cy="32%" r="65%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="40%" stop-color="#38bdf8"/>
            <stop offset="100%" stop-color="#0f172a"/>
          </radialGradient>
        </defs>
        <rect x="8" y="8" width="364" height="134" rx="16" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2"/>
        <!-- Sol / Luz -->
        <circle cx="58" cy="40" r="18" fill="#fde047" stroke="#eab308" stroke-width="3"/>
        <line x1="82" y1="48" x2="122" y2="62" stroke="#eab308" stroke-width="3" stroke-dasharray="5 4"/>
        <!-- Sombra proyectada -->
        <ellipse cx="242" cy="118" rx="68" ry="14" fill="#94a3b8" opacity="0.65"/>
        <!-- Esfera -->
        <circle cx="195" cy="76" r="46" fill="url(#sphereGrad)"/>
        <text x="140" y="34" font-family="Nunito" font-weight="800" font-size="12" fill="#0369a1">Zona con luz</text>
        <text x="258" y="65" font-family="Nunito" font-weight="800" font-size="12" fill="#1e293b">Sombra propia</text>
      </svg>
    `,
    perspectiva: `
      <svg viewBox="0 0 420 175" width="390" height="160" aria-label="Perspectiva con línea de horizonte y punto de fuga">
        <rect x="8" y="8" width="404" height="159" rx="16" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="2"/>
        <!-- Suelo -->
        <rect x="8" y="82" width="404" height="85" rx="0" fill="#dcfce7"/>
        <!-- Línea de horizonte -->
        <line x1="12" y1="82" x2="408" y2="82" stroke="#0284c7" stroke-width="3" stroke-dasharray="8 5"/>
        <text x="20" y="74" font-family="Nunito" font-weight="900" font-size="12" fill="#0369a1">Línea de Horizonte (ojos)</text>
        <!-- Líneas paralelas convergiendo -->
        <line x1="210" y1="82" x2="70" y2="165" stroke="#475569" stroke-width="3"/>
        <line x1="210" y1="82" x2="350" y2="165" stroke="#475569" stroke-width="3"/>
        <line x1="210" y1="82" x2="155" y2="165" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 5"/>
        <line x1="210" y1="82" x2="265" y2="165" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 5"/>
        <!-- Punto de fuga -->
        <circle cx="210" cy="82" r="8" fill="#ef4444" stroke="#fff" stroke-width="2.5"/>
        <rect x="224" y="42" width="128" height="26" rx="8" fill="#fee2e2" stroke="#ef4444" stroke-width="2"/>
        <text x="288" y="59" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="12" fill="#991b1b">Punto de Fuga</text>
      </svg>
    `,
    relieveArte: `
      <svg viewBox="0 0 380 140" width="340" height="125" aria-label="Relieve escultórico">
        <rect x="8" y="8" width="364" height="124" rx="16" fill="#fefce8" stroke="#fde047" stroke-width="2"/>
        <!-- Placa de fondo -->
        <rect x="75" y="24" width="230" height="92" rx="10" fill="#d6d3d1" stroke="#78716c" stroke-width="3"/>
        <!-- Figura sobresaliente con sombra -->
        <circle cx="194" cy="73" r="32" fill="#78716c" opacity="0.4"/>
        <circle cx="190" cy="69" r="30" fill="#f59e0b" stroke="#92400e" stroke-width="3"/>
        <polygon points="178,60 205,69 178,79" fill="#fef3c7"/>
        <text x="190" y="130" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="12" fill="#78350f">Figura sobresale de la superficie plana sin despegarse</text>
      </svg>
    `
  };
})();
