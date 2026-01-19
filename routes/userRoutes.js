const express = require('express');
const router = express.Router();
const User = require('../models/user');
const {jwtAuthMiddleware, generateToken} = require('../jwt');

// POST route to add a person
router.post('/signup', async (req, res) =>{
    try{
        const data = req.body // Assuming the request body contains the person data

        // Create a new user  using the Mongoose model
        const newUser = new User(data);

        // Save the new person to the database
        const response = await newUser.save();
        console.log('data saved');

        const payload = {
            id: response.id,
        
        }
        console.log(JSON.stringify(payload));
        const token = generateToken(payload);
        console.log("Token is : ", token);

        res.status(200).json({response: response, token: token});
    }
    catch(err){
        console.log(err);
        res.status(500).json({error: 'Internal Server Error'});
    }
})

// Login Route
router.post('/login', async(req, res) => {
    try{
        // Extract aadharCardNumbe and password from request body
        const {aadharCardNumber, password} = req.body;

        // Find the user by aadharCardNumbe
        const user = await User.findOne({aadharCardNumber: aadharCardNumber});

        // If user does not exist or password does not match, return error
        if( !user || !(await user.comparePassword(password))){
            return res.status(401).json({error: 'Invalid username or password'});
        }

        // generate Token 
        const payload = {
            id: user.id,
        }
        const token = generateToken(payload);

        // resturn token as response
        res.json({token})
    }catch(err){
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Profile route
router.get('/profile', jwtAuthMiddleware, async (req, res) => {
    try{
        const userData = req.user;

        const userId = userData.id;
        const user = await User.findById(userId);

        res.status(200).json({user});
    }catch(err){
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

router.put('/profile/password', jwtAuthMiddleware,async (req, res)=>{
    try{ 
        const userId = req.params.id; // Extract the id from the token 
        const {currentpassword, newpasword} = req.body; // Updated data for the person

//Find the user by id
   const user = await User.findById(userId);

   //if password doresnot exist return error 
if(!(await user.comparePassword(currentpassword))){
            return res.status(401).json({error: 'Invalid username or password'});
        }
        //update the user password
         user.password = newpasword;
         await user.save()
  console.log('updated password')
  res.status(200).json({message:'password updated'})

    }catch(err){
        console.log(err);
        res.status(500).json({error: 'Internal Server Error'});
    }
});



module.exports = router;