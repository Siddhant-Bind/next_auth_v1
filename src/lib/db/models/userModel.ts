import mongoose from "mongoose";


const userSchema= new mongoose.Schema({
    username:{
        type: String,
        required:[true,"Please Provide a Username"],
        unique:[true, "Username already exists"]
    },

     email:{
        type: String,
        required:[true,"Please Provide an Email"],
        unique:[true, "Email already exists"]
    },

     hashed_password:{
        type: String,
        required:[true,"Please Provide a Password"]
    },

    isVerified:{
        type: Boolean,
        default: false
    },

    isAdmin:{
        type: Boolean,
        default: false
    },

    forgetPasswordToken: String,
    forgetPasswordTokenExpiry: Date,
    VerifyToken: String,
    VerifyTokenExpiry:Date
})

const User= mongoose.models.users || mongoose.model("users", userSchema)
export default  User;



/*Since Next.js is a Edge time Framework , So it sometimes it does not recognize  whether it has connected to MongoDb earlier or not ,
 So we need to check for it if there exists a model 
*/
   