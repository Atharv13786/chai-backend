import express from "express"
import cors from "cors"
import cookieParser from "cookieParser"
const app=express()
app.use(cors({
    origin:process.env.CORS_ORIGIN,
    credentials:true
}))
app.use(eexpress.json({limit:"12kb"}))
app.use(express.urlencoded({extended:true,limit:"12kb"}))
app.use(express.static("public"))
app.use(cookieParser())


export { app}