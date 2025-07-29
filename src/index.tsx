import { serve } from "bun";
import index from "./index.html";
import { createASTUpdaterFromDessnId } from "./lib/ast-utils";

const server = serve({
  routes: {
    // Serve index.html for all unmatched routes.
    "/*": index,

    "/api/update-ast": {
      async POST(req) {
        try {
          const { targetId, newText } = await req.json();

          // Create AST updater from the target ID
          const astUpdater = createASTUpdaterFromDessnId(targetId);

          // Update text by dessn-id
          const result = astUpdater.updateTextByDessnId(targetId, newText);

          if (result.success) {
            return Response.json({
              success: true,
              message: result.message,
            });
          } else {
            return Response.json(
              {
                success: false,
                error: result.message,
              },
              { status: 400 },
            );
          }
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

    "/api/update-attribute": {
      async POST(req) {
        try {
          const { targetId, attributeName, attributeValue } = await req.json();

          // Create AST updater from the target ID
          const astUpdater = createASTUpdaterFromDessnId(targetId);

          // Update attribute by dessn-id
          const result = astUpdater.updateAttributeByDessnId(
            targetId,
            attributeName,
            attributeValue,
          );

          if (result.success) {
            return Response.json({
              success: true,
              message: result.message,
            });
          } else {
            return Response.json(
              {
                success: false,
                error: result.message,
              },
              { status: 400 },
            );
          }
        } catch (error) {
          console.error("Error updating attribute:", error);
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

    "/api/update-component-prop": {
      async POST(req) {
        try {
          const { targetId, propName, propValue } = await req.json();

          // Create AST updater from the target ID
          const astUpdater = createASTUpdaterFromDessnId(targetId);

          // Update component prop by dessn-id
          const result = astUpdater.updateComponentPropByDessnId(
            targetId,
            propName,
            propValue,
          );

          if (result.success) {
            return Response.json({
              success: true,
              message: result.message,
            });
          } else {
            return Response.json(
              {
                success: false,
                error: result.message,
              },
              { status: 400 },
            );
          }
        } catch (error) {
          console.error("Error updating component prop:", error);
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
