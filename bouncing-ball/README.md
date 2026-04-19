# Bouncing Sphere

A single-file JavaScript/Canvas animation of a bouncing red sphere with trails, gravity, and energy gain.

Open `index.html` in any browser to run it.

## Effects & where they live in the code

### Gravity
**Lines 27, 71** — A constant `GRAVITY` (0.4) is added to the ball's vertical velocity every frame, pulling it downward.

### Floor bounce with energy gain
**Lines 28, 80–86** — When the ball hits the floor, its vertical velocity is reversed and multiplied by `BOUNCE_ENERGY` (1.12), so each bounce is higher than the last. Velocity is capped at 28 (line 84) to keep things on-screen. Spark particles are spawned on impact (line 85).

### Fading trail
**Lines 42–44, 119–134** — An offscreen canvas stores the trail. Each frame, it's slightly faded with a translucent fill (line 120–121), then the newest trail segment is drawn on top (lines 124–133). The offscreen canvas is composited onto the main canvas at line 141, creating a long-lived trail that gradually disappears.

### Glowing trail near the ball
**Lines 143–156** — The most recent 30 trail points are re-drawn on the main canvas with increasing opacity and width, producing a bright orange glow that tapers off behind the ball.

### Bounce particles
**Lines 55–67 (spawn), 108–115 (update), 158–164 (draw)** — On each floor hit, 18 particles burst upward with random angles and speeds. They fade out over time via a `life` property and are removed when life reaches 0.

### 3D sphere shading
**Lines 173–184** — A radial gradient offset toward the top-left simulates light hitting a sphere, going from bright red (#ff6655) through mid-red (#dd2210) to dark (#880800).

### Specular highlight
**Lines 186–196** — A small white-to-transparent radial gradient in the upper-left of the ball mimics a glossy reflection.

### Ambient glow
**Lines 166–171** — A large radial gradient around the ball adds a soft red aura.

### Wall & ceiling collisions
**Lines 88–102** — The ball reverses direction on wall/ceiling contact. Ceiling dampens velocity by 0.7; walls by 0.95.

### Air friction
**Lines 29, 72** — Horizontal velocity is multiplied by `FRICTION` (0.999) each frame, slowly decelerating lateral movement.

## Tunable constants (line 26–30)

| Constant | Default | Description |
|---|---|---|
| `RADIUS` | 22 | Ball size in pixels |
| `GRAVITY` | 0.4 | Downward acceleration per frame |
| `BOUNCE_ENERGY` | 1.12 | Velocity multiplier on floor bounce (>1 = gains energy) |
| `FRICTION` | 0.999 | Horizontal velocity damping per frame |
| `TRAIL_FADE` | 0.03 | How quickly the trail fades (higher = faster fade) |
