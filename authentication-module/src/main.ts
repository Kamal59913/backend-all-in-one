import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as session from 'express-session';
import * as passport from 'passport';
import * as cookieParser from 'cookie-parser';
import * as dotenv from 'dotenv';

dotenv.config(); // ✅ Load environment variables from .env

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(cookieParser()); // ✅ Must come before session middleware

  app.use(
    session({
      secret: process.env.SESSION_SECRET || 'default_secret', // 🔥 Secure in production!
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 24 * 60 * 60 * 1000, // ✅ More readable 24h expiry
        secure: process.env.NODE_ENV === 'production', // ✅ Works only in HTTPS (production)
        httpOnly: true, // ✅ Prevents XSS attacks (client-side JS cannot access it)
        sameSite: 'lax', // 🛡️ Prevents CSRF attacks
      },
    }),
  );

  app.use(passport.initialize());
  app.use(passport.session());

  // Debugging Middleware (Remove in production)
  if (process.env.NODE_ENV !== 'production') {
    app.use((req, res, next) => {
      console.log('➡️ Request Path:', req.path);
      console.log('📌 Session ID:', req.sessionID);
      console.log('🔑 User:', req.user ? req.user.email : 'Not Authenticated');
      console.log('✅ Is Authenticated:', req.isAuthenticated?.());
      next();
    });
  }

  const PORT = process.env.PORT || 3000;
  await app.listen(PORT, () =>
    console.log(`🚀 Server running on http://localhost:${PORT}`),
  );
}

bootstrap();
