/* Painted location scenes, fisherman sprites, and tackle overlays. */
(function () {
  const A = window.ZAVOD_ASSETS;

  function shade(hex, amt) {
    const n = hex.replace("#", "");
    const num = parseInt(n, 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + amt));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amt));
    const b = Math.max(0, Math.min(255, (num & 255) + amt));
    return "#" + ((r << 16) | (g << 8) | b).toString(16).padStart(6, "0");
  }

  function fishPalette(fish, caught) {
    return {
      body: caught ? fish.color : "#8d867c",
      belly: caught ? fish.belly : "#d8d0c6",
      fin: caught ? (fish.fin || shade(fish.color, -18)) : "#746c62",
      eye: caught ? "#1a1612" : "#4e4942",
      dark: caught ? shade(fish.color, -52) : "#5a544c",
      back: caught ? shade(fish.color, -36) : "#6a645c",
      iris: caught ? "#d7b56a" : "#9a9084"
    };
  }

  function fishKind(fish) {
    const id = fish.id;
    if (id === "bream" || id === "whitebream") return "bream";
    if (id === "crucian" || id === "carp" || id === "sazan") return "carp";
    if (id === "pike") return "pike";
    if (id === "zander" || id === "bersh") return "zander";
    if (id === "asp" || id === "sabrefish" || id === "bleak" || id === "dace" || id === "gudgeon" || id === "snetok" || id === "smelt" || id === "vendace" || id === "omul") return "slim";
    if (id === "catfish") return "cat";
    if (id === "burbot") return "burbot";
    if (id === "tench") return "tench";
    if (id === "ruffe" || id === "perch") return "perch";
    if (id === "grayling") return "grayling";
    if (id === "whitefish") return "whitefish";
    return "oval";
  }

  function fishBodyPath(fish) {
    const kind = fishKind(fish);
    if (kind === "bream") return "M46 66 C48 40, 70 18, 104 16 C132 14, 154 28, 168 46 C176 56, 178 64, 172 74 C160 94, 132 108, 100 108 C68 108, 48 90, 46 66 Z";
    if (kind === "carp") return "M44 64 C46 38, 72 20, 108 20 C138 20, 160 34, 172 50 C180 60, 178 70, 168 80 C152 96, 124 104, 96 102 C66 100, 44 84, 44 64 Z";
    if (kind === "pike") return "M34 60 C52 50, 86 46, 128 46 C162 46, 188 48, 206 56 C196 64, 168 70, 132 72 C90 74, 54 70, 34 60 Z";
    if (kind === "zander") return "M36 60 C54 46, 90 40, 132 40 C166 40, 190 46, 206 56 C194 68, 164 74, 128 76 C88 78, 54 72, 36 60 Z";
    if (kind === "slim") return "M36 58 C56 46, 92 40, 134 42 C168 44, 190 48, 206 56 C192 64, 164 68, 128 70 C90 72, 56 68, 36 58 Z";
    if (kind === "cat") return "M30 64 C42 42, 78 32, 118 34 C154 36, 182 46, 200 58 C186 74, 150 84, 112 84 C74 84, 44 76, 30 64 Z";
    if (kind === "burbot") return "M32 62 C48 46, 84 38, 126 40 C162 42, 188 48, 204 58 C190 72, 156 80, 118 80 C78 80, 48 74, 32 62 Z";
    if (kind === "tench") return "M46 64 C48 40, 74 24, 110 24 C140 24, 162 38, 172 54 C178 64, 174 76, 160 86 C142 98, 112 102, 86 98 C60 94, 46 80, 46 64 Z";
    if (kind === "perch") return "M46 64 C48 36, 74 18, 110 18 C140 18, 162 34, 172 52 C178 62, 174 76, 160 86 C140 100, 108 104, 82 98 C58 92, 46 78, 46 64 Z";
    if (kind === "grayling") return "M38 60 C56 40, 92 30, 132 32 C164 34, 186 44, 200 56 C186 72, 154 82, 118 82 C80 82, 52 74, 38 60 Z";
    if (kind === "whitefish") return "M42 62 C46 38, 74 22, 112 22 C142 22, 164 36, 176 52 C182 62, 176 76, 160 86 C140 98, 108 100, 82 94 C56 88, 42 76, 42 62 Z";
    return "M44 62 C46 38, 74 22, 112 22 C142 22, 164 36, 176 52 C182 62, 176 76, 160 86 C140 98, 108 100, 82 94 C56 88, 44 76, 44 62 Z";
  }

  function fishTail(fish, pal) {
    const kind = fishKind(fish);
    const fin = pal.fin;
    const dark = shade(fin, -24);
    if (kind === "pike" || kind === "zander" || kind === "slim" || kind === "grayling" || kind === "burbot") {
      return `<path d="M38 58 L10 36 L22 58 L10 80 Z" fill="${fin}" stroke="${dark}" stroke-width="0.8"/>
        <path d="M36 58 L20 44 L26 58 L20 72 Z" fill="${dark}" opacity="0.45"/>
        <path d="M14 42 L24 58 M14 74 L24 58" stroke="${dark}" stroke-width="0.7" opacity="0.7"/>`;
    }
    if (kind === "cat") {
      return `<path d="M34 64 L12 44 L24 64 L12 84 Z" fill="${fin}" stroke="${dark}" stroke-width="0.8"/>
        <path d="M32 64 L20 52 L26 64 L20 76 Z" fill="${dark}" opacity="0.4"/>`;
    }
    return `<path d="M50 64 L16 36 L32 64 L16 94 Z" fill="${fin}" stroke="${dark}" stroke-width="0.8"/>
      <path d="M48 64 L28 48 L36 64 L28 80 Z" fill="${dark}" opacity="0.5"/>
      <path d="M22 44 L34 64 M22 86 L34 64" stroke="${dark}" stroke-width="0.7" opacity="0.65"/>`;
  }

  function fishFins(fish, caught, pal) {
    const kind = fishKind(fish);
    const id = fish.id;
    const fin = pal.fin;
    const red = caught && (id === "vobla" || id === "roach" || id === "rudd" || id === "perch");
    const lower = red ? "#c4452d" : fin;
    const edge = shade(fin, -20);
    if (kind === "perch") {
      const spike = id === "ruffe" ? 10 : 6;
      return `<path d="M78 30 L84 ${spike} L92 28 L100 8 L108 28 L116 10 L124 30 L132 14 L138 32 Z" fill="${shade(fin, -6)}" stroke="${edge}" stroke-width="0.7"/>
        <path d="M136 32 L148 18 L156 36" fill="${fin}" stroke="${edge}" stroke-width="0.7"/>
        <path d="M92 84 Q110 104 130 84 Q112 92 92 84 Z" fill="${lower}"/>
        <path d="M128 78 Q146 96 160 76 Q144 84 128 78 Z" fill="${lower}"/>
        <path d="M108 74 Q126 90 144 72" fill="${fin}" opacity="0.95"/>`;
    }
    if (kind === "zander") {
      return `<path d="M86 32 L94 14 L102 30 L112 14 L120 32" fill="${fin}" stroke="${edge}" stroke-width="0.7"/>
        <path d="M138 32 L154 18 L162 36" fill="${fin}"/>
        <path d="M104 78 Q124 94 146 76" fill="${fin}"/>
        <path d="M122 70 Q140 84 156 66" fill="${fin}" opacity="0.92"/>`;
    }
    if (kind === "pike") {
      return `<path d="M156 46 Q174 30 190 46 Q174 50 156 46 Z" fill="${fin}"/>
        <path d="M150 70 Q168 84 186 68 Q168 74 150 70 Z" fill="${fin}"/>
        <path d="M96 70 Q112 84 130 70" fill="${fin}"/>
        <path d="M118 66 Q132 78 146 64" fill="${fin}" opacity="0.9"/>`;
    }
    if (kind === "bream") {
      return `<path d="M98 20 Q116 2 134 22 Q116 26 98 20 Z" fill="${fin}"/>
        <path d="M86 92 Q112 116 150 90 Q118 100 86 92 Z" fill="${fin}"/>
        <path d="M112 78 Q130 94 148 74" fill="${id === "whitebream" && caught ? "#c45a48" : fin}"/>
        <path d="M124 70 Q138 82 150 68" fill="${fin}" opacity="0.9"/>`;
    }
    if (kind === "carp" || kind === "tench") {
      return `<path d="M86 26 Q114 6 146 26 Q116 32 86 26 Z" fill="${fin}" stroke="${edge}" stroke-width="0.6"/>
        <path d="M92 88 Q118 106 146 84" fill="${fin}"/>
        <path d="M118 76 Q136 92 154 72" fill="${fin}" opacity="0.92"/>
        <path d="M128 68 Q142 80 154 66" fill="${shade(fin, 8)}" opacity="0.85"/>`;
    }
    if (kind === "cat") {
      return `<path d="M92 36 Q116 22 140 36" fill="${fin}"/>
        <path d="M78 76 Q120 90 168 74" fill="none" stroke="${fin}" stroke-width="7" stroke-linecap="round"/>
        <path d="M124 70 Q142 84 160 66" fill="${fin}"/>`;
    }
    if (kind === "burbot") {
      return `<path d="M88 40 Q108 28 124 40" fill="${fin}"/>
        <path d="M128 40 Q156 30 176 42" fill="${fin}"/>
        <path d="M100 74 Q140 88 176 72" fill="none" stroke="${fin}" stroke-width="6" stroke-linecap="round"/>`;
    }
    if (kind === "grayling") {
      return `<path d="M74 36 Q108 -4 158 30 Q140 48 112 46 Q90 44 74 36 Z" fill="${caught ? "#6d4c8a" : fin}" stroke="${edge}" stroke-width="0.7"/>
        <path d="M90 14 H142 M92 24 H138 M96 34 H132" stroke="${caught ? "#e7d7b0" : "#cfc6b8"}" stroke-width="1.1"/>
        <path d="M118 74 Q136 88 154 70" fill="${fin}"/>
        <path d="M132 68 Q146 80 158 66" fill="${fin}" opacity="0.9"/>`;
    }
    if (kind === "slim") {
      return `<path d="M124 42 Q142 28 158 42" fill="${fin}"/>
        <path d="M104 68 Q122 82 142 66" fill="${fin}"/>
        <path d="M132 64 Q146 76 160 60" fill="${fin}" opacity="0.9"/>`;
    }
    const copper = id === "ide";
    return `<path d="M96 26 Q118 8 142 26 Q120 32 96 26 Z" fill="${copper && caught ? "#8d6840" : fin}"/>
      <path d="M100 82 Q120 100 144 80" fill="${lower}"/>
      <path d="M124 74 Q140 88 156 70" fill="${red ? "#c45a48" : fin}"/>
      <path d="M132 66 Q146 78 158 64" fill="${fin}" opacity="0.88"/>`;
  }

  function fishMarks(fish, caught, pal) {
    const kind = fishKind(fish);
    const id = fish.id;
    const ink = pal.dark;
    if (kind === "perch" && id === "perch") {
      return `<path d="M84 34 V88 M102 28 V94 M120 30 V90 M138 38 V80" stroke="${caught ? "#1d2816" : ink}" stroke-width="3.4" opacity="${caught ? 0.55 : 0.22}"/>`;
    }
    if (id === "ruffe") {
      return `<path d="M80 36 V80 M98 32 V86" stroke="${ink}" stroke-width="1.5" opacity="0.35"/>
        <circle cx="94" cy="48" r="1.4" fill="${ink}" opacity="0.45"/>
        <circle cx="114" cy="46" r="1.3" fill="${ink}" opacity="0.4"/>
        <circle cx="130" cy="52" r="1.2" fill="${ink}" opacity="0.35"/>`;
    }
    if (kind === "zander") {
      return `<path d="M90 36 V82 M110 32 V88 M130 34 V84" stroke="${caught ? "#2a3324" : ink}" stroke-width="2.2" opacity="${caught ? 0.34 : 0.16}"/>
        <path d="M176 50 H198" stroke="${ink}" stroke-width="1.2"/>`;
    }
    if (kind === "pike") {
      const spot = caught ? "#e7efc8" : pal.belly;
      return `<ellipse cx="78" cy="56" rx="7" ry="2.4" fill="${spot}" opacity="0.92"/>
        <ellipse cx="104" cy="52" rx="8" ry="2.6" fill="${spot}" opacity="0.88"/>
        <ellipse cx="132" cy="54" rx="7.5" ry="2.4" fill="${spot}" opacity="0.86"/>
        <ellipse cx="158" cy="56" rx="6" ry="2.1" fill="${spot}" opacity="0.8"/>
        <path d="M188 52 H208" stroke="${ink}" stroke-width="1.5"/>
        <path d="M200 56 L210 60" stroke="${ink}" stroke-width="1.1"/>`;
    }
    if (kind === "cat") {
      const whisk = caught ? "#2c2822" : pal.dark;
      return `<path d="M176 50 Q206 34 216 48 M180 60 Q210 60 218 72 M176 70 Q204 84 214 78" stroke="${whisk}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <ellipse cx="168" cy="56" rx="24" ry="16" fill="${shade(pal.body, -12)}" opacity="0.4"/>`;
    }
    if (kind === "burbot") {
      const whisk = caught ? "#2c2822" : pal.dark;
      return `<path d="M184 66 Q196 78 188 86" stroke="${whisk}" stroke-width="1.7" fill="none"/>
        <path d="M70 50 Q120 44 170 52" stroke="${ink}" stroke-width="1" fill="none" opacity="0.25"/>`;
    }
    if (kind === "carp") {
      const barb = id === "sazan" || id === "carp"
        ? `<path d="M164 58 Q180 60 184 72 M162 66 Q176 74 178 82" stroke="${ink}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
        : "";
      return `${barb}<path d="M78 42 Q116 32 154 44" fill="none" stroke="${ink}" stroke-width="1" opacity="0.28"/>`;
    }
    if (id === "sabrefish") {
      return `<path d="M64 56 H184" stroke="${pal.belly}" stroke-width="2.4"/>
        <path d="M188 50 Q200 42 208 52" fill="none" stroke="${ink}" stroke-width="1.3"/>`;
    }
    if (id === "gudgeon") {
      return `<path d="M168 62 Q182 66 184 76 M166 66 Q178 76 178 82" stroke="${ink}" stroke-width="1.3" fill="none"/>
        <circle cx="96" cy="52" r="1.5" fill="${ink}" opacity="0.35"/>
        <circle cx="118" cy="50" r="1.4" fill="${ink}" opacity="0.3"/>`;
    }
    if (kind === "tench") {
      return `<circle cx="148" cy="54" r="1.2" fill="${ink}" opacity="0.35"/>`;
    }
    if (id === "ide" && caught) {
      return `<path d="M80 48 Q120 40 158 50" fill="none" stroke="#8d6840" stroke-width="1.2" opacity="0.35"/>`;
    }
    return "";
  }

  function fishMouth(fish) {
    const kind = fishKind(fish);
    if (kind === "pike") return { x: 206, y: 56 };
    if (kind === "zander" || kind === "slim" || kind === "burbot") return { x: 204, y: 56 };
    if (kind === "cat") return { x: 198, y: 58 };
    if (kind === "grayling") return { x: 198, y: 56 };
    if (kind === "bream") return { x: 174, y: 62 };
    return { x: 174, y: 60 };
  }

  function fishEye(fish) {
    const kind = fishKind(fish);
    const mouth = fishMouth(fish);
    if (kind === "pike") return { x: 176, y: 50 };
    if (kind === "zander" || kind === "slim" || kind === "burbot") return { x: 174, y: 48 };
    if (kind === "cat") return { x: 168, y: 48 };
    if (kind === "bream") return { x: 154, y: 46 };
    if (kind === "grayling") return { x: 170, y: 46 };
    return { x: mouth.x - 18, y: 48 };
  }

  let fishDrawSeq = 0;

  function fishDrawing(fish, caught) {
    const pal = fishPalette(fish, caught);
    const kind = fishKind(fish);
    fishDrawSeq += 1;
    const gid = "g-" + (fish.id || "fish") + (caught ? "-c" : "-u") + "-" + fishDrawSeq;
    const mouth = fishMouth(fish);
    const eye = fishEye(fish);
    const body = fishBodyPath(fish);
    const scales = caught && kind !== "cat" && kind !== "burbot"
      ? `<g clip-path="url(#${gid}-clip)" opacity="0.34">
          <path d="M70 50 q8 6 0 12 M86 46 q8 6 0 12 M102 46 q8 6 0 12 M118 48 q8 6 0 12 M134 50 q7 5 0 11 M150 52 q6 5 0 10" stroke="${pal.dark}" stroke-width="0.9" fill="none"/>
          <path d="M78 62 q8 6 0 12 M94 60 q8 6 0 12 M110 60 q8 6 0 12 M126 62 q7 5 0 11 M142 64 q6 4 0 9" stroke="${pal.dark}" stroke-width="0.8" fill="none"/>
        </g>`
      : "";
    const adipose = caught && (fish.id === "omul" || fish.id === "whitefish" || fish.id === "vendace" || fish.id === "grayling" || fish.id === "smelt" || fish.id === "snetok")
      ? `<path d="M148 36 q8 -7 16 1 q-8 2 -16 -1 Z" fill="${pal.fin}"/>`
      : "";
    const jaw = kind === "pike" || kind === "zander"
      ? `<path d="M${mouth.x - 18} ${mouth.y - 2} H${mouth.x + 2}" stroke="${pal.dark}" stroke-width="1.3" stroke-linecap="round"/>`
      : `<path d="M${mouth.x - 8} ${mouth.y + 1} Q${mouth.x - 1} ${mouth.y + 3} ${mouth.x + 2} ${mouth.y}" stroke="${pal.dark}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
    return `<defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${pal.back}"/>
          <stop offset="0.38" stop-color="${pal.body}"/>
          <stop offset="0.72" stop-color="${pal.body}"/>
          <stop offset="1" stop-color="${pal.belly}"/>
        </linearGradient>
        <linearGradient id="${gid}-belly" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${pal.belly}" stop-opacity="0"/>
          <stop offset="1" stop-color="${pal.belly}" stop-opacity="0.95"/>
        </linearGradient>
        <clipPath id="${gid}-clip"><path d="${body}"/></clipPath>
      </defs>
      <ellipse cx="112" cy="108" rx="62" ry="5" fill="#1d3a32" opacity="0.14"/>
      ${fishTail(fish, pal)}
      ${fishFins(fish, caught, pal)}
      <path d="${body}" fill="url(#${gid})" stroke="${pal.dark}" stroke-width="1.35"/>
      <path d="${body}" fill="url(#${gid}-belly)" opacity="0.9"/>
      <path d="M${eye.x - 16} ${eye.y - 6} Q${eye.x - 8} ${eye.y + 10} ${eye.x - 16} ${eye.y + 24}" stroke="${pal.dark}" stroke-width="1.5" fill="none" opacity="0.5"/>
      <path d="M58 60 C96 52, 140 54, ${mouth.x - 10} 58" stroke="${pal.dark}" stroke-width="0.9" fill="none" opacity="0.3"/>
      ${scales}
      ${fishMarks(fish, caught, pal)}
      ${adipose}
      <circle cx="${eye.x}" cy="${eye.y}" r="4.6" fill="#f4efe4"/>
      <circle cx="${eye.x + 0.5}" cy="${eye.y}" r="3" fill="${pal.iris}"/>
      <circle cx="${eye.x + 0.7}" cy="${eye.y}" r="1.7" fill="${pal.eye}"/>
      <circle cx="${eye.x + 1.6}" cy="${eye.y - 1}" r="0.85" fill="#fff"/>
      ${jaw}`;
  }

  function fishPlate(fish) {
    return fish && A.fish && A.fish[fish.id];
  }

  function fishSvg(fish, caught) {
    const src = fishPlate(fish);
    if (!src) {
      return `<svg class="fish-art" viewBox="0 0 220 120" aria-hidden="true">${fishDrawing(fish, caught)}</svg>`;
    }
    const label = caught ? fish.name : "Ещё не поймана";
    return `<img class="fish-art${caught ? "" : " uncaught"}" src="${src}" alt="${label}">`;
  }

  function itemArt(kind, item) {
    if (kind === "baits") return baitArt(item.id);
    if (kind === "rods") return rodArt(item);
    if (kind === "reels") return reelArt(item);
    if (kind === "lines") return lineArt(item);
    if (kind === "floats") return floatArt(item);
    if (kind === "hooks") return hookArt(item);
    return "";
  }

  function baitArt(id) {
    const map = {
      worm: `<path d="M22 64 q22 -34 44 -10 q18 20 40 -8" stroke="#b85a48" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="104" cy="44" r="5" fill="#8d3d32"/><path d="M30 58 q8 -4 12 2" stroke="#e7b0a4" stroke-width="2" fill="none"/>`,
      maggot: `<ellipse cx="42" cy="50" rx="12" ry="18" fill="#f3e6bc" transform="rotate(-18 42 50)"/><ellipse cx="70" cy="42" rx="11" ry="17" fill="#efe4c0" transform="rotate(14 70 42)"/><ellipse cx="98" cy="54" rx="10" ry="16" fill="#e4d4a4" transform="rotate(-10 98 54)"/><path d="M36 40 h10 M64 32 h10 M92 44 h10" stroke="#c4b48a" stroke-width="1.6"/>`,
      bread: `<path d="M28 60 q10 -32 42 -30 q34 2 40 28 q-10 18 -42 18 q-32 0 -40 -16z" fill="#e6c98a"/><path d="M42 46 q18 -10 40 -2" stroke="#c4a46a" stroke-width="3" fill="none"/><path d="M48 58 q16 6 34 0" stroke="#d7b56a" stroke-width="2" fill="none"/>`,
      dough: `<ellipse cx="70" cy="50" rx="32" ry="20" fill="#d7b56a"/><ellipse cx="60" cy="44" rx="12" ry="7" fill="#efe0b0"/><ellipse cx="82" cy="56" rx="8" ry="5" fill="#c4a05a"/>`,
      corn: `<ellipse cx="46" cy="52" rx="10" ry="15" fill="#e0b43a"/><ellipse cx="70" cy="42" rx="10" ry="15" fill="#f0c84a"/><ellipse cx="94" cy="54" rx="10" ry="15" fill="#d7a62e"/><path d="M46 44 v16 M70 34 v16 M94 46 v16" stroke="#f6e2a0" stroke-width="1.5"/>`,
      blood: `<ellipse cx="42" cy="52" rx="8" ry="14" fill="#a33a32"/><ellipse cx="68" cy="40" rx="8" ry="14" fill="#c4453a"/><ellipse cx="94" cy="54" rx="8" ry="14" fill="#8d2e2a"/><ellipse cx="68" cy="36" rx="3" ry="4" fill="#e7a098"/>`,
      caddis: `<path d="M34 62 q24 -10 34 -34" stroke="#6a5a3e" stroke-width="9" fill="none" stroke-linecap="round"/><ellipse cx="86" cy="28" rx="14" ry="9" fill="#c4a46a"/><path d="M74 26 h24" stroke="#3a2c20" stroke-width="2"/><path d="M78 22 l-8 -8 M90 22 l8 -8" stroke="#3a2c20" stroke-width="1.6"/>`,
      live: `<ellipse cx="72" cy="48" rx="34" ry="14" fill="#c5d0c4"/><path d="M38 48 l-18 -12 v24 z" fill="#8aa090"/><path d="M70 36 q10 -12 22 -4" fill="#9aab9c"/><circle cx="94" cy="44" r="3" fill="#2a2418"/><circle cx="95" cy="43" r="1.2" fill="#fff"/>`
    };
    return `<svg class="item-art" viewBox="0 0 140 90" aria-hidden="true"><rect width="140" height="90" rx="10" fill="#f6ead4"/>${map[id] || ""}</svg>`;
  }

  function rodArt(item) {
    const look = item.look || "willow";
    const thick = look === "feeder" || look === "master" ? 7.2 : look === "willow" ? 5.2 : look === "spin" ? 6 : 5.6;
    const tipX = look === "spin" ? 124 : 130;
    const tipY = look === "spin" ? 18 : 10;
    const segs = look === "cane"
      ? `<path d="M48 58 l6 -4 M64 48 l6 -4 M80 38 l6 -4 M96 28 l6 -4 M112 18 l6 -4" stroke="#8a6238" stroke-width="1.6"/>`
      : "";
    const tipMark = look === "feeder"
      ? `<path d="M108 22 L130 10" stroke="#e07a3a" stroke-width="4.4" stroke-linecap="round"/>`
      : look === "master"
        ? `<path d="M110 20 L130 10" stroke="#e6c56a" stroke-width="3.6" stroke-linecap="round"/>`
        : "";
    const reel = look === "spin" || look === "master" || look === "feeder"
      ? `<rect x="46" y="58" width="12" height="8" rx="2" fill="#4a433c"/>
         <ellipse cx="54" cy="74" rx="12" ry="11" fill="${look === "feeder" ? "#3a332c" : "#24382c"}"/>
         <ellipse cx="54" cy="74" rx="6" ry="5.5" fill="#d7c3a4"/>
         <circle cx="54" cy="74" r="2.2" fill="#2a2418"/>
         <path d="M64 68 q14 -8 15 8" stroke="#c4a46a" stroke-width="2.6" fill="none"/>
         <path d="M64 78 h14" stroke="#8a6238" stroke-width="2.8" stroke-linecap="round"/>
         <circle cx="80" cy="78" r="3" fill="#c4a46a"/>`
      : `<circle cx="52" cy="72" r="12" fill="#5c5346"/>
         <circle cx="52" cy="72" r="7.5" fill="#cbb48f"/>
         <circle cx="52" cy="72" r="3.2" fill="#2a2418"/>
         <path d="M63 74 h16" stroke="#8a6238" stroke-width="2.8" stroke-linecap="round"/>
         <circle cx="81" cy="74" r="3.2" fill="#c4a46a"/>
         <path d="M40 72 h-8" stroke="#efe6d2" stroke-width="1.8"/>`;
    return `<svg class="item-art" viewBox="0 0 140 90" aria-hidden="true">
      <rect width="140" height="90" rx="10" fill="#f6ead4"/>
      <path d="M18 76 L${tipX} ${tipY}" stroke="${item.blank}" stroke-width="${thick}" stroke-linecap="round"/>
      <path d="M${tipX - 24} ${tipY + 14} L${tipX} ${tipY}" stroke="${item.tip}" stroke-width="3.2" stroke-linecap="round"/>
      ${tipMark}${segs}
      <path d="M10 82 L42 62" stroke="#d2b48a" stroke-width="11" stroke-linecap="round"/>
      <path d="M14 80 L28 71" stroke="#8a6238" stroke-width="2"/>
      <path d="M22 76 L34 68" stroke="#6d4a2c" stroke-width="1.5"/>
      <rect x="40" y="58" width="8" height="7" rx="1.5" fill="#6d675c"/>
      ${reel}
      <circle cx="70" cy="48" r="3.1" fill="none" stroke="#f4efe4" stroke-width="1.6"/>
      <circle cx="88" cy="36" r="2.7" fill="none" stroke="#f4efe4" stroke-width="1.5"/>
      <circle cx="106" cy="24" r="2.3" fill="none" stroke="#f4efe4" stroke-width="1.4"/>
      <circle cx="${tipX - 3}" cy="${tipY + 3}" r="2.1" fill="none" stroke="#f4efe4" stroke-width="1.3"/>
    </svg>`;
  }

  function reelArt(item) {
    const look = item.look || "simple";
    if (look === "bait") {
      return `<svg class="item-art" viewBox="0 0 140 90" aria-hidden="true">
        <rect width="140" height="90" rx="10" fill="#f6ead4"/>
        <rect x="28" y="28" width="70" height="38" rx="12" fill="#2f3330"/>
        <rect x="34" y="34" width="58" height="26" rx="8" fill="#3f4642"/>
        <ellipse cx="64" cy="47" rx="18" ry="13" fill="#c4a46a"/>
        <ellipse cx="64" cy="47" rx="8" ry="6" fill="#5c5346"/>
        <circle cx="64" cy="47" r="2.4" fill="#efe6d2"/>
        <rect x="98" y="40" width="16" height="8" rx="3" fill="#8a6238"/>
        <circle cx="118" cy="44" r="5" fill="#d7c3a4"/>
        <path d="M46 28 v-10 h18" stroke="#8a6238" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <path d="M40 62 h46" stroke="#1d2420" stroke-width="2"/>
      </svg>`;
    }
    if (look === "inertia" || look === "simple") {
      const drum = look === "inertia" ? 28 : 24;
      return `<svg class="item-art" viewBox="0 0 140 90" aria-hidden="true">
        <rect width="140" height="90" rx="10" fill="#f6ead4"/>
        <circle cx="62" cy="48" r="${drum}" fill="#4e4840"/>
        <circle cx="62" cy="48" r="${drum - 5}" fill="#6a6156"/>
        <circle cx="62" cy="48" r="${drum - 12}" fill="#d7c3a4"/>
        <circle cx="62" cy="48" r="5.5" fill="#2a2418"/>
        <path d="M62 18 v-8" stroke="#8a6238" stroke-width="3.2" stroke-linecap="round"/>
        <rect x="88" y="42" width="22" height="9" rx="3" fill="#8a6238"/>
        <circle cx="114" cy="46" r="5.5" fill="#d7c3a4"/>
        <path d="M36 48 h-12" stroke="#efe6d2" stroke-width="2.2"/>
        <path d="M48 34 a20 20 0 0 1 28 0" stroke="#efe6d2" stroke-width="1.4" fill="none" opacity="0.7"/>
      </svg>`;
    }
    const body = look === "match" ? "#24382c" : "#2f4f3a";
    return `<svg class="item-art" viewBox="0 0 140 90" aria-hidden="true">
      <rect width="140" height="90" rx="10" fill="#f6ead4"/>
      <rect x="56" y="16" width="18" height="12" rx="2" fill="#5c5346"/>
      <path d="M65 28 v8" stroke="#5c5346" stroke-width="4"/>
      <ellipse cx="64" cy="52" rx="22" ry="20" fill="${body}"/>
      <ellipse cx="64" cy="52" rx="12" ry="11" fill="#e6d3b0"/>
      <circle cx="64" cy="52" r="4.2" fill="#2a2418"/>
      <path d="M84 40 q18 -10 20 10" stroke="#d7c3a4" stroke-width="3.2" fill="none"/>
      <path d="M84 58 h24" stroke="#8a6238" stroke-width="4" stroke-linecap="round"/>
      <circle cx="112" cy="58" r="5.2" fill="#d7c3a4"/>
      <path d="M50 40 h8" stroke="#efe6d2" stroke-width="1.6"/>
    </svg>`;
  }

  function lineArt(item) {
    const color = item.look === "braid" ? "#2f6a48" : item.look === "fluoro" ? "#7aa0b0" : "#8a8174";
    const fill = item.look === "braid" ? "#d7ead2" : item.look === "fluoro" ? "#e7f2f6" : "#f4efe4";
    const label = item.id === "mono28" ? "0,28" : item.id === "fluoro" ? "0,25" : item.id === "braid" ? "0,16" : "0,20";
    return `<svg class="item-art" viewBox="0 0 140 90" aria-hidden="true">
      <rect width="140" height="90" rx="10" fill="#f6ead4"/>
      <ellipse cx="62" cy="48" rx="28" ry="24" fill="#c4a46a"/>
      <ellipse cx="62" cy="48" rx="20" ry="17" fill="${fill}"/>
      <ellipse cx="62" cy="48" rx="20" ry="17" fill="none" stroke="${color}" stroke-width="3"/>
      <circle cx="62" cy="48" r="6" fill="#8a6238"/>
      <path d="M82 48 h36" stroke="${color}" stroke-width="2.4"/>
      <text x="100" y="40" font-size="12" font-family="Trebuchet MS, sans-serif" fill="#2a2418">${label}</text>
    </svg>`;
  }

  function floatArt(item) {
    if (item.look === "quill") {
      return `<svg class="item-art" viewBox="0 0 140 90" aria-hidden="true"><rect width="140" height="90" rx="10" fill="#f6ead4"/><path d="M70 10 v68" stroke="#efe6d2" stroke-width="5" stroke-linecap="round"/><path d="M70 10 v22" stroke="#c4452d" stroke-width="5" stroke-linecap="round"/><ellipse cx="70" cy="64" rx="8" ry="12" fill="#f7f2e6" stroke="#c4a46a" stroke-width="1.5"/><path d="M70 76 v6" stroke="#5c5346" stroke-width="2"/></svg>`;
    }
    const top = item.look === "glow" ? "#f0c84a" : "#c4452d";
    const body = item.look === "slider" ? 14 : 12;
    const antenna = item.look === "glow" ? 5 : 4;
    return `<svg class="item-art" viewBox="0 0 140 90" aria-hidden="true">
      <rect width="140" height="90" rx="10" fill="#f6ead4"/>
      <path d="M70 8 v30" stroke="${top}" stroke-width="${antenna}" stroke-linecap="round"/>
      <ellipse cx="70" cy="52" rx="${body}" ry="18" fill="#f7f2e6" stroke="#cbb48f" stroke-width="1.4"/>
      <path d="M${70 - body} 52 a${body} 18 0 0 1 ${body * 2} 0" fill="${top}"/>
      <path d="M70 70 v10" stroke="#5c5346" stroke-width="2.2"/>
      ${item.look === "slider" ? '<circle cx="70" cy="78" r="3" fill="none" stroke="#5c5346" stroke-width="1.6"/>' : ""}
    </svg>`;
  }

  function hookArt(item) {
    const w = item.look === "small" ? 2.8 : item.look === "large" || item.look === "wide" ? 4.4 : 3.5;
    const gape = item.look === "wide" ? 26 : item.look === "large" ? 22 : item.look === "small" ? 15 : 18;
    const pointX = 78 - gape;
    return `<svg class="item-art" viewBox="0 0 140 90" aria-hidden="true">
      <rect width="140" height="90" rx="10" fill="#f6ead4"/>
      <circle cx="78" cy="16" r="5" fill="none" stroke="#5c656c" stroke-width="2.2"/>
      <path d="M78 21 v22 q0 ${gape} -${gape} ${gape} q-${Math.round(gape * 0.85)} 0 -${Math.round(gape * 0.7)} -${Math.round(gape * 0.55)}" stroke="#8b949c" stroke-width="${w}" fill="none" stroke-linecap="round"/>
      <path d="M${pointX} ${48 + gape * 0.15} l-7 -9" stroke="#6d757c" stroke-width="${Math.max(2, w - 0.6)}" stroke-linecap="round"/>
      <path d="M${pointX + 4} ${46 + gape * 0.05} l3 5" stroke="#c5ced4" stroke-width="1.4" stroke-linecap="round"/>
    </svg>`;
  }

  function poseOf(phase) {
    if (phase === "cast") return "cast";
    if (phase === "fight") return "fight";
    return "idle";
  }

  function reelFamily(gear) {
    const look = gear && gear.reel && gear.reel.look;
    return look === "simple" || look === "inertia" ? "simple" : "spin";
  }

  function posePack(gear) {
    const family = reelFamily(gear);
    if (A.pose && A.pose[family]) return A.pose[family];
    if (A.pose && A.pose.spin) return A.pose.spin;
    return A.pose;
  }

  function poseSpec(pose, gear) {
    const pack = posePack(gear);
    return pack[pose] || pack.idle;
  }

  function anglerSrc(pose, gear) {
    const family = reelFamily(gear);
    const pack = (A.angler && A.angler[family]) || A.angler;
    if (pack && pack[pose]) return pack[pose];
    if (A.angler && A.angler.spin) return A.angler.spin[pose] || A.angler.spin.idle;
    return A.angler[pose];
  }

  const tipCache = {};

  function measuredTip(img, fallback) {
    if (!img || !img.naturalWidth) return fallback;
    const key = img.currentSrc || img.src;
    if (tipCache[key]) return tipCache[key];
    try {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const yMax = Math.floor(canvas.height * 0.48);
      let best = null;
      for (let y = 0; y < yMax; y++) {
        for (let x = canvas.width - 1; x >= 0; x--) {
          if (pixels[(y * canvas.width + x) * 4 + 3] > 90) {
            if (!best || x > best.x || (x === best.x && y > best.y)) best = { x: x, y: y };
            break;
          }
        }
      }
      if (best) {
        tipCache[key] = [(best.x + 0.5) / canvas.width, (best.y + 0.5) / canvas.height];
        return tipCache[key];
      }
    } catch (err) { /* keep the recorded tip if pixels cannot be read */ }
    return fallback;
  }

  function gearOverlay() {
    return `<svg class="gear-svg" viewBox="0 0 100 100" aria-hidden="true"></svg>`;
  }

  function tackleStrip(gear) {
    const bits = [
      ["Удочка", "rods", gear.rod],
      ["Катушка", "reels", gear.reel],
      ["Леска", "lines", gear.line],
      ["Поплавок", "floats", gear.float],
      ["Крючок", "hooks", gear.hook]
    ];
    return '<div class="tackle-strip" aria-label="Надетая снасть">' + bits.map((bit) =>
      '<div class="tackle-chip">' + itemArt(bit[1], bit[2]) + "<span>" + bit[0] + "</span><b>" + bit[2].name + "</b></div>"
    ).join("") + "</div>";
  }

  function floatMarkup(gear, phase) {
    const top = gear.float.look === "glow" ? "#f0c84a" : "#c4452d";
    let body = "";
    if (gear.float.look === "quill") {
      body = '<path d="M0 -32 v42" stroke="#f7f1e4" stroke-width="3.6" stroke-linecap="round"/>' +
        '<path d="M0 -32 v14" stroke="' + top + '" stroke-width="3.6" stroke-linecap="round"/>' +
        '<path d="M-1.2 -30 v36" stroke="#fffaf2" stroke-width="1" opacity="0.7"/>' +
        '<ellipse cx="0" cy="16" rx="5.5" ry="8" fill="#efe4cc" stroke="#b08958" stroke-width="1"/>' +
        '<path d="M0 24 v7" stroke="#5c5346" stroke-width="1.5"/>';
    } else {
      const rx = gear.float.look === "slider" ? 8.5 : 7.5;
      body = '<path d="M0 -28 v-18" stroke="' + top + '" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="0" cy="-46" r="2.1" fill="' + top + '"/>' +
        '<ellipse cx="0" cy="0" rx="' + rx + '" ry="13" fill="#f7f2e6" stroke="#8d8170" stroke-width="1.1"/>' +
        '<path d="M-' + rx + ' 0 a' + rx + ' 13 0 0 1 ' + (rx * 2) + ' 0" fill="' + top + '"/>' +
        '<ellipse cx="-2.4" cy="-4" rx="2.2" ry="4" fill="#fff" opacity="0.45"/>' +
        '<path d="M0 13 v10" stroke="#5c5346" stroke-width="1.5"/>' +
        (gear.float.look === "slider" ? '<circle cx="0" cy="26" r="3" fill="none" stroke="#5c5346" stroke-width="1.4"/>' : "");
    }
    const motion = phase === "waiting" ? " waiting" : phase === "bite" ? " bite" : "";
    return '<g class="bobber' + motion + '">' +
      '<ellipse cx="0" cy="30" rx="18" ry="4.5" fill="#d7eef2" opacity="0.35"/>' +
      '<ellipse cx="0" cy="28" rx="14" ry="3.6" fill="#1d3d3a" opacity="0.28"/>' +
      body +
      "</g>";
  }

  function baitOnHook(bait) {
    const id = bait && bait.id;
    if (id === "maggot") return '<ellipse cx="7" cy="24" rx="4" ry="7" fill="#f3e6bc"/><ellipse cx="12" cy="28" rx="3.4" ry="6" fill="#efe4c0"/>';
    if (id === "bread") return '<ellipse cx="8" cy="26" rx="7" ry="5" fill="#e6c98a"/>';
    if (id === "dough") return '<ellipse cx="8" cy="26" rx="7" ry="6" fill="#d7b56a"/>';
    if (id === "corn") return '<ellipse cx="6" cy="24" rx="4" ry="6" fill="#f0c84a"/><ellipse cx="12" cy="28" rx="4" ry="6" fill="#e0b43a"/>';
    if (id === "blood") return '<ellipse cx="6" cy="24" rx="3" ry="6" fill="#c4453a"/><ellipse cx="11" cy="28" rx="3" ry="6" fill="#a33a32"/>';
    if (id === "caddis") return '<path d="M4 28 q8 -4 12 -12" stroke="#6a5a3e" stroke-width="4" fill="none" stroke-linecap="round"/>';
    if (id === "live") return '<ellipse cx="10" cy="26" rx="10" ry="4" fill="#c5d0c4"/><path d="M0 26 l-6 -4 v8 z" fill="#8aa090"/>';
    return '<path d="M2 22 q10 -8 16 2 q4 8 -2 12" stroke="#b85a48" stroke-width="4.2" fill="none" stroke-linecap="round"/>';
  }

  function hangingRig(gear) {
    const floatLook = gear && gear.float ? gear.float.look : "quill";
    const top = floatLook === "glow" ? "#f0c84a" : "#c4452d";
    const float = floatLook === "quill"
      ? '<path d="M0 4 v16" stroke="#f4efe4" stroke-width="2.2" stroke-linecap="round"/><path d="M0 4 v7" stroke="' + top + '" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="0" cy="22" rx="3.2" ry="4.6" fill="#efe4cc" stroke="#8d6a3c" stroke-width="0.8"/>'
      : '<path d="M0 2 v7" stroke="' + top + '" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="0" cy="16" rx="4.2" ry="7" fill="#f7f2e6" stroke="#6d6254" stroke-width="0.8"/><path d="M-4.2 16 a4.2 7 0 0 1 8.4 0" fill="' + top + '"/>';
    return float +
      '<path d="M0 27 v8" stroke="#efe6d2" stroke-width="1.1"/>' +
      '<circle cx="0" cy="38" r="2.1" fill="#8d949a" stroke="#3d4448" stroke-width="0.7"/>' +
      '<circle cx="-0.6" cy="37.2" r="0.7" fill="#e7eef2" opacity="0.8"/>' +
      '<path d="M0 40 v8" stroke="#e7eef2" stroke-width="1"/>' +
      '<circle cx="0" cy="50" r="1.7" fill="none" stroke="#c5ced4" stroke-width="1.2"/>' +
      '<path d="M0 52 v8 q0 8 -8 8 q-6 0 -6 -5" fill="none" stroke="#9aa3aa" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M-14 63 l-2.4 3.4" stroke="#7d868c" stroke-width="1.5" stroke-linecap="round"/>' +
      '<g transform="translate(-12 56) scale(0.62)">' + baitOnHook(gear && gear.bait) + "</g>";
  }

  function fightScale(fish) {
    const mid = fish && fish.weight ? (fish.weight[0] + fish.weight[1]) / 2 : 0.4;
    return Math.max(0.82, Math.min(1.08, 0.8 + Math.sqrt(mid) * 0.1));
  }

  function idleHookMarkup(gear) {
    return '<path d="M0 34 v12" stroke="#f4efe4" stroke-width="1.2"/>' +
      '<path d="M0 46 v8 q0 8 -8 8 q-6 0 -6 -5" fill="none" stroke="#9aa3aa" stroke-width="1.7" stroke-linecap="round"/>' +
      '<path d="M-14 57 l-2.2 3.2" stroke="#7d868c" stroke-width="1.4" stroke-linecap="round"/>' +
      '<g transform="translate(-12 50) scale(0.58)">' + baitOnHook(gear && gear.bait) + "</g>";
  }

  function fightMetrics(fish) {
    const drawn = fish || { id: "perch", weight: [0.2, 0.6] };
    const scale = fightScale(drawn);
    const size = (A.fishSize && A.fishSize[drawn.id]) || [640, 280];
    const mouth = (A.fishMouth && A.fishMouth[drawn.id]) || [0.97, 0.52];
    const w = 148 * scale;
    const h = w * size[1] / size[0];
    const localX = -w / 2 + mouth[0] * w;
    const localY = -h / 2 + mouth[1] * h;
    const flippedX = -localX;
    const rad = 7 * Math.PI / 180;
    const mouthX = flippedX * Math.cos(rad) - localY * Math.sin(rad);
    const mouthY = flippedX * Math.sin(rad) + localY * Math.cos(rad);
    return { drawn: drawn, scale: scale, w: w, h: h, mouth: mouth, mouthX: mouthX, mouthY: mouthY };
  }

  function fightFishMarkup(fish) {
    const drawn = fish || { color: "#6f8f45", belly: "#e7d7a2", fin: "#3f5a30", shape: "oval", id: "perch", weight: [0.2, 0.6] };
    const metrics = fightMetrics(drawn);
    const src = fishPlate(drawn);
    const splash = '<g class="fight-splash"><ellipse cx="0" cy="' + (metrics.h * 0.42).toFixed(1) + '" rx="' + (metrics.w * 0.38).toFixed(1) + '" ry="8" fill="#e7f6f8" opacity="0.5"/>' +
      '<ellipse cx="-10" cy="' + (metrics.h * 0.28).toFixed(1) + '" rx="11" ry="3.5" fill="#f4fcfd" opacity="0.55"/></g>';
    if (src) {
      const w = metrics.w;
      const h = metrics.h;
      const mx = (-w / 2 + metrics.mouth[0] * w).toFixed(1);
      const my = (-h / 2 + metrics.mouth[1] * h).toFixed(1);
      return splash +
        '<ellipse cx="0" cy="' + (h * 0.46).toFixed(1) + '" rx="' + (w * 0.34).toFixed(1) + '" ry="6" fill="#12343c" opacity="0.2"/>' +
        '<g class="fight-body" transform="scale(-1,1) rotate(7)">' +
        '<image class="fight-fish" href="' + src + '" xlink:href="' + src + '" x="' + (-w / 2).toFixed(1) + '" y="' + (-h / 2).toFixed(1) +
        '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="xMidYMid meet"/>' +
        '<circle class="fight-mouth" cx="' + mx + '" cy="' + my + '" r="1.6" fill="none"/>' +
        "</g>";
    }
    const mouth = fishMouth(drawn);
    const scale = metrics.scale;
    const cx = (110 * scale).toFixed(1);
    const cy = (62 * scale).toFixed(1);
    return splash +
      '<g class="fight-body" transform="scale(-1,1) translate(-' + cx + " -" + cy + ") scale(" + scale.toFixed(3) + ') rotate(7 110 62)">' +
      '<g class="fight-fish">' + fishDrawing(drawn, true) + "</g>" +
      '<path d="M36 78 C78 98, 150 100, 196 78 L196 120 L24 120 Z" fill="#1a4a56" opacity="0.18"/>' +
      '<circle class="fight-mouth" cx="' + mouth.x + '" cy="' + mouth.y + '" r="1.4" fill="none"/>' +
      "</g>";
  }

  function fightPanelBox(scene) {
    const panel = document.getElementById("fight-panel");
    if (!panel || panel.hidden) return null;
    const sr = scene.getBoundingClientRect();
    const pr = panel.getBoundingClientRect();
    return {
      top: pr.top - sr.top,
      left: pr.left - sr.left,
      right: pr.right - sr.left,
      coversBank: (pr.right - pr.left) > sr.width * 0.78
    };
  }

  function fightPoint(scene, location, w, h, tx, fish) {
    const box = fightPanelBox(scene);
    const anchor = location.fight || location.float || { x: 60, y: 58 };
    const water = location.fightBox || location.waterBox || {
      x0: 42,
      x1: 86,
      y0: (location.waterTop || 42) + 4,
      y1: 86
    };
    const metrics = fightMetrics(fish);
    const dart = 8;
    const baseHalfW = metrics.w * 0.5 + dart;
    const baseHalfH = Math.max(16, metrics.h * 0.5) + dart;
    let leftBound = w * (water.x0 / 100);
    let rightBound = Math.min(w * (water.x1 / 100), w - 8);
    let topBound = h * (water.y0 / 100);
    let bottomBound = Math.min(h * (water.y1 / 100), h - 8);
    const angler = scene.querySelector(".angler-img");
    let anglerRight = 0;
    if (angler) {
      const sr = scene.getBoundingClientRect();
      anglerRight = angler.getBoundingClientRect().right - sr.left;
    }
    leftBound = Math.max(leftBound, anglerRight + 12);
    if (box && !box.coversBank) {
      const panelLeft = box.left - 14;
      rightBound = Math.min(rightBound, panelLeft);
      const readable = Math.min(baseHalfW * 2 * 0.78, Math.max(96, w * 0.16));
      if (rightBound - leftBound < readable) {
        const openPct = location.fightOpenX0 != null ? location.fightOpenX0 : Math.max(18, water.x0 - 18);
        const openLeft = Math.max(anglerRight + 12, w * (openPct / 100));
        leftBound = Math.max(openLeft, Math.min(leftBound, rightBound - readable));
      }
    } else if (box) {
      bottomBound = Math.min(bottomBound, box.top - 12);
    }
    const laneW = Math.max(24, rightBound - leftBound);
    const laneH = Math.max(20, bottomBound - topBound);
    let fit = 1;
    if (baseHalfW * 2 > laneW) fit = Math.min(fit, laneW / (baseHalfW * 2));
    if (baseHalfH * 2 > laneH) fit = Math.min(fit, laneH / (baseHalfH * 2));
    fit = Math.max(0.42, Math.min(1, fit));
    if (baseHalfW * 2 * fit > laneW || baseHalfH * 2 * fit > laneH) {
      fit = Math.min(1, laneW / (baseHalfW * 2), laneH / (baseHalfH * 2));
    }
    const halfW = baseHalfW * fit;
    const halfH = baseHalfH * fit;
    let fx = w * (anchor.x / 100);
    let fy = h * (anchor.y / 100);
    const minX = leftBound + halfW;
    const maxX = rightBound - halfW;
    const minY = topBound + halfH;
    const maxY = bottomBound - halfH;
    fx = maxX >= minX ? Math.max(minX, Math.min(maxX, fx)) : (leftBound + rightBound) / 2;
    fy = maxY >= minY ? Math.max(minY, Math.min(maxY, fy)) : (topBound + bottomBound) / 2;
    if (box && !box.coversBank) fx = Math.min(fx, box.left - 14 - halfW);
    return {
      fx: fx,
      fy: fy,
      fit: fit,
      mouthX: fx + metrics.mouthX * fit,
      mouthY: fy + metrics.mouthY * fit
    };
  }

  function layoutGear(root, location, phase, gear, fish) {
    const scene = root.querySelector(".scene");
    const svg = root.querySelector(".gear-svg");
    const angler = root.querySelector(".angler-img");
    if (!scene || !svg || !angler) return;
    const w = scene.clientWidth || 800;
    const h = scene.clientHeight || 480;
    const pose = poseOf(phase);
    const spec = poseSpec(pose, gear);
    const seat = (phase === "fight" && location.fightSeat) ? location.fightSeat : location.seat;
    let ah = h * (seat.height / 100);
    let feetY = h * (seat.y / 100);
    const aw = ah * spec.aspect;
    angler.style.height = ah + "px";
    angler.style.width = aw + "px";
    const left = w * (seat.x / 100) - aw * spec.feet[0];
    const top = feetY - ah * spec.feet[1];
    angler.style.left = left + "px";
    angler.style.top = top + "px";
    angler.style.bottom = "auto";

    const sr = scene.getBoundingClientRect();
    const ar = angler.getBoundingClientRect();
    const tip = measuredTip(angler, spec.tip);
    const tx = (ar.left - sr.left) + ar.width * tip[0];
    const ty = (ar.top - sr.top) + ar.height * tip[1];
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);

    const showFloat = phase === "cast" || phase === "waiting" || phase === "bite" || phase === "catch";
    const hooked = phase === "fight" ? fightPoint(scene, location, w, h, tx, fish) : null;
    const fx = hooked ? hooked.fx : w * (location.float.x / 100);
    const fy = hooked ? hooked.fy : h * (location.float.y / 100) + (phase === "bite" ? 14 : 0);
    const lineColor = gear.line.look === "braid" ? "#e7f6d8" : gear.line.look === "fluoro" ? "#f4fbff" : "#fffaf0";
    const lineWidth = gear.line.look === "braid" ? 1.6 : gear.line.id === "mono28" ? 2.1 : 1.7;
    const stroke = (d) =>
      '<path d="' + d + '" fill="none" stroke="#243028" stroke-width="' + (lineWidth + 1.3) + '" stroke-linecap="round" opacity="0.45"/>' +
      '<path d="' + d + '" fill="none" stroke="' + lineColor + '" stroke-width="' + lineWidth + '" stroke-linecap="round"/>';
    let line = "";
    let extra = "";
    if (phase === "idle") {
      const rigScale = Math.max(0.86, Math.min(1.16, h / 460));
      if (location.idleRig === "water") {
        const spot = location.idleFloat || location.float;
        const idleFx = w * (spot.x / 100);
        const idleFy = h * (spot.y / 100);
        const tipY = idleFy - 30 * rigScale;
        const mx = (tx + idleFx) / 2;
        const my = Math.min(ty, tipY) + Math.max(18, h * 0.04);
        line = stroke("M" + tx + " " + ty + " Q" + mx + " " + my + " " + idleFx + " " + tipY);
        extra = '<g transform="translate(' + idleFx + " " + idleFy + ") scale(" + (1.08 * rigScale).toFixed(3) + ')">' +
          floatMarkup(gear, "idle") + idleHookMarkup(gear) + "</g>";
      } else {
        const hx = tx;
        const hookDrop = 66 * rigScale;
        let hy = ty + 12;
        if (hy + hookDrop > h - 8) hy = Math.max(ty + 10, h - 8 - hookDrop);
        if (hy < ty + 10) hy = ty + 10;
        line = stroke("M" + tx + " " + ty + " L" + hx + " " + hy);
        extra = '<g transform="translate(' + hx + " " + hy + ") scale(" + rigScale.toFixed(3) + ')">' + hangingRig(gear) + "</g>";
      }
    } else if (phase === "cast") {
      const mx = (tx + fx) / 2;
      const my = Math.min(ty, fy) - 48;
      line = stroke("M" + tx + " " + ty + " Q" + mx + " " + my + " " + fx + " " + (fy - 28));
    } else if (showFloat) {
      const endY = fy - 28;
      line = stroke("M" + tx + " " + ty + " Q" + ((tx + fx) / 2) + " " + (Math.min(ty, endY) + 22) + " " + fx + " " + endY);
    } else if (phase === "fight") {
      const mx = hooked.mouthX;
      const my = hooked.mouthY;
      line = stroke("M" + tx + " " + ty + " Q" + ((tx + mx) / 2) + " " + (Math.min(ty, my) + 10) + " " + mx + " " + my);
      extra = '<g transform="translate(' + fx + " " + fy + ") scale(" + (hooked.fit || 1).toFixed(3) + ')">' + fightFishMarkup(fish) + "</g>";
    }
    const float = showFloat
      ? '<g transform="translate(' + fx + " " + fy + ') scale(1.18)">' + floatMarkup(gear, phase) + "</g>"
      : "";
    svg.innerHTML = line + extra + float;
  }

  function sceneHtml(location, phase, gear) {
    const pose = poseOf(phase);
    const bg = A.bg[location.id];
    const angler = anglerSrc(pose, gear);
    return `<div class="scene loc-${location.id} phase-${phase}" style="--water-top:${location.waterTop}%">
      <img class="scene-bg" src="${bg}" alt="">
      <div class="light-fx" aria-hidden="true"></div>
      <div class="water-fx" aria-hidden="true"></div>
      <img class="angler-img ${pose}" src="${angler}" alt="Рыбак">
      ${gearOverlay()}
      ${tackleStrip(gear)}
    </div>`;
  }

  window.ZavodScene = { sceneHtml, layoutGear, fishSvg, itemArt };
})();
