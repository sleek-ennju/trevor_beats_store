"use client";

import { motion, useReducedMotion } from "framer-motion";

export function LogoMark() {
  const reduceMotion = useReducedMotion();

  const baseTransition = {
    ease: [0.22, 1, 0.36, 1] as const,
  };

  return (
    <div className="relative flex items-center justify-center">
      {/* soft background aura */}
      <motion.div
        aria-hidden="true"
        className="absolute h-44 w-44 rounded-full bg-primary/20 blur-3xl"
        animate={
          reduceMotion
            ? { opacity: 0.26, scale: 1 }
            : {
                opacity: [0.18, 0.34, 0.24],
                scale: [0.94, 1.06, 1],
              }
        }
        transition={{
          duration: 2,
          repeat: reduceMotion ? 0 : Infinity,
          repeatType: "mirror",
          ease: "easeInOut",
        }}
      />

      {/* tighter logo glow */}
      <motion.div
        aria-hidden="true"
        className="absolute h-28 w-28 rounded-full bg-primary/25 blur-2xl"
        animate={
          reduceMotion
            ? { opacity: 0.24, scale: 1 }
            : {
                opacity: [0.18, 0.3, 0.22],
                scale: [0.96, 1.04, 1],
              }
        }
        transition={{
          duration: 1.4,
          repeat: reduceMotion ? 0 : Infinity,
          repeatType: "mirror",
          ease: "easeInOut",
        }}
      />

      {/* outer ring pulse */}
      <motion.div
        aria-hidden="true"
        className="absolute h-32 w-32 rounded-full border border-primary/35"
        initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
        animate={reduceMotion ? { opacity: 0.5, scale: 1 } : { opacity: 0.62, scale: 1 }}
        transition={{ duration: 0.45, delay: 0.12, ...baseTransition }}
        style={{
          boxShadow: "0 0 24px rgba(30,166,84,0.18)",
        }}
      />

      <motion.svg
        viewBox="0 -45 504 530"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 h-28 w-28 text-white md:h-32 md:w-32"
        role="img"
        aria-label="Trevor Beats logo"
        initial={
          reduceMotion
            ? false
            : {
                opacity: 0,
                scale: 0.9,
                filter: "blur(10px)",
              }
        }
        animate={
          reduceMotion
            ? { opacity: 1, scale: 1, filter: "blur(0px)" }
            : { opacity: 1, scale: 1, filter: "blur(0px)" }
        }
        transition={{ duration: 0.45, ...baseTransition }}
        style={{
          filter:
            "drop-shadow(0 0 6px rgba(255,255,255,0.08)) drop-shadow(0 0 14px rgba(30,166,84,0.28)) drop-shadow(0 0 28px rgba(30,166,84,0.18))",
        }}
      >
        <motion.g
          initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={reduceMotion ? { opacity: 1, scale: 1 } : { opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.08, ...baseTransition }}
          style={{ originX: "50%", originY: "50%" }}
          fill="currentColor"
          fillRule="nonzero"
        >
          <path d="M247.28 -44.27c69.5,0 132.45,26.24 178.04,68.66 45.7,42.51 73.96,101.27 73.96,166.18 0,64.92 -28.27,123.68 -73.96,166.19 -45.59,42.42 -108.54,68.65 -178.04,68.65 -69.49,0 -132.44,-26.23 -178.03,-68.65 -45.7,-42.51 -73.96,-101.27 -73.96,-166.19 0,-64.91 28.26,-123.67 73.96,-166.18 45.59,-42.42 108.54,-68.66 178.03,-68.66zm170.39 76.88c-43.58,-40.54 -103.82,-65.61 -170.39,-65.61 -66.57,0 -126.8,25.07 -170.38,65.61 -43.47,40.45 -70.36,96.29 -70.36,157.96 0,61.68 26.89,117.53 70.36,157.97 43.58,40.54 103.81,65.61 170.38,65.61 66.57,0 126.81,-25.07 170.39,-65.61 43.47,-40.44 70.35,-96.29 70.35,-157.97 0,-61.67 -26.89,-117.52 -70.35,-157.96z" />
          <path d="M247.28 -20.56c62.57,0 119.22,23.61 160.24,61.78 41.08,38.21 66.49,91.02 66.49,149.35 0,58.34 -25.41,111.15 -66.49,149.36 -41.02,38.17 -97.68,61.77 -160.24,61.77 -62.56,0 -119.21,-23.6 -160.24,-61.77 -41.07,-38.22 -66.48,-91.02 -66.48,-149.36 0,-58.33 25.41,-111.14 66.49,-149.36 41.02,-38.16 97.67,-61.77 160.23,-61.77l0 0zm156.42 65.89c-40.02,-37.23 -95.32,-60.26 -156.42,-60.26 -61.09,0 -116.4,23.03 -156.41,60.26 -39.96,37.18 -64.68,88.53 -64.68,145.24 0,56.72 24.72,108.07 64.68,145.25 40.02,37.23 95.32,60.26 156.42,60.26 61.09,0 116.4,-23.03 156.41,-60.26 39.96,-37.18 64.68,-88.53 64.68,-145.25 0,-56.71 -24.72,-108.06 -64.68,-145.24l0 0z" />
        </motion.g>

        <motion.g
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 8, scale: 0.96, filter: "blur(8px)" }
          }
          animate={
            reduceMotion
              ? { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
              : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
          }
          transition={{ duration: 0.55, delay: 0.28, ...baseTransition }}
          style={{ originX: "50%", originY: "50%" }}
          fill="currentColor"
        >
          <path d="M114.46 41.1c0,0 -17.43,10.54 -28.78,27.17 -11.36,16.62 -13.59,24.12 -13.59,24.12 0,0 76.02,-25.14 169.47,-33.45 93.44,-8.31 141.28,-15.2 141.28,-15.2l-268.38 -2.63 0 -0.01z" />
          <path d="M228.71 12.41l-5.73 23.99c0,0 40.79,0.14 41.59,-0.13 0.8,-0.27 4.79,-7.6 12.66,-15.33 7.86,-7.73 8.8,-8.39 8.8,-8.39l-57.32 -0.13 0 -0.01z" />
          <path d="M209.94 69.36c0,0 -36.77,74.62 -46.69,125.83 -9.92,51.21 -1.34,74.27 4.56,87.68 5.9,13.4 12.87,21.71 -1.88,35.12 -14.75,13.41 -35.93,28.69 -35.93,28.69 0,0 55.24,9.38 123.61,6.17 68.37,-3.22 139.69,-32.18 154.17,-83.12 14.48,-50.95 -29.22,-76.69 -29.22,-76.69 0,0 -7.52,4.8 -12.85,6.63 -5.34,1.83 -11.06,2.05 -11.06,2.05 0,0 46.11,48.08 -15.85,88.05 -75.14,48.47 -151.99,-14.81 -90.27,-88.35 14.18,-16.89 50.88,-31.02 69.88,-22.96l18.24 -18.78c0,0 -49.2,-12.54 -84.08,3.83 -34.87,16.37 -50.16,43.19 -50.16,43.19l-4.83 9.92c0,0 4.3,-32.4 23.07,-83.54 18.77,-51.14 27.72,-66.84 27.72,-66.84l-38.42 3.12 -0.01 0z" />
          <path d="M146.2 242.33c1.87,31.51 20.54,56.26 20.54,56.26 0,0 -17.03,-37.59 -14.93,-65.36 2.1,-27.78 24.04,-109.68 24.04,-109.68 -12.73,32.46 -31.52,87.17 -29.65,118.78l0 0z" />
        </motion.g>

        <motion.g
          initial={
            reduceMotion
              ? false
              : { opacity: 0, scale: 0.98, filter: "blur(6px)" }
          }
          animate={
            reduceMotion
              ? { opacity: 1, scale: 1, filter: "blur(0px)" }
              : { opacity: 1, scale: 1, filter: "blur(0px)" }
          }
          transition={{ duration: 0.4, delay: 0.52, ...baseTransition }}
          style={{ originX: "50%", originY: "50%" }}
          fill="currentColor"
        >
          <path d="M285.58 240.4c1.04,-6.86 3.14,-7.41 5.64,-11.6 -11.7,-0.23 -19.02,1.86 -22.81,10.68 -8.72,-1.34 -15.35,-1.77 -17.3,7.06 8.45,-1.18 10.03,3.06 13.8,6.82 10.71,10.7 26.83,19.21 42.77,17.02 -0.03,-0.03 -0.06,-0.05 -0.09,-0.08 -2.77,-0.85 -7.39,-2.43 -7.39,-2.43 0,0 -0.62,0.38 2.49,-0.76 1.37,-0.51 2.26,-1.3 2.83,-2.03 -0.03,-0.1 -0.06,-0.19 -0.1,-0.27 -5.4,0.39 -8.68,-0.6 -12.45,-2.37 6.67,-5.9 10.31,-1.67 13.76,-14.99 2.16,-8.38 5.56,-12.86 10.71,-17.06 -19.8,-5.86 -27.02,5.92 -31.86,10.01l0 0z" />
          <path d="M279.74 138.17c0,0 33.61,-21.94 64.76,-13.97 31.15,7.98 31.46,46.96 3.22,61.23 -28.23,14.27 -43.58,15.81 -43.58,15.81 0,0 41.59,5.06 72.43,-15.81 30.85,-20.87 23.94,-55.4 0.46,-68.75 -23.48,-13.35 -69.51,-17.49 -97.29,21.49l0 0z" />
          <path d="M290.95 118.5c0,0 26.37,-32.77 73.09,-18.23 46.72,14.55 38.19,53.21 38.19,53.21 0,0 -0.37,-30.33 -22.38,-42.04 -36.25,-19.29 -61,-11.61 -88.9,7.06z" />
          <path d="M247.3 159.32c0,0 6.97,-5.45 19.27,-7.66 12.3,-2.2 23.68,-1.74 23.68,-1.74 0,0 -26.12,3.02 -42.95,9.4z" />
          <path d="M362.4 225.71c-2,27.88 -16.56,55.57 -44.26,65.39 0,0 49.95,-11.17 44.26,-65.39z" />
          <path d="M236.94 252.62c1.01,-13.94 5.15,-27.84 12.5,-39.47 7.35,-11.63 17.92,-21.01 31.77,-25.91 0,0 -49.95,11.16 -44.27,65.38z" />
          <path d="M323.86 130.36c1.41,-0.11 22.31,-1.52 32.2,10.09 9.9,11.61 1.21,29.38 1.21,29.38 0,0 12.02,-35.74 -33.41,-39.47z" />
        </motion.g>
         
        </motion.svg>

        <motion.div
          aria-hidden="true"
          className="absolute h-20 w-20 rounded-full bg-white/8 blur-xl"
          animate={
            reduceMotion
              ? { opacity: 0.3 }
              : {
                  opacity: [0.18, 0.34, 0.24],
                  scale: [0.96, 1.04, 1],
                }
          }
          transition={{
            duration: 1.5,
            repeat: reduceMotion ? 0 : Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
            delay: 0.14,
          }}
        />
    </div>
  );
}