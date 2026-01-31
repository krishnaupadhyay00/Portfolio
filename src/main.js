
import './style.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from '@studio-freight/lenis'
import SplitType from 'split-type'
import * as THREE from 'three'

gsap.registerPlugin(ScrollTrigger)

// --- Preloader ---
const counter = document.querySelector('.counter')
const preloader = document.querySelector('#preloader')
const blinds = document.querySelectorAll('.loader-blind')
const loaderContent = document.querySelector('.loader-content')

let loadWith = 0
let interval = setInterval(() => {
  loadWith += Math.floor(Math.random() * 5) + 1 // Slower, more varying increment
  if (loadWith > 100) loadWith = 100

  counter.innerText = loadWith

  if (loadWith === 100) {
    clearInterval(interval)

    const tl = gsap.timeline({
      onComplete: initAnimations // Start site animations after loader
    })

    // 1. Fade out number
    tl.to(loaderContent, {
      y: -50,
      opacity: 0,
      duration: 0.5,
      ease: 'power2.in'
    })

    // 2. Animate blinds away
    tl.to(blinds, {
      scaleY: 0,
      duration: 1.2,
      stagger: 0.05,
      ease: 'power4.inOut'
    }, "-=0.2")

    // 3. Remove preloader from DOM (optional, but good for perf)
    tl.set(preloader, { display: 'none' })
  }
}, 30)

// Wrap animations in a function to start later
function initAnimations() {
  // Hero Text Animation
  gsap.from('.trigger-hero-text .char', {
    y: 100,
    opacity: 0,
    stagger: 0.05,
    duration: 1,
    ease: 'power4.out'
  })

  gsap.to('.animate-fade-in-up', {
    y: 0,
    opacity: 1,
    duration: 1,
    stagger: 0.2,
    delay: 0.5
  })
}

// --- Smooth Scroll (Lenis) ---
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
})

function raf(time) {
  lenis.raf(time)
  requestAnimationFrame(raf)
}

requestAnimationFrame(raf)

// --- Custom Cursor ---
const cursorDot = document.querySelector('.cursor-dot')
const cursorOutline = document.querySelector('.cursor-outline')

window.addEventListener('mousemove', (e) => {
  const posX = e.clientX
  const posY = e.clientY

  // Dot follows immediately
  cursorDot.style.left = `${posX}px`
  cursorDot.style.top = `${posY}px`

  // Outline with slight delay
  cursorOutline.animate({
    left: `${posX}px`,
    top: `${posY}px`
  }, { duration: 500, fill: 'forwards' })
})

// --- Animations ---

// 1. Text Reveal Animation for Titles
const splitTypes = document.querySelectorAll('.separate-text')
splitTypes.forEach((char) => {
  new SplitType(char, { types: 'chars,words' })
})

// Hero Text Animation (Moved to initAnimations)

// 2. Reveal Sections on Scroll
const revealElements = document.querySelectorAll('.reveal-text')
revealElements.forEach(element => {
  gsap.fromTo(element,
    { autoAlpha: 0, y: 50 },
    {
      duration: 1,
      autoAlpha: 1,
      y: 0,
      scrollTrigger: {
        trigger: element,
        start: 'top 80%',
        end: 'bottom 20%',
        toggleActions: 'play none none reverse'
      }
    }
  )
})

// 3. Image Parallax
const bgImages = document.querySelectorAll('.project-item img')
bgImages.forEach(img => {
  gsap.to(img, {
    yPercent: 20,
    ease: 'none',
    scrollTrigger: {
      trigger: img.parentElement,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true
    }
  })
})

// --- Background (Simple Particles) ---
// This is a placeholder for a more complex Three.js scene
// Ideally we would move this to a separate file
function initThreeBG() {
  const container = document.getElementById('canvas-container')
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
  renderer.setSize(window.innerWidth, window.innerHeight)
  container.appendChild(renderer.domElement)

  // Create particles
  const geometry = new THREE.BufferGeometry()
  const particlesCount = 700;
  const posArray = new Float32Array(particlesCount * 3)

  for (let i = 0; i < particlesCount * 3; i++) {
    // Random positions spread out
    posArray[i] = (Math.random() - 0.5) * 15
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3))

  const material = new THREE.PointsMaterial({
    size: 0.02,
    color: 0xffffff,
    transparent: true,
    opacity: 0.5
  })

  const particlesMesh = new THREE.Points(geometry, material)
  scene.add(particlesMesh)

  camera.position.z = 3

  // Animation Loop
  const animate = () => {
    requestAnimationFrame(animate)
    particlesMesh.rotation.y += 0.0005
    particlesMesh.rotation.x += 0.0002
    renderer.render(scene, camera)
  }
  animate()

  // Handle Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight)
  })
}

initThreeBG()

// --- Magnetic Button Effect ---
const magneticBtns = document.querySelectorAll('.group')

magneticBtns.forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2

    // Simple tilt effect for cards
    gsap.to(btn, {
      duration: 0.3,
      x: x * 0.1,
      y: y * 0.1,
      rotationX: -y * 0.05,
      rotationY: x * 0.05,
      ease: 'power2.out'
    })
  })

  btn.addEventListener('mouseleave', () => {
    gsap.to(btn, {
      duration: 0.5,
      x: 0,
      y: 0,
      rotationX: 0,
      rotationY: 0,
      ease: 'elastic.out(1, 0.3)'
    })
  })
})

// --- Certificate Lightbox ---
const certificateCards = document.querySelectorAll('.certificate-card')
const modal = document.getElementById('certificate-modal')
const modalImage = document.getElementById('modal-image')
const closeModal = document.getElementById('close-modal')

certificateCards.forEach(card => {
  card.addEventListener('click', () => {
    const img = card.querySelector('img')
    modalImage.src = img.src
    modal.classList.remove('hidden')
    modal.classList.add('flex')
  })
})

closeModal.addEventListener('click', () => {
  modal.classList.add('hidden')
  modal.classList.remove('flex')
})

modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    modal.classList.add('hidden')
    modal.classList.remove('flex')
  }
})

// ESC key to close modal
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
    modal.classList.add('hidden')
    modal.classList.remove('flex')
  }
})
