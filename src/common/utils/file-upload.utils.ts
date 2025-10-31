
import { diskStorage } from "multer"
import { extname } from "path"


const generateFileName = (req, file, callback) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9)
    const ext = extname(file.originalname)
    const filename = `${file.fieldname}-${uniqueSuffix}${ext}`
    callback(null, filename)
}


export const imageFileFilter = (req, file, callback) => {
    console.log(file)
    if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/)) {
        return callback(new Error('只允许上传图片文件! '), false)
    }
    callback(null, true)
}


export const backgroundFilter = (req, file, callback) => {
    const { backgroundType } = req.query
    if (backgroundType === 'image') {
        if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/)) {
            return callback(new Error('只允许上传图片文件! '), false)
        }
    }
    else if (backgroundType === 'video') {
        if (!file.originalname.match(/\.(mp4|webm|mov)$/)) {
            return callback(new Error('只能上传视频文件！'), false);
        }
    }
    callback(null, true);
}

export const storage = diskStorage({
    destination: './uploads/avatar',
    filename: generateFileName
})

export const bgStorage = diskStorage({
    destination: './uploads/background',
    filename: (req, file, callback) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = extname(file.originalname);
        const filename = `${file.fieldname}-${uniqueSuffix}${ext}`;
        callback(null, filename);
    },
})
