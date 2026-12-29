import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken"

const generateAccessAndRefreshTokens = async (userId) => {
    try {
        const user = await User.findById(userId);
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();
        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false }); //to save refreshtiken in db
        return { accessToken, refreshToken };
    } catch (error) {
        throw new ApiError(500, "something went wrong while generating access and refresh token");
    }
};

const registerUser = asyncHandler(async (req, res) => {
    //get user details from frontend  (req.body used for data collection from forms and json but not from url)
    //validation-not empty(if frontend lags username,password)
    //check if user already exists:username,email
    //check for images,check for avaatar
    //upload them to cloudinary,avatar
    //create user object(as in mongodb objects are created for reference)-create enty in db
    //remove password and refresh token field from response
    //check for user creation
    //return res
    const { fullName, email, username, password } = req.body;
    console.log("email: ", email);
    // if(fullName===""){ for new  developer checking every condition using if else
    //     throw new ApiError
    // }
    if ([fullName, email, username, password].some((field) => !field || field.trim() === "")) {
        throw new ApiError(400, "All fields are required");
    }
    //to check user already exists or not
    const existedUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existedUser) {
        throw new ApiError(409, "User email with email or username already exists");
    }
    //multer give access of files using req.files (sizes,path etc)
    console.log(req.files);
    //const avatarLocalPath=req.files?.avatar[0]?.path;
    //const coverImageLocalPath=req.files?.coverImage[0]?.path;
    //if(!avatarLocalPath){
    //  throw new ApiErrfor(400,"Avatar file is required")
    //}

    const avatarLocalPath = req.files?.avatar?.[0]?.path;
    // const coverImageLocalPath = req.files?.coverImage?.[0]?.path;

    let coverImageLocalPath;
    if (req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length > 0) {
        coverImageLocalPath = req.files.coverImage[0].path;
    }

    if (!avatarLocalPath) {
        throw new ApiError(400, "Avatar file is required");
    }

    const avatar = await uploadOnCloudinary(avatarLocalPath);
    const coverImage = await uploadOnCloudinary(coverImageLocalPath);

    if (!avatar) {
        throw new ApiError(400, "Avatar file is required");
    }
    const user = await User.create({
        fullName,
        avatar: avatar.url,
        coverImage: coverImage?.url || "",
        email,
        password,
        username: username.toLowerCase(),
    });
    const createdUser = await User.findById(user._id).select("-password -refreshToken");
    if (!createdUser) {
        throw new ApiError(500, "something went wrong while registering user");
    }
    return res.status(201).json(
        new ApiResponse(201, createdUser, "user registered successfully")
    );
    // res.status(200).json({
    //     message:"ok"
    // })
});

const loginUser = asyncHandler(async (req, res) => {
    //req body->data
    //username or email
    //find user
    //password check
    //access and refresh token
    //send cookie
    const { username, email, password } = req.body;
    if (!username && !email) {
        throw new ApiError(400, "username or email are required");
    }
    const user = await User.findOne({
        $or: [{ username }, { email }]
    });
    if (!user) {
        throw new ApiError(404, "user does not exist");
    }
    const isPasswordValid = await user.isPasswordCorrect(password);
    if (!isPasswordValid) {
        throw new ApiError(401, "invalid usr password");
    }
    const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);
    //send cookie(what infor to be sent to user but we get unwanted fields)

    const loggedInUser = await User.findById(user._id)
        .select("-password -refreshToken");
    const options = {
        httpOnly: true,
        secure: true,
    };
    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(
                200,
                {
                    user: loggedInUser,
                    accessToken,
                    refreshToken
                },
                "User logged in successfully"
            )
        );
});

// for usr logout(remove cookies,remove refresh token)
const logoutUser = asyncHandler(async (req, res) => {
    // dont use as we wont ask his email to logout User.findById
    // instead use userdefined middleware
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset: {
                refreshToken: 1
            }
        },
        {
            new: true
        }
    );

    const options = {
        httpOnly: true,
        secure: true
    };
    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(new ApiResponse(200, {}, "user logged out"));
});
const refreshAccessToken=asyncHandler(async(req,res)=>{
    req.cookies.refreshToken=req.cookies.refreshToken || req.body.refreshToken
    if(incomingRefreshToken){
        throw new ApiError(401,"Unauthorized request")
    }
    //verify refresh token as both access and refresh tokens are created same way we do this verification as we want raw token while user gets encrypted token
  try {
     const decodedToken= jwt.verify(
          incomingRefreshToken,
          process.env.REFRESH_TOKEN_SECRET
      )
      User.findById(decodedToken?._id)
      //for malicous token if id not there
      if(!user){
          throw new ApiError(401,"Invalid refresh token")
      }
  // to match token sent by user and inside our database
  if(incomingRefreshToken!=user?.refreshToken){
      throw new ApiError(401,"Refresh token is expired or used")
  }
  //now generate new access and refresh tokens as to send in cookies use options
  const options={
      httpOnly:true,
      secure:true,
  }
  const {accessToken,refreshtoken}=await generateAccessAndRefreshTokens(user._id)
  return res.status(200)
  .cookie("accessToken")
  .cookie("refreshToken")
  .json(
      new ApiResponse(200,{accesToken,refreshtoken:newrefreshToken},"Access token refreshed ")
  )
  } catch (error) {
    throw new ApiError(401,error?.message || "Invalid refresh token" )
    
  }

})

export {
    registerUser,
    loginUser,
    logoutUser,
};
