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
  slider: {
    start: "Minimum",
    end: "Maximum",
  },
  numberField: {
    increment: "Increase",
    decrement: "Decrease",
    tooHigh: (max: string) => `Enter ${max} or less`,
    tooLow: (min: string) => `Enter ${min} or more`,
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
    required: "Choose an option from the list",
  },
  select: {
    placeholder: "Select an option",
  },
  breadcrumb: {
    label: "Breadcrumb",
  },
  pagination: {
    label: "Pagination",
    previous: "Previous page",
    next: "Next page",
    page: (page: number) => `Page ${page}`,
  },
  formValidation: {
    summaryTitle: "There is a problem",
    valueMissing: (label: string) => `${label} is required`,
    invalid: (label: string) => `${label} is not valid`,
    custom: (label: string, message: string) => `${label}: ${message}`,
  },
}

export type Messages = typeof en
