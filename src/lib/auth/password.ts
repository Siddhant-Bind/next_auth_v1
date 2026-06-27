import argon2 from "argon2";


export async function hashPassword(password: string): Promise<string> {
    return argon2.hash(password, {
        type: argon2.argon2id,
        memoryCost: 19456,
        timeCost: 2,
        parallelism:1 ,
    });
}


export async function verifyPassword(password : string , hash : string ): Promise<boolean> { 

    try{
          return await argon2.verify(hash, password);
    }
    catch{
        return false;
    }

}

export const DUMMY_HASH =
  "$argon2id$v=19$m=19456,t=2,p=1$c29tZXNhbHQ$RdescudvJCsgt3ub+b+dWRWJTmaasfasdfasdf";