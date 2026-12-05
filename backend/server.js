require('dotenv').config();
const express=require('express');const cors=require('cors');const helmet=require('helmet');const rateLimit=require('express-rate-limit');const cookieParser=require('cookie-parser');
const connectDB=require('./config/db');const authRoutes=require('./routes/authRoutes');const blogRoutes=require('./routes/blogRoutes');const {notFound,errorHandler}=require('./middleware/errorHandler');
const app=express();
app.disable('x-powered-by');app.set('trust proxy',1);app.use(helmet({crossOriginResourcePolicy:{policy:'cross-origin'}}));
const normalizeOrigin=v=>{const s=String(v||'').trim().replace(/^['"]|['"]$/g,'').replace(/\/+$/,'');if(!s)return '';try{return new URL(s).origin}catch{return s}};
const isProd=process.env.NODE_ENV==='production';
const envOrigins=(process.env.FRONTEND_URL||'').split(',').map(normalizeOrigin).filter(o=>o&&o!=='*');
const fallbackOrigins=isProd?['https://blogverse-frontend-t8e6.onrender.com']:['http://127.0.0.1:5500','http://localhost:5500'];
const allowedOrigins=[...new Set([...fallbackOrigins,...envOrigins])];
app.use(cors({origin:(origin,cb)=>cb(null,!origin||allowedOrigins.includes(origin)),credentials:true}));
app.use(cookieParser());app.use(express.json({limit:'20kb'}));app.use(express.urlencoded({extended:false,limit:'20kb'}));
app.use('/api',rateLimit({windowMs:15*60*1000,max:200,standardHeaders:true,legacyHeaders:false}));
app.get('/api/health',(req,res)=>{const mongoose=require('mongoose');res.status(200).json({success:true,message:'BlogVerse API is running',database:mongoose.connection.readyState===1?'connected':'disconnected'});});
app.use('/api/auth',authRoutes);app.use('/api/blogs',blogRoutes);app.use(notFound);app.use(errorHandler);
const PORT=process.env.PORT||5000;
if(require.main===module){connectDB().then(()=>app.listen(PORT,()=>console.log('BlogVerse API listening on '+PORT))).catch(err=>{console.error('Startup failed:',err.message);process.exit(1)})}
module.exports=app;
