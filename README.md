1. npm init (initializing)
2. npm i express dotenv cors
3. npm install --save-dev typescript @types/express @types/node
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "types": ["node"],
    "rewriteRelativeImportExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "noEmit": true,
    "strict": true,
    "skipLibCheck": true
  },
"include": ["./src/**/*"]
},

4. npm install -D tsx
5. npm pkg set scripts.dev="tsx watch src/index.ts"
6. npm install pg csv-parse
7. npm install -D @types/pg
8. npm pkg set scripts.db:import="tsx scripts/import.ts"
9. npm run db:import C:\Users\Vivek\Downloads\sample_data.csv  // Import csv file
10. npm run dev // start service