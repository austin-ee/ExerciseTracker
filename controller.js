const {User, Exercise}=require('./models')

exports.createUser=async(req,res)=>{
    const username=req.body.username
    try{
        const newUser=new User({username})
        await newUser.save()
        return res.status(201).json(newUser)
    }catch(err){
        console.log(err)
        res.status(500).json({error:'Error creating user'})
    }
}

exports.addExercise=async(req,res)=>{
    const {description,duration,date}=req.body
    const userId=req.params._id
    try{
        const newExercise=new Exercise({userId,description,duration,date})
        await newExercise.save()
        return res.status(201).json(newExercise)
    }catch(err){
        console.log(err)
        res.status(500).json({error:'Error adding exercise'})
    }    
}

exports.getLogs=async (req,res)=>{
    const userId=req.params._id
    const {from,to,limit}=req.query
    let filter={userId}
    if(from){
        filter.date={$gte:new Date(from)}    
    }
    if(to){
        filter.date={$lte:new Date(to)}
    }
    try{
        const user=await User.findById(userId)
        if(!user){ return res.status(404).json({error:'User not found'})}
        const logs=await Exercise.find(filter).limit(parseInt(limit)).sort({date:-1})
        const Log={username:user.username,count:logs.length,_id:user._id,
            log:logs.map(log=>({description:log.description,duration:log.duration,date:log.date.toDateString()}))}
        return res.status(200).json({Exercise:logs,User:user,Log})
    }catch(err){
        console.log(err)
        res.status(500).json({error:'Error retrieving logs'})    
    }   
}