# Filebin Workspace

<!-- filebin-workspace:v1 -->

<!-- filebin:name:U29ja2V0aW_npLrkvos -->

## socket\.ts
<!-- filebin:file:c29ja2V0LnRz -->
~~~typescript
import { Server } from 'socket.io';
import * as jwt from 'jsonwebtoken';

const mysqlClient = require('./mysql');
const { getCookie } = require('../lib/utils/cookie');

const editTableRoom = {};
let currentSecret = '';
// import { buildRoomTableIdForSocket } from '../lib/utils/url';

module.exports = {
  getSocketIO: server => {
    const ioServer = new Server(server, {
      cors: {
        origin: '*' //设置原始地址
        // credentials: false, //允许携带cookie
        // methods: ['GET','POST'], //跨域允许的请求方式
        // // allowedHeaders: 'Content-Type,Authorization,xc-auth,xc-gui', //允许请求头的携带信息
        // exposedHeaders: 'xc-db-response'
      }
    });

    ioServer.sockets.on('connection', async function(socket) {
      console.log('连接成功');
      const token = getCookie(socket.request.headers?.cookie, 'token');
      // select * from `nc_store` where `project_id` = '' and `db_alias` = '' and `key` = 'nc_auth_jwt_secret' limit 1
      let user = [];
      try {
        if (!currentSecret) {
          currentSecret =
            (
              await mysqlClient
                .where({ key: 'nc_auth_jwt_secret' })
                .from('nc_store')
                .limit(1)
            )[0]?.value ?? 'secret';
        }
        console.log('token', token, currentSecret);
        const userInfo = jwt.verify(token, currentSecret);
        console.log('userInfo', userInfo);
        user = await mysqlClient.where({ id: userInfo?.id }).from('xc_users');
      } catch (error) {
        console.log('error', error);
      }
      // mysqlClient.end();
      if (!user.length) {
        socket.disconnect();
      }
      // 获取请求建立 socket 连接的 url
      // const roomID = buildRoomTableIdForSocket(
      //   socket.request.headers.origin || socket.request.headers.referer
      // );
      let userEmailCache = '';
      let roomID = '';
      socket.on('join', function(data) {
        userEmailCache = data.userEmail;
        roomID = data.roomID;
        // 用户加入表格编辑组中
        if (!editTableRoom[roomID]) {
          editTableRoom[roomID] = [];
        }
        if (!editTableRoom[roomID][userEmailCache]) {
          editTableRoom[roomID].push(userEmailCache);
        }
        socket.join(roomID);
        // 通知房间内人员
        ioServer.sockets
          .to(roomID)
          .emit(
            'sys',
            userEmailCache + '正在协同编辑表格',
            editTableRoom[roomID]
          );
        console.log(userEmailCache + '加入了' + roomID);
      });

      socket.on('leave', function() {
        socket.emit('disconnect');
      });

      socket.on('disconnect', function() {
        const index = editTableRoom[roomID].indexOf(userEmailCache);
        if (index !== -1) {
          editTableRoom[roomID].splice(index, 1);
        }
        socket.leave(roomID);
        ioServer.sockets
          .to(roomID)
          .emit(
            'sys',
            userEmailCache + '退出了编辑状态',
            editTableRoom[roomID]
          );
        console.log(userEmailCache + '退出了' + roomID);
      });

      socket.on('message', function(data) {
        if (editTableRoom[roomID].indexOf(userEmailCache) !== -1) {
          ioServer.sockets.to(roomID).emit('msg', userEmailCache, 'yes');
        }
        console.log('message', data);
      });

      // 测试
      socket.on('click1', function() {
        console.log('监听点击事件');
        const datas = [1, 2, 3, 4, 5];
        socket.emit('click2', { datas: datas });
        socket.broadcast.emit('click2', { datas: datas });
      });
    });
  }
};
~~~

## app\.ts
<!-- filebin:file:YXBwLnRz -->
~~~typescript
import cors from 'cors';
import express from 'express';
...
import { mysqlConfig } from '../config/adapter';
//
const expressSession = require('express-session');
// const RedisStore = require('connect-redis')(expressSession);
// const redisClient = require('./redis');
// const redis = require('redis');
// const redisClient = redis.createClient({
     ...
// });
// redisClient.on('error', console.log);
// const sessionStore = new RedisStore({ client: redisClient });
//
console.log('this is example docker.ts');
const server = express();
//
server.use(
  expressSession({
    secret: 'kangkk',
    cookie: {
      maxAge: 24 * 60 * 60 * 1000
    },
    resave: false,
    saveUninitialized: false
    // store: sessionStore // 存储在redis中
  })
);

server.use(
  cors({
    origin: [
      'http://localhost:3000',
      'http://localhost:8080',
      'http://localhost:8081',
    ], //设置原始地址
    ...
    exposedHeaders: 'xc-db-response'
  })
);

...
(async () => {
  console.log('await start service.');
  try {
    ...
  } catch (err) {
    console.log('err.', err);
  }
  // const httpServer = http.createServer(server);

  // httpServer.listen(8083);
  // socketIO.getSocketIO(httpServer);
  server.listen(process.env.PORT || 8080, () => {
    console.log(`App started successfully.`);
  });
  //
})().catch(e => console.log(e));
~~~