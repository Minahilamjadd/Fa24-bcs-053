LAB 4 - EXPRESS PRODUCTS API

FILES
- server.js: Express server with exactly one API route, GET /api/products
- public/index.html: Plain HTML page that fetches and displays the products
- package.json: Project configuration and Express dependency
- completion.pdf: Completion notes and raw JSON response preview

HOW TO RUN (Windows / VS Code)
1. Open this lab4-deliverable folder in VS Code.
2. Open Terminal > New Terminal.
3. Run: npm install
4. Run: npm start
5. Open http://localhost:3000 to see the HTML product list.
6. Open http://localhost:3000/api/products to see the raw JSON response.

EXPECTED RESULT
The API returns HTTP 200 and a JSON array containing five products. The HTML
page fetches the endpoint and renders each product's name, price, and category.

PDF IMAGE NOTE
The PDF contains a clearly labelled response preview matching the exact products
array in server.js. After running the server, open the endpoint in your browser
and take a live screenshot with Win + Shift + S if your instructor requires
proof captured from your own running server.
