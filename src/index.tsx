import { serve } from "bun";
import index from "./index.html";
import { readFileSync, writeFileSync } from "fs";
import { parse } from "@babel/parser";
import traverse from "@babel/traverse";
import generate from "@babel/generator";
import * as t from "@babel/types";

const server = serve({
	routes: {
		// Serve index.html for all unmatched routes.
		"/*": index,

		"/api/hello": {
			async GET(req) {
				return Response.json({
					message: "Hello, world!",
					method: "GET",
				});
			},
			async PUT(req) {
				return Response.json({
					message: "Hello, world!",
					method: "PUT",
				});
			},
		},

		"/api/hello/:name": async (req) => {
			const name = req.params.name;
			return Response.json({
				message: `Hello, ${name}!`,
			});
		},

		"/api/update-ast": {
			async POST(req) {
				try {
					const { targetId, newText } = await req.json();

					// Read the current App.tsx file
					const filePath = "./src/App.tsx";
					const sourceCode = readFileSync(filePath, "utf-8");

					// Parse the code into AST
					const ast = parse(sourceCode, {
						sourceType: "module",
						plugins: ["jsx", "typescript"],
					});

					// Traverse and modify the AST
					traverse(ast, {
						JSXText(path) {
							// For now, hardcode to find "Test" text and replace with newText
							if (path.node.value.trim() === "Test") {
								path.node.value = newText;
							}
						},
					});

					// Generate code from modified AST
					const output = generate(ast, {
						retainLines: true,
						compact: false,
					});

					// Write the modified code back to file
					writeFileSync(filePath, output.code);

					// Format the file with biome after saving
					const { execSync } = require("child_process");
					try {
						execSync(`bunx biome format --write ${filePath}`, { stdio: "pipe" });
					} catch (formatError) {
						console.warn("Biome formatting failed:", formatError);
					}

					return Response.json({
						success: true,
						message: "AST updated successfully",
					});
				} catch (error) {
					console.error("Error updating AST:", error);
					return Response.json(
						{
							success: false,
							error: error instanceof Error ? error.message : "Unknown error",
						},
						{ status: 500 },
					);
				}
			},
		},
	},

	development: process.env.NODE_ENV !== "production" && {
		// Enable browser hot reloading in development
		hmr: true,

		// Echo console logs from the browser to the server
		console: true,
	},
});

console.log(`🚀 Server running at ${server.url}`);
