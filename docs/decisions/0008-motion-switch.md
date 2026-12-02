# 0008 — Site motion switch instead of OS-only reduced motion

**What:** One switch, `html[data-motion]`. A saved choice (`localStorage mm_motion`) wins; without one the site follows the OS "Reduce motion" setting. A footer button and a Cmd+K action toggle it. In reduce mode the 3D scenes have no autoplay but still follow the visitor's drag, hover and stage clicks.

**Why:** With Reduce motion on (iOS/macOS, Windows "Animation effects" off, Android, Remote Desktop) the site froze every animation and most 3D input, so the owner saw "motion not working". The visitor needs a way to turn motion back on, and the OS default stays accessible.

**Rejected:** ignoring the OS setting (fails accessibility review); keeping OS-only (looks broken, can't be overridden).
