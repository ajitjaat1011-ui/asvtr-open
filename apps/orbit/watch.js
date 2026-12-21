// Recovered from the studio's compiled simulator. Short local names remain.
import React from 'react'
import * as jsxRuntime from 'react/jsx-runtime'
import {twMerge} from 'tailwind-merge'
import {clsx} from 'clsx'
function classes(...values){ return twMerge(clsx(values)) }
function useReducedMotion() {
  const [r, o] = React.useState(!1);
  return React.useEffect(() => {
    const d = window.matchMedia("(prefers-reduced-motion: reduce)"),
      c = () => o(d.matches);
    return c(), d.addEventListener("change", c), () => d.removeEventListener("change", c);
  }, []), r;
}
function useOnScreen(r) {
  const o = React.useRef(null),
    [d, c] = React.useState(!1),
    f = r?.once ?? !0;
  return React.useEffect(() => {
    const x = o.current;
    if (!x) return;
    if (typeof IntersectionObserver > "u") {
      c(!0);
      return;
    }
    const g = new IntersectionObserver(([z]) => {
      z.isIntersecting ? (c(!0), f && g.unobserve(z.target)) : f || c(!1);
    }, {
      threshold: r?.threshold ?? .16,
      rootMargin: r?.rootMargin ?? "0px 0px -8% 0px"
    });
    return g.observe(x), () => g.disconnect();
  }, [f, r?.threshold, r?.rootMargin]), {
    ref: o,
    inView: d
  };
}
const watchApps = {
  activity: {
    name: "Activity",
    short: "Rings",
    color: "#ff5f3d",
    paths: ["M12 3.8a8.2 8.2 0 1 1-5.8 2.4", "M12 8.6a3.4 3.4 0 1 1-2.4 1"]
  },
  heart: {
    name: "Heart",
    short: "Vitals",
    color: "#ff3d6e",
    paths: ["M12 20s-7.6-4.7-7.6-9.5A4.1 4.1 0 0 1 12 8.1a4.1 4.1 0 0 1 7.6 2.4C19.6 15.3 12 20 12 20Z"]
  },
  workout: {
    name: "Workout",
    short: "Run",
    color: "#ffd166",
    paths: ["M12 21a7.6 7.6 0 1 0 0-15.2A7.6 7.6 0 0 0 12 21Z", "M12 9.6v4l2.6 1.5", "M9.4 2.8h5.2", "M12 2.8v3"]
  },
  music: {
    name: "Music",
    short: "Now playing",
    color: "#5b7dff",
    paths: ["M9.2 17.6V6.8l9-2v10.8", "M9.2 17.6a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 0 1 4.8 0Z", "M18.2 15.6a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 0 1 4.8 0Z"]
  },
  timer: {
    name: "Timer",
    short: "Countdown",
    color: "#ff8a4c",
    paths: ["M7 3.6h10M7 20.4h10", "M8.6 3.6v3.1c0 2 3.4 3.5 3.4 5.3 0-1.8 3.4-3.3 3.4-5.3V3.6", "M8.6 20.4v-3.1c0-2 3.4-3.5 3.4-5.3 0 1.8 3.4 3.3 3.4 5.3v3.1"]
  },
  weather: {
    name: "Weather",
    short: "Forecast",
    color: "#93adff",
    paths: ["M7.6 18.4h8.8a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1.2 3 3 0 0 0 .5 5.8Z", "M16.8 7.4a3.4 3.4 0 1 0-4.9-2.6"]
  },
  messages: {
    name: "Messages",
    short: "Inbox",
    color: "#2fe3c2",
    paths: ["M4 6.6A2.6 2.6 0 0 1 6.6 4h10.8A2.6 2.6 0 0 1 20 6.6v6.8a2.6 2.6 0 0 1-2.6 2.6H10L5.6 19.4V16A2.6 2.6 0 0 1 4 13.4V6.6Z"]
  },
  maps: {
    name: "Maps",
    short: "Navigate",
    color: "#6ff2d8",
    paths: ["M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z", "M12 12.6a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z"]
  },
  wallet: {
    name: "Wallet",
    short: "Pay",
    color: "#e9eef4",
    paths: ["M4 8.4A2.5 2.5 0 0 1 6.5 6h11A2.5 2.5 0 0 1 20 8.4v7.2a2.5 2.5 0 0 1-2.5 2.4h-11A2.5 2.5 0 0 1 4 15.6V8.4Z", "M4 10.6h16", "M15.4 14.4h2"]
  },
  settings: {
    name: "Settings",
    short: "System",
    color: "#a9b6c6",
    paths: ["M12 15.1a3.1 3.1 0 1 0 0-6.2 3.1 3.1 0 0 0 0 6.2Z", "M18.6 8.4 17 5.9l-2.4.6-2-1.2-.7-2.3h-2l-.7 2.3-2 1.2-2.4-.6-1.6 2.5 1.6 1.9v2.4l-1.6 1.9 1.6 2.5 2.4-.6 2 1.2.7 2.3h2l.7-2.3 2-1.2 2.4.6 1.6-2.5-1.6-1.9v-2.4l1.6-1.9Z"]
  }
};
const fh = ["activity", "heart", "workout", "music", "messages", "weather", "maps", "timer", "wallet", "settings"];
const As = ["#ff5f3d", "#2fe3c2", "#5b7dff", "#ff3d6e", "#ffd166"];
const ar = [{
  title: "Low Orbit",
  artist: "Kepler Field",
  dur: 214,
  a: "#5b7dff",
  b: "#2fe3c2"
}, {
  title: "Nightshift",
  artist: "Mara Vale",
  dur: 187,
  a: "#ff5f3d",
  b: "#ff3d6e"
}, {
  title: "Glass Harbour",
  artist: "Tonal Drift",
  dur: 246,
  a: "#ffb183",
  b: "#5b7dff"
}];
const Ms = [{
  id: "maya",
  who: "Maya Ortiz",
  init: "MO",
  color: "#ff8a4c",
  ago: "now",
  history: [{
    me: !1,
    text: "Build 214 is on the wrist"
  }, {
    me: !1,
    text: "Crown scroll feels right now"
  }]
}, {
  id: "kenji",
  who: "Kenji Tanaka",
  init: "KT",
  color: "#2fe3c2",
  ago: "6m",
  history: [{
    me: !1,
    text: "Dim state looks great on the 44 mm"
  }]
}, {
  id: "guild",
  who: "Design Guild",
  init: "DG",
  color: "#5b7dff",
  ago: "24m",
  history: [{
    me: !1,
    text: "3 new comments on Atlas"
  }]
}, {
  id: "priya",
  who: "Priya Raman",
  init: "PR",
  color: "#ff3d6e",
  ago: "1h",
  history: [{
    me: !1,
    text: "Shipping the Tizen build today"
  }]
}];
const p1 = [{
  h: "Now",
  t: 17,
  sky: "sun"
}, {
  h: "14",
  t: 18,
  sky: "sun"
}, {
  h: "15",
  t: 18,
  sky: "cloud"
}, {
  h: "16",
  t: 17,
  sky: "cloud"
}, {
  h: "17",
  t: 15,
  sky: "rain"
}, {
  h: "18",
  t: 14,
  sky: "rain"
}, {
  h: "19",
  t: 13,
  sky: "cloud"
}];
const jn = r => String(Math.floor(r)).padStart(2, "0");
const Ko = r => `${jn(r / 60)}:${jn(r % 60)}`;
const mh = r => `${Math.floor(r / 3600)}:${jn(r % 3600 / 60)}:${jn(r % 60)}`;
const cr = r => `${r.getHours() % 12 || 12}:${jn(r.getMinutes())}`;
const au = r => `${r.getDate()} ${r.toLocaleDateString("en-US", {
  weekday: "short"
}).toUpperCase()}`;
const g1 = r => (r.getHours() * 3600 + r.getMinutes() * 60 + r.getSeconds()) / 86400;
function or({
  app: r,
  size: o = 15,
  stroke: d = 1.7
}) {
  return jsxRuntime.jsx("svg", {
    viewBox: "0 0 24 24",
    width: o,
    height: o,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: d,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": !0,
    children: watchApps[r].paths.map((c, f) => jsxRuntime.jsx("path", {
      d: c
    }, f))
  });
}
function Ml({
  r,
  p: o,
  color: d,
  w: c = 6,
  track: f = .1
}) {
  const x = 2 * Math.PI * r;
  return jsxRuntime.jsxs("g", {
    transform: "rotate(-90 100 100)",
    children: [jsxRuntime.jsx("circle", {
      cx: "100",
      cy: "100",
      r,
      fill: "none",
      stroke: "#fff",
      strokeOpacity: f,
      strokeWidth: c
    }), jsxRuntime.jsx("circle", {
      cx: "100",
      cy: "100",
      r,
      fill: "none",
      stroke: d,
      strokeWidth: c,
      strokeLinecap: "round",
      strokeDasharray: x,
      strokeDashoffset: x * (1 - Math.min(1, Math.max(0, o))),
      style: {
        transition: "stroke-dashoffset 1.1s cubic-bezier(.16,1,.3,1)"
      }
    })]
  });
}
function Jt({
  children: r,
  onClick: o,
  tone: d = "dim",
  className: c,
  label: f,
  disabled: x
}) {
  return jsxRuntime.jsx("button", {
    type: "button",
    onClick: o,
    disabled: x,
    "aria-label": f,
    className: classes("inline-flex items-center justify-center gap-[3px] rounded-full px-[9px] py-[5px] text-[8px] font-semibold transition-all duration-200 active:scale-[0.94]", d === "solid" && "bg-white text-[#06090e]", d === "dim" && "bg-white/12 text-white", d === "ghost" && "border border-white/20 text-white/80", c),
    children: r
  });
}
function b1({
  on: r,
  color: o
}) {
  return jsxRuntime.jsx("span", {
    className: "relative inline-flex h-[12px] w-[22px] shrink-0 items-center rounded-full transition-colors duration-300",
    style: {
      background: r ? o : "rgba(255,255,255,.16)"
    },
    "aria-hidden": !0,
    children: jsxRuntime.jsx("span", {
      className: "absolute h-[9px] w-[9px] rounded-full bg-white transition-all duration-300",
      style: {
        left: r ? 11 : 2
      }
    })
  });
}
const dt = r => jsxRuntime.jsx("svg", {
  viewBox: "0 0 24 24",
  width: r.size ?? 12,
  height: r.size ?? 12,
  className: r.className,
  fill: r.fill ? "currentColor" : "none",
  stroke: r.fill ? "none" : "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": !0,
  children: r.children
});
const ur = r => jsxRuntime.jsx(dt, {
  ...r,
  fill: !0,
  children: jsxRuntime.jsx("path", {
    d: "M8 5.2 19 12 8 18.8z"
  })
});
const dr = r => jsxRuntime.jsxs(dt, {
  ...r,
  fill: !0,
  children: [jsxRuntime.jsx("rect", {
    x: "6.5",
    y: "5",
    width: "4",
    height: "14",
    rx: "1.4"
  }), jsxRuntime.jsx("rect", {
    x: "13.5",
    y: "5",
    width: "4",
    height: "14",
    rx: "1.4"
  })]
});
const v1 = r => jsxRuntime.jsx(dt, {
  ...r,
  fill: !0,
  children: jsxRuntime.jsx("rect", {
    x: "6",
    y: "6",
    width: "12",
    height: "12",
    rx: "2"
  })
});
const y1 = r => jsxRuntime.jsx(dt, {
  ...r,
  fill: !0,
  children: jsxRuntime.jsx("path", {
    d: "M18 5.5v13L9.5 12 18 5.5ZM7.5 5.5h2.2v13H7.5z"
  })
});
const j1 = r => jsxRuntime.jsx(dt, {
  ...r,
  fill: !0,
  children: jsxRuntime.jsx("path", {
    d: "M6 5.5 14.5 12 6 18.5v-13ZM14.3 5.5h2.2v13h-2.2z"
  })
});
const xh = r => jsxRuntime.jsx(dt, {
  ...r,
  fill: !0,
  children: jsxRuntime.jsx("path", {
    d: "M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5Z"
  })
});
const w1 = r => jsxRuntime.jsx(dt, {
  ...r,
  children: jsxRuntime.jsx("path", {
    d: "M20.5 13.2A8.5 8.5 0 1 1 10.8 3.5a6.8 6.8 0 0 0 9.7 9.7Z"
  })
});
const N1 = r => jsxRuntime.jsxs(dt, {
  ...r,
  children: [jsxRuntime.jsx("path", {
    d: "M4.5 5.6c2.4-.9 5-1.4 7.5-1.4s5.1.5 7.5 1.4v5.8c0 4.9-3.4 8.6-7.5 8.6S4.5 16.3 4.5 11.4V5.6Z"
  }), jsxRuntime.jsx("path", {
    d: "M8.4 10.2h2.2M13.4 10.2h2.2M8.6 14.4c1 1.1 2.1 1.6 3.4 1.6s2.4-.5 3.4-1.6"
  })]
});
const k1 = r => jsxRuntime.jsxs(dt, {
  ...r,
  children: [jsxRuntime.jsx("path", {
    d: "M8.5 3h7v3.2L14 9.4V21h-4V9.4L8.5 6.2V3Z"
  }), jsxRuntime.jsx("path", {
    d: "M12 12v3"
  })]
});
const S1 = r => jsxRuntime.jsxs(dt, {
  ...r,
  children: [jsxRuntime.jsx("path", {
    d: "M12 3v8"
  }), jsxRuntime.jsx("path", {
    d: "M6.3 6.6a8 8 0 1 0 11.4 0"
  })]
});
const hh = r => jsxRuntime.jsx(dt, {
  ...r,
  children: jsxRuntime.jsx("path", {
    d: "m5 12.5 4.5 4.5L19 7.5"
  })
});
const A1 = r => jsxRuntime.jsx(dt, {
  ...r,
  children: jsxRuntime.jsx("path", {
    d: "M7 10.5v9M7 10.5 11.5 4a2 2 0 0 1 2 2.4L12.8 10h5.5a2 2 0 0 1 2 2.4l-1.4 6a2 2 0 0 1-2 1.6H7"
  })
});
const M1 = r => jsxRuntime.jsx(dt, {
  ...r,
  children: jsxRuntime.jsx("path", {
    d: "M8 19v-7a3 3 0 0 1 3-3h6M14 5.5 17.5 9 14 12.5"
  })
});
function z1({
  sky: r,
  size: o = 9
}) {
  return r === "sun" ? jsxRuntime.jsxs(dt, {
    size: o,
    className: "text-[#ffd166]",
    children: [jsxRuntime.jsx("circle", {
      cx: "12",
      cy: "12",
      r: "4"
    }), jsxRuntime.jsx("path", {
      d: "M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M5.6 18.4l1.6-1.6M16.8 7.2l1.6-1.6"
    })]
  }) : r === "cloud" ? jsxRuntime.jsx(dt, {
    size: o,
    className: "text-[#c9d4e2]",
    children: jsxRuntime.jsx("path", {
      d: "M7.6 18.4h8.8a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1.2 3 3 0 0 0 .5 5.8Z"
    })
  }) : jsxRuntime.jsxs(dt, {
    size: o,
    className: "text-[#93adff]",
    children: [jsxRuntime.jsx("path", {
      d: "M7.6 15.4h8.8a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1.2 3 3 0 0 0 .5 5.8Z"
    }), jsxRuntime.jsx("path", {
      d: "M9 18.5v2M12.5 18.5v2M16 18.5v2"
    })]
  });
}
function T1({
  now: r,
  accent: o,
  data: d,
  interactive: c,
  onOpen: f,
  onGrid: x,
  faceId: g = "atlas"
}) {
  const z = Sx[g] ?? Sx.atlas;
  return jsxRuntime.jsx(z, {
    now: r,
    accent: o,
    data: d,
    interactive: c,
    onOpen: f,
    onGrid: x
  });
}
const Sx = {
  atlas: ActivityFace,
  orbit: AnalogFace,
  chrono: O1,
  flux: D1,
  utility: _1
};
function ActivityFace({
  now: r,
  accent: o,
  data: d,
  interactive: c,
  onOpen: f,
  onGrid: x
}) {
  const g = React.useId(),
    z = r.getHours() % 12,
    p = r.getMinutes(),
    h = r.getSeconds(),
    A = (z + p / 60) * 30,
    S = (p + h / 60) * 6,
    _ = h * 6,
    j = [{
      id: "activity",
      x: 52,
      y: 52,
      value: Math.round(d.rings.move * 620)
    }, {
      id: "heart",
      x: 148,
      y: 52,
      value: d.bpm
    }, {
      id: "weather",
      x: 52,
      y: 148,
      value: "17"
    }, {
      id: "music",
      x: 148,
      y: 148,
      value: d.music.playing ? jsxRuntime.jsx(ur, {
        size: 7
      }) : jsxRuntime.jsx(dr, {
        size: 7
      })
    }];
  return jsxRuntime.jsxs("div", {
    className: "absolute inset-0",
    children: [jsxRuntime.jsxs("svg", {
      viewBox: "0 0 200 200",
      className: "absolute inset-0 h-full w-full",
      "aria-hidden": !0,
      children: [jsxRuntime.jsx("defs", {
        children: jsxRuntime.jsxs("radialGradient", {
          id: g,
          cx: "50%",
          cy: "38%",
          r: "65%",
          children: [jsxRuntime.jsx("stop", {
            offset: "0%",
            stopColor: o,
            stopOpacity: "0.32"
          }), jsxRuntime.jsx("stop", {
            offset: "55%",
            stopColor: o,
            stopOpacity: "0.08"
          }), jsxRuntime.jsx("stop", {
            offset: "100%",
            stopColor: o,
            stopOpacity: "0"
          })]
        })
      }), jsxRuntime.jsx("circle", {
        cx: "100",
        cy: "100",
        r: "100",
        fill: `url(#${g})`
      }), Array.from({
        length: 60
      }).map((O, Q) => jsxRuntime.jsx("line", {
        x1: "100",
        y1: Q % 5 ? 82 : 76,
        x2: "100",
        y2: Q % 5 ? 86 : 90,
        stroke: Q % 5 ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.65)",
        strokeWidth: Q % 5 ? .5 : 1.2,
        strokeLinecap: "round",
        transform: `rotate(${Q * 6} 100 100)`
      }, Q)), jsxRuntime.jsx("circle", {
        cx: "100",
        cy: "100",
        r: "92",
        fill: "none",
        stroke: "rgba(255,95,61,.12)",
        strokeWidth: "3.5"
      }), jsxRuntime.jsx("circle", {
        cx: "100",
        cy: "100",
        r: "92",
        fill: "none",
        stroke: "#ff5f3d",
        strokeWidth: "3.5",
        strokeLinecap: "round",
        strokeDasharray: 2 * Math.PI * 92,
        strokeDashoffset: 2 * Math.PI * 92 * (1 - d.rings.move),
        transform: "rotate(-90 100 100)"
      }), jsxRuntime.jsx("g", {
        transform: `rotate(${A} 100 100)`,
        children: jsxRuntime.jsx("rect", {
          x: "98",
          y: "54",
          width: "4",
          height: "48",
          rx: "2",
          fill: "#fff"
        })
      }), jsxRuntime.jsx("g", {
        transform: `rotate(${S} 100 100)`,
        children: jsxRuntime.jsx("rect", {
          x: "99.1",
          y: "34",
          width: "2.2",
          height: "70",
          rx: "1.1",
          fill: "#fff"
        })
      }), jsxRuntime.jsx("g", {
        transform: `rotate(${_} 100 100)`,
        children: jsxRuntime.jsx("rect", {
          x: "99.4",
          y: "28",
          width: "1.2",
          height: "78",
          fill: o
        })
      }), jsxRuntime.jsx("circle", {
        cx: "100",
        cy: "100",
        r: "5",
        fill: o
      }), jsxRuntime.jsx("circle", {
        cx: "100",
        cy: "100",
        r: "2",
        fill: "#fff"
      })]
    }), j.map(O => jsxRuntime.jsxs("button", {
      type: "button",
      disabled: !c,
      onClick: () => f(O.id),
      "aria-label": `Open ${watchApps[O.id].name}`,
      className: "absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/10 bg-white/[0.06] backdrop-blur-[1px] transition hover:border-white/30 hover:bg-white/[0.14] active:scale-95",
      style: {
        left: O.x,
        top: O.y,
        width: 40,
        height: 40,
        color: watchApps[O.id].color
      },
      children: [jsxRuntime.jsx(or, {
        app: O.id,
        size: 15
      }), jsxRuntime.jsx("span", {
        className: "mt-[1px] font-mono text-[7px] tracking-[0.08em] text-white/70 tabular-nums",
        children: O.value
      })]
    }, O.id)), jsxRuntime.jsxs("div", {
      className: "absolute inset-x-0 top-[88px] flex flex-col items-center pointer-events-none leading-none",
      children: [jsxRuntime.jsx("div", {
        className: "font-display text-[18px] font-extrabold tracking-[-0.04em] text-white tabular-nums",
        children: r.getDate()
      }), jsxRuntime.jsx("div", {
        className: "mt-[2px] font-mono text-[8px] tracking-[0.26em] text-white/75",
        children: r.toLocaleDateString("en-US", {
          weekday: "short"
        }).toUpperCase()
      })]
    }), jsxRuntime.jsx("button", {
      type: "button",
      disabled: !c,
      onClick: x,
      className: "absolute inset-x-[58px] bottom-[14px] rounded-full py-[4px] font-mono text-[6.5px] tracking-[0.2em] text-white/45 hover:text-white/80",
      children: "APPS"
    })]
  });
}
function AnalogFace({
  now: r,
  accent: o,
  data: d,
  interactive: c,
  onGrid: f
}) {
  return jsxRuntime.jsxs("div", {
    className: "absolute inset-0 flex flex-col items-center justify-center",
    children: [jsxRuntime.jsx("div", {
      className: "font-mono text-[9px] tracking-[0.28em] text-white/50",
      children: au(r).toUpperCase()
    }), jsxRuntime.jsx("div", {
      className: "font-display text-[50px] font-extrabold leading-[0.9] tracking-[-0.06em] tabular-nums text-white",
      children: cr(r)
    }), jsxRuntime.jsx("div", {
      className: "mt-1 font-mono text-[9px] tracking-[0.2em]",
      style: {
        color: o
      },
      children: d.wo.running ? `WORKOUT ${mh(d.wo.sec)}` : `${Math.round(d.battery)}%  ${Math.round(d.rings.move * 620)} CAL`
    }), jsxRuntime.jsx("div", {
      className: "mt-5 flex gap-2",
      children: [d.rings.move, d.rings.ex, d.rings.st].map((x, g) => jsxRuntime.jsx("div", {
        className: "relative w-9 h-9 rounded-full",
        style: {
          background: `conic-gradient(${[o, "#34d399", "#60a5fa"][g]} ${x * 360}deg, rgba(255,255,255,0.08) 0)`
        },
        children: jsxRuntime.jsx("div", {
          className: "absolute inset-[3px] rounded-full bg-[#0b0f15]"
        })
      }, g))
    }), jsxRuntime.jsx("button", {
      type: "button",
      disabled: !c,
      onClick: f,
      className: "absolute inset-x-[58px] bottom-[16px] rounded-full py-[4px] font-mono text-[6.5px] tracking-[0.18em] text-white/35 hover:text-white/80",
      children: "APPS"
    })]
  });
}
function O1({
  now: r,
  accent: o,
  interactive: d,
  onGrid: c
}) {
  const f = r.getHours(),
    x = r.getMinutes(),
    g = r.getSeconds();
  return jsxRuntime.jsxs("div", {
    className: "absolute inset-0",
    children: [jsxRuntime.jsxs("svg", {
      viewBox: "0 0 200 200",
      className: "absolute inset-0 h-full w-full",
      children: [jsxRuntime.jsx("circle", {
        cx: "100",
        cy: "100",
        r: "94",
        fill: "none",
        stroke: "rgba(255,255,255,0.08)",
        strokeWidth: "1"
      }), Array.from({
        length: 12
      }).map((z, p) => jsxRuntime.jsx("text", {
        x: "100",
        y: "24",
        textAnchor: "middle",
        fill: "rgba(255,255,255,0.75)",
        fontSize: "9",
        fontFamily: "ui-monospace,monospace",
        fontWeight: "700",
        transform: `rotate(${p * 30} 100 100)`,
        children: p === 0 ? 12 : p
      }, p)), jsxRuntime.jsx("g", {
        transform: `rotate(${f % 12 * 30 + x * .5} 100 100)`,
        children: jsxRuntime.jsx("rect", {
          x: "98",
          y: "55",
          width: "4",
          height: "47",
          rx: "2",
          fill: "#fff"
        })
      }), jsxRuntime.jsx("g", {
        transform: `rotate(${x * 6} 100 100)`,
        children: jsxRuntime.jsx("rect", {
          x: "99",
          y: "30",
          width: "2",
          height: "74",
          rx: "1",
          fill: "#fff"
        })
      }), jsxRuntime.jsxs("g", {
        transform: `rotate(${g / 60 * 360} 100 100)`,
        children: [jsxRuntime.jsx("rect", {
          x: "99.4",
          y: "20",
          width: "1.2",
          height: "86",
          fill: o
        }), jsxRuntime.jsx("circle", {
          cx: "100",
          cy: "100",
          r: "4",
          fill: o
        })]
      }), jsxRuntime.jsx("circle", {
        cx: "100",
        cy: "100",
        r: "2",
        fill: "#fff"
      }), jsxRuntime.jsx("circle", {
        cx: "140",
        cy: "125",
        r: "18",
        fill: "rgba(255,255,255,0.04)",
        stroke: "rgba(255,255,255,0.2)"
      }), jsxRuntime.jsx("g", {
        transform: `rotate(${g / 60 * 360} 140 125)`,
        children: jsxRuntime.jsx("line", {
          x1: "140",
          y1: "125",
          x2: "140",
          y2: "111",
          stroke: o,
          strokeWidth: "1.2"
        })
      })]
    }), jsxRuntime.jsx("button", {
      type: "button",
      disabled: !d,
      onClick: c,
      className: "absolute inset-x-[58px] bottom-[6px] rounded-full py-[3px] font-mono text-[6px] tracking-[0.18em] text-white/30 hover:text-white/70",
      children: "APPS"
    })]
  });
}
function D1({
  now: r,
  accent: o,
  interactive: d,
  onGrid: c
}) {
  return jsxRuntime.jsxs("div", {
    className: "absolute inset-0 overflow-hidden",
    children: [jsxRuntime.jsx("div", {
      className: "absolute inset-0",
      style: {
        background: `conic-gradient(from ${r.getSeconds() * 6}deg at 50% 50%, ${o}aa, transparent 40%, ${o}22 70%, transparent)`
      }
    }), jsxRuntime.jsx("div", {
      className: "absolute inset-0",
      style: {
        background: "radial-gradient(circle at 50% 50%, transparent 30%, #000 85%)"
      }
    }), jsxRuntime.jsxs("div", {
      className: "absolute inset-0 flex flex-col items-center justify-center",
      children: [jsxRuntime.jsx("div", {
        className: "font-mono text-[9px] tracking-[0.3em] text-white/60",
        children: au(r).toUpperCase()
      }), jsxRuntime.jsxs("div", {
        className: "font-display text-[56px] font-black leading-none tabular-nums text-white drop-shadow-[0_0_18px_rgba(255,255,255,0.2)]",
        children: [String(r.getHours()).padStart(2, "0"), jsxRuntime.jsx("span", {
          className: "animate-pulse",
          children: ":"
        }), String(r.getMinutes()).padStart(2, "0")]
      }), jsxRuntime.jsxs("div", {
        className: "font-mono text-[11px] tabular-nums mt-1",
        style: {
          color: o
        },
        children: [String(r.getSeconds()).padStart(2, "0"), "s"]
      })]
    }), jsxRuntime.jsx("button", {
      type: "button",
      disabled: !d,
      onClick: c,
      className: "absolute inset-x-[58px] bottom-[16px] rounded-full py-[4px] font-mono text-[6.5px] tracking-[0.18em] text-white/35 hover:text-white/80",
      children: "APPS"
    })]
  });
}
function _1({
  now: r,
  accent: o,
  data: d,
  interactive: c,
  onGrid: f
}) {
  return jsxRuntime.jsxs("div", {
    className: "absolute inset-0",
    children: [jsxRuntime.jsx("svg", {
      viewBox: "0 0 200 200",
      className: "absolute inset-0 h-full w-full",
      children: [["move", d.rings.move, o], ["ex", d.rings.ex, "#34d399"], ["st", d.rings.st, "#60a5fa"]].map(([, x, g], z) => jsxRuntime.jsxs("g", {
        children: [jsxRuntime.jsx("circle", {
          cx: "100",
          cy: "142",
          r: 18 - z * 6,
          fill: "none",
          stroke: "rgba(255,255,255,0.08)",
          strokeWidth: "3"
        }), jsxRuntime.jsx("circle", {
          cx: "100",
          cy: "142",
          r: 18 - z * 6,
          fill: "none",
          stroke: g,
          strokeWidth: "3",
          strokeLinecap: "round",
          strokeDasharray: 2 * Math.PI * (18 - z * 6),
          strokeDashoffset: 2 * Math.PI * (18 - z * 6) * (1 - x),
          transform: "rotate(-90 100 142)"
        })]
      }, z))
    }), jsxRuntime.jsxs("div", {
      className: "absolute top-6 inset-x-0 text-center",
      children: [jsxRuntime.jsx("div", {
        className: "font-mono text-[8px] tracking-[0.28em] text-white/50",
        children: au(r).toUpperCase()
      }), jsxRuntime.jsx("div", {
        className: "font-display text-[42px] font-bold leading-none tabular-nums text-white mt-1",
        children: cr(r)
      }), jsxRuntime.jsxs("div", {
        className: "font-mono text-[9px] tracking-widest mt-1",
        style: {
          color: o
        },
        children: [Math.round(d.rings.move * 620), "/620 CAL"]
      })]
    }), jsxRuntime.jsxs("div", {
      className: "absolute top-[130px] left-8 text-[9px] font-mono text-white/60",
      children: [Math.round(d.rings.ex * 30), " MIN"]
    }), jsxRuntime.jsxs("div", {
      className: "absolute top-[130px] right-8 text-[9px] font-mono text-white/60",
      children: [Math.round(d.rings.st * 12), " HRS"]
    }), jsxRuntime.jsxs("div", {
      className: "absolute bottom-8 inset-x-0 flex justify-center gap-4 text-[9px] font-mono text-white/70",
      children: [jsxRuntime.jsxs("span", {
        children: [d.bpm, " BPM"]
      }), jsxRuntime.jsxs("span", {
        children: [Math.round(d.battery), "%"]
      })]
    }), jsxRuntime.jsx("button", {
      type: "button",
      disabled: !c,
      onClick: f,
      className: "absolute inset-x-[58px] bottom-[8px] rounded-full py-[3px] font-mono text-[6px] tracking-[0.18em] text-white/30 hover:text-white/70",
      children: "APPS"
    })]
  });
}
const initialData = {
  tick: 0,
  battery: 78,
  bright: .9,
  sw: {
    aod: !0,
    haptics: !0,
    theatre: !1,
    dnd: !1,
    air: !1
  },
  rings: {
    move: 520 / 620,
    ex: .42,
    st: .75
  },
  bpm: 72,
  wo: {
    running: !0,
    sec: 1484,
    km: 4.38
  },
  music: {
    playing: !0,
    t: 115,
    track: 0,
    vol: .62
  },
  tmr: {
    running: !1,
    left: 180,
    total: 180
  },
  pay: "idle",
  cleared: [],
  chats: {}
};
function U1(r) {
  const o = r.tick + 1;
  return {
    ...r,
    tick: o,
    music: r.music.playing ? {
      ...r.music,
      t: (r.music.t + 1) % ar[r.music.track].dur
    } : r.music,
    wo: r.wo.running ? {
      ...r.wo,
      sec: r.wo.sec + 1,
      km: Math.round((r.wo.km + .0031) * 1e3) / 1e3
    } : r.wo,
    tmr: r.tmr.running ? {
      ...r.tmr,
      left: Math.max(0, r.tmr.left - 1),
      running: r.tmr.left - 1 > 0
    } : r.tmr,
    bpm: Math.round(73 + Math.sin(o / 2.6) * 7 + Math.sin(o / .9) * 1.2),
    battery: o % 45 === 0 ? Math.max(12, r.battery - 1) : r.battery,
    rings: {
      move: Math.min(.98, r.rings.move + .0022),
      ex: Math.min(.94, r.rings.ex + .0015),
      st: r.rings.st > .97 ? .36 : r.rings.st + .0026
    }
  };
}
function ll({
  scrollRef: r,
  onScroll: o,
  top: d = 28,
  bottom: c = 10,
  className: f,
  children: x
}) {
  return jsxRuntime.jsx("div", {
    ref: r,
    onScroll: o,
    className: classes("no-scrollbar absolute inset-x-0 overflow-y-auto px-[26px]", f),
    style: {
      top: d,
      bottom: c
    },
    children: x
  });
}
const Ns = ({
  className: r,
  children: o
}) => jsxRuntime.jsx("div", {
  className: classes("rounded-[10px] bg-white/[0.05] px-[9px] py-[6px]", r),
  children: o
});
const vn = ({
  k: r,
  v: o
}) => jsxRuntime.jsxs("div", {
  className: "rounded-[9px] bg-white/[0.06] py-[6px] text-center",
  children: [jsxRuntime.jsx("div", {
    className: "font-mono text-[6px] tracking-[0.14em] text-white/40",
    children: r
  }), jsxRuntime.jsx("div", {
    className: "font-display text-[12px] font-bold leading-tight text-white tabular-nums",
    children: o
  })]
});
function H1({
  data: r,
  accent: o,
  text: d
}) {
  return jsxRuntime.jsxs("div", {
    className: "pointer-events-none absolute inset-x-0 top-[6px] z-30 flex items-center justify-center gap-[4px]",
    children: [r.sw.air ? jsxRuntime.jsx(xh, {
      size: 7,
      className: "text-white/70"
    }) : jsxRuntime.jsx("span", {
      className: "h-[3px] w-[3px] rounded-full",
      style: {
        background: o
      }
    }), jsxRuntime.jsx("span", {
      className: "font-mono text-[6.5px] tracking-[0.14em] text-white/55",
      children: d
    }), jsxRuntime.jsx("span", {
      className: "ml-[2px] inline-flex h-[6px] w-[11px] items-center rounded-[2px] border border-white/35 p-[1px]",
      children: jsxRuntime.jsx("span", {
        className: "block h-full rounded-[1px]",
        style: {
          width: `${r.battery}%`,
          background: r.battery < 20 ? "#ff3d6e" : "rgba(255,255,255,.72)"
        }
      })
    })]
  });
}
function L1({
  app: r
}) {
  return jsxRuntime.jsx("div", {
    className: "absolute inset-x-0 top-[17px] z-20 text-center",
    children: jsxRuntime.jsx("span", {
      className: "font-mono text-[6.5px] tracking-[0.2em]",
      style: {
        color: watchApps[r].color
      },
      children: watchApps[r].name.toUpperCase()
    })
  });
}
function B1({
  now: r,
  accent: o,
  data: d
}) {
  return d.sw.aod ? jsxRuntime.jsxs("div", {
    className: "absolute inset-0",
    "aria-hidden": !0,
    children: [jsxRuntime.jsxs("svg", {
      viewBox: "0 0 200 200",
      className: "absolute inset-0 h-full w-full",
      children: [jsxRuntime.jsx(Ml, {
        r: 94,
        p: g1(r),
        color: o,
        w: 2,
        track: .04
      }), jsxRuntime.jsx(Ml, {
        r: 86,
        p: d.rings.move,
        color: o,
        w: 4,
        track: .05
      })]
    }), jsxRuntime.jsxs("div", {
      className: "absolute inset-x-0 top-[74px] text-center",
      children: [jsxRuntime.jsx("div", {
        className: "font-display text-[42px] font-extrabold leading-none tracking-[-0.05em] text-white/70 tabular-nums",
        children: cr(r)
      }), jsxRuntime.jsx("div", {
        className: "mt-[6px] font-mono text-[7px] tracking-[0.24em] text-white/25",
        children: "ALWAYS ON · 1 Hz"
      })]
    })]
  }) : jsxRuntime.jsx("div", {
    className: "absolute inset-0 bg-black",
    "aria-hidden": !0
  });
}
function q1({
  interactive: r,
  onOpen: o
}) {
  return jsxRuntime.jsx("div", {
    className: "absolute inset-0",
    children: fh.map((d, c) => {
      const f = c === 0 ? 0 : c <= 6 ? 1 : 2,
        x = f === 1 ? c - 1 : c - 7,
        g = f === 1 ? -90 + x * 60 : -30 + x * 120,
        z = f === 0 ? 0 : f === 1 ? 42 : 76,
        p = 100 + z * Math.cos(g * Math.PI / 180),
        h = 100 + z * Math.sin(g * Math.PI / 180),
        A = f === 0 ? 1 : f === 1 ? .88 : .74;
      return jsxRuntime.jsxs("button", {
        type: "button",
        disabled: !r,
        onClick: () => o(d),
        "aria-label": `Open ${watchApps[d].name}`,
        className: "group absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full transition-transform duration-300 hover:z-10 hover:scale-[1.18] focus-visible:scale-[1.18] active:scale-95",
        style: {
          left: p,
          top: h,
          width: 38 * A,
          height: 38 * A
        },
        children: [jsxRuntime.jsx("span", {
          className: "absolute inset-0 rounded-full border border-white/12 transition-colors duration-300 group-hover:border-white/35",
          style: {
            background: `radial-gradient(circle at 34% 24%, ${watchApps[d].color}38, ${watchApps[d].color}12 62%, rgba(255,255,255,.03))`
          }
        }), jsxRuntime.jsx("span", {
          className: "relative",
          style: {
            color: watchApps[d].color
          },
          children: jsxRuntime.jsx(or, {
            app: d,
            size: 16 * A
          })
        }), jsxRuntime.jsx("span", {
          className: "pointer-events-none absolute -bottom-[9px] whitespace-nowrap font-mono text-[6px] tracking-[0.1em] text-white/0 transition-colors duration-300 group-hover:text-white/60",
          children: watchApps[d].name
        })]
      }, d);
    })
  });
}
function G1({
  recents: r,
  interactive: o,
  onOpen: d,
  scrollRef: c,
  onScroll: f
}) {
  return jsxRuntime.jsxs("div", {
    className: "absolute inset-0 pt-[24px]",
    children: [jsxRuntime.jsx("div", {
      className: "text-center font-mono text-[6.5px] tracking-[0.22em] text-white/40",
      children: "RECENT"
    }), jsxRuntime.jsx(ll, {
      scrollRef: c,
      onScroll: f,
      top: 38,
      bottom: 14,
      className: "space-y-[6px] px-[30px]",
      children: r.map(x => jsxRuntime.jsxs("button", {
        type: "button",
        disabled: !o,
        onClick: () => d(x),
        className: "flex w-full items-center gap-[8px] rounded-[12px] border border-white/10 bg-white/[0.05] px-[9px] py-[8px] text-left transition-colors hover:bg-white/[0.12] active:scale-[0.98]",
        children: [jsxRuntime.jsx("span", {
          style: {
            color: watchApps[x].color
          },
          children: jsxRuntime.jsx(or, {
            app: x,
            size: 14
          })
        }), jsxRuntime.jsxs("span", {
          children: [jsxRuntime.jsx("span", {
            className: "block text-[9px] font-bold leading-none text-white",
            children: watchApps[x].name
          }), jsxRuntime.jsx("span", {
            className: "mt-[2px] block font-mono text-[6px] tracking-[0.1em] text-white/40",
            children: watchApps[x].short
          })]
        })]
      }, x))
    })]
  });
}
function Y1({
  data: r,
  scrollRef: o,
  onScroll: d
}) {
  const {
      rings: c
    } = r,
    f = [["MOVE", Math.round(c.move * 620), 620, "CAL", "#ff5f3d"], ["EXERCISE", Math.round(c.ex * 45), 45, "MIN", "#2fe3c2"], ["STAND", Math.round(c.st * 12), 12, "HRS", "#5b7dff"]];
  return jsxRuntime.jsxs(ll, {
    scrollRef: o,
    onScroll: d,
    className: "space-y-[8px] py-[4px]",
    children: [jsxRuntime.jsx("div", {
      className: "relative mx-auto h-[86px] w-[86px]",
      children: jsxRuntime.jsxs("svg", {
        viewBox: "0 0 200 200",
        className: "absolute inset-0 h-full w-full",
        "aria-hidden": !0,
        children: [jsxRuntime.jsx(Ml, {
          r: 88,
          p: c.move,
          color: "#ff5f3d",
          w: 20
        }), jsxRuntime.jsx(Ml, {
          r: 62,
          p: c.ex,
          color: "#2fe3c2",
          w: 20
        }), jsxRuntime.jsx(Ml, {
          r: 36,
          p: c.st,
          color: "#5b7dff",
          w: 20
        })]
      })
    }), f.map(([x, g, z, p, h]) => jsxRuntime.jsxs(Ns, {
      children: [jsxRuntime.jsxs("div", {
        className: "flex items-baseline justify-between",
        children: [jsxRuntime.jsx("span", {
          className: "font-mono text-[6px] tracking-[0.16em]",
          style: {
            color: h
          },
          children: x
        }), jsxRuntime.jsxs("span", {
          className: "font-mono text-[6px] text-white/35",
          children: ["/", z, " ", p]
        })]
      }), jsxRuntime.jsx("div", {
        className: "font-display text-[17px] font-extrabold leading-none tracking-[-0.04em] text-white tabular-nums",
        children: g
      }), jsxRuntime.jsx("div", {
        className: "mt-[4px] h-[3px] overflow-hidden rounded-full bg-white/10",
        children: jsxRuntime.jsx("div", {
          className: "h-full rounded-full transition-[width] duration-1000",
          style: {
            width: `${g / z * 100}%`,
            background: h
          }
        })
      })]
    }, x)), jsxRuntime.jsxs(Ns, {
      className: "py-[7px]",
      children: [jsxRuntime.jsx("div", {
        className: "font-mono text-[6px] tracking-[0.16em] text-white/40",
        children: "THIS WEEK"
      }), jsxRuntime.jsx("div", {
        className: "mt-[6px] flex h-[26px] items-end gap-[3px]",
        children: [.5, .8, .62, .95, .44, .72, c.move].map((x, g) => jsxRuntime.jsx("span", {
          className: "flex-1 rounded-t-[2px] transition-[height] duration-700",
          style: {
            height: `${x * 100}%`,
            background: g === 6 ? "#ff5f3d" : "rgba(255,95,61,.35)"
          }
        }, g))
      })]
    })]
  });
}
function Q1({
  data: r,
  reduced: o,
  scrollRef: d,
  onScroll: c
}) {
  const f = React.useId(),
    {
      bpm: x
    } = r;
  return jsxRuntime.jsxs(ll, {
    scrollRef: d,
    onScroll: c,
    className: "space-y-[8px] py-[4px] text-center",
    children: [jsxRuntime.jsxs("div", {
      className: "font-display text-[40px] font-extrabold leading-none tracking-[-0.05em] text-white tabular-nums",
      children: [x, jsxRuntime.jsx("span", {
        className: "ml-[3px] font-mono text-[8px] tracking-[0.12em] text-white/40",
        children: "BPM"
      })]
    }), jsxRuntime.jsxs("svg", {
      viewBox: "0 0 120 40",
      className: "h-[36px] w-full",
      "aria-hidden": !0,
      children: [jsxRuntime.jsx("defs", {
        children: jsxRuntime.jsxs("linearGradient", {
          id: f,
          x1: "0",
          y1: "0",
          x2: "1",
          y2: "0",
          children: [jsxRuntime.jsx("stop", {
            offset: "0%",
            stopColor: "#ff3d6e",
            stopOpacity: "0"
          }), jsxRuntime.jsx("stop", {
            offset: "25%",
            stopColor: "#ff3d6e"
          }), jsxRuntime.jsx("stop", {
            offset: "75%",
            stopColor: "#ffb183"
          }), jsxRuntime.jsx("stop", {
            offset: "100%",
            stopColor: "#ff3d6e",
            stopOpacity: "0"
          })]
        })
      }), jsxRuntime.jsx("g", {
        fill: "none",
        stroke: `url(#${f})`,
        strokeWidth: "1.6",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        children: jsxRuntime.jsx("g", {
          style: {
            animation: o ? void 0 : `orbit-wave-shift ${60 / x * 4}s linear infinite`
          },
          children: [0, 1, 2, 3, 4, 5, 6, 7].map(g => jsxRuntime.jsx("path", {
            d: "M0,20 H7 C8.6,20 9.2,18 10.4,18 C11.6,18 12.1,20 13.6,20 L14.9,18.6 L16.4,28 L18,15 L19.2,20 H30",
            transform: `translate(${g * 30} 0)`
          }, g))
        })
      })]
    }), jsxRuntime.jsxs("div", {
      className: "grid grid-cols-3 gap-[5px]",
      children: [jsxRuntime.jsx(vn, {
        k: "REST",
        v: "58"
      }), jsxRuntime.jsx(vn, {
        k: "HRV",
        v: "62"
      }), jsxRuntime.jsx(vn, {
        k: "VO₂",
        v: "48"
      })]
    }), [["Easy", 38, "#ffd166"], ["Fat burn", 64, "#ff8a4c"], ["Aerobic", 82, "#ff3d6e"]].map(([g, z, p]) => jsxRuntime.jsxs("div", {
      className: "flex items-center gap-[6px] rounded-[9px] bg-white/[0.05] px-[8px] py-[5px]",
      children: [jsxRuntime.jsx("span", {
        className: "h-[5px] flex-1 overflow-hidden rounded-full bg-white/10",
        children: jsxRuntime.jsx("span", {
          className: "block h-full rounded-full",
          style: {
            width: `${z}%`,
            background: p
          }
        })
      }), jsxRuntime.jsx("span", {
        className: "font-mono text-[6px] tracking-[0.1em] text-white/45",
        children: g
      })]
    }, g))]
  });
}
function V1({
  data: r,
  patch: o,
  buzz: d,
  interactive: c
}) {
  const {
      wo: f,
      bpm: x
    } = r,
    g = f.km > .05 ? `${Math.floor(f.sec / 60 / f.km)}'${jn(f.sec / f.km % 60)}"` : `--'--"`,
    z = "#fbbf24";
  return jsxRuntime.jsxs("div", {
    className: "absolute inset-0",
    children: [jsxRuntime.jsxs("svg", {
      viewBox: "0 0 200 200",
      className: "absolute inset-0 h-full w-full",
      "aria-hidden": !0,
      children: [jsxRuntime.jsx("circle", {
        cx: "100",
        cy: "100",
        r: "92",
        fill: "none",
        stroke: "rgba(251,191,36,.10)",
        strokeWidth: "3.5"
      }), jsxRuntime.jsx(Ml, {
        r: 92,
        p: Math.min(1, f.km / 5),
        color: z,
        w: 3.5
      })]
    }), jsxRuntime.jsxs("div", {
      className: "absolute inset-x-0 top-[36px] text-center",
      children: [jsxRuntime.jsx("div", {
        className: "font-mono text-[7px] font-semibold tracking-[0.28em]",
        style: {
          color: z
        },
        children: "WORKOUT"
      }), jsxRuntime.jsx("div", {
        className: "mt-[2px] font-mono text-[6.5px] tracking-[0.2em] text-white/50",
        children: "OUTDOOR RUN · 5 KM"
      }), jsxRuntime.jsx("div", {
        className: "mt-[5px] font-display text-[40px] font-extrabold leading-none tracking-[-0.05em] text-white tabular-nums",
        children: mh(f.sec)
      })]
    }), jsxRuntime.jsxs("div", {
      className: "absolute inset-x-[22px] top-[106px] grid grid-cols-3 gap-[5px]",
      children: [jsxRuntime.jsx(vn, {
        k: "KM",
        v: f.km.toFixed(2)
      }), jsxRuntime.jsx(vn, {
        k: "PACE",
        v: g
      }), jsxRuntime.jsx(vn, {
        k: "BPM",
        v: String(x)
      })]
    }), jsxRuntime.jsxs("div", {
      className: "absolute inset-x-0 bottom-[28px] flex justify-center gap-[10px]",
      children: [jsxRuntime.jsx("button", {
        type: "button",
        disabled: !c,
        onClick: () => {
          d(), o(p => ({
            wo: {
              ...p.wo,
              running: !p.wo.running
            }
          }));
        },
        "aria-label": f.running ? "Pause workout" : "Resume workout",
        className: "grid h-[40px] w-[40px] place-items-center rounded-full text-[#1a1400] shadow-lg transition-transform active:scale-90",
        style: {
          background: z
        },
        children: f.running ? jsxRuntime.jsx(dr, {
          size: 14
        }) : jsxRuntime.jsx(ur, {
          size: 14
        })
      }), jsxRuntime.jsx("button", {
        type: "button",
        disabled: !c,
        onClick: () => {
          d(), o(() => ({
            wo: {
              running: !1,
              sec: 0,
              km: 0
            }
          }));
        },
        "aria-label": "End workout",
        className: "grid h-[40px] w-[40px] place-items-center rounded-full bg-white/12 text-white backdrop-blur-md transition-transform active:scale-90",
        children: jsxRuntime.jsx(v1, {
          size: 13
        })
      })]
    })]
  });
}
function Z1({
  data: r,
  patch: o,
  buzz: d,
  reduced: c,
  interactive: f
}) {
  const {
      music: x
    } = r,
    g = ar[x.track],
    z = g.a,
    p = h => {
      d(), o(A => ({
        music: {
          ...A.music,
          t: 0,
          track: (A.music.track + h + ar.length) % ar.length
        }
      }));
    };
  return jsxRuntime.jsxs("div", {
    className: "absolute inset-0",
    children: [jsxRuntime.jsx("div", {
      className: "absolute inset-0 opacity-50",
      style: {
        background: `radial-gradient(85% 65% at 50% 18%, ${z}44, transparent 72%)`
      }
    }), jsxRuntime.jsxs("div", {
      className: "absolute inset-x-0 top-[30px] flex flex-col items-center",
      children: [jsxRuntime.jsx("div", {
        className: classes("relative grid h-[50px] w-[50px] place-items-center rounded-[14px] shadow-[0_8px_22px_-6px_rgba(91,125,255,.55)]", x.playing && !c && "animate-bob"),
        style: {
          background: `linear-gradient(140deg, ${z}, ${g.b})`
        },
        children: jsxRuntime.jsx("span", {
          className: "font-mono text-[8px] font-bold tracking-[0.22em] text-white/85",
          children: "MUSIC"
        })
      }), jsxRuntime.jsx("div", {
        className: "mt-[8px] max-w-[140px] truncate text-center font-display text-[18px] font-bold tracking-[-0.03em] text-white",
        children: g.title
      }), jsxRuntime.jsx("div", {
        className: "mt-[1px] font-mono text-[7px] tracking-[0.16em] text-white/50",
        children: g.artist
      })]
    }), jsxRuntime.jsxs("div", {
      className: "absolute inset-x-[30px] top-[122px]",
      children: [jsxRuntime.jsx("div", {
        className: "h-[4px] overflow-hidden rounded-full bg-white/12",
        children: jsxRuntime.jsx("div", {
          className: "h-full rounded-full transition-[width] duration-1000 ease-linear",
          style: {
            width: `${x.t / g.dur * 100}%`,
            background: z
          }
        })
      }), jsxRuntime.jsxs("div", {
        className: "mt-[4px] flex justify-between font-mono text-[7px] text-white/55 tabular-nums",
        children: [jsxRuntime.jsx("span", {
          children: Ko(x.t)
        }), jsxRuntime.jsxs("span", {
          children: ["-", Ko(g.dur - x.t)]
        })]
      })]
    }), jsxRuntime.jsxs("div", {
      className: "absolute inset-x-0 top-[146px] flex items-center justify-center gap-[14px]",
      children: [jsxRuntime.jsx("button", {
        type: "button",
        disabled: !f,
        "aria-label": "Previous track",
        onClick: () => p(-1),
        className: "text-white/75 transition-transform hover:text-white active:scale-90",
        children: jsxRuntime.jsx(y1, {
          size: 16
        })
      }), jsxRuntime.jsx("button", {
        type: "button",
        disabled: !f,
        "aria-label": x.playing ? "Pause" : "Play",
        onClick: () => {
          d(), o(h => ({
            music: {
              ...h.music,
              playing: !h.music.playing
            }
          }));
        },
        className: "grid h-[36px] w-[36px] place-items-center rounded-full bg-white text-[#06090e] shadow-lg transition-transform active:scale-90",
        children: x.playing ? jsxRuntime.jsx(dr, {
          size: 13
        }) : jsxRuntime.jsx(ur, {
          size: 13
        })
      }), jsxRuntime.jsx("button", {
        type: "button",
        disabled: !f,
        "aria-label": "Next track",
        onClick: () => p(1),
        className: "text-white/75 transition-transform hover:text-white active:scale-90",
        children: jsxRuntime.jsx(j1, {
          size: 16
        })
      })]
    }), jsxRuntime.jsxs("div", {
      className: "absolute inset-x-[34px] bottom-[22px] flex items-center gap-[6px]",
      children: [jsxRuntime.jsx("span", {
        className: "font-mono text-[7px] font-semibold tracking-wide text-white/55",
        children: "VOL"
      }), jsxRuntime.jsx("span", {
        className: "h-[3px] flex-1 overflow-hidden rounded-full bg-white/12",
        children: jsxRuntime.jsx("span", {
          className: "block h-full rounded-full bg-white/70",
          style: {
            width: `${x.vol * 100}%`
          }
        })
      }), jsxRuntime.jsx("span", {
        className: "font-mono text-[7px] text-white/55 tabular-nums",
        children: Math.round(x.vol * 100)
      })]
    })]
  });
}
function X1({
  data: r,
  patch: o,
  buzz: d
}) {
  const {
    tmr: c
  } = r;
  return jsxRuntime.jsxs("div", {
    className: "absolute inset-0",
    children: [jsxRuntime.jsx("svg", {
      viewBox: "0 0 200 200",
      className: "absolute inset-0 h-full w-full",
      "aria-hidden": !0,
      children: jsxRuntime.jsx(Ml, {
        r: 82,
        p: c.left / c.total,
        color: "#ff8a4c",
        w: 7
      })
    }), jsxRuntime.jsxs("div", {
      className: "absolute inset-x-0 top-[80px] text-center",
      children: [jsxRuntime.jsx("div", {
        className: "font-display text-[34px] font-extrabold leading-none tracking-[-0.05em] text-white tabular-nums",
        children: Ko(c.left)
      }), jsxRuntime.jsx("div", {
        className: "mt-[2px] font-mono text-[6.5px] tracking-[0.2em] text-white/40",
        children: c.running ? "RUNNING" : c.left === 0 ? "DONE" : "PAUSED"
      })]
    }), jsxRuntime.jsx("div", {
      className: "absolute inset-x-0 top-[124px] flex justify-center gap-[6px]",
      children: [60, 180, 300].map(f => jsxRuntime.jsxs(Jt, {
        tone: c.total === f ? "solid" : "ghost",
        label: `Set ${f / 60} minute timer`,
        onClick: () => {
          d(), o(() => ({
            tmr: {
              running: !1,
              left: f,
              total: f
            }
          }));
        },
        children: [f / 60, "m"]
      }, f))
    }), jsxRuntime.jsxs("div", {
      className: "absolute inset-x-0 bottom-[30px] flex justify-center gap-[8px]",
      children: [jsxRuntime.jsxs(Jt, {
        tone: "solid",
        className: "px-[14px] py-[6px] text-[9px]",
        onClick: () => {
          d(), o(f => ({
            tmr: {
              ...f.tmr,
              running: !f.tmr.running && f.tmr.left > 0
            }
          }));
        },
        children: [c.running ? jsxRuntime.jsx(dr, {
          size: 8
        }) : jsxRuntime.jsx(ur, {
          size: 8
        }), c.running ? "Pause" : "Start"]
      }), jsxRuntime.jsx(Jt, {
        tone: "dim",
        className: "px-[14px] py-[6px] text-[9px]",
        onClick: () => {
          d(), o(f => ({
            tmr: {
              ...f.tmr,
              running: !1,
              left: f.tmr.total
            }
          }));
        },
        children: "Reset"
      })]
    })]
  });
}
function K1({
  scrollRef: r,
  onScroll: o
}) {
  return jsxRuntime.jsxs(ll, {
    scrollRef: r,
    onScroll: o,
    className: "space-y-[7px] py-[4px]",
    children: [jsxRuntime.jsxs("div", {
      className: "text-center",
      children: [jsxRuntime.jsx("div", {
        className: "font-display text-[34px] font-extrabold leading-none tracking-[-0.05em] text-white",
        children: "17°"
      }), jsxRuntime.jsx("div", {
        className: "font-mono text-[6.5px] tracking-[0.18em] text-white/45",
        children: "HARBOUR RD · SUNNY"
      })]
    }), jsxRuntime.jsx("div", {
      className: "flex justify-between rounded-[11px] bg-white/[0.05] px-[8px] py-[7px]",
      children: p1.map(d => jsxRuntime.jsxs("div", {
        className: "flex flex-col items-center gap-[3px]",
        children: [jsxRuntime.jsx("span", {
          className: "font-mono text-[6px] text-white/40",
          children: d.h
        }), jsxRuntime.jsx(z1, {
          sky: d.sky
        }), jsxRuntime.jsxs("span", {
          className: "font-mono text-[6px] text-white/75 tabular-nums",
          children: [d.t, "°"]
        })]
      }, d.h))
    }), [["FEELS LIKE", "15°"], ["WIND", "11 km/h"], ["UV INDEX", "3 · Moderate"], ["SUNSET", "19:42"]].map(([d, c]) => jsxRuntime.jsxs("div", {
      className: "flex items-center justify-between rounded-[9px] bg-white/[0.05] px-[9px] py-[6px]",
      children: [jsxRuntime.jsx("span", {
        className: "font-mono text-[6px] tracking-[0.14em] text-white/40",
        children: d
      }), jsxRuntime.jsx("span", {
        className: "text-[9px] font-semibold text-white",
        children: c
      })]
    }, d))]
  });
}
function J1({
  data: r,
  patch: o,
  buzz: d,
  reduced: c,
  interactive: f,
  scrollRef: x,
  onScroll: g,
  thread: z,
  setThread: p
}) {
  const h = Ms.find(j => j.id === z),
    A = j => r.chats[j.id] ?? j.history;
  if (!h) return jsxRuntime.jsx(ll, {
    scrollRef: x,
    onScroll: g,
    className: "space-y-[5px] py-[4px]",
    children: Ms.map(j => {
      const O = A(j),
        Q = O[O.length - 1];
      return jsxRuntime.jsxs("button", {
        type: "button",
        disabled: !f,
        onClick: () => {
          d(), p(j.id);
        },
        className: "flex w-full items-center gap-[7px] rounded-[11px] bg-white/[0.05] px-[8px] py-[7px] text-left transition-colors hover:bg-white/[0.12] active:scale-[0.98]",
        children: [jsxRuntime.jsx("span", {
          className: "grid h-[19px] w-[19px] shrink-0 place-items-center rounded-full font-mono text-[6px] font-bold text-white",
          style: {
            background: j.color
          },
          children: j.init
        }), jsxRuntime.jsxs("span", {
          className: "min-w-0 flex-1",
          children: [jsxRuntime.jsxs("span", {
            className: "flex items-baseline justify-between gap-[4px]",
            children: [jsxRuntime.jsx("span", {
              className: "truncate text-[8.5px] font-bold text-white",
              children: j.who
            }), jsxRuntime.jsx("span", {
              className: "font-mono text-[6px] text-white/35",
              children: j.ago
            })]
          }), jsxRuntime.jsxs("span", {
            className: "mt-[1px] block truncate text-[7.5px] text-white/50",
            children: [Q.me ? "You: " : "", Q.text]
          })]
        })]
      }, j.id);
    })
  });
  const S = A(h),
    _ = j => o(O => ({
      chats: {
        ...O.chats,
        [h.id]: [...(O.chats[h.id] ?? h.history), j]
      }
    })),
    C = j => {
      d(), _({
        me: !0,
        text: j
      }), window.setTimeout(() => _({
        me: !1,
        text: "Got it"
      }), 1500);
    };
  return jsxRuntime.jsxs("div", {
    className: "absolute inset-0",
    children: [jsxRuntime.jsx("div", {
      className: "absolute inset-x-0 top-[17px] z-20 text-center",
      children: jsxRuntime.jsx("span", {
        className: "font-mono text-[6.5px] tracking-[0.18em]",
        style: {
          color: h.color
        },
        children: h.who.toUpperCase()
      })
    }), jsxRuntime.jsx(ll, {
      scrollRef: x,
      onScroll: g,
      bottom: 34,
      className: "space-y-[4px]",
      children: S.map((j, O) => jsxRuntime.jsx("div", {
        className: classes("max-w-[84%] rounded-[10px] px-[7px] py-[5px] text-[7.5px] leading-snug", j.me ? "ml-auto bg-white text-[#06090e]" : "bg-white/10 text-white/85"),
        style: {
          animation: c ? void 0 : "orbit-card-in .45s cubic-bezier(.16,1,.3,1) both"
        },
        children: j.text
      }, O))
    }), jsxRuntime.jsxs("div", {
      className: "absolute inset-x-[22px] bottom-[12px] flex justify-center gap-[4px]",
      children: [jsxRuntime.jsx(Jt, {
        tone: "dim",
        label: "Reply: sounds good",
        onClick: () => C("Sounds good"),
        className: "text-[7px]",
        children: jsxRuntime.jsx(A1, {
          size: 9
        })
      }), jsxRuntime.jsx(Jt, {
        tone: "dim",
        onClick: () => C("On my way"),
        className: "text-[7px]",
        children: "On my way"
      }), jsxRuntime.jsx(Jt, {
        tone: "dim",
        onClick: () => C("Thanks"),
        className: "text-[7px]",
        children: "Thanks"
      })]
    })]
  });
}
function W1({
  data: r,
  reduced: o
}) {
  const d = React.useId();
  return jsxRuntime.jsxs("div", {
    className: "absolute inset-0",
    children: [jsxRuntime.jsxs("svg", {
      viewBox: "0 0 200 200",
      className: "absolute inset-0 h-full w-full",
      "aria-hidden": !0,
      children: [jsxRuntime.jsx("defs", {
        children: jsxRuntime.jsxs("linearGradient", {
          id: d,
          x1: "0",
          y1: "1",
          x2: "1",
          y2: "0",
          children: [jsxRuntime.jsx("stop", {
            offset: "0%",
            stopColor: "#6ff2d8",
            stopOpacity: "0.15"
          }), jsxRuntime.jsx("stop", {
            offset: "100%",
            stopColor: "#6ff2d8"
          })]
        })
      }), jsxRuntime.jsx("circle", {
        cx: "100",
        cy: "100",
        r: "100",
        fill: "#07110f"
      }), [34, 62, 92, 126, 158].map(c => jsxRuntime.jsx("line", {
        x1: "6",
        y1: c,
        x2: "194",
        y2: c,
        stroke: "#fff",
        strokeOpacity: "0.045"
      }, c)), [40, 78, 120, 162].map(c => jsxRuntime.jsx("line", {
        x1: c,
        y1: "6",
        x2: c,
        y2: "194",
        stroke: "#fff",
        strokeOpacity: "0.045"
      }, c)), jsxRuntime.jsx("path", {
        d: "M62 168 C 66 138, 78 126, 94 112 C 114 96, 122 80, 118 56",
        fill: "none",
        stroke: `url(#${d})`,
        strokeWidth: "6",
        strokeLinecap: "round",
        strokeDasharray: "10 7",
        style: {
          animation: o ? void 0 : "orbit-dash 2.2s linear infinite"
        }
      }), jsxRuntime.jsx("circle", {
        cx: "62",
        cy: "168",
        r: "5",
        fill: "#5b7dff"
      }), jsxRuntime.jsx("circle", {
        cx: "62",
        cy: "168",
        r: "2",
        fill: "#07110f"
      }), jsxRuntime.jsxs("g", {
        transform: "translate(118 56)",
        children: [jsxRuntime.jsx("circle", {
          r: "13",
          fill: "#6ff2d8",
          fillOpacity: "0.12",
          className: o ? void 0 : "animate-ping-slow"
        }), jsxRuntime.jsx("path", {
          d: "M-6 6 L0 -8 L6 6 L0 2.4 Z",
          fill: "#6ff2d8",
          transform: "rotate(34)"
        })]
      })]
    }), jsxRuntime.jsxs("div", {
      className: "absolute inset-x-[30px] top-[62px] rounded-[12px] border border-white/10 bg-[#0b1116]/85 px-[9px] py-[7px] backdrop-blur-sm",
      children: [jsxRuntime.jsxs("div", {
        className: "flex items-center gap-[6px] text-[#6ff2d8]",
        children: [jsxRuntime.jsx(M1, {
          size: 13
        }), jsxRuntime.jsxs("span", {
          className: "font-display text-[17px] font-extrabold leading-none tracking-[-0.04em] text-white tabular-nums",
          children: [240 - r.tick % 200, jsxRuntime.jsx("span", {
            className: "ml-[2px] font-mono text-[6px] tracking-[0.1em] text-white/40",
            children: "M"
          })]
        })]
      }), jsxRuntime.jsx("div", {
        className: "mt-[3px] text-[8.5px] font-bold text-white",
        children: "Harbour Rd"
      }), jsxRuntime.jsx("div", {
        className: "font-mono text-[6px] tracking-[0.12em] text-white/40",
        children: "THEN MERGE ONTO A19"
      })]
    }), jsxRuntime.jsx("div", {
      className: "absolute inset-x-0 bottom-[26px] flex justify-center",
      children: jsxRuntime.jsxs("div", {
        className: "flex items-center gap-[8px] rounded-full bg-[#0b1116]/85 px-[11px] py-[5px] backdrop-blur-sm",
        children: [jsxRuntime.jsx("span", {
          className: "font-mono text-[6px] tracking-[0.14em] text-white/40",
          children: "ETA"
        }), jsxRuntime.jsx("span", {
          className: "font-display text-[11px] font-bold text-white tabular-nums",
          children: "14:52"
        }), jsxRuntime.jsx("span", {
          className: "h-[8px] w-px bg-white/15"
        }), jsxRuntime.jsx("span", {
          className: "font-mono text-[6px] tracking-[0.14em] text-[#6ff2d8]",
          children: "12 MIN"
        })]
      })
    })]
  });
}
function $1({
  data: r,
  patch: o,
  buzz: d,
  interactive: c
}) {
  const {
      pay: f
    } = r,
    x = () => {
      !c || f !== "idle" || (d(), o(() => ({
        pay: "scan"
      })), window.setTimeout(() => o(() => ({
        pay: "done"
      })), 1700), window.setTimeout(() => o(() => ({
        pay: "idle"
      })), 4200));
    };
  return jsxRuntime.jsx("div", {
    className: "absolute inset-0 grid place-items-center",
    children: jsxRuntime.jsxs("div", {
      className: "flex flex-col items-center",
      children: [jsxRuntime.jsxs("div", {
        className: classes("relative h-[54px] w-[86px] overflow-hidden rounded-[10px] p-[8px] transition-transform duration-500", f === "scan" && "scale-[1.04]"),
        style: {
          background: "linear-gradient(140deg,#2b394b,#0e131b 70%)",
          boxShadow: "0 8px 20px rgba(0,0,0,.55)"
        },
        children: [jsxRuntime.jsx("div", {
          className: "h-[10px] w-[13px] rounded-[2px] bg-[linear-gradient(140deg,#ffd166,#c99a2e)]"
        }), jsxRuntime.jsx("div", {
          className: "mt-[7px] font-mono text-[6px] tracking-[0.18em] text-white/70",
          children: "•••• 4021"
        }), jsxRuntime.jsx("div", {
          className: "mt-[2px] font-display text-[8px] font-bold text-white",
          children: "Orbit Card"
        }), f === "scan" && jsxRuntime.jsx("span", {
          className: "absolute inset-x-0 h-[16px] bg-[linear-gradient(180deg,transparent,rgba(47,227,194,.5),transparent)]",
          style: {
            animation: "os-scan 1.1s ease-in-out infinite"
          }
        })]
      }), jsxRuntime.jsx("div", {
        className: "mt-[12px] flex h-[26px] items-center justify-center font-mono text-[6.5px] tracking-[0.16em]",
        children: f === "done" ? jsxRuntime.jsxs("span", {
          className: "inline-flex items-center gap-[3px] text-[#2fe3c2]",
          children: [jsxRuntime.jsx(hh, {
            size: 8
          }), " PAID · $14.20"]
        }) : jsxRuntime.jsx("span", {
          className: "text-white/45",
          children: f === "scan" ? "HOLD NEAR READER" : "READY TO PAY"
        })
      }), jsxRuntime.jsx(Jt, {
        tone: "solid",
        className: "px-[14px] py-[6px] text-[9px]",
        onClick: x,
        disabled: f !== "idle",
        children: f === "idle" ? "Pay" : f === "scan" ? "Scanning" : "Done"
      })]
    })
  });
}
const F1 = [["Always-on", "aod"], ["Haptics", "haptics"], ["Theatre mode", "theatre"], ["Do not disturb", "dnd"], ["Airplane mode", "air"]];
function I1({
  data: r,
  patch: o,
  buzz: d,
  interactive: c,
  scrollRef: f,
  onScroll: x,
  accent: g,
  onAccent: z
}) {
  return jsxRuntime.jsxs(ll, {
    scrollRef: f,
    onScroll: x,
    className: "space-y-[5px] py-[4px]",
    children: [F1.map(([p, h]) => jsxRuntime.jsxs("button", {
      type: "button",
      role: "switch",
      "aria-checked": r.sw[h],
      disabled: !c,
      onClick: () => {
        d(), o(A => ({
          sw: {
            ...A.sw,
            [h]: !A.sw[h]
          }
        }));
      },
      className: "flex w-full items-center justify-between rounded-[10px] bg-white/[0.05] px-[9px] py-[7px] text-left transition-colors hover:bg-white/[0.1]",
      children: [jsxRuntime.jsx("span", {
        className: "text-[8.5px] font-semibold text-white",
        children: p
      }), jsxRuntime.jsx(b1, {
        on: r.sw[h],
        color: g
      })]
    }, h)), jsxRuntime.jsxs(Ns, {
      className: "py-[7px]",
      children: [jsxRuntime.jsxs("div", {
        className: "flex items-center justify-between",
        children: [jsxRuntime.jsx("span", {
          className: "font-mono text-[6px] tracking-[0.14em] text-white/40",
          children: "BRIGHTNESS"
        }), jsxRuntime.jsxs("span", {
          className: "font-mono text-[6px] text-white/55 tabular-nums",
          children: [Math.round(r.bright * 100), "%"]
        })]
      }), jsxRuntime.jsx("div", {
        className: "mt-[6px] flex gap-[3px]",
        children: [.45, .6, .75, .9, 1].map(p => jsxRuntime.jsx("button", {
          type: "button",
          disabled: !c,
          "aria-label": `Set brightness ${Math.round(p * 100)} percent`,
          onClick: () => {
            d(), o(() => ({
              bright: p
            }));
          },
          className: "h-[8px] flex-1 rounded-full transition-all duration-300",
          style: {
            background: r.bright >= p ? g : "rgba(255,255,255,.14)"
          }
        }, p))
      })]
    }), jsxRuntime.jsxs(Ns, {
      className: "py-[7px]",
      children: [jsxRuntime.jsx("div", {
        className: "font-mono text-[6px] tracking-[0.14em] text-white/40",
        children: "ACCENT"
      }), jsxRuntime.jsx("div", {
        className: "mt-[6px] flex gap-[5px]",
        children: As.map(p => jsxRuntime.jsx("button", {
          type: "button",
          disabled: !c,
          "aria-label": `Use accent ${p}`,
          "aria-pressed": g === p,
          onClick: () => {
            d(), z(p);
          },
          className: classes("h-[15px] w-[15px] rounded-full transition-transform duration-300", g === p ? "scale-110 ring-2 ring-white/70" : "opacity-70 hover:opacity-100"),
          style: {
            background: p
          }
        }, p))
      })]
    }), jsxRuntime.jsx(Ns, {
      className: "py-[7px] text-center",
      children: jsxRuntime.jsx("div", {
        className: "font-mono text-[6px] tracking-[0.14em] text-white/35",
        children: "ORBIT OS 3.0.4 · 466×466"
      })
    })]
  });
}
function P1(r) {
  const {
      app: o,
      thread: d,
      setThread: c,
      accent: f,
      onAccent: x,
      ...g
    } = r,
    z = o === "messages" && d !== null;
  return jsxRuntime.jsxs(jsxRuntime.Fragment, {
    children: [!z && o !== "workout" && o !== "music" && jsxRuntime.jsx(L1, {
      app: o
    }), o === "activity" && jsxRuntime.jsx(Y1, {
      ...g
    }), o === "heart" && jsxRuntime.jsx(Q1, {
      ...g
    }), o === "workout" && jsxRuntime.jsx(V1, {
      ...g
    }), o === "music" && jsxRuntime.jsx(Z1, {
      ...g
    }), o === "timer" && jsxRuntime.jsx(X1, {
      ...g
    }), o === "weather" && jsxRuntime.jsx(K1, {
      ...g
    }), o === "messages" && jsxRuntime.jsx(J1, {
      ...g,
      thread: d,
      setThread: c
    }), o === "maps" && jsxRuntime.jsx(W1, {
      ...g
    }), o === "wallet" && jsxRuntime.jsx($1, {
      ...g
    }), o === "settings" && jsxRuntime.jsx(I1, {
      ...g,
      accent: f,
      onAccent: x
    })]
  });
}
const eb = [{
  key: "air",
  label: "Airplane mode",
  color: "#ff8a4c",
  icon: r => jsxRuntime.jsx(xh, {
    size: r
  })
}, {
  key: "dnd",
  label: "Do not disturb",
  color: "#5b7dff",
  icon: r => jsxRuntime.jsx(w1, {
    size: r
  })
}, {
  key: "theatre",
  label: "Theatre mode",
  color: "#ffd166",
  icon: r => jsxRuntime.jsx(N1, {
    size: r
  })
}];
function tb({
  data: r,
  patch: o,
  buzz: d,
  interactive: c,
  reduced: f,
  onTorch: x,
  onSleep: g,
  onClose: z
}) {
  const p = "grid aspect-square place-items-center rounded-full border transition-all duration-300 active:scale-90";
  return jsxRuntime.jsxs("div", {
    className: "absolute inset-0 z-40 bg-[#05080c]/92 backdrop-blur-[2px]",
    style: {
      animation: f ? void 0 : "os-sheet-up .45s cubic-bezier(.16,1,.3,1) both"
    },
    children: [jsxRuntime.jsx("div", {
      className: "absolute inset-x-0 top-[13px] flex justify-center",
      children: jsxRuntime.jsx("span", {
        className: "h-[2.5px] w-[22px] rounded-full bg-white/25"
      })
    }), jsxRuntime.jsxs("div", {
      className: "absolute inset-x-[34px] top-[30px] grid grid-cols-3 gap-[7px]",
      children: [eb.map(h => {
        const A = r.sw[h.key];
        return jsxRuntime.jsx("button", {
          type: "button",
          role: "switch",
          "aria-checked": A,
          "aria-label": h.label,
          disabled: !c,
          onClick: () => {
            d(), o(S => ({
              sw: {
                ...S.sw,
                [h.key]: !S.sw[h.key]
              }
            }));
          },
          className: p,
          style: {
            borderColor: A ? h.color : "rgba(255,255,255,.12)",
            background: A ? `${h.color}2e` : "rgba(255,255,255,.05)",
            color: A ? h.color : "rgba(255,255,255,.6)"
          },
          children: h.icon(13)
        }, h.key);
      }), jsxRuntime.jsx("button", {
        type: "button",
        disabled: !c,
        onClick: x,
        "aria-label": "Flashlight",
        className: classes(p, "border-white/12 bg-white/5 text-white/65"),
        children: jsxRuntime.jsx(k1, {
          size: 13
        })
      }), jsxRuntime.jsx("button", {
        type: "button",
        disabled: !c,
        onClick: g,
        "aria-label": "Sleep the screen",
        className: classes(p, "border-white/12 bg-white/5 text-white/65"),
        children: jsxRuntime.jsx(S1, {
          size: 12
        })
      }), jsxRuntime.jsxs("div", {
        className: classes(p, "border-white/12 bg-white/5"),
        "aria-label": `Battery ${r.battery} percent`,
        role: "img",
        children: [jsxRuntime.jsx("span", {
          className: "font-display text-[11px] font-bold text-white tabular-nums",
          children: r.battery
        }), jsxRuntime.jsx("span", {
          className: "-mt-[3px] font-mono text-[5px] text-white/40",
          children: "PCT"
        })]
      })]
    }), jsxRuntime.jsx("div", {
      className: "absolute inset-x-0 bottom-[22px] text-center",
      children: jsxRuntime.jsx(Jt, {
        tone: "ghost",
        onClick: z,
        children: "Close"
      })
    })]
  });
}
function ab({
  data: r,
  patch: o,
  interactive: d,
  reduced: c,
  scrollRef: f,
  onScroll: x,
  onOpenMessages: g,
  onClose: z
}) {
  const p = Ms.filter(h => !r.cleared.includes(h.id));
  return jsxRuntime.jsxs("div", {
    className: "absolute inset-0 z-40 bg-[#05080c]/92 backdrop-blur-[2px]",
    style: {
      animation: c ? void 0 : "os-sheet-down .45s cubic-bezier(.16,1,.3,1) both"
    },
    children: [jsxRuntime.jsxs("div", {
      className: "absolute inset-x-0 top-[13px] text-center font-mono text-[6.5px] tracking-[0.2em] text-white/40",
      children: [p.length, " NEW"]
    }), jsxRuntime.jsxs(ll, {
      scrollRef: f,
      onScroll: x,
      bottom: 30,
      className: "space-y-[5px]",
      children: [p.map(h => jsxRuntime.jsxs("div", {
        className: "rounded-[11px] border border-white/10 bg-white/[0.06] px-[8px] py-[7px]",
        style: {
          animation: c ? void 0 : "orbit-card-in .5s cubic-bezier(.16,1,.3,1) both"
        },
        children: [jsxRuntime.jsxs("div", {
          className: "flex items-center gap-[5px]",
          children: [jsxRuntime.jsx("span", {
            className: "h-[5px] w-[5px] rounded-full",
            style: {
              background: h.color
            }
          }), jsxRuntime.jsx("span", {
            className: "font-mono text-[6px] tracking-[0.14em]",
            style: {
              color: h.color
            },
            children: "MESSAGES"
          }), jsxRuntime.jsx("span", {
            className: "ml-auto font-mono text-[6px] text-white/30",
            children: h.ago
          })]
        }), jsxRuntime.jsx("div", {
          className: "mt-[3px] text-[8.5px] font-bold text-white",
          children: h.who
        }), jsxRuntime.jsx("div", {
          className: "text-[7.5px] leading-snug text-white/55",
          children: h.history[h.history.length - 1].text
        }), jsxRuntime.jsxs("div", {
          className: "mt-[5px] flex gap-[4px]",
          children: [jsxRuntime.jsx(Jt, {
            tone: "dim",
            className: "text-[6.5px]",
            onClick: g,
            disabled: !d,
            children: "Open"
          }), jsxRuntime.jsx(Jt, {
            tone: "ghost",
            className: "text-[6.5px]",
            onClick: () => o(A => ({
              cleared: [...A.cleared, h.id]
            })),
            disabled: !d,
            children: "Clear"
          })]
        })]
      }, h.id)), p.length === 0 && jsxRuntime.jsxs("div", {
        className: "flex flex-col items-center gap-[6px] pt-[30px] text-center",
        children: [jsxRuntime.jsx("span", {
          className: "grid h-[22px] w-[22px] place-items-center rounded-full bg-[#2fe3c2]/15 text-[#2fe3c2]",
          children: jsxRuntime.jsx(hh, {
            size: 11
          })
        }), jsxRuntime.jsx("span", {
          className: "font-mono text-[7px] tracking-[0.18em] text-white/35",
          children: "ALL CLEAR"
        })]
      })]
    }), jsxRuntime.jsxs("div", {
      className: "absolute inset-x-0 bottom-[16px] flex justify-center gap-[5px]",
      children: [jsxRuntime.jsx(Jt, {
        tone: "ghost",
        onClick: () => o(() => ({
          cleared: Ms.map(h => h.id)
        })),
        disabled: !d || p.length === 0,
        children: "Clear all"
      }), jsxRuntime.jsx(Jt, {
        tone: "dim",
        onClick: z,
        children: "Close"
      })]
    })]
  });
}
function lb({
  onClose: r
}) {
  return jsxRuntime.jsx("button", {
    type: "button",
    onClick: r,
    className: "absolute inset-0 z-50 grid place-items-center bg-white",
    "aria-label": "Turn off flashlight",
    children: jsxRuntime.jsx("span", {
      className: "font-mono text-[7px] tracking-[0.2em] text-black/45",
      children: "TAP TO CLOSE"
    })
  });
}
function nb({
  thread: r,
  reduced: o
}) {
  return jsxRuntime.jsxs("div", {
    className: "absolute inset-x-[24px] top-[22px] z-40 rounded-[12px] border border-white/12 bg-[#0b1116]/95 px-[8px] py-[7px] backdrop-blur",
    style: {
      animation: o ? void 0 : "os-sheet-down .5s cubic-bezier(.16,1,.3,1) both"
    },
    children: [jsxRuntime.jsxs("div", {
      className: "flex items-center gap-[5px]",
      children: [jsxRuntime.jsx("span", {
        className: "h-[5px] w-[5px] rounded-full",
        style: {
          background: r.color
        }
      }), jsxRuntime.jsx("span", {
        className: "font-mono text-[6px] tracking-[0.14em]",
        style: {
          color: r.color
        },
        children: "MESSAGES"
      }), jsxRuntime.jsx("span", {
        className: "ml-auto font-mono text-[6px] text-white/30",
        children: "now"
      })]
    }), jsxRuntime.jsx("div", {
      className: "mt-[2px] text-[8px] font-bold text-white",
      children: r.who
    }), jsxRuntime.jsx("div", {
      className: "truncate text-[7px] text-white/55",
      children: r.history[r.history.length - 1].text
    })]
  });
}
const initialRoute = {
  view: "face",
  app: "activity",
  overlay: null,
  anim: "zoom",
  asleep: !1,
  thread: null,
  recents: ["music", "activity", "weather"],
  faceId: "atlas"
};
function navigationReducer(r, o) {
  switch (o.type) {
    case "go":
      {
        const d = o.app ? [o.app, ...r.recents.filter(c => c !== o.app)].slice(0, 5) : r.recents;
        return {
          ...r,
          view: o.view,
          app: o.app ?? r.app,
          anim: o.anim,
          overlay: null,
          thread: null,
          asleep: !1,
          recents: d
        };
      }
    case "overlay":
      return {
        ...r,
        overlay: o.overlay,
        asleep: !1
      };
    case "back":
      return r.overlay ? {
        ...r,
        overlay: null
      } : r.thread ? {
        ...r,
        thread: null
      } : r.view === "app" ? {
        ...r,
        view: "grid",
        anim: "right"
      } : r.view !== "face" ? {
        ...r,
        view: "face",
        anim: "right"
      } : r;
    case "sleep":
      return {
        ...r,
        asleep: o.asleep,
        overlay: o.asleep ? null : r.overlay
      };
    case "thread":
      return {
        ...r,
        thread: o.id
      };
    case "face":
      return {
        ...r,
        faceId: o.id,
        view: "face",
        overlay: null,
        asleep: !1,
        thread: null,
        anim: "fade"
      };
    case "command":
      return {
        ...r,
        view: o.cmd.view,
        app: o.cmd.app ?? r.app,
        overlay: o.cmd.overlay ?? null,
        asleep: !!o.cmd.sleep,
        anim: "fade",
        thread: null,
        faceId: o.cmd.face ?? r.faceId
      };
  }
}
function OrbitWatch({
  size: r = 360,
  interactive: o = !0,
  autoSleep: d = !0,
  accent: c,
  command: f,
  className: x,
  onNavigate: g,
  onAccentChange: z
}) {
  const p = useReducedMotion(),
    {
      ref: h,
      inView: A
    } = useOnScreen({
      once: !1,
      threshold: .25
    }),
    [S, _] = React.useReducer(navigationReducer, initialRoute),
    [C, j] = React.useState(initialData),
    [O, Q] = React.useState(() => new Date()),
    [J, oe] = React.useState(c ?? "#ff5f3d"),
    [ie, re] = React.useState(0),
    [be, le] = React.useState(null),
    W = React.useRef(S);
  W.current = S;
  const U = React.useRef(C);
  U.current = C;
  const Z = React.useRef(Date.now()),
    Ae = React.useRef(!1),
    Ge = React.useRef(!1),
    Re = React.useRef(!1),
    He = React.useRef(null),
    Xe = React.useRef(null);
  React.useEffect(() => {
    c && oe(c);
  }, [c]);
  const Qe = React.useCallback(ae => j(Le => ({
      ...Le,
      ...ae(Le)
    })), []),
    D = React.useCallback(() => {
      Z.current = Date.now(), W.current.asleep && _({
        type: "sleep",
        asleep: !1
      });
    }, []),
    V = React.useCallback(() => {
      U.current.sw.haptics && typeof navigator < "u" && navigator.vibrate?.(7);
    }, []),
    G = React.useCallback(() => {
      He.current && (He.current.scrollTop = 0), re(0);
    }, []),
    ue = React.useCallback((ae, Le, lt = "zoom") => {
      D(), V(), Re.current = !0, _({
        type: "go",
        view: ae,
        app: Le,
        anim: lt
      }), G();
    }, [D, V, G]),
    ve = React.useCallback(() => {
      D(), V(), Re.current = !0, _({
        type: "back"
      });
    }, [D, V]),
    v = React.useCallback(ae => {
      D(), _({
        type: "overlay",
        overlay: ae
      });
    }, [D]),
    L = React.useCallback(ae => {
      D(), _({
        type: "thread",
        id: ae
      }), G();
    }, [D, G]),
    X = React.useCallback(ae => {
      oe(ae), z?.(ae);
    }, [z]),
    K = React.useCallback(ae => re(ae.currentTarget.scrollTop * 2.4), []);
  React.useEffect(() => {
    Re.current && (Re.current = !1, g?.(S.view, S.view === "app" ? S.app : null));
  }, [S.view, S.app, g]), React.useEffect(() => {
    f && (Z.current = Date.now(), Re.current = !1, _({
      type: "command",
      cmd: f
    }), G());
  }, [f?.n]), React.useEffect(() => {
    if (!A) return;
    const ae = window.setInterval(() => {
      Q(new Date()), W.current.asleep || j(U1);
    }, 1e3);
    return () => window.clearInterval(ae);
  }, [A]), React.useEffect(() => {
    if (!o || !d || !A || p) return;
    const ae = window.setInterval(() => {
      if (Ae.current) return;
      const Le = Date.now() - Z.current,
        lt = W.current,
        ht = U.current.sw.theatre;
      Le > (ht ? 8e3 : 17e3) && (lt.view !== "face" || lt.overlay) && _({
        type: "go",
        view: "face",
        anim: "fade"
      }), Le > (ht ? 12e3 : 26e3) && !lt.asleep && _({
        type: "sleep",
        asleep: !0
      });
    }, 1e3);
    return () => window.clearInterval(ae);
  }, [o, d, A, p]), React.useEffect(() => {
    if (!o || !A || p) return;
    let ae = 0;
    const Le = window.setInterval(() => {
      const lt = W.current,
        {
          dnd: ht,
          theatre: ft
        } = U.current.sw;
      if (ht || ft || lt.view !== "face" || lt.overlay || lt.asleep) return;
      const ta = Ms.filter(nl => !U.current.cleared.includes(nl.id));
      ta.length && (le(ta[Math.floor(Math.random() * ta.length)]), V(), ae = window.setTimeout(() => le(null), 4200));
    }, 21e3);
    return () => {
      window.clearInterval(Le), window.clearTimeout(ae);
    };
  }, [o, A, p, V]);
  const w = ae => {
      if (o) {
        if (W.current.asleep) {
          D();
          return;
        }
        Xe.current = {
          x: ae.clientX,
          y: ae.clientY,
          touch: ae.pointerType === "touch"
        }, D();
      }
    },
    $ = ae => {
      const Le = Xe.current;
      if (Xe.current = null, !o || !Le) return;
      const lt = ae.clientX - Le.x,
        ht = ae.clientY - Le.y;
      if (Math.abs(lt) < 34 && Math.abs(ht) < 34) return;
      const ft = W.current;
      if (Math.abs(lt) > Math.abs(ht)) {
        lt > 0 && ve();
        return;
      }
      Le.touch || (ht < 0 ? ft.overlay === "notes" ? v(null) : ft.view === "face" && !ft.overlay && (v("control"), V()) : ft.overlay === "control" ? v(null) : ft.view === "face" && !ft.overlay && (v("notes"), V()));
    },
    F = ae => {
      o && (D(), ae.key === "Escape" ? (ae.preventDefault(), ve()) : (ae.key === "Enter" || ae.key === " ") && ae.target === ae.currentTarget && W.current.view === "face" ? (ae.preventDefault(), ue("grid")) : (ae.key === "ArrowDown" || ae.key === "ArrowUp") && He.current && (ae.preventDefault(), He.current.scrollBy({
        top: ae.key === "ArrowDown" ? 42 : -42,
        behavior: "smooth"
      })));
    },
    je = () => {
      if (!Ge.current) {
        if (W.current.asleep) return D();
        if (W.current.overlay) return v(null);
        ue(W.current.view === "face" ? "grid" : "face", void 0, W.current.view === "face" ? "zoom" : "right");
      }
    },
    ke = ae => {
      if (!o) return;
      const Le = ae.currentTarget,
        lt = ae.clientY,
        ht = He.current?.scrollTop ?? 0;
      Ge.current = !1, Le.setPointerCapture(ae.pointerId);
      const ft = nl => {
          D();
          const Sn = nl.clientY - lt;
          Math.abs(Sn) > 4 && (Ge.current = !0), He.current && (He.current.scrollTop = ht + Sn * 1.7), re((ht + Sn * 1.7) * 2.4);
        },
        ta = () => {
          Le.releasePointerCapture(ae.pointerId), Le.removeEventListener("pointermove", ft), Le.removeEventListener("pointerup", ta);
        };
      Le.addEventListener("pointermove", ft), Le.addEventListener("pointerup", ta);
    },
    Pt = r * .84 / 200,
    Wt = {
      data: C,
      patch: Qe,
      buzz: V,
      reduced: p,
      interactive: o,
      scrollRef: He,
      onScroll: K
    },
    Cs = p ? "" : S.anim === "right" ? "os-in-right" : S.anim === "fade" ? "os-in-fade" : "os-in-zoom",
    ea = S.asleep ? C.sw.aod ? "Always-on display" : "Screen off" : S.overlay === "control" ? "Control centre" : S.overlay === "notes" ? "Notifications" : S.overlay === "torch" ? "Flashlight" : S.view === "app" ? `${watchApps[S.app].name} app` : S.view === "grid" ? "App grid" : S.view === "dock" ? "Recent apps" : "Watch face";
  return jsxRuntime.jsxs("div", {
    ref: h,
    className: classes("relative select-none", x),
    style: {
      width: r,
      height: r
    },
    onPointerEnter: () => {
      Ae.current = !0;
    },
    onPointerLeave: () => {
      Ae.current = !1;
    },
    children: [jsxRuntime.jsx("div", {
      "aria-hidden": !0,
      className: "pointer-events-none absolute -inset-[24%] rounded-full blur-[46px]",
      style: {
        background: `radial-gradient(closest-side, ${J}52, ${J}1c 58%, transparent 78%)`,
        opacity: S.asleep ? .35 : 1,
        transition: "background 1s ease, opacity 1s ease",
        animation: p ? void 0 : "orbit-breathe 9s ease-in-out infinite"
      }
    }), jsxRuntime.jsx("div", {
      "aria-hidden": !0,
      className: classes("pointer-events-none absolute -inset-[7%] rounded-full opacity-70", !p && "animate-spin-slower"),
      style: {
        background: `conic-gradient(from 0deg, transparent 0deg, ${J}40 40deg, transparent 110deg, transparent 250deg, ${J}24 300deg, transparent 360deg)`,
        maskImage: "radial-gradient(closest-side, transparent 62%, #000 78%, transparent 96%)",
        WebkitMaskImage: "radial-gradient(closest-side, transparent 62%, #000 78%, transparent 96%)"
      }
    }), ["top", "bottom"].map(ae => jsxRuntime.jsx("div", {
      "aria-hidden": !0,
      className: classes("absolute left-1/2 h-[38%] w-[41%] -translate-x-1/2", ae === "top" ? "top-[-15%] rounded-t-[30%]" : "bottom-[-15%] rounded-b-[30%]"),
      style: {
        background: `linear-gradient(${ae === "top" ? 180 : 0}deg,#0d1117,#1b222c 42%,#2b3440)`,
        boxShadow: "inset 0 0 0 1px rgba(255,255,255,.06), inset -6px 0 14px rgba(0,0,0,.5)",
        maskImage: `linear-gradient(to ${ae === "top" ? "bottom" : "top"}, transparent 0%, #000 34%)`,
        WebkitMaskImage: `linear-gradient(to ${ae === "top" ? "bottom" : "top"}, transparent 0%, #000 34%)`
      }
    }, ae)), jsxRuntime.jsxs("button", {
      type: "button",
      disabled: !o,
      onClick: je,
      onPointerDown: ke,
      "aria-label": S.view === "face" ? "Digital crown: press for app grid, drag to scroll" : "Digital crown: press for watch face, drag to scroll",
      className: classes("absolute z-30 cursor-pointer", "transition-transform duration-200 will-change-transform", o && "hover:translate-x-[3%] active:translate-x-[8%]"),
      style: {
        right: "-1.8%",
        top: "30%",
        width: "4.2%",
        height: "10%",
        borderRadius: "999px",
        borderTopRightRadius: "999px",
        borderBottomRightRadius: "999px",
        borderTopLeftRadius: 4,
        borderBottomLeftRadius: 4,
        background: "linear-gradient(180deg,#dfe5ec 0%, #f4f7fb 22%, #ffffff 48%, #bfc7d2 78%, #8e98a6 100%)",
        boxShadow: "2px 4px 8px rgba(0,0,0,.55), inset 0 1px 1px rgba(255,255,255,.9), inset 0 -2px 3px rgba(0,0,0,.35), inset 2px 0 0 rgba(0,0,0,.18)"
      },
      children: [jsxRuntime.jsx("span", {
        "aria-hidden": !0,
        className: "absolute inset-x-[18%] inset-y-[10%] rounded-full opacity-75",
        style: {
          background: "repeating-linear-gradient(0deg, rgba(0,0,0,.5) 0 1px, rgba(255,255,255,.15) 1px 2px)",
          transform: `translateY(${ie % 4 - 2}px)`
        }
      }), jsxRuntime.jsx("span", {
        "aria-hidden": !0,
        className: "absolute left-[14%] right-[14%] top-[10%] h-[2px] rounded-full bg-white/80"
      }), jsxRuntime.jsx("span", {
        "aria-hidden": !0,
        className: "absolute left-[14%] right-[14%] bottom-[10%] h-[2px] rounded-full bg-black/40"
      }), jsxRuntime.jsx("span", {
        "aria-hidden": !0,
        className: "absolute right-0 top-[15%] bottom-[15%] w-[30%] rounded-r-full",
        style: {
          background: "linear-gradient(90deg, transparent, rgba(255,255,255,.35))"
        }
      })]
    }), jsxRuntime.jsx("button", {
      type: "button",
      disabled: !o,
      onClick: () => ue(S.view === "dock" ? "face" : "dock", void 0, "zoom"),
      "aria-label": "Side button: open recent apps",
      className: classes("absolute z-30 cursor-pointer", "transition-transform duration-200 will-change-transform", o && "hover:translate-x-[3%] active:translate-x-[7%]"),
      style: {
        right: "-0.8%",
        top: "57%",
        width: "1.8%",
        height: "9%",
        borderRadius: 3,
        background: "linear-gradient(180deg,#cdd4dd 0%, #eef2f6 40%, #ffffff 52%, #8e98a6 90%)",
        boxShadow: "2px 3px 6px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.8), inset 0 -1px 1px rgba(0,0,0,.3)"
      },
      children: jsxRuntime.jsx("span", {
        "aria-hidden": !0,
        className: "absolute left-0 top-0 bottom-0 w-[2px] bg-black/25"
      })
    }), jsxRuntime.jsx("div", {
      "aria-hidden": !0,
      className: "pointer-events-none absolute z-20",
      style: {
        right: "0.8%",
        top: "29%",
        width: "2%",
        height: "11%",
        borderRadius: "50% 4px 4px 50% / 50% 4px 4px 50%",
        background: "radial-gradient(ellipse at 90% 50%, rgba(0,0,0,.75) 0%, rgba(0,0,0,0) 70%)"
      }
    }), jsxRuntime.jsx("div", {
      "aria-hidden": !0,
      className: "pointer-events-none absolute z-20",
      style: {
        right: "0.8%",
        top: "56%",
        width: "1%",
        height: "10%",
        borderRadius: "50% 2px 2px 50% / 50% 2px 2px 50%",
        background: "radial-gradient(ellipse at 90% 50%, rgba(0,0,0,.65) 0%, rgba(0,0,0,0) 70%)"
      }
    }), jsxRuntime.jsxs("div", {
      className: "watch-case absolute inset-0 rounded-full",
      children: [jsxRuntime.jsx("div", {
        "aria-hidden": !0,
        className: "absolute inset-0 rounded-full",
        style: {
          background: "radial-gradient(circle at 30% 22%, #e6eaf0 0%, #b8c0cb 16%, #8a94a1 42%, #565f6c 72%, #2a3038 100%)",
          boxShadow: "0 26px 55px -12px rgba(0,0,0,.6), inset 0 1.5px 0 rgba(255,255,255,.55), inset 0 -3px 8px rgba(0,0,0,.55), inset 3px 0 12px rgba(0,0,0,.18)"
        }
      }), jsxRuntime.jsx("div", {
        "aria-hidden": !0,
        className: "absolute z-10",
        style: {
          right: "-0.3%",
          top: "29.5%",
          width: "2.2%",
          height: "11%",
          borderRadius: "50% 4px 4px 50% / 50% 4px 4px 50%",
          background: "linear-gradient(180deg,#dfe5ec,#8a94a2)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,.7), inset 0 -1px 1px rgba(0,0,0,.4)"
        }
      }), jsxRuntime.jsx("div", {
        "aria-hidden": !0,
        className: "absolute z-10",
        style: {
          right: "0%",
          top: "56.5%",
          width: "1.2%",
          height: "10%",
          borderRadius: 3,
          background: "linear-gradient(180deg,#dfe5ec,#8a94a2)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,.7), inset 0 -1px 1px rgba(0,0,0,.4)"
        }
      }), jsxRuntime.jsx("div", {
        className: "watch-bezel-ticks absolute inset-[2.2%] rounded-full opacity-45",
        "aria-hidden": !0
      }), jsxRuntime.jsx("div", {
        className: "absolute inset-[6.5%] rounded-full bg-[linear-gradient(160deg,#20272f,#0b0f15_60%)] shadow-[inset_0_2px_6px_rgba(0,0,0,.8)]",
        "aria-hidden": !0
      }), jsxRuntime.jsxs("div", {
        role: "application",
        "aria-label": `Orbit OS device: ${ea}`,
        tabIndex: o ? 0 : -1,
        onPointerDown: w,
        onPointerUp: $,
        onKeyDown: F,
        onWheel: D,
        className: "watch-screen specular absolute inset-[8%] overflow-hidden rounded-full",
        style: {
          touchAction: "pan-y",
          cursor: o ? "grab" : "default"
        },
        children: [jsxRuntime.jsx("div", {
          className: "relative",
          style: {
            width: 200,
            height: 200,
            transform: `scale(${Pt})`,
            transformOrigin: "0 0",
            filter: `brightness(${S.asleep ? .42 : C.bright}) saturate(${S.asleep ? .55 : 1})`,
            transition: "filter .8s ease"
          },
          children: S.asleep ? jsxRuntime.jsx(B1, {
            now: O,
            accent: J,
            data: C
          }) : S.overlay === "torch" ? jsxRuntime.jsx(lb, {
            onClose: () => v(null)
          }) : jsxRuntime.jsxs(jsxRuntime.Fragment, {
            children: [jsxRuntime.jsx(H1, {
              data: C,
              accent: J,
              text: S.view === "face" ? C.sw.dnd ? "DND" : C.sw.air ? "OFFLINE" : "LTE" : cr(O)
            }), jsxRuntime.jsxs("div", {
              className: classes("absolute inset-0", Cs),
              children: [S.view === "face" && jsxRuntime.jsx(T1, {
                now: O,
                accent: J,
                data: C,
                interactive: o,
                onOpen: ae => ue("app", ae),
                onGrid: () => ue("grid"),
                faceId: S.faceId
              }), S.view === "grid" && jsxRuntime.jsx(q1, {
                interactive: o,
                onOpen: ae => ue("app", ae)
              }), S.view === "dock" && jsxRuntime.jsx(G1, {
                recents: S.recents,
                interactive: o,
                onOpen: ae => ue("app", ae),
                scrollRef: He,
                onScroll: K
              }), S.view === "app" && jsxRuntime.jsx(P1, {
                ...Wt,
                app: S.app,
                thread: S.thread,
                setThread: L,
                accent: J,
                onAccent: X
              })]
            }, `${S.view}-${S.app}-${S.anim}`), S.overlay === "control" && jsxRuntime.jsx(tb, {
              data: C,
              patch: Qe,
              buzz: V,
              reduced: p,
              interactive: o,
              onTorch: () => v("torch"),
              onSleep: () => _({
                type: "sleep",
                asleep: !0
              }),
              onClose: () => v(null)
            }), S.overlay === "notes" && jsxRuntime.jsx(ab, {
              ...Wt,
              onOpenMessages: () => ue("app", "messages"),
              onClose: () => v(null)
            }), be && !S.overlay && jsxRuntime.jsx(nb, {
              thread: be,
              reduced: p
            })]
          })
        }), jsxRuntime.jsx("div", {
          className: "watch-glass pointer-events-none absolute inset-0 rounded-full",
          "aria-hidden": !0
        }), jsxRuntime.jsx("div", {
          className: "pointer-events-none absolute inset-0 rounded-full",
          "aria-hidden": !0,
          style: {
            boxShadow: "inset 0 0 22px rgba(0,0,0,.9), inset 0 3px 10px rgba(255,255,255,.06)"
          }
        })]
      })]
    }), jsxRuntime.jsx("span", {
      className: "sr-only",
      "aria-live": "polite",
      children: ea
    })]
  });
}
export {OrbitWatch};
