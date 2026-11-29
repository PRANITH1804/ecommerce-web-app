# ShopEase – E-Commerce Web Application

A responsive online store built with **HTML, CSS and vanilla JavaScript** (no frameworks). Users can browse a product catalog, search, filter and sort products, manage a shopping cart and place an order through a validated checkout form.

**Live demo:** https://pranith1804.github.io/ecommerce-web-app/
![Product catalog](docs/home.png)
![Shopping cart](docs/cart.png)

## Features
- Product catalog with search, category filter and sorting (price, rating)
- Shopping cart: add to cart, increase or decrease quantity, remove items, clear cart
- Cart saved in `localStorage`, so it survives a page refresh
- Shipping rule: free above ₹999, otherwise ₹49, with a hint showing how much more to add
- Checkout form with validation (name, email, 10-digit mobile number, address, city, 6-digit pincode) and an order confirmation
- Responsive layout for mobile, tablet and desktop
- All UI built with DOM manipulation; user data is inserted as text, never as raw HTML

## Tech stack
HTML5 · CSS3 (Grid, Flexbox, custom properties) · JavaScript (ES6+) · `localStorage`

## Project structure
```
index.html          Page structure (header, product grid, cart panel, checkout dialog)
css/styles.css      Styling and responsive layout
js/products.js      Product data
js/cart.js          Cart logic (no DOM code, so it can be tested)
js/validators.js    Checkout form validation
js/app.js           Rendering and event handling
tests/cart.test.js  Unit tests for the cart and validators
```

## Run locally
No build step is needed. Open `index.html` in a browser, or serve the folder:
```bash
npx serve .
```

## Run the tests
Requires Node.js.
```bash
node tests/cart.test.js
```

## Design notes
- **Separation of concerns:** cart rules and validation live in their own files without DOM code, and `app.js` only connects them to the page.
- **Event delegation:** one click listener on the product grid handles every "Add to cart" button, and one on the cart list handles quantity and remove buttons.
- **Graceful fallback:** if `localStorage` is blocked or holds corrupted data, the cart still works for the session.

## Possible improvements
- Load products from a REST API instead of a static file
- Add user accounts and order history
- Integrate a real payment gateway
