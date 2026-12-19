/** @type {import("stylelint").Config} */
const config = {
  extends: ["stylelint-config-standard"],
  plugins: [
    "stylelint-declaration-strict-value",
    "stylelint-use-logical-spec",
    "stylelint-plugin-use-baseline",
  ],
  rules: {
    "color-no-hex": true,
    "import-notation": "string",
    "color-named": "never",
    "function-disallowed-list": ["/^(oklch|oklab|rgba?|hsla?|lab|lch|hwb|color)$/"],
    "unit-disallowed-list": [
      ["px"],
      {
        ignoreProperties: { px: ["/^border/", "/^outline-width$/", "/^box-shadow$/"] },
        ignoreMediaFeatureNames: { px: ["/.*/"] },
      },
    ],
    "scale-unlimited/declaration-strict-value": [
      [
        "/color$/",
        "background",
        "fill",
        "stroke",
        "z-index",
        "background-color",
        "border-color",
        "outline-color",
      ],
      {
        ignoreValues: [
          "currentcolor",
          "transparent",
          "inherit",
          "initial",
          "unset",
          "auto",
          "none",
          "Canvas",
          "CanvasText",
          "ButtonText",
          "ButtonFace",
          "Highlight",
          "HighlightText",
          "GrayText",
          "LinkText",
          "Field",
          "FieldText",
        ],
      },
    ],
    "liberty/use-logical-spec": ["always", { except: ["float", "/^overflow/"] }],
    "plugin/use-baseline": [true, { available: 2025 }],
    "selector-class-pattern": "^(parley-[a-z0-9-]+|[a-z][a-z0-9-]*)$",
    "custom-property-pattern": null,
    "keyframes-name-pattern": "^parley-[a-z0-9-]+$",
    "declaration-block-no-redundant-longhand-properties": null,
    "custom-property-empty-line-before": null,
    "value-keyword-case": ["lower", { ignoreProperties: ["/^--parley-font-family/", "font-family"] }],
    "no-descending-specificity": null,
  },
  overrides: [
    {
      files: ["**/tokens.css"],
      rules: {
        "color-no-hex": null,
        "unit-disallowed-list": null,
        "scale-unlimited/declaration-strict-value": null,
        "function-disallowed-list": null,
      },
    },
  ],
}

export default config
