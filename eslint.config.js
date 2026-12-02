
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),

  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },

  // The authoring studio is a separate entry. Nothing else may import it, so
  // no studio code reaches the student app's bundle.
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/studio/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/studio', '@/studio/**', '**/studio', '**/studio/**'],
              message: 'Only src/studio/ may import studio code.',
            },
          ],
        },
      ],
    },
  },

  // Allow known shadcn styling utility exports
  {
    files: ['src/components/ui/**/*.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': [
        'error',
        {
          allowConstantExport: true,
          allowExportNames: [
            'buttonVariants',
            'badgeVariants',
            'tabsListVariants',
          ],
        },
      ],
    },
  },
])
