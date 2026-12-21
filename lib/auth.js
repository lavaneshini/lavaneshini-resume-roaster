import GitHubProvider from 'next-auth/providers/github';
export const authEnabled=Boolean(process.env.GITHUB_ID&&process.env.GITHUB_SECRET&&process.env.NEXTAUTH_SECRET);
export const authOptions={
 providers:authEnabled?[GitHubProvider({clientId:process.env.GITHUB_ID,clientSecret:process.env.GITHUB_SECRET})]:[],
 secret:process.env.NEXTAUTH_SECRET,
 session:{strategy:'jwt'},
 callbacks:{
   async jwt({token,account}){if(account?.providerAccountId)token.ownerId='github:'+account.providerAccountId;return token;},
   async session({session,token}){if(session.user)session.user.id=token.ownerId;return session;}
 }
};
