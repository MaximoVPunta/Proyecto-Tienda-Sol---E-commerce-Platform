import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="es">
      <Head>
        {/* Favicon SVG moderno */}
        <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='12' r='5' fill='%23FF6B35'/%3E%3Cpath d='M12 1v3m0 16v3M3.22 3.22l2.12 2.12m13.44 13.44l2.12 2.12M1 12h3m16 0h3M3.22 20.78l2.12-2.12M18.66 5.34l2.12-2.12' stroke='%23FF6B35' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E" />
        {/* Fallback para navegadores antiguos */}
        <link rel="alternate icon" type="image/png" href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAGfSURBVFhH7ZY9TsNAEIWdEAoqOkpugQQVHIAjcAMuQUUJR+AIHIIL0FFRcgMqOkoKpPzMm8haWXs9XjtOgfhJT7Zm9+3sr3bWmUwmk8lkMv+Bbdu2Yz/GYzweX5IbhmFeeb6vYrHYGZ/5OZ1On8hNQjQavSUvCUVRFHK9Xq/C5/M5fD6fhc/nc/B6vcbn83n4fD4Pn8/n4PP5HHw+n4fP53Pw+Xz+X/D7/R6+SqVy4fV6r7xer8fn8zl4vV4Ln8/n4PP5HLxer4XP53Pw+XwOPp/Pwev1Wvh8PvcvlEqlC6/Xe+X1eh2+SMRut9vdbrfb7Xa73W6328/n83a73X6/3263v9/v7Xa7/X6/t9vt9vv93m63v9/v7Xa7/X6/t9vtdrvdbrfb7Xa73W6324eHh+12u91ut9vtdrvdbrfb7Xa73W632+12u91ut9vtdrvdbrfb7Xa73W632+12u91ut9vtdrvdbrfb7Xa73W632+12u91ut9vtdrvdbrfb7Xa73W632+12u91ut9vtdrvdbrfb7Xa73f4PZDKZTCaTyWQymUwmk8lk/gU+n+8bAwMDH0QAAAAASUVORK5CYII=" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
