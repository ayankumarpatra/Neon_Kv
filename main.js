const slideControls = document.querySelector('#slide-controls')
const slideButtons = slideControls.querySelectorAll('[data-slide]')
const slidePlayback = document.querySelector('#slide-playback')
const pauseIcon = slidePlayback.querySelector('[data-pause-icon]')
const playIcon = slidePlayback.querySelector('[data-play-icon]')
const slideImages = document.querySelectorAll('.hero-image')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const slideDuration = 5000

let activeSlide = 0
let rotationEnabled = !reducedMotion.matches
let rotationTimer

function showSlide(selected) {
    if (selected === activeSlide) return

    for (const [index, button] of slideButtons.entries()) {
        button.setAttribute('aria-pressed', String(index === selected))
        slideImages[index].classList.toggle('is-previous', index === activeSlide)
        slideImages[index].classList.toggle('is-visible', index === selected)
    }

    activeSlide = selected
}

function scheduleRotation() {
    clearTimeout(rotationTimer)

    if (rotationEnabled && !document.hidden) {
        rotationTimer = setTimeout(() => {
            showSlide((activeSlide + 1) % slideImages.length)
            scheduleRotation()
        }, slideDuration)
    }
}

function updatePlayback() {
    pauseIcon.toggleAttribute('hidden', !rotationEnabled)
    playIcon.toggleAttribute('hidden', rotationEnabled)
    slidePlayback.setAttribute('aria-label', rotationEnabled ? 'Pause automatic slides' : 'Play automatic slides')
    scheduleRotation()
}

for (const button of slideButtons) {
    button.addEventListener('click', () => {
        showSlide(Number(button.dataset.slide))
        scheduleRotation()
    })
}

slidePlayback.addEventListener('click', () => {
    rotationEnabled = !rotationEnabled
    updatePlayback()
})

reducedMotion.addEventListener('change', (event) => {
    rotationEnabled = !event.matches
    updatePlayback()
})

document.addEventListener('visibilitychange', scheduleRotation)
slideControls.hidden = false
updatePlayback()

const portfolioPreviews = document.querySelectorAll('.portfolio-preview')

for (const preview of portfolioPreviews) {
    preview.disabled = false
    preview.addEventListener('click', () => {
        const isPressed = preview.getAttribute('aria-pressed') === 'true'

        for (const otherPreview of portfolioPreviews) {
            otherPreview.setAttribute('aria-pressed', String(otherPreview === preview && !isPressed))
        }
    })
}

function downloadBrief(brief, filename) {
    const file = new Blob([brief.join('\n') + '\n'], { type: 'text/plain;charset=utf-8' })
    const downloadUrl = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = downloadUrl
    link.download = filename
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000)
}

const enquiryForm = document.querySelector('#enquiry-form')
const enquiryStatus = document.querySelector('#enquiry-status')

for (const input of enquiryForm.querySelectorAll('input[required]')) {
    input.addEventListener('input', () => {
        const onlyWhitespace = input.value.length > 0 && !input.value.trim()
        input.setCustomValidity(onlyWhitespace ? 'Enter a city or port.' : '')
    })
}

enquiryForm.addEventListener('input', () => {
    enquiryStatus.textContent = ''
})

enquiryForm.addEventListener('submit', (event) => {
    event.preventDefault()

    const fields = new FormData(enquiryForm)
    const cargo = fields.get('cargo').trim()
    const brief = [
        'Neon shipment enquiry brief',
        '',
        'Trade direction: ' + fields.get('direction'),
        'Origin: ' + fields.get('origin').trim(),
        'Destination: ' + fields.get('destination').trim(),
        'Transport mode: ' + fields.get('mode'),
    ]

    if (cargo) {
        brief.push('', 'Cargo details:', cargo)
    }

    downloadBrief(brief, 'neon-shipment-enquiry.txt')

    enquiryStatus.textContent = 'Download started. Keep the brief for your enquiry.'
})

enquiryForm.querySelector('button[type="submit"]').disabled = false

const siteHeader = document.querySelector('header')
const navLinks = [...siteHeader.querySelectorAll('nav .nav-label')]
const navTargets = [...new Set(navLinks.map(link => link.hash))]
    .map(hash => document.getElementById(hash.slice(1)))
let currentSection = 'home'
let navUpdatePending = false

function updateCurrentSection() {
    navUpdatePending = false
    const readingLine = siteHeader.getBoundingClientRect().bottom + 24
    let nextSection = 'home'
    let closestTop = -Infinity

    for (const target of navTargets) {
        const top = target.getBoundingClientRect().top
        if (top <= readingLine && top > closestTop) {
            nextSection = target.id
            closestTop = top
        }
    }

    if (nextSection === currentSection) return
    currentSection = nextSection

    for (const link of navLinks) {
        if (link.hash === '#' + currentSection) {
            link.setAttribute('aria-current', 'location')
        } else {
            link.removeAttribute('aria-current')
        }
    }
}

function scheduleNavUpdate() {
    if (navUpdatePending) return
    navUpdatePending = true
    requestAnimationFrame(updateCurrentSection)
}

window.addEventListener('scroll', scheduleNavUpdate, { passive: true })
window.addEventListener('resize', scheduleNavUpdate)
window.addEventListener('hashchange', scheduleNavUpdate)
scheduleNavUpdate()

const mobileMenu = document.querySelector('.mobile-menu')
mobileMenu.querySelector('nav').addEventListener('click', (event) => {
    if (event.target.closest('a')) mobileMenu.open = false
})

const businessEnquiryForm = document.querySelector('#business-enquiry-form')
const businessTopic = businessEnquiryForm.elements.topic
const businessStatus = document.querySelector('#business-enquiry-status')

for (const action of document.querySelectorAll('[data-business-topic]')) {
    action.addEventListener('click', () => {
        businessTopic.value = action.dataset.businessTopic
        businessStatus.textContent = ''
    })
}

for (const field of businessEnquiryForm.querySelectorAll('input[required], textarea[required]')) {
    field.addEventListener('input', () => {
        const onlyWhitespace = field.value.length > 0 && !field.value.trim()
        field.setCustomValidity(onlyWhitespace ? 'Enter a value for this field.' : '')
    })
}

businessEnquiryForm.addEventListener('input', () => {
    businessStatus.textContent = ''
})

businessEnquiryForm.addEventListener('submit', (event) => {
    event.preventDefault()

    const fields = new FormData(businessEnquiryForm)
    const email = fields.get('email').trim()
    const brief = [
        'Neon business enquiry brief',
        '',
        'Enquiry type: ' + businessTopic.selectedOptions[0].text,
        'Company: ' + fields.get('company').trim(),
    ]

    if (email) {
        brief.push('Work email: ' + email)
    }

    brief.push('', 'Enquiry details:', fields.get('details').trim())
    downloadBrief(brief, 'neon-business-enquiry.txt')
    businessStatus.textContent = 'Download started. Your brief is ready to share.'
})

businessEnquiryForm.querySelector('button[type="submit"]').disabled = false

