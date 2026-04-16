# Can I Eat This?

A web application designed for vegetarian, vegan, and allergy-sensitive travelers to instantly understand dishes on foreign restaurant menus. It uses the Grok API to provide reliable dietary safety assessments in under 5 seconds.

## Prerequisites

- Node.js installed on your machine
- An API key from xAI (Grok API)

## Setup and Running

Follow these exact steps to start the application:

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Add your API key:**
   Open the `.env` file and replace `your_key_here` with your actual xAI API key:
   ```
   XAI_API_KEY=your_actual_api_key_goes_here
   PORT=3000
   ```

3. **Start the server:**
   ```bash
   npm start
   ```

4. **Open the app:**
   Open your browser and navigate to exactly:
   **[http://localhost:3000](http://localhost:3000)**

## Expected Output Screenshot Description

When working successfully, the app shows a clean mobile-width interface.
If a user searches for **Ramen** with a **Vegetarian** preference:
- A large unmistakable RED card appears stating **🔴 DO NOT EAT**.
- Dish identity shows "Ramen (Japanese)".
- Reason explains that "Traditional ramen uses fish-based dashi broth which contains fish..."
- An ingredient breakdown lists "dashi" and "fish cake" in RED pills, and safe ingredients in GRAY pills.
- It displays a High confidence label.
- A "Traveler Tip" block suggests practical advice for navigating Japanese restaurants.
