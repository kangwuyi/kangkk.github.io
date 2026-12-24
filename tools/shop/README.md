# MoFA local storefront

A static, browser-based reproduction of the public storefront for local UI debugging and testing. It has no build step or package dependencies.

Run a local server from this directory:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

Pages:

- `/` — storefront homepage
- `/pages/about-us/` — About
- `/blogs/news/` — Editorials; each article opens from its “Read more” link
- `/collections/books/` — Bookshop

Product purchase links currently open `http://http.jd.com`. Homepage artist filtering, popular-work sorting, and newsletter feedback remain client-side demos; newsletter submission does not contact Shopify or send data. The Bookshop page has no filter or sort controls.

Images that fail to load use `assets/images/placeholder.png` as a fallback.
