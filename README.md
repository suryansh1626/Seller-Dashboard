# Smart Bazaar - Simple React Project

A beginner-friendly Smart Bazaar mini project made with React and Vite.

## Features

- Seller dashboard with product name, price, stock quantity, and description.
- Add products to the shop.
- Adding the same product name again increases its existing remaining stock instead of making a duplicate product.
- Edit and remove products from the seller dashboard.
- Shop Menu shows each product's name, description, price, and available stock. There are no product categories or product emojis.
- Add items to the cart; available stock decreases immediately.
- Increase or decrease quantities in the cart. Decreasing or removing a cart item returns that quantity to the shop stock.
- Place an order to clear the cart while keeping the stock reduced.
- Products and cart are saved in the browser using localStorage, so they stay after refresh.

## How to run in VS Code (Windows)

1. Extract `smart-bazaar.zip`.
2. Open the extracted `smart-bazaar` folder in VS Code.
3. Open the VS Code terminal: **Terminal -> New Terminal**.
4. Run these commands one by one:

   ```bash
   npm install
   npm run dev
   ```

5. Open the local address shown in the terminal. It is usually `http://localhost:5173`.

Keep the terminal open while you are using the website. To use the project again later, open the same folder in VS Code and run `npm run dev` again. You do not need to run `npm install` every time.

## Note

This is a frontend-only college demo project. It does not use a database or login system. Data is stored in the browser on the same computer.
