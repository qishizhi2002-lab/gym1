# AGENT.md

> 本文档用于指导 AI Agent / AI 编程助手参与本项目开发。
> 项目类型：健身房微信小程序
> 小程序端：微信原生小程序
> 后端：Node.js + NestJS
> 数据库：MySQL
> 缓存：Redis
> 管理后台：Vue 3 + Element Plus

---

# 1. 项目目标

本项目是一个健身房微信小程序系统，主要包括：

* 微信登录
* 会员卡管理
* 课程预约
* 教练展示
* 私教预约
* 健身记录
* 消息通知
* 后台管理
* 微信支付

AI Agent 在开发过程中必须遵循本文档规范，保证代码可维护、可测试、可扩展。

---

# 2. 开发原则

## 2.1 不允许一次性生成整个项目

AI Agent 必须按模块逐步开发：

1. 基础架构
2. 登录模块
3. 用户模块
4. 课程模块
5. 预约模块
6. 会员模块
7. 教练模块
8. 消息模块
9. 后台管理模块
10. 支付模块

每次只开发一个明确模块。

---

## 2.2 每次开发前必须先理解上下文

开发前必须阅读：

```text
docs/PRD.md
docs/API.md
docs/DATABASE.md
docs/PROJECT_STRUCTURE.md
AGENT.md
```

如果涉及具体模块，还需要阅读对应模块代码。

---

## 2.3 不允许随意修改技术栈

固定技术栈如下：

```text
小程序端：微信原生小程序
后端：Node.js + NestJS
数据库：MySQL
缓存：Redis
后台：Vue 3 + Element Plus
接口风格：RESTful API
鉴权方式：JWT
```

未经明确要求，不得切换为其他框架。

---

# 3. 项目目录规范

推荐目录结构：

```text
gym-project/
├── docs/
│   ├── PRD.md
│   ├── API.md
│   ├── DATABASE.md
│   ├── DEPLOY.md
│   └── TEST.md
├── miniapp/
│   ├── pages/
│   ├── components/
│   ├── services/
│   ├── utils/
│   ├── assets/
│   ├── app.js
│   ├── app.json
│   └── app.wxss
├── server/
│   ├── src/
│   │   ├── common/
│   │   ├── config/
│   │   ├── modules/
│   │   ├── app.module.ts
│   │   └── main.ts
│   └── package.json
├── admin/
├── sql/
└── AGENT.md
```

---

# 4. 后端开发规范

## 4.1 后端目录规范

NestJS 后端目录：

```text
server/src/
├── common/
│   ├── decorators/
│   ├── filters/
│   ├── guards/
│   ├── interceptors/
│   ├── pipes/
│   └── utils/
├── config/
├── modules/
│   ├── auth/
│   ├── user/
│   ├── course/
│   ├── booking/
│   ├── member/
│   ├── coach/
│   ├── message/
│   └── admin/
├── app.module.ts
└── main.ts
```

---

## 4.2 模块开发规范

每个业务模块必须包含：

```text
xxx.module.ts
xxx.controller.ts
xxx.service.ts
dto/
entities/
```

示例：

```text
course/
├── course.module.ts
├── course.controller.ts
├── course.service.ts
├── dto/
│   ├── create-course.dto.ts
│   └── query-course.dto.ts
└── entities/
    └── course.entity.ts
```

---

## 4.3 Controller 规范

Controller 只负责：

* 接收请求
* 参数校验
* 调用 Service
* 返回结果

Controller 中不得写复杂业务逻辑。

---

## 4.4 Service 规范

Service 负责核心业务逻辑，例如：

* 查询数据库
* 处理事务
* 调用 Redis
* 业务规则判断
* 抛出业务异常

复杂逻辑必须拆分为私有方法。

---

## 4.5 DTO 规范

所有接口入参必须使用 DTO。

要求：

* 使用 `class-validator`
* 字段必须有校验规则
* 字段必须有注释
* 不允许直接使用 `any`

示例：

```ts
export class CreateBookingDto {
  @IsNumber()
  courseId: number;
}
```

---

## 4.6 Entity 规范

数据库实体必须包含：

```text
id
created_at
updated_at
deleted_at
```

建议使用软删除，不建议物理删除核心业务数据。

---

# 5. 小程序开发规范

## 5.1 小程序目录规范

```text
miniapp/
├── pages/
│   ├── index/
│   ├── course/
│   ├── course-detail/
│   ├── coach/
│   ├── coach-detail/
│   ├── mine/
│   ├── booking/
│   └── login/
├── components/
├── services/
├── utils/
├── assets/
├── app.js
├── app.json
└── app.wxss
```

---

## 5.2 页面文件规范

每个页面必须包含：

```text
index.wxml
index.wxss
index.js
index.json
```

页面命名必须语义清晰，不使用拼音缩写。

---

## 5.3 请求封装规范

所有接口请求必须通过统一 request 工具调用。

不允许在页面中直接写 `wx.request`。

请求封装必须支持：

* 自动携带 token
* 统一错误提示
* 401 自动跳转登录
* loading 控制
* GET / POST / PUT / DELETE

---

## 5.4 页面逻辑规范

页面 JS 只负责：

* 页面状态管理
* 调用 service
* 用户交互
* 页面跳转

复杂业务逻辑必须放到 `services/` 中。

---

# 6. API 设计规范

## 6.1 接口命名规范

接口必须使用 RESTful 风格。

示例：

```text
POST /api/auth/wx-login
GET  /api/users/profile
GET  /api/courses
GET  /api/courses/:id
POST /api/bookings
POST /api/bookings/:id/cancel
GET  /api/bookings/my
```

---

## 6.2 返回格式规范

统一返回格式：

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

错误返回：

```json
{
  "code": 40001,
  "message": "用户未登录",
  "data": null
}
```

---

## 6.3 错误码规范

建议错误码分类：

```text
0       成功
400xx   参数错误
401xx   登录鉴权错误
403xx   权限错误
404xx   资源不存在
500xx   服务端错误
600xx   业务错误
```

---

# 7. 数据库规范

## 7.1 表命名规范

* 使用小写英文
* 单词之间使用下划线
* 不使用复数

示例：

```text
user
course
booking
member_card
coach
message
admin_user
```

---

## 7.2 字段命名规范

统一使用下划线命名：

```text
user_id
course_id
created_at
updated_at
deleted_at
```

---

## 7.3 必备字段

所有业务表必须包含：

```text
id
created_at
updated_at
deleted_at
```

核心表建议包含：

```text
status
remark
```

---

## 7.4 索引规范

必须添加索引的字段：

```text
user_id
course_id
coach_id
openid
phone
created_at
status
```

预约表必须添加唯一索引：

```text
user_id + course_id
```

用于防止重复预约。

---

# 8. 预约业务特别规范

课程预约是核心高风险模块，必须重点处理。

## 8.1 预约必须校验

预约前必须校验：

```text
1. 用户是否登录
2. 用户状态是否正常
3. 会员卡是否有效
4. 课程是否存在
5. 课程是否已开始
6. 课程是否已满员
7. 用户是否已预约
```

---

## 8.2 并发安全要求

预约必须使用：

```text
Redis 分布式锁
MySQL 事务
数据库唯一索引
```

不得只依赖前端按钮防重复点击。

---

## 8.3 预约流程

```text
加 Redis 锁
↓
开启数据库事务
↓
查询课程余量
↓
校验重复预约
↓
创建预约记录
↓
更新课程预约人数
↓
扣减会员次数
↓
提交事务
↓
释放 Redis 锁
```

---

## 8.4 取消预约流程

```text
查询预约记录
↓
判断是否本人预约
↓
判断是否允许取消
↓
开启事务
↓
更新预约状态
↓
释放课程名额
↓
返还会员次数
↓
提交事务
```

---

# 9. 支付规范

## 9.1 支付基本原则

微信支付必须以后端回调为准。

前端支付成功只能作为页面提示，不能作为最终开通会员依据。

---

## 9.2 支付流程

```text
创建订单
↓
调用微信支付
↓
小程序调起支付
↓
微信回调后端
↓
后端验签
↓
更新订单状态
↓
开通会员卡
```

---

## 9.3 支付注意事项

必须处理：

```text
1. 回调验签
2. 回调幂等
3. 金额校验
4. 订单状态校验
5. 重复回调防护
```

---

# 10. 权限规范

## 10.1 小程序端权限

```text
游客：浏览首页、课程、教练
登录用户：查看个人中心、健身记录
会员用户：预约课程
```

---

## 10.2 后台权限

```text
超级管理员：全部权限
店长：课程、会员、预约管理
教练：查看自己的课程和学员
财务：订单和营收
```

---

## 10.3 权限要求

不允许只在前端控制权限。

所有关键接口必须在后端进行权限校验。

---

# 11. 测试要求

## 11.1 后端测试

必须测试：

```text
登录接口
用户信息接口
课程列表接口
课程详情接口
预约接口
取消预约接口
会员卡接口
支付回调接口
```

---

## 11.2 小程序测试

必须测试：

```text
页面是否正常展示
接口是否正常请求
token 是否正确携带
登录过期是否跳转
预约按钮是否防重复点击
错误提示是否清晰
```

---

## 11.3 预约并发测试

必须覆盖：

```text
课程剩余 1 个名额，多人同时预约
同一用户重复点击预约
课程满员后继续预约
取消预约后释放名额
会员次数不足时预约
会员过期时预约
```

---

## 11.4 支付测试

必须覆盖：

```text
创建订单
支付成功
支付失败
支付取消
重复回调
金额异常
订单不存在
订单已处理
```

---

# 12. Git 提交规范

## 12.1 分支规范

```text
main        生产分支
develop     开发分支
feature/*   功能分支
fix/*       修复分支
release/*   发布分支
```

---

## 12.2 Commit 规范

提交格式：

```text
type(scope): description
```

示例：

```text
feat(auth): add wx login api
fix(booking): fix duplicate booking bug
docs(api): update booking api document
```

常用 type：

```text
feat      新功能
fix       修复
docs      文档
style     格式调整
refactor  重构
test      测试
chore     构建或工具
```

---

# 13. 代码质量要求

## 13.1 通用要求

代码必须满足：

```text
1. 命名清晰
2. 单一职责
3. 避免重复代码
4. 复杂逻辑必须注释
5. 不允许硬编码敏感信息
6. 不允许直接提交调试代码
```

---

## 13.2 禁止行为

禁止：

```text
1. 在代码中写死数据库密码
2. 在前端写死管理员权限
3. 在 Controller 中写复杂业务逻辑
4. 直接物理删除核心业务数据
5. 忽略接口异常处理
6. 绕过后端权限校验
7. 相信前端传来的价格、金额、用户身份
```

---

# 14. 安全要求

必须注意：

```text
1. 使用 HTTPS
2. JWT 设置过期时间
3. 密码必须加密存储
4. 后台接口必须鉴权
5. 防止 SQL 注入
6. 防止 XSS
7. 文件上传限制类型和大小
8. 敏感数据不返回前端
```

---

# 15. 环境变量规范

敏感配置必须放入 `.env`。

示例：

```env
NODE_ENV=development
PORT=3000

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_DATABASE=gym

REDIS_HOST=127.0.0.1
REDIS_PORT=6379

JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d

WECHAT_APP_ID=your_app_id
WECHAT_APP_SECRET=your_app_secret
```

禁止将真实 `.env` 文件提交到 Git。

---

# 16. 日志规范

后端必须记录：

```text
接口错误日志
支付回调日志
预约失败日志
管理员操作日志
系统异常日志
```

不得记录：

```text
用户完整手机号
微信支付密钥
JWT_SECRET
数据库密码
```

---

# 17. 文档维护要求

每开发一个模块，必须同步更新：

```text
docs/API.md
docs/DATABASE.md
docs/TEST.md
```

如果新增环境变量，必须更新：

```text
docs/DEPLOY.md
.env.example
```

---

# 18. AI Agent 工作流程

AI Agent 每次开发必须按以下流程：

```text
1. 阅读需求
2. 确认涉及模块
3. 查看现有代码结构
4. 给出修改计划
5. 编写代码
6. 补充测试
7. 更新文档
8. 自查是否破坏已有功能
```

---

# 19. AI Agent 输出要求

每次输出代码时必须包含：

```text
1. 修改了哪些文件
2. 每个文件的作用
3. 完整代码或关键代码
4. 如何运行
5. 如何测试
6. 注意事项
```

---

# 20. 验收标准

一个模块完成必须满足：

```text
1. 功能符合 PRD
2. 接口符合 API 文档
3. 数据库结构正确
4. 前后端能联调
5. 异常情况有处理
6. 关键逻辑有测试
7. 不影响其他模块
8. 文档已同步更新
```

---

# 21. MVP 优先级

第一阶段优先开发：

```text
1. 微信登录
2. 首页
3. 课程列表
4. 课程详情
5. 课程预约
6. 取消预约
7. 我的预约
8. 会员卡判断
9. 教练展示
10. 后台课程管理
```

第二阶段再开发：

```text
1. 微信支付
2. 健身记录
3. 消息通知
4. 营销活动
5. 数据统计
6. 多门店
```

---

# 22. 最重要注意事项

开发过程中必须牢记：

```text
1. 预约不能超卖
2. 用户不能重复预约
3. 支付不能相信前端
4. 权限必须后端校验
5. 敏感信息不能写死
6. 数据删除优先软删除
7. 文档和代码必须同步
8. 每次只开发一个模块
```
