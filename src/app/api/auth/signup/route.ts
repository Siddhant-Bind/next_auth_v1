import {connect} from "@/lib/db/dbConfig";
import User from  "@/lib/db/models/userModel";
import { NextRequest, NextResponse } from "next/server";
import { signupSchema } from "@/lib/validations/auth";
import argon2 from "argon2";

connect();

export async function POST (request: NextRequest) {
    try{

        const reqBody=  await request.json();
        const result= signupSchema.safeParse(reqBody);          //Zod Validation

        if(!result.success){
            return NextResponse.json({error:result.error.flatten().fieldErrors}, {status:400})
        }

        const { username, email , password}= result.data ;

        const user= await User.findOne({email});
        if(user){
            return NextResponse.json({error:"User already exists"},{status:409})     // Enumeration Prevention ? ( do we need here & if yes How?)
        }

        const hashedPassword= await argon2.hash(password, {                   //Hashed Password 
            type: argon2.argon2id,
            memoryCost: 19456,
            timeCost: 2 
        });

        




    }
    catch(error){
      return NextResponse.json({error:"An error occurred while signing up "},
        {status:500} )
    }

}
