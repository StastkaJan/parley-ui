export const en = {
  common: {
    close: "Close",
    loading: "Loading",
  },
  alert: {
    info: "Note",
    success: "Success",
    warning: "Warning",
    danger: "Error",
  },
  button: {
    loading: "Loading",
  },
  field: {
    requiredMark: "*",
  },
  dialog: {
    close: "Close",
  },
  popover: {
    close: "Close",
  },
  drawer: {
    close: "Close",
  },
  toast: {
    close: "Close",
    region: "Notifications",
  },
  passwordInput: {
    show: "Show password",
  },
  spinner: {
    label: "Loading",
  },
  combobox: {
    toggle: "Show suggestions",
    clear: "Clear value",
    empty: "No results",
    results: (count: number) => (count === 1 ? "1 result" : `${count} results`),
    highlighted: (label: string, selected: boolean) => (selected ? `${label}, selected` : label),
  },
  select: {
    placeholder: "Select an option",
  },
}

export type Messages = typeof en
