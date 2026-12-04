# Filebin Workspace

<!-- filebin-workspace:v1 -->

<!-- filebin:name:TW9uZ29EQuWFs-iBlOihqOafpeivoi1tb2RlbHM -->

## user\.js
<!-- filebin:file:dXNlci5qcw -->
```javascript
var UserSchema = new Schema({
    loginName: {type: String}, // 登陆账号
    //  ...
});
```

## resume\.js
<!-- filebin:file:cmVzdW1lLmpz -->
```javascript
var ResumeSchema = new Schema({
    relName: {type: String}, // 姓名（真实姓名）
    // ...
    tbc_user: [{type: ObjectId, ref: 'User'}], // "tbc: to be continued"，用户 _id，发布者 ID。
});
```

## recruit\.js
<!-- filebin:file:cmVjcnVpdC5qcw -->
```javascript
var RecruitSchema = new Schema({
    company: {type: String}, // 招聘公司
    //...
    tbc_user: [{type: ObjectId, ref: 'User'}], // "tbc: to be continued"，用户 _id，发布者 ID。
});
```

## ArticlePushAt\.js
<!-- filebin:file:QXJ0aWNsZVB1c2hBdC5qcw -->
```javascript
var ArticlePushAtSchema = new Schema({
    tbc_article: {type: ObjectId, ref: 'Article'}, // "tbc: to be continued"，article 集合 _id。
    tbc_resume: {type: ObjectId, ref: 'Resume'}, // "tbc: to be continued"，resume 集合 _id。
    tbc_recruit: {type: ObjectId, ref: 'Recruit'}, // "tbc: to be continued"，recruit 集合 _id。
    lastAt: {type: Date, default: Date.now}, // 创建或修改日期
});
```