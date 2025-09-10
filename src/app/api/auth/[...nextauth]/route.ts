import NextAuth from "next-auth";
import Auth0Provider from "next-auth/providers/auth0";

type TokenWithAccess = {
  accessToken?: string;
  idToken?: string;
  [key: string]: unknown;
};

const handler = NextAuth({
  providers: [
    Auth0Provider({
      clientId: process.env.AUTH0_CLIENT_ID!,
      clientSecret: process.env.AUTH0_CLIENT_SECRET!,
      issuer: process.env.AUTH0_ISSUER!,
      authorization: {
        params: {
          scope: "openid profile email offline_access",
          audience: process.env.AUTH0_AUDIENCE,
        },
      },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async jwt({ token, account }) {
      const t = token as TokenWithAccess;
      if (account) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        t.accessToken = (account as any).access_token;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        t.idToken = (account as any).id_token;
      }
      return t;
    },
    async session({ session, token }) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (session as any).accessToken = (token as TokenWithAccess).accessToken;
      return session;
    },
  },
});

export { handler as GET, handler as POST };
