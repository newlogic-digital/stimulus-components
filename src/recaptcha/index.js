import { Controller } from '@hotwired/stimulus'
import { importScript } from '@newlogic-digital/utils-js'

export const defineIntersectionObserver = (controller, options = {}) => {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) controller.intersectCallback?.(entry)
  }, options)

  observer.observe(controller.element)

  return observer
}

export class ReCaptcha extends Controller {
  static values = {
    api: String,
    action: String,
    url: {
      default: 'https://www.google.com/recaptcha/enterprise.js?render={apikey}',
    },
  }

  connect() {
    importScript(this.urlValue.replace('{apikey}', this.apiValue))
  }

  execute(event) {
    if (event?.detail?.recaptchaExecuted) return

    window.grecaptcha.enterprise.ready(async () => {
      this.element.gtoken.value = await window.grecaptcha.enterprise.execute(this.apiValue, { action: this.actionValue ?? 'form' })
      this.element.dispatchEvent(new CustomEvent('submit', { cancelable: true, detail: { recaptchaExecuted: true } }))
    })
  }
}

export class ReCaptchaLazy extends Controller {
  static values = {
    api: String,
    action: String,
    url: {
      default: 'https://www.google.com/recaptcha/enterprise.js?render={apikey}',
    },
  }

  connect() {
    this.observer = defineIntersectionObserver(this, { threshold: 0.1 })
  }

  disconnect() {
    this.observer.disconnect()
  }

  intersectCallback(entry) {
    if (!entry.isIntersecting) return

    this.observer.disconnect()

    importScript(this.urlValue.replace('{apikey}', this.apiValue))
  }

  execute(event) {
    if (event?.detail?.recaptchaExecuted) return

    window.grecaptcha.enterprise.ready(async () => {
      this.element.gtoken.value = await window.grecaptcha.enterprise.execute(this.apiValue, { action: this.actionValue ?? 'form' })
      this.element.dispatchEvent(new CustomEvent('submit', { cancelable: true, detail: { recaptchaExecuted: true } }))
    })
  }
}
