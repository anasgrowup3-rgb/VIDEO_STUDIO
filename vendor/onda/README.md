# Onda components adapted for VIDEO_STUDIO

Upstream: https://github.com/degueba/onda
Pinned commit: 3c814051269597b31fee1603bef7ccfb93d091b6
License: MIT (see LICENSE).

Adapted components: BlurReveal and CameraShake. Their source behavior is implemented as Remotion components under src/remotion/effects. Only React and Remotion runtime APIs are used; no Onda package or additional runtime dependency is installed.

Upstream source paths: registry/components/blur-reveal/BlurReveal.tsx and registry/components/camera-shake/CameraShake.tsx. Both are applied in the existing EditorVideo composition and covered by render:resource-pack-smoke.
