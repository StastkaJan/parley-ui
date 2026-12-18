import type { Messages } from "./en"

export const cs: Messages = {
  common: {
    close: "Zavřít",
    loading: "Načítání",
  },
  alert: {
    info: "Poznámka",
    success: "Úspěch",
    warning: "Upozornění",
    danger: "Chyba",
  },
  button: {
    loading: "Načítání",
  },
  field: {
    requiredMark: "*",
  },
  dialog: {
    close: "Zavřít",
  },
  popover: {
    close: "Zavřít",
  },
  drawer: {
    close: "Zavřít",
  },
  toast: {
    close: "Zavřít",
    region: "Oznámení",
  },
  passwordInput: {
    show: "Zobrazit heslo",
  },
  spinner: {
    label: "Načítání",
  },
  breadcrumb: {
    label: "Drobečková navigace",
  },
  pagination: {
    label: "Stránkování",
    previous: "Předchozí stránka",
    next: "Další stránka",
    page: (page) => `Stránka ${page}`,
  },
  formValidation: {
    summaryTitle: "Vyskytl se problém",
    valueMissing: (label) => `Pole ${label} je povinné`,
    invalid: (label) => `Pole ${label} není platné`,
  },
}
