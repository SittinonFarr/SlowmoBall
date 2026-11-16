// SlowMoBall — every tuning value lives here.
// Each entry: { value, min, max, step, label }. Game code reads tune.<name>.value
// every time it needs the number, so live sliders can change it under the game.
window.tune = {
  // Arena
  arenaRadius:       { value: 14,    min: 8,     max: 24,    step: 1,     label: "Arena radius" },
  throwerRingRadius: { value: 11,    min: 6,     max: 16,    step: 0.5,   label: "Thrower ring radius" },
  floorColor:        { value: 0x0b0e16, min: 0x000000, max: 0xffffff, step: 0x010101, label: "Floor color" },

  // Waves
  waveLength:        { value: 20,    min: 10,    max: 60,    step: 1,    label: "Seconds per wave" },
  waveBannerTime:    { value: 1.6,   min: 0.5,   max: 5,     step: 0.1,   label: "Wave banner seconds" },
  baseThrowers:       { value: 3,     min: 1,     max: 8,     step: 1,    label: "Throwers in wave 1" },
  throwersPerWave:    { value: 2,     min: 0,     max: 4,     step: 1,    label: "Throwers added per wave" },
  maxThrowers:        { value: 12,    min: 4,     max: 24,    step: 1,    label: "Most throwers" },

  // Throwing
  baseBallSpeed:      { value: 9,     min: 3,     max: 30,    step: 0.5,  label: "Ball speed in wave 1" },
  ballSpeedPerWave:   { value: 1.2,   min: 0,     max: 6,     step: 0.1,  label: "Ball speed added per wave" },
  maxBallSpeed:       { value: 26,    min: 10,    max: 40,    step: 0.5,  label: "Ball speed cap" },
  baseThrowCooldown:  { value: 2.6,   min: 0.5,   max: 8,     step: 0.1,  label: "Seconds between throws, wave 1" },
  cooldownPerWave:    { value: 0.18,  min: 0,     max: 1,     step: 0.02, label: "Cooldown shaved per wave" },
  minThrowCooldown:   { value: 0.7,   min: 0.2,   max: 2,     step: 0.05, label: "Cooldown floor" },
  telegraphTime:      { value: 0.45,  min: 0.15,  max: 1.5,   step: 0.05, label: "Thrower wind-up seconds" },
  aimLead:            { value: 0.5,   min: 0,     max: 1,     step: 0.05, label: "How much throws predict your dodge" },
  aimSpread:          { value: 0.35,  min: 0,     max: 2,     step: 0.05, label: "Throw inaccuracy" },

  // Balls, hits, grazes
  ballRadius:         { value: 0.45,  min: 0.2,   max: 1,     step: 0.05, label: "Ball radius" },
  hitRadius:          { value: 0.8,   min: 0.4,   max: 2,     step: 0.05, label: "Hit radius on the player" },
  grazeRadius:        { value: 1.6,   min: 0.8,   max: 4,     step: 0.1,  label: "Graze radius" },
  grazeRefill:        { value: 0.12,  min: 0,     max: 0.5,   step: 0.01, label: "Slow-mo meter refilled per graze" },
  trailLength:        { value: 0.5,   min: 0.1,   max: 1.5,   step: 0.05, label: "Ball trail, in seconds of flight" },

  // Slow motion
  meterMax:           { value: 1,     min: 0.5,   max: 2,     step: 0.05, label: "Slow-mo meter size" },
  meterDrain:         { value: 0.25,  min: 0.05,  max: 1,     step: 0.01, label: "Meter drain per second held" },
  meterRegen:         { value: 0.06,  min: 0,     max: 0.3,   step: 0.005, label: "Meter refill per second" },
  slowmoScale:        { value: 0.25,  min: 0.05,  max: 0.8,   step: 0.05, label: "Time scale while held" },
  slowmoLerp:         { value: 8,     min: 2,     max: 20,    step: 1,    label: "Slow-mo ease speed" },
  promptTime:         { value: 6,     min: 2,     max: 20,    step: 1,    label: "Seconds the slow-mo prompt shows" },

  // Dodging
  dodgeImpulse:       { value: 11,    min: 4,     max: 24,    step: 0.5,  label: "Dodge-step strength" },
  dodgeFriction:      { value: 6,     min: 1,     max: 14,    step: 0.5,  label: "Dodge slide decay" },
  centerSpring:       { value: 2.2,   min: 0,     max: 8,     step: 0.2,  label: "Pull back to center" },
  maxOffset:          { value: 3.2,   min: 1,     max: 6,     step: 0.1,  label: "Farthest a dodge takes you" },

  // Camera
  cameraDistance:     { value: 7,    min: 3,     max: 14,    step: 0.5,  label: "Camera distance" },
  cameraHeight:       { value: 3.4,   min: 1,     max: 8,     step: 0.2,  label: "Camera height" },
  mouseSensitivity:   { value: 0.0032, min: 0.0005, max: 0.01, step: 0.0005, label: "Mouse look speed" },

  // Engine
  fixedStep:          { value: 1/60,  min: 1/120, max: 1/30,  step: 1/120, label: "Fixed step (seconds)" }
};
