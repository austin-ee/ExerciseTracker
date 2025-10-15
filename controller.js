const {User, Exercise}=require('./models')

exports.createUser=async(req,res)=>{
    const username=req.body.username
    try{
        const user=await User.findOne({username})
        if(user){return res.status(400).json({error:'User already exists'})}
        const newUser=new User({username})
        await newUser.save()
        return res.status(201).json({username:newUser.username,_id:newUser._id})
    }catch(err){
        console.log(err)
        res.status(500).json({error:'Error creating user'})
    }
}

exports.getUsers=async(req,res)=>{
    try{
        const users=await User.find().select(['_id','username'])
        return res.status(200).json(users)
    }catch(err){
        console.log(err)
        res.status(500).json({error:'Error getting users'})
    }
}

exports.addExercise=async(req,res)=>{
    const {description,duration,date}=req.body
    const userId=req.params._id
    try{
        if(!description || !duration){
            return res.status(400).json({error:'Description and duration are required'})
        }
        const user=await User.findById(userId)
        if(!user){return res.status(404).json({error:'User not found'})}
        const exercise=await Exercise.findOne({userId,description,duration})
        if(exercise){
            return res.status(400).json({error:'Exercise already exists for this user with same description and duration'})
        }   
       
        const newExercise=new Exercise({userId,description,duration,date:date?new Date(date):new Date()})
        await newExercise.save()
        return res.status(201).json({username:user.username,
            _id:user._id,description:newExercise.description,duration:newExercise.duration,date:newExercise.date.toDateString()})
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
        const exercise=await Exercise.find(filter).limit(parseInt(limit)).sort({date:-1}).select(['description','duration','date'])
        return res.status(200).json({username:user.username,count:exercise.length,_id:user._id,
            log:exercise.map(log=>({description:log.description,duration:log.duration,date:log.date.toDateString()}))})
    }catch(err){
        console.log(err)
        res.status(500).json({error:'Error retrieving logs'})    
    }   
}