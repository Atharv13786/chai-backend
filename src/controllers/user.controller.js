import {asyncHandler} from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/ApiResponse.js";
const registerUser=asyncHandler(async(req,res)=>{
    //get user details from frontend  (req.body used for data collection from forms and json but not from url)
    //validation-not empty(if frontend lags username,password)
    //check if user already exists:username,email
    //check for images,check for avaatar
    //upload them to cloudinary,avatar
    //create user object(as in mongodb objects are created for reference)-create enty in db
    //remove password and refresh token field from response
    //check for user creation
    //return res
    const{fullName,email,username,password}= req.body 
    console.log("email: ",email);
    // if(fullName===""){ for new  developer checking every condition using if else
    //     throw new ApiError
    // }
    if([fullName,email,username,password].some((field)=>field?.trim()==="")
    ){
      throw new ApiError(400,"All fields are required")
    }
    //to check user already exists or not
    const existedUser=await User.findOne({$or:[{ username },{ email }]})
    if(existedUser){
        throw new ApiError(409,"User email with email or username already exists")
    }
    //multer give access of files using req.files (sizes,path etc)
    console.log(req.files);
    const avatarLocalPath=req.files?.avatar[0]?.path;
    const coverImageLocalPath=req.files?.coverImage[0]?.path;
    if(!avatarLocalPath){
        throw new ApiErrfor(400,"Avatar file is required")
    }
const avatar= await uploadOnCloudinary(avatarLocalPath)
const coverImage=await uploadOnCloudinary
(coverImageLocalPath)
if(!avatar){
    throw new ApiError(400,"Avatar file is reuired");
}
const user= await User.create({
    fullName,
    avatar:avatar.url,
    coverImage:coverImage.url || "",
    email,
    password,
    username:username.toLowerCase(),

})
const createdUser=await User.findById(user._id).select("-password -refreshToken")
if(!creatdUser){
    throw new ApiError(500,"something went wrong while registtering user")

}
return res.status(201).json(
    new ApiResponse(200,"user")
)
    res.status(200).json({
        message:"ok"
    })
})
export {registerUser,}