import bcrypt from 'bcryptjs';
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import Google from 'next-auth/providers/google';
import { connectToDatabase } from '@/lib/mongodb';
import { loginSchema } from '@/lib/validations/auth';
import { User } from '@/models/User';

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/login',
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse({
          email: typeof credentials?.email === 'string' ? credentials.email : '',
          password:
            typeof credentials?.password === 'string'
              ? credentials.password
              : '',
        });

        if (!parsed.success) {
          return null;
        }

        await connectToDatabase();

        const user = await User.findOne({ email: parsed.data.email })
          .select('+password')
          .lean();

        if (!user || !user.password) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          parsed.data.password,
          user.password
        );

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image ?? null,
          role: user.role,
        };
      },
    }),
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider !== 'google') {
        return true;
      }

      const rawEmail =
        user.email ??
        (typeof profile?.email === 'string' ? profile.email : '');
      const normalizedEmail = rawEmail.trim().toLowerCase();

      if (!normalizedEmail) {
        return false;
      }

      if (profile && profile.email_verified === false) {
        return false;
      }

      await connectToDatabase();

      const existingUser = await User.findOne({ email: normalizedEmail });
      const incomingImage =
        user.image ??
        (typeof profile?.picture === 'string' ? profile.picture : undefined);

      if (!existingUser) {
        const fallbackName = normalizedEmail.split('@')[0] || 'Customer';
        const displayName =
          user.name?.trim() ||
          (typeof profile?.name === 'string' ? profile.name.trim() : '') ||
          fallbackName;

        await User.create({
          name: displayName,
          email: normalizedEmail,
          image: incomingImage,
          role: 'USER',
        });
        return true;
      }

      // Preserve existing role and only backfill a missing profile image.
      if (!existingUser.image && incomingImage) {
        existingUser.image = incomingImage;
        await existingUser.save();
      }

      return true;
    },

    async jwt({ token, user, account, profile }) {
      if (account?.provider === 'google') {
        const rawEmail =
          user?.email ??
          (typeof profile?.email === 'string' ? profile.email : '') ??
          token.email ??
          '';
        const normalizedEmail = rawEmail.trim().toLowerCase();

        if (!normalizedEmail) {
          return null;
        }

        await connectToDatabase();
        const dbUser = await User.findOne({ email: normalizedEmail })
          .select('_id name email image role')
          .lean();

        if (!dbUser) {
          return null;
        }

        token.id = dbUser._id.toString();
        token.sub = dbUser._id.toString();
        token.role = dbUser.role;
        token.name = dbUser.name;
        token.email = dbUser.email;
        token.picture = dbUser.image ?? null;
        return token;
      }

      if (user) {
        token.id = user.id ?? token.id;
        token.sub = user.id ?? token.sub;
        token.role = user.role;
        token.name = user.name;
        token.email = user.email;
        token.picture = user.image ?? null;
      }

      return token;
    },

    async session({ session, token }) {
      if (
        session.user &&
        typeof token.id === 'string' &&
        (token.role === 'USER' || token.role === 'ADMIN')
      ) {
        session.user.id = token.id;
        session.user.role = token.role;
        if (typeof token.name === 'string') {
          session.user.name = token.name;
        }
        if (typeof token.email === 'string') {
          session.user.email = token.email;
        }
        session.user.image =
          typeof token.picture === 'string' ? token.picture : null;
      }

      return session;
    },
  },
});
