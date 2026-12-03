# Server utilities

- `mongodb.js`: cached Mongoose connection for Next.js Node.js route handlers.

Never import this module into client components. Keep `MONGODB_URI` in local/deployment environment variables only.
