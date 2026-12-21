import {PrismaClient} from '@prisma/client';
let client;
export const dbEnabled=Boolean(process.env.DATABASE_URL&&process.env.DIRECT_URL);
export function getDb(){
 if(!dbEnabled)throw new Error('Database is not configured.');
 if(!client) client=new PrismaClient();
 return client;
}
