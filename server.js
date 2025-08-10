const express = require('express')
const multer = require('multer')
const path = require('path')
const cors = require('cors')

const app = express()
const port = 3000

app.use(cors())
app.use(express.json())

// 配置文件上传
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, uniqueSuffix + path.extname(file.originalname))
  }
})

const upload = multer({ storage: storage })

// 创建上传目录
const fs = require('fs')
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads')
}

// 文件上传接口
app.post('/announcement/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: '没有上传文件' })
  }
  
  res.json({
    code: 0,
    data: {
      id: req.file.filename,
      name: req.file.originalname,
      url: `/uploads/${req.file.filename}`,
      size: req.file.size
    },
    message: '上传成功'
  })
})

// 提供上传文件的访问
app.use('/uploads', express.static('uploads'))

app.listen(port, () => {
  console.log(`Mock server running at http://localhost:${port}`)
})
