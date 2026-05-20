<template>
  <div class="bg-primary-950">
    <section
      class="relative min-h-dvh px-6 text-white selection:bg-primary-500/30"
    >
      <!-- Animated background -->
      <div class="pointer-events-none absolute inset-0 overflow-hidden">
        <div class="landing-orb landing-orb--1" />
        <div class="landing-orb landing-orb--2" />
        <div class="landing-orb landing-orb--3" />
        <div class="landing-grid" />
      </div>

      <!-- Pulse waves -->
      <div
        class="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div class="landing-pulse-ring landing-pulse-ring--1" />
        <div class="landing-pulse-ring landing-pulse-ring--2" />
        <div class="landing-pulse-ring landing-pulse-ring--3" />
      </div>

      <!-- Orbital system -->
      <div
        class="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div class="landing-orbit landing-orbit--1">
          <span class="landing-orbit-dot" />
        </div>
        <div class="landing-orbit landing-orbit--2">
          <span class="landing-orbit-dot" />
        </div>
        <div class="landing-orbit landing-orbit--3">
          <span class="landing-orbit-dot" />
        </div>
      </div>

      <!-- Floating particles -->
      <div class="pointer-events-none absolute inset-0 overflow-hidden">
        <span
          v-for="i in 20"
          :key="i"
          class="landing-particle"
          :style="{ '--p': i }"
        />
      </div>

      <!-- Content -->
      <div
        class="relative z-10 mx-auto max-w-2xl flex flex-col items-center text-center"
      >
        <!-- Header -->
        <div class="pt-10 sm:pt-14 lg:pt-16">
          <div class="landing-logo-wrapper mb-3 sm:mb-4 flex justify-center">
            <div class="relative flex items-center justify-center">
              <div class="landing-logo-glow" />
              <img
                src="/images/logo-white.png"
                alt="MarketPal"
                width="160"
                height="160"
                class="relative z-2 h-14 w-14 drop-shadow-[0_0_40px_rgba(27,74,174,0.5)] sm:h-18 sm:w-18 lg:h-20 lg:w-20"
              />
            </div>
          </div>

          <h1
            class="mb-1 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl"
          >
            MarketPal
          </h1>

          <p class="text-sm font-medium text-primary-200/50 sm:text-base">
            {{ $t("landing.tagline") }}
          </p>

          <div class="landing-line mt-3 sm:mt-4 mx-auto" />
        </div>

        <!-- Auth card -->
        <div class="mt-6 sm:mt-8 flex justify-center w-full">
          <LandingAuthCard />
        </div>

        <!-- Pricing -->
        <div class="mt-8 sm:mt-10 w-full pb-10 sm:pb-14">
          <LandingPricing />
        </div>
      </div>

      <!-- Footer -->
      <div class="relative z-10 pb-6 text-center">
        <p class="text-xs text-primary-200/20">
          &copy; {{ new Date().getFullYear() }} MarketPal
        </p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: "landing",
});

useHead({
  title: "MarketPal – Průvodce světem investic",
  titleTemplate: "",
  meta: [{ name: "theme-color", content: "#040D1A" }],
});
</script>

<style scoped>
/* ===== Background orbs ===== */
.landing-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(120px);
  opacity: 0.12;
}

.landing-orb--1 {
  width: 500px;
  height: 500px;
  background: var(--color-primary-500);
  top: -200px;
  right: -100px;
  animation: orb-float 20s ease-in-out infinite;
}

.landing-orb--2 {
  width: 400px;
  height: 400px;
  background: var(--color-primary-700);
  bottom: -150px;
  left: -100px;
  animation: orb-float 25s ease-in-out infinite reverse;
}

.landing-orb--3 {
  width: 300px;
  height: 300px;
  background: var(--color-primary-400);
  top: 40%;
  left: 50%;
  transform: translateX(-50%);
  animation: orb-float 18s ease-in-out infinite 5s;
}

/* ===== Grid overlay ===== */
.landing-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(27, 74, 174, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(27, 74, 174, 0.04) 1px, transparent 1px);
  background-size: 60px 60px;
  mask-image: radial-gradient(ellipse at center, black 20%, transparent 65%);
}

/* ===== Pulse rings ===== */
.landing-pulse-ring {
  position: absolute;
  border-radius: 50%;
  border: 1px solid var(--color-primary-500);
  opacity: 0;
  width: 100px;
  height: 100px;
  animation: pulse-expand 4s cubic-bezier(0, 0.4, 0.6, 1) infinite;
}
.landing-pulse-ring--2 {
  animation-delay: 1.3s;
}
.landing-pulse-ring--3 {
  animation-delay: 2.6s;
}

/* ===== Orbital system ===== */
.landing-orbit {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(27, 74, 174, 0.08);
}
.landing-orbit--1 {
  width: 200px;
  height: 200px;
  transform: rotateX(70deg) rotateZ(15deg);
  animation: orbit-spin 8s linear infinite;
}
.landing-orbit--2 {
  width: 300px;
  height: 300px;
  transform: rotateX(65deg) rotateZ(-30deg);
  animation: orbit-spin 14s linear infinite reverse;
}
.landing-orbit--3 {
  width: 420px;
  height: 420px;
  transform: rotateX(72deg) rotateZ(60deg);
  animation: orbit-spin 22s linear infinite;
}

.landing-orbit-dot {
  position: absolute;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--color-primary-400);
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  box-shadow: 0 0 8px 2px rgba(27, 74, 174, 0.5);
}
.landing-orbit--1 .landing-orbit-dot {
  width: 4px;
  height: 4px;
  background: var(--color-primary-300);
}
.landing-orbit--3 .landing-orbit-dot {
  width: 6px;
  height: 6px;
}

/* ===== Floating particles ===== */
.landing-particle {
  position: absolute;
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: var(--color-primary-400);
  opacity: 0;
  left: calc(5% + (var(--p) * 4.7%) + (var(--p) * var(--p) * 0.1%));
  top: calc(8% + (var(--p) * 3.9%) + (var(--p) * var(--p) * 0.15%));
  animation: particle-drift calc(6s + var(--p) * 0.4s) ease-in-out infinite;
  animation-delay: calc(var(--p) * 0.7s);
}
.landing-particle:nth-child(odd) {
  left: calc(90% - (var(--p) * 3.8%));
  top: calc(85% - (var(--p) * 3.5%));
}
.landing-particle:nth-child(3n) {
  width: 3px;
  height: 3px;
  background: var(--color-primary-300);
}

/* ===== Logo ===== */
.landing-logo-wrapper {
  animation: logo-float 6s ease-in-out infinite;
}
.landing-logo-glow {
  position: absolute;
  inset: -16px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(27, 74, 174, 0.35) 0%,
    transparent 70%
  );
  animation: glow-pulse 4s ease-in-out infinite;
}

/* ===== Animated line ===== */
.landing-line {
  height: 2px;
  width: 0;
  background: linear-gradient(
    90deg,
    transparent,
    var(--color-primary-500),
    transparent
  );
  animation: line-expand 2s ease-out 0.3s forwards;
}

/* ===== Discord button ===== */
.landing-discord-btn {
  --color-primary-500: #5865f2;
  --color-primary-600: #4752c4;
  box-shadow:
    0 0 30px 4px rgba(88, 101, 242, 0.3),
    0 0 80px 8px rgba(88, 101, 242, 0.1);
  transition:
    box-shadow 0.3s ease,
    transform 0.3s ease;
}
.landing-discord-btn:hover {
  box-shadow:
    0 0 40px 8px rgba(88, 101, 242, 0.45),
    0 0 100px 12px rgba(88, 101, 242, 0.15);
  transform: translateY(-1px);
}

/* ===== Keyframes ===== */
@keyframes orb-float {
  0%,
  100% {
    transform: translate(0, 0) scale(1);
  }
  33% {
    transform: translate(30px, -25px) scale(1.05);
  }
  66% {
    transform: translate(-25px, 20px) scale(0.95);
  }
}
@keyframes pulse-expand {
  0% {
    width: 100px;
    height: 100px;
    opacity: 0.25;
  }
  100% {
    width: 600px;
    height: 600px;
    opacity: 0;
  }
}
@keyframes orbit-spin {
  from {
    transform: rotateX(70deg) rotateZ(var(--rz, 15deg)) rotate(0deg);
  }
  to {
    transform: rotateX(70deg) rotateZ(var(--rz, 15deg)) rotate(360deg);
  }
}
.landing-orbit--1 {
  --rz: 15deg;
}
.landing-orbit--2 {
  --rz: -30deg;
}
.landing-orbit--3 {
  --rz: 60deg;
}
@keyframes particle-drift {
  0% {
    opacity: 0;
    transform: translate(0, 0) scale(0.5);
  }
  15% {
    opacity: 0.6;
  }
  50% {
    opacity: 0.3;
    transform: translate(calc((50vw - 100%) * 0.3), calc((50vh - 100%) * 0.3))
      scale(1);
  }
  85% {
    opacity: 0.5;
  }
  100% {
    opacity: 0;
    transform: translate(calc((50vw - 100%) * 0.6), calc((50vh - 100%) * 0.6))
      scale(0.3);
  }
}
@keyframes logo-float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}
@keyframes glow-pulse {
  0%,
  100% {
    opacity: 0.5;
    transform: scale(1);
  }
  50% {
    opacity: 1;
    transform: scale(1.15);
  }
}
@keyframes line-expand {
  from {
    width: 0;
  }
  to {
    width: 160px;
  }
}

/* ===== Desktop scaling ===== */
@media (min-width: 1024px) {
  .landing-orb--1 {
    width: 800px;
    height: 800px;
  }
  .landing-orb--2 {
    width: 700px;
    height: 700px;
  }
  .landing-orb--3 {
    width: 500px;
    height: 500px;
  }
  .landing-logo-glow {
    inset: -24px;
  }
  .landing-orbit--1 {
    width: 280px;
    height: 280px;
  }
  .landing-orbit--2 {
    width: 420px;
    height: 420px;
  }
  .landing-orbit--3 {
    width: 580px;
    height: 580px;
  }
  .landing-pulse-ring {
    width: 140px;
    height: 140px;
  }
  .landing-particle {
    width: 2.5px;
    height: 2.5px;
  }
  .landing-particle:nth-child(3n) {
    width: 4px;
    height: 4px;
  }
  .landing-line {
    animation-name: line-expand-lg;
  }
  @keyframes pulse-expand {
    0% {
      width: 140px;
      height: 140px;
      opacity: 0.25;
    }
    100% {
      width: 900px;
      height: 900px;
      opacity: 0;
    }
  }
  @keyframes line-expand-lg {
    from {
      width: 0;
    }
    to {
      width: 240px;
    }
  }
}
@media (min-width: 1280px) {
  .landing-orb--1 {
    width: 1000px;
    height: 1000px;
  }
  .landing-orb--2 {
    width: 800px;
    height: 800px;
  }
  .landing-orb--3 {
    width: 600px;
    height: 600px;
  }
  .landing-logo-glow {
    inset: -32px;
  }
  .landing-orbit--1 {
    width: 320px;
    height: 320px;
  }
  .landing-orbit--2 {
    width: 500px;
    height: 500px;
  }
  .landing-orbit--3 {
    width: 700px;
    height: 700px;
  }
  .landing-orbit--3 .landing-orbit-dot {
    width: 7px;
    height: 7px;
  }
}
</style>
