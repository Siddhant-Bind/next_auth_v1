import mongoose from "mongoose";

export async function connect(){
        try{
        mongoose.connect(process.env.MONGODB_URI!)   
        /*Here , mongoose works only with Stirng argument but in MONGO_URI  it can be undefined or String So, ! is used to give guarantee that it will be a string */      
        const connection= mongoose.connection
        
        connection.on("connected",()=>{
            console.log("Connected to MongoDB");
        })

        connection.on("error", (error)=>{
            console.log("Error occurred while connecting to MongoDb:", error);
            process.exit(1);
        })
        }
        catch(error){
            console.error("Something went wrong while connecting to the database:", error);
        }
}




/*Here , mongoose works only with Stirng argument but in MONGO_URI  it can be undefined or String So, ! is used to give guarantee that it will be a string */