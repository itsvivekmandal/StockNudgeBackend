1. npm init (initializing)
2. npm i express dotenv cors
3. npm install --save-dev typescript @types/express @types/node @types/cors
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
9. npm pkg set scripts.start="tsx src/index.ts"
10. npm run db:import C:\Users\Vivek\Downloads\sample_data.csv  // Import csv file
11. npm run dev // start service

# Docker
12. docker compose up -d --build // build image and run container
13. docker compose cp C:\Users\Vivek\Downloads\sample_data.csv api:/tmp/sample_data.csv // copy sample data file into the container
14. docker compose exec api npm run db:import /tmp/sample_data.csv  // importing sample data into db
15. docker ps
16. docker exec -it 57d0c558c443 /bin/sh