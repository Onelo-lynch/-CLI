const express = require('express');
const { exec } = require('child_process');
const app = express();
const port = process.env.PORT || 3000;

// 全局跨域放行
app.all('*', (req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

app.use(express.urlencoded({extended:true}));
app.use(express.json());

// 歌曲搜索接口
app.get('/search', (req, res) => {
  const kw = req.query.keywords;
  if(!kw) return res.json({code:-1,msg:"缺少搜索关键词"});
  exec(`ncm-cli search --keyword "${kw}" --json`, (err, stdout) => {
    if(err) return res.json({code:-2,msg:"调用CLI失败",err:err.message});
    try{
      const data = JSON.parse(stdout);
      res.json({code:200,data});
    }catch(e){
      res.json({code:200,raw:stdout});
    }
  });
});

// 歌曲播放地址接口
app.get('/songurl', (req, res) => {
  const id = req.query.id;
  if(!id) return res.json({code:-1,msg:"缺少歌曲ID"});
  exec(`ncm-cli url ${id} --json`, (err, stdout) => {
    if(err) return res.json({code:-2,msg:"获取播放地址失败"});
    try{
      const data = JSON.parse(stdout);
      res.json({code:200,data});
    }catch(e){
      res.json({code:200,raw:stdout});
    }
  });
});

app.listen(port, ()=>{
  console.log(`CLI API running on port ${port}`);
});