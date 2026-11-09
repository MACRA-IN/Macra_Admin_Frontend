import React from 'react';

/**
 * Root HTML template for Expo Router Web.
 * Loads Google Fonts (Poppins & Inter) and sets base body attributes.
 */
export default function RootHtml({ children }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <title>Macra Admin</title>

        {/* Preconnect & Google Fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />

        {/* Base HTML and Body Reset */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
              html, body {
                height: 100%;
                margin: 0;
                padding: 0;
                background-color: #FFFBFC;
                color: #1F1A1D;
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                -webkit-font-smoothing: antialiased;
                -moz-osx-font-smoothing: grayscale;
                overflow: auto !important;
              }
              #root {
                display: flex;
                min-height: 100vh;
                flex-direction: column;
                background-color: #FFFBFC;
              }
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

