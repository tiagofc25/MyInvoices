import eslint from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  [globalIgnores(["./build"])],
  eslint.configs.recommended,
  tseslint.configs.recommended,
  {
    rules : {
        '@typescript-eslint/no-explicit-any' : 'off'
    }
  }
);