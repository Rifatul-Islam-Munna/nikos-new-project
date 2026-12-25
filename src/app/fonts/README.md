# Website fonts

Locally hosted variable WOFF2 fonts from Google Fonts (Latin subset):

- Montserrat: weights 100–900, normal and italic; body text and UI.
- Cormorant Garamond: weights 300–700, normal and italic; headings and serif text.

Loaded through `next/font/local` in `src/app/layout.tsx`. Font files are bundled with the app, so builds and page visits do not need Google Fonts requests.

Original assets:

- [Montserrat normal](https://fonts.gstatic.com/s/montserrat/v31/JTUSjIg1_i6t8kCHKm459Wlhyw.woff2)
- [Montserrat italic](https://fonts.gstatic.com/s/montserrat/v31/JTUQjIg1_i6t8kCHKm459WxRyS7m.woff2)
- [Cormorant Garamond normal](https://fonts.gstatic.com/s/cormorantgaramond/v21/co3bmX5slCNuHLi8bLeY9MK7whWMhyjYqXtK.woff2)
- [Cormorant Garamond italic](https://fonts.gstatic.com/s/cormorantgaramond/v21/co3ZmX5slCNuHLi8bLeY9MK7whWMhyjYrEtImSo.woff2)

Both families use SIL Open Font License 1.1. Copyright and license notices are distributed in `public/licenses/fonts/`.
