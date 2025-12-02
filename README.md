# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

Deployment Guide
This guide walks you through deploying the Academy Management System to the cloud for free.

Prerequisites
GitHub Account
MongoDB Atlas Account (for Database)
Render Account (for Backend)
Vercel Account (for Frontend)
Step 0: GitHub Setup (Push Code)
Initialize Git:
Open your terminal in the project folder (my-academy-app).
Run: git init
Run: git add .
Run: git commit -m "Initial commit"
Create Repository:
Go to GitHub and create a new repository (e.g., my-academy-app).
Do not initialize with README, .gitignore, or License.
Push Code:
Copy the commands under "…or push an existing repository from the command line".
Run them in your terminal:
git remote add origin https://github.com/<your-username>/my-academy-app.git
git branch -M main
git push -u origin main
Step 1: MongoDB Atlas Setup (Database)
Create Cluster: Log in to MongoDB Atlas and create a free shared cluster.
Create User: Go to "Database Access" and create a database user (remember the username and password).
Network Access: Go to "Network Access" and add IP Address 0.0.0.0/0 (Allow Access from Anywhere).
Get Connection String:
Click "Connect" > "Drivers".
Copy the connection string (e.g., mongodb+srv://<username>:<password>@cluster0...).
Replace <password> with your actual password.
Step 2: Backend Deployment (Render)
Push Code to GitHub: Ensure your project is pushed to a GitHub repository.
Create Web Service:
Log in to Render.
Click "New" > "Web Service".
Connect your GitHub repository.
Configure Service:
Root Directory: server
Build Command: npm install
Start Command: node server.js
Environment Variables: Add the following:
MONGODB_URI: (Paste your connection string from Step 1)
PORT: 5000 (or leave default, Render sets this automatically)
Deploy: Click "Create Web Service".
Copy URL: Once deployed, copy the backend URL (e.g., https://my-academy-api.onrender.com).
Step 3: Frontend Deployment (Vercel)
Update API URL:
Open 
src/App.tsx
 in your local project.
Change const API_URL = 'http://localhost:5000/api'; to your Render Backend URL (e.g., const API_URL = 'https://my-academy-api.onrender.com/api';).
Push this change to GitHub.
Create Project:
Log in to Vercel.
Click "Add New..." > "Project".
Import your GitHub repository.
Configure Project:
Framework Preset: Vite
Root Directory: . (default)
Build Command: npm run build (default)
Output Directory: dist (default)
Deploy: Click "Deploy".
Verification
Open your Vercel URL.
Try signing up and logging in.
Verify data persists after refreshing.
