import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";

// ESLint reads the code and points out likely mistakes. Run it with: npm run lint
export default [
  { ignores: ["dist"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: globals.node },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          // A name that starts with _ means "I know this isn't used"
          argsIgnorePattern: "^_",
          // Allow taking fields out of an object just to leave them behind,
          // like the password in profileController
          ignoreRestSiblings: true,
        },
      ],
    },
  },
];
