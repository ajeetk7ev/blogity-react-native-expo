import express from 'express';
import dotenv from 'dotenv';
dotenv.config();
import fileUpload from 'express-fileupload';
import authRoutes from './routes/auth.route.js';
import blogRoutes from './routes/blog.route.js';
import userRoutes from './routes/user.route.js';
import categoryRoutes from './routes/category.route.js'
import dbConnect from './config/db.js';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(
	fileUpload({
		useTempFiles:true,
		tempFileDir:"/tmp",
	})
);
app.use(cors());

app.use('/api/auth', authRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/users/profile', userRoutes);
app.use('/api/category', categoryRoutes);


app.listen(PORT,"0.0.0.0", async() => {
	await dbConnect();
    console.log(`Server is running at ${PORT}`)
})