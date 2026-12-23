/**
 * One place that loads and registers GSAP. Only the home page imports this;
 * the /menu page ships without any animation library.
 */
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

let registered = false

/** Safe to call many times, and a no-op on the server. */
export function registerMotion() {
  if (registered || typeof window === 'undefined') return
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)
  gsap.defaults({ overwrite: 'auto' })
  ScrollTrigger.config({ ignoreMobileResize: true })
  registered = true
}

/** The media condition under which anything moves. */
export const MOTION_OK = '(prefers-reduced-motion: no-preference)'

export { gsap, ScrollTrigger, SplitText, useGSAP }
