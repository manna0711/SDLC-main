const mongoose=require('mongoose')



const dbCon=async()=>{
    try{
        
        const db=await mongoose.connect(process.env.MONGODB_URL)
        if(db){
            console.log('✅ database connection successfull');
            
        }

    }catch(error){
        console.log('❌ database connection failed');
        
    }
}


module.exports=dbCon