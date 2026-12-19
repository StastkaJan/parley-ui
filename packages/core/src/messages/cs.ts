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
  slider: {
    start: "Minimum",
    end: "Maximum",
  },
  numberField: {
    increment: "Zvýšit",
    decrement: "Snížit",
    tooHigh: (max) => `Zadejte nejvýše ${max}`,
    tooLow: (min) => `Zadejte alespoň ${min}`,
  },
  spinner: {
    label: "Načítání",
  },
  combobox: {
    toggle: "Zobrazit návrhy",
    clear: "Vymazat hodnotu",
    empty: "Žádné výsledky",
    results: (count) =>
      count === 1 ? "1 výsledek" : count >= 2 && count <= 4 ? `${count} výsledky` : `${count} výsledků`,
    highlighted: (label, selected) => (selected ? `${label}, vybráno` : label),
    required: "Vyberte možnost ze seznamu",
  },
  select: {
    placeholder: "Vyberte možnost",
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
    custom: (label, message) => `${label}: ${message}`,
  },
}
