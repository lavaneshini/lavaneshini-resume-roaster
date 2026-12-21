# Project 2 submission checklist

## A. GitHub
1. Extract the ZIP and make sure package.json, the pages/, components/, lib/, prisma/, styles/ and tests/ folders are visible.
2. Open https://github.com/new and name the public repository lavaneshini-resume-roaster (or your preferred project name).
3. Open the repository's upload page and drag the CONTENTS of the extracted project folder into GitHub. Do not upload the ZIP itself. Include package-lock.json and configuration files, including .env.example (which has only empty example variables). Never upload .env.local or other real secrets.
4. Commit changes. Confirm package.json is at the root of the repository.

## B. Vercel
1. Sign in at https://vercel.com/new and connect GitHub.
2. Import the repository containing Project 2. Choose Next.js as framework preset (automatic detection should work).
3. Root Directory: repository root. Build command: npm run build. Install: npm install or npm ci. Leave output directory default. The package requests Node.js 22.x.
4. For a full live AI demonstration, create a Groq API key in your own account and enter GROQ_API_KEY in Vercel Project Settings > Environment Variables, never in GitHub. GROQ_MODEL may be supplied if needed. You can deploy and test the rule-based preview before adding a key.
5. Optional sign-in/database configuration: follow README.md. Authentication and private report history require real account credentials and a created PostgreSQL schema. Redeploy after changing environment variables.
6. Deploy, select Visit, and copy the public .vercel.app URL.
7. Open the site in an incognito tab. Try the sample and review a readable PDF. If configured, test live AI and sign-in/history separately.

## C. Submit to Finlatics
Paste the public GitHub repository URL and the new live Vercel URL in the Project 2 submission form. Do not use the Project 1 website link.
