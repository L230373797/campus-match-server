# MongoDB Atlas 配置指南

## 1. 注册账号

1. 访问 https://www.mongodb.com/cloud/atlas/register
2. 使用邮箱注册（可以用 Google 账号快速注册）
3. 选择 "Shared" 免费套餐

## 2. 创建集群

1. 点击 "Create Cluster"
2. 选择 "M0 Sandbox"（免费）
3. 选择离你最近的区域（推荐 AWS / Singapore 或 AWS / Tokyo）
4. 集群名称：campus-match
5. 点击 "Create Cluster"（等待 1-3 分钟）

## 3. 创建数据库用户

1. 点击 "Database Access"（左侧菜单）
2. 点击 "Add New Database User"
3. 用户名：campus_user
4. 密码：点击 "Autogenerate Secure Password" 并保存
5. 权限：选择 "Read and Write to any database"
6. 点击 "Add User"

## 4. 配置网络访问

1. 点击 "Network Access"（左侧菜单）
2. 点击 "Add IP Address"
3. 选择 "Allow Access from Anywhere"（0.0.0.0/0）
4. 点击 "Confirm"

## 5. 获取连接字符串

1. 返回 "Database" 页面
2. 点击 "Connect"
3. 选择 "Connect your application"
4. 复制连接字符串，类似：
   ```
   mongodb+srv://campus_user:<password>@campus-match.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. 把 `<password>` 替换为你的实际密码

## 6. 更新 .env 文件

打开 `campus-match-server/.env`，替换：

```env
MONGODB_URI=mongodb+srv://campus_user:你的密码@campus-match.xxxxx.mongodb.net/campus-match?retryWrites=true&w=majority
```

## 7. 测试连接

启动后端服务器：
```bash
cd campus-match-server
npm install
npm run dev
```

如果看到 `MongoDB Connected: cluster0.xxxxx.mongodb.net` 就是成功了！

---

## 免费套餐限制

- 存储：512 MB（足够测试使用）
- 连接：最多 500 个同时连接
- 性能：共享资源，适合开发和测试

生产环境建议升级到 M10 或更高。
