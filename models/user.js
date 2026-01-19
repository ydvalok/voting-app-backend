const mongoose = require('mongoose');
const bcrypt = require('bcrypt')

//Define the person schema
const userSchema = new mongoose.Schema({
        name: {
        type: String,
        required: true
    },
    age: {
        type: Number
    },
    email: {
        type: String,
    },
    mobile: {
        type: String
    },
    address: {
        type: String,
        required: true
    },
    aadharCardNumber: {
        type: Number,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['voter','admin'],
        default: 'voter'
    },
    isVoted: {
        type: Boolean,
        default: false
    }
});

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});


userSchema.methods.comparePassword = async function(candidatePassword){
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('user',userSchema);
module.exports = User;